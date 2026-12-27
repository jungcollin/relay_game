const { checkStages } = require("./stage_inputs");

const drivers = {
  "centrifuge-balance": (s,a)=>{
    const {home,socket,diameter,band}=require("../../community-stages/centrifuge-balance/game");
    if(s.elapsed<.524)return;
    const frame=Math.round(s.elapsed*10)-6,j=Math.floor(frame/14),u=(frame%14)/10;
    if(j<4){
      const [x,y]=home(j),[v,w]=socket([0,2,1,3][j]);
      if(u===0)a.hold(true,.5+x/diameter,.5-y/diameter*390/844);
      else if(u<=1)a.move(.5+(x+(v-x)*u)/diameter,.5-(y+(w-y)*u)/diameter*390/844);
      else a.hold(false);
      return;
    }
    const [lo,hi]=band(s);
    a.hold(s.fill<1&&(a.i.held?s.rpm<hi-.049:s.rpm<lo+.044),.5,.5,0);
  },
  "scale-balance": (s,a)=>{
    if(s.cooldown||s.goal===s.total||s.elapsed<.52||s.elapsed<(a.i.delay||0))return;
    for(let mask=1;mask<64;mask++){
      const total=s.stock.reduce((acc,w,j)=>acc+(mask>>j&1)*w,0);
      if(total!==s.goal)continue;
      const next=s.stock.findIndex((_,n)=>(mask^s.mask)>>n&1);
      a.choice(next);a.i.delay=s.elapsed+.63;return;
    }
  },
  "cloud-chamber": (s,a)=>{
    const {cold,pressure}=require("../../community-stages/cloud-chamber/game");
    if(s.elapsed<.568||s.cooldown)return;
    if(s.track>.439){a.hold(false);a.choice(0);return;}
    if(s.level<pressure[s.done]+.061){
      a.hold(true,.5,.491);
      const dx=cold[s.done]-s.chill;
      if(Math.abs(dx)>.02)a.move(a.i.x+Math.tanh(dx*7)*.054,.491);
    }else a.hold(false);
  },
  "spectro-slit": (s,a)=>{
    const {target,width,ready}=require("../../community-stages/spectro-slit/game");
    if(s.cooldown||s.elapsed<.585)return;
    if(ready(s)){a.hold(false);a.choice(0);return;}
    const u=target(s)-s.lens,v=width(s)-s.slit;
    if(Math.hypot(u,v)<.021)return;
    a.hold(true,.5,.5);
    a.move(a.i.x+Math.tanh(u*6.7)*.052,a.i.y+Math.tanh(v*5.23)*.037);
  },
  "copper-helix": (s,a)=>{
    if(s.cooldown||s.elapsed<.39)return;
    const goal=require("../../community-stages/copper-helix/game").speed(s);
    if(Math.abs(s.rate-goal)>.016){
      a.hold(true,.5,.521);a.move(.5,a.i.y+Math.tanh((s.rate-goal)*6)*.058);return;
    }
    if(a.i.held)a.hold(false);
    if(s.turn>.975)a.choice(0);
  },
  "vacuum-jar": (s,a)=>{
    if(s.elapsed<.42)return;
    a.hold(a.i.held?s.pressure<.817:s.pressure<.782);
  },
  "salt-grow": (s,a)=>{
    const n=require("../../community-stages/salt-grow/game").pick(s);
    if(!s.cooldown&&!s.drop&&n>=0&&s.wet[n]===0&&s.size[n]<4&&Math.abs(s.x-(n-1)*2.517)<.297)a.tap();
  },
  "titration-drop": (s,a)=>{
    const goal=require("../../community-stages/titration-drop/game").goal(s);
    if(s.elapsed<.39||s.cooldown>.169)return;
    if(a.i.held){
      if(s.volume-s.mixed<.191||s.foam>.683)a.hold(false);
      return;
    }
    if(s.cooldown||s.foam>.39)return;
    const left=goal-s.volume;
    if(s.volume-s.mixed>6||left<2&&goal-s.mixed>3.65||left===0&&s.volume-s.mixed>.194)a.hold(true);
    else if(left>0)a.tap();
  },
  "prism-bounce": (s,a)=>{
    if(s.elapsed<.389||s.cooldown){a.hold(false);return;}
    if(Math.abs(s.turn)<.013){a.hold(false);return;}
    a.move(.5-s.turn/2.051,.474);
    a.hold(false);
  },
  "sun-mirrors": (s,a)=>{
    if(s.elapsed<.414||s.cooldown)return;
    const j=s.offsets.findIndex(x=>Math.abs(x)>.156);
    if(j<0)return;
    if(Math.abs(s.aim[j])<.128)return;
    if(s.selected!==j)return a.choice(j);
    a.move(.5-s.aim[j]/8.465,.441);
    a.hold(false);
  },
  "potion-pour": (s,a)=>{
    if(s.elapsed<.416||s.cooldown||s.rest)return;
    const turn=s.orders[s.done][s.layers.length];
    a.hold(s.volume+s.flow*.043<turn.goal);
  },
  "amber-press": (s,a)=>{
    if(s.elapsed<.486||s.cooldown)return;
    const target=require("../../community-stages/amber-press/game").goal(s);
    a.hold(s.fill<1&&s.press+s.force*.061<target);
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
