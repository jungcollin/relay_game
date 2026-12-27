const {test}=require("node:test");
const assert=require("node:assert/strict");
const {play}=require("./stage_inputs");
const drives=require("./river_games.test");


test("An unchanged sluice sweeps all three koi away. Timed flow changes guide five through the middle",()=>{
  const id="koi-gate";
  assert.match(play(id).reason,/급류/);
  const wrong=play(id,(s,a)=>{if(s.gate!==0)a.choice(0);});
  assert.equal(wrong.miss,3);
  assert.equal(wrong.done,0);
  assert.equal(play(id,drives[id]).clean,5);
  // Let the player read the prompt, then tap straight as the marker enters the centre band.
  for(const delay of [2,4,6]){
    let prompts=0;
    const guided=play(id,(s,a,h)=>{
      if(s.done||s.miss)return;
      if(s.preparing&&s.elapsed>=2)a.choice(2);
      else if(h.cue.includes("지금 직진")&&++prompts===delay)a.choice(1);
    });
    assert.ok(guided.done>=1,"missed the visible cue at prompt "+delay);
  }
});

test("The wrong pad sinks instantly. Waiting after a safe hop also submerges the leaf",()=>{
  const id="lily-hop";
  const wrong=play(id,(s,a)=>a.tap(.5,.5,(s.route[1]+1)%3));
  assert.match(wrong.reason,/착지/);
  const idle=play(id,(s,a)=>{if(!s.done)drives[id](s,a);});
  assert.match(idle.reason,/발밑/);
  assert.equal(idle.done,1);
  assert.equal(play(id,drives[id]).done,14);
});


test("A lamp must take a side route around the pier and return to the centre to reach the shrine",()=>{
  const id="lantern-drift";
  assert.match(play(id).reason,/돌기둥/);
  const noReturn=play(id,(s,a)=>drives[id](s,{choice:n=>{if(n<2)a.choice(n);}}));
  assert.equal(noReturn.done,0);
  assert.equal(noReturn.miss,3);
  const success=play(id,(s,a)=>{
    assert.ok(s.lanterns.filter(lamp=>lamp.alive).length<=3,"every live lantern needs a visible model");
    drives[id](s,a);
  });
  assert.equal(success.done,5);
  const buttons=require("../../community-stages/lantern-drift/game").choices;
  const guided=play(id,(s,a,h)=>{
    if(Math.round(s.elapsed*10)%4)return;
    const n=buttons.findIndex(label=>h.cue.includes(label));
    if(n>=0)a.choice(n);
  });
  assert.equal(guided.done,5);
  assert.equal(guided.miss,0);
});

test("The river carries loose logs away. Unsealed seams burst even after careful placement",()=>{
  const id="beaver-weave";
  const off=play(id,(s,{move,hold,i})=>{if(i.hold>.5)hold(false);else if(!s.cooldown)move(.5,.16);});
  assert.ok(off.loss>=3&&off.done===0);
  const leak=play(id,(s,a)=>{if(s.leak<0)drives[id](s,a);});
  assert.match(leak.reason,/터졌/);
  assert.equal(leak.done,2);
  const full=play(id,drives[id]);
  assert.ok(full.fill>=.88&&full.loss===0);
  assert.equal(new Set(full.patches).size,5);
});

test("Flow must ease off while salmon are airborne, and the fish ladder clogs without clearing",()=>{
  const id="salmon-weir";
  const double=play(id,(s,a)=>{if(s.elapsed>.73)a.choice(0);});
  assert.match(double.reason,/거센/);
  const clogged=play(id,(s,a)=>{
    const f=s.salmon.find(f=>f.pool<3&&f.ready<0&&!f.jump&&!s.gates[f.pool]);
    if(f)a.choice(f.pool);
  });
  assert.ok(clogged.done>0);
  assert.match(clogged.reason,/막혔/);
  assert.equal(play(id,drives[id]).done,8);
});

test("Violent panning spills nuggets. A measured reversal keeps three consecutive loads",()=>{
  const id="gold-pan";
  const fast=play(id,(s,{i,move})=>move(i.x>.5?.191:.809,.5));
  assert.match(fast.reason,/흘렸/);
  const kept=play(id,drives[id]);
  assert.equal(kept.miss,0);
  assert.equal(kept.done,10);
  assert.equal(kept.batch,2);
});

test("Riffles stop ore later as pieces get finer. Stagnation and an open spillway fail differently",()=>{
  const id="sluice-gold";
  assert.match(play(id).reason,/모래/);
  assert.match(play(id,(s,a)=>a.move(.5,.063)).reason,/금덩이/);
  const s=play(id,drives[id]);
  assert.equal(s.stuck.length,8);
  assert.ok(s.stuck[7][0]>s.stuck[0][0]);
  assert.equal(s.miss,0);
});

