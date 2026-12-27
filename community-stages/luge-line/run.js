"use strict";

const course = (() => {
  const goal=772,edge=2.82;
  const gates=[
    [65,-1.05],[133,1.24],[197,1.77,17],[264,-1.08],
    [321,-1.67,16],[383,1.33],[443,-1.13],[504,1.71,16],
    [562,-1.52],[629,-1.68,15],[691,1.33],[756,-1.48,16],
  ].map(([z,x,limit],i)=>({z,x,limit,r:1.24-i*.017}));
  const center=z=>11*Math.sin(z/29)-2.4*Math.sin(z/14);
  const level=z=>-.133*z+1.2*Math.sin(z/34);
  const banking=x=>.12*x*x+.036*Math.pow(Math.abs(x),3);
  function initial(){return {speed:12,next:0,brake:0,streak:0,wall:0};}
  function step(s,dt,i) {
    const g=gates[s.next];
    s.brake+=(Number(i.held)-s.brake)*dt*8;
    const drift=(Math.sin(s.z/29)*.72-Math.sin(s.z/14)*.68)*s.speed/20;
    const steer=i.axis*(4.91-1.3*s.brake)+drift;
    s.vx+=(steer-s.vx)*dt*(5+3*s.brake);
    s.lean+=(i.axis-s.lean)*dt*5.6;
    s.x+=s.vx*dt;
    if(Math.abs(s.x)>edge) {
      s.x=edge*Math.sign(s.x);
      s.vx*=.6;
      s.wall+=dt;
      if(s.wall>.76&&s.speed>16.5)s.reason="외벽에서 전복됐어요";
    } else s.wall=Math.max(0,s.wall-3*dt);
    s.speed=Math.max(11.2,s.speed+dt*(3.82-.136*s.speed-10.9*s.brake-1.45*Math.abs(s.lean)));
    s.z+=dt*s.speed;
    if(g && s.z>=g.z) {
      if(Math.abs(s.x-g.x)>g.r)s.reason="게이트를 놓쳤어요";
      else if(g.limit&&s.speed>g.limit+.12)s.reason="커브에서 전복됐어요";
      else {
        const perfect=Math.abs(g.x-s.x)<.55&&(!g.limit||g.limit-s.speed<2);
        s.next++;
        s.streak=perfect?s.streak+1:0;
        s.points+=100+Math.round(s.speed*4)+55*s.streak;
        s.flash=.95;
        s.sound="pass";
        s.feedback=perfect?"최적 라인":"게이트 통과";
      }
    }
    if(s.z>=goal&&!s.reason)s.mode="cleared";
  }
  function hud(s) {
    const g=gates[s.next];
    const close=g && (g.z-s.z)/s.speed<2.3;
    const limit=g?.limit;
    let cue="";
    if(close && limit)cue=(s.speed<limit-.2?"속도 유지":"제동 꾹")+" · "+Math.round(limit*3.6)+" km/h 이하";
    else if((close||!s.next)&&Math.abs(g.x-s.x)>g.r*.7)cue=g.x>s.x?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기";
    if(s.wall>.15)cue="외벽 주의";
    return {value:s.next,unit:"/ 12 게이트",status:g?"다음 게이트 "+Math.max(0,Math.ceil(g.z-s.z))+" m":"결승선",cue,
      danger:!!(close&&limit&&s.speed>=limit-.2),button:s.brake>.3?"감속 중":"제동"};
  }
  return {sport:"luge",goal,edge,gates,center,level,banking,initial,step,hud,
    summary:s=>"게이트 "+s.next+"개 통과",action:"제동"};
})();
if (typeof module !== "undefined") module.exports = course;
