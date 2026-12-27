const {test}=require("node:test");
const assert=require("node:assert/strict");
const {play}=require("./stage_inputs");
const drives=require("./sea_games.test");

test("A late release catches a blade. Repeating a one-sided pull misses the course",()=>{
  const crab=play("scull-catch",(s,input)=>{
    if(s.phaseName!=="feather")drives["scull-catch"](s,input);
  });
  assert.match(crab.reason,/물에 걸/);
  const corner=play("scull-catch",(s,input)=>{
    if(s.phaseName==="catch")input.move(.288,.751);
    else drives["scull-catch"](s,input);
  });
  assert.match(corner.reason,/부표/);
});

test("Passing a red slalom gate downstream does not count. All three upstream gates require return travel",()=>{
  const miss=play("slalom-canoe",(s,input)=>{
    if(!s.eddy)drives["slalom-canoe"](s,input);
  });
  assert.match(miss.reason,/역류/);
  assert.equal(miss.done,2);
  const back=new Set();
  play("slalom-canoe",(s,input)=>{
    drives["slalom-canoe"](s,input);
    if(s.v<0&&s.reverse)back.add(s.done);
  });
  assert.deepEqual([...back],[2,5,8]);
});

test("Gondola recovery restores balance, and the second portal requires steering",()=>{
  const tip=play("gondola-pole",(s,{hold})=>hold(true));
  const straight=play("gondola-pole",(s,{hold})=>hold(s.effort<.919&&!s.recover));
  assert.match(tip.reason,/넘어/);
  assert.match(straight.reason,/기둥/);
  assert.equal(straight.done,1);
});

test("The skiff can run out of depth on an otherwise navigable route",()=>{
  const ride=delay=>play("mangrove-skiff",(s,input)=>{
    if(s.elapsed>=delay)drives["mangrove-skiff"](s,input);
  });
  const delayed=ride(18),earlier=ride(5);
  assert.equal(earlier.mode,"cleared");
  assert.match(delayed.reason,/모래톱/);
  assert.ok(delayed.least<.30&&earlier.least>.30);
});

test("Both ice banks stay outside the skiff route including start and chase cameras",()=>{
  const {readFileSync}=require("node:fs");
  const T=require("../../community-stages/vendor/three/three.min");
  const context=require("node:vm").createContext({floeMap:1,glacierMap:2});
  const path=require("node:path").join(__dirname,"../../community-stages/sdk/v2/sea/pack.js");
  require("node:vm").runInContext(readFileSync(path,"utf8"),context);
  const batches=[];
  const kit={T,texture:()=>new T.Texture(),mat:()=>new T.MeshBasicMaterial(),haze:m=>m,
    mesh:()=>({}),instances:(g,m,items)=>batches.push(items)};
  for(const fraction of [0,.25,.55,.75,1]){
    kit.range=(a,b)=>a+(b-a)*fraction;
    context.iceShelf(kit,269,16.488,{solid:true,width:29});
  }
  for(const batch of batches){
    assert.ok(batch.some(p=>p[0]<0)&&batch.some(p=>p[0]>0));
    for(const [x,,z,w,h,d] of batch){
      assert.ok(Math.abs(x)-Math.max(w,h,d)>12.6,"Ice inside channel at "+x+", "+z);
    }
  }
});

test("The two pressure ridges resist a single ram, and tapping astern builds a fresh run-up",()=>{
  const id="icebreaker-bow";
  const stuck=play(id,(s,actions)=>{
    if(s.phaseName!=="stuck")drives[id](s,actions);
  });
  assert.match(stuck.reason,/갇혔/);
  assert.equal(stuck.done,1);
  assert.equal(stuck.cracks,1);
  const clear=play(id,drives[id]);
  assert.equal(clear.turns,2);
  assert.equal(clear.done,4);
});

test("A skiff with good sail trim still needs to tack",()=>{
  const id="frost-skiff";
  const offCourse=play(id,(s,actions)=>drives[id]({...s,cooldown:1},actions));
  assert.match(offCourse.reason,/빙릉/);
  assert.equal(offCourse.tacks,0);
  const tack=play(id,drives[id]);
  assert.equal(tack.tacks,4);
  assert.ok(tack.wake>25);
});

