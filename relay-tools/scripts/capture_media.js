#!/usr/bin/env node
// 게임의 "시범 보기"를 조작 표시 없이 캔버스에서 찍어 홈과 목록에 쓴다. 운영자 도구이며 만든이는 실행하지 않는다.
//   node relay-tools/scripts/capture_media.js --base-url http://127.0.0.1:4173 [--stage a,b] [--clips]
// --stage가 없으면 아직 없는 것만 만든다. 스틸은 게임 전체, --clips는 릴레이 후보와 홈 대표 게임이다.
// 시범 보기가 없는 게임은 건너뛰고 thumbnail.png를 쓴다. ffmpeg와 cwebp가 필요하다.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const { eligiblePool } = require("../../app/domain/daily-v2.js");

const root = path.resolve(__dirname, "../..");
const out = path.join(root, "assets/media");
const FEATURED = require("../../content/featured.json").stageIds;
const SIZES = { w: [1152, 720, 768], t: [720, 1080, 560] };
const SECONDS = 5;

const arg = (name) => {
  const index = process.argv.indexOf(`--${name}`);
  return index < 0 ? null : process.argv[index + 1] || true;
};

async function openDemo(browser, baseUrl, id, width, height) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.goto(`${baseUrl}/community-stages/${id}/index.html`, { waitUntil: "load", timeout: 40000 });
  await page.waitForSelector(".watch", { state: "attached", timeout: 8000 });
  await page.waitForFunction(() => {
    const button = document.getElementById("begin") || document.getElementById("go");
    return button && !button.disabled;
  }, null, { timeout: 20000 });
  await page.waitForTimeout(600);
  await page.evaluate(() => document.querySelector(".watch").click());
  await page.waitForTimeout(800);
  return page;
}

async function still(browser, baseUrl, id) {
  const page = await openDemo(browser, baseUrl, id, 780, 520);
  await page.waitForTimeout(1800);
  await page.addStyleTag({ content: "body *{visibility:hidden!important}canvas{visibility:visible!important;outline:0!important}" });
  const png = path.join(os.tmpdir(), `${id}-still.png`);
  await page.screenshot({ path: png });
  await page.close();
  execFileSync("cwebp", ["-quiet", "-q", "80", png, "-o", path.join(out, `${id}.webp`)]);
  fs.unlinkSync(png);
}

async function clip(browser, baseUrl, id, kind) {
  const [width, height, small] = SIZES[kind];
  // 추천 게임은 만든이 페이지에서 화면 폭 전체로 나오므로 크게 남긴다.
  const large = kind === "w" && FEATURED.includes(id);
  const scale = large ? 1152 : small;
  const page = await openDemo(browser, baseUrl, id, width, height);
  const data = await page.evaluate(async (seconds) => {
    const recorder = new MediaRecorder(document.querySelector("canvas").captureStream(30), {
      mimeType: "video/webm;codecs=vp9", videoBitsPerSecond: 12e6,
    });
    const chunks = [];
    recorder.ondataavailable = (event) => chunks.push(event.data);
    recorder.start();
    await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
    await new Promise((resolve) => { recorder.onstop = resolve; recorder.stop(); });
    const bytes = new Uint8Array(await new Blob(chunks).arrayBuffer());
    let text = "";
    for (let index = 0; index < bytes.length; index += 32768) {
      text += String.fromCharCode.apply(null, bytes.subarray(index, index + 32768));
    }
    return btoa(text);
  }, SECONDS);
  await page.close();
  const webm = path.join(os.tmpdir(), `${id}-${kind}.webm`);
  fs.writeFileSync(webm, Buffer.from(data, "base64"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", webm, "-an", "-r", "30", "-vf", `scale=${scale}:-2`,
    "-c:v", "libx264", "-crf", large ? "27" : "29", "-maxrate", large ? "1500k" : "620k", "-bufsize", large ? "3000k" : "1240k", "-preset", "slow",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.join(out, `${id}-${kind}.mp4`)]);
  fs.unlinkSync(webm);
}

async function main() {
  const baseUrl = String(arg("base-url") || "http://127.0.0.1:4173").replace(/\/$/, "");
  const entries = JSON.parse(fs.readFileSync(path.join(root, "content/catalog.json"), "utf8")).entries;
  const rules = JSON.parse(fs.readFileSync(path.join(root, "content/daily-rules.json"), "utf8"));
  const picked = typeof arg("stage") === "string" ? arg("stage").split(",") : null;
  const has = (name) => fs.existsSync(path.join(out, name));
  fs.mkdirSync(out, { recursive: true });
  const jobs = (picked || entries.map((entry) => entry.id))
    .filter((id) => picked || !has(`${id}.webp`))
    .map((id) => [`${id} still`, (browser) => still(browser, baseUrl, id)]);
  if (arg("clips")) {
    const ids = picked || [...new Set([...eligiblePool(entries, rules).map((entry) => entry.id), ...FEATURED])];
    for (const id of ids) {
      for (const kind of Object.keys(SIZES)) {
        if (picked || !has(`${id}-${kind}.mp4`)) jobs.push([`${id} ${kind}`, (browser) => clip(browser, baseUrl, id, kind)]);
      }
    }
  }
  const browser = await chromium.launch({ args: ["--mute-audio", "--use-angle=metal", "--ignore-gpu-blocklist", "--enable-gpu"] });
  const skipped = [];
  await Promise.all([0, 1, 2].map(async () => {
    while (jobs.length) {
      const [label, run] = jobs.shift();
      try { await run(browser); } catch (error) { skipped.push(`${label}: ${error.message.split("\n")[0]}`); }
    }
  }));
  await browser.close();
  writeManifest();
  process.stdout.write(`${JSON.stringify({ skipped }, null, 2)}\n`);
}

function writeManifest() {
  const files = fs.readdirSync(out);
  const still = files.filter((name) => name.endsWith(".webp")).map((name) => name.slice(0, -5)).sort();
  const clips = files.filter((name) => name.endsWith("-w.mp4")).map((name) => name.slice(0, -6))
    .filter((id) => files.includes(`${id}-t.mp4`)).sort();
  fs.writeFileSync(path.join(out, "index.js"), `window.RELAY_MEDIA = ${JSON.stringify({ still, clips })};\n`);
}

main().catch((error) => {
  process.stderr.write(`${error.message}\n`);
  process.exit(1);
});
