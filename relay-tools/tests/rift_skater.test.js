const test = require("node:test");
const assert = require("node:assert/strict");
const run = require("../../community-stages/rift-skater/run");

const start = () => ({ ...run.newRun(), mode: "running" });

test("Rift Skater: opposite turns, release, and falling without input", () => {
  const s = start();
  for (let i = 0; i < 50; i++) run.tick(s, 1);
  assert.ok(s.x > 1.8);
  for (let i = 0; i < 100; i++) run.tick(s, -1);
  assert.ok(s.x < -1.8);
  const idle = start();
  for (let i = 0; i < 900; i++) run.tick(idle, 0);
  assert.equal(idle.mode, "failed");
  assert.ok(idle.z >= 54 && idle.z < 56);
});

test("Every full rift has a continuous take-off window at 60 Hz", () => {
  run.rifts.forEach((r, next) => {
    if (!r.gap) return;
    let window = 0;
    for (let lead = 0; lead < 64; lead++) {
      const s = { ...start(), next, z: r.start - 12 };
      while (s.mode === "running" && s.z < r.start - (10.7 + r.start / run.goal * 3.5) * lead / 60) run.tick(s, 0);
      run.jump(s);
      for (let i = 0; i < 150; i++) run.tick(s, 0);
      if (s.mode !== "running") break;
      window++;
    }
    assert.ok(window >= 24, "gap at " + r.start + " allows only " + window + " frames");
  });
});

test("A complete run with steering and timed jumps, with and without spins", () => {
  let plainScore;
  for (const spins of [false, true]) {
    const s = start();
    for (let i = 0; i < 55 / run.step && s.mode === "running"; i++) {
      const r = run.rifts[s.next];
      if (r?.gap && run.cue(s) === "지금 점프" && r.start - s.z < 4) run.jump(s);
      if (spins && s.air > 0.22 && !s.spin) run.jump(s);
      const target = r && !r.gap ? (r.left < -5 ? 3.4 : -3.4) : 0;
      run.tick(s, target - s.x);
    }
    assert.equal(s.mode, "cleared", "stopped at " + s.z);
    assert.equal(s.next, run.rifts.length);
    assert.ok(s.points > 0 && s.elapsed > 40 && s.elapsed < 48);
    if (spins) assert.ok(s.points > plainScore);
    else plainScore = s.points;
  }
});
