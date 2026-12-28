const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const ApiClient = require("../../app/infrastructure/api-client.js");
const LocalStore = require("../../app/infrastructure/local-storage.js");
const Analytics = require("../../app/infrastructure/analytics.js");
const ResultPolicy = require("../../app/domain/result-policy.js");
const GalleryFilter = require("../../app/domain/gallery-filter.js");
const DailyV2 = require("../../app/domain/daily-v2.js");
const {
  buildCatalog,
  checkCatalogSync,
} = require("../scripts/build_catalog.js");

const repoRoot = path.resolve(__dirname, "../..");

test("첫 방문과 세션 만료 때 동시 요청이 같은 참가 번호를 쓴다", async () => {
  const source = fs.readFileSync(path.join(repoRoot, "community-stages/relay-api.js"), "utf8");
  for (const blocked of [false, true]) {
    let stored, issued = 0;
    const window = {
      location: { origin: "http://localhost" },
      localStorage: {
        getItem: () => stored,
        setItem(key, value) { if (blocked) throw Error("blocked"); stored = value; },
        removeItem() { stored = null; },
      },
      RelayApiClient: { async request(url, options) {
        if (url.endsWith("/v1/session")) return { body: { token: "test-" + ++issued } };
        const owner = options.headers.Authorization;
        if (url.endsWith("/expired") && owner === "Bearer test-1") throw { status: 401 };
        return { body: owner };
      } },
    };
    require("node:vm").runInNewContext(source, { window });
    const post = path => window.RelayApi.request(path, { method: "POST", auth: true });
    const [view, run] = await Promise.all([post("/v1/events"), post("/v3/runs")]);
    assert.equal(issued, 1);
    assert.equal(view, run);
    assert.equal(await post("/v3/results"), run);
    const renewed = await Promise.all([post("/expired"), post("/expired")]);
    assert.equal(issued, 2);
    assert.deepEqual(renewed, ["Bearer test-2", "Bearer test-2"]);
    await window.RelayApi.revokeSession();
    assert.equal(await post("/v3/runs"), "Bearer test-3");
  }
});

test("통계 조회 실패 후 다시 시도하면 기존 게임과 더 펼친 게임을 함께 갱신한다", async () => {
  let calls = 0;
  const window = { RelayApi: { async request() {
    if (++calls === 1) throw Error("503");
    return { games: [{ stage_id: "first", attempts: 40, clears: 30, likes: 8 }] };
  } } };
  const document = { createElement: () => ({}) };
  require("node:vm").runInNewContext(fs.readFileSync(path.join(repoRoot, "app/ui/stats.js"), "utf8"), { window, document });
  const status = { replaceChildren(text, button) { this.textContent = text; this.retry = button; } };
  const cards = [{ dataset: { stageStats: "first" } }];
  const container = { querySelector: () => status, querySelectorAll: () => cards };
  await window.RelayStats.fill(container);
  assert.match(status.textContent, /못했습니다/);
  cards.push({ dataset: { stageStats: "second" } });
  await Promise.all([status.retry.onclick(), window.RelayStats.fill(container)]);
  assert.equal(calls, 2);
  assert.equal(status.textContent, "");
  assert.match(cards[0].textContent, /통과 75%/);
  assert.equal(cards[1].textContent, "집계된 기록 없음");
});

test("API client times out writes and does not retry them", async () => {
  let calls = 0;
  const fetchImpl = () => {
    calls += 1;
    return new Promise(() => {});
  };
  await assert.rejects(
    () =>
      ApiClient.request("https://example.test/v1/reports", {
        method: "POST",
        body: "{}",
        fetch: fetchImpl,
        timeoutMs: 20,
        retry: true,
      }),
    /시간/,
  );
  assert.equal(calls, 1);
});

test("랭킹 저장 응답의 헤더만 오고 본문이 멈춰도 시간 제한이 적용된다", async () => {
  await assert.rejects(ApiClient.request("/v3/results", {
    method: "POST", timeoutMs: 20,
    fetch: async () => ({ok:true, status:200, text: () => new Promise(resolve => setTimeout(resolve, 100, "{}"))}),
  }), {code:"timeout"});
});

