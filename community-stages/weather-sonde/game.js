"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const layer=y=>y<6?"대류권":y<9?"구름층":y<16?"빙결층":y<19?"권계면":y<22?"관측 고도":"성층권";
  function init(){
    return {x:0,z:0,y:.421,bags:9,helium:1,ice:0,stall:0,vent:false,vy:0,sent:0,
      drop:0,sway:0,roll:0,burst:0,pressure:0};
  }
  function event(s,i,type){
    if(type!=="up")return;
    s.vent=false;
    if(i.hold>=.232||s.cooldown)return;
    if(!s.bags){tell(s,"모래주머니를 다 썼어요","miss");return;}
    s.bags--;s.drop=1;s.cooldown=.343;
    tell(s,"투하  ·  "+s.bags+"개 남음","hit",.588);
  }
  function step(s,i,dt){
    const a=s.y,old=layer(a);
    s.vent=i.held&&i.hold>=.232;
    s.drop=Math.max(0,s.drop-dt*.81);
    if(s.vent)s.helium=clamp(s.helium-dt*.187);
    s.ice=clamp(s.ice+dt*(a<6?-.091:a<9?.019:a<16?.068:a<19?-.041:-.099));
    const lift=.087+(9-s.bags)*.159-(1-s.helium)*2.462-a*.019-.279*s.ice;
    s.pressure=clamp((s.helium-.56)*1.418+s.vy*.468+Math.max(0,a-14)*.0172);
    s.vy=approach(s.vy,lift+.067*Math.sin(s.elapsed*1.188),1.586);
    s.y=Math.max(0,s.y+s.vy*dt);
    s.x=Math.sin(s.elapsed*.436)*1.03;
    s.sway=approach(s.sway,.374*Math.sin(s.elapsed*1.073)+s.drop*.326,3.11);
    s.roll=approach(s.roll,-.189*s.sway,1.222);
    s.burst=clamp(s.burst+dt*(s.pressure>=.995?.41:-.78));
    s.stall=clamp(s.stall+dt*(s.vy<.048&&a<19?.276:-.6));
    if(s.burst>=1||s.y>23.3)return fail(s,"기압 차로 기구가 터졌어요");
    if(s.ice>=1)return fail(s,"얼음 무게를 견디지 못했어요");
    if(s.stall>=1||s.helium<.128)return fail(s,"부력을 잃고 추락했어요");
    const now=layer(s.y);
    if(old!==now&&s.vy>0)tell(s,now+" 진입","ok",1.181);
    const recording=s.y>=19&&s.y<=22&&Math.abs(s.vy)<.242;
    s.sent=clamp(s.sent+(recording?dt*.237:-dt*.076));
    s.score=Math.floor(s.sent*1300);
    if(s.sent===1){
      s.score+=s.bags*67+Math.round(300*s.helium);
      s.done=1;win(s);
    }
  }
  function hud(s){
    const low=s.y<19;
    const cue=s.burst?"과압  ·  길게 눌러 배기":s.vent?"가스 배출 중":
      s.stall||s.vy<.29&&low?"탭해서 모래 투하":!low&&Math.abs(s.vy)<.242&&s.y<=22?"전송 "+Math.floor(s.sent*100)+"%":
      s.y>19&&s.vy>.24?"길게 눌러 감속":s.vy<-.25?"모래를 버려 상승":layer(s.y)+"  ·  빙결 "+Math.round(100*s.ice)+"%";
    return {label:"19 ~ 22 km",count:s.y.toFixed(1)+" km",metric:"모래 "+s.bags+"  ·  가스 "+Math.ceil(s.helium*100)+"%",
      reading:(s.vy>0?"+":"")+s.vy.toFixed(2)+" km/s",gauge:[s.y/23.3,19/23.3,22/23.3],cue,
      hot:!!s.burst||s.ice>.67||!!s.stall};
  }
  function build(k){
    const {T,main,mesh,m,point,group,oval,ring,mat,range,box,rod}=k;
    const craft=group(main),balloon=balloonSkin(k,craft,20,[0xff682d,0xff852e,0xffd68a,0xfff1d2,0xfffcde]);
    const tether=group(craft,0,-.67);
    const instrument=group(tether,0,-2.2);
    const rope=mat(0x503632),ice=mat(0xe1f9ff,.391,.183,{transparent:true,opacity:.796,emissive:0x5493ab});
    const blue=mat(0x153055,.436,.271),signal=new T.MeshBasicMaterial({color:0x55ffcb});
    box(instrument,m.cream,0,0,0,1.18,.93,.932,.143);
    box(instrument,m.ruby,0,.247,0,1.208,.212,.967,.064);
    box(instrument,blue,0,-.15,.446,.794,.381,.056,.024);
    box(instrument,signal,0,-.15,.483,.464,.11,.029);
    rod(instrument,m.iron,[0,-.418,0],[.53,-1.068,.351],.023);
    oval(instrument,m.brass,.542,-1.091,.363,.069);
    for(const d of [-1,1]){
      const panel=group(instrument,d*.973,0,0);panel.rotation.z=d*.39;
      box(panel,m.iron,0,0,0,1.19,.061,1.07);
      for(let j=-1;j<=1;j++)for(let n=-1;n<=1;n++)
        box(panel,blue,j*.379,.035,n*.336,.349,.036,.323);
      for(const w of [-1,1]){
        rod(tether,rope,[d*.791,-.048,w*.768],[d*.513,-1.906,w*.411],.019);
      }
    }
    const bags=Array.from({length:9},(_,j)=>{
      const a=j*Math.PI*2/9;
      const anchor=group(instrument,.658*Math.sin(a),-.571,.486*Math.cos(a));
      oval(anchor,k.m.leather,0,-.082,0,.192,.244,.171);
      rod(anchor,m.iron,[0,.22,0],[0,.027,0],.033);
      ring(anchor,m.brass,0,.072,0,.149,.029);
      return anchor;
    });
    const crystals=Array.from({length:98},(_,n)=>{
      const a=n*2.399,b=range(.85,2.77),r=Math.sin(b);
      const dust=mesh(balloon,ice,new T.OctahedronGeometry(range(.061,.143)),Math.cos(a)*r,Math.cos(b),Math.sin(a)*r);
      dust.scale.set(.647,1.71,.641);dust.rotation.z=range(-.4,.4);return dust;
    });
    const rings=Array.from({length:4},(_,j)=>ring(instrument,signal,0,0,0,1,.011,Math.PI*1.618));
    const vapour=new T.MeshBasicMaterial({color:0xfffafa,transparent:true,opacity:.656,depthWrite:false});
    const air=Array.from({length:16},()=>oval(craft,vapour,0,0,0,.19));
    const lower=skybanks(k,71,-7);
    const clouds=[];
    for(let n=0;n<112;n++){
      const height=n%2?range(19,31):range(41,77);
      const x=range(-44,44),w=range(11,41);
      clouds.push([x,height,range(3,67),w,w*.538,1,height<33?0xffffff:0xa8b5dc]);
    }
    const high=cloudBank(k,clouds);
    const limit=group(main);
    for(const d of [-1,1])for(const y of [19,22]){
      box(limit,signal,d*6,y*4.231,-3,5,.109,.1);
      box(limit,signal,d*3.57,y*4.231,-3,.157,1.26,.1);
    }
    const position=new T.Vector3();
    const flakes=Array.from({length:77},()=>({x:range(-9,9),y:range(0,19),z:range(-6,5),o:mesh(main,ice,new T.OctahedronGeometry(range(.018,.097)))}));
    return (s,time)=>{
      const menu=s.mode==="menu",t=k.reduced?0:time;
      const y=menu?6+.277*Math.sin(t):s.y*4.231;
      craft.position.set(s.x,y,0);craft.rotation.z=s.roll;
      const r=1.836+.466*s.pressure;
      balloon.scale.set(r,r*1.116,r);balloon.position.y=1.038;
      balloon.rotation.y=.214*t;
      tether.rotation.z=menu?.09*Math.sin(t*.864):s.sway*.34;
      instrument.rotation.y=.374*Math.cos(t*.68);
      high.position.x=-1.376*Math.sin(t*.107)*8;
      lower.position.x=Math.sin(t*.13)*4;
      bags.forEach((o,n)=>{
        const falling=n===s.bags&&s.drop>0;
        o.visible=falling||n<s.bags;
        o.position.y=-.571-(falling?(1-s.drop)**2*16:0);
      });
      crystals.forEach((o,n)=>o.visible=n<98*s.ice);
      flakes.forEach(({o,x,y:h,z})=>{
        o.visible=s.y>7&&s.y<16.71;
        if(o.visible)o.position.set(x,y+9.5-(h+t*5)%19,z);
      });
      rings.forEach((o,n)=>{
        o.visible=s.sent>0;
        o.position.y=-(n+t*.67)%3;
        o.scale.setScalar(.84+Math.abs(o.position.y)*1.513);
        o.rotation.z=.53*t;
      });
      air.forEach((o,n)=>{
        o.visible=s.vent;
        if(o.visible){
          const u=(t*1.874+n/16)%1;o.scale.setScalar(.089+u*.211);
          o.position.set(.247*Math.sin(n*5)+u*.83,1.04+r+u*3,.181*Math.cos(n));
        }
      });
      const dist=k.portrait?16.3:13.83;
      k.look(point(s.x+2.57,y+2.38-y*.018,-dist),position.set(s.x,y-.22,0),0,k.portrait?51:48);
      k.sun.color.copy(k.color(s.y>9&&s.y<16?0x9dd2ff:0xffe0c3));
      k.skyLight.intensity=.84-.294*clamp((s.y-7)*.287);
      k.burst(s,craft.position,.86);
    };
  }
  function flat(ctx,s){
    ctx.fillStyle="#fa732e";ctx.beginPath();ctx.arc(s.x,0,2.8,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle="#081935";ctx.lineWidth=.09;
    for(const d of [-1,1]){ctx.beginPath();ctx.moveTo(s.x+d*1.5,2);ctx.lineTo(s.x+d*.61,4.6);ctx.stroke();}
    ctx.fillStyle="#263543";ctx.fillRect(s.x-.81,4.4,1.62,1.08);
  }
  return {init,step,event,hud,build,flat,limit:59,horizon:.65,mist:[0xeabeab,26,112],
    summary:s=>s.y.toFixed(1)+" km 관측 완료 · 모래 "+s.bags+"개 보존"};
})();
if(typeof module!=="undefined")module.exports=game;
