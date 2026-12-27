const {test}=require("node:test");
const assert=require("node:assert/strict");
const {play}=require("./stage_inputs");
const drives=require("./clockwork_games.test");


test("mismatched parts and overwinding both need a correction",()=>{
  const id="clock-repair",game=require("../../community-stages/clock-repair/game");
  const r=play(id,(s,a)=>{
    if(s.elapsed<.04){
      const [x,y]=game.home(0,4,false),[w,h]=game.portrait;
      a.tap(.5+x/w,.5-y/h);a.tap(.5,.5-2.419/h);
    }else if(s.winding&&!s.complete&&s.miss<2)a.hold(s.force<1);
    else drives[id](s,a);
  });
  assert.equal(r.mode,"cleared");
  assert.equal(r.miss,2);
  assert.equal(r.done,3);
});
test("a mistimed shot and a wrong-sized shaft jam independently",()=>{
  const id="gear-mesh",game=require("../../community-stages/gear-mesh/game");
  for(const [j,hint] of [[1,/박자/],[2,/톱니 수/]]){
    const [x,y]=game.shafts[j];
    const r=play(id,(s,a)=>{
      if(!s.cooldown&&!s.shot&&Math.abs(game.phase(j,s.elapsed+game.flight)-.5)>.22)
        a.tap(.5+x/9.843,.5-y/9.843*390/844);
    });
    assert.equal(r.miss,4);
    assert.match(r.notice,hint);
    assert.match(r.reason,/잠겼/);
  }
  assert.equal(play(id,drives[id]).perfect,5);
});

test("riding either hand requires grip and a timed release",()=>{
  const id="clock-ride",d=drives[id];
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/중앙/);
  assert.equal(play(id,(s,a)=>s.done?a.tap():d(s,a)).mode,"failed");
  assert.equal(play(id,d).catches,2);
});
test("the spire tests both wheels and moving shafts",()=>{
  const id="pendulum-spire";
  assert.match(play(id).reason,/회전/);
  assert.match(play(id,(s,a)=>s.z<20?drives[id](s,a):a.move(.573,.5)).reason,/진자/);
  assert.equal(play(id,drives[id]).rings,6);
});

test("the upper bulb remains accessible after the sand surges",()=>{
  const id="hourglass-climb";
  const r=play(id,(s,a)=>{
    if(s.pad===6&&s.elapsed<18.61){a.hold(false);return;}
    drives[id](s,a);
  });
  assert.match(play(id).reason,/모래/);
  assert.equal(r.surges,2);
  assert.equal(r.mode,"cleared");
  assert.equal(r.pad,12);
});
test("jumping blindly misses the helix, lingering on a blade floor also fails",()=>{
  const id="spiral-ascent";
  assert.match(play(id,(s,a)=>a.tap()).reason,/추락/);
  assert.match(play(id,(s,a)=>s.done<4&&drives[id](s,a)).reason,/칼날/);
  assert.equal(play(id,drives[id]).done,14);
});

test("letting the gyroscope run free after a jolt tips it over",()=>{
  const id="gyro-keep";
  const r=play(id,(s,a)=>s.z<12?drives[id](s,a):a.hold(false));
  assert.match(r.reason,/팽이/);
  assert.equal(r.done,2);
  const full=play(id,drives[id]);
  assert.ok(full.perfect>19&&full.done===6);
});
test("the marble cannot cross walls and the second board's pits catch it",()=>{
  const id="tilt-marble";
  const r=play(id,(s,a)=>s.stage===0?drives[id](s,a):a.move(.526,.623));
  assert.match(r.reason,/구멍/);
  assert.equal(r.done,1);
  const edge=play(id,(s,a)=>a.move(.712,.5));
  assert.ok(edge.x>=9&&edge.x<=9.205&&edge.z===1);
  assert.equal(play(id,drives[id]).done,3);
});

test("the downhill run needs steering and selective braking",()=>{
  const id="barrel-roll";
  assert.match(play(id).reason,/도랑/);
  for(const [y,reason] of [[.5,/깨졌/],[.682,/시간/]]){
    const r=play(id,(s,a)=>drives[id](s,{move:x=>a.move(x,y)}));
    assert.match(r.reason,reason);
  }
  const r=play(id,drives[id]);
  assert.ok(r.cracks===0&&r.avoid===13&&r.bump===5);
});
test("a short leap cannot cross a marked gap",()=>{
  const id="stair-tide",{route}=require("../../community-stages/stair-tide/game");
  const r=play(id,(s,a)=>a.tap(.5+route[s.done+1]*.25,.51));
  assert.equal(r.done,2);
  assert.match(r.notice,/짧아요/);
  assert.match(play(id).reason,/밀물/);
  assert.equal(play(id,drives[id]).full,5);
});

test("the altar cannot be reached by a straight push or a stop on a loose slab",()=>{
  const id="atlas-sphere";
  assert.match(play(id,(s,a)=>a.move(.5,.318)).reason,/기둥/);
  assert.match(play(id,(s,a)=>s.z<3.22?a.move(.5,.313):a.hold(false)).reason,/무너졌/);
  assert.match(play(id,(s,a)=>a.move(.705,.5)).reason,/아래/);
  const r=play(id,drives[id]);
  assert.equal(r.dodge,4);
  assert.ok(Math.hypot(r.x,r.z-84)<.64);
});
test("a fixed compass overloads and all three rings are needed in every direction",()=>{
  const id="ley-compass";
  assert.match(play(id).reason,/과부하/);
  const two=play(id,(s,a)=>s.turns<2||a.i.held?drives[id](s,a):null);
  assert.match(two.reason,/과부하/);
  assert.equal(two.done,0);
  const r=play(id,drives[id]);
  assert.ok(r.done===4&&r.turns===12);
});
