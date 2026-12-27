const {test}=require("node:test");
const assert=require("node:assert/strict");
const {play}=require("./stage_inputs");
const drives=require("./city_games.test");


test("parking rejects the third impact and coasts to a halt after a drag",()=>{
  const id="parking-master";
  const crash=play(id,(s,a)=>a.hold(true,.5,.5,1));
  assert.equal(crash.miss,3);
  assert.match(crash.reason,/접촉/);
  const brake=play(id,(s,a)=>s.elapsed<.6?a.move(.37,.29):a.hold(false));
  assert.ok(brake.x> -3.5&&brake.a<1.562&&brake.speed<.01);
  assert.equal(play(id,drives[id]).miss,0);
});
test("both red clears stranded cars, repeated switches cause a collision and leaving one side red jams it",()=>{
  const id="traffic-light";
  const reckless=play(id,(s,a)=>{if((s.elapsed+.0001)%.6<.099)a.tap();});
  assert.equal(reckless.miss,3);
  assert.match(reckless.reason,/충돌/);
  assert.match(play(id).reason,/대기 차량/);
  const through=play(id,drives[id]);
  assert.equal(through.miss,0);
  assert.equal(through.done,20);
});

test("the aerial cannot push through a wall or extend at a gale",()=>{
  const id="aerial-ladder";
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/외벽/);
  let moved=false;
  const strained=play(id,(s,a)=>{
    if(s.done<2)return drives[id](s,a);
    if(s.elapsed>14.6){
      if(!moved){
        a.hold(false);a.move(.908,.145);a.hold(false);moved=true;
      }
      a.hold(true);
    }
  });
  assert.match(strained.reason,/돌풍/);
  assert.equal(strained.done,2);
});
test("a trapped hose cuts pressure, idle ceiling gas ignites and uninterrupted flow depletes the line",()=>{
  const id="fire-hose";
  assert.match(play(id,(s,a)=>a.move(.38,.124)).reason,/꺾여/);
  assert.match(play(id).reason,/천장/);
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/바닥/);
  assert.equal(play(id,drives[id]).untied,8);
});

test("rescue requires searching and bringing both people back while watching heat and orientation",()=>{
  const id="smoke-crawl";
  const stopAt=x=>(s,a)=>s.elapsed<1.52?a.move(x,.273):a.hold(false);
  assert.match(play(id,stopAt(.61)).reason,/열기/);
  assert.match(play(id,stopAt(.501)).reason,/방향/);
  const safe=play(id,drives[id]);
  assert.deepEqual(safe.saved,[true,true]);
  assert.ok(safe.trail.length>20&&safe.z<1.32);
});
test("jumping toward the gap falls and skipping a sweep on three ledges suffocates",()=>{
  const id="chimney-brush";
  assert.match(play(id,(s,a)=>a.hold(true,.5,.5,2)).reason,/추락/);
  const bare=play(id,(s,a)=>{
    if(s.air){
      if(s.age>.34)a.hold(false);
      return;
    }
    if(s.cooldown){a.hold(false);return;}
    a.hold(true,.5,.5,[1,4,5].includes(s.done+1)?0:2);
  });
  assert.match(bare.reason,/그을음/);
  assert.equal(play(id,drives[id]).cleared,9);
});

test("a live stick distinguishes grounding from sustained proximity to a wrong terminal",()=>{
  const point=(x,y)=>play("hot-stick",(s,a)=>{
    if(!s.elapsed)a.move(.5+(x+1.227)/12.18,.5-(y-3.016)/12.413);
  });
  assert.match(point(-3.084,5.216).reason,/접지/);
  assert.match(point(.831,6.332).reason,/아크/);
});
test("last second lightning rods need deployment time, recycling never exceeds three",()=>{
  const id="thunder-rod";
  const late=play(id,(s,a)=>{if(s.time<.19)drives[id](s,a);});
  assert.equal(late.miss,3);
  const r=play(id,drives[id]);
  assert.equal(r.relays,3);
  assert.equal(r.rods.length,3);
  assert.equal(r.miss,0);
});

