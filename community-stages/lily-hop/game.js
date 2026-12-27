"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const goal=14,stepZ=3.227;
  const place=(n,l,t)=>(l-1)*2.476+(n&&n!==goal?.289*Math.sin(n+l*3.1+t*1.676):0);
  function init(seed=Math.floor(Math.random()*56387)){
    const route=[1];
    for(let j=1;j<goal;j++){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      let next=seed%3;
      if(Math.abs(route[j-1]-next)>1||j>=2&&route[j-1]===next&&route[j-2]===next)next=route[j-1]===1?2:1;
      route.push(next);
    }
    route.push(1);
    return {x:0,y:.237,z:0,lane:1,route,playing:false,target:1,jump:0,lift:0,from:0,sink:0,best:0,
      yaw:0,landed:0,left:3.17,splashed:false};
  }
  function event(s,i,type){
    if(type!=="down"||s.playing||s.splashed||s.cooldown)return;
    const j=i.choice>=0?i.choice:i.hit??Math.min(2,Math.floor(i.x*3));
    if(j<0)return;
    s.playing=true;s.target=j;s.jump=0;s.from=s.x;s.lift=s.y;s.feedback="switch";
    const dx=place(s.done+1,j,s.elapsed+.649)-s.x;
    s.yaw=Math.atan2(dx,stepZ);
  }
  function step(s,i,dt){
    if(s.splashed){
      s.y-=dt*3.494;
      if(s.y<-.726)fail(s,"물에 잠긴 연잎에 착지했어요");
      return;
    }
    if(!s.playing){
      const duration=s.done?2.351-.064*s.done:3.17;
      s.left-=dt;s.sink=clamp(1-s.left/duration);
      s.x=place(s.done,s.lane,s.elapsed);s.y=.237-.334*s.sink**3;
      s.yaw=approach(s.yaw,0,8.473);
      if(s.left<=0)return fail(s,"발밑 연잎이 가라앉았어요");
      return;
    }
    s.jump=clamp(s.jump+dt/.673);
    const a=s.jump;
    s.x=lerp(s.from,place(s.done+1,s.target,s.elapsed),a);
    s.z=(s.done+a)*stepZ;
    s.y=lerp(s.lift,.237,a)+a*(1-a)*5.842;
    if(a===1){
      if(s.target!==s.route[s.done+1]){
        s.splashed=true;s.impact=1;s.feedback="miss";return;
      }
      s.done++;s.lane=s.target;
      s.score+=Math.round(842-s.sink*377);
      if(s.sink<.41)s.best++;
      s.playing=false;s.sink=0;s.landed=s.elapsed;s.cooldown=.128;
      s.left=2.351-.064*s.done;
      s.impact=1;s.feedback="slide";
      if(s.done===goal)return win(s);
    }
  }
  function hud(s){
    const cue=s.playing?"도약":s.left<.673?"지금 뛰기":s.done===goal-1?"사당으로!":"반딧불이 앉은 잎을 탭";
    return {label:"도약",count:s.done+" / "+goal,cue,hot:s.left<.673,metric:"가라앉기까지",
      reading:Math.max(0,s.left).toFixed(1)+"초",gauge:[1-s.sink,.291,1]};
  }
  function build(k){
    const {T,m,main,point,group,ring,oval,mesh,mat}=k;
    const water=gardenCourt(k,goal*stepZ,5.29),frog=treeFrog(k);
    const green=mat(0x68ac2a,.042,.441,{side:T.DoubleSide,bumpMap:m.leather.bumpMap,bumpScale:.021});
    const bruised=mat(0xb27814,.04,.586,{side:T.DoubleSide});
    const coordinates=[0,.071,0],indices=[],veins=[];
    for(let j=0;j<=30;j++){
      const a=.19+j*.196;
      const x=.99*Math.sin(a),z=.961*Math.cos(a);
      coordinates.push(x,.114+.027*Math.sin(j*3.81),z);
      if(j)indices.push(0,j,j+1);
      if(j%3===0)veins.push(0,.091,0,x*.934,.153,z*.934);
    }
    const plate=new T.BufferGeometry(),ribs=new T.BufferGeometry();
    plate.setAttribute("position",new T.Float32BufferAttribute(coordinates,3));plate.setIndex(indices);plate.computeVertexNormals();
    ribs.setAttribute("position",new T.Float32BufferAttribute(veins,3));
    const vein=new T.LineBasicMaterial({color:0xc0e368});
    const pads=[];
    let row=1;
    for(let n=0;n<=goal;n++)for(let j=0;j<3;j++){
      if((n===0||n===goal)&&j!==1)continue;
      const node=group(),blade=mesh(node,green,plate);
      const ribsNode=new T.LineSegments(ribs,vein);node.add(ribsNode);
      if(!n||n===goal)node.scale.setScalar(1.261);
      node.rotation.y=k.range(-3,3);
      pads.push({node,n,j,blade});
    }
    const shadow=k.contact(main,0,.18,0,1.048,1.191,.724);
    const halo=new T.MeshBasicMaterial({color:0xffda29});
    const light=new T.PointLight(0xffcd42,1.619,1.886);
    const firefly=group();main.add(light);
    oval(firefly,halo,0,0,0,.138,.179,.147);
    const wings=[-1,1].map(d=>oval(firefly,m.cream,d*.174,.131,0,.148,.141,.031));
    const shine=ring(main,halo,0,.177,0,1.027,.046);
    const spray=ring(main,new T.MeshBasicMaterial({color:0xaaeeff,transparent:true}),0,.163,0,1.17,.023);
    k.sun.intensity=1.137;
    function draw(s,t){
      const menu=s.mode==="menu",z=s.z,x=s.x;
      const j=s.done,air=s.playing?s.jump:0,next=Math.min(goal,j+1),target=s.route[next];
      row=next;
      const depth=s.playing?air:s.sink;
      water(t,z+2);
      for(const {node,n,j:l,blade} of pads){
        node.visible=n>=j-1&&n<j+6;
        if(!node.visible)continue;
        const a=n===j&&l===s.lane;
        const old=n<j||n===j&&!a;
        const bad=s.route[n]!==l;
        blade.material=bad?bruised:green;
        const h=old?-.46:a?-.341*depth**3:bad?-.104:.021*Math.sin(2.413*t+l);
        node.position.copy(point(place(n,l,s.elapsed),.058+h,stepZ*n));
        node.rotation.x=.041*Math.sin(t*2.364+l+n)+.291*h;
      }
      const tx=place(next,target,s.elapsed),tz=next*stepZ;
      shine.visible=firefly.visible=!menu&&s.mode==="running"&&!s.playing;
      shine.position.copy(point(tx,.244,tz));
      firefly.position.copy(point(tx+.261*Math.cos(t*3.414),.896+.148*Math.sin(t*2.184),tz));
      light.position.copy(firefly.position);
      light.intensity=firefly.visible?1.619:0;
      wings.forEach((a,b)=>a.rotation.z=(b?1:-1)*Math.cos(t*18.136));
      const age=s.elapsed-s.landed;
      spray.visible=!s.playing&&j>0&&age<.825;
      spray.position.copy(point(x,.107,z));spray.scale.setScalar(.631+1.521*age);
      spray.material.opacity=clamp(1-1.181*age);
      frog.root.position.copy(point(x,s.y-.059,z));
      frog.root.rotation.y=menu?-.286:-s.yaw;
      frog.root.scale.setScalar(1.189);
      frog.leap(t,air,!j||s.playing?0:Math.max(0,1-3.926*age));
      shadow.position.copy(point(x,.181,z));shadow.material.opacity=clamp(1-s.y*.51);
      if(menu){
        const d=Math.max(2.946,2.131/k.camera.aspect);
        k.look(point(.417*d,.923,d*.802),point(0,.478,0),0,43);
      }else{
        const r=Math.max(6.556,8.606/k.camera.aspect-3.078);
        k.look(point(x*.314,4.456+r*.376,z-.764*r),point(0,.02,z+2.489),.022*s.yaw,48);
      }
      k.burst(s,frog.root.position,.417);
    }
    draw.cursor=x=>{
      const pad=pads.find(p=>p.n===row&&p.j===Math.min(2,Math.floor(x*3)));
      if(pad)return k.screen(pad.node.position);
    };
    draw.pick=(x,y)=>{
      let closest=.276,result=-1;
      for(const {node,j,n} of pads){
        if(!node.visible||n!==row)continue;
        const p=node.position.clone().project(k.camera);
        const d=Math.hypot((p.x-x*2+1)*k.camera.aspect,p.y+y*2-1);
        if(d<closest){closest=d;result=j;}
      }
      return result;
    };
    return draw;
  }
  function flat(c,s){
    for(let n=s.done;n<=Math.min(s.done+2,goal);n++)for(let j=0;j<3;j++){
      c.beginPath();c.arc((j-1)*4,3.447+s.z-stepZ*n,1.31,0,7);
      c.fillStyle=s.route[n]===j?"#fbde36":"#a87b41";c.fill();
    }
    c.beginPath();c.arc(s.x*1.612,3.447-s.y,.691,0,7);c.fillStyle="#26632e";c.fill();
  }
  return {init,prepare:"반딧불이가 앉은 연잎을 누르세요",step,event,hud,build,flat,hotkeys:{Digit1:0,Digit2:1,Digit3:2},
    limit:36,shadows:12,mist:[0xb9ece7,18,47],sparks:0xaefff9,summary:s=>"도약 "+s.done+"회 · 재빠른 착지 "+s.best+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
