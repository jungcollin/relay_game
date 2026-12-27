const { checkStages } = require("./stage_inputs");

const drivers = {
  "orbit-ringer": (s,{i,hold,move})=>{
    const p = require("../../community-stages/orbit-ringer/game").next(s);
    const x = p.x - s.x, y = p.y - s.y;
    if (Math.hypot(x,y)<.88) { hold(false); return; }
    const a = .5 + Math.max(-.255,Math.min(.255,x*.086));
    const b = .5 - Math.max(-.255,Math.min(.255,y*.105));
    if (!i.held) hold(true,a,b);
    else if (Math.hypot(a-i.x,b-i.y)>.086) move(a,b);
  },
  "void-ring": (s,{i,move,hold,choice})=>{
    const p = require("../../community-stages/void-ring/game").next(s);
    if (p.vertical !== s.vertical) {hold(false); choice(0); return;}
    if (p.z-s.z>42 && Math.hypot(s.tx-p.x,s.ty-p.y)<2.2) return;
    if (Math.hypot(s.tx-p.x,s.ty-p.y)<(p.z-s.z < 16 ? .423 : .821)) return;
    if (i.held) hold(false);
    move(.5 + Math.max(-.4, Math.min(.4, (p.x-s.tx)/16)),.5-Math.max(-.39, Math.min(.39,(p.y-s.ty)/11)));
  },
  "lunar-lander": (s,{i,hold,move})=>{
    if (s.wait>0) {hold(false);return;}
    const goal = -Math.min(2.94, Math.max(.68, Math.sqrt(s.y)*.936));
    const error = s.pad-s.x;
    const vx = Math.max(-2.45,Math.min(2.45,error*.51));
    const x = .5 + Math.max(-.328,Math.min(.328,(vx-s.vx)*.299));
    if (s.vy < goal-.13 && !i.held) hold(true,x,.625);
    else if (s.vy > goal+.35) hold(false);
    else if (i.held && Math.abs(x-i.x)>.065) move(x,.625);
  },
  "ion-sling": (s,{i,hold,move})=>{
    if (s.wait || s.flying) return;
    const a = [-.12, .07, -.37, .31][s.done];
    if (!i.held) hold(true,.5,.65);
    else if (!i.drag) move(.5+.1577*Math.sin(a),.65-.1577*Math.cos(a));
    else if (i.hold>.92) hold(false);
  },
  "solar-tack": (s,{i,tap,hold,move})=>{
    const g=require("../../community-stages/solar-tack/game");
    const p=g.next(s);
    const edge=!!(g.storm(s.z+s.speed*.86)||g.storm(s.z));
    if (s.edge!==edge){hold(false);tap(.43,.58);return;}
    const x = Math.max(.2,Math.min(.8,.5+(p.x-s.x)*.104-s.vx*.11));
    if(Math.abs(.5-x)<.037){if(i.drag)hold(false);return;}
    if(!i.held||Math.abs(x-i.x)>.077)move(x,.5);
  },
  "airlock-cycle": (s,{i,move,hold,choice})=>{
    if(s.busy>0)return;
    if(s.jam){
      if(i.held)hold(false);
      else move(.79,.5);
      return;
    }
    if(i.drag){hold(false);return;}
    if(s.outer){
      if(s.crew===1)choice(0);
      return;
    }
    if(s.inner || Math.max(s.left,s.right)>.08)return;
    const outside=s.crew<1;
    if(outside?s.air>.092:s.air<.922){hold(true,.5,.5,1);return;}
    if(i.held){hold(false);return;}
    choice(outside?0:2);
  },
  "tether-walk": (s,{i,hold,move,tap})=>{
    const [x,y]=require("../../community-stages/tether-walk/game").target(s);
    const dx=x-s.x, dy=y-s.y, d=Math.hypot(dx,dy);
    if(d<.94){
      if(i.drag)hold(false);
      else if(s.anchor%2)hold(true,.56,.71);
      else if (!i.held)tap();
      return;
    }
    if(i.held&&!i.drag){hold(false);return;}
    const u=.5+dx/d*.179,v=.5-dy/d*.179;
    if(!i.held||Math.hypot(u-i.x,v-i.y)>.055)move(u,v);
  },
  "star-trail": (s,{i,hold,move})=>{
    if(!s.aim&&i.held || s.wait>0){hold(false);return;}
    const game=require("../../community-stages/star-trail/game");
    const [x,y]=game.stars(s)[s.index];
    const u=.5+x/20, v=.5-y/16;
    for (const [hx,hy] of game.meteors(s)) {
      if (i.held && Math.hypot(hx-s.x,hy-s.y)<1.65 ||
          !i.held && Math.hypot(hx-x,hy-y)<1.31) {hold(false);return;}
    }
    if(!i.held){hold(true,u,v);return;}
    const d=Math.hypot(s.x-x,s.y-y);
    move(i.x+(u-i.x)*Math.min(1,.359/d),i.y+(v-i.y)*Math.min(1,.359/d));
  },
  "constellation-herd": (s,{i,hold,move})=>{
    if(s.grab<0){
      if(i.held){hold(false);return;}
      const star=s.flock.find(p=>p.slot<0);
      hold(true,.5+star.x/20,.5-star.y/16);return;
    }
    const slots=require("../../community-stages/constellation-herd/game").sockets;
    const goal=slots.find((p,j)=>!s.slots[j]);
    const x=.5+goal[0]/20, y=.5-goal[1]/16;
    if(!i.drag || Math.abs(x-i.x)+Math.abs(y-i.y)>.002)move(x,y);
  },
  "comet-net": (s,{i,move})=>{
    const [when,x,z]=require("../../community-stages/comet-net/game").next(s);
    const u=.5+x/19, v=.568-z/22;
    if (when-s.elapsed<2.253 && (!i.held||Math.hypot(u-i.x,v-i.y)>.012))move(u,v);
  },
  "orrery-sync": (s,{move,hold,tap,i})=>{
    const {onDate,transit,date,moon}=require("../../community-stages/orrery-sync/game").alignment(s);
    if(onDate&&transit){hold(false);return;}
    if(s.clutch===onDate){
      hold(false);
      if(!s.cooldown)tap();
      return;
    }
    const diff=s.clutch?date:moon;
    const x=.5+Math.sign(diff)*Math.min(s.clutch?.181:.208,Math.abs(diff)*.449);
    if(!i.held||Math.abs(i.x-x)>.03)move(x,.5);
  },
  "radio-slew": (s,{i,hold,move})=>{
    const stow=s.warning<.987;
    if(stow){
      if(i.choice!==0){hold(false);hold(true,.83,.911,0);}
    }else{
      if(i.choice===0)hold(false);
      const [x,y]=require("../../community-stages/radio-slew/game").target(s.elapsed+.213);
      if(!i.held)hold(true,x,y);
      if(Math.hypot(i.x-x,i.y-y)>.024)move(x,y);
    }
  },
  "telescope-slew": (s,{hold,move,tap,i})=>{
    const [x,y]=require("../../community-stages/telescope-slew/game").comet(s.elapsed+.108);
    if(s.lock>=1&&s.error<.042&&!s.exposure&&!s.cloud){hold(false);tap();}
    else if(!i.held||Math.hypot(i.x-x,i.y-y)>.023)move(x,y);
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
