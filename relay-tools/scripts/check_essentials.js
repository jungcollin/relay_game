// make.md의 "꼭 지킬 것" 중 기계로 확인할 수 있는 것만 본다. 재미, 그림, 코드 구조는 보지 않는다.
const fs = require("fs");
const path = require("path");

const MAX_THUMBNAIL_BYTES = 1024 * 1024;
const READY_TIMEOUT_MS = 20000;

function assertEssentialFiles(stageDir) {
  const html = fs.readFileSync(path.join(stageDir, "index.html"), "utf8");
  const source = fs
    .readdirSync(stageDir, { recursive: true })
    .filter((file) => /\.(?:html|js)$/i.test(file))
    .map((file) => fs.readFileSync(path.join(stageDir, file), "utf8"))
    .join("\n");
  if (!html.includes("../relay-runtime.js")) {
    throw new Error("index.html에서 ../relay-runtime.js를 불러오세요.");
  }
  for (const name of ["onStageReady", "onStageCleared", "onStageFailed"]) {
    if (!source.includes(name)) {
      throw new Error(`사이트에 결과를 알리는 ${name} 호출이 없습니다.`);
    }
  }
  const thumbnail = path.join(stageDir, "thumbnail.png");
  if (!fs.existsSync(thumbnail)) {
    throw new Error("실제 플레이 장면을 thumbnail.png로 저장하세요.");
  }
  const bytes = fs.readFileSync(thumbnail);
  if (bytes.toString("latin1", 1, 4) !== "PNG" || bytes.length > MAX_THUMBNAIL_BYTES) {
    throw new Error("thumbnail.png는 1MB 이하의 PNG여야 합니다.");
  }
}

async function openInHost({ browser, guard, baseUrl, stageMeta, outputDir, device }) {
  const page = await browser.newPage(device.options);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    // 자동 포커스 차단은 게임 잘못이 아니다.
    if (message.type() === "error" && !message.text().includes("focus-without-user-activation")) {
      errors.push(message.text());
    }
  });
  await guard(page, new URL(baseUrl).origin);
  await page.goto(`${baseUrl}/robots.txt`, { waitUntil: "domcontentloaded" });
  errors.length = 0;
  await page.evaluate((src) => {
    const token = crypto.randomUUID();
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts allow-pointer-lock");
    frame.style.cssText = "position:fixed;inset:0;width:100%;height:100%;border:0";
    window.stageMessages = [];
    window.addEventListener("message", (event) => {
      if (event.source === frame.contentWindow && event.data?.token === token) {
        window.stageMessages.push({ type: event.data.type, id: event.data.payload?.id });
      }
    });
    document.body.replaceChildren(frame);
    frame.src = `${src}?relayToken=${token}`;
  }, `./community-stages/${stageMeta.dir}/index.html`);
  const ready = await page
    .waitForFunction(
      (id) => window.stageMessages.some((message) => message.type === "ready" && message.id === id),
      stageMeta.id,
      { timeout: READY_TIMEOUT_MS },
    )
    .then(() => true, () => false);
  await page.waitForTimeout(800);
  const screenshot = path.join(outputDir, `${stageMeta.dir}-${device.name}.png`);
  await page.screenshot({ path: screenshot });
  const frame = page.frames().find((item) => item !== page.mainFrame());
  const width = await frame.evaluate(() => ({
    content: document.documentElement.scrollWidth,
    view: window.innerWidth,
  }));
  await page.close();
  if (errors.length) {
    throw new Error(`${device.label}에서 오류가 났습니다.\n${[...new Set(errors)].join("\n")}`);
  }
  if (!ready) {
    throw new Error(`onStageReady({ id: "${stageMeta.id}" })가 ${READY_TIMEOUT_MS / 1000}초 안에 오지 않았습니다.`);
  }
  if (width.content > width.view + 4) {
    throw new Error(`${device.label}에서 화면이 가로로 넘칩니다. (${width.content}px > ${width.view}px)`);
  }
  return screenshot;
}

async function checkEssentials({ browser, guard, baseUrl, stageMeta, stageDir, outputDir }) {
  assertEssentialFiles(stageDir);
  const screenshots = [];
  for (const device of [
    { name: "phone", label: "휴대폰 세로 화면", options: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: "desktop", label: "컴퓨터 화면", options: { viewport: { width: 1280, height: 720 } } },
  ]) {
    screenshots.push(await openInHost({ browser, guard, baseUrl, stageMeta, outputDir, device }));
  }
  return {
    ok: true,
    stage: stageMeta.id,
    stageDir: stageMeta.dir,
    screenshots,
    playUrl: `${baseUrl}/community-stages/play.html?stage=${stageMeta.id}`,
    notChecked: "성공과 실패는 playUrl에서 직접 한 번씩 확인하세요.",
  };
}

module.exports = { assertEssentialFiles, checkEssentials };
