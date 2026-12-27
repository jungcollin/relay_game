"use strict";

const course = (() => {
  const goal=608,edge=6.45;
  // The first opening on each line has trail pennants. Narrow shortcuts are optional.
  const trees=[
    [48,-3.6,0,3.2],[99,2.9,-4,-1.2],[139,3.7,-2,.44],
    [179,-2.8,1.4,4.1],[217,2.35,-4.5,-1.65,5.3],[252,-3.9,-.85,1.74],
    [288,-2.17,-5.2,.57,4.3],[325,3.2,-3.6,.1,5.8],[365,-3.65,-.68,2.3],
    [398,2.8,-4.6,-.55,5.5],[428,-2.4,-5.25,1.36,4.2],[463,-3.9,-1.1,1.8],
    [496,3.24,-4.7,-2.3,.5],[526,-2.8,-5.3,.46,3.1],[559,2.91,-4.9,-1.26,5.35],
    [586,.23,-4.93,-2.6,2.7,5.2],
  ].map(([z,x,...trunks])=>({z,x,trunks}));
  const center=z=>13*Math.sin(z/35)-3*Math.sin(z/17);
  const level=z=>-.19*z+1.32*Math.sin(z/23)+.65*Math.cos(z/13);
  function initial(){return {speed:12,next:0,streak:0,flags:0,boost:0,powder:0,slide:0};}
  function step(s,dt,i) {
    s.powder=Math.max(0,Math.abs(s.x)-4.4)/2;
    s.boost=Math.max(0,s.boost-dt*.96);
    s.vx+=(i.axis*8.6-s.vx)*dt*(i.held?3.8:6.4);
    s.lean+=(i.axis-s.lean)*dt*6;
    s.slide+=(Number(i.held)-s.slide)*dt*5;
    s.x+=s.vx*dt;
    s.speed+=(15+3.4*s.z/goal+2*s.boost-3.1*s.powder-Math.abs(s.lean)*(3.6-2.6*s.slide)-s.speed)*dt*1.4;
    s.z+=dt*s.speed;
    const line=trees[s.next];
    if(Math.abs(s.x)>edge) s.reason="벼랑에서 떨어졌어요";
    if(line) {
      if(Math.abs(s.z-line.z)<1.35 && line.trunks.some(x=>(s.x-x)**2+(s.z-line.z)**2<1.03)) {
        s.reason="나무에 부딪혔어요";
      }
      if(s.z>line.z+1.4&&!s.reason) {
        s.next++;
        if(Math.abs(line.x-s.x)<1.34) {
          s.flags++;
          s.streak++;
          s.boost=Math.min(1.7,s.boost+1.4);
          s.points+=120*Math.min(5,s.streak);
          s.feedback="가속 깃발 ×"+s.streak;
          s.flash=1;
          s.sound="pass";
        } else {
          s.points+=30;
          s.streak=0;
        }
      }
    }
    if(s.z>=goal&&!s.reason)s.mode="cleared";
  }
  function hud(s) {
    const r=trees[s.next];
    const risk=r&&(r.z-s.z)/s.speed<1.68&&r.trunks.some(x=>Math.abs(s.x-x)<1.32);
    const cue=Math.abs(s.x)>5.5?"벼랑 주의":risk?(r.x>s.x?"오른쪽 →":"← 왼쪽"):
      s.next===0&&Math.abs(s.x-r.x)>1.1?(r.x>s.x?"깃발로 살짝 →":"← 왼쪽 깃발로 끌기"):"";
    return {value:Math.max(0,Math.ceil(goal-s.z)),unit:"m 남음",status:"깃발 "+s.flags+" / "+trees.length,cue,
      button:s.slide>.4?"활주 중":"드리프트"};
  }
  return {sport:"sled",goal,edge,trees,center,level,initial,step,hud,
    summary:s=>"가속 깃발 "+s.flags+"개",action:"드리프트"};
})();
if (typeof module !== "undefined") module.exports = course;
