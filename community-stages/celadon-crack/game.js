"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const label=["매병","주병"];
  function init(){return {phase:"cool",damper:.19,rate:.13,stress:0,check:0,fissures:0,heat:1,open:0};}
  function band(s){
    const mid=.474+.19*Math.sin(9.91*s.fissures+s.done)-s.fissures*.085;
    return [mid-.126+s.done*.018,mid+.126-s.done*.018];
  }
  function event(s,i,type){
    if(type==="move"&&s.phase==="cool")s.damper=clamp(.5+(.5-i.y)*1.53);
  }
  function step(s,i,dt){
    if(s.phase==="take"){
      s.open=approach(s.open,1,4.8);
      if(!s.cooldown){
        if(s.done===2)win(s);
        else Object.assign(s,init());
      }
      return;
    }
    const peeking=i.held&&!i.drag&&i.hold>.161;
    s.open=approach(s.open,peeking?1:0,5.3);
    if(s.phase==="inspect"){
      s.check=clamp(s.check+dt*(peeking?.602:-.32));
      if(s.check===1){
        s.score+=460+Math.round(318*(1-s.stress));
        s.done++;s.phase="take";s.cooldown=1.83;
        tell(s,label[s.done-1]+" 완성","ok",1.34);
      }
      return;
    }
    s.damper=clamp(s.damper-i.ay*dt*.545);
    s.rate=approach(s.rate,s.damper*(.83+.21*s.heat)+.15*s.open+.036*Math.sin(s.elapsed*2.4),3.61);
    const b=band(s),inRange=inside(s.rate,b);
    s.fissures=clamp(s.fissures+dt*(inRange?.067-.005*s.done:0));
    const offset=s.rate<b[0]?b[0]-s.rate:s.rate-b[1];
    s.stress=clamp(s.stress+(offset>.061?.101+.48*offset:-.134)*dt);
    s.heat=clamp(1-s.fissures*.929);
    if(s.stress>=1){fail(s,s.rate>b[1]?"청자가 깨졌어요":"유약이 들떴어요");return;}
    if(s.fissures>=1){
      s.phase="inspect";tell(s,"손을 뗐다가 다시 누르세요","switch",1.26);
    }
  }
  function hud(s){
    const b=band(s),cool=s.phase==="cool";
    return {label:label[Math.min(1,s.done)]+" · 빙렬",count:Math.floor(s.fissures*100)+"%",
      cue:cool?s.rate<b[0]?"위로 끌어 통풍구를 여세요":s.rate>b[1]?"아래로 끌어 닫으세요":"잔무늬가 번집니다":s.phase==="take"?"": "움직이지 말고 길게 누르세요",
      metric:cool?"냉각 속도":"꺼내는 중",reading:"손상 "+Math.round(s.stress*100)+"%",
      gauge:cool?[s.rate,...b]:[s.check],hot:cool&&s.stress>.53};
  }
  function build(k){
    const {main,group,m,cylinder,box,oval,ring,mat}=k;
    const kiln=group(main);
    k.contact(main,0,0,0,5.38,2.96);
    const brick=[0x70422c,0x815546,0x5e3727,0x8d5c44].map(n=>mat(n,.058,.86));
    box(kiln,m.coal,0,1.14,-.865,3.188,2.25,.19,.068);
    for(const side of [-1,1]){
      for(let j=0;j<5;j++){
        const bl=brick[Math.floor(k.random()*4)];
        box(kiln,bl,side*1.346,.168+j*.363,-.102,.498,.358,1.562,.031);
      }
      cylinder(kiln,m.iron,1.609*side,.899,.386,.062,1.803);
      cylinder(kiln,m.brass,1.609*side,1.751,.386,.1,.126);
    }
    const arch=group(kiln,0,1.723,0);
    for(let j=-7;j<=7;j++){
      const part=group(arch);
      part.rotation.z=j*.206;
      box(part,brick[Math.abs(j)%4],0,1.312,-.102,.283,.442,1.521,.019);
    }
    const edge=ring(arch,m.bronze,0,0,.652,1.295,.057,Math.PI);
    edge.rotation.x=0;
    const glow=mat(0xbd400e,.19,.57);
    box(kiln,glow,0,.186,0,2.21,.194,1.466,.064);
    box(kiln,m.iron,0,.146,.812,3.31,.285,.377,.045);
    for(let j=-6;j<=6;j++)box(kiln,glow,j*.192,.151,1.014,.077,.132,.019);
    const slide=group(main,0,.276,0);
    cylinder(slide,m.iron,0,.053,0,.853,.154);
    ring(slide,m.brass,0,.08,0,.846,.029);
    const items=[1,2].map(n=>{
      const pot=porcelain(k,slide,n);
      pot.obj.position.y=.131;pot.obj.scale.setScalar(1.085);return pot;
    });
    const door=group(main,-1.167,.302,.85);
    for(let j=0;j<5;j++){
      const x=.014+j*.38;
      box(door,m.bronze,x,.633,0,.113,1.232,.066,.027);
      cylinder(door,m.brass,x,1.21,0,.083,.072);
    }
    const slider=group(main,1.357,1,.73);
    box(slider,m.iron,0,.04,0,.203,1.338,.081,.022);
    for(let n=-4;n<=4;n++)box(slider,m.brass,.075,.136*n,.045,.064,.025,.01);
    const knob=group(slider);
    cylinder(knob,m.bronze,0,0,.116,.05,.247).rotation.x=Math.PI/2;
    oval(knob,m.brass,0,0,.246,.116);
    return (s,t)=>{
      const idle=s.mode==="menu",take=s.phase==="take";
      const selected=idle?0:s.done-(take?1:0);
      const active=items[selected];
      items.forEach((pot,j)=>pot.obj.visible=j===selected);
      active.obj.rotation.y=k.reduced?0:t*.226;
      active.heat.value=idle?.065:s.heat*.864;
      active.fissures.value=idle?1:s.fissures;
      k.heat(glow,idle?.58:s.heat*.762);
      k.flame.intensity=.76+s.heat*1.4;
      k.flame.position.set(-.72,.57,.517);
      knob.position.y=((idle?.66:s.damper)-.5)*1.08;
      door.position.y=.24-.23*s.open;
      door.visible=!idle;
      door.scale.y=.28-.22*s.open;
      slide.position.z=take?.8*clamp(1-s.cooldown/1.6):0;
    };
  }
  function flat(ctx,s){
    ctx.fillStyle="#87ae9a";ctx.beginPath();ctx.ellipse(0,.03,.88,1.09,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#34605d";ctx.lineWidth=.014;
    for(let n=0;n<72*s.fissures;n++){
      const a=n*2.4;ctx.beginPath();ctx.moveTo(.75*Math.cos(a),.94*Math.sin(a));
      ctx.lineTo(.34*Math.cos(a+.32),.69*Math.sin(a+.32));ctx.stroke();
    }
  }
  return {init,prepare:"위로 살짝 밀어 냉각 속도를 높이세요",event,step,hud,build,flat,width:4.29,aim:1.53,angle:.137,limit:63,
    summary:()=>"청자 매병과 주병 완성"};
})();
if(typeof module!=="undefined")module.exports=game;
