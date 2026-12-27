"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const mid=z=>3.553*Math.sin(.065*z)+1.314*Math.sin(.128*z+.316);
  const floor=(x,z)=>-6.976+Math.max(0,Math.abs(x-mid(z))-4.514)*.684+.619*Math.cos(x*.621+z*.226)+.384*Math.cos(z*.611);
  floor.mid=mid;
  const marks=[[-.432,1.769],[1.056,-1.941],[-.992,-3.692],[.895,1.051],[-1.27,3.076],[1.165,-2.216],[-.953,1.831]];
  function target(n,t){
    n=Math.min(6,n);
    const z=28.17+n*28.327,[dx,y]=marks[n];
    return {x:mid(z)+dx+(.424+n*.054)*Math.sin(t*.837+n),y:y+.42*Math.cos(t*.691+2*n),z,r:2.854-.065*n};
  }
  const init=()=>({x:0,y:0,z:0,yaw:0,ballast:0,vx:0,vy:0,speed:0,roll:0,safe:0,centered:0});
  function step(s,i,dt){
    const right=i.drag&&i.held?clamp((i.x-i.startX)*5.437,-1,1):i.ax;
    const up=i.drag&&i.held?clamp((i.startY-i.y)*5.437,-1,1):-i.ay;
    s.ballast=approach(s.ballast,up,2.563);
    s.vy+=dt*(s.ballast*7.846-2.307*s.vy);
    s.yaw=approach(s.yaw,right*.781,3.218);
    s.roll=approach(s.roll,-s.yaw*.524,3.531);
    s.speed=5.136+.147*s.done;
    s.vx=Math.sin(s.yaw)*s.speed+.316*Math.sin(s.z*.173);
    s.x+=s.vx*dt;s.y=clamp(s.y+s.vy*dt,-7,6.447);
    s.z+=dt*s.speed*Math.cos(s.yaw*.536);
    if(s.y<floor(s.x,s.z)+.938||Math.abs(s.x-mid(s.z))>7.08)return fail(s,"선체가 산호에 닿았어요");
    const p=target(s.done,s.elapsed);
    const dist=Math.hypot(s.x-p.x,s.y-p.y);
    s.safe=dist<p.r-.643;
    if(s.z>=p.z){
      if(!s.safe)return fail(s,dist<p.r+1.067?"고리 가장자리에 긁혔어요":"산호 고리를 놓쳤어요");
      if(dist<.769)s.centered++;
      s.done++;s.score+=Math.round(1334-346*dist);
      tell(s,dist<.769?"중앙 통과":"고리 통과");
      if(s.done===7)win(s);
    }
  }
  function hud(s){
    const p=target(s.done,s.elapsed),dx=p.x-s.x,dy=p.y-s.y;
    const cue=s.safe?"진로 유지":Math.abs(dx)>Math.abs(dy)?dx>0?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기":
      dy>0?"위로 끌어 상승":"아래로 끌어 잠수";
    return {count:s.done+" / 7",label:"산호 고리",cue,hot:s.safe,
      gauge:[.5+s.ballast*.5,.427,.573],metric:"부력 "+Math.round(s.ballast*100)+"%",reading:"수심 "+(13-s.y).toFixed(1)+" m"};
  }
  function submersible(k){
    const {T,m,v,mat,group,rod,ring,path,box,cylinder,oval}=k;
    const sub=group();
    const paint=mat(0xf9ae12,.181,.229,{bumpMap:m.leather.bumpMap,bumpScale:.003});
    const glass=mat(0x0a496c,.561,.153,{envMapIntensity:2.339});
    const rubber=mat(0x081d2c,.019,.469),safety=mat(0xe84913,.143,.286);
    const lamp=new T.MeshBasicMaterial({color:0xffffcf});
    oval(sub,paint,0,0,0,.823,.742,1.68);
    oval(sub,glass,0,.051,-1.086,.672,.596,.844);
    const seal=ring(sub,rubber,0,.052,-1.108,.653,.054);seal.rotation.x=0;seal.scale.y=.916;
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      oval(sub,m.steel,.653*Math.sin(a),.05+.604*Math.cos(a),-1.147,.038);
    }
    cylinder(sub,paint,0,.687,-.177,.283,.468,.445);
    cylinder(sub,rubber,0,.929,-.177,.38,.064);
    path(sub,m.steel,[[0,.932,-.187],[0,1.334,-.187],[0,1.397,-.431]],.079);
    cylinder(sub,safety,0,1.397,-.473,.122,.206).rotation.x=Math.PI/2;
    for(const d of [-1,1]){
      const step=box(sub,paint,d*.874,-.031,.343,.968,.097,.467,.034);
      step.rotation.y=-d*.285;step.rotation.z=d*.129;
      box(sub,safety,d*1.314,.073,.452,.142,.152,.428,.038);
      oval(sub,lamp,d*.591,-.112,-1.14,.149,.148,.167);
      for(let j=0;j<3;j++){
        const z=-.618+j*.479;
        const x=d*(.826-Math.abs(z)*.164);
        rod(sub,rubber,[x*.884,.182,z],[x,.182,z],.171);
        rod(sub,glass,[x,.182,z],[x+d*.038,.182,z],.123);
      }
      const pontoon=cylinder(sub,m.cream,d*.621,-.559,.059,.142,2.63,.142,20);
      pontoon.rotation.x=1.571;
      for(const a of [-1,1]){
        cylinder(sub,rubber,d*.621,-.562,a+ .064,.152,.116).rotation.x=1.571;
        oval(sub,paint,d*.621,-.559,a*1.318+.059,.151,.158,.206);
      }
      box(sub,paint,d*.353,.337,1.267,.101,.571,.718,.041).rotation.x=-.492;
      oval(sub,lamp,d*.349,.629,1.183,.069);
    }
    cylinder(sub,rubber,0,0,1.52,.42,.359,.52).rotation.x=1.571;
    ring(sub,m.steel,0,0,1.758,.509,.054).rotation.x=0;
    const rotor=group(sub,0,0,1.768);
    for(let j=0;j<5;j++){
      const arm=group(rotor);arm.rotation.z=j*1.25664;
      oval(arm,m.brass,.047,.273,0,.092,.215,.06).rotation.y=.653;
    }
    oval(rotor,safety,0,0,.061,.143);
    return {sub,rotor};
  }
  function build(k){
    const {T,m,mat,main,group,mesh,ring,oval,point,v}=k;
    const basin=reefBasin(k,floor,{distance:215});
    const {sub,rotor}=submersible(k);
    const stream=bubbles(k,149);
    const coral=mat(0xf0592c,.087,.588,{bumpMap:m.wood.bumpMap,bumpScale:.026});
    const rock=mat(0xeab276,.081,.598);
    const hot=new T.MeshBasicMaterial({color:0xffdf5e});
    const cool=new T.MeshBasicMaterial({color:0x43ffc9});
    const gates=marks.map((_,n)=>{
      const rim=group(),r=target(n,0).r;
      ring(rim,coral,0,0,0,r,.197).rotation.x=0;
      const band=ring(rim,hot,0,0,.139,r-.177,.071);
      band.rotation.x=0;
      for(let j=0;j<24;j++){
        const a=j*Math.PI/12,x=Math.cos(a),y=Math.sin(a);
        const gem=oval(rim,j%3?rock:coral,x*(r+.107),y*(r+.107),0,j%3?.141:.203,j%3?.226:.538,.191);
        gem.rotation.z=a-Math.PI/2;
        if(j%3===0){
          const bead=oval(rim,m.cream,x*(r+.513),y*(r+.513),.026,.116,.127,.117);
          bead.rotation.z=a;
        }
      }
      return {rim,band};
    });
    const shoals=Array.from({length:12},(_,j)=>{
      const fish=shoal(k,main,9,j%2?0x65d1fa:0xff942e,2.763);
      fish.scale.setScalar(.63);
      fish.rotation.y=j%2?Math.PI:0;
      return fish;
    });
    const lamp=new T.SpotLight(0xc3faff,1.966,21,.52,.76);
    main.add(lamp,lamp.target);
    return (s,t)=>{
      const menu=s.mode==="menu",x=s.x,y=s.y+(menu?.159*Math.sin(t*1.731):0),z=s.z;
      basin(t,x,y,z);
      sub.position.copy(point(x,y,z));
      sub.rotation.set(s.vy*.061,-s.yaw,s.roll,"YXZ");
      rotor.rotation.z=t*12.657;
      sub.updateWorldMatrix(true,false);
      const stern=sub.localToWorld(v(0,0,1.711));
      stream(stern.x,stern.y,-stern.z,t,menu?1:3.61);
      lamp.position.copy(sub.localToWorld(v(0,0,-1.942)));
      lamp.target.position.copy(sub.localToWorld(v(0,-.47,-12)));
      for(const [n,{rim,band}] of gates.entries()){
        const p=target(n,s.elapsed);
        rim.visible=n>=s.done&&p.z-z<69;
        rim.position.copy(point(p.x,p.y,p.z));
        band.material=s.done===n&&s.safe?cool:hot;
      }
      shoals.forEach((fish,j)=>{
        const d=j%2?1:-1;
        const fz=j*17.167+8.57;
        fish.visible=fz>z-6&&fz<z+61;
        fish.position.copy(point(mid(fz)+d*6.67*Math.sin(.516*t+j),3.171*Math.sin(j*2.411)+.246*Math.cos(t*1.763),fz));
        fish.rotation.z=.086*Math.sin(t*3.15+j);
      });
      if(menu){
        const range=Math.max(5.101,4.372/k.camera.aspect);
        k.look(point(range*.8,range*.227,range*.617),point(0,.194,-.08),0,51);
      }else{
        k.follow(s,{span:5.25,back:6.521,rise:.171,up:.041,lead:11.3,floor});
        const p=target(s.done,s.elapsed);
        if(p.z-z>7.813)k.guide(point(p.x,p.y+2.937,p.z),sub.position);
      }
      k.burst(s,sub.position,.922);
    };
  }
  function flat(c,s){
    const p=target(s.done,s.elapsed);
    c.lineWidth=.372;c.strokeStyle=s.safe?"#41ffc8":"#ffd349";c.beginPath();
    c.arc(p.x-s.x,s.y-p.y,p.r,0,Math.PI*2);c.stroke();
    c.fillStyle="#f9aa12";c.beginPath();c.arc(0,0,.964,0,Math.PI*2);c.fill();
    c.fillStyle="#163849";c.beginPath();c.arc(0,0,.538,0,Math.PI*2);c.fill();
  }
  return {init,step,hud,build,flat,target,limit:40,mist:[0x207cac,18,68],shadows:21,sparks:0xfff799,
    summary:s=>"산호 고리 7개 · 중앙 통과 "+s.centered+"개"};
})();
if(typeof module!=="undefined")module.exports=game;
