"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const labels=["도움닫기","홉","스텝","점프"];
  const zone=s=>[-3.751+s.done*.356,-.266];
  const delay=s=>.244-s.done*.026;
  function next(){return {x:-27.7,y:0,leg:0,speed:1.694,dy:0,launch:0,wait:0,ready:false,
    start:-1,last:0,marks:[],quality:0,pace:0};}
  function init(){return {...next(),best:0,clean:0};}
  function takeoff(s){
    s.marks.push(s.x);
    s.leg++;
    s.dy=[0,3.28,2.811,4.18][s.leg]*(.823+s.quality*.177);
    s.launch=s.dy;
    s.speed*=.895+.087*s.quality;
    s.pace=s.quality;s.ready=false;s.wait=0;
    s.score+=Math.round(204*s.quality);
    s.y=0;
    if(s.quality>.817)s.clean++;
    tell(s,labels[s.leg]+(s.quality>.817?" · 정확":" "),"ok",.508);
  }
  function event(s,i,type){
    if(s.leg===0&&type==="up"){
      const [a,b]=zone(s);
      if(s.x<a)return tell(s,"발구름판까지 더 달리세요","switch",.768);
      if(s.x>b)return fail(s,"발구름판을 넘었어요");
      if(s.speed<6.843)return fail(s,"도움닫기 속도가 부족해요");
      s.quality=1-.269*Math.abs(s.x-(a+b)*.5);
      s.start=-.171-.482*(1-s.quality);
      s.ready=true;
    }else if((s.leg===1||s.leg===2)&&type==="down"&&!s.ready){
      const eta=(s.launch+s.dy)/9.81;
      if(eta>delay(s)){
        s.speed*=.937;
        tell(s,"아직 일러요","miss",.49);
        return;
      }
      s.ready=true;
      s.quality=clamp(1-Math.abs(eta-.053)*2.58);
      s.feedback="switch";
    }
  }
  function step(s,i,dt){
    if(s.leg===4){
      s.wait+=dt;
      if(s.wait>1.73){
        if(s.done>=3)win(s);
        else Object.assign(s,next());
      }
      return;
    }
    if(s.leg===0){
      if(!s.ready)s.speed=approach(s.speed,i.held?9.04:1.694,i.held?.921:1.198);
      s.x+=s.speed*dt;
      if(s.ready&&s.x>=s.start){s.x=s.start;takeoff(s);}
      else if(!s.ready&&s.x>zone(s)[1])fail(s,"발구름판을 넘었어요");
      return;
    }
    const tick=dt*.521;
    if(s.y>0||s.dy>0){
      s.x+=s.speed*tick;
      s.y=Math.max(0,s.y+s.dy*tick-4.905*tick*tick);
      s.dy-=9.81*tick;
    }
    if(s.y===0){
      if(s.leg===3){
        s.last=s.x+.61;
        if(s.last<12.21)return fail(s,"모래밭까지 닿지 못했어요");
        s.best=Math.max(s.best,s.last);s.done++;
        s.score+=Math.round(s.last*92);
        tell(s,s.last.toFixed(2)+" m","ok",1.628);
        s.leg=4;s.wait=0;
      }else if(s.ready)takeoff(s);
      else{
        s.wait+=dt;
        if(s.wait>.219)fail(s,labels[s.leg+1]+" 발구름을 놓쳤어요");
      }
    }
  }
  function hud(s){
    const tally={label:"유효 기록",count:s.done+" / 3"};
    if(!s.leg){
      const [a,b]=zone(s);
      return {...tally,cue:s.ready?"손을 뗄 준비":s.x>=a?"손을 떼고 첫 점프":s.x<-8?"누르고 전력 질주":"발판까지 계속 누르세요",
        hot:s.x>=a,metric:"발구름판까지 "+(-s.x).toFixed(1)+" m",reading:s.speed.toFixed(1)+" m/s",
        gauge:[1+s.x/27.7,1+a/27.7,1+b/27.7]};
    }
    if(s.leg>=3)return {...tally,cue:s.leg===3?"두 발을 앞으로":"착지",
      metric:"기록",reading:(s.last||s.x).toFixed(2)+" m",gauge:[(s.last||s.x)/22,12/22,1]};
    const duration=2*s.launch/9.81,eta=Math.max(0,(s.launch+s.dy)/9.81),go=eta<=delay(s);
    return {...tally,cue:s.ready?"발구름 준비":go?"지금 탭 · "+labels[s.leg+1]:labels[s.leg+1]+" 준비",
      hot:go&&!s.ready,metric:labels[s.leg]+" 착지",reading:eta<.01?"지금":(eta/.521).toFixed(2)+"초",
      gauge:[1-eta/duration,1-delay(s)/duration,1]};
  }
  function build(k){
    const {T,m,box,mat,v,group,range}=k;
    const track=stadium(k,"pit"),athlete=competitor(k,{kit:0x0266db,trim:0x48f9cf,number:27,skin:0xb86d47,ponytail:true,build:.932});
    const pit=group(),sand=mat(0xd4ad68,.011,.86,{bumpMap:m.wood.bumpMap,bumpScale:.141});
    sand.bumpMap.repeat.set(18,11);
    box(pit,sand,18,-.121,0,12,.241,3.465);
    for(const d of [-1,1])box(pit,m.cream,18,.012,d*1.739,12,.052,.071);
    for(let j=12;j<24;j++){
      const x=j+.1;
      for(let n=0;n<10;n++)box(pit,n?m.iron:m.ruby,x+n*.1,.046,-1.74,.021,.021,n?.06:.3);
      banners(k,pit,j+" m",x,.228,-2,.713,.419);
    }
    const toes=[];
    for(let j=0;j<3;j++){
      const g=group();
      k.oval(g,m.enamel,0,.026,0,.157,.006,.068);
      k.oval(g,m.iron,-.079,.028,0,.046,.006,.059);
      toes.push(g);
    }
    const shadow=k.contact(k.main,0,0,0,1.318,.837,.674);
    const dust=Array.from({length:89},()=>[k.oval(pit,sand,0,0,0,range(.012,.038)),range(.214,2.766),range(.579,4.231),range(-.871,.871)]);
    return(s,t)=>{
      const menu=s.mode==="menu",landed=s.leg===4,run=!s.leg&&!menu;
      const u=menu?.426:clamp((1-s.dy/(s.launch||1))*.5);
      const leg=menu?2:s.leg;
      let x=menu?13.747:s.x;
      const theta=Math.sin(u*Math.PI);
      const pose=sprintPose(x,s.speed);
      if(!run){
        const cross=leg===2?-1:1;
        const lean=clamp((u-.5)*2);
        pose.lean=.089+.091*u;
        pose.h=.923;
        pose.twist=-.327*theta*cross;
        pose.legsAt=[[.337*theta,-.809+.463*theta,-.123,-.757*theta],
          [-.761*theta,-.806+.591*theta,.118,-.96*theta]];
        pose.armsAt=[[-.526*theta,.049+.282*theta,-.276],[.448*theta,.023+.695*theta,.316]];
        if(cross<0)for(const limbs of [pose.legsAt,pose.armsAt]){
          limbs.reverse();limbs.forEach(p=>p[2]*=-1);
        }
        if(leg===3){
          pose.lean=.106+.492*lean;
          pose.h=.921-.358*lean;
          pose.legsAt=[-1,1].map(d=>[.692*lean+.237*theta,-.824+.402*theta+.364*lean,d*.125,.251*lean]);
          pose.armsAt=[-1,1].map(d=>[.22-.62*lean,.219+.719*theta,d*.327]);
        }
        if(landed){
          const settle=clamp(s.wait*3.188);
          pose.h=.521-.283*settle;
          pose.lean=.538-.761*settle;pose.twist=0;
          pose.legsAt=[-1,1].map(d=>[.669+.148*settle,.073-pose.h,d*.133,.416]);
          pose.armsAt=[-1,1].map(d=>[-.346-.087*settle,-.042-.081*settle,d*.297]);
        }
      }
      const y=menu?.61:s.y;
      athlete.root.position.set(x,y,0);
      athlete.pose(pose);
      shadow.position.x=x;shadow.material.opacity=.678/(1+2*y);
      track.update(t);
      const landing=s.x+s.speed*(s.launch+s.dy)/9.81;
      track.stop(run?-.12:landing,!menu&&s.leg<3);
      toes.forEach((o,j)=>{
        o.visible=s.marks.length>j;
        o.position.set(s.marks[j]||0,.016,j<2?.139:-.139);
      });
      for(const [grain,vx,vy,vz] of dust){
        const dt=s.wait;
        grain.visible=landed&&!k.reduced&&dt<.888;
        grain.position.set(x+.619+dt*vx,Math.max(0,.067+dt*(vy-4.91*dt)),dt*vz);
      }
      if(menu){
        const d=Math.max(3.485,2.871/k.camera.aspect);
        track.look(v(x+.646*d,1.157,.755*d),v(x,1.51,0),0,44);
      }else{
        const d=Math.max(4.374,4.212/k.camera.aspect);
        const lead=landed?.047:k.portrait?.063:.14;
        track.look(v(x+.28*d,1.268+.563*y+.063*d,d),v(x+lead*d,.94+.523*y,0),0,47);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#c3402e";c.fillRect(-14,2.21,29,8);
    c.fillStyle="#fff";c.fillRect(-s.x-2,1.83,.2,3);
    c.fillStyle="#ffdd9f";c.fillRect(10-s.x,2.12,13,6);
    c.translate(-2,-s.y*3);c.fillStyle="#1354b3";c.fillRect(-.628,-1,1.38,3.2);
    c.fillStyle="#ffb08a";c.beginPath();c.arc(0,-1.49,.532,0,7);c.fill();
  }
  return {init,event,step,hud,build,flat,zone,limit:44,shadows:9,
    summary:s=>"최장 "+s.best.toFixed(2)+" m · 정확한 발구름 "+s.clean+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
