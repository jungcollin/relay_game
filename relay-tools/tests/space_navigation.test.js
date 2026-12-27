const { test } = require("node:test");
const assert = require("node:assert/strict");
const Stage = require("../../community-stages/sdk/v2/play");
const lander = require("../../community-stages/lunar-lander/game");
const voidRing = require("../../community-stages/void-ring/game");

test("Landing requires a soft descent, low side velocity, a level pod and both feet on the pad", () => {
  function drop(vx, vy, offset = 0, angle = 0) {
    const s = Stage.create(lander);
    Object.assign(s, { mode: "running", preparing: false, x: s.pad + offset, y: .003, vx, vy, angle });
    Stage.tick(lander, s, Stage.input());
    return s;
  }
  assert.equal(drop(1.4, -2.38).done, 1);
  assert.match(drop(1.41, -2.38).reason, /미끄러/);
  assert.match(drop(.02, -2.39).reason, /하강/);
  assert.match(drop(0, -1, 3.1).reason, /밖에/);
  assert.match(drop(0, -1, 0, .45).reason, /기울/);
});

test("Even at the centre, a transverse wing hits the narrow axis of the moving portal", () => {
  for (let j = 0; j < 6; j++) {
    const s = Stage.create(voidRing);
    s.done = j;
    const p = voidRing.next(s);
    s.x = p.x;
    s.y = p.y;
    s.roll = p.vertical * Math.PI / 2;
    assert.ok(voidRing.fit(s, p) < 1);
    s.roll += Math.PI / 2;
    assert.ok(voidRing.fit(s, p) > 1);
  }
});

test("Keyboard releases fire along the chosen bearing before clearing the active key", () => {
  for (const id of ["ion-sling", "raven-mail"]) {
    const game = require("../../community-stages/" + id + "/game");
    const s = Stage.create(game), i = Stage.input();
    s.mode = "running";
    i.ax = -1;
    Stage.event(game,s,i,"key");
    for(let n = 0; n < 24; n++) Stage.tick(game,s,i);
    i.ax = 0;
    const x = s.x;
    i.key = "Space";
    Stage.event(game,s,i,"down");
    Stage.event(game,s,i,"up");
    assert.equal(i.key, null);
    if (id === "ion-sling") {
      assert.ok(s.flying);
      i.key = "Space";
      i.ax = 1;
      Stage.event(game,s,i,"down");
      assert.equal(s.burns, 1);
    } else {
      assert.ok(x < -1);
      assert.equal(s.endX, x + s.wind);
    }
  }
});

const { play } = require("./stage_inputs");
const { "comet-net": catchComet } = require("./space_games.test");

test("One city hit ends the run even after three catches. Four regular misses also end a run.", () => {
  const city = play("comet-net", (s, input) => {
    if (s.done < 3) catchComet(s,input);
  });
  assert.equal(city.done, 3);
  assert.match(city.reason, /도시/);
  const rooftop = play("comet-net", (s, input) => {
    if (s.miss + s.done === 3) catchComet(s,input);
  });
  assert.equal(rooftop.miss, 4);
  assert.match(rooftop.reason, /네 개/);
});

test("Disengaging the date ring protects its teeth from a fast lunar adjustment", () => {
  const fast = (s,{move}) => move(.906,.5);
  assert.match(play("orrery-sync", fast).reason, /헛돌/);
  const free = play("orrery-sync",(s,input)=>{
    if(s.clutch) input.tap();
    fast(s,input);
  });
  assert.equal(free.strain,0);
  assert.equal(free.date,0);
});

test("Stowing protects the dish but blocks signal collection", () => {
  const open=play("radio-slew");
  const folded=play("radio-slew",(s,{hold})=>hold(true,.831,.89,0));
  assert.match(open.reason,/돌풍/);
  assert.ok(folded.safe>=5);
  assert.equal(folded.strain,0);
  assert.equal(folded.lock,0);
});

test("An obscured plate and losing the comet are separate tracking failures", () => {
  assert.match(play("telescope-slew").reason,/시야/);
  assert.match(play("telescope-slew",(s,{tap})=>{if(s.cloud)tap();}).reason,/구름/);
});
