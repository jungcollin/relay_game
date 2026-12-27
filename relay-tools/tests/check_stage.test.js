const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const os = require("node:os");
const fs = require("node:fs");

const {
  assertMobileLayoutMetrics,
  findOverflowingElements,
  isAllowedRequestUrl,
  parseChangedStageSlugs,
  parseStageRenderText,
  stageThumbnailPath,
} = require("../scripts/check_stage.js");

test("parseChangedStageSlugs finds changed stage dirs, handles renames, and deduplicates", () => {
  const gitStatus = [
    " M community-stages/moth-lamp/index.html",
    " M community-stages/moth-lamp/meta.json",
    "R  community-stages/old-stage/index.html -> community-stages/new-stage/index.html",
    "?? community-stages/new-stage/meta.json",
    " M styles.css",
  ].join("\n");

  assert.deepEqual(parseChangedStageSlugs(gitStatus), ["moth-lamp", "new-stage"]);
});

test("findOverflowingElements returns only entries that exceed the mobile viewport width", () => {
  const elements = [
    { label: "safe", left: 0, right: 390, width: 390 },
    { label: "right-overflow", left: 8, right: 404, width: 396 },
    { label: "left-overflow", left: -8, right: 120, width: 128 },
  ];

  assert.deepEqual(
    findOverflowingElements(elements, 390).map((entry) => entry.label),
    ["right-overflow", "left-overflow"]
  );
});

test("assertMobileLayoutMetrics rejects horizontal overflow and undersized canvases", () => {
  const stageMeta = { id: "mobile-layout-stage" };
  const validMetrics = {
    viewport: { width: 390, height: 844 },
    documentScrollWidth: 390,
    canvas: { width: 390, height: 420 },
    elements: [{ label: "canvas#game", left: 0, right: 390, width: 390 }],
  };

  assert.doesNotThrow(() => assertMobileLayoutMetrics(validMetrics, stageMeta, "running"));
  assert.throws(
    () =>
      assertMobileLayoutMetrics(
        {
          ...validMetrics,
          documentScrollWidth: 410,
        },
        stageMeta,
        "menu"
      ),
    /overflows horizontally/
  );
  assert.throws(
    () =>
      assertMobileLayoutMetrics(
        {
          ...validMetrics,
          elements: [{ label: "button.mobile-btn", left: 0, right: 410, width: 410 }],
        },
        stageMeta,
        "failed"
      ),
    /overflowing elements/
  );
  assert.throws(
    () =>
      assertMobileLayoutMetrics(
        {
          ...validMetrics,
          canvas: { width: 240, height: 180 },
        },
        stageMeta,
        "running"
      ),
    /canvas is too narrow|canvas is too short/
  );
});

test("parseStageRenderText returns parsed stage state only for valid JSON objects", () => {
  assert.deepEqual(parseStageRenderText('{"mode":"running","time_remaining":12.4}'), {
    mode: "running",
    time_remaining: 12.4,
  });
  assert.equal(parseStageRenderText(""), null);
  assert.equal(parseStageRenderText("not-json"), null);
  assert.equal(parseStageRenderText("123"), null);
});

test("stageThumbnailPath points at the stage-local thumbnail.png file", () => {
  assert.equal(
    stageThumbnailPath("/tmp/repo", "meteor-dodge"),
    "/tmp/repo/community-stages/meteor-dodge/thumbnail.png"
  );
});

test("network guard allows only the configured local origin and inert URL schemes", () => {
  const origin = "http://127.0.0.1:4173";
  assert.equal(isAllowedRequestUrl(`${origin}/community-stages/test/index.html`, origin), true);
  assert.equal(isAllowedRequestUrl("data:text/plain,ok", origin), true);
  assert.equal(isAllowedRequestUrl("https://attacker.example/exfiltrate", origin), false);
  assert.equal(isAllowedRequestUrl("http://127.0.0.1:9999/private", origin), false);
});

test("assertEssentialFiles asks only for the host bridge and a thumbnail", () => {
  const { assertEssentialFiles } = require("../scripts/check_essentials.js");
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "relay-essentials-"));
  const write = (name, value) => fs.writeFileSync(path.join(dir, name), value);
  write("index.html", '<script src="../relay-runtime.js"></script><script src="play.js"></script>');
  write("play.js", "relay.onStageReady(); relay.onStageCleared();");
  assert.throws(() => assertEssentialFiles(dir), /onStageFailed/);
  write("play.js", "relay.onStageReady(); relay.onStageCleared(); relay.onStageFailed();");
  assert.throws(() => assertEssentialFiles(dir), /thumbnail\.png/);
  write("thumbnail.png", Buffer.from("\x89PNG\r\n", "latin1"));
  assert.doesNotThrow(() => assertEssentialFiles(dir));
});