test("API client retries idempotent GET timeouts once", async () => {
  let calls = 0;
  const fetchImpl = () => {
    calls += 1;
    return new Promise(() => {});
  };
  await assert.rejects(
    () =>
      ApiClient.request("https://example.test/v1/votes", {
        method: "GET",
        fetch: fetchImpl,
        timeoutMs: 20,
        retry: true,
      }),
    /시간/,
  );
  assert.equal(calls, 2);
});

test("local favorites and recent plays survive broken JSON", () => {
  const storage = {
    data: {
      "olr-favorites-v1": "{not-json",
      "olr-recent-plays-v1": "{also-bad",
    },
    getItem(key) {
      return this.data[key] || null;
    },
    setItem(key, value) {
      this.data[key] = value;
    },
    removeItem(key) {
      delete this.data[key];
    },
  };
  assert.deepEqual(LocalStore.readFavorites(storage), []);
  const toggled = LocalStore.toggleFavorite("moth-lamp", storage);
  assert.equal(toggled.active, true);
  LocalStore.recordRecent("moth-lamp", 1, storage);
  assert.equal(LocalStore.readRecent(storage)[0].id, "moth-lamp");
  assert.deepEqual(
    LocalStore.dropMissing(["missing", "moth-lamp"], ["moth-lamp"]),
    ["moth-lamp"],
  );
});

test("result policy keeps practice and writes-off out of official submits", () => {
  const today = ResultPolicy.buildChallengeId("2026-09-08", 1);
  assert.equal(
    ResultPolicy.classifyRun({
      mode: "practice",
      challengeId: today,
      todayChallengeId: today,
      outcome: "all-clear",
      rankedWritesEnabled: true,
    }).canSubmitOfficial,
    false,
  );
  assert.equal(
    ResultPolicy.classifyRun({
      challengeId: today,
      todayChallengeId: today,
      outcome: "failed",
      rankedWritesEnabled: false,
    }).saveState,
    "writes-off",
  );
  assert.equal(
    ResultPolicy.classifyRun({
      challengeId: "daily-2026-01-01-r1",
      todayChallengeId: today,
      outcome: "all-clear",
      rankedWritesEnabled: true,
    }).saveState,
    "archive",
  );
  assert.equal(
    ResultPolicy.classifyRun({
      challengeId: "daily-2026-09-08-r1",
      todayChallengeId: "daily-2026-09-08-r2",
      outcome: "all-clear",
      rankedWritesEnabled: true,
    }).saveState,
    "archive",
  );
});

test("gallery filters preserve query state and newest uses publishedAt", () => {
  const entries = [
    {
      id: "a",
      title: "Alpha",
      genre: "Arcade",
      publishedAt: "2026-01-02T00:00:00Z",
      review: { mechanic: "dodge" },
    },
    {
      id: "b",
      title: "Beta",
      genre: "Puzzle",
      publishedAt: "2026-02-02T00:00:00Z",
      review: { mechanic: "memory" },
    },
  ];
  const newest = GalleryFilter.applyFilters(entries, { sort: "newest" });
  assert.equal(newest[0].id, "b");
  const query = GalleryFilter.applyFilters(entries, { q: "beta" });
  assert.equal(query.length, 1);
  assert.equal(
    GalleryFilter.writeSearchParams({ q: "beta", sort: "newest", fav: true }),
    "?q=beta&sort=newest&fav=1",
  );
  assert.equal(GalleryFilter.writeSearchParams({ sort: "pick" }), "");
  const picked = GalleryFilter.applyFilters(
    [
      { id: "older-house", publishedAt: "2026-01-01T00:00:00Z" },
      { id: "house", publishedAt: "2026-03-01T00:00:00Z" },
      { id: "guest" },
    ],
    { sort: "pick", guestIds: ["guest"] },
  );
  assert.deepEqual(picked.map((entry) => entry.id), ["guest", "house", "older-house"]);
  assert.deepEqual(
    GalleryFilter.applyFilters(entries, { ids: ["a"] }).map((entry) => entry.id),
    ["a"],
  );
});