test("cargo requires the matching magnet, a stable load and a matching quay",()=>{
  const id="polar-crane";
  assert.match(play(id,(s,a)=>a.move(.781,.674)).reason,/자석/);
  const drop=([x,z])=>play(id,(s,a)=>{
    if(s.held<0)a.move(.219,.673);
    else if(s.speed>.423||Math.hypot(x-s.x,z-s.z)>.13)a.move(.5+x/12,.5-z/14);
    else{a.hold(false);a.choice(0);}
  });
  assert.match(drop([0,0]).reason,/바다/);
  assert.match(drop([2.552,3.743]).reason,/부두/);
  assert.deepEqual(play(id,drives[id]).stacks,[3,2]);
});
test("unregulated coal blows the boiler and opening the throttle with no fuel stalls uphill",()=>{
  const id="steam-grade";
  assert.match(play(id,(s,a)=>a.choice(0)).reason,/보일러/);
  assert.match(play(id,(s,a)=>a.move(.5,.244)).reason,/멈췄/);
  const trip=play(id,drives[id]);
  assert.ok(trip.pumps>2&&trip.coal>3&&trip.done===3&&trip.z>=288);
});

test("rhythm holds require duration and late hits count towards the accuracy floor",()=>{
  const id="neon-rail",notes=require("../../community-stages/neon-rail/game").notes;
  const short=play(id,(s,a)=>{
    const n=notes[s.now];
    if(n&&n.time-.031<=s.elapsed)a.choice(n.lane);
  });
  const late=play(id,(s,a)=>{
    const n=notes[s.now];
    if(!n||s.held>=0)return;
    a.hold(false);
    if(n.time+.059<=s.elapsed)a.hold(true,.5,.5,n.lane);
  });
  const perfect=play(id,drives[id]);
  assert.equal(perfect.best,notes.length);
  assert.equal(notes.filter(n=>n.end>n.time).length,short.miss);
  assert.match(late.reason,/70%/);
  assert.equal(play(id).miss,12);
});
test("maglev checks the selected guideway, levitation speed and final braking",()=>{
  const id="maglev-switch";
  assert.match(play(id,(s,a)=>a.choice(2)).reason,/폐쇄/);
  assert.match(play(id,(s,a)=>a.choice(0)).reason,/부상/);
  assert.match(play(id,(s,a)=>s.done===5?a.hold(true,.5,.5,1):drives[id](s,a)).reason,/진입 속도/);
  assert.equal(play(id,drives[id]).speed,0);
});


test("pneumatic post rejects pressure-only runs and alternates arrival direction",()=>{
  const id="vacuum-tube-post",visits=[];
  for(const n of [0,1])assert.equal(play(id,(s,a)=>a.hold(true,.5,.5,n)).miss,3);
  const run=play(id,(s,a)=>{
    if(s.done>visits.length)visits.push(s.y);
    drives[id](s,a);
  });
  assert.equal(run.miss,0);
  assert.deepEqual(visits.map((y,j)=>y>(visits[j-1]||1)),[true,false,true,false,true]);
});
test("the pier brake must be released and direction changes preserve the occupied seats",()=>{
  const id="ferris-wheel";
  assert.equal(play(id).miss,3);
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/시간/);
  const {riders}=play(id,drives[id]);
  assert.deepEqual(riders.map(p=>p.index),[0,1,2,3,2,1,2,3]);
  assert.equal(new Set(riders.map(p=>[p.index,p.seat].join("-"))).size,8);
});


test("festival scoring requires launch height and the apex, and the finale remains readable",()=>{
  const id="fireworks-master";
  const {hud}=require("../../community-stages/fireworks-master/game");
  const show=play(id,drives[id]);
  assert.equal(show.bursts.length,8);
  assert.equal(show.perfect,8);
  assert.equal(hud(show).count,"8/8");
  assert.equal(play(id,(s,a)=>s.peak?a.tap():drives[id](s,a)).miss,3);
  assert.equal(play(id,(s,a)=>s.charging?a.hold(false):s.peak?drives[id](s,a):a.hold(true)).miss,3);
});
test("a fuse rewinds to the same fork after a miss and can still reach the last charge",()=>{
  const id="spark-fuse";
  const route=play(id,drives[id]);
  assert.equal(route.n,14);
  assert.equal(play(id).miss,3);
  const retry=play(id,(s,a)=>{if(s.miss===2)drives[id](s,a);});
  assert.deepEqual(retry.route,route.route);
  assert.equal(retry.done,4);
  assert.equal(retry.mode,"cleared");
  assert.ok(retry.elapsed>route.elapsed);
});
