const {test}=require("node:test");
const assert=require("node:assert/strict");
const {play}=require("./stage_inputs");
const drives=require("./festival_games.test");


test("the claw has to settle over a different plush on each trip",()=>{
  const id="claw-machine",s=play(id,drives[id]);
  assert.equal(s.precise,4);
  assert.equal(new Set(s.bag).size,4);
  assert.equal(play(id,(s,a)=>a.tap()).miss,5);
});

test("level blows clear all five discs, repeated blows topple the stack",()=>{
  const id="daruma-strike";
  assert.equal(play(id,drives[id]).perfect,5);
  assert.equal(play(id,(s,a)=>a.tap()).miss,3);
});

test("catch the falling ball on alternating cups before the spike",()=>{
  const id="kendama-master",s=play(id,drives[id]);
  assert.equal(s.best,7);
  assert.equal(s.to,0);
  assert.equal(play(id,(s,a)=>a.tap()).miss,3);
});


test("Saturn flippers return the ball on a rising edge and leave a drain at rest",()=>{
  const id="pinball-flipper",s=play(id,drives[id]),idle=play(id);
  assert.ok(s.saves>0&&s.score>=5000);
  assert.equal(idle.miss,3);
  assert.equal(idle.saves,0);
  assert.equal(play(id,(s,a)=>a.hold(true)).mode,"failed");
  const Stage=require("../../community-stages/sdk/v2/play"),game=require("../../community-stages/pinball-flipper/game");
  const gameState=Stage.create(game),i=Stage.input();
  gameState.mode="running";
  i.touches=new Map([[8,0],[7,1]]);
  for(let j=0;j<30;j++)Stage.tick(game,gameState,i);
  assert.ok(gameState.angles.every(x=>x>0));
  i.touches.delete(8);
  for(let j=0;j<30;j++)Stage.tick(game,gameState,i);
  assert.ok(gameState.angles[0]<0&&gameState.angles[1]>0);
});

test("sixteen plates fill eight orders, each with a separate deadline",()=>{
  const id="sushi-conveyor",s=play(id,drives[id]),idle=play(id);
  assert.equal(s.taken,16);
  assert.equal(s.done,8);
  assert.equal(s.miss,0);
  assert.equal(play(id,(s,a)=>a.tap()).miss,3);
  assert.ok(idle.elapsed>=15&&idle.elapsed<15.01);
});

test("the fire slider changes heat, each skewer needs two cooked sides",()=>{
  const id="grill-master",s=play(id,drives[id]);
  assert.ok(s.fire>.75&&s.flips>=6);
  assert.equal(s.done,6);
  assert.equal(s.miss,0);
  assert.equal(play(id,(s,a)=>a.tap()).miss,3);
});


test("the entire tamp band holds pressure through the stop window for each roast",()=>{
  const Stage=require("../../community-stages/sdk/v2/play"),game=require("../../community-stages/espresso-puck/game");
  for(let n=0;n<3;n++)for(const where of [0,.25,.5,.75,1]){
    const s=Stage.create(game),i=Stage.input();
    s.done=n;s.mode="running";
    const [,low,high]=game.hud(s).gauge;
    s.tamp=low+(high-low)*where;
    i.hold=1;
    Stage.event(game,s,i,"up");
    while(s.mode==="running"&&s.amount<game.hud(s).gauge[2]-.003)Stage.tick(game,s,i);
    Stage.event(game,s,i,"down");
    assert.equal(s.action,"serve",s.reason);
  }
  const brew=amount=>play("espresso-puck",(s,a)=>a.hold(s.action==="tamp"&&s.tamp<amount));
  assert.match(brew(.18).reason,/물길/);
  assert.match(brew(.95).reason,/압력/);
  assert.match(brew(.62).reason,/추출/);
});


test("tandoor heat, sticking and lifting are distinct actions",()=>{
  const id="tandoor-wall",s=play(id,drives[id]);
  assert.equal(s.done,6);
  assert.equal(s.quality,6);
  assert.match(play(id,(s,a)=>a.tap()).reason,/떨어/);
  assert.match(play(id,(s,a)=>{
    if(s.elapsed<1.64||s.action==="bake")a.hold(true);
    else{a.hold(false);a.tap();}
  }).reason,/오래/);
});


test("a wind-corrected arrow reaches the opening, a still aim breaks the glass",()=>{
  const id="glass-arrow",s=play(id,drives[id]);
  assert.equal(s.perfect,5);
  assert.equal(s.broken,false);
  assert.equal(play(id,(s,a)=>a.tap()).broken,true);
});

test("the press needs both a rune and a tablet under the die",()=>{
  const id="rune-stamp",s=play(id,drives[id]);
  assert.equal(s.perfect,6);
  assert.equal(play(id,(s,a)=>a.choice(1)).miss,3);
  assert.equal(play(id).miss,3);
});

test("a spilled gem can be replaced, four spills end the dig",()=>{
  const id="sieve-gem",fast=(s,a)=>a.move(s.elapsed%.2<.1?.95:.05,.5);
  const s=play(id,(s,a)=>s.miss?drives[id](s,a):fast(s,a));
  assert.equal(s.miss,1);
  assert.equal(s.done,8);
  assert.equal(s.mode,"cleared");
  assert.equal(play(id,fast).miss,4);
});


test("tomb seals need all three rings, and mismatch builds overload",()=>{
  const id="tomb-seal",s=play(id,drives[id]);
  assert.equal(s.drags,9);
  assert.equal(s.done,3);
  assert.equal(play(id).overload,1);
});

test("a missed tessera returns to its own socket before the deadline",()=>{
  const id="tessera-fall",s=play(id,(s,a)=>{
    if(!s.miss)a.tap(.085,.501);
    else drives[id](s,a);
  });
  assert.equal(s.mode,"cleared");
  assert.equal(s.miss,1);
  assert.equal(new Set(s.placed).size,12);
  assert.equal(play(id).miss,5);
});


for(const id of ["crystal-chime","harp-gale"]){
  test(id+" rings a highlighted note and penalizes three wrong strikes",()=>{
    const s=play(id,drives[id]);
    assert.equal(s.done,8);
    assert.equal(s.perfect,8);
    const bad=play(id,(s,a)=>{if(s.lane>=0)a.choice((s.lane+1)%5);});
    assert.equal(bad.miss,3);
    assert.equal(bad.mode,"failed");
  });
}



test("Clockwork Curtain requires sustained notes, and qualifies at exactly 36/48",()=>{
  const id="tempo-conductor",drive=drives[id];
  const {notes}=require("../../community-stages/tempo-conductor/game");
  const perfect=play(id,drive);
  assert.equal(perfect.perfect,48);
  assert.equal(perfect.holds,6);
  assert.equal(play(id).errors,5);
  const partial=skipLast=>play(id,(s,a)=>{
    if(a.i.held&&s.elapsed>=notes[s.now].end-.081)a.hold(false);
    if(s.now%4!==0&&!(skipLast&&s.now===47))drive(s,a);
  });
  assert.equal(partial(false).mode,"cleared");
  assert.match(partial(true).reason,/75% 미만/);
  const taps=play(id,(s,a)=>{if(s.elapsed>=notes[s.now]?.time-.049)a.tap();});
  assert.equal(taps.holds,0);
  assert.equal(taps.miss,6);
});
