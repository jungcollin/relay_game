#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

function loadPlaywright() {
  try {
    return require("playwright");
  } catch (firstError) {
    try {
      const npmRoot = execFileSync("npm", ["root", "-g"], {
        encoding: "utf8",
      }).trim();
      return require(path.join(npmRoot, "playwright"));
    } catch {
      throw firstError;
    }
  }
}

const { chromium } = loadPlaywright();

// 로컬 검증 origin(127.0.0.1)에서 운영 API를 호출할 때 발생하는 CORS/네트워크 오류는
// 스테이지 회귀가 아니라 환경 차이이므로 검사 실패로 집계하지 않는다.
const EXPECTED_LOCAL_API_ERROR =
  /relay-api\.collinworks\.dev.*(CORS|ERR_FAILED)|((CORS|ERR_FAILED).*(relay-api\.collinworks\.dev))/;
function isExpectedLocalApiError(text) {
  return (
    EXPECTED_LOCAL_API_ERROR.test(text) ||
    /^Failed to load resource: net::ERR_FAILED$/.test(text)
  );
}

function parseArgs(argv) {
  const result = {};
  for (let index = 2; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) {
      continue;
    }
    const key = token.slice(2);
    const next = argv[index + 1];
    if (!next || next.startsWith("--")) {
      result[key] = true;
      continue;
    }
    result[key] = next;
    index += 1;
  }
  return result;
}

function findOverflowingElements(elements, viewportWidth, tolerance = 4) {
  return (elements || []).filter((entry) => {
    if (!entry) {
      return false;
    }
    return (
      Number(entry.left) < -tolerance ||
      Number(entry.right) > viewportWidth + tolerance ||
      Number(entry.width) > viewportWidth + tolerance
    );
  });
}

async function getRelayFrame(page) {
  const frameHandle = await page.waitForSelector("#relay-frame");
  const frame = await frameHandle.contentFrame();
  if (!frame) {
    throw new Error("Could not resolve relay iframe.");
  }
  return frame;
}

function stageName(frame) {
  return new URL(frame.url()).pathname.split("/").at(-2);
}

// 외부 게임은 디버그 기능 없이도 준비·성공·실패 메시지만 보내면 된다.
async function simulateResult(frame, passed) {
  await frame.evaluate(({stageId, passed}) => {
    const action = passed ? "forceClear" : "forceFail";
    if (typeof window.relayStageDebug?.[action] === "function") {
      window.relayStageDebug[action]();
      return;
    }
    const report = passed ? window.RelayStageHost.onStageCleared : window.RelayStageHost.onStageFailed;
    report({stageId, durationSec: 12});
  }, {stageId: stageName(frame), passed});
}

async function isolateApi(page) {
  await page.route("https://relay-api.collinworks.dev/**", route => {
    const path = new URL(route.request().url()).pathname;
    const payload = path === "/v3/ranking" ? {enabled: true, entries: []} :
      path === "/v3/games" ? {games: []} :
      path === "/v1/session" ? {token:"test-only"} :
      path === "/v3/runs" ? {id:"test",stage:"amber-press",score:0} : {};
    return route.fulfill({json: payload, headers: {"access-control-allow-origin":"*"}});
  });
}

