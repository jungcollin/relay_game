const {test}=require("node:test");
const assert=require("node:assert/strict");
const {play}=require("./stage_inputs");
const drives=require("./farm_games.test");


test("A flock without a sit cue splits even on course and strays can reach the cliff",()=>{
  const id="sheep-flank";
  assert.match(play(id,(s,a,h)=>a.move((h.gauge[1]+h.gauge[2])*.5,.5)).reason,/갈라졌/);
  assert.match(play(id,(s,a)=>a.move(.993,.5)).reason,/절벽/);
  const ok=play(id,drives[id]);
  assert.equal(ok.done,12);
  assert.ok(ok.flock.every(p=>p.gate===4)&&ok.whistles>=4);
});

test("Five goats follow one route in sequence. A third collapse ends the rescue",()=>{
  const id="goat-ledge";
  const straight=play(id,(s,a)=>a.hold(true,.5,.5));
  assert.equal(straight.miss,3);
  assert.match(straight.reason,/무너졌/);
  const ok=play(id,drives[id]);
  assert.equal(ok.miss,0);
  assert.equal(ok.done,5);
  assert.ok(ok.goats.every(p=>p.x>=20));
});

test("Following the road without slowing can eject the load before the market",()=>{
  const id="ox-cart";
  const fast=play(id,(s,a)=>drives[id](s,{...a,move:x=>a.move(x,.45)}));
  assert.match(fast.reason,/밀 자루/);
  assert.match(play(id).reason,/도랑/);
  assert.equal(play(id,drives[id]).clean,7);
});

test("A straight push loses bricks, full deflection tips and releasing can rescue the load",()=>{
  const id="wheel-barrow";
  assert.match(play(id,(s,a)=>a.hold(true,.5,.4)).reason,/벽돌/);
  assert.match(play(id,(s,a)=>a.hold(true,.14,.5)).reason,/수레/);
  const parked=play(id,(s,a)=>a.hold(s.elapsed<.56,.289,.5));
  assert.match(parked.reason,/시간/);
  assert.ok(Math.abs(parked.roll)<.005);
  assert.equal(play(id,drives[id]).passed,4);
});

test("The dairy needs both balanced fills and footsteps that absorb the slosh",()=>{
  const id="dairy-yoke";
  assert.match(play(id,(s,a)=>a.hold(true,.14,.5)).reason,/넘쳤/);
  const still=play(id,(s,a)=>s.walking?a.hold(false):drives[id](s,a));
  assert.match(still.reason,/떨어졌/);
  const s=play(id,drives[id]);
  assert.equal(s.matched,28);
  assert.ok(s.milk.every(x=>x>=.78&&x<.97));
  assert.equal(s.done,2);
});

test("Every draw has three clearances in each direction. Only full pails count",()=>{
  const id="well-bucket";
  const collide=play(id,(s,a)=>a.hold(true,.5,.5));
  assert.match(collide.reason,/세 번/);
  assert.equal(collide.miss,3);
  assert.equal(play(id,(s,a)=>a.hold(s.elapsed<1,.65,.5)).done,0);
  const ok=play(id,drives[id]);
  assert.deepEqual([ok.done,ok.passes,ok.miss],[4,24,0]);
});

test("Short shaking pulses avoid green fruit. Catching five green apples loses the harvest",()=>{
  const id="orchard-shake";
  const bad=play(id,(s,a)=>{
    const f=s.fruit.find(f=>!f.hit&&f.id>=12);
    a.move(f?.x/5.937+.5||.5,.5);
  });
  assert.match(bad.reason,/풋사과/);
  assert.equal(bad.miss,5);
  const s=play(id,drives[id]);
  assert.deepEqual([s.pile.length,s.miss,s.lost],[10,0,0]);
});

test("A single chute overflows, a starved belt jams and the three shares must be balanced",()=>{
  const id="grain-silo";
  assert.match(play(id).reason,/멎었/);
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/넘쳤/);
  const s=play(id,drives[id]);
  assert.ok(s.bins.every(n=>n>=.8&&n<=1));
  assert.ok(Math.max(...s.bins)-Math.min(...s.bins)<=.15);
});

test("Too steep breaks a sail. Too shallow stalls the shaft",()=>{
  const id="windmill-set";
  assert.match(play(id,(s,a)=>a.hold(true,.938,.5)).reason,/부러졌/);
  assert.match(play(id,(s,a)=>a.hold(true,.166,.5)).reason,/멈췄/);
  const s=play(id,drives[id]);
  assert.ok(s.gust>=5&&s.done===100);
});

test("The mill grinds eight separate loads. Spamming or starving the eye fails",()=>{
  const id="mill-stone";
  assert.match(play(id).reason,/빈 맷돌/);
  assert.match(play(id,(s,a)=>a.tap()).reason,/막혔/);
  const s=play(id,drives[id]);
  assert.deepEqual([s.used,s.done,s.perfect],[8,8,8]);
});

test("A drawn route starts at the bee and the bee must fly the route without colliding",()=>{
  const id="bee-garden";
  const hit=play(id,(s,a)=>{
    if(s.flying||s.cooldown)return;
    if(!a.i.held)a.hold(true,.18,.726);
    else if(s.path.length===1)a.move(.30,.456);
    else a.hold(false);
  });
  assert.equal(hit.miss,3);
  assert.match(hit.reason,/장애물/);
  assert.equal(play(id,(s,a)=>a.tap(.22,.29)).trips,0);
  const s=play(id,drives[id]);
  assert.equal(s.visited,63);
  assert.ok(s.trips>=4&&s.miss===0);
});

test("The guard reacts to moving the blade and ignores a stationary finger",()=>{
  const id="hive-comb";
  const still=play(id,(s,a)=>a.hold(true,.5,.388));
  assert.equal(still.done+still.miss,0);
  assert.match(play(id,(s,a)=>a.move(a.i.x>.5?.453:.547,.388)).reason,/세 번/);
  const s=play(id,drives[id]);
  assert.ok(s.cuts.every(n=>n===1)&&s.miss===0);
});

test("Pollen can be gathered without a sting, but pausing beside a guard is dangerous",()=>{
  const id="pollen-lane";
  const wait=play(id,(s,a)=>s.done<1?drives[id](s,a):a.hold(false));
  assert.equal(wait.miss,3);
  assert.match(wait.reason,/벌에/);
  const ok=play(id,drives[id]);
  assert.deepEqual([ok.taken,ok.miss],[255,0]);
});

test("A wrong twig counts against the nest. All eight accepted twigs match the blueprint",()=>{
  const id="nest-twig";
  const wrong=play(id,(s,a)=>{
    const p=s.twigs.find(t=>t.id!==s.target);
    a.move(.5,.5-(p.y+.597)/19.029);
  });
  assert.equal(wrong.miss,5);
  assert.equal(wrong.done,0);
  const s=play(id,drives[id]);
  assert.deepEqual(s.woven,[0,2,1,0,1,2,0,2]);
  assert.equal(s.miss,0);
});
