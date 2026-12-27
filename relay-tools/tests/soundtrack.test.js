const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

test("after a missed frame the chart follows the song without seeking, even on a non-range server", () => {
  const media = {
    currentTime: 0,
    paused: true,
    play() { this.paused = false; return Promise.resolve(); },
    pause() { this.paused = true; },
  };
  const document = { addEventListener(name, handler) { this[name] = handler; } };
  const context = { Audio: function () { return media; }, document };
  const src = fs.readFileSync(require.resolve("../../community-stages/sdk/v2/soundtrack"), "utf8");
  vm.runInNewContext(src, context);
  const view = context.soundtrack({ render() {} }, "test.mp3");
  view.reset();
  media.currentTime = 14.875;
  view.render({ mode: "running", elapsed: 14.625 });
  assert.equal(media.currentTime, 14.875);
  assert.equal(view.delta(14.625, .12), .25);
  document.hidden = true;
  document.visibilitychange();
  assert.equal(media.paused, true);
  document.hidden = false;
  document.visibilitychange();
  assert.equal(media.paused, false);
  assert.equal(view.delta(14.875, .1), 0);
  for (let j = 0; j < 16; ++j) view.delta(14.875, .1);
  assert.equal(view.delta(14.875, .1), .1);
  assert.equal(media.paused, true);
  view.reset();
  assert.equal(media.currentTime, 0);
  assert.equal(media.paused, false);
  view.render({ mode: "failed" });
  assert.equal(media.paused, true);
});
