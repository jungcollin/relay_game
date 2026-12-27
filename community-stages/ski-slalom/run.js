"use strict";

const course = (() => {
  const goal=658, edge=7, need=15;
  // Red and blue double poles share the same measured crossing line as the skis.
  const gates=[
    [48,-2.6],[94,2.9],[138,-3],[179,1.2],[216,3.7],[252,-2.8],
    [294,2.9],[332,-3.9],[369,-.45],[402,3.35],[438,-3.25],[470,1.9],
    [504,3.95],[541,-2.57],[576,2.65],[611,-3.92],[648,1.4],
  ].map(([z,x],i)=>({z,x,r:2.13-i*.035}));
  const center=z=>10*Math.sin(z/45)-4.4*Math.sin(z/24);
  const level=z=>-.245*z+1.15*Math.sin(z/29)+.49*Math.sin(z/14);
  function initial(){
    return {speed:11,passed:0,misses:0,streak:0,next:0,tuck:0,precision:0};
  }
  function step(s,dt,i) {
    s.tuck+=(Number(i.held)-s.tuck)*dt*5;
    const carving=1-s.tuck*.37;
    s.vx+=(i.axis*8.45*carving-s.vx)*dt*(6.5-s.tuck*2);
    s.x=Math.min(edge,Math.max(-edge,s.x+s.vx*dt));
    s.lean+=(s.vx/8-s.lean)*dt*8;
    s.speed+=(14.9+3.65*s.z/goal+4.2*s.tuck-Math.abs(s.lean)*3.45-s.speed)*dt*1.8;
    s.z+=dt*s.speed;
    const gate=gates[s.next];
    if(gate && s.z>=gate.z) {
      const error=Math.abs(gate.x-s.x);
      s.next++;
      if(error<gate.r) {
        s.passed++;
        s.streak++;
        const perfect=error<.62;
        if(perfect) s.precision++;
        s.points+=(perfect?180:95)*Math.min(4,s.streak);
        s.feedback=perfect?"정중앙 통과":"게이트 통과";
        s.sound="pass";
      } else {
        s.misses++;s.streak=0;
        s.feedback="게이트 놓침 "+s.misses+" / 3";
        s.sound="miss";
        if(s.misses===3) s.reason="게이트를 세 번 놓쳤어요";
      }
      s.flash=1.15;
    }
    if(s.z>=goal && s.passed>=need) s.mode="cleared";
  }
  function hud(s) {
    const g=gates[s.next];
    let cue="";
    if(g && (!s.next || (g.z-s.z)/s.speed<2.3) && Math.abs(g.x-s.x)>g.r*.76)
      cue=g.x>s.x?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기";
    return {value:s.passed,unit:"/ 17 게이트",status:"누락 "+s.misses+" / 3",cue,button:s.tuck>.3?"활강 중":"가속"};
  }
  return {sport:"slalom",goal,edge,gates,center,level,initial,step,hud,
    summary:s=>"정중앙 "+s.precision+"회 · 누락 "+s.misses+"회", action:"가속"};
})();
if (typeof module !== "undefined") module.exports = course;