test("daily v2 28-day simulation stays inside the eligible pool", () => {
  const catalog = buildCatalog(repoRoot);
  const rules = JSON.parse(
    fs.readFileSync(path.join(repoRoot, "content", "daily-rules.json"), "utf8"),
  );
  const challenges = DailyV2.simulateRange(
    catalog.entries,
    "2026-09-01",
    28,
    rules,
  );
  assert.equal(challenges.length, 28);
  const mechanics = new Set();
  for (const challenge of challenges) {
    assert.equal(challenge.stages.length, 5);
    assert.equal(new Set(challenge.stages.map((stage) => stage.id)).size, 5);
    challenge.stages.forEach((stage) => mechanics.add(stage.mechanic));
  }
  assert.ok(mechanics.size >= 6);
  const today = DailyV2.buildChallenge(catalog.entries, "2026-09-08", rules);
  const again = DailyV2.buildChallenge(catalog.entries, "2026-09-08", rules);
  assert.deepEqual(today, again);
  const history = DailyV2.historyBefore(catalog.entries, "2026-09-08", rules);
  assert.equal(Object.keys(history).length, rules.cooldownDays);
  assert.equal(history["2026-09-07"].length, 5);
  const previous = DailyV2.buildChallenge(catalog.entries, "2026-09-01", rules);
  const withHistory = DailyV2.buildChallenge(
    catalog.entries,
    "2026-09-02",
    rules,
    {
      "2026-09-01": previous.stages.map((stage) => stage.id),
    },
  );
  const withoutHistory = DailyV2.buildChallenge(
    catalog.entries,
    "2026-09-02",
    rules,
  );
  assert.notDeepEqual(
    withHistory.stages.map((stage) => stage.id),
    withoutHistory.stages.map((stage) => stage.id),
  );
  const overlap = withHistory.stages.filter((stage) =>
    previous.stages.some((item) => item.id === stage.id),
  );
  assert.equal(overlap.length, 0);
  const simulated = DailyV2.simulateRange(
    catalog.entries,
    "2026-09-01",
    10,
    rules,
  );
  for (let index = 1; index < simulated.length; index += 1) {
    const previousIds = new Set(
      simulated[index - 1].stages.map((stage) => stage.id),
    );
    const repeats = simulated[index].stages.filter((stage) =>
      previousIds.has(stage.id),
    );
    assert.equal(
      repeats.length,
      0,
      "consecutive days must not reuse yesterday's stages",
    );
  }
  const r1 = DailyV2.buildChallenge(
    catalog.entries,
    "2026-09-08",
    Object.assign({}, rules, { revision: 1 }),
  );
  const r2 = DailyV2.buildChallenge(
    catalog.entries,
    "2026-09-08",
    Object.assign({}, rules, { revision: 2 }),
  );
  assert.equal(r1.id, "daily-2026-09-08-r1");
  assert.equal(r2.id, "daily-2026-09-08-r2");
});

test("catalog hash is stable and author approvals are rejected", () => {
  const first = buildCatalog(repoRoot);
  const second = buildCatalog(repoRoot);
  assert.equal(first.hash, second.hash);
  const sync = checkCatalogSync(repoRoot);
  assert.equal(sync.ok, true, "content/catalog.json must be generated");
  const fixture = fs.mkdtempSync(path.join(os.tmpdir(), "relay-catalog-"));
  fs.mkdirSync(path.join(fixture, "community-stages", "bad-stage"), {
    recursive: true,
  });
  fs.mkdirSync(path.join(fixture, "content"), { recursive: true });
  fs.writeFileSync(
    path.join(fixture, "community-stages", "bad-stage", "index.html"),
    "<html></html>",
  );
  fs.writeFileSync(
    path.join(fixture, "community-stages", "bad-stage", "meta.json"),
    JSON.stringify({
      id: "bad-stage",
      title: "Bad",
      description: "nope",
      genre: "Test",
      clearCondition: "x",
      failCondition: "y",
      controls: "z",
      creator: "Tester",
      dailyEligible: true,
    }),
  );
  fs.writeFileSync(
    path.join(fixture, "content", "reviews.json"),
    JSON.stringify({ stages: {} }),
  );
  assert.throws(() => buildCatalog(fixture), /dailyEligible/);
});

test("game frames stay sandboxed without same-origin access", () => {
  const home = fs.readFileSync(path.join(repoRoot, "index.html"), "utf8");
  assert.match(home, /sandbox="allow-scripts allow-pointer-lock"/);
  assert.doesNotMatch(home, /allow-same-origin/);
});

