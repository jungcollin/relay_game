const { checkStages } = require("./stage_inputs");

const drivers = {
  "pile-driver": (s,{hold,move,tap})=>{
    if(s.hammer||s.error<s.cap*.237&&!s.hoist){
      hold(false);
      if(!s.hammer)tap();
    }else move(.5+Math.max(-.078,Math.min(.078,s.dx*.186)),.5-Math.max(-.133,Math.min(.133,s.dz*.195)));
  },
  "scaffold-plumb": (s,{hold,move,tap})=>{
    if(s.bolt){hold(false);return;}
    if(s.secured.every(Boolean)){
      if(s.climb||Math.abs(s.x)<.217)move(.5,.281);
      else move(.5-Math.sign(s.x)*.225,.5);
    }else{
      const side=s.secured[0]?1:s.secured[1]?-1:s.done%2?1:-1;
      if(s.x*side>1.46){hold(false);tap();}
      else move(.5+side*.225,.5);
    }
  },
  "brick-helix": (s,{move,tap,hold})=>{
    if(s.cooldown||s.done===12)return;
    if(s.stable>.269){tap();return;}
    const dx=s.aim+s.list*.391;
    if(Math.abs(dx)>.04||Math.abs(s.height)>.04){
      move(.5-dx/4.442,.5+s.height/5.135);
      hold(false);
    }
  },
  "keystone-set": (s,{hold,move,i})=>{
    if(s.cooldown||s.change){hold(false);return;}
    if(s.keyed){hold(i.held?s.speed<.339:s.speed<.062);return;}
    if(s.slot!==9){hold(false);return;}
    if(!i.held){
      const n=s.left<s.right?s.left-3:3-s.right;
      const [x,y]=require("../../community-stages/keystone-set/game").seat(n);
      move(.5+x/9.143,.5-(y-.822)/10.815);
    }
  },
  "timber-bent": (s,{hold,move,tap})=>{
    if(s.move)return;
    if(Math.abs(90-s.angle)<.96&&Math.abs(s.roll)<1.033){
      hold(false);tap();return;
    }
    const bias=Math.max(-.931,Math.min(.931,-(s.roll*.41+s.spin*.162+s.wind*.148)));
    const pull=Math.max(-.67,Math.min(.891,(90-s.angle-.321*s.rate)*.265));
    move(.5+bias/6.737,.5-pull/5.432);
  },
  "thatch-ridge": (s,{hold,move,tap,i})=>{
    if(s.tying)return;
    if(s.cover>=.975&&s.overlap>.572&&s.gust<.28){
      hold(false);tap();return;
    }
    if(s.cover>.031&&(s.gust>.381||s.cover>=.975||s.overlap<.371||s.holdTime>0&&s.overlap<.888)){
      if(i.drag)hold(false);
      hold(true,.5,.551);return;
    }
    move(s.done%2?.216:.784,.5);
  },
  "rammed-earth": (s,{hold,move,choice})=>{
    if(s.lift||s.cooldown)return;
    const target=[.448,.518,.387,.482][s.done];
    if(s.load<5){choice(s.water<=target+.082?1:0);return;}
    if(s.water<target-.068){
      hold(false);choice(1);return;
    }
    if(s.packed<1){hold(true);return;}
    hold(false);
    if(s.water<=target+.085){move(.5,.203);hold(false);}
  },
  "cobble-camber": (s,{hold,move,i})=>{
    if(s.pouring||s.move||s.cooldown){hold(false);return;}
    const crown=require("../../community-stages/cobble-camber/game").goal;
    const d=s.heights.map((h,n)=>h-crown(s.done,n));
    const n=d.findIndex(h=>Math.abs(h)>.029);
    if(n===-1){if(i.drag)hold(false);hold(true);return;}
    const x=.5+(n-2)*.159;
    if(!i.held){hold(true,x,.52);return;}
    if(i.hold<.141)return;
    if(Math.abs(i.x-x)>.017||i.hold>.841){hold(false);return;}
    move(x,i.y+Math.max(-.016,Math.min(.016,d[n]/2.637)));
  },
  "bridge-build": (s,{hold,move})=>{
    if(s.run==="drive")move(.5-(s.wind+s.x*4.316+s.vx*1.572)/50.67,.5);
    else hold(s.run==="ready"||s.run==="extend"&&s.length<s.peg-.218);
  },
  "suspension-sag": (s,{hold,i,move})=>{
    if(s.load){hold(false);return;}
    const target=require("../../community-stages/suspension-sag/game").tasks[s.done];
    const error=s.payout.map((p,n)=>target[n]-p-s.reel[n]*.121);
    const j=Math.abs(error[1])>Math.abs(error[0])?1:0;
    const n=i.held&&Math.abs(error[s.side])>Math.abs(error[j])-.152&&Math.abs(error[s.side])>.019?s.side:j;
    if(Math.abs(error[n])<.013){hold(false);return;}
    if(i.held&&n!==s.side)hold(false);
    const x=n?.757:.243;
    hold(true,x,.5);
    move(x,.5+Math.max(-.218,Math.min(.218,error[n]*5.59)));
  },
  "pulley-cliff": (s,{hold,tap})=>{
    if(s.line===s.danger||s.fatigue[s.line]>.674){
      if(s.cooldown)return;
      hold(false);tap();return;
    }
    hold(true);
  },
  "echo-span": (s,{move,hold,tap,i})=>{
    const {mid,gaps}=require("../../community-stages/echo-span/game");
    const gap=gaps[s.done];
    if(gap&&!s.cooldown&&gap[0]-s.z<.306*s.vz){
      hold(false);tap();return;
    }
    const steer=(mid(s.z+.208*s.vz)-s.x-.078*s.vx)*1.755;
    if(Math.abs(steer)<(i.held?.043:.139)){hold(false);return;}
    move(.5+Math.max(-1,Math.min(1,steer))/5.472,.5);
  },
  "rain-cistern": (s,{hold,move})=>{
    const n=s.strong,x=.5+(n-1)*.293;
    const shift=(s.gutter>51?.716:0)-s.tilt[n]-s.wind;
    if(Math.abs(shift)<.205)return;
    hold(true,x,.5);
    move(Math.max(.032,Math.min(.968,x+shift/4.373)),.5);
    hold(false);
  },
  "desert-qanat": (s,{hold,move,i})=>{
    if(s.water)return;
    const {near,distance}=require("../../community-stages/desert-qanat/game");
    if(near(s)){
      if(s.z-(s.posts.at(-1)||0)>3.351){
        hold(false);hold(true);hold(false);
      }
      hold(true);return;
    }
    if(distance(s)>6.143&&s.done===5){hold(false);hold(true);hold(false);}
    if(!i.drag)hold(false);
    move(.5,.226);
  },
  "caravan-rope": (s,{move,hold,tap,i})=>{
    if(s.drink)return;
    const {pools}=require("../../community-stages/caravan-rope/game");
    const [x,z]=pools[s.done];
    if(Math.hypot(s.x-x,s.z-z)<1.648){hold(false);tap();return;}
    const route=[[4.24,38],[4.24,45],[-1.559,58],[-1.721,72],[-6.79,88],[-6.79,100],
      [-6.431,118],[-.697,128],[5.63,139],[5.381,156]];
    const at=route.find(a=>a[1]>=s.z)?.[0]??x;
    const v=Math.max(-.41,Math.min(.41,(at-s.x-s.vx*.374)*.331));
    if(!i.held&&Math.abs(v)<.107)return;
    move(.5+v/4.428,.5);
  },
  "elephant-haul": (s,{hold,move,i})=>{
    const {stops,mid}=require("../../community-stages/elephant-haul/game");
    if(s.unload){hold(false);return;}
    if(stops[s.done]-s.z<.737){
      if(i.drag)hold(false);
      hold(true);return;
    }
    const steer=Math.atan((mid(s.z+2.35)-s.x)/2.35)/.774;
    move(.5+steer/5.683,.5);
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
