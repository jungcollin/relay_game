"use strict";

const course = (() => {
  const goal=246,edge=2,lip=105;
  const level=z=>{
    if(z<80)return -.43*z;
    if(z<lip)return -34.4-.43*(z-80)+.007*(z-80)**2;
    const d=Math.min(z-lip,149);
    return -40.775-.47*d+.0046*Math.max(0,d-98)**2;
  };
  function initial(){
    return {speed:7.5,round:1,phase:"approach",tuck:0,power:0,air:0,reach:0,distances:[],
      balance:0,tele:0,split:0,rest:0,wind:0};
  }
  const target=s=>[0,.56,-.67,.72][s.round];
  const opening=s=>lip-15+s.round*1.7;
  function step(s,dt,i) {
    if(s.phase==="approach") {
      s.tuck+=(Number(i.held)-s.tuck)*dt*5.5;
      s.power=Math.min(1,s.power+dt*(s.tuck*.33-.021));
      s.speed+=dt*(1.62+1.37*s.tuck);
      s.z+=dt*s.speed;
      if((i.released||i.pressed) && s.z>opening(s)-.4 && s.z<=lip+1.3){
        s.phase="takeoff";
        s.timing=Math.min(1,Math.abs(lip-4-s.z)/9);
        s.sound="jump";
      }else if(s.z>lip+1.35) s.reason="도약 시점을 놓쳤어요";
    } else if(s.phase==="takeoff"){
      s.z+=dt*s.speed;
      s.tuck=Math.max(0,s.tuck-4*dt);
      if(s.z>=lip) {
        if(s.power<.45) {s.reason="도약 속도가 부족해요";return;}
        s.phase="flight";s.z=lip;
        s.speed=20.3+1.6*s.power-s.timing-.4*s.round;
        s.duration=4.12+.46*s.power-.51*s.timing+.085*s.round;
      }
    } else if(s.phase==="flight"){
      s.air+=dt;
      s.z=lip+s.speed*s.air;
      s.tuck=0;
      const u=Math.min(1,s.air/s.duration);
      s.y=4*u*(1-u)*(7+s.power*3);
      s.reach=s.z-lip;
      s.wind=.19*s.round*Math.sin(s.air*2);
      s.x+=s.wind*dt;
      s.balance=Math.max(-1,Math.min(1,s.balance+i.axis*dt*1.64));
      s.lean=s.balance*.53;
      s.split=Math.min(1,Math.abs(s.balance)*1.4)*Math.max(0,(u-.75)*4);
      if(Math.abs(s.balance-target(s))<.32) s.tele+=dt;
      else s.tele=0;
      if(u>=1) {
        s.y=0;
        if(s.tele<.18){s.reason="착지 자세가 무너졌어요";return;}
        s.phase="coast";
        s.distances.push(Math.round(s.reach));
        s.points+=Math.round(s.reach*6+(1-s.timing)*150+(1-Math.abs(s.balance-target(s)))*150);
        s.feedback=s.round+"차 착지 · "+Math.round(s.reach)+" m";
        s.sound="pass";s.flash=1.65;
      }
    } else {
      s.z+=s.speed*dt;
      s.speed=Math.max(4,s.speed-dt*7);
      s.rest+=dt;
      s.lean*=1-dt*5;
      s.split=Math.max(0,s.split-dt*.83);
      if(s.rest>1.9) {
        if(s.round===3){s.mode="cleared";return;}
        const round=s.round+1,distances=s.distances;
        Object.assign(s,initial(),{round,distances,z:0,x:0});
      }
    }
  }
  function hud(s) {
    const approach=s.phase==="approach", jump=approach && s.z>=opening(s);
    const flight=s.phase==="flight";
    const error=target(s)-s.balance;
    const cue=approach?(jump?"지금 떼기":s.z>lip-36?"도약 준비":s.tuck<.5?"길게 눌러 웅크리기":""):
      flight?(Math.abs(error)<.32?"자세 유지":error>0?"오른발 앞으로 →":"← 왼발 앞으로"):"";
    return {value:s.round,unit:"/ 3 시도",status:s.reach>0?Math.floor(s.reach)+" m 비행":"도약까지 "+Math.max(0,Math.ceil(lip-s.z))+" m",
      cue, danger:jump, button:flight?"균형":jump?"떼기":"웅크리기",
      gauge:flight?{value:(s.balance+1)/2,center:(target(s)+1)/2,radius:.16}:
        approach?{value:s.z/lip,center:(opening(s)+lip)/2/lip,radius:(lip-opening(s))/2/lip}:null};
  }
  return {sport:"jump",goal,edge,lip,center:()=>0,level,initial,step,hud,
    summary:s=>s.distances.map(d=>d+" m").join("  ·  "),action:"웅크리기"};
})();
if (typeof module !== "undefined") module.exports = course;