test("홍보 채널과 방문별 첫 도전을 집계한다", () => {
  assert.equal(Analytics.sourceFrom("?utm_source=Threads&utm_content=ignored"), "threads");
  assert.equal(Analytics.sourceFrom("?utm_source=someone%40example.com"), "other");
  assert.equal(Analytics.sourceFrom(""), "untagged");
  const visits = [
    { name: "home_view", visit_id: "a" },
    { name: "run_start", visit_id: "a" },
    { name: "run_retry", visit_id: "a" },
    { name: "run_start", visit_id: "a" },
    { name: "run_start", visit_id: "b" },
    { name: "home_view", visit_id: "b" },
    { name: "home_view", visit_id: "qa", internalTest: true },
  ];
  assert.deepEqual(Analytics.compute("start_rate", visits), { numerator: 1, denominator: 2, value: 0.5 });
  assert.equal(Analytics.compute("start_rate", []).value, null);
});

test("analytics excludes technical failures from difficulty rates", () => {
  const events = [
    { name: "stage_ready" },
    { name: "stage_fail" },
    { name: "stage_invalid" },
    { name: "stage_ready" },
    { name: "stage_clear" },
  ];
  const fail = Analytics.compute("fail_rate", events);
  const clear = Analytics.compute("clear_rate", events);
  const invalid = Analytics.compute("invalid_rate", events);
  assert.equal(fail.numerator, 1);
  assert.equal(fail.denominator, 2);
  assert.equal(clear.numerator, 1);
  assert.equal(clear.denominator, 2);
  assert.equal(invalid.numerator, 1);
  assert.equal(
    Analytics.shouldSend({ name: "stage_fail" }, { optOut: true }),
    false,
  );
});

function communityFixture() {
  const mechanics = ["dodge", "timing", "puzzle", "shooter", "balance", "memory"];
  const make = (id, github, mechanic, extra = {}) => ({
    id,
    title: id,
    generation: "v2",
    creator: { name: github || "Guest", github },
    review: {
      status: "preliminary-eligible",
      officialEligible: true,
      mechanic,
      ...extra,
    },
  });
  return {
    make,
    house: Array.from({ length: 60 }, (_, index) =>
      make(
        `house-${index}`,
        index % 2 ? "jungcollin" : "Collin-Gits",
        mechanics[index % mechanics.length],
      ),
    ),
    rules: {
      ...DailyV2.defaultRules(),
      houseCreators: ["jungcollin", "collin-gits"],
    },
  };
}

test("approved community games are placed ahead of house games", () => {
  const { make, house, rules } = communityFixture();
  const guests = [
    make("guest-a", "maker-a", "dodge"),
    make("guest-b", "maker-b", "puzzle"),
  ];
  for (let day = 1; day <= 28; day += 1) {
    const key = `2027-01-${String(day).padStart(2, "0")}`;
    const route = DailyV2.buildChallenge([...house, ...guests], key, rules);
    assert.deepEqual(
      route.stages.slice(0, 2).map((stage) => stage.id).sort(),
      ["guest-a", "guest-b"],
      key,
    );
  }
  const week = DailyV2.simulateRange(
    [...house, ...guests],
    "2027-01-01",
    8,
    rules,
  );
  const guestDays = week.map(
    (day) => day.stages.filter((stage) => stage.id.startsWith("guest")).length,
  );
  assert.deepEqual(guestDays, [2, 0, 0, 0, 0, 0, 0, 0]);
});

test("community priority keeps mechanic variety and requires approval", () => {
  const { make, house, rules } = communityFixture();
  const sameMechanic = Array.from({ length: 6 }, (_, index) =>
    make(`guest-${index}`, `maker-${index}`, "dodge"),
  );
  const crowded = DailyV2.buildChallenge(
    [...house, ...sameMechanic],
    "2027-01-01",
    rules,
  );
  assert.equal(
    crowded.stages.filter((stage) => stage.id.startsWith("guest")).length,
    2,
  );
  assert.equal(new Set(crowded.stages.map((stage) => stage.mechanic)).size, 4);
  const varied = ["dodge", "timing", "puzzle", "shooter", "balance"].map(
    (mechanic, index) => make(`guest-${index}`, `maker-${index}`, mechanic),
  );
  assert.ok(
    DailyV2.buildChallenge([...house, ...varied], "2027-01-01", rules)
      .stages.every((stage) => stage.id.startsWith("guest")),
  );
  const pending = make("guest-pending", "maker-x", "dodge", {
    officialEligible: false,
  });
  const unsigned = make("guest-unsigned", null, "dodge");
  assert.equal(DailyV2.isCommunityEntry(unsigned, rules), false);
  assert.ok(
    DailyV2.simulateRange([...house, pending], "2027-01-01", 28, rules).every(
      (day) => day.stages.every((stage) => stage.id !== "guest-pending"),
    ),
  );
});

