"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const bars=[3.72,4.38,5.08];
  const height=s=>bars[Math.min(2,s.done)];
  const zone=s=>[-6.743+s.done*.319,-2.927-s.done*.181];
  const band=s=>[.485+s.done*.164-.127*s.quality,.879];
  const barX=1.184;
  const smooth=u=>clamp(u)**2*(3-2*clamp(u));
  function next(){
    return {phaseName:"run",x:-31.35,y:.911,speed:1.707,pull:0,quality:0,swing:0,angle:0,
      from:0,peak:0,vy:0,vx:0,fall:0,knocked:false,plant:false,offset:0};
  }
  function init(){return {...next(),best:0};}
  function event(s,i,type){
    if(s.phaseName==="run"&&type==="up"){
      const [a,b]=zone(s);
      if(s.x<a)return tell(s,"박스까지 더 달리세요","switch",.593);
      if(s.x>b)return fail(s,"장대가 박스를 벗어났어요");
      if(s.speed<6.94)return fail(s,"도움닫기 속도가 부족해요");
      s.quality=clamp((s.speed-5.2)/3.61)*clamp(1-.228*Math.abs(s.x-(a+b)*.5));
      s.from=s.x;
      s.phaseName="plant";s.feedback="hit";s.plant=true;
    }else if(s.phaseName==="plant"){
      if(type==="down")s.offset=s.pull;
      if(type==="move"&&i.drag)s.pull=clamp(s.offset+(i.startY-i.y)*2.912);
    }
  }
  function step(s,i,dt){
    if(s.phaseName==="run"){
      s.speed=approach(s.speed,i.held?9.53:1.707,i.held?.933:1.214);
      s.x+=s.speed*dt;
      if(s.x>zone(s)[1])fail(s,"장대가 박스를 벗어났어요");
    }else if(s.phaseName==="plant"){
      s.pull=clamp(s.pull-dt*i.ay*.812);
      s.swing=clamp(s.swing+dt/2.456);
      const u=s.swing,energy=s.quality*.129+.871*clamp(s.pull/.796)-4.35*Math.max(0,s.pull-.882);
      s.peak=2.68+2.983*energy;
      s.angle=(.44+2.529*clamp(s.pull/.79))*smooth((u-.118)/.836);
      s.x=lerp(s.from,-.318,1-(1-u)**1.596);
      s.y=lerp(.911,s.peak,u**1.427);
      if(u>=1){
        s.phaseName="air";s.plant=false;
        s.vx=3.717+.582*s.quality;s.vy=2.481+energy*.639;
        s.feedback="slide";
      }
    }else if(s.phaseName==="air"){
      const step=dt*.515;
      s.x+=s.vx*step;
      s.y+=s.vy*step-4.905*step*step;
      s.vy-=9.81*step;s.fall+=step;
      const f=smooth(s.fall/.674);
      s.angle=lerp(.44+2.529*clamp(s.pull/.79),Math.PI/2,f);
      // Test the full length of the athlete, from the ankles to the shoulders.
      for(let j=-5;j<=5;j++){
        const x=s.x-j*.153*Math.sin(s.angle);
        const y=s.y+j*.153*Math.cos(s.angle)-.192;
        if(Math.abs(x-barX)<.116&&y<height(s)){
          s.knocked=true;
          return fail(s,"바가 떨어졌어요");
        }
      }
      if(s.y<1.082&&s.vy<0){
        s.y=1.082;s.phaseName="land";s.fall=0;
        s.best=height(s);
        s.score+=Math.round(1871*s.best/5+383*s.quality+331*s.pull);
        s.done++;tell(s,s.best.toFixed(2)+" m 통과","ok",1.337);
      }
    }else if((s.fall+=dt)>1.437){
      if(s.done===3)win(s);
      else Object.assign(s,next());
    }
  }
  function hud(s){
    const base={label:"통과한 바",count:s.done+" / 3"};
    if(s.phaseName==="run"){
      const [a,b]=zone(s);
      return {...base,cue:s.x<a?"누르고 도움닫기":"지금 손을 떼서 꽂으세요",hot:s.x>=a,
        metric:"높이 "+height(s).toFixed(2)+" m",reading:s.speed.toFixed(1)+" m/s",gauge:[(s.x+31.35)/29.1,(31.35+a)/29.1,(31.35+b)/29.1]};
    }
    if(s.plant)return {...base,cue:s.pull<band(s)[0]?"위로 끌어 회전":s.pull>.913?"아래로 조금 내리세요":"그대로 유지",
      metric:"회전 "+Math.round(s.pull*100)+"%",reading:((1-s.swing)*2.456).toFixed(1)+"초",gauge:[s.pull,...band(s)]};
    return {...base,cue:s.phaseName==="air"?"바 통과 중":"매트 착지",metric:"높이",reading:s.y.toFixed(2)+" m",
      gauge:[s.y/6.2,height(s)/6.2,1]};
  }
  function build(k){
    const {m,mat,group,v,cylinder,box,rod,color,T}=k;
    const track=stadium(k),athlete=competitor(k,{kit:0x109a6d,trim:0xffda22,shorts:0x0a2534,number:53,
      skin:0x8e4932,build:.981});
    const matBlue=mat(0x1046aa,.052,.64),foam=mat(0x277ccb,.018,.84);
    const black=mat(0x172438),citrus=mat(0xf9fa25),pink=mat(0xd52349);
    const board=group();
    for(let j=0;j<4;j++)for(let n=-1;n<2;n++){
      box(board,matBlue,1.483+1.773*j,.351,n*1.971,1.761,.692,1.967,.063);
    }
    box(board,foam,4.143,.79,0,7.094,.197,5.941,.068);
    for(const d of [-1,1]){
      box(board,matBlue,.14,.339,d*2.096,1.47,.649,1.698,.093);
      box(board,foam,.124,.716,d*2.096,1.481,.136,1.704,.036);
      box(board,m.steel,barX,.09,d*2.427,1.387,.162,.536,.044);
      cylinder(board,m.steel,barX,3.149,d*2.427,.047,6.204);
      for(let j=0;j<21;j++)box(board,j%5?black:pink,barX,5.624-j*.114,d*2.422,.103,.032,.117);
    }
    box(board,black,-.326,.021,0,.872,.028,.527);
    for(const d of [-1,1])box(board,m.steel,-.321,.04,d*.259,.865,.037,.051);
    const cross=group(board,barX);
    for(let j=-8;j<=8;j++)rod(cross,j%3?citrus:pink,[0,0,(j-.5)*.285],[0,0,(j+.5)*.285],.041);
    const tags=bars.map((height,j)=>banners(k,board,height.toFixed(2)+" m",4.52,.452,2.974,1.389,.426));
    const pole=Array.from({length:28},(_,j)=>cylinder(k.main,j===0||j>25?black:j%8<4?citrus:pink,0,0,0,.032,1,.032,12));
    const up=v(0,1,0);
    const shadow=k.contact(k.main,0,.002,0,1.6,.548);
    return(s,t,i,ending)=>{
      const menu=s.mode==="menu",run=s.phaseName==="run"&&!menu,planted=s.plant||menu;
      const leg=s.phaseName==="land",bar=leg?s.best:height(s);
      cross.position.y=bar-(s.knocked?Math.min(1,ending*2)**2*2.467:0);
      cross.rotation.x=s.knocked?-.568*clamp(ending*2):0;
      tags.forEach((o,j)=>o.visible=bars[j]===bar);
      track.update(t);track.stop(-4.431,run);
      const u=menu?.51:s.swing;
      const a=menu?1.319:s.angle;
      const x=menu?-1.486:s.x,y=menu?2.34:s.y;
      const f=planted?smooth(u):0;
      const p=sprintPose(x,s.speed);
      const h=run?p.h:0;
      athlete.root.position.set(x,run?0:y,0);
      athlete.pivot.rotation.z=a;
      const swing=smooth((u-.531)/.451);
      if(!run){
        p.h=0;p.lean=leg?.145:.131;
        p.twist=-.136;
        const tuck=planted?Math.sin(u*Math.PI):0;
        p.legsAt=[[-.119+.49*tuck,-.829+.309*tuck,-.108,.116],
          [.071+.546*tuck,-.784+.514*tuck,.129,.145]];
        if(!planted){
          const r=leg?1:clamp(s.fall*1.952);
          p.armsAt=[-1,1].map(d=>[-.043,.961-.961*r,d*(.214+.248*r)]);
          p.legsAt=[-1,1].map(d=>[.038,-.801,d*.177,.264]);
        }
      }
      if(planted||run){
        p.armsAt=[[.431,.511,-.034],[-.108+.157*f,run?.432:.867+.151*swing,.243]];
        p.elbows=[[-1,-.42,-.628],[-1,-.2,.546]];
      }
      athlete.pose(p);
      const hand=athlete.grip(1);
      const rotation=clamp((-x-4.052)/12);
      const start=run?hand.clone().add(v(4.242,2.884*rotation-1.133,0)):v(0,.063,.021);
      const drop=leg?1:smooth(s.fall/.914);
      const tip=planted||run?hand:v(-.328-4.218*Math.sin(drop*Math.PI*.5),.151+4.192*Math.cos(drop*Math.PI*.5),.114);
      const mid=start.clone().lerp(tip,.51);
      if(planted){
        mid.x-=Math.sin(u*Math.PI)*1.467;
        mid.y-=Math.sin(u*Math.PI)*.291;
      }
      const curve=new T.QuadraticBezierCurve3(start,mid,tip);
      if(planted||run){
        const left=curve.getPoint(.892).sub(v(x,run?h:y,0));
        left.applyAxisAngle(v(0,0,1),-a);
        p.armsAt[0]=left.toArray();
        athlete.pose(p);
      }
      pole.forEach((seg,j)=>{
        const from=curve.getPoint(j/pole.length),end=curve.getPoint((j+1)/pole.length);
        seg.position.copy(from).lerp(end,.5);seg.scale.y=from.distanceTo(end)+.006;
        seg.quaternion.setFromUnitVectors(up,end.sub(from).normalize());
      });
      shadow.position.set(x,leg?.898:.012,.006);shadow.material.opacity=leg?.547:.598/(1+Math.max(0,y-.91));
      if(menu){
        const d=Math.max(4.921,4.122/k.camera.aspect);
        track.look(v(x+.395*d,2.35,d*.915),v(x+.194,2.39,0),0,46);
      }else{
        const widen=run?smooth((x+11.6)/8.4):leg?.77:1;
        const d=Math.max(4.677+widen*4.663,(6.48+.298*widen)/k.camera.aspect);
        const centre=run?x+1.717:lerp(x+.562,1.214,smooth(u));
        const leader=run?centre:lerp(centre,x,leg?1:smooth(s.fall));
        const high=smooth((y-3.1)/2.62);
        track.look(v(leader+1.407+high*1.484,1.622+2.453*widen+.478*high,d),
          v(leader,1.309+2.019*widen+.685*high,0),0,46);
      }
      if(leg)k.burst(s,v(x,.928,0),.566);
    };
  }
  function flat(c,s){
    const bar=height(s);
    c.fillStyle="#a24535";c.fillRect(-15,5,30,4);
    c.fillStyle="#184f9b";c.fillRect(2,3.36,12,2);
    c.fillStyle="#ffe554";c.fillRect(3,5-bar*1.55,.128,bar*1.55);
    c.translate(Math.max(-10,s.x*1.6),5-s.y*1.55);c.rotate(-s.angle);
    c.fillStyle="#14855a";c.fillRect(-.38,-1.3,.76,2.6);
  }
  return {init,event,step,hud,build,flat,zone,band,limit:48,shadows:12,
    summary:s=>"3개 높이 통과 · 최고 "+s.best.toFixed(2)+" m"};
})();
if(typeof module!=="undefined")module.exports=game;
