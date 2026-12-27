const {test}=require("node:test");
const assert=require("node:assert/strict");
const {play}=require("./stage_inputs");
const drives=require("./magma_games.test");


test("An early leap drops into lava. Standing on cooling basalt is unsafe too",()=>{
  const id="magma-skip";
  assert.match(play(id,(s,a)=>a.tap(.31,.5)).reason,/용암에/);
  const late=play(id,(s,a)=>{if(!s.done&&s.elapsed>=1.17)a.tap(.32,.5);});
  assert.match(late.reason,/발밑/);
  const s=play(id,drives[id]);
  assert.equal(s.done,13);
  assert.equal(s.exact,13);
});

test("Tube crossing requires heat management, steering and a recoverable pace",()=>{
  const id="lava-tube",steady=(x,y)=>play(id,(s,a)=>a.hold(true,x,y));
  assert.match(steady(.5,.215).reason,/과열/);
  assert.match(steady(.961,.35).reason,/전복/);
  assert.match(steady(.5,.69).reason,/시간/);
  const s=play(id,drives[id]);
  assert.deepEqual([s.done,s.safe,s.passed],[92,7,6]);
});

test("Roof jumps have to clear the gap and line up with the next hearth",()=>{
  const id="ash-ridge",{roofs}=require("../../community-stages/ash-ridge/game");
  const jump=(s,a)=>{if(!s.skipping&&roofs[s.roof][1]-s.z<1.871)a.tap();};
  assert.match(play(id).reason,/떨어/);
  assert.match(play(id,jump).reason,/불씨/);
  assert.match(play(id,(s,a)=>s.z<42?jump(s,a):a.move(.7,.5)).reason,/화산재/);
  const s=play(id,drives[id]);
  assert.deepEqual([s.done,s.ash,s.jumps],[5,6,4]);
});

test("Slicing alone cannot stabilize the cable car, leaning alone cannot remove a snag",()=>{
  const id="magma-gondola";
  assert.match(play(id,(s,a,h)=>{if(h.cue.includes("절단"))a.tap();}).reason,/뒤집/);
  assert.match(play(id,(s,a,h)=>{if(!h.cue.includes("절단"))drives[id](s,a,h);}).reason,/줄에/);
  const s=play(id,drives[id]);
  assert.deepEqual([s.done,s.vent],[6,7]);
});


test("River lines have distinct bank, geyser and arch impacts. Ore is optional",()=>{
  const id="ember-raft",hold=x=>play(id,(s,a)=>a.hold(true,x,.55));
  assert.match(hold(.11).reason,/강변/);
  assert.match(hold(.5).reason,/불기둥/);
  assert.match(hold(.71).reason,/돌문/);
  const s=play(id,drives[id]);
  assert.deepEqual([s.done,s.jet,s.found],[6,11,10]);
  const skip=play(id,(s,a)=>s.z<15.7?a.hold(true,.184,.45):drives[id](s,a));
  assert.equal(skip.mode,"cleared");
  assert.ok(skip.found<s.found&&skip.score<s.score);
});

test("Ash collapses, hot coals burn and four jumps clear the full-width ash beds",()=>{
  const id="ember-walk";
  assert.match(play(id).reason,/뜨거워/);
  assert.match(play(id,(s,a)=>a.move(.178,.5)).reason,/무너/);
  assert.equal(play(id,(s,a)=>a.tap()).mode,"failed");
  const s=play(id,drives[id]);
  assert.equal(s.jumps,4);
  assert.ok(s.peak>.1&&s.peak<.5);
});


test("The spring gives a warning, a strike window, and a peak inside that window",()=>{
  const id="drum-geyser";
  const early=play(id,(s,a)=>{if(s.left<.364)a.choice(s.drum);});
  assert.deepEqual([early.mode,early.miss,early.done],["failed",3,0]);
  assert.match(play(id).reason,/놓쳤/);
  const late=play(id,(s,a)=>{if(s.left< -s.vent*.784)a.choice(s.drum);});
  const perfect=play(id,drives[id]);
  assert.equal(late.done,10);
  assert.equal(perfect.perfect,10);
  assert.ok(late.score<perfect.score);
});

