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
  assert.equal(fail.denominator, 1);
  assert.equal(clear.numerator, 1);
  assert.equal(clear.denominator, 1);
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
