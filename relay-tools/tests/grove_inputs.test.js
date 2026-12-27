const {test}=require("node:test");
const assert=require("node:assert/strict");
const {play}=require("./stage_inputs");
const drives=require("./grove_games.test");


test("wet rock drains grip and eight timed grips still need the mantle",()=>{
  const id="moss-climb",slip=play(id,(s,a)=>a.tap()),win=play(id,drives[id]);
  assert.ok(slip.fall>0&&slip.grip===0);
  assert.ok(win.perfect===8&&win.mantle===1);
});

test("the canopy line needs a separate crossing at each fork",()=>{
  const id="vine-switch";
  const fall=play(id,(s,a)=>{if(s.done<4)drives[id](s,a);});
  assert.ok(fall.done===4&&fall.fall>0&&fall.z<118);
  assert.equal(play(id,drives[id]).perfect,6);
});


test("the light calls moths but prolonged exposure burns them",()=>{
  const id="moth-lamp";
  assert.match(play(id).reason,/꺼졌/);
  assert.match(play(id,(s,a)=>a.move(.5,.621)).reason,/데었/);
  const win=play(id,drives[id]);
  assert.ok(win.calls>1&&win.moths.every(q=>q.safe));
});

test("fireflies need a slow return after joining the moving torch",()=>{
  const id="firefly-well";
  const r=play(id,(s,a)=>a.move(.5+.318*Math.sign(Math.sin(s.elapsed*5)),.458));
  assert.equal(r.mode,"failed");
  assert.equal(play(id,drives[id]).flies.filter(q=>q.home).length,12);
});


test("moonlight reaches five flowers including a path through four mirrors",()=>{
  const id="moonlight-greenhouse";
  assert.equal(play(id).done,0);
  const r=play(id,drives[id]);
  assert.equal(r.beam.filter(q=>q.hit>=0).length,4);
  assert.ok(r.bloom.every(v=>v===1));
});

test("vault rescue spends time at each pot and a dash has a cooldown",()=>{
  const id="spore-vault";
  const still=play(id);assert.equal(still.miss,3);
  const r=play(id,drives[id]);
  assert.ok(r.dashes>0&&r.charge.every(t=>t===1)&&r.elapsed>=6/1.218);
  const repeat=play(id,(s,a)=>a.tap());
  assert.ok(repeat.dashes<=Math.ceil(repeat.elapsed/.986));
});

test("changing departure time can avoid spore clouds on the same route",()=>{
  const id="spore-vault",drive=drives[id];
  for(const seed of [56355,17078,44857,5524]){
    const early=play(id,drive,undefined,seed);
    const delayed=play(id,(s,a)=>{if(s.elapsed>=.75)drive(s,a);},undefined,seed);
    assert.equal(delayed.mode,"cleared","seed "+seed);
    assert.ok(delayed.miss<early.miss);
  }
});


test("leaping for high spores changes collection and missing the stem is lethal",()=>{
  const id="mushroom-cap";
  assert.equal(play(id,drives[id]).air,2);
  assert.match(play(id).reason,/독버섯/);
  assert.match(play(id,(s,a)=>a.move(.86,.5)).reason,/떨어/);
});

test("a straight shove misses the dune while banking reaches the nest",()=>{
  const id="scarab-roll";
  const straight=play(id,(s,a)=>{if(s.push||s.speed>2)return;a.move(.5,.272);a.hold(false);});
  assert.ok(straight.peak>12&&straight.mode==="failed");
  assert.ok(play(id,drives[id]).z>=32.45);
});


test("crossing the thorns snaps the web but bracing through gusts protects it",()=>{
  const id="spider-silk";
  const fail=play(id,(s,a)=>a.move(.5,.291));
  assert.ok(fail.caught&&fail.snapped&&fail.vib===1);
  const safe=play(id,drives[id]);
  assert.ok(safe.done===5&&safe.peak<.8&&safe.elapsed>8.84);
});

test("the candle mold fills on nine catches and spills five if idle",()=>{
  const id="resin-catch";
  const still=play(id);
  assert.equal(still.spill.length,5);
  const r=play(id,drives[id]);
  assert.equal(r.best,9);
  assert.ok(r.queue.every((n,i)=>n!==r.queue[i-1]));
});


test("firing uphill needs lead and the lift only rises after a successful plant",()=>{
  const id="seed-cannon";
  const fail=play(id,(s,a)=>a.tap());
  assert.ok(fail.mode==="failed"&&fail.miss===5);
  const win=play(id,drives[id]);
  assert.equal(win.flowers.length,7);
  assert.ok(win.raised===6&&win.precision>4&&win.miss===0);
});

test("a held cover cannot transmit and a measured reaction delay is acceptable",()=>{
  const id="smoke-beacon";
  for(const d of [null,(s,a)=>a.hold(true)]){
    const r=play(id,d);
    assert.ok(r.done===0&&r.miss===3);
  }
  const response=play(id,(s,a)=>{if(s.age<0||s.age>.18)drives[id](s,a);});
  assert.equal(response.done,6);
  assert.ok(response.score<play(id,drives[id]).score);
});


test("a runner lights each station, but sprinting unprotected loses the flame",()=>{
  const id="torch-relay";
  const r=play(id,drives[id]);
  assert.ok(r.done===4&&r.protected>=6&&r.elapsed<33);
  assert.match(play(id,(s,a)=>a.move(s.done%2?.271:.729,.5)).reason,/횃불/);
});

test("a crosswind can push the traveler off the bridge or extinguish the lamp",()=>{
  const id="wind-lantern";
  assert.match(play(id).reason,/꺼졌/);
  assert.match(play(id,(s,a)=>{if(s.elapsed<1)a.move(.858,.5);else a.hold(false);}).reason,/다리/);
  const safe=play(id,drives[id]);
  assert.ok(safe.z>=52&&safe.fire>.95);
});

test("mail can earn both stars in each chart, with three crashes ending a run",()=>{
  const id="tailwind-guide";
  const r=play(id,drives[id]);
  assert.equal(r.starsTotal,6);
  const hit=play(id,(s,a)=>{if(s.turns<2)a.tap(.5-2.5/7.89,.5-2/17.074);else a.choice(0);});
  assert.ok(hit.mode==="failed"&&hit.miss===3);
});