test("Loose reef knots reopen the lashing and the unattended sail tears",()=>{
  const s=play("sail-reef",(s,input)=>{
    if(s.phaseName==="trim"||input.i.held)drives["sail-reef"](s,input);
    else input.tap(.21,.66);
  });
  assert.match(s.reason,/찢어/);
  assert.ok(s.miss>=4&&s.done===0);
});

test("Retrying a short throw increases drift until the boat hits the reef",()=>{
  const s=play("storm-anchor",(s,{i,move,hold})=>{
    if(s.phaseName==="aim"&&!i.held)move(.723,.58);
    else hold(false);
  });
  assert.match(s.reason,/암초/);
  assert.ok(s.miss>1&&s.drift>=1);
});

test("Pilings stop a straight push. Berth fenders tolerate a slow sideways nudge only",()=>{
  const id="tug-berth";
  assert.match(play(id,(_,a)=>a.move(.5,.21)).reason,/말뚝/);
  const Stage=require("../../community-stages/sdk/v2/play");
  const game=require("../../community-stages/tug-berth/game");
  function berth(vx){
    const s=Object.assign(Stage.create(game),{x:6.156,z:game.berth.z,vx,angle:0,mode:"running"});
    const i=Stage.input();
    for(let j=0;j<600&&s.mode==="running";j++)Stage.tick(game,s,i);
    return s;
  }
  const soft=berth(.176);
  assert.ok(soft.force>0&&soft.mode==="cleared");
  assert.match(berth(1.078).reason,/안벽/);
});

test("The fireboat needs both pressure control and directional aim",()=>{
  const id="fire-monitor";
  assert.match(play(id,(_,a)=>a.hold(true,.291,.562)).reason,/호스/);
  assert.match(play(id,(s,{hold})=>hold(s.pressure<.688,.5,.194)).reason,/번졌/);
  const clear=play(id,drives[id]);
  assert.ok(clear.fires.every(f=>f.heat===0)&&clear.water>0);
});

test("A shoal does not count if the footrope snags. Even a full net can still tear",()=>{
  const id="trawler-haul";
  const low=play(id,(_,a)=>a.hold(true,.5,.92));
  assert.match(low.reason,/암초/);
  assert.equal(low.fill,0);
  const torn=play(id,(s,a)=>s.phaseName==="haul"?a.hold(true):drives[id](s,a));
  assert.equal(torn.fill,7);
  assert.match(torn.reason,/찢어/);
});

test("Fog horn reveals the route for 1.2 seconds, then must recharge",()=>{
  const id="fog-buoy";
  let echo,spent,ready;
  const run=play(id,(s,a)=>{
    if(!s.elapsed||Math.abs(s.elapsed-1.5)<.013)a.tap();
    if(Math.abs(s.elapsed-1.1)<.013)echo=s.wave;
    if(Math.abs(s.elapsed-1.6)<.013)spent=s.wave;
    if(Math.abs(s.elapsed-2.7)<.013)ready=s.cooldown;
  });
  assert.ok(echo>0&&spent===0&&ready===0);
  assert.equal(run.horns,1);
  assert.match(run.reason,/암초/);
});

test("A marker cannot be dropped by sailing straight or holding through excess tension",()=>{
  const id="wreck-buoy";
  const broken=play(id,(s,a)=>s.line>0?a.hold(true):drives[id](s,a));
  assert.match(broken.reason,/줄이 끊/);
  const swamped=play(id,(_,a)=>a.move(.748,.611));
  assert.match(swamped.reason,/침수/);
  assert.equal(play(id,drives[id]).ropes.length,3);
});

test("A timely crab haul can still foul the propeller if the skipper ignores drift",()=>{
  const s=play("crab-pot",(s,{tap,hold,i})=>{
    if(s.phaseName==="ready"){
      if(i.held)hold(false);
      else if(!s.cooldown)tap();
    }else hold(s.phaseName==="haul");
  });
  assert.match(s.reason,/프로펠러/);
  assert.ok(s.done>0&&s.done<6);
});