test("An ore car can recover at a switch, but three falls or riding the brake end a run",()=>{
  const id="mine-cart";
  const r=play(id,(s,a)=>{if(s.miss===1)drives[id](s,a);});
  assert.equal(r.done,10);
  assert.equal(r.miss,1);
  assert.match(play(id).reason,/세 번째/);
  const slow=play(id,(s,a)=>{
    if(s.side!==s.nodes[s.n].gem&&!s.lock){a.hold(false);a.tap();}
    else a.hold(true,.44,.7);
  });
  assert.match(slow.reason,/시간/);
});


test("Broken bridges, blocked tunnels and missed crouches have distinct outcomes",()=>{
  const id="quartz-tram";
  assert.match(play(id).reason,/들보/);
  assert.match(play(id,(s,a)=>{if(!s.elapsed)a.tap();}).reason,/끊어진/);
  const wrong=play(id,(s,a,h)=>{if(!h.cue.includes("탭해"))drives[id](s,a,h);});
  assert.match(wrong.reason,/막힌/);
  const s=play(id,drives[id]);
  assert.deepEqual([s.done,s.bars],[5,5]);
});

test("The survey must close at the entrance with a working lamp and lit squeezes",()=>{
  const id="cave-survey",drive=drives[id];
  const alwaysOn=play(id,(s,a)=>drive(s,{...a,tap:null}));
  assert.match(alwaysOn.reason,/배터리/);
  assert.equal(alwaysOn.done,4);
  const dark=play(id,(s,a)=>{
    if(s.done===1&&s.lamp){a.hold(false);a.tap();}
    else drive(s,s.done===1?{...a,tap:null}:a);
  });
  assert.match(dark.reason,/바위틈/);
  const s=play(id,drive);
  assert.ok(s.done===5&&s.battery>.1&&Math.hypot(s.x,s.z)<1.471);
});


test("Walking past a fan can be recovered by backing up, a stalled blower needs a restart",()=>{
  const id="mine-air";
  const walk=play(id,(s,a)=>a.move(.5,.233));
  assert.match(walk.reason,/가스/);
  const late=play(id,(s,a,h)=>s.elapsed<3?a.move(.5,.233):drives[id](s,a,h));
  assert.equal(late.mode,"cleared");
  assert.deepEqual([late.done,late.toggles,late.tripped],[4,5,true]);
  assert.ok(late.elapsed>play(id,drives[id]).elapsed);
  const stall=play(id,(s,a,h)=>s.stall?a.hold(false):drives[id](s,a,h));
  assert.match(stall.reason,/가스/);
  assert.equal(stall.done,2);
});

test("A falling load needs an empty pad, a clear work aisle and braking room",()=>{
  const id="quarry-block";
  function drop(x,y){
    return play(id,(s,a)=>{
      if(!s.elapsed){a.move(x,y);a.hold(false);}
      else a.hold(true,.5,.3);
    });
  }
  assert.match(drop(.431,.557).reason,/작업자/);
  assert.match(drop(.72,.432).reason,/깨졌/);
  assert.deepEqual(play(id,drives[id]).filled,[0,1,2,3]);
});


test("Seismograph pressure, ink and spring speed can each interrupt the paper trace",()=>{
  const id="seismograph-pen";
  assert.match(play(id,(s,a)=>a.move(.5,.925)).reason,/들렸/);
  assert.match(play(id,(s,a)=>a.tap()).reason,/잉크/);
  const unwound=play(id,(s,a)=>a.move(.62,.5+(.5-s.goal)/1.769));
  assert.match(unwound.reason,/기록지/);
  assert.equal(unwound.turns,0);
  const s=play(id,drives[id]);
  assert.equal(s.done,3);
  assert.ok(s.turns>2&&s.trace.length>120);
});

test("Oil pressure loss, bit lock and over-pumping are distinct failure paths",()=>{
  const id="oil-derrick";
  assert.match(play(id).reason,/분출/);
  assert.match(play(id,(s,a)=>a.move(.541,.94)).reason,/걸렸/);
  assert.match(play(id,(s,a)=>a.hold(true,.5,.5,0)).reason,/시간/);
  const s=play(id,drives[id]);
  assert.equal(s.depth,1);
  assert.equal(s.done,4);
  assert.ok(s.pulses>4);
});
