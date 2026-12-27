"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const tau=Math.PI*2;
  const angles=Array.from({length:12},(_,j)=>(j+.5)*tau/12-Math.PI);
  function init(){return {angle:0,spin:0,power:0,lean:0,stress:0,paint:angles.map(()=>0),progress:0,turns:0};}
  function step(s,i,dt){
    if(s.cooldown){
      s.angle+=dt*.59;
      if(!s.cooldown)win(s);
      return;
    }
    if(s.done===12){win(s);return;}
    const drive=i.ax?.39*i.ax:!i.held?0:clamp((i.x-.5)*2.73,-1,1);
    const draught=Math.sin(s.elapsed*.57+s.progress*2.83)*(.29+.38*s.progress);
    s.spin=approach(s.spin,drive*2.42+draught,2.9);
    s.angle+=s.spin*dt;
    s.turns+=Math.abs(s.spin)*dt/tau;
    s.power=.53+.24*Math.sin(s.elapsed*.74)+.15*s.progress;
    const speed=Math.abs(s.spin);
    const tooSlow=speed<.475+.19*s.power,tooFast=speed>1.84;
    s.stress=clamp(s.stress+((tooSlow?.311:tooFast?.39:-.35)+.029*s.power)*dt);
    s.lean=approach(s.lean,clamp(s.spin*.068,-.126,.126),3);
    if(s.stress>=1){fail(s,tooFast?"유약이 흘러내렸어요":"유약이 탔어요");return;}
    let total=0,done=0;
    for(let j=0;j<12;j++){
      const u=angles[j]+s.angle;
      const d=Math.acos(clamp(Math.cos(u),-1,1));
      const near=clamp(1-d/.705);
      if(!tooSlow&&!tooFast){
        s.paint[j]=clamp(s.paint[j]+dt*near*(.24+s.power*.169));
      }
      if(s.paint[j]>=1)done++;
      total+=s.paint[j];
    }
    s.progress=total/12;s.score=Math.floor(total*275+s.turns*24);
    if(done>s.done)tell(s,"꽃 "+done+" / 12","ok",.78);
    s.done=done;
    if(s.done===12){s.cooldown=1.62;tell(s,"유약이 고르게 익었어요");}
  }
  function hud(s){
    const v=Math.abs(s.spin);
    return {label:"유약 균일도",count:Math.floor(s.progress*100)+"%",metric:"회전 속도",gauge:[v/2.56,(.475+.19*s.power)/2.56,1.84/2.56],
      reading:"손상 "+Math.round(s.stress*100)+"%",cue:s.done===12?"":v>1.84?"가운데로 끌어 속도를 줄이세요":v<.475+.19*s.power?"옆으로 더 끌어 주세요":"고르게 익는 중",hot:s.stress>.42};
  }
  function build(k){
    const {main,m,mat,group,cylinder,ring,box,oval,path}=k;
    k.contact(main,0,0,0,4.9,3.21);
    const stand=k.pedestal(main,0,0,1.411,m.enamel);
    const base=group(stand,0,.28,0);
    cylinder(base,m.walnut,0,.048,0,1.173,.145);
    ring(base,m.brass,0,.105,0,1.158,.03);
    k.bolts(base,1.086,.118,12);
    const surf=porcelain(k,base,0);
    surf.obj.position.y=.142;
    const lit=mat(0xfcd578,.25,.31,{emissive:0x714400});
    const dots=angles.map(a=>{
      const g=group(base);
      g.rotation.y=a;
      return oval(g,m.coal,0,.062,1.16,.084,.061,.048);
    });
    const copper=k.metal(0xb35b24,.33);
    for(const dir of [-1,1]){
      const tube=group(main,dir*1.51,.02,.55);
      cylinder(tube,m.iron,0,.231,0,.139,.432,.235);
      path(tube,copper,[[0,.397,0],[0,.91,0],[-dir*.23,1.216,.29],[-dir*.616,1.197,.517]],.082);
      cylinder(tube,m.brass,0,.481,0,.118,.12);
      const spout=cylinder(tube,m.iron,-dir*.618,1.195,.542,.094,.284,.166);
      spout.rotation.z=dir*Math.PI/2;spout.rotation.y=dir*.38;
    }
    const flame=mat(0xff9d4e,.15,.36,{transparent:true,opacity:.66,emissive:0xff4713,depthWrite:false});
    const jets=Array.from({length:22},(_,n)=>oval(main,flame,0,0,0,.06,.023,.04));
    return (s,t)=>{
      const idle=s.mode==="menu",finished=s.done===12;
      base.rotation.y=idle?(k.reduced?.054:t*.364):s.angle;
      surf.obj.rotation.z=s.lean*.326;
      surf.heat.value=idle||finished?0:s.power*.39;
      dots.forEach((obj,j)=>{
        surf.coverage[j]=idle?1:s.paint[j];
        obj.material=idle||s.paint[j]>=1?lit:m.coal;
      });
      k.flame.position.set(0,1.15,1.61);
      k.flame.intensity=idle||finished?.47:1.57+s.power*2;
      jets.forEach((o,n)=>{
        const f=k.reduced?n/22:(t*2.8+n*.266)%1;
        const side=n%2?1:-1;
        o.visible=!idle&&!finished;
        o.position.set(side*(.761-f*.553),1.193+Math.sin(f*7+n)*.043+.086*f*f,1.15+.032*Math.sin(n));
        o.scale.set(.19-.11*f,.024+.04*f,.043+.04*s.power);
      });
    };
  }
  function flat(ctx,s){
    ctx.rotate(-s.angle);
    ctx.lineWidth=.42;
    for(const [j,a] of angles.entries()){
      ctx.strokeStyle="hsl("+(24+190*s.paint[j])+" 61% 44%)";
      ctx.beginPath();ctx.arc(0,0,1,a-.25,a+.25);ctx.stroke();
    }
  }
  return {init,prepare:"옆으로 길게 끌어 그릇을 돌리세요",step,hud,build,flat,width:4.24,aim:1.27,angle:.341,light:"day",limit:64,
    summary:s=>"꽃 열두 송이 · "+Math.floor(s.turns)+"바퀴"};
})();
if(typeof module!=="undefined")module.exports=game;