// 선택 검사. 격리된 로컬 API에서 입력 재생부터 최종 순위 표시까지 확인한다.
async function checkLocalRanking(browser, baseUrl, tracesPath, outputDir) {
  if (new URL(baseUrl).hostname !== "127.0.0.1") throw Error("랭킹 검사는 로컬에서만 실행하세요.");
  const traces = JSON.parse(fs.readFileSync(tracesPath,"utf8"));
  const page = await browser.newPage({ viewport:{width:390,height:844} });
  const replies = {cleared:[],failed:[],progress:[]};
  await page.route("https://relay-api.collinworks.dev/**", async route => {
    const url = new URL(route.request().url());
    const response = await route.fetch({url:"http://127.0.0.1:18798"+url.pathname+url.search});
    // 서버가 저장을 마친 뒤에만 응답을 끊는다. 탈락 때는 재시도 응답도 잃는다.
    if (url.pathname === "/v3/results" && route.request().method() === "POST") {
      const {mode} = route.request().postDataJSON();
      replies[mode].push(response.status());
      if (mode === "failed" || replies[mode].length === 1) return route.abort("connectionreset");
    }
    if (url.pathname.startsWith("/v3/runs/") && route.request().method() === "GET") {
      replies.progress.push(response.status());
    }
    await route.fulfill({response});
  });
  await page.goto(baseUrl + "/rank.html");
  await page.click("#rank-start");
  await startSurvivalRun(page);
  const first = await waitForStageReady(page);
  const id = stageName(first);
  const moves = traces[id];
  if (!moves) throw Error("입력 예시 누락 " + id);
  // 서버 경과 시간 검사를 유지한 채 고정 시간 간격으로 포인터 입력을 재생한다.
  await page.waitForTimeout((moves.at(-1)[0]/120+6)*1000);
  await first.evaluate(trace => {
    document.querySelector("#begin").click();
    const canvas = document.querySelector("#game");
    const rect = canvas.getBoundingClientRect();
    let tick = 0;
    for(const [at,type,x,y,choice] of trace){
      if(at!==tick) window.advanceTime((at-tick)/120*1000+(tick===0?0.1:0));
      tick=at;
      const target = choice>=0 ? document.querySelector('[data-choice="'+choice+'"]') : canvas;
      target.dispatchEvent(new PointerEvent("pointer"+type,{bubbles:true,pointerId:7,
        clientX:rect.x+rect.width*x,clientY:rect.y+rect.height*y}));
    }
    window.advanceTime(90000);
  },moves);
  await page.waitForFunction(() => document.querySelector("#run-clear-count").textContent==="1개 통과");
  await page.waitForFunction(old => !document.querySelector("#relay-frame").src.includes("/"+old+"/"),id);
  const next = await waitForStageReady(page);
  if (await page.textContent("#run-record") !== "랭킹 도전") throw Error("성공 재현 실패 " + id);
  await next.locator("#begin").click();
  await page.waitForSelector('#relay-overlay[data-outcome="failed"]:not([hidden])',{timeout:120000});
  const status = await page.textContent("#result-record");
  if (!status.includes("랭킹 등록 완료")) throw Error(status);
  if (replies.cleared.join() !== "200,200" || replies.failed.join() !== "200,200" || replies.progress.join() !== "200") {
    throw Error("저장 응답 유실 복구 실패 " + JSON.stringify(replies));
  }
  await page.screenshot({path:path.join(outputDir,"ranked-result.png"),fullPage:true});
  await page.click('#relay-overlay a[href="./rank.html"]');
  await page.waitForSelector("#leaderboard-list li");
  if (!(await page.textContent("#leaderboard-list")).includes(status.match(/#[a-f0-9]+/)[0])) throw Error("등록한 기록 누락");
  await page.screenshot({path:path.join(outputDir,"ranked-board.png"),fullPage:true});
  await page.close();
}

async function waitForRelayIdle(page) {
  await page.waitForFunction(
    () => document.body.dataset.view === "home" && document.querySelector("#start-relay")?.disabled === false,
    null,
    { timeout: 8000 },
  );
  if (await page.locator("#relay-frame").getAttribute("src")) {
    throw new Error("Relay started before the player asked to begin.");
  }
  if ((await page.locator("#daily-route-list > li").count()) !== 5) {
    throw new Error("Home must show today's five games.");
  }
}

async function startSurvivalRun(page) {
  await waitForRelayIdle(page);
  await page.click("#start-relay");
}

async function waitForStageReady(page) {
  await page.waitForSelector('#play-view:not([hidden]) #stage-frame[data-loading="false"]', { timeout: 25000 });
  return getRelayFrame(page);
}

async function waitForOutcome(page, outcome) {
  await page.waitForSelector(`#relay-overlay[data-outcome="${outcome}"]:not([hidden])`, { timeout: 8000 });
}

async function finishStage(page, frame, passed) {
  // CI의 SwiftShader에서는 결과를 그린 뒤 iframe이 사라지기까지 30초를 넘길 수 있다.
  await Promise.all([
    page.waitForEvent("framedetached", { predicate: detached => detached === frame, timeout: 120000 }),
    simulateResult(frame, passed),
  ]);
}

async function checkWebGLRelay(browser, baseUrl) {
  const order = ["koi-gate", "ox-cart", "barrel-roll", "storm-anchor"];
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true,
    deviceScaleFactor: process.env.CI === "true" ? 0.5 : 1,
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await isolateApi(page);
  await page.goto(baseUrl);
  await waitForRelayIdle(page);
  // 순서만 고정한다. 게임의 메시지, 점수 계산과 프레임 교체는 일반 도전 경로를 따른다.
  await page.evaluate(ids => {
    const reduce = window.RelayRunState.reduce;
    window.RelayRunState.reduce = (state, event) => {
      if (event.type === "begin-run" || event.type === "continue") {
        event = { ...event, assignedId: ids.shift() };
      }
      return reduce(state, event);
    };
  }, order);
  await page.click("#start-relay");
  for (const [score, id] of order.entries()) {
    const start = Date.now();
    console.log(id, "준비 대기");
    const frame = await waitForStageReady(page);
    if (stageName(frame) !== id || await page.textContent("#run-clear-count") !== score + "개 통과") {
      throw Error(`${id}에서 ${score}개 통과를 예상했지만 게임 또는 점수가 다릅니다.`);
    }
    const webgl = await frame.evaluate(() => {
      const canvas = document.querySelector("#game");
      const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
      return JSON.parse(window.render_game_to_text()).webgl && gl && !gl.isContextLost();
    });
    if (!webgl) throw Error(id + "에서 WebGL이 활성화되지 않았습니다.");
    const ready = Date.now();
    console.log(id, "WebGL 준비", ready - start, "ms", score, "개 통과");
    const passed = score < order.length - 1;
    await finishStage(page, frame, passed);
    console.log(id, "프레임 교체", Date.now() - ready, "ms");
    if (!passed) {
      await waitForOutcome(page, "failed");
      if (await page.textContent("#relay-overlay-title") !== score + "개 연속 통과") {
        throw Error("마지막 게임에서 연속 통과 기록이 달라졌습니다.");
      }
    }
  }
  if (errors.length) throw Error(errors.join("\n"));
}

async function checkRankingRecovery(page, outputDir) {
  await startSurvivalRun(page);
  await waitForStageReady(page);
  await page.evaluate(() => {
    const request = window.RelayApi.request;
    window.reconnected = false;
    window.RelayApi.request = async (path, options) => {
      if (path === "/v3/results" || path.startsWith("/v3/runs/")) {
        if (!window.reconnected) throw new TypeError("offline");
        return {score:1, stage:"storm-anchor", finished:false};
      }
      return request(path, options);
    };
    void window.__relayHostDebug.handleStageCleared({moves:[]});
  });
  await waitForOutcome(page, "rank-pending");
  if (await page.locator("#result-legs li").count() !== 1 ||
      await page.locator("#result-legs .cleared").count() !== 1) throw Error("통과 기록 중복 또는 누락");
  await page.screenshot({path:path.join(outputDir,"rank-pending-clear.png"), fullPage:true});
  await page.evaluate(() => { window.reconnected = true; });
  await page.click("#relay-restart");
  await page.waitForSelector('#relay-frame[src*="/storm-anchor/"]');
  await waitForStageReady(page);
  if (await page.textContent("#run-record") !== "랭킹 도전" ||
      await page.textContent("#run-clear-count") !== "1개 통과") throw Error("랭킹 재개 실패");
  const before = await page.evaluate(() => {
    window.reconnected = false;
    void window.__relayHostDebug.handleStageFailed({moves:[]});
    return JSON.stringify(window.RelayLocalStore.readRuns());
  });
  await waitForOutcome(page,"rank-pending");
  await page.screenshot({path:path.join(outputDir,"rank-pending-fail.png"), fullPage:true});
  await page.click("#relay-secondary-action");
  await waitForOutcome(page,"failed");
  if (!(await page.textContent("#result-record")).includes("등록 여부를 확인하지 못했습니다") ||
      await page.evaluate(() => JSON.stringify(window.RelayLocalStore.readRuns())) !== before) {
    throw Error("등록 여부 오안내 또는 최근 기록 중복");
  }
  await page.click("#relay-restart");
  await waitForStageReady(page);
  await page.evaluate(() => { void window.__relayHostDebug.handleStageFailed({moves:[]}); });
  await waitForOutcome(page,"failed");
  if (!(await page.textContent("#result-record")).includes("1개 이상 통과")) {
    throw Error("0개 통과 기록을 등록 대기로 표시했습니다.");
  }
}

async function readViewportMetrics(page) {
  return page.evaluate(() => {
    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight,
    };
    const elements = Array.from(document.querySelectorAll("body *"))
      .filter((element) => {
        // 가로 스크롤 목록과 홈에서 잘라 보여 주는 장식 배경은 화면 밖으로 이어진다.
        if (element.closest(".chips > *, .event-list > *, .sr-only, #relay-scenes[aria-hidden=true]")) {
          return false;
        }
        const style = window.getComputedStyle(element);
        if (style.display === "none" || style.visibility === "hidden") {
          return false;
        }
        const rect = element.getBoundingClientRect();
        if (rect.width < 1 || rect.height < 1) {
          return false;
        }
        if (rect.bottom < -4 || rect.top > window.innerHeight + 4) {
          return false;
        }
        return true;
      })
      .slice(0, 120)
      .map((element) => {
        const rect = element.getBoundingClientRect();
        const id = element.id ? `#${element.id}` : "";
        const className =
          typeof element.className === "string"
            ? element.className
                .split(/\s+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((name) => `.${name}`)
                .join("")
            : "";
        return {
          tag: String(element.tagName || "").toLowerCase(),
          label: `${String(element.tagName || "").toLowerCase()}${id}${className}`,
          left: Number(rect.left.toFixed(1)),
          right: Number(rect.right.toFixed(1)),
          top: Number(rect.top.toFixed(1)),
          bottom: Number(rect.bottom.toFixed(1)),
          width: Number(rect.width.toFixed(1)),
          height: Number(rect.height.toFixed(1)),
        };
      });

    return {
      viewport,
      documentScrollWidth: document.documentElement.scrollWidth,
      elements,
    };
  });
}

async function readContainerMetrics(page, selector) {
  return page.evaluate((targetSelector) => {
    const element = document.querySelector(targetSelector);
    if (!element) {
      return null;
    }
    const rect = element.getBoundingClientRect();
    const style = window.getComputedStyle(element);
    return {
      left: Number(rect.left.toFixed(1)),
      right: Number(rect.right.toFixed(1)),
      top: Number(rect.top.toFixed(1)),
      bottom: Number(rect.bottom.toFixed(1)),
      width: Number(rect.width.toFixed(1)),
      height: Number(rect.height.toFixed(1)),
      scrollHeight: element.scrollHeight,
      clientHeight: element.clientHeight,
      overflowY: style.overflowY,
    };
  }, selector);
}

async function assertMobilePageFits(page, label, selector = null) {
  const metrics = await readViewportMetrics(page);
  const viewportWidth = Number(metrics.viewport.width) || 0;
  const viewportHeight = Number(metrics.viewport.height) || 0;

  if (Number(metrics.documentScrollWidth) > viewportWidth + 4) {
    throw new Error(
      `Mobile host layout overflows horizontally in ${label} state (${metrics.documentScrollWidth} > ${viewportWidth}).`,
    );
  }

  const overflowingElements = findOverflowingElements(
    metrics.elements,
    viewportWidth,
  );
  if (overflowingElements.length) {
    const sample = overflowingElements
      .slice(0, 4)
      .map((entry) => entry.label || entry.tag || "unknown")
      .join(", ");
    throw new Error(
      `Mobile host layout has overflowing elements in ${label} state (${sample}).`,
    );
  }

  let containerMetrics = null;
  if (selector) {
    containerMetrics = await readContainerMetrics(page, selector);
    if (!containerMetrics) {
      throw new Error(
        `Mobile host container not found for ${label}: ${selector}`,
      );
    }

    if (
      containerMetrics.left < -4 ||
      containerMetrics.right > viewportWidth + 4
    ) {
      throw new Error(
        `Mobile host container exceeds viewport width in ${label} state.`,
      );
    }

    const overflowsVertically = containerMetrics.bottom > viewportHeight + 4;
    const canScrollInternally =
      /auto|scroll/.test(containerMetrics.overflowY || "") &&
      containerMetrics.scrollHeight > containerMetrics.clientHeight + 4;
    if (overflowsVertically && !canScrollInternally) {
      throw new Error(
        `Mobile host container is clipped vertically in ${label} state.`,
      );
    }
  }

  return {
    metrics,
    container: containerMetrics,
  };
}

async function checkGuideCopy(page) {
  await page.evaluate(() => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: {
      writeText(text) { window.copiedStep = text; },
    } });
  });
  const button = '[data-copy-target="make-sentence"]';
  const text = await page.textContent("#make-sentence");
  await page.click(button);
  if (!text.includes("/make.md") || await page.evaluate(() => window.copiedStep) !== text) {
    throw new Error("Incorrect guide sentence");
  }
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("Denied"));
  });
  await page.click(button);
  await page.waitForFunction((value) => window.getSelection().toString() === value, text);
  await page.evaluate(() => { delete navigator.clipboard; });
}

