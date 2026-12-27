"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const dates=[2.11,5.617,9.764],tau=2*Math.PI;
  const phase=a=>Math.atan2(Math.sin(a),Math.cos(a));
  function init(){
    return {date:0,moon:1.974,speed:0,clutch:true,strain:0,lock:0,accurate:0};
  }
  function alignment(s){
    const date=dates[Math.min(2,s.done)]-s.date,moon=phase(Math.PI-s.moon);
    return {date,moon,onDate:Math.abs(date)<.128,transit:Math.abs(moon)<.223};
  }
  function event(s,i,type){
    if(type==="up"&&!i.drag&&s.cooldown===0){
      s.clutch=!s.clutch;s.cooldown=.15;
      s.speed*=.32;
      tell(s,s.clutch?"날짜 기어 연결":"날짜 고정 · 달 조절","switch",.729);
    }
  }
  function step(s,i,dt){
    const drive=i.held&&i.drag?clamp((i.x-i.startX)*4.6,-1.478,1.478):i.ax*.845;
    s.speed=approach(s.speed,drive,drive?6.1:13);
    const speed=Math.abs(s.speed);
    s.strain=clamp(s.strain+dt*(s.clutch&&speed>.964?(speed-.964)*1.718:-.448));
    if(s.strain>=1)return fail(s,"기어가 헛돌았어요");
    if(s.clutch)s.date=clamp(s.date+s.speed*dt*.607,0,10.343);
    s.moon+=s.speed*1.41*dt;
    const {date,moon,onDate,transit}=alignment(s);
    if(onDate&&transit&&speed<.185)s.lock+=dt;
    else s.lock=0;
    if(s.lock>=1.094){
      const precision=Math.round(100-163*Math.abs(date)-121*Math.abs(moon));
      s.accurate+=precision;
      s.score+=precision*23+270;
      s.lock=0;s.done++;
      tell(s,"일식 관측  "+s.done+" / 3","ok",1.24);
      if(s.done===3)win(s);
    }
  }
  function hud(s){
    const {date,moon,onDate,transit}=alignment(s);
    const a=s.clutch?date:moon;
    const direction=a>0?"오른쪽":"왼쪽";
    const danger=s.clutch&&Math.abs(s.speed)>.964;
    const cue=danger?"과속 · 기어를 늦추세요":onDate&&transit?"손을 떼고 일식을 관측하세요":
      onDate&&s.clutch?"탭해서 날짜 고정":!onDate&&!s.clutch?"탭해서 날짜 기어 연결":
      (s.clutch?"지구를 ":"달을 ")+direction+"으로 끌어 돌리세요";
    return {label:"일식 관측",count:s.done+" / 3",cue,hot:danger,
      metric:s.clutch?"날짜 기어 · 연결":"달 기어 · 날짜 고정",
      reading:danger?"부하 "+Math.round(s.strain*100)+"%":s.lock>0?"관측 "+Math.round(s.lock*91)+"%":
        (a>0?"→ ":"← ")+Math.round(Math.abs(a)*180/Math.PI)+"°",
      gauge:danger?[s.strain]:s.lock>0?[s.lock/1.094]:[.5-a*.442,.5-(s.clutch?.057:.099),.5+(s.clutch?.057:.099)]};
  }
  function build(k){
    const {T,m,main,group,box,cylinder,ring,oval,color,metal}=k;
    main.scale.setScalar(.784);
    const brass=metal(0xf1c176,.259),black=k.mat(0x12212b,.41,.381);
    const gold=new T.MeshBasicMaterial({color:color(0xffd261)});
    const line=gold.clone();
    const base=k.pedestal(main,0,0,2.204);
    cylinder(base,black,0,.27,0,2.051,.046,2.106,96);
    k.bolts(base,2.067,.28,16);
    for(const r of [2.033,1.761,1.713,1.33,.986,.241])ring(base,r>1.6?brass:m.bronze,0,.303,0,r,.014);
    for(let j=0;j<96;j++){
      const h=group(base);h.rotation.y=-j*tau/96;
      box(h,j%8?brass:m.cream,1.896,.301,0,j%8?.089:.208,.013,j%8?.014:.038);
      if(j%8===0)oval(h,m.brass,1.678,.313,0,.029);
    }
    const gear=cogwheel(k,base,.681,36,brass);
    gear.position.y=.45;
    const parts=[];
    for(let j=0;j<6;j++){
      const hub=group(base);hub.rotation.y=-j*tau/6;
      const idler=cogwheel(k,hub,.413,22,j%2?m.bronze:m.brass);
      idler.position.set(1.096,.452,0);
      cylinder(hub,m.iron,1.096,.354,0,.084,.171);
      parts.push(idler);
    }
    const target=group(base);
    for(const d of [-1,1]){
      const side=group(target);
      side.rotation.y=d*.128;
      box(side,line,1.919,.354,0,.435,.067,.044);
      box(target,line,2.142,.357,d*.073,.22,.073,.037).rotation.y=d*-.67;
    }
    const centre=group(base),arm=group(centre,0,.63,0);
    box(arm,brass,.436,0,0,1.948,.082,.144,.021);
    cylinder(arm,m.bronze,-.478,0,0,.138,.185);
    cylinder(arm,m.brass,1.337,.199,0,.081,.48);
    const wheel=cogwheel(k,arm,.385,24,m.brass,.061);
    wheel.position.set(1.337,.099,0);
    cylinder(main,brass,0,.87,0,.091,1.104);
    const sun=k.mat(0xffa324,.2,.319,{emissive:color(0xfb9c21)});
    oval(main,sun,0,1.207,0,.388);
    const light=starGlow(k),flare=light(main,0xffa621,2.338,.824);
    flare.position.y=1.214;
    const dial=group(centre,1.337,1.212);
    const earth=planet(k,dial,.295);
    earth.tilt.rotation.z=-.391;
    const meridian=ring(dial,brass,0,0,0,.319,.012);
    meridian.rotation.set(.311,.22,-.39);
    ring(dial,brass,0,-.321,0,.627,.009);
    const pivot=group(dial);
    const moon=planet(k,pivot,.149,"moon");
    moon.tilt.position.x=.627;
    cylinder(pivot,m.steel,.627,-.231,0,.024,.285);
    box(pivot,m.brass,.306,-.341,0,.711,.04,.061);
    const guide=group(centre);
    cylinder(guide,brass,1.746,.642,0,.064,.872,.064,12).rotation.z=Math.PI/2;
    oval(guide,line,2.09,.673,0,.089);
    const dot=light(guide,0xffd374,.917);dot.position.set(2.09,.683,0);
    const lunarGoal=ring(dial,line,-.627,.022,0,.204,.021);
    return(s,t)=>{
      const menu=s.mode==="menu",time=k.reduced?0:t;
      centre.rotation.y=menu?-.42-.274*Math.sin(time*.5):-s.date;
      gear.rotation.y=-s.moon*.718;
      parts.forEach(part=>part.rotation.y=-gear.rotation.y*36/22+Math.PI/22);
      wheel.rotation.y=pivot.rotation.y=menu?time*.553+1.26:-s.moon;
      gear.position.y=s.clutch?.45:.383;
      earth.world.rotation.y=.249*time+s.moon;
      target.rotation.y=-dates[Math.min(2,s.done)];
      target.visible=!menu;
      const {onDate,transit}=alignment(s);
      lunarGoal.visible=onDate;
      line.color.copy(color(onDate?0x62ffdc:0xffc541));
      dot.material.color.copy(line.color);
      k.flame.position.set(0,1.323,0);
      k.flame.intensity=1.749+.251*Math.sin(time*2.371);
      flare.material.opacity=.814+s.lock*.28;
      if(onDate&&transit)k.scatter(s.impact,0,1.32,0);
      else if(s.strain>.1)k.scatter(s.strain,.763,.476,0,.56);
    };
  }
  function flat(c,s){
    const p=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,tau);c.fill();};
    p(0,0,2.147,"#172435");p(0,0,.396,"#ffb231");
    c.rotate(dates[Math.min(2,s.done)]);c.fillStyle="#ffbf43";c.fillRect(1.71,-.192,.428,.384);
    c.rotate(-alignment(s).date);p(1.217,0,.34,"#338cce");c.translate(1.217,0);
    c.rotate(s.moon);p(.61,0,.154,"#edefef");
  }
  return {init,step,event,hud,build,flat,alignment,limit:53,width:3.83,angle:.961,aim:.276,swing:-.177,
    summary:s=>"일식 3회 · 정렬 정확도 "+Math.round(s.accurate/3)+"%"};

})();
if(typeof module!=="undefined")module.exports=game;
