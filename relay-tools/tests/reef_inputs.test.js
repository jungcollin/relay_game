const {test}=require("node:test");
const assert=require("node:assert/strict");
const {play}=require("./stage_inputs");
const drives=require("./reef_games.test");

test("Ballast has inertia, and drifting straight ahead cannot clear the coral canyon",()=>{
  const id="reef-sub";
  const Stage=require("../../community-stages/sdk/v2/play");
  const g=require("../../community-stages/reef-sub/game");
  const s=Stage.create(g),i=Stage.input();
  s.mode="running";i.ay=-1;
  for(let j=0;j<98;j++)Stage.tick(g,s,i);
  const y=s.y;i.ay=0;
  for(let j=0;j<37;j++)Stage.tick(g,s,i);
  assert.ok(s.y>y+.33);
  assert.match(play(id,(_,a)=>a.move(.5,.763)).reason,/산호/);
  assert.ok(play(id,drives[id]).centered>=5);
});

test("Finding the center of a kelp gate still requires slowing for the surge",()=>{
  const id="kelp-gate";
  const tangled=play(id,(s,a)=>drives[id]({...s,halt:false},a));
  assert.match(tangled.reason,/닫혔/);
  assert.ok(tangled.done>0);
  const clear=play(id,drives[id]);
  assert.ok(clear.wait>1&&clear.done===7);
});

test("Harvesting a kelp root and towing a deployed hook into the canopy are separate risks",()=>{
  const id="kelp-cut";
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/바위/);
  assert.match(play(id,(s,a)=>s.depth<3.74&&s.elapsed<2.85?a.hold(true):a.move(.781,.655)).reason,/프로펠러/);
});

test("Pearls are not credited until the diver returns to the floating rope",()=>{
  const id="pearl-lung";
  const trap=play(id,(s,a)=>s.took.length?a.move(.5,.716):drives[id](s,a));
  assert.deepEqual(trap.took,[0]);
  assert.equal(trap.done,0);
  assert.match(trap.reason,/숨/);
  const s=play(id,drives[id]);
  assert.equal(s.dives,5);
  assert.ok(s.surface&&s.held===-1);
});


test("A hook can break the hose, and outrunning the winch floods even a loaded bell",()=>{
  const id="diving-bell";
  assert.match(play(id,(s,a)=>a.move(.5,.73)).reason,/갈고리/);
  const sunk=play(id,(s,a)=>s.held>=0?a.move(.5,.293):drives[id](s,a));
  assert.match(sunk.reason,/물이/);
  assert.ok(sunk.held>=0);
  assert.deepEqual(play(id,drives[id]).secured,[0,1,2]);
});

test("Jellyfish drain the tank and five opened chests still require a surface return",()=>{
  const id="treasure-dive";
  const hit=play(id,(s,a)=>a.move(.482,.677));
  assert.ok(hit.miss>0&&hit.elapsed<26);
  const deep=play(id,(s,a)=>s.done===5?a.move(.5,.701):drives[id](s,a));
  assert.equal(deep.opened.length,5);
  assert.match(deep.reason,/산소/);
  assert.ok(play(id,drives[id]).y>=-.631);
});


test("Planting requires both shade and light, the current can wash loose fragments away",()=>{
  const id="coral-frag";
  assert.match(play(id,(s,a)=>a.move(.722,.5)).reason,/쓸려/);
  assert.match(play(id,(s,a)=>s.pinned?a.hold(false):drives[id](s,a)).reason,/하얗게/);
  assert.equal(play(id,(s,a)=>s.pinned?a.hold(true):drives[id](s,a)).done,0);
  assert.equal(play(id,drives[id]).done,6);
});

test("Each choir cue is shown with a specific tone and accepts only the target on the beat",()=>{
  const id="coral-choir";
  const g=require("../../community-stages/coral-choir/game");
  const Stage=require("../../community-stages/sdk/v2/play");
  const s=Stage.create(g);s.mode="running";
  const i=Stage.input();
  Stage.tick(g,s,i);
  assert.equal(s.feedback,494);
  assert.match(g.hud(s).cue,/오른쪽 위/);
  const wrong=play(id,(s,a)=>a.move(.322,.329));
  assert.equal(wrong.miss,3);
  assert.match(wrong.reason,/불협화/);
  assert.equal(play(id,drives[id]).miss,0);
});


test("Ripples must approach the moon from different sides, spamming floods the pond",()=>{
  const id="moon-pool";
  assert.match(play(id,(s,a)=>a.tap(.84,.5)).reason,/넘쳤/);
  const same=play(id,(s,a)=>{if(s.waves.length<2&&!s.cooldown)a.tap(.831,.5);});
  assert.equal(same.done,0);
  assert.equal(play(id,drives[id]).drop,8);
});

test("The tidal crest requires matching both its lane and arrival time",()=>{
  const id="tide-bell";
  assert.equal(play(id,(s,a)=>{if(!s.cooldown)a.choice(s.target)}).miss,3);
  const side=play(id,(s,a)=>{if(Math.abs(s.until)<.067)a.choice((s.target+1)%3);});
  assert.equal(side.miss,3);
  assert.equal(side.done,0);
  assert.equal(play(id,drives[id]).perfect,8);
});
