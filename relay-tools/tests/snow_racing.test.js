const { test } = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const Race = require("../../community-stages/sdk/v2/sport/race");

function run(course, drive) {
  const state = Race.create(course);
  state.mode = "running";
  const input = { left: false, right: false, held: false };
  for (let i = 0; i < 70 / Race.dt && state.mode === "running"; i++) {
    if (drive && i % 12 === 0) drive(course, state, input);
    Race.tick(course, state, input);
  }
  return state;
}

function drive(course, state, input) {
  if (course.sport === "jump") {
    const down = state.phase === "approach" && state.z < 100;
    input.pressed = down && !input.held;
    input.released = !down && input.held;
    input.held = down;
    input.target = state.phase === "flight" ? [0, .57, -.65, .7][state.round] : null;
  } else {
    const gate = (course.gates || course.trees)[state.next];
    input.target = gate?.x || 0;
    input.held = !!gate?.limit && (gate.z - state.z) / state.speed < 1.55 && state.speed > gate.limit - .77;
  }
}

for (const id of ["ski-slalom", "ski-jump", "luge-line", "avalanche-sled"]) {
  const track = require("../../community-stages/" + id + "/run");
  test(id + " requires input and can be completed on one life", () => {
    assert.equal(run(track).mode, "failed");
    const result = run(track, drive);
    assert.equal(result.mode, "cleared", result.reason);
    assert.ok(result.elapsed > 30 && result.elapsed < 55);
    assert.ok(result.points > 0);
    if (track.sport === "jump") assert.equal(result.distances.length, 3);
    else assert.equal(result.next, (track.gates || track.trees).length);
  });
}

test("Luge banking punishes overspeed even when the line is correct", () => {
  const result = run(require("../../community-stages/luge-line/run"), (track, state, input) => {
    drive(track, state, input);
    input.held = false;
  });
  assert.equal(result.mode, "failed");
  assert.equal(result.next, 2);
  assert.match(result.reason, /전복/);
});

test("Ski jump needs a stable landing stance after takeoff", () => {
  const result = run(require("../../community-stages/ski-jump/run"), (track, state, input) => {
    drive(track, state, input);
    input.target = null;
  });
  assert.equal(result.mode, "failed");
  assert.match(result.reason, /착지/);
});

