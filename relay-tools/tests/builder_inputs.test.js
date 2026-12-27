const {test}=require("node:test");
const assert=require("node:assert/strict");
const {play}=require("./stage_inputs");
const drives=require("./builder_games.test");


test("pile caps require multiple strikes and a side wake can tip the barge",()=>{
  const id="pile-driver";
  assert.match(play(id,(s,a)=>a.tap()).reason,/빗나갔/);
  assert.match(play(id,(s,a)=>a.move(.903,.5)).reason,/기울기/);
  const job=play(id,drives[id]);
  assert.ok(job.strikes>=10&&job.done===5);
});
test("a climber needs both wall ties per storey, the centre ladder and counterweight",()=>{
  const id="scaffold-plumb";
  assert.match(play(id,(s,a)=>a.move(.5,.21)).reason,/고정/);
  assert.match(play(id,(s,a)=>a.move(.827,.5)).reason,/넘어졌/);
  assert.equal(play(id,drives[id]).locks,10);
});


test("arch joint faults accumulate from dry mortar or the same off-centre bias",()=>{
  const id="brick-helix";
  const wait=play(id,(s,a)=>{
    if(!s.elapsed){a.move(.5-s.aim/4.442,.5+s.height/5.135);a.hold(false);}
  });
  assert.match(wait.reason,/갈라져/);
  const biased=play(id,(s,a)=>{
    if(s.cooldown)return;
    if(s.stable>.269){a.tap();return;}
    if(Math.abs(s.height)>.04){
      a.move(.5-(s.aim+s.list*.391-s.band*.829)/4.442,.5+s.height/5.135);
      a.hold(false);
    }
  });
  assert.match(biased.reason,/기울어/);
  assert.equal(play(id,drives[id]).exact,12);
});
test("arches need balanced springing and a gradual transfer from the timber centering",()=>{
  const id="keystone-set",game=require("../../community-stages/keystone-set/game");
  const tilt=play(id,(s,a)=>{
    if(s.slot!==9)a.hold(false);
    else if(!a.i.held&&!s.cooldown){
      const [x,y]=game.seat(s.left-3);
      a.move(.5+x/9.143,.5-(y-.822)/10.815);
    }
  });
  assert.match(tilt.reason,/하중/);
  assert.match(play(id,(s,a)=>s.keyed?a.hold(true):drives[id](s,a)).reason,/빨리/);
  assert.equal(play(id,drives[id]).done,2);
});



test("a bent can twist off its lines or overshoot vertical before the pin",()=>{
  const id="timber-bent";
  assert.match(play(id,(s,a)=>a.move(.21,.22)).reason,/밧줄/);
  assert.match(play(id,(s,a)=>a.move(.5,.21)).reason,/수직/);
  assert.equal(play(id,drives[id]).exact,3);
});
test("loose thatch lifts in a gust and a held press is distinct from a knot",()=>{
  const id="thatch-ridge";
  assert.match(play(id,(s,a)=>a.move(.91,.5)).reason,/벗겨/);
  const job=play(id,drives[id]);
  assert.ok(job.done===6&&job.tucked>0&&!job.damage);
});


test("compaction needs a mix of soils and timed release",()=>{
  const id="rammed-earth",ram=n=>(s,a)=>s.load<5?a.choice(n):a.hold(true);
  assert.match(play(id,ram(0)).reason,/마른 흙/);
  assert.match(play(id,ram(1)).reason,/진흙/);
  assert.equal(play(id,drives[id]).done,4);
});
test("the water test detects low and raised cobbles, and a gutter can be repaired",()=>{
  const id="cobble-camber";
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/고여/);
  const high=play(id,(s,a)=>s.elapsed<.21?a.move(.5,.1):s.elapsed<.31?a.hold(false):a.hold(true));
  assert.match(high.reason,/들떠/);
  const fix=play(id,(s,a)=>!s.attempts?a.hold(true):drives[id](s,a));
  assert.ok(fix.attempts===4&&fix.done===3);
});
test("slow drags move a cobble by the full distance from touch down",()=>{
  const game=require("../../community-stages/cobble-camber/game");
  const drag=smallSteps=>{
    const s=game.init(),i={x:.5,y:.52};
    game.event(s,i,"down");
    for(const y of smallSteps){
      i.y=y;i.drag=y<.5;
      game.event(s,i,"move");
    }
    return s.heights;
  };
  assert.deepEqual(drag([.516,.504,.488]),drag([.488]));
});


