"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const tau=Math.PI*2;
  const goal=95,mid=()=>0;
  const radius=(x,z)=>Math.hypot((x-15)*1.23,(z-51)*.723);
  function floor(x,z){
    const d=Math.hypot(x,z),r=radius(x,z);
    const h=.64*Math.sin(x*.274)+.35*Math.cos(z*.22)+clamp((d-24)/31)*
      (3.76+3.41*Math.cos(z*.19+x*.042)+1.48*Math.cos(.316*x-.083*z));
    return lerp(28.48,h,clamp((r-11.4)/6.132));
  }
  function init(){
    return {x:16,y:6,z:0,vx:0,vy:0,r:16,vr:0,theta:0,roll:.146,band:13.28,width:1.99,
      core:5.73,flare:false,exit:false,ready:false,warning:false,stall:0,ride:0};
  }
  const target={x:15,y:29.3,z:51};
  function step(s,i,dt){
    const touch=i.held&&!i.key;
    const steer=touch?clamp((i.x-.5)*3.78,-1,1):i.ax;
    s.flare=i.key&&i.held||touch&&i.y>.659;
    if(s.exit){
      s.vx=approach(s.vx,steer*6+1.96*Math.sin(s.z*.154),4.77);
      s.vy=approach(s.vy,s.flare?-.826:-2.08,3.86);
      s.roll=approach(s.roll,-s.vx*.071,3.41);
      s.x+=dt*s.vx;s.z+=dt*(s.flare?6.23:10.273);s.y+=dt*s.vy;
      if(s.y<=target.y){
        if(radius(s.x,s.z)>10.16)return fail(s,"활주로 밖에 내렸어요");
        if(s.vy<-1.35||Math.abs(s.vx)>3.8)return fail(s,"착륙 속도가 너무 빨랐어요");
        s.score=1352+Math.round(24*s.ride+21*(10.16-radius(s.x,s.z)));
        s.done++;s.roll=0;s.vx=s.vy=0;s.y=target.y;win(s);
      }else if(s.z>66)fail(s,"고원을 지나쳤어요");
      return;
    }
    const t=s.elapsed,wind=Math.sin(t*.558)+.56*Math.sin(t*.93);
    const eddy=(t+2.5)%8.77;
    s.warning=eddy>5.16&&eddy<6.89;
    const pulse=clamp(1-Math.abs(eddy-7.116)*1.341);
    s.core=5.25+1.29*s.y/36+2.36*pulse;
    s.band=14.09+2.86*wind-.79*pulse;
    s.width=2.461-.976*s.y/36;
    s.vr=approach(s.vr,steer*5.682-.77-pulse*3.37,3.428);
    s.r+=dt*s.vr;
    const lift=clamp(1.51-Math.abs(s.r-s.band)/s.width);
    s.vy=approach(s.vy,lift*(s.flare?.641:2.832)-1.569,2.998);
    s.y=clamp(s.y+dt*s.vy,0,36);
    s.ride+=dt*lift;
    s.stall=clamp(s.stall+dt*(s.r>20.8?.559:-.89));
    if(s.r<s.core+1.18)return fail(s,"용오름의 핵에 빨려 들어갔어요");
    if(s.y<.96||s.stall>=1)return fail(s,"상승기류를 벗어나 실속했어요");
    const high=Math.floor((s.y-5)/10);
    if(high>s.done){s.done=high;s.score+=230;tell(s,high===3?"바람을 따라 이탈 준비":(high*10+5)+" m 돌파","ok",1.35);}
    const last=s.theta;
    s.theta+=dt*(10.585+s.y*.079)/s.r;
    s.roll=approach(s.roll,.363-s.vr*.054,4.37);
    s.x=s.r*Math.cos(s.theta);s.z=s.r*Math.sin(s.theta);
    if(s.y>=35)s.ready=true;
    if(s.ready&&Math.floor(last/tau)<Math.floor(s.theta/tau)){
      s.exit=true;s.vx=s.vr;s.y=36;s.vy=0;s.z=0;
      tell(s,"활주로 진입","ok",1.13);
    }
  }
  function hud(s){
    if(s.exit){
      const low=s.y-target.y<2.774;
      const cue=low?"아래로 끌어 감속":Math.abs(s.x-15)>2?(s.x<15?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기"):"활주로 유지";
      return {label:"착륙 지점",count:Math.round(Math.abs(51-s.z))+" m",metric:"하강 "+(-s.vy).toFixed(1)+" m/s",
        reading:s.flare?"감속 중":"높이 "+(s.y-target.y).toFixed(1)+" m",gauge:[s.x/30,.34,.66],cue,hot:low};
    }
    const inside=Math.abs(s.r-s.band)<s.width;
    const cue=s.r<s.core+3.36?"중심 위험 · 오른쪽으로 끌기":s.stall?"실속 주의  ·  안쪽으로":
      s.warning?"돌풍 임박  ·  바깥쪽으로":s.ready?"항로 유지  ·  고원으로 진입":
      s.flare?"위로 끌어 감속 풀기":inside?"상승기류 유지":s.r<s.band?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기";
    return {label:"목표 35 m",count:s.y.toFixed(1)+" m",metric:"반경 "+s.r.toFixed(1)+" m",
      reading:(s.vy>0?"+":"")+s.vy.toFixed(1)+" m/s",cue,hot:s.warning||!!s.stall,
      gauge:[(s.r-6)/16,(s.band-s.width-6)/16,(s.band+s.width-6)/16]};
  }
  function build(k){
    const {T,mesh,main,group,point,box,mat,ring,path,m,range}=k;
    landscape(k,game,"sand");
    const plane=buildGlider(k,true);
    const core=group(main),dust=mat(0xd47436,.12,.816,{side:T.DoubleSide,transparent:true,opacity:.395,depthWrite:false});
    const streak=mat(0xffbe52,.047,.832,{transparent:true,opacity:.531,depthWrite:false});
    const tower=new T.CylinderGeometry(8.654,3.419,55,48,58,true);
    const data=tower.attributes.position;
    for(let n=0;n<data.count;n++){
      const a=data.getY(n),w=1+.057*Math.sin(a*1.61);
      data.setXYZ(n,data.getX(n)*w+Math.sin(a*.29)*.918,a,data.getZ(n)*w+.677*Math.cos(.28*a));
    }
    tower.computeVertexNormals();
    mesh(core,dust,tower,0,26,0);
    for(let l=0;l<26;l++){
      const angle=range(0,tau),y=range(-3,52),r=4.301+y*.109+range(-.9,.7);
      const points=Array.from({length:27},(_,j)=>{
        const a=angle+j*.127;
        return [Math.cos(a)*r,y+j*.214,Math.sin(a)*r];
      });
      path(core,streak,points,range(.059,.223),6);
    }
    const stones=[];
    for(let j=0;j<961;j++){
      const y=range(-1,51),r=range(4.8,7.23)+y*.097,a=range(0,tau),w=range(.047,.327);
      stones.push([Math.sin(a)*r,y,Math.cos(a)*r,w,w*.48,w*1.412,j%3?0x8c3c1a:0xf7a65d,a]);
    }
    const clouds=k.instances(new T.DodecahedronGeometry(),new T.MeshLambertMaterial(),stones);
    const lift=new T.MeshBasicMaterial({color:0x69fcfa,transparent:true,opacity:.668,depthWrite:false});
    const trails=[-1,1].map(()=>ring(main,lift,0,1,0,1,.005,tau*.62));
    const landing=group(main,15,28.56,-51);
    box(landing,k.mat(0x534644),0,0,0,10.4,.125,26.51);
    for(let j=-4;j<=4;j++){
      box(landing,m.cream,0,.077,j*3,.26,.032,1.573);
      for(const d of [-1,1]){
        box(landing,j%2?m.ruby:m.cream,d*4.953,.077,j*3,.43,.032,2.978);
        box(landing,lift,d*5.51,.36,j*3,.244,.622,.24);
      }
    }
    k.cylinder(landing,m.steel,-6.042,2.541,8,.086,5.182);
    const vane=group(landing,-6.042,5.1,8);
    for(let j=0;j<5;j++){
      k.cylinder(vane,j%2?m.cream:m.ruby,.321+j*.557,0,0,.521-j*.074,.56,.595-j*.074).rotation.z=-Math.PI/2;
    }
    return (s,time)=>{
      const idle=s.mode==="menu",t=k.reduced?0:time;
      const a=s.exit?0:idle?-.422:s.theta;
      const c=Math.cos(a),d=Math.sin(a);
      const x=idle?c*14:s.x,y=idle?17+.37*Math.sin(t):s.y,z=idle?d*14:s.z;
      const forward=s.exit?s.vx:s.vr;
      plane.vehicle.position.copy(point(x,y,z));
      plane.pose(s,t);plane.vehicle.rotation.y=a-Math.atan2(forward,12.71);
      plane.wing.rotation.x=s.flare?.126:0;
      const focus=k.focus;
      const back=(k.portrait?20.918:10.71)*(1-.213*focus);
      const swing=.551+.513*focus;
      const follow=s.exit?Math.max(0,1-z/16):1;
      const side=swing*follow+focus*(1-follow)*.863;
      const yaw=a+side;
      const eye=point(x+back*Math.sin(yaw),y+back*(.52-.187*focus),z-back*Math.cos(yaw));
      const seek=(1-focus)*(s.exit?9:4);
      const aim=point(x-d*seek-1.34*c*follow*(1-focus),y+.071*back,z+c*seek-1.34*d*follow*(1-focus));
      k.look(eye,aim,s.roll*.131);
      core.rotation.y=-t*1.472;
      core.scale.x=core.scale.z=s.core/6.3;
      clouds.rotation.y=-t*.963;
      vane.rotation.y=Math.sin(t*3.8)*.183+.58;
      trails.forEach((ring,j)=>{
        ring.visible=!s.exit&&!idle;
        ring.scale.setScalar(s.band+(j===0?-s.width:s.width));
        ring.position.y=y-1.6;
        ring.rotation.z=s.theta-.37;
      });
      if(s.exit&&s.mode==="running")k.guide(point(15,29.43,51),plane.vehicle.position);
      k.burst(s,plane.vehicle.position,1.53);
    };
  }
  function flat(ctx,s){
    ctx.fillStyle="#933b0c";ctx.beginPath();ctx.arc(-7,0,s.core*.287,0,tau);ctx.fill();
    ctx.lineWidth=.619;ctx.strokeStyle="#52ffc2";
    if(s.exit)ctx.strokeRect(-2.37,-3,4.74,6);
    else ctx.strokeRect(-7+(s.band-s.width)*.67,-4,s.width*1.34,8);
    ctx.fillStyle="#063a53";
    ctx.fillRect(s.exit?(s.x-15)*.437-.5:s.r*.67-7.5,s.exit?(51-s.z)*.187:0,1,.66);
  }
  return {init,step,hud,build,flat,goal,mid,floor,runway:(x,z)=>radius(x,z)<17,
    limit:68,seed:538,mist:[0xfab474,44,158],horizon:.352,summary:s=>"상승기류 "+s.ride.toFixed(1)+"초 · 활주로 착륙"};
})();
if(typeof module!=="undefined")module.exports=game;
