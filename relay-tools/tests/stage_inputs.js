const { test } = require("node:test");
const assert = require("node:assert/strict");
const Stage = require("../../community-stages/sdk/v2/play");

// Test drivers can only interact with the stage via the same controls as the browser.
function play(id, drive, trace, seed = 2976) {
  const game = require("../../community-stages/" + id + "/game");
  // Fix the initial seed for stages that randomize each round, so replays are comparable.
  const s = Stage.create(game,seed), i = Stage.input();
  s.mode = "running";
  let tick = 0;
  function send(type, x = i.x, y = i.y, choice = -1) {
    if (type === "down") i.choice = choice;
    i.dx = x - i.x;
    i.dy = y - i.y;
    i.x = x;
    i.y = y;
    if (type === "move") i.drag = true;
    trace?.push([tick, type, x, y, choice]);
    Stage.event(game, s, i, type);
  }
  function hold(down, x, y, choice) {
    if (!!down !== i.held) send(down ? "down" : "up", x, y, choice);
  }
  function tap(x = .48, y = .55, choice) {
    hold(true, x, y, choice);
    hold(false);
  }
  function move(x, y) {
    if (!i.held) hold(true, .5, .5);
    send("move", x, y);
  }
  const input = { i, tap, hold, move, choice: n => tap(.5, .5, n) };
  for (; tick < (game.limit + 1) / Stage.dt && s.mode === "running"; tick++) {
    if (drive && tick % 12 === 0) drive(s, input, game.hud(s, i));
    Stage.tick(game, s, i);
  }
  trace?.push([tick, "end"]);
  return s;
}

function checkStages(drivers) {
  for (const [id, drive] of Object.entries(drivers)) {
    test(id + " requires input and is winnable in a single run", () => {
      assert.equal(play(id).mode, "failed");
      const s = play(id, drive);
      assert.equal(s.mode, "cleared", s.reason);
      assert.ok(s.elapsed > 0 && s.score > 0);
      assert.deepEqual(s, play(id, drive), "replay must not retain the previous run");
    });
  }
}

module.exports = { play, checkStages };