async function checkGallery(page) {
  const count = () => page.locator("#gallery-count").textContent().then((text) => Number(text.replace(/\D/g, "")));
  const total = await count();
  const sort = page.locator("#gallery-sort");
  await sort.locator("summary").click();
  // iPhone Safari에서 정렬 항목을 탭하면 클릭 직전에 본문이 초점을 받는다.
  await page.locator("#main-content").focus();
  if (await sort.getAttribute("open") === null) {
    throw new Error("정렬 항목을 선택하기 전에 메뉴가 닫혔습니다.");
  }
  await sort.getByRole("button", { name: "이름순" }).click();
  const titles = await page.locator("#gallery-grid .card-text b").allTextContents();
  if (await sort.getAttribute("open") !== null || !page.url().includes("sort=name") ||
      await sort.locator("#sort-label").textContent() !== "이름순" ||
      titles.some((title, i) => i && titles[i - 1].localeCompare(title, "ko") > 0)) {
    throw new Error("이름순을 선택한 뒤 정렬 표시나 게임 순서가 맞지 않습니다.");
  }
  await page.keyboard.press("ArrowDown");
  if (!await sort.locator('[value="name"][aria-pressed="true"]').isVisible()) {
    throw new Error("정렬 메뉴에서 현재 선택을 확인할 수 없습니다.");
  }
  await page.keyboard.press("Escape");
  if (!await sort.locator("summary:focus").count() || await sort.getAttribute("open") !== null) {
    throw new Error("Esc로 정렬 메뉴를 닫으면 정렬 버튼으로 돌아와야 합니다.");
  }
  await page.getByRole("button", { name: "우주", exact: true }).click();
  const space = await count();
  if (!space || space >= total || !page.url().includes("group=")) throw new Error("Gallery groups do not filter.");
  await page.fill("#gallery-search", "없는게임zz");
  if (!(await page.locator("#gallery-empty").isVisible())) throw new Error("Gallery has no empty state.");
  await page.fill("#gallery-search", "");
  await page.locator("[data-save]").first().click();
  await page.getByRole("button", { name: "저장한 게임", exact: true }).click();
  if ((await count()) !== 1) throw new Error("Saved games are not listed.");
  await page.locator("[data-save]").first().click();
}