test("The oyster tongs need both depth and foredeck trim",()=>{
  const id="oyster-tong";
  const strike=play(id,(_,input)=>input.move(.5,.844));
  assert.match(strike.reason,/바닥/);
  const spill=play(id,(s,a)=>a.move(.5,.233+(s.loaded?.036:s.target)/1.936));
  assert.ok(spill.done<12&&spill.miss===3);
  const capsize=play(id,(_,a)=>a.move(.941,.324));
  assert.match(capsize.reason,/뒤집/);
});

test("Dragging away from the net or abandoning a partial stitch tears a hole",()=>{
  const id="net-mend",game=require("../../community-stages/net-mend/game");
  const run=play(id,(s,{i,hold,move})=>{
    if(s.cooldown){hold(false);return;}
    if(!i.held){
      const p=game.knot(s);
      hold(true,.5+p.x/6.066,.5-p.y/13.128);
    }else if(s.miss===0)hold(false);
    else move(.797,.637);
  });
  assert.equal(run.done,0);
  assert.equal(run.miss,3);
  assert.match(run.reason,/찢어/);
});

test("Only an octopus inside the mouth of the pot gets hauled up",()=>{
  const id="octopus-pot";
  for(const early of [true,false]){
    const s=play(id,(s,a)=>{
      if(s.phaseName!=="wait")drives[id](s,a);
      else if(a.i.held)a.hold(false);
      else if(early)a.tap();
    });
    assert.ok(s.done===0&&s.miss===4);
    assert.match(s.reason,/미끼/);
  }
  assert.match(play(id,(_,a)=>a.move(.797,.611)).reason,/기울/);
});

test("A cloak must catch the spout first and turn to collect the amber afterwards",()=>{
  const id="whale-blow";
  assert.match(play(id,(s,a)=>s.ready?a.hold(false):drives[id](s,a)).reason,/숨기둥/);
  assert.match(play(id,(s,a)=>s.launched?a.hold(false):drives[id](s,a)).reason,/용연향/);
  const run=play(id,drives[id]);
  assert.equal(run.lifts,5);
  assert.equal(run.done,5);
});

test("Harpoons have a real travel time. Aiming at the moving head without leading misses",()=>{
  const id="aurora-harpoon";
  const s=play(id,(s,{i,move,hold})=>{
    if(s.shot||s.cooldown||s.time<.816)return;
    const p=s.head;
    if(i.hold<.961)move(.5+p.x/(p.z+4.638)/.93,.5+(4.192-p.y)/(p.z+4.638)/2.013);
    else hold(false);
  });
  assert.equal(s.miss,5);
  assert.match(s.reason,/다섯/);
  assert.match(play(id).reason,/유빙/);
  assert.equal(play(id,drives[id]).miss,0);
});

test("Reaching for each pearl without dashing crosses three tentacle strikes",()=>{
  const id="kraken-well";
  const failed=play(id,(s,a)=>drives[id]({...s,cooldown:1},a));
  assert.equal(failed.hit,3);
  assert.match(failed.reason,/붙잡/);
  const run=play(id,drives[id]);
  assert.ok(run.hit===0&&run.escapes>0&&run.done===5);
});

test("The lamp switches from dot to dash at 300 ms and ignores a press during a demonstration",()=>{
  const Stage=require("../../community-stages/sdk/v2/play");
  const game=require("../../community-stages/morse-lighthouse/game");
  assert.notEqual(game.init(627).signal,game.init(2976).signal);
  const s=Stage.create(game),i=Stage.input();
  s.mode="running";Stage.event(game,s,i,"down");
  while(s.phaseName==="signal")Stage.tick(game,s,i);
  Stage.event(game,s,i,"up");
  assert.equal(s.answer,"");
  for(const ticks of [35,36]){
    Stage.event(game,s,i,"down");
    for(let j=0;j<ticks;j++)Stage.tick(game,s,i);
    Stage.event(game,s,i,"up");
  }
  assert.equal(s.answer,"●━");
  const wrong=play("morse-lighthouse",(s,a)=>{if(s.phaseName==="reply")a.tap();});
  assert.match(wrong.reason,/어긋/);
  assert.equal(wrong.miss,3);
});