test("eligibleFrom keeps today's course fixed and debuts the game first", () => {
  const { make, house, rules } = communityFixture();
  const veteran = make("guest-old", "maker-old", "dodge");
  const debut = make("guest-new", "maker-new", "timing", {
    eligibleFrom: "2027-01-05",
  });
  const ids = (entries, key) =>
    DailyV2.buildChallenge(entries, key, rules).stages.map((stage) => stage.id);
  assert.deepEqual(
    ids([...house, veteran, debut], "2027-01-04"),
    ids([...house, veteran], "2027-01-04"),
  );
  assert.equal(ids([...house, veteran, debut], "2027-01-05")[0], "guest-new");
});

test("외부 신작은 합격 순서대로 하루 5개씩 밀린 분량까지 한 번씩 소개한다", (t) => {
  const { make, house, rules } = communityFixture();
  const start = "2027-01-01";
  rules.cycleStart = start;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "relay-debuts-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "content"));
  fs.writeFileSync(path.join(root, "content/daily-rules.json"), JSON.stringify(rules));
  const guests = Array.from({ length: 48 }, (_, i) => make(`guest-${47-i}`, `maker-${i}`, "dodge", {
    approvedAt: new Date(Date.parse("2026-12-31T14:59:17Z") + i * 1000).toISOString(),
  }));
  const stages = {};
  for (const {id, title, creator, review} of guests.slice().reverse()) {
    stages[id] = review;
    const dir = path.join(root, "community-stages", id);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "index.html"), "");
    fs.writeFileSync(path.join(dir, "meta.json"), JSON.stringify({
      id, title, creator, genre: "Test", description: "test", clearCondition: "x", failCondition: "y", controls: "z",
    }));
  }
  const catalog = () => {
    fs.writeFileSync(path.join(root, "content/reviews.json"), JSON.stringify({ stages }));
    return buildCatalog(root).entries;
  };
  const entries = [...house, ...catalog()];
  assert.equal(DailyV2.eligiblePool(entries, rules, "2026-12-31").length, house.length);
  assert.equal(DailyV2.eligiblePool(entries, rules, start).length, house.length + 43);
  const days = DailyV2.simulateRange(entries, start, 10, rules);
  for (const [i, day] of days.entries()) {
    const expected = guests.slice(i * 5, i * 5 + 5).map((game) => game.id);
    assert.deepEqual(day.stages.slice(0, expected.length).map((s) => s.id), expected, day.dateKey);
  }
  const key = days[9].dateKey;
  const history = DailyV2.historyBefore(entries, key, rules);
  assert.deepEqual(DailyV2.buildChallenge(entries, key, rules, history), days[9]);
  assert.deepEqual(DailyV2.simulateRange(entries, key, 1, rules)[0], days[9]);
  assert.equal(new Set(days[9].stages.map((s) => s.mechanic)).size, 3);
  const seen = days.slice(-rules.cooldownDays).flatMap(day => day.stages.map(stage => stage.id));
  const next = DailyV2.buildChallenge(entries, "2027-01-11", rules, DailyV2.historyBefore(entries, "2027-01-11", rules));
  assert.equal(next.stages.filter(stage => stage.id.startsWith("guest-")).length, 2);
  assert.ok(next.stages.every(stage => !seen.includes(stage.id)));
  // 앞선 5개만 배포를 놓쳤더라도 6번째부터도 합격 순서대로 함께 미룬다.
  const firstReview = stages[guests[0].id];
  firstReview.debutNotBefore = "2027-01-03";
  const delayed = [...house, ...catalog()];
  const shifted = DailyV2.simulateRange(delayed, start, 4, rules);
  assert.ok(shifted.slice(0, 2).every(day => day.stages.every(s => s.id.startsWith("house-"))));
  assert.deepEqual(shifted.slice(2).flatMap(day => day.stages.map(s => s.id)), guests.slice(0, 10).map(g => g.id));
  assert.equal(DailyV2.eligiblePool(delayed, rules, start).length, house.length + 43);
  firstReview.debutNotBefore = "2027-02-30";
  assert.throws(catalog, /debutNotBefore/);
  delete firstReview.debutNotBefore;
  stages[guests[0].id].officialEligible = false;
  const withdrawn = catalog();
  assert.equal(withdrawn.find(s => s.id === guests[5].id).review.debutOn, "2027-01-02");
  const first = DailyV2.buildChallenge([...house, ...withdrawn], start, rules);
  assert.deepEqual(first.stages.slice(0, 4).map(s => s.id), guests.slice(1, 5).map(s => s.id));
  assert.match(first.stages[4].id, /^house-/);
  stages[guests[1].id].approvedAt = "2026-12-31";
  assert.throws(catalog, /UTC ISO/);
  delete stages[guests[1].id].approvedAt;
  assert.throws(catalog, /approvedAt/);
});

