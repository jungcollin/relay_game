"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const target=[32,40,46],wind=[1.7,-1.4,-3.8],angle=[34,37,39];
  const round=s=>Math.min(2,s.done);
  const zone=s=>[-4.77+s.done*.516,-.641];
  const validAngle=s=>[angle[round(s)]-10+s.done,angle[round(s)]+10-s.done];
  function attempt(){
    return {phaseName:"run",x:-28,speed:1.731,angle:11,quality:0,timer:0,distance:0,
      jx:0,jy:0,pitch:.198,vx:0,vy:0,marker:false};
  }
  const init=()=>({...attempt(),best:0,total:0});
  function event(s,i,type){
    if(type==="move"&&s.phaseName==="block"&&!i.key){
      s.angle=clamp(11+(i.startY-i.y)*137,7,65);
    }
    if(type!=="up")return;
    if(s.phaseName==="run"){
      if(inside(s.x,zone(s))){
        const middle=(zone(s)[0]+zone(s)[1])/2;
        s.quality=1-.164*Math.abs(s.x-middle);
        s.phaseName="block";
        s.timer=3.748;
        tell(s,"발 고정 · "+s.speed.toFixed(1)+" m/s","switch",.65);
      }else if(s.x>-.641)fail(s,"파울선을 넘었어요");
      else tell(s,"아직 멀어요 · 계속 가속","slide",.685);
    }else if(s.phaseName==="block"){
      if(s.angle<17)return fail(s,"창이 너무 낮게 날았어요");
      s.phaseName="release";s.timer=.258;
      s.pitch=s.angle*Math.PI/180;
      const power=(12.671+s.speed*1.529)*(.644+.356*s.quality);
      s.vx=Math.cos(s.pitch)*power;s.vy=Math.sin(s.pitch)*power;
      s.feedback="hit";
    }
  }
  function step(s,i,dt){
    if(s.phaseName==="run"){
      s.speed=approach(s.speed,i.held||i.ax>0?8.883:1.731,i.held?.942:1.127);
      s.x+=s.speed*dt;
      if(s.x>-.563)fail(s,"파울선을 넘었어요");
    }else if(s.phaseName==="block"){
      s.angle=clamp(s.angle-i.ay*41*dt,7,65);
      s.timer-=dt;
      if(s.timer<=0)fail(s,"던질 타이밍을 놓쳤어요");
    }else if(s.phaseName==="release"){
      s.timer-=dt;
      if(s.timer<=0){s.phaseName="flight";s.jx=s.x+.787;s.jy=1.786;s.timer=0;}
    }else if(s.phaseName==="flight"){
      const w=wind[round(s)];
      s.timer+=dt;
      s.vx+=(w-s.vx)*.071*dt;s.vy-=9.81*dt;
      s.pitch=approach(s.pitch,Math.atan2(s.vy,s.vx)-.041,6.47);
      s.jx+=s.vx*dt;s.jy+=s.vy*dt;
      const tip=s.jy+1.41*Math.sin(s.pitch);
      if(tip<=-.023){
        s.jy-=tip;
        s.distance=s.jx+1.41*Math.cos(s.pitch);
        s.phaseName="result";s.timer=1.625;
        const ok=inside(s.angle,validAngle(s))&&s.distance>=target[round(s)];
        s.marker=ok;
        if(ok){
          s.done++;s.total+=s.distance;s.best=Math.max(s.distance,s.best);
          s.score+=Math.round(s.distance*33+s.quality*297);
          tell(s,"유효　"+s.distance.toFixed(2)+" m","ok",1.52);
        }else{
          s.miss++;
          tell(s,inside(s.angle,validAngle(s))?"거리 부족":"각도를 벗어났어요","miss",1.5);
        }
      }
    }else{
      s.timer-=dt;
      if(s.timer<=0){
        if(s.done>=3)win(s);
        else Object.assign(s,attempt());
      }
    }
  }
  function hud(s){
    const [lo,hi]=zone(s),[a,b]=validAngle(s),w=wind[round(s)];
    const base={label:"유효 투척",count:s.done+" / 3"};
    if(s.phaseName==="run"){
      return {...base,cue:inside(s.x,[lo,hi])?"지금 손을 떼세요":s.x<-7?"누르고 달리세요":"초록 칸에 닿으면 놓으세요",
        metric:"파울선까지 "+(-s.x).toFixed(1)+" m",reading:s.speed.toFixed(1)+" m/s",hot:s.x>=lo,
        gauge:[1+s.x/28,1+lo/28,1+hi/28]};
    }
    if(s.phaseName==="block")return {...base,cue:"위를 향해 끌고 놓으세요　"+s.timer.toFixed(1)+"초",
      metric:(w>0?"뒷바람 ":"맞바람 ")+Math.abs(w)+" m/s",reading:"투척각 "+Math.round(s.angle)+"°",
      gauge:[s.angle/65,a/65,b/65]};
    const threshold=target[Math.max(0,round(s)-(s.marker&&s.done<3?1:0))];
    return {...base,cue:"목표 "+threshold+" m",metric:"투척 거리",reading:Math.max(0,s.distance||s.jx).toFixed(1)+" m",
      gauge:[s.jx/67,threshold/67,1]};
  }
  function build(k){
    const {T,m,mat,cylinder,group,v,color}=k;
    const track=stadium(k),athlete=competitor(k,{kit:0xc71430,trim:0xffd236,number:18,skin:0x9c5736,build:1.051});
    const shaft=group();
    const yellow=mat(0xf7ea29),black=mat(0x131f38),red=mat(0xf12d19);
    function rod(surface,x,length,w,r=w){
      cylinder(shaft,surface,x,0,0,r,length,w,16).rotation.z=-Math.PI/2;
    }
    rod(yellow,.019,2.553,.023);
    rod(m.steel,1.295,.268,.029,0);
    rod(red,-1.183,.361,.012,.025);
    rod(black,-.026,.29,.032);
    for(let n=0;n<18;n++)rod(m.cream,-.153+.015*n,.007,.0329);
    for(const d of [-1,1]){
      rod(red,d*.344,.39,.025);
      rod(black,d*.554,.053,.025);
    }
    const guide=group();
    for(let j=0;j<8;j++)k.oval(guide,new T.MeshBasicMaterial({color:color(0xf0ff51)}),1.47+j*.151,0,0,.028);
    const player=athlete.root;
    const streak=group();
    const tint=new T.MeshBasicMaterial({color:color(0xffef99),transparent:true,opacity:.721,depthWrite:false});
    for(let n=0;n<14;n++)k.oval(streak,tint,0,0,0,.036-n*.002);
    const shadow=k.contact(k.main,0,0,0,1.372,.671,.59);
    const pin=group();
    cylinder(pin,m.steel,0,.548,0,.018,1.116);
    const flag=banners(k,pin,"GOAL",.343,.943,0,.661,.283);
    return(s,t)=>{
      const menu=s.mode==="menu",time=k.reduced?0:t;
      const run=s.phaseName==="run",flight=s.phaseName==="flight",result=s.phaseName==="result";
      const x=menu?-5:s.x,w=wind[round(s)];
      const release=s.phaseName==="release"?1-s.timer/.258:flight||result?1:0;
      const arm=sprintPose(x,s.speed);
      const block=menu?.46:run?clamp((s.x+7)/5.4):1;
      if(menu||!run){
        arm.h=.849-.106*release;
        arm.lean=-.186+.843*release;
        arm.twist=.529-release*.856;
        arm.legsAt=[[-.492,.143-arm.h,-.139,-.331],[.434,.086-arm.h,.169]];
        arm.armsAt[0]=[.477-.536*release,.404-.506*release,-.214];
      }
      arm.tilt=menu?-.046:.094;
      arm.armsAt[1]=[.086-.589*block+1.29*release,.879-.221*block+.317*Math.sin(2.461*release),.268];
      arm.elbows=[[-.661,-.7,-.42],[-1,-.281,.512]];
      player.position.set(x,0,0);
      athlete.pose(arm);
      shadow.position.x=x;
      track.update(time);track.stop(zone(s)[1],!menu&&run);
      const pitch=menu?.226:run?.029+block*.164:s.phaseName==="block"?s.angle*Math.PI/180:s.pitch;
      const grip=athlete.grip(1);
      if(flight||result)grip.set(s.jx,s.jy,.246);
      shaft.position.copy(grip);shaft.rotation.z=pitch;
      guide.visible=s.phaseName==="block";guide.position.copy(grip);guide.rotation.z=pitch;
      pin.position.set(target[round(s)],-.018,-.683);flag.rotation.y=w*.142;
      streak.visible=flight&&!k.reduced;
      if(flight)streak.children.forEach((dot,n)=>{
        const d=(n+3)*.026;
        dot.position.set(s.jx-s.vx*d,s.jy-s.vy*d-4.905*d*d,.247);
        dot.visible=s.timer>d;
      });
      const dist=Math.max(3.847,(run?3.724:4.671)/k.camera.aspect);
      if(menu){
        const range=Math.max(3.449,3.643/k.camera.aspect);
        track.look(v(x+.593*range,1.15,.815*range),v(x,1.022,0),0,43);
      }else if(flight||result){
        const f=result?clamp((s.timer-.8)*1.3):clamp(s.timer*2.91);
        const d=dist+1.991*f;
        const h=Math.max(1.204,s.jy);
        const yaw=f*.295;
        const dst=v(s.jx+.54,h,.21);
        const from=v(s.jx-d*yaw,h+d*(.146+.061*f),d);
        track.look(from,dst,0,49);
        if(result)k.burst(s,v(s.distance,0,.21),.498);
      }else{
        const a=run?.277:0;
        track.look(v(x+dist*a,1.391+.021*dist,dist),v(x+(run?.133:.066)*dist,1.111,0),0,48);
      }
    };
  }
  function flat(c,s){
    const x=s.phaseName==="run"?s.x*.532+5:0;
    c.fillStyle="#ad3935";c.fillRect(-15,2.1,30,9);
    c.fillStyle="#fff";c.fillRect(5,1,.172,3);
    c.fillStyle="#172c51";c.fillRect(x-.624,-1.4,1.29,3.5);
    c.translate(x,s.jy?-s.jy*.35:-1);c.rotate(-s.angle*Math.PI/180);c.fillStyle="#f4ed34";c.fillRect(-2,-.085,5,.17);
  }
  return {init,event,step,hud,build,flat,limit:47,zone,validAngle,shadows:8,
    summary:s=>"최장 "+s.best.toFixed(2)+" m · 평균 "+(s.total/3).toFixed(2)+" m"};
})();
if(typeof module!=="undefined")module.exports=game;
