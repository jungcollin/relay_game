"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const bands=[[.42,.58],[.666,.812],[.254,.39],[.712,.84],[.446,.559]];
  const band=s=>bands[Math.min(4,s.done)];
  const labels=["주입 +","증압 ++","배기 −","방출 −−"];
  const rate=[.076,.167,-.078,-.191];
  function init(){return {pressure:.242,flow:.033,lock:0,open:rate.map(()=>false),spin:rate.map(()=>0)};}
  function event(s,i,type){
    if(type!=="down")return;
    const n=i.choice>=0?i.choice:i.hit??(!i.key?clamp(Math.floor(i.x*4),0,3):-1);
    if(n<0)return;
    s.open[n]=!s.open[n];tell(s,labels[n].split(" ")[0]+(s.open[n]?" 열림":" 닫힘"),"switch",.49);
  }
  function step(s,i,dt){
    const draft=.021+.011*Math.cos(s.elapsed*1.27)+s.done*.002;
    let flow=draft;
    for(let n=0;n<4;n++){
      if(s.open[n])flow+=rate[n];
      s.spin[n]=approach(s.spin[n],s.open[n]?1:0,7.2);
    }
    s.flow=approach(s.flow,flow,4.44);
    s.pressure+=s.flow*dt;
    if(s.pressure>=1||s.pressure<.052){fail(s,s.pressure>=1?"보일러가 과열됐어요":"불이 꺼졌어요");return;}
    s.lock=clamp(s.lock+dt*(inside(s.pressure,band(s))?1/(3.42+s.done*.16):-.27));
    if(s.lock===1){
      s.done++;s.score+=485+Math.round(187*(1-Math.abs(s.flow)));
      tell(s,"압력 안정 · "+s.done+"단계","ok",1.12);
      if(s.done===5)win(s);
      else s.lock=0;
    }
  }
  function hud(s){
    const b=band(s);
    const plus=s.open[0]||s.open[1],minus=s.open[2]||s.open[3];
    const cue=s.pressure<b[0]?(minus?"−를 다시 눌러 닫으세요":plus?"초록 칸 직전에 ＋를 닫으세요":"＋를 눌러 압력을 올리세요"):
      s.pressure>b[1]?(plus?"＋를 다시 눌러 닫으세요":minus?"초록 칸 직전에 −를 닫으세요":"−를 눌러 압력을 내리세요"):
      plus||minus?"열린 밸브를 다시 눌러 닫으세요":"초록 칸에서 기다리세요";
    return {label:"압력 고정",count:s.done+" / 5",metric:"압력 "+Math.round(s.pressure*100),
      gauge:[s.pressure,...b],reading:Math.round(b[0]*100)+"–"+Math.round(b[1]*100)+"  ·  "+Math.floor(s.lock*100)+"%",
      cue,
      hot:s.pressure>.869||s.pressure<.171,active:s.open};
  }
  function build(k){
    const {main,group,m,mat,metal,cylinder,box,oval,ring,path,target}=k;
    box(main,m.iron,0,.113,0,3.919,.226,1.722,.061);
    k.contact(main,0,0,0,5.2,2.867);
    const chassis=group(main,0,.19,-.19);
    cylinder(chassis,m.enamel,0,1.078,0,.967,2.052);
    oval(chassis,m.enamel,0,2.061,0,.968,.424,.968);
    for(let j=0;j<4;j++)ring(chassis,m.bronze,0,.163+j*.595,0,.968,.066);
    k.bolts(chassis,.976,1.986,18);
    const fire=mat(0xff531c);
    box(chassis,m.iron,0,.573,.937,1.061,.591,.19,.068);
    for(let j=-3;j<=3;j++)box(chassis,fire,.124*j,.557,1.043,.056,.359,.042,.019);
    const gauge=group(main,0,1.957,.798);
    for(const [r,z,mx] of [[.732,0,m.iron],[.682,.04,m.brass],[.633,.068,m.cream]]){
      cylinder(gauge,mx,0,0,z,r,.171, r,60).rotation.x=Math.PI/2;
    }
    const dial=v=>2.226-v*4.452;
    for(let j=0;j<=40;j++){
      const tick=group(gauge);
      tick.rotation.z=dial(j/40);
      box(tick,j>36||j<3?m.ruby:m.iron,0,.525,.161,j%4?.011:.022,j%4?.058:.106,.014);
    }
    const targetInk=mat(0x148669,.08,.43);
    const green=bands.map(([a,b])=>{
      const arc=ring(gauge,targetInk,0,0,.18,.428,.034,(b-a)*4.452);arc.rotation.set(0,0,dial(b)+Math.PI/2);
      return arc;
    });
    const needle=group(gauge,0,0,.205);
    box(needle,m.ruby,0,.186,0,.033,.701,.039,.011);
    cylinder(needle,m.brass,0,0,.028,.069,.092).rotation.x=Math.PI/2;
    const pipe=metal(0xa15830,.292),blue=mat(0x176eaa,.16,.28),red=mat(0xbe260f,.198,.254);
    const wheels=rate.map((v,n)=>{
      const sign=n<2?-1:1,outer=n===0||n===3;
      const x=sign*(outer?1.591:.776),y=outer?1.208:.702;
      path(main,pipe,[[sign*.813,1.65+n*.13,-.155],[x*1.065,1.655+n*.133,-.192],[x,y,.116],[x,y,.897]],.117);
      cylinder(main,m.brass,x,y,.73,.166,.092).rotation.x=Math.PI/2;
      const g=target(group(main,x,y,1.046),n);
      const paint=n<2?red:blue;
      ring(g,paint,0,0,0,.336,.061).rotation.x=0;
      for(let j=0;j<3;j++)box(g,paint,0,0,0,.063,.659,.066,.02).rotation.z=Math.PI*j/3;
      cylinder(g,m.brass,0,0,.056,.103,.113,.103,6).rotation.x=Math.PI/2;
      box(g,m.cream,0,.333,.04,.073,.071,.042,.013);
      const touch=cylinder(g,m.coal,0,0,-.018,.402,.122);
      touch.visible=false;touch.rotation.x=Math.PI/2;
      return g;
    });
    const dots=bands.map((b,n)=>oval(gauge,m.iron,(n-2)*.136,-.291,.164,.042,.042,.026));
    const light=mat(0x6fffe4,.19,.31,{emissive:0x22a579});
    return (s,t)=>{
      green.forEach((o,j)=>o.visible=j===Math.min(s.done,4));
      needle.rotation.z=dial(s.mode==="menu"?.51+(k.reduced?0:.086*Math.sin(t*1.69)):s.pressure);
      k.heat(fire,.37+.54*s.pressure);
      dots.forEach((o,j)=>o.material=s.done>j?light:m.iron);
      wheels.forEach((o,j)=>{
        o.position.z=1.048+.116*s.spin[j];
        o.rotation.z=(j<2?-1:1)*s.spin[j]*2.28;
      });
    };
  }
  function flat(ctx,s){
    for(let j=0;j<4;j++){
      ctx.strokeStyle=s.open[j]?"#ffdf44":j<2?"#e04129":"#5aaaf9";ctx.lineWidth=.1;
      ctx.beginPath();ctx.arc(-1.395+.93*j,0,.34,0,Math.PI*2);ctx.stroke();
    }
  }
  return {init,event,step,hud,build,flat,choices:labels,limit:67,width:4.93,aim:1.32,angle:.166,
    summary:s=>"밸브 제어 완료 · 최종 압력 "+Math.round(s.pressure*100)};
})();
if(typeof module!=="undefined")module.exports=game;