test("a locked drawbridge still requires countersteering during the crossing",()=>{
  const id="bridge-build";
  const bad=play(id,(s,a)=>a.tap());
  assert.ok(bad.miss===3&&bad.loss.includes("짧"));
  const wind=play(id,(s,a)=>a.hold(s.run==="ready"||s.run==="extend"&&s.length<s.peg-.218));
  assert.match(wind.loss,/옆바람/);
  assert.equal(play(id,drives[id]).perfect,5);
});
test("a winch can unbalance the tower before the taut cable snaps",()=>{
  const id="suspension-sag";
  assert.match(play(id,(s,a)=>a.move(.5,.18)).reason,/주탑/);
  const snap=play(id,(s,a)=>{a.hold(true,.124,.5);a.move(.124,.25);});
  assert.match(snap.reason,/장력/);
  assert.equal(play(id,drives[id]).done,4);
});


test("unsafe hauling can wear out a rope, hit a rock or lose tension",()=>{
  const id="pulley-cliff";
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/끊어/);
  assert.match(play(id).reason,/낙석/);
  assert.match(play(id,(s,a)=>{if(!s.elapsed)a.tap();}).reason,/느슨/);
  const job=play(id,drives[id]);
  assert.ok(job.changes>=8&&job.rock>=5&&job.height===32);
});
test("the trail needs both timed frost and steering",()=>{
  const id="echo-span";
  assert.match(play(id).reason,/안개/);
  assert.match(play(id,(s,a)=>{if(s.z>11&&s.z<12)a.tap();}).reason,/녹았/);
  assert.match(play(id,(s,a)=>a.tap()).reason,/능선/);
  const run=play(id,drives[id]);
  assert.ok(run.shouts===6&&run.done===6);
});


test("capturing every sheet of rain can flood the gutter before the tank fills",()=>{
  const id="rain-cistern";
  const flood=play(id,(s,a)=>{
    for(let n=0;n<3;n++){
      const x=.5+(n-1)*.303;
      a.hold(true,x,.5);a.move(x-(s.tilt[n]+s.wind)/4.373,.5);a.hold(false);
    }
  });
  assert.match(flood.reason,/넘쳤/);
  const job=play(id,drives[id]);
  assert.ok(job.litres===600&&job.peak<67.7);
});
test("a qanat needs both oil and support between the shafts",()=>{
  const id="desert-qanat",game=require("../../community-stages/desert-qanat/game");
  assert.match(play(id).reason,/등유/);
  const dig=play(id,(s,a)=>{
    if(game.near(s)){
      if(a.i.drag)a.hold(false);
      a.hold(true);
    }else{if(!a.i.drag)a.hold(false);a.move(.5,.241);}
  });
  assert.match(dig.reason,/천장/);
  const job=play(id,drives[id]);
  assert.ok(job.water===1&&job.stroke===24&&job.posts.length<=7);
});


test("rapid changes of course snap the tether, unattended camels miss the oasis",()=>{
  const id="caravan-rope";
  assert.match(play(id,(s,a)=>a.move(s.elapsed%1>.5?.776:.219,.5)).reason,/밧줄/);
  assert.match(play(id,(s,a)=>a.move(.46,.5)).reason,/모래/);
  assert.match(play(id).reason,/지나쳤/);
  const team=play(id,drives[id]);
  assert.ok(team.done===3&&team.herd.length===5&&team.lost===-1);
});
test("a log can strike a facility even after the elephant clears it",()=>{
  const id="elephant-haul";
  const turn=play(id,(s,a)=>s.elapsed>3.1?a.move(.221,.5):drives[id](s,a));
  assert.match(turn.reason,/통나무/);
  assert.match(play(id,(s,a)=>s.elapsed>7.4?a.move(.221,.5):drives[id](s,a)).reason,/지나쳤/);
  assert.equal(play(id,drives[id]).done,3);
});
