const assert = require("node:assert/strict");
const {test} = require("node:test");
const {readFileSync} = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const Stage = require("../../community-stages/sdk/v2/play");
const {play} = require("./stage_inputs");

test("A moving athlete's grip follows each new pose before rendering",()=>{
  const THREE = require("../../community-stages/vendor/three/three.min");
  const context = vm.createContext({THREE, Stage});
  for(const src of ["model","sport/body","arena/athlete"]){
    const file = path.join(__dirname,"../../community-stages/sdk/v2",src+".js");
    vm.runInContext(readFileSync(file,"utf8"),context,{filename:file});
  }
  const main = new THREE.Group();
  const kit = context.makeModelKit(THREE,main,true);
  const actor = context.competitor(kit,{mask:true});
  for(let n=0;n<40;n++){
    actor.root.position.set(n,.4,-2);
    actor.pose(context.sprintPose(n*.17));
    const instant = actor.grip(1);
    main.updateMatrixWorld(true);
    assert.ok(instant.distanceTo(actor.grip(1))<1e-8);
    assert.ok(Math.abs(instant.x-n)<1);
    main.traverse(node=>assert.ok(node.matrixWorld.elements.every(Number.isFinite)));
  }
});

test("A pole vault inside both guide windows clears all three bars",()=>{
  const game = require("../../community-stages/pole-vault/game");
  for (const done of [0,1,2]) {
    const [a,b] = game.zone({done});
    for(const x of [a,(a+b)/2,b])for(const speed of [6.94,9.4])for(const edge of [0,1]){
      const s=Object.assign(Stage.create(game),{mode:"running",done,x,speed});
      const i=Stage.input();
      Stage.event(game,s,i,"up");
      Stage.event(game,s,i,"down");
      i.drag=true;
      i.y=i.startY-game.band(s)[edge]/2.912;
      Stage.event(game,s,i,"move");
      while(s.mode==="running"&&s.phaseName!=="land"&&s.elapsed<8)Stage.tick(game,s,i);
      assert.equal(s.phaseName,"land",JSON.stringify({x,speed,done,edge}));
      assert.equal(s.done,done+1);
    }
  }
  const failed=play("pole-vault",(s,{hold})=>hold(s.x<-4.6));
  assert.ok(failed.knocked);
});

test("A legal takeoff still requires two timed contacts. A flat javelin is a foul",()=>{
  const triple = play("triple-jump",(s,{hold})=>hold(s.x<-2.15));
  assert.match(triple.reason,/스텝/);
  const javelin=play("javelin-plant",(s,{tap,hold})=>{
    if(s.phaseName==="run")hold(s.x<-2.56);
    else tap();
  });
  assert.match(javelin.reason,/낮게/);
});

const drives=require("./arena_games.test");
test("The shot put toe board is still live after release",()=>{
  const foul=play("shot-put",(s,input)=>{
    if(s.phaseName==="load"||s.phaseName==="glide")drives["shot-put"](s,input);
  });
  assert.match(foul.reason,/던진 뒤/);
});

test("Hammer throws can strike the safety net or lose balance during an uncontrolled turn",()=>{
  const net=play("hammer-spin",(s,input)=>{
    if(s.turns<2)drives["hammer-spin"](s,input);
    else if(input.i.held)input.hold(false);
    else input.tap();
  });
  assert.match(net.reason,/안전망/);
  const rushed=play("hammer-spin",(s,{i,hold,move})=>{
    if(!i.held)hold(true,.79,.5);
    else move(.5+.29*Math.cos(s.elapsed*14),.5+.29*Math.sin(s.elapsed*14));
  });
  assert.match(rushed.reason,/균형/);
});

test("The springboard requires both a loaded board and controlled rotation",()=>{
  const early=play("springboard",(s,{tap,hold})=>{
    if(s.phaseName==="approach"&&s.x>-1.5)tap();
    if(s.phaseName==="press")hold(s.charge<.25);
  });
  assert.match(early.reason,/덜 휘/);
  const splash=play("springboard",(s,input)=>{
    if(s.phaseName!=="air")drives.springboard(s,input);
  });
  assert.match(splash.reason,/수면/);
});

test("A foil cannot score by lunging without a beat",()=>{
  const duel=play("fencing-lunge",(s,{hold})=>hold(true));
  assert.equal(duel.chain,3);
  assert.equal(duel.done,0);
  assert.equal(duel.mode,"failed");
});

test("Each rally travels over the net and bounces on the receiving side",()=>{
  const game=require("../../community-stages/ping-pong/game");
  let shots=0, incoming;
  const match=play("ping-pong",(s,input)=>{
    if(s.serve<=0&&s.incoming!==incoming){
      const b=game.ball(s,s.duration*.668);
      assert.ok(Math.abs(b.y-.788)<1e-7);
      assert.equal(b.z>0,s.incoming);
      assert.ok(game.ball(s,s.duration*.5).y>.938);
      incoming=s.incoming;
      shots++;
    }
    drives["ping-pong"](s,input);
  });
  assert.equal(shots,39);
  assert.equal(match.high,20);
});

test("Sweeping rescues a short draw. A direct hit pushes the yellow guard",()=>{
  const short=play("curling-stone",(s,{move,hold,i})=>{
    if(s.phaseName==="aim"&&!i.held)move(.551,.614);else hold(false);
  });
  assert.equal(short.miss,4);
  assert.equal(short.done,0);
  const contact=play("curling-stone",(s,input)=>{
    if(!s.done)return drives["curling-stone"](s,input);
    if(s.phaseName!=="aim")return;
    if(!input.i.held)input.move(.53,.677);else input.hold(false);
  });
  assert.equal(contact.done,1);
  assert.ok(contact.guards[0].z>10.8);
});

test("The pack leaves a bike length when sharing a lane and the banking joins at both turns",()=>{
  const g=require("../../community-stages/keirin-draft/game");
  for(let q=0;q<3500;q++){
    const riders=g.packAt(q/100);
    riders.forEach((a,n)=>{
      for(const b of riders.slice(n+1)){
        assert.ok(Math.abs(b.x-a.x)>=.516||Math.abs(b.z-a.z)>=1.673);
      }
    });
    const d=q%250+q/1000;
    const a=g.circuit(d),b=g.circuit(d+.018);
    assert.ok(Math.hypot(b.x-a.x,b.z-a.z,b.bank-a.bank)<.02);
  }
  const early=play("keirin-draft",(s,{i,hold,move})=>{
    if(s.elapsed<5.2)move(.5+Stage.clamp((s.pack[0].x-s.x)*.346,-.25,.25),.5);
    else hold(!i.drag);
  });
  assert.match(early.reason,/휠/);
  assert.equal(play("keirin-draft",(s,{hold})=>hold(true)).mode,"failed");
});

test("Every shot shown as a pot follows its guide, including both kinds of bank",()=>{
  const game=require("../../community-stages/pool-bank/game");
  const shots=[];
  const match=play("pool-bank",(s,input)=>{
    if(s.phaseName==="aim"&&input.i.hold>.62)assert.ok(game.preview(s).ok);
    if(s.phaseName==="rest"&&s.done>shots.length)shots.push(s.balls.map(b=>b.banks));
    drives["pool-bank"](s,input);
  });
  assert.equal(match.miss,0);
  assert.equal(shots.length,5);
  assert.ok(shots[2][1]&&shots[3][0]&&shots[4][1]);
  const taps=play("pool-bank",(s,{i,hold,move})=>{
    if(!i.held)move(.5,.56);else hold(false);
  });
  assert.equal(taps.miss,7);
});
