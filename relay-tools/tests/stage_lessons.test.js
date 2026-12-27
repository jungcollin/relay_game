const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Stage = require("../../community-stages/sdk/v2/play");
const { entries } = require("../../content/catalog.json");

function replay(game, id, moves, end, flat = false) {
  const s = Stage.create(game, 2976), input = Stage.input();
  s.mode = "running";
  let next = 0, lastPress = -1;
  for (let tick = 0; tick < end * 12; tick++) {
    while (moves[next]?.[0] * 12 === tick) {
      const move = moves[next++];
      if (move.length > 1 && !input.held) {
        assert.notEqual(tick, lastPress, id + " needs time between separate taps");
        lastPress = tick;
      }
      if (flat && move.length === 3 && move[1] !== "speed") {
        assert.equal(typeof game.flat.cursor, "function", id);
        const [x, y] = game.flat.cursor(move[1], move[2], s, input);
        assert.ok([x, y].every(n => n === null || Number.isFinite(n)), id);
        input.hit = game.pickFlat(x, y);
      }
      Stage.demonstrate(game, s, input, move);
    }
    Stage.tick(game, s, input);
  }
  assert.equal(next, moves.length, id);
  assert.equal(s.mode, "running", id + " " + s.reason);
  assert.equal(s.miss, 0, id);
  return [s.done, s.score];
}

test("each stage using the shared player or lesson has a timed example, with no misses or terminal events during playback", () => {
  const stages = entries;
  assert.ok(stages.length);
  for (const { id } of stages) {
    const dir = path.resolve(__dirname, "../../community-stages", id);
    const html = fs.readFileSync(path.join(dir, "index.html"), "utf8");
    if (!/sdk\/v2\/(play|sport\/race|lesson)\.js|lesson-data/.test(html)) continue;
    const data = html.match(/id="lesson-data">([\s\S]+?)<\/script>/);
    assert.ok(data && html.includes("../sdk/v2/lesson.js") && html.includes("../sdk/v2/lesson.css"), id);
    const { steps, moves, end } = JSON.parse(data[1]);
    assert.ok(steps.length > 1 && steps[0][0] === 0 && moves.length > 0, id);
    for (const [n, [at, caption]] of steps.entries()) {
      assert.ok(caption.trim() && at < (steps[n + 1]?.[0] ?? end), id);
    }
    for (const [n, [at]] of moves.entries()) {
      assert.ok(Number.isInteger(at) && at >= (moves[n - 1]?.[0] ?? 0) && at < end, id);
    }
    if (!html.includes("mountStage(")) continue; // Snow courses use their own race simulation.
    const game = require(path.join(dir, "game"));
    if (game.prepare) assert.equal(moves[0][0], 0, id + " practice waits for the first gesture");
    const expected = replay(game, id, moves, end);
    if (game.pickFlat) assert.deepEqual(replay(game, id, moves, end, true), expected, id);
  }
});

test("preparation keeps hazards still until input or the countdown ends", () => {
  const game = require("../../community-stages/cliff-belay/game");
  for (const action of ["down", "key", null]) {
    const s = Stage.create(game), i = Stage.input();
    s.mode = "running";
    for (let tick = 0; tick < 3 * 120; tick++) Stage.tick(game, s, i);
    assert.ok(s.preparing && s.mode === "running" && !s.miss);
    if (action) Stage.event(game, s, i, action);
    else for (let tick = 0; tick < 121; tick++) Stage.tick(game, s, i);
    assert.equal(s.preparing, false);
  }
});

test("a short first tap before charging or aiming explains the required gesture once", () => {
  for (const id of ["ice-geyser", "pile-driver", "clock-ride", "tandoor-wall"]) {
    const game = require("../../community-stages/" + id + "/game");
    const s = Stage.create(game, 2976), i = Stage.input();
    s.mode = "running";
    const advance = ticks => {
      for (let n = 0; n < ticks; n++) Stage.tick(game, s, i);
    };
    function tap() {
      Stage.event(game, s, i, "down");
      advance(9);
      Stage.event(game, s, i, "up");
    }
    advance(24);
    tap();
    assert.ok(s.noticeTime > 0 && s.notice, id);
    advance(190);
    assert.equal(s.mode, "running", id);
    assert.equal(s.miss, 0, id);
    tap();
    advance(240);
    assert.equal(s.mode, "failed", id);
  }
});
