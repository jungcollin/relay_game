const {test}=require("node:test");
const assert=require("node:assert/strict");
const {play}=require("./stage_inputs");
const drives=require("./lab_games.test");


test("the rotor cannot start empty or run with adjacent heavy loads",()=>{
  const id="centrifuge-balance";
  const {diameter,socket}=require("../../community-stages/centrifuge-balance/game");
  assert.equal(play(id,(s,a)=>a.hold(true,.5,.5,0)).angle,0);
  const r=play(id,(s,a)=>{
    const n=s.slots.indexOf(-1);
    if(n<0)return a.hold(true,.5,.5,0);
    const [x,y]=socket(n);
    a.tap(.5+x/diameter,.5-y/diameter*390/844);
  });
  assert.match(r.reason,/진동/);
  const good=play(id,drives[id]);
  assert.ok(good.fill===1&&good.rpm===0);
});
test("every scale problem has an exact multi-weight solution",()=>{
  const id="scale-balance",game=require("../../community-stages/scale-balance/game");
  for(let seed=1;seed<=12;seed++){
    const state=game.init(seed);
    const goals=state.goals;
    assert.equal(goals.length,5);
    goals.forEach((goal,j)=>{
      const weights=game.boxes[j];
      const possible=weights.reduce((s,w)=>s.concat(s.map(x=>x+w)),[0]);
      assert.ok(goal>0&&!weights.includes(goal)&&possible.includes(goal));
    });
  }
  const r=play(id,(s,a)=>{
    if(s.elapsed<.35){
      if(s.elapsed<.17)a.choice(2);
    }else drives[id](s,a);
  });
  assert.equal(r.done,5);
  assert.equal(r.mode,"cleared");
});

test("the chamber responds separately to overexpansion and frost",()=>{
  const id="cloud-chamber";
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/과팽창/);
  assert.match(play(id,(s,a)=>a.move(.999,.5)).reason,/결빙/);
  const r=play(id,drives[id]);
  assert.ok(r.done===5&&r.miss===0);
});
test("recording needs a focused spectrum and a working lamp",()=>{
  const id="spectro-slit";
  assert.match(play(id,(s,a)=>a.move(.5,.841)).reason,/초점/);
  const forced=play(id,(s,a)=>a.tap());
  assert.equal(forced.done,0);
  assert.match(forced.reason,/램프/);
  assert.equal(play(id,drives[id]).done,6);
});

test("winding needs correct pitch and a full turn before pressing",()=>{
  const id="copper-helix";
  assert.match(play(id,(s,a)=>a.tap()).notice,/초록 칸/);
  const waiting=play(id);
  assert.equal(waiting.miss,0);
  assert.equal(waiting.turn,0);
  const idle=play(id,(s,a)=>{if(!s.miss&&s.rate>.8)a.move(.5,.68);});
  assert.equal(idle.miss,3);
  assert.match(idle.reason,/놓쳤/);
  const r=play(id,drives[id]);
  assert.ok(r.perfect===8&&r.miss===0);
});

test("a running pump cracks the jar and venting it too early pulls in oil",()=>{
  const id="vacuum-jar";
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/유리종/);
  assert.match(play(id,(s,a)=>{
    if(s.elapsed<5.31)a.hold(true);
    else{a.hold(false);a.tap();}
  }).reason,/역류/);
  const r=play(id,(s,a)=>{
    if(s.elapsed<.39)a.tap();
    else drives[id](s,a);
  });
  assert.ok(r.bursts>0&&r.dry===30);
});


test("brine must alternate between dry beds",()=>{
  const id="salt-grow";
  assert.match(play(id,(s,a)=>a.tap()).reason,/녹았/);
  const r=play(id,drives[id]);
  assert.deepEqual(r.size,[4,4,4]);
  assert.equal(r.exact,12);
});

test("the burette switches to fine drops only after mixing",()=>{
  const id="titration-drop";
  const {dose}=require("../../community-stages/titration-drop/game");
  assert.equal(dose({done:0,volume:10,mixed:0}),2);
  assert.equal(dose({done:0,volume:10,mixed:10}),.5);
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/넘쳤/);
  assert.match(play(id,(s,a)=>a.tap()).reason,/종말점/);
  const r=play(id,drives[id]);
  assert.ok(r.done===3&&r.fine>0&&r.mixed===17);
});


test("the vortex consumes only beams crossing its aperture",()=>{
  const id="prism-bounce",game=require("../../community-stages/"+id+"/game");
  for(let done=0;done<12;done++){
    const target=game.trace({done,deflect:0});
    assert.ok(target.good&&!target.risk);
    assert.ok(Math.hypot(target.end[0]-target.q[0],target.end[1]-target.q[1])<1e-6);
  }
  const r=play(id,(s,a)=>{
    if(s.turn>.7){a.move(.312,.52);a.hold(false);}
  });
  assert.match(r.reason,/별빛/);
  assert.equal(r.miss,3);
  assert.equal(play(id,drives[id]).focus,12);
});

test("the mirrors couple by pairs at noon and successively at dusk",()=>{
  const id="sun-mirrors",game=require("../../community-stages/"+id+"/game");
  for(const done of [0,1,2]){
    for(const selected of [0,1,2]){
      const s={...game.init(),done,selected};
      const j=selected+1,old=s.aim[j];
      game.rotate(s,.512);
      assert.equal(s.aim[j]<old,done===2||done===1&&selected!==1);
    }
  }
  assert.match(play(id).reason,/과열/);
  assert.equal(play(id,drives[id]).fine,12);
});


test("the apothecary measures committed drops including the falling stream",()=>{
  const id="potion-pour";
  assert.match(play(id,(s,a)=>a.hold(!s.cooldown)).reason,/세 병/);
  const r=play(id,drives[id]);
  assert.ok(r.done===5&&r.perfect===9);
  for(let seed=0;seed<41;seed++){
    const s=require("../../community-stages/potion-pour/game").init(seed);
    assert.equal(s.orders.flat().length,9);
    for(const order of s.orders){
      let last=0;
      for(const {goal} of order){assert.ok(goal>last+12&&goal<100);last=goal;}
    }
  }
});

test("resin cools at rest and cracks under a sustained overload",()=>{
  const id="amber-press";
  assert.match(play(id).reason,/식었/);
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/금이/);
  const r=play(id,drives[id]);
  assert.ok(r.done===4&&r.press<.053);
});