test("a game rests for the whole cooldown on the published course", () => {
  const { entries } = buildCatalog(repoRoot);
  const rules = JSON.parse(
    fs.readFileSync(path.join(repoRoot, "content", "daily-rules.json"), "utf8"),
  );
  const days = [];
  for (let index = 0; index < 60; index += 1) {
    const key = DailyV2.addKstDays("2026-12-28", index);
    const history = DailyV2.historyBefore(entries, key, rules);
    const ids = DailyV2.buildChallenge(entries, key, rules, history).stages.map((stage) => stage.id);
    const recent = days.slice(-rules.cooldownDays).flat();
    assert.deepEqual(ids.filter((id) => recent.includes(id)), [], key);
    days.push(ids);
  }
});

test("최고 기록은 높은 값만 저장하고 기존 즐겨찾기를 보존한다", () => {
  const data = new Map([[LocalStore.FAVORITES_KEY, '["rift-skater"]']]);
  const storage = { getItem: (key) => data.get(key), setItem: (key, value) => data.set(key, value) };
  assert.equal(LocalStore.readBest(storage), 0);
  assert.equal(LocalStore.saveBest(7, storage), true);
  LocalStore.saveBest(2, storage);
  assert.equal(LocalStore.readBest(storage), 7);
  assert.deepEqual(LocalStore.readFavorites(storage), ["rift-skater"]);
  assert.equal(LocalStore.saveBest(9, { setItem() { throw Error("blocked"); } }), false);
});

test("검수 상태만으로 조작 방식이 빠진 게임을 편성하지 않는다", () => {
  const review = { status: "preliminary-eligible", officialEligible: true };
  assert.deepEqual(DailyV2.eligiblePool([{review}], null, "2026-12-28"), []);
});

test("최근 도전은 최고 기록과 별개로 마지막 열 건을 보관한다", () => {
  const data = new Map();
  const storage = {getItem:k=>data.get(k), setItem:(k,v)=>data.set(k,v)};
  LocalStore.saveBest(20,storage);
  for(let n=0;n<12;n++) LocalStore.recordRun(n, "마지막 게임", storage);
  assert.deepEqual(LocalStore.readRuns(storage).map(row=>row.score), [11,10,9,8,7,6,5,4,3,2]);
  assert.equal(LocalStore.readBest(storage),20);
  assert.equal(Analytics.normalizeEvent({name:"stage_fail",streak:12}).streak,12);
});

test("오늘의 외부 만든이는 추천 순서대로 한 계정당 한 번씩 소개한다", () => {
  const vm = require("node:vm");
  const section = {};
  const ui = {creatorOf:g=>g.creator,escapeHtml:s=>s,playVideos(){},mediaHtml:()=>"",hasClip:()=>false,
    playUrl:g=>g.id,initial:n=>n[0],creatorUrl:c=>c.github};
  const window = { RelayUI:ui,RelayDailyV2:DailyV2,matchMedia:()=>({}) };
  vm.runInNewContext(fs.readFileSync(path.join(repoRoot,"app/ui/home.js"),"utf8"),
    {window,document:{getElementById:()=>section}});
  const stages = ["house","ann","ben","ann"].map((name,i)=>({id:String(i),title:"게임",creator:{name,github:name}}));
  window.RelayHome.renderMaker(stages,stages,{houseCreators:["house"]});
  assert.deepEqual(section.innerHTML.match(/오늘의 만든이 \w+/g),["오늘의 만든이 ann","오늘의 만든이 ben"]);
});
