const { checkStages } = require("./stage_inputs");

const drivers = {
  "reef-sub": (s,{i,move,hold})=>{
    const p=require("../../community-stages/reef-sub/game").target(s.done,s.elapsed+.353);
    const dx=p.x-s.x-s.vx*.347;
    const dy=p.y-s.y-s.vy*.423-s.ballast*1.291;
    const x=.5+.18*Math.max(-1,Math.min(1,dx*.435));
    const y=.5-.18*Math.max(-1,Math.min(1,dy*.59));
    if(Math.hypot(x-.5,y-.5)<.022)hold(false);
    else if(!i.held||Math.hypot(x-i.x,y-i.y)>.021)move(x,y);
  },
  "kelp-gate": (s,{i,move,hold})=>{
    if(s.halt){hold(false);return;}
    const p=require("../../community-stages/kelp-gate/game").gap(s.done,s.elapsed+.314);
    const x=.5+.185*Math.max(-1,Math.min(1,(p.x-s.x-s.vx*.154)*.671));
    const y=.5-.185*Math.max(-1,Math.min(1,(p.y-s.y-s.vy*.154)*.671));
    if(!i.held||Math.hypot(i.x-x,i.y-y)>.029)move(x,y);
  },
  "kelp-cut": (s,{i,hold,move})=>{
    if(s.cut!==-1||s.gathered.length===8)return hold(false);
    const f=require("../../community-stages/kelp-cut/game");
    const p=f.stalk([3,2,1,0,4,5,6,7][s.done],s.elapsed);
    if(i.held&&!i.drag){if(s.depth>=p.depth-.053)hold(false);return;}
    const dx=f.clusters[[3,2,1,0,4,5,6,7][s.done]].x-s.x-s.vx*.184;
    if(Math.abs(dx)<.108){hold(!i.drag);return;}
    const x=.5+.171*Math.max(-1,Math.min(1,dx*1.489));
    if(!i.held||Math.abs(i.x-x)>.041)move(x,.717);
  },
  "pearl-lung": (s,{i,move,hold,tap})=>{
    const p=require("../../community-stages/pearl-lung/game").beds[[0,3,1,2,5][s.done]];
    if(s.held<0&&s.surface&&s.air<.977){hold(false);return;}
    if(s.held<0&&s.dist<1.119){
      if(i.held)hold(false);else tap(.523,.621);
      return;
    }
    const x=s.held<0?p.x-s.x-s.vx*.143:0;
    const y=s.held<0?-p.depth-s.y-s.vy*.139:3.48;
    const r=Math.max(.57,Math.hypot(x,y));
    const u=.5+x*.182/r,v=.5-y*.182/r;
    if(!i.held||Math.hypot(i.x-u,i.y-v)>.024)move(u,v);
  },
  "diving-bell": (s,{move,hold,i})=>{
    const p=require("../../community-stages/diving-bell/game").cargo[s.done];
    if(s.dist<.833&&s.held<0){if(i.drag)hold(false);else hold(true,.5,.5);return;}
    const x=p.x-s.x-s.vx*.221,d=s.held>=0?-3:s.d<2.1&&Math.abs(x)>.459?0:p.d-s.d-s.down*.202;
    const scale=s.held>=0?.117:.186,r=Math.max(.843,Math.hypot(x,d));
    const u=.5+x*scale/r,v=.5+d*scale/r;
    if(!i.held||Math.hypot(i.x-u,i.y-v)>.021)move(u,v);
  },
  "treasure-dive": (s,{i,move})=>{
    const p=require("../../community-stages/treasure-dive/game").chests[s.done];
    const x=p?p.x-s.x-s.vx*.273:-s.x-.264*s.vx;
    const y=p?p.y-s.y-s.vy*.263:6;
    const r=Math.max(.752,Math.hypot(x,y));
    const u=.5+x*.203/r,v=.5-y*.203/r;
    if(!i.held||Math.hypot(i.x-u,i.y-v)>.053)move(u,v);
  },
  "coral-frag": (s,{i,move,hold})=>{
    const [x,z]=require("../../community-stages/coral-frag/game").sites[s.done];
    if(s.pinned){hold(s.light>.287,.5,.5);return;}
    if(s.dist<.666){hold(false);return;}
    const dx=x-s.x-s.vx*.199,dz=z-s.z-s.vz*.234;
    const r=Math.max(.86,Math.hypot(dx,dz));
    const u=.5+.173*dx/r,v=.5-.173*dz/r;
    if(!i.held||Math.hypot(i.x-u,i.y-v)>.021)move(u,v);
  },
  "coral-choir": (s,{i,move,hold})=>{
    const [x,y]=require("../../community-stages/coral-choir/game").pads[s.target];
    const dx=x-s.x-s.vx*.225,dy=y-s.y-s.vy*.22;
    const r=Math.max(.794,Math.hypot(dx,dy));
    if(r<.81){hold(false);return;}
    const u=.5+dx*.183/r,v=.5-dy*.183/r;
    if(!i.held||Math.hypot(i.x-u,i.y-v)>.023)move(u,v);
  },
  "moon-pool": (s,{tap})=>{
    if(s.wait||s.cooldown||s.waves.length>=2)return;
    const age=s.waves[0]?.age||0;
    if(s.waves.length&&age<.58)return;
    const v=1.145+.097*s.done;
    const t=s.elapsed-age+2.154;
    const x=1.573*Math.sin(t*.476+.91*s.done),z=1.648*Math.cos(.392*t-.813*s.done);
    const r=.09+v*(2.154-age);
    const origin=x+(age?-1:1)*(x>0?-r:r);
    const d=12.65*844/390+.372*z,k=.5/Math.tan(23*Math.PI/180)/d;
    tap(.5+origin*k*844/390,.5-z*.928*k);
  },
  "tide-bell": (s,{choice})=>{if(!s.settled&&Math.abs(s.until)<.079)choice(s.target);},
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