test("Eight separate buckets have to catch the grain. Dropping again on a full one loses a scoop",()=>{
  const id="mill-wheel";
  const good=play(id,drives[id]);
  assert.equal(good.bins.reduce((sum,v)=>sum+v),8);
  const same=play(id,(s,{tap},h)=>{
    if(s.done===0)return drives[id](s,{tap},h);
    if(Math.abs(s.turn-Math.round(s.turn/(2*Math.PI))*2*Math.PI)<.082)tap();
  });
  assert.equal(same.done,1);
  assert.ok(same.miss>0);
});

test("Pontoon pins must land at low speed and the cart must stop on a surge",()=>{
  const id="pontoon-span";
  assert.match(play(id).reason,/떠내려/);
  const jam=play(id,(s,a)=>a.tap());
  assert.match(jam.reason,/휘었/);
  const fast=play(id,(s,a,h)=>s.done===4?a.hold(true):drives[id](s,a,h));
  assert.match(fast.reason,/빠졌/);
  const safe=play(id,drives[id]);
  assert.equal(safe.pins.length,4);
  assert.ok(safe.cart>=13.63);
});

test("All gates shut floods the dam. All gates open drains it. Alternating them withstands a monsoon",()=>{
  const id="dam-gate";
  assert.match(play(id).reason,/넘쳤/);
  assert.match(play(id,(s,a)=>{if(s.turns<3)a.choice(s.turns);}).reason,/말랐/);
  const good=play(id,drives[id]);
  assert.ok(good.turns>9);
  assert.equal(good.safe,60);
});

test("The turbine can stall or overspeed. Peak loads require shedding then restoring power",()=>{
  const id="turbine-gate";
  assert.match(play(id).reason,/멈췄/);
  assert.match(play(id,(s,a)=>a.move(.917,.5)).reason,/과속/);
  const good=play(id,drives[id]);
  assert.equal(good.shut,3);
  assert.equal(good.done,40);
});

test("A levee needs both plugs and sandbags even after the first full stack",()=>{
  const id="flood-bag";
  assert.match(play(id).reason,/무너졌/);
  const sealed=play(id,(s,a)=>{if(s.leaks.length)a.tap(.05+(s.leaks[0].j+.5)*.9/12,.5);});
  assert.match(sealed.reason,/넘쳤/);
  const good=play(id,drives[id]);
  assert.ok(good.bag>65&&good.plugs>=14);
  assert.ok(good.elapsed>=43);
});

test("Uninterrupted pumping overheats without patches and seals must be exposed",()=>{
  const id="coffer-pump";
  const hot=play(id,(s,a)=>a.hold(true));
  assert.match(hot.reason,/잠겼/);
  assert.ok(hot.boil>0);
  assert.equal(play(id,(s,a)=>a.tap(.25,.613)).done,0);
  const safe=play(id,drives[id]);
  assert.ok(safe.water<=.1&&safe.seals.every(Boolean)&&!safe.boil);
});

test("Both extremes strand or flood the lock, and a level mismatch interlocks the leaf",()=>{
  const id="canal-lock";
  const pump=j=>play(id,(s,a)=>s.back?a.choice(2):a.hold(true,.5,.5,j));
  assert.match(pump(0).reason,/바닥/);
  assert.match(pump(1).reason,/넘쳤/);
  const wrong=play(id,(s,a)=>{if(s.elapsed<.25)a.choice(2);});
  assert.ok(wrong.miss&&wrong.done===0);
  const towed=play(id,drives[id]);
  assert.equal(towed.done,3);
  assert.equal(towed.levels[2],towed.levels[3]);
});

test("A bascule needs clearance, a road lock and a pause when its balance weight falls behind",()=>{
  const id="draw-bridge";
  assert.match(play(id).reason,/부딪혔/);
  assert.match(play(id,(s,a)=>a.hold(s.ships===s.carts)).reason,/잠그지/);
  const slam=play(id,(s,a)=>s.ships===s.carts?a.hold(true):drives[id](s,a));
  assert.match(slam.reason,/무게추/);
  const good=play(id,drives[id]);
  assert.equal(good.carts,4);
  assert.equal(good.ships,4);
  assert.ok(good.peak<1);
});

test("The pawl does not advance the hull by tapping alone. Excess speed or reversal throws the crew",()=>{
  const id="capstan-warp";
  const circle=w=>play(id,(s,a)=>a.move(.5+.311*Math.cos(s.elapsed*w),.5+.144*Math.sin(s.elapsed*w)));
  assert.equal(play(id,(s,a)=>a.tap()).done,0);
  assert.match(circle(7).reason,/밧줄/);
  assert.match(circle(-2.7).reason,/헛디/);
  assert.equal(play(id,drives[id]).done,6);
});
