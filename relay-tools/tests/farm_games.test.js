const { checkStages } = require("./stage_inputs");

const drivers = {
  "sheep-flank": (s,{i,move,tap,hold},h)=>{
    const goal=(h.gauge[1]+h.gauge[2])/2;
    if(Math.abs(.5+s.aim/12.08-goal)>.026)return move(goal,.5);
    if(h.hot&&!s.cooldown){if(i.held)hold(false);tap();}
  },
  "goat-ledge": (s,{move,i,hold})=>{
    const path=[1,1,2,2,1,1,0,0,1,1,2,2,1,1,0,0,1,2,2,1,1];
    if(s.column>=20)return hold(false);
    const target=path[Math.min(20,s.column+(s.hop?2:1))];
    if(!i.held||target!==s.selected)move(.69,.5+(1-target)*.172);
  },
  "ox-cart": (s,{i,move})=>{
    const {mid,hills}=require("../../community-stages/ox-cart/game");
    const bump=hills[s.passed],slow=bump&&bump[0]-s.z<1.47;
    const error=mid(s.z+.371*s.speed)-s.x;
    const x=.5+Math.min(.344,Math.max(-.344,error/(s.speed*1.454)));
    if(!i.held||Math.abs(i.x-x)>.036||!!slow!==(i.y>.6))move(x,slow?.714:.46);
  },
  "wheel-barrow": (s,{i,move})=>{
    const x=.5-Math.min(.205,Math.max(-.205,s.roll*.619+s.spin*.183));
    if(!i.held||Math.abs(x-i.x)>.029)move(x,.549);
  },
  "dairy-yoke": (s,{move,i})=>{
    const x=s.walking?.5+s.side*.208:.5+s.cow/2.391;
    if(!i.held||Math.abs(i.x-x)>.051)move(x,.525);
  },
  "well-bucket": (s,{i,move},h)=>{
    const target=(h.gauge[1]+h.gauge[2])*.5;
    const x=.5+(target-.5)*.914;
    if(!i.held||Math.abs(i.x-x)>.035)move(x,.53);
  },
  "orchard-shake": (s,{i,move,hold})=>{
    if(s.heat>.696||!i.held&&s.heat>.343){hold(false);return;}
    const p=s.fruit.find(f=>!f.hit&&f.id<12);
    const x=.5+(p?p.x+p.vx*.193:require("../../community-stages/orchard-shake/game").branches[s.ripe][0])/5.937;
    if(!i.held||Math.abs(i.x-x)>.046)move(x,.533);
  },
  "grain-silo": (s,{hold,tap,i})=>{
    const target=.137+Math.min(...s.bins);
    if(!s.turn&&s.bins[s.chute]>=Math.min(.833,target)){
      if(i.held)hold(false);
      else tap();
    }else hold(true,.461,.492);
  },
  "windmill-set": (s,{i,move},h)=>{
    const x=.09+.41*(h.gauge[1]+h.gauge[2]);
    if(!i.held||Math.abs(i.x-x)>.041)move(x,.491);
  },
  "mill-stone": (s,{tap},h)=>{
    if(s.last!==s.lap&&h.gauge[0]>=.487&&h.gauge[0]<=.558&&s.used<8)tap();
  },
  "bee-garden": (s,{i,hold,move})=>{
    if(s.flying||s.cooldown)return;
    const [x,y]=require("../../community-stages/bee-garden/game").blooms[s.done];
    if(!i.held)hold(true,.5+s.x/9.65,.5-s.y/20.887);
    else if(s.path.length===1){
      if(s.done===1)move(.5-3.442/9.65,.5-.89/20.887);
      else if(s.done===4)move(.5+3.611/9.65,.5-.291/20.887);
      else move(.5+x/9.65,.5-y/20.887);
    }else if(s.path.length===2&&(s.done===1||s.done===4))move(.5+x/9.65,.5-y/20.887);
    else hold(false);
  },
  "hive-comb": (s,{i,move,hold})=>{
    if(s.cycle>.574){hold(false);return;}
    const n=s.cuts.findIndex(f=>f<1);
    const [x,y]=require("../../community-stages/hive-comb/game").cells[n];
    const d=i.x<.5+x/7.736?1:-1;
    move(.5+(x+d*.337)/7.736,.5-y/16.745);
  },
  "pollen-lane": (s,{move,i})=>{
    const [x,z]=s.items[s.next];
    const a=x-s.x,b=z-s.z,d=Math.max(.53,Math.hypot(a,b));
    const u=.5+.305*a/d,v=.5-.247*b/d;
    if(!i.held||Math.hypot(i.x-u,i.y-v)>.048)move(u,v);
  },
  "nest-twig": (s,{i,move})=>{
    if(s.rest)return;
    const p=s.twigs.find(p=>p.id===s.target);
    const u=.5+s.wind*.044,v=.5-(p.y+.597)/19.029;
    if(!i.held||Math.hypot(i.x-u,i.y-v)>.012)move(u,v);
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
