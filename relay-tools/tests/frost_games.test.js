const { checkStages } = require("./stage_inputs");

const drivers = {
  "ice-floe-hop": (s,{hold},hud)=>{
    if(s.flight)return;
    const [charge,lo,hi]=hud.gauge;
    hold(s.ride>.318&&charge<(lo+hi)*.5-.044);
  },
  "ice-rescue": (s,{i,move,hold,tap})=>{
    if(s.modeName==="walk"){
      if(s.dist>4.317){
        const x=.5+.213*Math.sin(s.angle),y=.5-.213*Math.cos(s.angle);
        if(!i.held||!i.drag||Math.abs(i.x-x)>.037)move(x,y);
      }else if(i.held)hold(false);else tap();
    }else if(s.modeName==="haul")hold(s.stress<.219||i.held&&s.stress<.655);
  },
  "ice-saw": (s,{i,move,hold})=>{
    if(s.transition||s.reset){hold(false);return;}
    if(s.side===4){hold(true,.5,.5);return;}
    const [x,z]=[[1,0],[0,1],[-1,0],[0,-1]][s.path];
    const u=.5+.181*x,v=.5-.181*z;
    if(!i.held||Math.hypot(i.x-u,i.y-v)>.071)move(u,v);
  },
  "ice-core-drill": (s,{i,hold,move})=>{
    if(s.temp>.798||!i.held&&s.temp>.247||s.extract){hold(false);return;}
    if(!i.held){hold(true,.5,.584);return;}
    const x=.5+(s.core-s.anchor)/4.257;
    if(Math.abs(x-i.x)>.027)move(x,.584);
  },
  "ice-geyser": (s,{i,hold,move})=>{
    if(s.phaseName==="wait"){
      if(i.drag){hold(false);return;}
      hold(s.until>.043,.5,.512);return;
    }
    const dx=s.goal-s.x-s.vx*.155;
    const u=.5+Math.max(-.191,Math.min(.191,dx*.143));
    if(!i.held||Math.abs(u-i.x)>.047)move(u,.5);
  },
  "glacier-wire": (s,{i,move,hold})=>{
    const a=require("../../community-stages/glacier-wire/game").seams[s.done];
    if(s.heat>.816||!i.held&&s.heat>.164){hold(false);return;}
    if(!i.held){hold(true,.5,.5);return;}
    const u=.5+(a.t-s.anchorT)/1.176;
    const v=.5-(a.y+.816*(1-a.t)+.103-s.anchorY)/6.433;
    if(Math.abs(i.x-u)+Math.abs(i.y-v)>.029)move(u,v);
  },
  "ice-flute": (s,{hold})=>hold(s.age>.318&&s.age<s.time-.006,.5,.5+(s.target-2.5)*.091),
  "frost-pane": (s,{hold,move,i})=>{
    const list=require("../../community-stages/frost-pane/game").flakes;
    const [x,y]=list[Math.min(list.length-1,Math.floor(s.elapsed*30))];
    const u=.5+x/9.316,v=.5-y/20.161;
    if(i.held)move(u,v);else hold(true,u,v);
  },
  "avalanche-probe": (s,{hold,move,i})=>{
    if(s.contact){hold(true);return;}
    if(s.cooldown){hold(false);return;}
    const [x,z]=s.z<10.76?[3.36,11.4]:s.z<12.56?[-1.613,13.15]:
      s.z<19.35?[-2.113,20.13]:[s.victim.x,s.victim.z];
    if(s.dist<.376){hold(false);if(!s.probe){hold(true);hold(false);}return;}
    const dx=x-s.x,dz=z-s.z,r=.197/Math.max(1.093,Math.hypot(dx,dz));
    const u=.5+dx*r,v=.5-dz*r;
    if(!i.held||Math.hypot(u-i.x,v-i.y)>.025)move(u,v);
  },
  "ridge-cornice": (s,{hold,move,i,tap})=>{
    if(!s.known[s.done]){hold(false);tap();return;}
    if(s.cooldown>.183)return;
    const e=s.safe[s.done]-s.side-s.vx*.12;
    const x=.5+Math.max(-.173,Math.min(.173,e*.246-s.wind*.075));
    const y=Math.abs(e)>.638?.454:.313;
    if(!i.held||Math.abs(x-i.x)+Math.abs(y-i.y)>.033)move(x,y);
  },
  "cliff-belay": (s,{i,hold,tap})=>{
    if(s.warn&&!s.ready){hold(false);tap();return;}
    if(s.d>26.981){hold(s.d>27.676||s.v>.688);return;}
    hold(s.v>2.056||i.held&&s.v>.682&&s.heat<.726);
  },
  "cable-car": (s,{hold,i})=>{
    const cap=s.gate>0?9.062-s.done*.614:11.638;
    hold(!s.reset&&!s.unload&&s.offset<-.941&&s.v<cap-(i.held?0:1.484));
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