async function runMobileChecks(browser, baseUrl, outputDir, consoleErrors) {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await isolateApi(page);
  page.on("console", (msg) => {
    if (msg.type() === "error" && !isExpectedLocalApiError(msg.text())) {
      consoleErrors.push(msg.text());
    }
  });

  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await waitForRelayIdle(page);

  const home = await assertMobilePageFits(page, "home");
  const homeScreenshot = path.join(outputDir, "main-host-mobile-home.png");
  await page.screenshot({ path: homeScreenshot, fullPage: false });

  const layouts = { home };
  const screenshots = [homeScreenshot];
  for (const [label, url] of [
    ["make", "make.html"],
    ["rank", "rank.html"],
    ["gallery", "community-stages/gallery.html"],
    ["creators", "community-stages/creators.html"],
    ["creator", "community-stages/creators.html?github=jungcollin"],
    ["about", "about.html"],
  ]) {
    await page.goto(`${baseUrl}/${url}`, { waitUntil: "networkidle" });
    layouts[label] = await assertMobilePageFits(page, label);
    const screenshot = path.join(outputDir, `main-host-mobile-${label}.png`);
    await page.screenshot({ path: screenshot, fullPage: false });
    screenshots.push(screenshot);
    if (label === "make") await checkGuideCopy(page);
    if (label === "rank") await page.evaluate(async () => {
      const week = document.querySelector('[data-period="week"]');
      const pending = [];
      window.RelayApi.request = () => new Promise(resolve => pending.push(resolve));
      week.click();
      week.click();
      if (week.getAttribute("aria-pressed") !== "true" ||
          !getComputedStyle(week).textDecorationLine.includes("underline")) {
        throw Error("선택한 랭킹 기간의 밑줄이나 선택 상태가 없습니다.");
      }
      for (const score of [3, 1]) {
        pending.pop()({enabled: true, entries: [{rank: 1, tag: "test", score}]});
        await Promise.resolve();
      }
      const rows = document.querySelectorAll("#leaderboard-list li");
      if (rows.length !== 1 || !rows[0].textContent.includes("3개 통과")) {
        throw Error("늦은 응답으로 같은 순위가 중복되거나 이전 기록으로 바뀌었습니다.");
      }
    });
    if (label === "gallery") await checkGallery(page);
  }

  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await waitForRelayIdle(page);

  await startSurvivalRun(page);
  const frame = await waitForStageReady(page);
  const currentId = stageName(frame);
  const portrait = await page.evaluate(id =>
    window.COMMUNITY_STAGE_REGISTRY.some(stage => stage.id === id && stage.supportsPortrait), currentId);
  if (portrait) {
    await page.waitForFunction(() => {
      const r = document.querySelector("#relay-frame").getBoundingClientRect();
      return r.height > r.width && r.top >= 0 && r.bottom <= innerHeight;
    });
  }
  const gameFrame = await readContainerMetrics(page, "#relay-frame");
  const playingScreenshot = path.join(outputDir, "main-host-mobile-stage.png");
  await page.screenshot({ path: playingScreenshot });
  await simulateResult(frame, false);
  await waitForOutcome(page, "failed");
  const gameOver = await assertMobilePageFits(page, "result");
  const gameOverScreenshot = path.join(
    outputDir,
    "main-host-mobile-game-over.png",
  );
  await page.screenshot({ path: gameOverScreenshot, fullPage: false });
  await page.goBack();
  await waitForRelayIdle(page);

  // These six weights used to run off the right edge of the embedded game.
  await page.goto(`${baseUrl}/community-stages/play.html?stage=scale-balance&mode=practice`);
  const practice = page.frameLocator("#play-frame");
  await practice.locator("#begin").tap();
  const weights = practice.locator("#actions button");
  const practiceFrame = await readContainerMetrics(page, "#play-frame");
  const clipped = await weights.evaluateAll(buttons => buttons.some(button => {
    const r = button.getBoundingClientRect();
    return r.left < 0 || r.right > innerWidth || r.bottom > innerHeight || r.height < 44;
  }));
  if (practiceFrame.height <= practiceFrame.width || await weights.count() !== 6 || clipped) {
    throw new Error("Mobile practice controls are clipped or the stage is letterboxed.");
  }
  await weights.last().tap();
  const practiceScreenshot = path.join(outputDir, "main-host-mobile-practice.png");
  await page.screenshot({ path: practiceScreenshot });

  // Rehearsing the example must neither reroll the puzzle nor end a relay run.
  const stage = practice.locator("#stage");
  await stage.evaluate(() => window.relayStageDebug.forceFail());
  await practice.locator("#result .watch").tap();
  await page.evaluate(() => {
    window.stageResults = [];
    const frame = document.querySelector("#play-frame").contentWindow;
    window.addEventListener("message", ({ source, data }) => {
      if (source === frame && data?.channel === "one-life-relay-stage") window.stageResults.push(data.type);
    });
  });
  const example = await stage.evaluate(() => {
    const initial = JSON.parse(window.render_game_to_text());
    document.querySelector("#replay").click();
    window.advanceTime(1600);
    if (document.querySelector("#actions .upcoming")?.dataset.choice !== "0") {
      throw new Error("The example must indicate the first weight before pressing it");
    }
    window.advanceTime(50000);
    const shown = JSON.parse(window.render_game_to_text());
    if (initial.lesson !== "demo" || shown.done < 1 || shown.miss) throw new Error("Broken scale example");
    return initial.goals;
  });
  await practice.locator("#practice").tap();
  await stage.evaluate(() => window.relayStageDebug.forceFail());
  await practice.locator("#retry").tap();
  await stage.evaluate((element, goals) => {
    const s = JSON.parse(window.render_game_to_text());
    if (s.lesson !== "practice" || s.done || s.goals.join() !== goals.join() || element.querySelector(".upcoming")) {
      throw new Error("Practice changed the example or retained the demo pointer");
    }
    window.relayStageDebug.forceClear();
  }, example);
  await practice.locator("#compete").tap();
  if (await page.evaluate(() => window.stageResults.length)) throw new Error("Practice posted a relay result");
  await stage.evaluate(() => window.relayStageDebug.forceFail());
  await page.waitForFunction(() => window.stageResults.length);
  if (await page.evaluate(() => window.stageResults.join() !== "failed" || !document.querySelector("#play-overlay").hidden)) {
    throw new Error("The real result was lost, duplicated or obscured");
  }

  // Copper Helix used to fail before a new player could read the controls.
  await page.goto(`${baseUrl}/community-stages/play.html?stage=copper-helix&mode=practice`);
  await practice.locator("#begin").tap();
  await stage.evaluate(() => window.advanceTime(7200));
  const band = await practice.locator("#band").boundingBox();
  if (!band) throw new Error("Missing speed target");
  await page.touchscreen.tap(band.x + band.width / 2, band.y + band.height / 2);
  await practice.getByRole("button", { name: /지금 고정/ }).tap({ timeout: 7000 });
  const turn = await stage.evaluate(() => JSON.parse(window.render_game_to_text()));
  if (turn.mode !== "running" || turn.done !== 1 || turn.miss !== 0 || !turn.interface.cue.includes("다음 초록 칸")) {
    throw new Error("Tapping the marked speed and lock did not complete one clean turn");
  }
  await practice.locator("#counter").filter({ hasText: "1 / 8" }).waitFor({ timeout: 3000 });
  const copperScreenshot = path.join(outputDir, "main-host-mobile-copper.png");
  await page.screenshot({ path: copperScreenshot });

  await page.click(".play-bar a[href='../index.html']");
  await waitForRelayIdle(page);
  await page.close();

  return {
    layouts: { ...layouts, gameFrame, practiceFrame, gameOver },
    screenshots: [
      ...screenshots,
      playingScreenshot,
      practiceScreenshot,
      copperScreenshot,
      gameOverScreenshot,
    ],
  };
}

