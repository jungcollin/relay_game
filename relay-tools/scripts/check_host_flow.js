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
  await frame.waitForFunction(
    () => !!window.relayStageDebug && !!window.relayStageMeta,
    null,
    {
      timeout: 8000,
    },
  );
  return frame;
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

async function startDailyRun(page) {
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

async function readViewportMetrics(page) {
  return page.evaluate(() => {
    const viewport = {
      width: window.innerWidth,
      height: window.innerHeight,
    };
    const elements = Array.from(document.querySelectorAll("body *"))
      .filter((element) => {
        // 가로로 넘겨 보는 줄은 화면 밖으로 이어지는 것이 정상이다.
        if (element.closest(".chips > *, .event-list > *, .sr-only")) {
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
    if (label === "gallery") await checkGallery(page);
  }

  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" });
  await waitForRelayIdle(page);

  await startDailyRun(page);
  const frame = await waitForStageReady(page);
  const currentId = await frame.evaluate(() => window.relayStageMeta.id);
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
  await frame.evaluate(() => {
    window.relayStageDebug.forceFail();
  });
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

  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROME_PATH || undefined,
    args: process.platform === "darwin" && process.env.CHROME_PATH
      ? ["--mute-audio", "--enable-gpu", "--use-angle=metal"]
      : ["--mute-audio", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1400 },
  });
  const consoleErrors = [];
  const pageErrors = [];
  page.on("pageerror", (error) => {
    pageErrors.push(String(error && error.message ? error.message : error));
  });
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
    currentStep = "start-daily-run";
    await startDailyRun(page);

    const visitedStageIds = [];
    currentStep = "stage-loop";
    for (;;) {
      const frame = await waitForStageReady(page);
      const stageId = await frame.evaluate(() => window.relayStageMeta.id);
      if (visitedStageIds.includes(stageId)) {
        throw new Error(`Relay repeated a stage before all-clear: ${stageId}`);
      }

      visitedStageIds.push(stageId);
      await frame.evaluate(() => {
        window.relayStageDebug.forceClear();
      });

      if (visitedStageIds.length === 5) {
        await waitForOutcome(page, "all-clear");
        break;
      }
      await page.waitForFunction(
        (id) => document.querySelector("#stage-frame")?.dataset.loading === "true" ||
          !document.querySelector("#relay-frame")?.src.includes(`/${id}/`),
        stageId,
      );
    }

    const allClearCount = await page.locator("#run-clear-count").textContent();
    const allClearCopy = await page
      .locator("#relay-overlay-copy")
      .textContent();
    const allClearScreenshot = path.join(
      outputDir,
      "main-host-flow-all-clear.png",
    );
    currentStep = "all-clear-screenshot";
    await page.screenshot({ path: allClearScreenshot, fullPage: true });

    currentStep = "restart-flow";
    await page.click("#relay-restart");
    const restartFrame = await waitForStageReady(page);
    const restartedStageId = await restartFrame.evaluate(
      () => window.relayStageMeta.id,
    );
    const restartedClearCount = await page
      .locator("#run-clear-count")
      .textContent();

    await restartFrame.evaluate(() => {
      window.relayStageDebug.forceFail();
    });
    await waitForOutcome(page, "failed");
    const gameOverCopy = await page
      .locator("#relay-overlay-copy")
      .textContent();
    const gameOverScreenshot = path.join(
      outputDir,
      "main-host-flow-game-over.png",
    );
    await page.screenshot({ path: gameOverScreenshot, fullPage: true });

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
            allClearCount,
            allClearCopy,
            gameOverCopy,
          },
          mobile,
          screenshots: [
            path.relative(repoRoot, allClearScreenshot),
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
