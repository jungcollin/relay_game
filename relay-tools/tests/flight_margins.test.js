const { test } = require("node:test");
const assert = require("node:assert/strict");
const { play } = require("./stage_inputs");
const falcon = require("../../community-stages/falcon-dive/game");

test("A dive works throughout the approach cue, and has consequences outside it", () => {
  for (const offset of [-5, -2.74, 0, 2.74, 5]) {
    const s = play("falcon-dive", (s, { i, hold, move }) => {
      const target = falcon.next(s);
      const x = .5 + target.x / 17.426;
      if (s.pull || target.z - s.z > s.reach + offset) hold(false);
      else if (!i.held) hold(true, x, .57);
      else if (Math.abs(x - i.x) > .03) move(x, .57);
    });
    assert.equal(s.mode, Math.abs(offset) < 3 ? "cleared" : "failed", offset + "m");
  }
});

test("An unattended pigeon following the lure is vulnerable to the hawk", () => {
  const s = play("pigeon-loft", (s, { i, move }) => {
    if (!i.held) move(.22, .24);
  });
  assert.match(s.reason, /매가/);
  assert.equal(s.done, 0);
});