async function main() {
  const args = parseArgs(process.argv);
  const repoRoot = path.resolve(__dirname, "../..");
  const outputDir = path.join(repoRoot, "output", "relay-tools");
  const baseUrl = (
    args["base-url"] || "http://127.0.0.1:4173"
  ).replace(/\/$/, "");
  const includeMobile = Boolean(args.mobile);

  fs.mkdirSync(outputDir, { recursive: true });

  // CI에서는 일반 화면 검사와 WebGL 연속 전환 검사를 별도 프로세스로 실행한다.
  const flat = process.env.CI === "true" && !args.webgl;
  const graphics = process.platform === "darwin" && process.env.CHROME_PATH
    ? ["--enable-gpu", "--use-angle=metal"]
    : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || undefined,
    args: ["--mute-audio", ...(flat ? ["--disable-webgl"] : graphics)],
  });
  if (args.webgl) {
    try {
      await checkWebGLRelay(browser, baseUrl);
    } finally { await browser.close(); }
    return;
  }
  if (args["rank-traces"]) {
    try {
      await checkLocalRanking(browser,baseUrl,args["rank-traces"],outputDir);
      console.log("랭킹 입력 재현과 등록 PASS");
    } finally { await browser.close(); }
    return;
  }
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1400 },
  });
  const consoleErrors = [];
  const pageErrors = [];
  page.on("pageerror", (error) => {
    pageErrors.push(String(error && error.message ? error.message : error));
  });
  await isolateApi(page);
  page.on("console", (msg) => {
    if (msg.type() === "error" && !isExpectedLocalApiError(msg.text())) {
      consoleErrors.push(msg.text());
    }
  });

  let currentStep = "goto-home";
  try {
    await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    currentStep = "desktop-guide";
    await page.goto(`${baseUrl}/make.html`, { waitUntil: "networkidle" });
    await checkGuideCopy(page);
    await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
    currentStep = "start-survival-run";
    await startSurvivalRun(page);

    const visitedStageIds = [];
    currentStep = "stage-loop";
    for (;;) {
      const frame = await waitForStageReady(page);
      const stageId = stageName(frame);
      if (visitedStageIds.includes(stageId)) {
        throw new Error(`Relay repeated a stage before exhausting the pool: ${stageId}`);
      }

      visitedStageIds.push(stageId);
      if (visitedStageIds.length === 1) {
        await frame.evaluate(() => { delete window.relayStageDebug; delete window.relayStageMeta; });
      }
      if (visitedStageIds.length === 7) {
        if (await page.textContent("#run-clear-count") !== "6개 통과") throw Error("연속 통과 수가 다릅니다.");
        await simulateResult(frame, false);
        await waitForOutcome(page, "failed");
        break;
      }
      await finishStage(page, frame, true);
    }

    const streakCount = await page.locator("#run-clear-count").textContent();
    const streakCopy = await page
      .locator("#relay-overlay-copy")
      .textContent();
    const streakScreenshot = path.join(
      outputDir,
      "main-host-flow-streak.png",
    );
    currentStep = "streak-screenshot";
    await page.screenshot({ path: streakScreenshot, fullPage: true });

    if (await page.textContent("#relay-overlay-title") !== "6개 연속 통과" ||
        await page.locator("#result-legs li").count() !== 5) throw Error("연속 기록과 최근 게임이 다릅니다.");
    await page.evaluate(() => {
      Object.defineProperty(navigator, "share", { value: undefined });
      Object.defineProperty(navigator, "clipboard", { value: {
        writeText(text) { window.challengeText = text; },
      } });
    });
    await page.click("#earlier-games summary");
    await page.waitForSelector("#earlier-games [data-like]");
    if (await page.locator("#relay-overlay [data-like]").count() !== 7) throw Error("초반 게임이 이력에서 누락됐습니다.");
    await page.click("#relay-share-action");
    const invite = await page.evaluate(() => window.challengeText.split(" ").at(-1));
    if (new URL(invite).search !== "?beat=6") throw Error("도전장에 점수가 없습니다.");
    if (!(await page.textContent("#result-record")).includes("내 최고 6개")) throw Error("공유 후 기록이 사라졌습니다.");

    currentStep = "restart-flow";
    await page.click("#relay-restart");
    const restartFrame = await waitForStageReady(page);
    const restartedStageId = stageName(restartFrame);
    const restartedClearCount = await page
      .locator("#run-clear-count")
      .textContent();

    if (restartedClearCount !== "0개 통과" || restartedStageId === visitedStageIds[0]) {
      throw Error("재시작 시 점수 또는 첫 게임이 바뀌지 않았습니다.");
    }
    await simulateResult(restartFrame, false);
    await waitForOutcome(page, "failed");
    const gameOverCopy = await page
      .locator("#relay-overlay-copy")
      .textContent();
    const gameOverScreenshot = path.join(
      outputDir,
      "main-host-flow-game-over.png",
    );
    await page.screenshot({ path: gameOverScreenshot, fullPage: true });

    await page.goto(invite);
    await waitForRelayIdle(page);
    if (!((await page.textContent("#course-copy")).includes("7개") &&
        (await page.textContent("#personal-best")).includes("6개"))) throw Error("도전 목표 또는 개인 최고 기록이 다릅니다.");
    currentStep = "challenge-load-error";
    await page.evaluate(() => {
      document.querySelector("#start-relay").click();
      window.__relayHostDebug.handleStageLoadTimeout();
    });
    await waitForOutcome(page, "load-failed");
    await page.click("#relay-restart");
    await waitForStageReady(page);
    if (await page.textContent("#run-clear-count") !== "0개 통과" ||
        await page.textContent("#run-record") !== "목표 7개") throw Error("로딩 실패 후 점수나 목표가 바뀌었습니다.");
    currentStep = "ranking-start";
    await page.goto(baseUrl + "/?ranked=1");
    currentStep = "ranking-recovery";
    await checkRankingRecovery(page, outputDir);
    await page.goto(baseUrl + "/?ranked=1");
    await startSurvivalRun(page);
    const rankedFrame = await waitForStageReady(page);
    if (stageName(rankedFrame) !== "amber-press") throw Error("서버가 정한 게임을 열지 않았습니다.");
    currentStep = "ranking-leave-during-verification";
    const failedTitle = await page.textContent("#run-stage-title");
    const previousRuns = await page.evaluate(() => {
      const request = window.RelayApi.request;
      window.RelayApi.request = (path, options) => {
        if (path !== "/v3/results") return request(path, options);
        return new Promise(resolve => { window.finishVerification = resolve; });
      };
      return window.RelayLocalStore.readRuns().length;
    });
    await simulateResult(rankedFrame, false);
    await page.waitForFunction(() => typeof window.finishVerification === "function");
    await page.click("#leave-relay");
    await waitForRelayIdle(page);
    await page.evaluate(() => window.finishVerification({score: 0, finished: true}));
    const runs = await page.evaluate(() => window.RelayLocalStore.readRuns());
    if (runs.length !== previousRuns + 1 || runs[0].score !== 0 || runs[0].title !== failedTitle) {
      throw Error("검증 중 나간 도전이 최근 기록에 한 번만 저장되지 않았습니다.");
    }
    currentStep = "ranking-skip";
    await page.route("**/amber-press/index.html?*", route => route.fulfill({contentType:"text/html",body:""}));
    await page.click("#start-relay");
    await page.waitForSelector('#play-view:not([hidden]) #stage-frame[data-loading="true"]');
    await page.evaluate(() => window.__relayHostDebug.handleStageLoadTimeout());
    await waitForOutcome(page,"load-failed");
    await page.click("#relay-restart");
    const skipped = await waitForStageReady(page);
    if (new URL(skipped.url()).searchParams.has("ranked") ||
        await page.textContent("#run-record") !== "일반 도전") throw Error("건너뛴 게임이 랭킹에 남았습니다.");
    await page.close();

    currentStep = "mobile-checks";
    const mobile = includeMobile
      ? await runMobileChecks(browser, baseUrl, outputDir, consoleErrors)
      : null;

    await browser.close();

    currentStep = "console-errors";
    if (consoleErrors.length) {
      throw new Error(
        `Console errors detected during host flow check:\n${consoleErrors.join("\n")}`,
      );
    }

    currentStep = "done";
    process.stdout.write(
      JSON.stringify(
        {
          ok: true,
          visitedStageIds,
          restart: {
            stageId: restartedStageId,
            clearCount: restartedClearCount,
          },
          overlays: {
            streakCount,
            streakCopy,
            gameOverCopy,
          },
          mobile,
          screenshots: [
            path.relative(repoRoot, streakScreenshot),
            path.relative(repoRoot, gameOverScreenshot),
            ...(mobile
              ? mobile.screenshots.map((screenshotPath) =>
                  path.relative(repoRoot, screenshotPath),
                )
              : []),
          ],
        },
        null,
        2,
      ) + "\n",
    );
  } catch (error) {
    const overlayState = await page
      .evaluate(() => {
        const overlay = document.querySelector("#relay-overlay");
        return {
          hidden: overlay ? overlay.hidden : null,
          title:
            document.querySelector("#relay-overlay-title")?.textContent || "",
          stageTitle:
            document.querySelector("#run-stage-title")?.textContent || "",
          stagePath: document.querySelector("#relay-frame")?.getAttribute("src")?.split("?")[0],
          message: document.querySelector("#relay-overlay-copy")?.textContent || "",
        };
      })
      .catch(() => null);
    process.stderr.write(
      JSON.stringify(
        {
          ok: false,
          step: currentStep,
          overlayState,
          pageErrors,
          consoleErrors,
          error: String(error && error.message ? error.message : error),
        },
        null,
        2,
      ) + "\n",
    );
    process.exit(1);
  }
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exit(1);
});
