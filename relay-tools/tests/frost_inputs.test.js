const {test}=require("node:test");
const assert=require("node:assert/strict");
const {play}=require("./stage_inputs");
const drives=require("./frost_games.test");


test("Short jump, overshoot, and waiting on a sinking floe have different outcomes",()=>{
  const id="ice-floe-hop";
  assert.match(play(id,(s,a)=>a.tap()).reason,/짧아/);
  assert.match(play(id,(s,a)=>a.hold(s.elapsed<1.1)).reason,/넘어/);
  const sunken=play(id,(s,a,h)=>{if(!s.done)drives[id](s,a,h);});
  assert.equal(sunken.done,1);
  assert.match(sunken.reason,/가라앉/);
  assert.equal(play(id,drives[id]).done,16);
});

test("Throwing from stable ice works only when the rescuer lets the sheet rest",()=>{
  const id="ice-rescue";
  const yank=play(id,(s,a)=>s.modeName==="haul"?a.hold(true):drives[id](s,a));
  assert.match(yank.reason,/갈라졌/);
  const rush=play(id,(s,a)=>a.move(.546,.287));
  assert.match(rush.reason,/가장자리/);
  assert.equal(play(id,drives[id]).people.length,2);
});


test("Sawing across a corner cracks the sheet. A cut block sinks if left unhooked",()=>{
  const id="ice-saw";
  assert.match(play(id,(s,a)=>a.move(.717,.5)).reason,/깨졌/);
  const block=play(id,(s,a)=>s.side===4?a.hold(false):drives[id](s,a));
  assert.match(block.reason,/가라앉/);
  assert.equal(block.haul,0);
  assert.equal(play(id,drives[id]).peak,0);
});

test("Drilling off center breaks the sample. Continuous centered drilling overheats the bit",()=>{
  const id="ice-core-drill";
  assert.match(play(id,(s,a)=>a.move(.18,.59)).reason,/금이/);
  const overheat=play(id,(s,a)=>drives[id]({...s,temp:0},a));
  assert.match(overheat.reason,/열이/);
  assert.ok(overheat.depth>.27&&overheat.crack<.1);
  assert.equal(play(id,drives[id]).lift,1);
});


test("Steering is still required after the geyser fires. A late jump hits the hot plume",()=>{
  const id="ice-geyser";
  assert.match(play(id,(s,a)=>s.phaseName==="wait"?a.hold(s.until>.043):a.hold(false)).reason,/움직이는/);
  assert.match(play(id,(s,a)=>s.phaseName==="wait"?a.hold(s.until>-.62):a.hold(false)).reason,/붉은/);
  assert.equal(play(id,drives[id]).centered,5);
});

test("Heat and tension can each break the wire when pushed past their limits",()=>{
  const id="glacier-wire";
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/과열/);
  assert.match(play(id,(s,{i,hold,move})=>i.held?move(.853,.5):hold(true,.181,.5)).reason,/장력/);
  assert.equal(play(id,drives[id]).done,4);
});


test("Closing the wrong flute key or releasing it early fractures the ice",()=>{
  const id="ice-flute";
  const wrong=play(id,(s,a)=>s.age>.352&&a.choice((s.target+1)%6));
  assert.match(wrong.reason,/다른 구멍/);
  const early=play(id,(s,a)=>a.hold(s.age>.278&&s.age<.826,.5,.5+(s.target-2.5)*.091));
  assert.match(early.reason,/일찍/);
  assert.equal(play(id,drives[id]).perfect,7);
});

test("An unmoving finger only thaws its own patch. Violent strokes crack the window",()=>{
  const id="frost-pane";
  assert.ok(play(id,(s,a)=>a.hold(true,.5,.34)).done<10);
  const fast=play(id,(s,a)=>a.move(Math.sin(7.42*s.elapsed)>0?.103:.891,.51));
  assert.match(fast.reason,/세 번째/);
  assert.equal(play(id,drives[id]).miss,0);
});


test("Blind probing and delay cost the rescue. Locating the beacon alone does not plant a flag",()=>{
  const id="avalanche-probe";
  assert.match(play(id,(s,a)=>a.tap()).reason,/빗나갔/);
  assert.match(play(id,(s,a)=>a.move(.5,.202)).reason,/공기/);
  const unfinished=play(id,(s,a)=>{if(!s.contact)drives[id](s,a);});
  assert.equal(unfinished.contact,true);
  assert.equal(unfinished.mode,"failed");
  assert.equal(play(id,drives[id]).mark,1);
});

test("Walking down the centre breaks a cornice. Walking off the side drops into the valley",()=>{
  const id="ridge-cornice";
  assert.match(play(id,(s,a)=>a.move(.5,.227)).reason,/무너졌/);
  assert.match(play(id,(s,a)=>a.move(.232,.5)).reason,/떨어졌/);
  assert.equal(play(id,drives[id]).known.filter(Boolean).length,8);
});


test("The belay must be cooled, secured below each ledge and braked on the final metre",()=>{
  const id="cliff-belay";
  assert.match(play(id).reason,/미끄러/);
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/과열/);
  assert.match(play(id,(s,a)=>drives[id]({...s,warn:false},a)).reason,/낙석/);
  assert.match(play(id,(s,a)=>s.d<26.991?drives[id](s,a):a.hold(false)).reason,/착지/);
  assert.equal(play(id,drives[id]).done,4);
});

test("The ski lift can overshoot three times, derail, or stop accurately at all three platforms",()=>{
  const id="cable-car";
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/지주/);
  const miss=play(id,(s,a)=>s.gate<0?a.hold(!s.reset&&s.v<9.379):drives[id](s,a));
  assert.match(miss.reason,/세 번째/);
  assert.equal(miss.miss,3);
  assert.ok(play(id,drives[id]).record.every(x=>Math.abs(x)<.4));
});
