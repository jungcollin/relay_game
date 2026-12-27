"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const sizes=[.64,.45,.59,.517,.69,.424];
  function init(){return {phase:"heat",age:0,vapour:0,depth:0,soak:0,heat:.97,warp:0,perfect:0};}
  const size=s=>sizes[Math.min(5,s.done)];
  const band=s=>s.phase==="heat"?[.55+.022*s.done,.86]:[size(s)-.1,size(s)+.117-.009*s.done];
  function next(s,reason=""){
    s.phase="lift";s.cooldown=1.37;
    if(reason){
      s.miss++;s.warp=1;
      tell(s,reason+" · 휨 "+s.miss+"/3","miss");
      if(s.miss>=3)fail(s,"톱니가 휘었어요");
    }else{
      const perfect=Math.abs(size(s)-s.soak)<.035;
      s.perfect+=+perfect;s.done++;s.score+=perfect?680:430;
      tell(s,perfect?"오차 없는 담금질":"냉각 성공");
    }
  }
  function event(s,i,type){
    if(s.phase==="heat"&&type==="down"){
      if(inside(s.vapour,band(s))){s.phase="dip";s.soak=0;tell(s,"담금 깊이를 보세요","slide",.61);}
      else next(s,s.vapour<band(s)[0]?"아직 일러요":"너무 늦었어요");
    }else if(s.phase==="dip"&&type==="up"){
      next(s,inside(s.soak,band(s))?"":s.soak<band(s)[0]?"너무 빨리 뺐어요":"너무 오래 담갔어요");
    }
  }
  function step(s,i,dt){
    if(s.phase==="lift"){
      s.vapour=approach(s.vapour,0,3);
      s.depth=approach(s.depth,0,3.8);
      s.heat=approach(s.heat,0,4);
      if(!s.cooldown){
        if(s.done===6){win(s);return;}
        s.phase="heat";s.age=s.warp=s.soak=0;s.heat=1;
      }
    }else if(s.phase==="heat"){
      s.age+=dt;
      s.vapour=clamp(s.age/(4.51-.236*s.done));
      s.heat=.98-.18*s.vapour;
      if(s.vapour>=1)next(s,"김이 사라졌어요");
    }else{
      s.depth=approach(s.depth,1,5);
      if(s.depth>.57)s.soak+=dt*(.316+.017*s.done);
      s.heat=.8-.78*clamp(s.soak/(size(s)+.19));
      if(!i.held||s.soak>=1)next(s,"담금 시간을 놓쳤어요");
    }
  }
  function hud(s){
    const ready=s.phase==="heat";
    const v=ready?s.vapour:s.soak,b=band(s);
    return {label:"톱니 담금질",count:s.done+" / 6",metric:ready?"수증기":"담금 시간",reading:"휨 "+s.miss+" / 3",
      gauge:[v,...b],hot:inside(v,b),cue:s.phase==="lift"?"":ready?(v<b[0]?"김이 오를 때까지 기다리세요":"지금 누르세요"):
        v<b[0]?"계속 누르세요":"지금 떼세요"};
  }
  function build(k){
    const {main,m,T,group,box,cylinder,ring,mat,oval}=k;
    const bath=quenchBath(k);
    k.contact(main,0,0,0,5.2,2.51);
    const rig=group(main),alloy=mat(0xe25e16,.38,.37);
    const wheel=group(rig);wheel.rotation.x=Math.PI/2;
    const edge=ring(wheel,alloy,0,0,0,.502,.095);
    const parts=group(wheel);
    for(let j=0;j<20;j++){
      const gear=group(parts);
      gear.rotation.y=j*Math.PI/10;
      box(gear,alloy,0,0,.608,.094,.149,.14,.016);
      if(j%4===0)box(gear,alloy,0,0,.28,.093,.119,.416,.034);
    }
    ring(wheel,alloy,0,0,0,.136,.066);
    const frame=group(main,0,0,-.84);
    for(const side of [-1,1]){
      cylinder(frame,m.iron,1.64*side,1.473,0,.08,2.89);
      for(const y of [.21,2.6,2.91])cylinder(frame,m.brass,1.64*side,y,0,.115,.116);
    }
    box(frame,m.iron,0,2.8,0,3.61,.211,.211,.026);
    cylinder(frame,m.steel,0,2.77,.07,.17,.78).rotation.x=Math.PI/2;
    const winch=group(rig);
    cylinder(winch,m.steel,0,2,0,.055,2.86);
    cylinder(winch,m.bronze,0,.91,0,.102,.216);
    for(const a of [-1,1]){
      const claw=k.path(winch,m.iron,[[0,.85,0],[a*.21,.69,0],[a*.197,.52,0],[a*.1,.451,0]],.036);
      cylinder(winch,m.brass,a*.205,.684,.042,.042,.05,.042,6).rotation.x=Math.PI/2;
    }
    const stops=Array.from({length:6},(_,j)=>{
      const clip=group(main,-1.28+j*.514,.516,.777);
      const pin=cylinder(clip,m.bronze,0,0,0,.156,.072,.174,12);pin.rotation.x=Math.PI/2;
      const ringMark=ring(clip,m.brass,0,0,.057,.134,.024);ringMark.rotation.x=0;
      const gear=ring(clip,m.steel,0,0,.069,.075,.032);gear.rotation.x=0;
      return gear;
    });
    return (s,t)=>{
      const idle=s.mode==="menu",target=Math.min(s.done-(s.phase==="lift"&&!s.warp?1:0),5);
      rig.position.y=1.827-1.328*s.depth;
      rig.rotation.z=(k.reduced?0:.029*Math.cos(t*2))+.31*s.warp;
      wheel.scale.setScalar(.82+sizes[target]*.33);
      wheel.scale.z*=1-.25*s.warp;
      parts.rotation.y=(s.phase==="heat"?s.age*.42:0);
      k.heat(alloy,(idle?.79:s.heat)*.78);
      k.flame.intensity+=s.heat;
      stops.forEach((o,n)=>o.visible=s.done>n);
      bath(t,idle?.41:s.phase==="heat"?s.vapour**2:s.depth+.39*s.heat,.54);
    };
  }
  function flat(ctx,s,t) {
    ctx.fillStyle="#356681";ctx.fillRect(-2,.36,4,.86);
    ctx.strokeStyle="hsl("+Math.round(s.heat*40)+" 96% "+(38+s.heat*22)+"%)";
    ctx.translate(0,-.42+s.depth);ctx.rotate(t*.8);
    ctx.lineWidth=.175;ctx.beginPath();ctx.arc(0,0,.55,0,Math.PI*2);ctx.stroke();
    for(let j=0;j<20;j++){ctx.rotate(Math.PI/10);ctx.strokeRect(-.022,.633,.044,.076);}
  }
  return {init,event,step,hud,build,flat,width:4.89,aim:1.42,angle:.27,limit:55,
    summary:s=>"톱니 6개 장착 · 정밀 냉각 "+s.perfect+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
