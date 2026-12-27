const { checkStages } = require("./stage_inputs");

const drivers = {
  "scull-catch": (s,{hold,move,tap,i})=>{
    if(s.phaseName==="feather"){tap();return;}
    if(s.phaseName==="drive"){if(i.hold>=.43)hold(false);return;}
    if(s.phaseName==="catch"){
      const [x,z]=[[1.78,17],[-2.507,35],[1.166,54],[3.118,71],[-1.848,91],[-.405,111]][s.done];
      const correction=Math.atan2(x-s.x,Math.max(4,z-s.z))-.52*s.angle;
      move(.5+Math.max(-.213,Math.min(.213,correction*.819)),.739);
    }
  },
  "slalom-canoe": (s,{hold,tap})=>{
    const [x,z]=[[-2.42,15],[1.83,29],[3.41,44],[-1.12,57],[-3.617,69],[.632,82],[3.641,96],[-1.277,108],[-3.145,122],[1.163,137]][s.done];
    if(s.eddy)return hold(true);
    hold(false);
    const dir=x-s.x-.525*s.vx;
    if(!s.cooldown&&Math.abs(dir)>.969)tap(dir>0?.77:.23);
  },
  "gondola-pole": (s,{hold,move,i})=>{
    if(s.effort>.881||s.tilt>.646||s.recover>0)return hold(false);
    const [x,z]=[[1.172,16],[-2.053,33],[-.314,49],[2.187,65],[-1.021,83]][s.done];
    if(!i.held)move(.5+Math.max(-.212,Math.min(.212,(x-s.x-1.617*s.angle)*.128)),.655);
  },
  "mangrove-skiff": (s,{move,i})=>{
    const x=require("../../community-stages/mangrove-skiff/game").channel(s.z+3.24);
    const angle=Math.atan2(x-s.x,3.24);
    const u=.5+Math.max(-.22,Math.min(.22,(angle-.16*s.angle)*.305));
    if(!i.held||Math.abs(u-i.x)>.031)move(u,.673);
  },
  "frost-skiff": (s,{tap,hold,move,i})=>{
    const {breeze,target}=require("../../community-stages/frost-skiff/game");
    const peak=breeze(s.z);
    const [x,z]=target(s);
    if((x-s.x)*s.side<-.73&&z-s.z>6&&!s.cooldown){
      if(i.held)hold(false);else tap();
    }else if(Math.abs(peak-s.trim)>.061){
      if(!i.held)move(.5,.5+(s.trim-peak)/2.962);
      else move(.5,.5+(s.startTrim-peak)/2.962);
    }else if(i.held)hold(false);
  },
  "icebreaker-bow": (s,{hold,tap,i,move})=>{
    if(s.phaseName==="stuck"){if(i.held)hold(false);else if(s.trapped>.51)tap();return;}
    if(s.phaseName==="astern")return;
    const [x,z]=require("../../community-stages/icebreaker-bow/game").target(s);
    const slope=(x-s.x-s.heading*3.647)/Math.max(7,.813*(z-s.z));
    const aim=.5+Math.max(-.208,Math.min(.208,.498*slope));
    if(!i.held||Math.abs(i.x-aim)>.023)move(aim,.611);
  },
  "sail-reef": (s,{tap,hold,move,i})=>{
    const {gust,order}=require("../../community-stages/sail-reef/game");
    if(s.phaseName==="trim"){
      const x=gust(s);
      if(Math.abs(s.angle-x)>.114)move(.5+(x-(i.held?s.from:s.angle))/4.684,.6);
    }else if(i.held)hold(false);
    else if(s.phaseName==="tie"&&!s.cooldown)tap(.5+(order(s)[s.tied]-1)*.255,.58);
  },
  "storm-anchor": (s,{i,hold,move})=>{
    if(s.phaseName!=="aim")return;
    const {launch,target}=require('../../community-stages/storm-anchor/game');
    const p=launch(s),[x,z]=target(s);
    if(i.held&&i.hold>1.061&&Math.hypot(p.x-x,p.z-z)<.571)return hold(false);
    const f=Math.min(1,i.hold*.973+.109);
    move(.5+f*(x-p.x+s.aim)/18.536,.5-f*(z-p.z+s.range-7.221)/32.114);
  },
  "tug-berth": (s,{hold,i,move})=>{
    if(s.dist<.971){
      if(i.drag)hold(false);else hold(true);
      return;
    }
    const x=s.z<12?1.617:5.621,dx=x-s.x,dz=32.43-s.z;
    const vx=Math.max(-.838,Math.min(.844,dx*.519)),vz=Math.max(-.921,Math.min(2.28,dz*.396));
    const px=.5+.184*Math.max(-1,Math.min(1,(vx-s.vx)*1.679+vx*.361));
    const py=.5-.184*Math.max(-1,Math.min(1,(vz-s.vz)*1.554+vz*.325));
    if(!i.held||Math.hypot(px-i.x,py-i.y)>.032)move(px,py);
  },
  "fire-monitor": (s,{i,hold,move})=>{
    const f=s.fires[s.urgent],x=.5+f.x/13.6,y=.5+(5.95-f.y)/29.45;
    if(!i.held&&s.pressure<.54)hold(true,x,y);
    if(i.held&&s.pressure>.849)hold(false);
    if(i.held&&Math.abs(x-i.x)+Math.abs(y-i.y)>.05)move(x,y);
  },
  "trawler-haul": (s,{hold,i,move})=>{
    if(s.phaseName==="haul"){
      hold(i.held?s.tension<.792:s.tension<.317);return;
    }
    const f=require("../../community-stages/trawler-haul/game");
    const school=f.schools[s.next];
    const goal=school.x-s.x<2.783?school.y:f.floor(s.x+1.076)+2.464;
    if(Math.abs(goal-s.depth)>.292)move(.6,.5-(goal+8)/16);
  },
  "fog-buoy": (s,{i,move,tap,hold})=>{
    const [x,z]=require("../../community-stages/fog-buoy/game").gates[s.done];
    if(!s.cooldown&&!s.heard){
      if(i.held)hold(false);else tap();
      return;
    }
    const a=Math.min(.947,Math.max(-.947,(x-s.x-s.vx*.51)*.345));
    if(Math.abs(a)<.074){hold(false);return;}
    const dest=.5+a/5.45;
    if(!i.held||Math.abs(dest-i.x)>.019)move(dest,.711);
  },
  "wreck-buoy": (s,{i,move,hold})=>{
    const [x,z]=require("../../community-stages/wreck-buoy/game").marks[s.done];
    const dx=x-s.x-s.vx*.39,dz=z-s.z-s.vz*.39;
    if(s.tension>.78||(s.tension>.42&&!i.held)){hold(false);return;}
    if(s.dist<(i.drag?.875:1.168)){
      hold(!i.drag,.5,.51);return;
    }
    const m=Math.max(2.656,Math.hypot(dx,dz));
    const u=.5+.189*dx/m,v=.5-.189*dz/m;
    if(!i.drag&&i.held){hold(false);return;}
    if(!i.held||Math.hypot(i.x-u,i.y-v)>.027)move(u,v);
  },
  "crab-pot": (s,{i,tap,move,hold})=>{
    if(s.phaseName==="ready"){
      if(i.held)hold(false);
      else if(!s.cooldown)tap(.511,.473);
    }else if(Math.abs(s.drift)>(i.drag?.347:1.119)){
      if(i.held&&!i.drag)hold(false);
      else if(!i.drag)move(.5-Math.sign(s.drift)*.179,.54);
    }else if(i.drag)hold(false);
    else hold(s.phaseName==="haul");
  },
  "oyster-tong": (s,{i,move})=>{
    const t=s.elapsed+.12;
    const load=s.loaded?.694+.118*Math.sin(s.done*1.881):.173*s.depth;
    const trim=-(.413*Math.sin(t*1.773)+.284*Math.sin(t*2.764)+load)/1.38;
    const y=.233+(s.loaded?.057:s.target)/1.936,x=.5+trim/2.94;
    if(Math.abs(i.x-x)>.076||Math.abs(i.y-y)>.018)move(x,y);
  },
  "net-mend": (s,{i,hold,tap,move})=>{
    if(s.cooldown){hold(false);return;}
    if(s.tying&&i.held){hold(false);return;}
    if(Math.floor((s.elapsed+.01)*10)%3!==0)return;
    const p=require("../../community-stages/net-mend/game").knot(s);
    const x=.5+p.x/6.066,y=.5-p.y/13.128;
    if(s.tying)tap(x,y);
    else if(!i.held)hold(true,x,y);
    else move(x,y);
  },
  "octopus-pot": (s,{i,move,hold,tap})=>{
    if(s.phaseName==="wait"){
      if(i.held)hold(false);
      else if(s.progress>.77)tap();
    }else if(s.phaseName==="return")hold(false);
    else{
      const target=require("../../community-stages/octopus-pot/game").shelves[s.done];
      const x=.5+Math.max(-.186,Math.min(.186,(target-s.x-s.vx*.109)*.188-s.flow*.087));
      if(!i.held||Math.abs(i.x-x)>.039)move(x,.648);
    }
  },
  "whale-blow": (s,{i,hold,tap,move})=>{
    const [x,z,p]=require("../../community-stages/whale-blow/game").pods[s.done];
    if(s.ready&&s.lead<3.813){
      if(i.held)hold(false);else tap();
      return;
    }
    const dx=(s.launched?p:x)-s.x-s.vx*.215;
    const x1=.5+Math.max(-.172,Math.min(.172,dx*.159));
    if(Math.abs(dx)<.166)hold(false);
    else if(!i.held||Math.abs(x1-i.x)>.015)move(x1,.711);
  },
  "aurora-harpoon": (s,{i,move,hold})=>{
    if(s.shot||s.cooldown||s.time<.816)return;
    const lead=(s.head.z+4.638)/(28.77+2.934+s.done*.093);
    const p=require("../../community-stages/aurora-harpoon/game").serpent(s.done,s.time+lead+.066);
    const x=.5+p.x/(p.z+4.638)/.93,y=.5+(4.192-p.y)/(p.z+4.638)/2.013;
    if(!i.held||i.hold<.961)move(x,y);
    else hold(false);
  },
  "kraken-well": (s,{move,i,tap,hold})=>{
    const g=require("../../community-stages/kraken-well/game");
    const p=g.pearls[s.next],h=g.hazards[s.hazard];
    if(h&&h.z-s.z<2.521&&!s.cooldown){
      if(i.held)hold(false);else tap();
      return;
    }
    const dx=p.x-s.x-s.vx*.148,dy=p.y-s.y-s.vy*.148;
    const r=Math.max(1.36,Math.hypot(dx,dy));
    const x=.5+dx*.2/r,y=.5-dy*.2/r;
    if(Math.hypot(dx,dy)<.161)hold(false);
    else if(!i.held||Math.hypot(i.x-x,i.y-y)>.031)move(x,y);
  },
  "morse-lighthouse": (s,{i,hold,tap})=>{
    if(s.phaseName!=="reply")return;
    if(i.held){if(i.hold>.42)hold(false);return;}
    if(s.age<.212)return;
    if(s.signal[s.answer.length]==="━")hold(true);
    else tap();
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
