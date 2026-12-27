const {test}=require("node:test");
const assert=require("node:assert/strict");
const {play}=require("./stage_inputs");
const drives=require("./loom_games.test");


test("too many tufts snarl the carder and a fast drum snaps the feed",()=>{
  const id="carding-mill";
  assert.match(play(id,(s,a)=>a.tap()).reason,/엉켰/);
  assert.match(play(id,(s,a)=>a.move(.501,.079)).reason,/끊어/);
  const win=play(id,drives[id]);
  assert.ok(win.done===6&&win.perfect>12);
});

test("a shuttle traverses all three heddles in both directions",()=>{
  const id="loom-shuttle",bad=play(id,(s,a)=>a.tap());
  assert.equal(bad.miss,3);
  assert.match(bad.reason,/걸렸/);
  const win=play(id,drives[id]);
  assert.ok(win.perfect===5&&win.through===3);
});


test("wind and turn speed load the ribbon and a stop leaves it slack",()=>{
  const id="silk-span";
  assert.match(play(id).reason,/처졌/);
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/끊어졌/);
  const r=play(id,drives[id]);
  assert.ok(r.done===6&&r.z===157&&r.exact>0);
});

test("silk winding needs both a warm bath and a slow join",()=>{
  const id="silkworm-reel";
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/엉켰/);
  assert.match(play(id,(s,a)=>a.move(.939,.5)).reason,/끊어졌/);
  assert.equal(play(id,drives[id]).joined,4);
});


test("hanji needs fresh paste and a release within the stretch band",()=>{
  const id="paper-screen";
  assert.match(play(id,(s,a)=>{if(!s.pulling)drives[id](s,a);}).reason,/찢어/);
  assert.match(play(id,(s,a)=>{if(!s.done||s.spot===0)drives[id](s,a);}).reason,/주름/);
  const r=play(id,drives[id]);
  assert.ok(r.smooth===4&&r.dips>0);
});
test("rush binding fails loose or overbeaten and covers all eight edges",()=>{
  const id="tatami-edge";
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/얇아/);
  assert.match(play(id,(s,a)=>{a.move(.91,.5);a.hold(false);}).reason,/들떴/);
  const r=play(id,drives[id]);
  assert.ok(r.done===2&&r.clean===8&&r.hits>8);
});


test("indigo needs complete oxidation before the next immersion",()=>{
  const id="indigo-vat";
  assert.match(play(id,(s,a)=>a.hold(true)).reason,/탁해/);
  assert.match(play(id,(s,a)=>s.expose?a.tap():drives[id](s,a)).reason,/얼룩/);
  const r=play(id,drives[id]);
  assert.ok(r.exact===9&&r.shades.every((x,j)=>!j||x>r.shades[j-1]));
});

test("lacquer records area and repeated brush passes independently of dust",()=>{
  const id="lacquer-layer";
  assert.match(play(id,(s,a)=>{if(!s.dust)drives[id](s,a);}).reason,/먼지/);
  assert.match(play(id,(s,a)=>{a.move(.61,.5);a.hold(false);}).reason,/주름/);
  const r=play(id,drives[id]);
  assert.ok(r.swept===10&&r.coverage>.99);
});


test("ink needs moisture and each stroke ends in a lift",()=>{
  const id="ink-stick";
  assert.match(play(id,(s,a)=>a.tap()).reason,/묽어/);
  assert.match(play(id,(s,a)=>a.move(.25+.13*Math.cos(s.elapsed*7),.5+.058*Math.sin(s.elapsed*7))).reason,/갈라/);
  const r=play(id,drives[id]);
  assert.ok(r.drops===2&&r.done===5&&r.writing);
});

test("press must be fed in time and register stays live until impression",()=>{
  const id="printing-press";
  assert.match(play(id,(s,a)=>a.tap()).reason,/끼었/);
  assert.match(play(id,(s,a)=>{if(s.cycle>.6&&s.cycle<.7)a.tap();}).reason,/어긋/);
  assert.equal(play(id,drives[id]).perfect,8);
});


test("the coiled incense needs cover when the gust arrives",()=>{
  const id="incense-coil";
  const bad=play(id,(s,a)=>a.tap(.8,.5));
  assert.ok(bad.miss===3&&bad.progress<1);
  const win=play(id,drives[id]);
  assert.ok(win.perfect===14&&win.progress===1);
});

test("oil keeps falling after release and an empty gap spills",()=>{
  const id="lantern-oil";
  assert.equal(play(id,(s,a)=>a.move(.625,.802)).miss,5);
  const r=play(id,drives[id]);
  assert.ok(r.miss===0&&r.fill.every(v=>v===1));
});


test("drum lugs affect each other and four actual strikes are needed",()=>{
  const id="drum-skin";
  const tear=play(id,(s,a)=>a.move(.912,.501));
  assert.ok(tear.tension[1]>.747);
  assert.match(tear.reason,/찢어/);
  const r=play(id,drives[id]);
  assert.ok(r.tests===4&&r.locked.every(Boolean));
});

test("soldering on either side of the window breaks the seam or glass",()=>{
  const id="stained-came";
  for(const [stop,reason] of [[.171,/들떴/],[1,/갈라/]]){
    assert.match(play(id,(s,a)=>s.heat>=stop?a.hold(false):a.move(.5,.4271)).reason,reason);
  }
  assert.equal(play(id,drives[id]).perfect,6);
});
