const { checkStages } = require("./stage_inputs");

const drivers = {
  "clock-repair": (s,a)=>{
    if(s.complete||s.elapsed<.6)return;
    if(s.winding){a.hold(s.force<[.651,.75,.578][s.done]);return;}
    const {home,plan,portrait}=require("../../community-stages/clock-repair/game");
    const p=s.slots.find(q=>!q.filled),j=s.tray.indexOf(p.teeth),[u,v]=home(j,s.tray.length,false);
    const [cx,cy]=plan(false),[w,h]=portrait,phase=Math.round(s.elapsed*10)%16;
    if(phase===0)a.hold(true,.5+u/w,.5-v/h);
    if(a.i.held&&phase<10){
      const t=phase/9;
      a.move(.5+(u+(cx+p.x-u)*t)/w,.5-(v+(cy+p.y-v)*t)/h);
    }
    if(phase===11)a.hold(false);
  },
  "gear-mesh": (s,a)=>{
    const {shafts,phase,flight}=require("../../community-stages/gear-mesh/game");
    if(s.cooldown||s.shot||s.elapsed<.74)return;
    const j=[1,4,2,3,0][s.done],[x,y]=shafts[j];
    if(!a.i.held)a.hold(true,.5,.659);
    a.move(.5+x/9.843,.5-y/9.843*390/844);
    if(a.i.hold>.91&&Math.abs(phase(j,s.elapsed+flight)-.5)<.012)a.hold(false);
  },
  "clock-ride": (s,a)=>{
    const {distance,reach}=require("../../community-stages/clock-ride/game");
    if(s.swing)return;
    if(distance(s)<reach-(a.i.held?.382:.139)){
      if(a.i.held)a.hold(false);
      else a.tap();
      return;
    }
    if(s.grip<.336)a.hold(false);
    else if(s.grip>.942)a.hold(true);
  },
  "pendulum-spire": (s,a)=>{
    const target=[[10.3,2.59],[19,-2.834],[30.7,-3.967],[38.2,2.671],[47.79,-.56],[58.9,3.878],[67,-2.577],[77.49,-3.818],[90,2.5]].find(([z])=>s.z<z)[1];
    const x=target-s.x-.219*s.vx;
    a.move(.5+.192*Math.tanh(x*1.427),.5);
  },
  "hourglass-climb": (s,a)=>{
    const {shift}=require("../../community-stages/hourglass-climb/game");
    if(s.pad>=0&&s.landing===0&&s.elapsed>.9){
      const x=shift(s.pad+1,s.elapsed+.81);
      a.hold(true,.5+x/10.91,.404);
    }else if(s.pad<0&&a.i.held){
      const x=shift(s.done+1,s.elapsed+.798-s.air);
      a.move(.5+x/10.91,.398);
      if(s.air>.632)a.hold(false);
    }else a.hold(false);
  },
  "spiral-ascent": (s,a)=>{
    const g=require("../../community-stages/spiral-ascent/game");
    if(s.air||s.cooldown||s.elapsed<.683)return;
    if(Math.abs(g.sign(s))<.188&&!g.blocked(s)){
      a.tap();
    }
  },
  "gyro-keep": (s,a)=>{
    const dx=s.u*1.86+s.du*.466,dy=s.v*1.86+s.dv*.466;
    if(Math.hypot(dx,dy)<.205){a.hold(false);return;}
    a.move(.5-.119*Math.tanh(dx*1.36),.5-.068*Math.tanh(dy*1.36));
  },
  "tilt-marble": (s,a)=>{
    if(s.cooldown||s.elapsed<.412){a.hold(false);return;}
    const paths=[
      [[1,3],[6,3],[6,5],[9,5],[9,9]],
      [[1,3],[3,3],[3,7],[5,7],[5,9],[9,9]],
      [[1,7],[7,7],[7,1],[9,1],[9,9]]
    ];
    if(a.i.level!==s.stage){a.i.level=s.stage;a.i.node=0;}
    const p=paths[s.stage],j=a.i.node;
    const [x,z]=p[j];
    if(Math.hypot(x-s.x,z-s.z)<.171&&j<p.length-1)a.i.node++;
    const u=(x-s.x)*1.765-s.vx*.561,v=(z-s.z)*1.765-s.vz*.561;
    a.move(.5+.151*Math.tanh(u),.5+.092*Math.tanh(v));
  },
  "barrel-roll": (s,a)=>{
    const {mid,humps,stones}=require("../../community-stages/barrel-roll/game");
    const r=stones[s.done],z=s.z+4.873;
    const lane=r?Math.sign(-r[1])*Math.min(1.891,2.79-Math.abs(r[1]))*Math.max(0,Math.min(1,(14-r[0]+z)/9.35)):0;
    const dx=mid(z)+lane-s.x-.321*s.vx;
    const brake=humps[s.bump]-s.z<13.764&&s.speed>7.895;
    a.move(.5+.149*Math.tanh(dx*.937),brake?.691:.504);
  },
  "stair-tide": (s,a)=>{
    const {route,spans}=require("../../community-stages/stair-tide/game");
    if(s.leap||s.cooldown||s.elapsed<.9)return;
    const x=.5+.289*route[s.done+1];
    if(spans.includes(s.done+1))a.hold(a.i.hold<.821,x,.518);
    else a.tap(x,.516);
  },
  "atlas-sphere": (s,a)=>{
    const {route,columns}=require("../../community-stages/atlas-sphere/game");
    if(s.elapsed<.61)return;
    const lane=n=>{
      const c=columns.find(([j])=>n===j);
      return route[n]-(c?c[1]*1.791:0);
    };
    const n=Math.max(0,Math.min(20,Math.floor((s.z+1.661)/4)));
    const dx=lane(n)+(lane(n+1)-lane(n))*Math.min(1,(s.z+1.661-n*4)/4)-s.x-.346*s.vx;
    const dz=84-s.z-.519*s.vz;
    a.move(.5+.136*Math.tanh(1.812*dx),.5-.127*Math.tanh(dz*.767));
  },
  "ley-compass": (s,a)=>{
    const {rings,aligned,error,width}=require("../../community-stages/ley-compass/game");
    if(s.elapsed<.613||s.cooldown||s.lock){a.hold(false);return;}
    const j=a.i.held?s.selected:rings.findIndex((_,j)=>!aligned(s,j));
    if(j<0)return;
    const r=rings[j],e=error(s,j),theta=s.angles[j]-(a.i.held?Math.sign(e)*Math.min(.245,Math.abs(e)):0);
    const x=.5+Math.sin(theta)*r/width,y=.5-Math.cos(theta)*r/width*390/844;
    if(!a.i.held)a.hold(true,x,y);
    else{a.move(x,y);if(Math.abs(e)<.262)a.hold(false);}
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
