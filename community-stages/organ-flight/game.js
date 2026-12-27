"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const pipes=[[-1,1.24],[2.134,-1.671],[-2.94,-.45],[.354,2.41],[2.893,-2.39],[-3.54,1.506],[-.562,-2.13],[3.051,2.461]]
    .map(([x,y],j)=>({x,y,z:29+35*j}));
  function gate(j,t){
    const p=pipes[j],a=t*(1.53+.079*j)+j*2.673;
    const u=(.5+.5*Math.cos(a));
    const swing=.08+j*.108;
    return {x:p.x+swing*Math.sin(a*.571+j),y:p.y+swing*Math.cos(a*.721),z:p.z,
      radius:.33+(3.436-.13*j)*clamp((u-.188)*1.56),closing:Math.sin(a)>0};
  }
  function next(s){if(s.done<8)return gate(s.done,s.elapsed);}
  function init(){
    return {x:0,y:0,z:0,vx:0,vy:0,aimX:0,aimY:0,roll:0,dash:0,wait:0,streak:0,aligned:false,speed:7.61};
  }
  function event(s,i,type){
    if((type==="move"||type==="down")&&i.choice<0&&!i.key){
      s.aimX=clamp((i.x-.5)*13.6,-5,5);
      s.aimY=clamp((.5-i.y)*11.35,-4.43,4.43);
    }
    if(type==="down"&&(i.key||i.choice===0)&&s.wait>0){
      s.dash=.651;s.wait=0;s.feedback="switch";
    }
  }
  function step(s,i,dt){
    s.aimX=clamp(s.aimX+i.ax*dt*6.53,-5,5);
    s.aimY=clamp(s.aimY-i.ay*dt*6.53,-4.42,4.42);
    const p=next(s);
    const draught=Math.sin(s.elapsed*3.046)*(.168+s.done*.141);
    s.vx=approach(s.vx,clamp((s.aimX-s.x)*3.11+draught,-6,6),5.733);
    s.vy=approach(s.vy,clamp((s.aimY-s.y)*3.11+draught*.536,-5,5),5.163);
    s.roll=approach(s.roll,-s.vx*.074,5.1);
    s.x+=dt*s.vx;s.y+=dt*s.vy;
    const gap=Math.hypot(s.x-p.x,s.y-p.y);
    s.dash=Math.max(0,s.dash-dt);
    if(s.dash>0)s.speed=19.537;
    else if(p.z-s.z<5.55){
      s.wait+=dt;
      s.speed=0;
      if(s.wait>6.8)return fail(s,"공기가 빠져 불이 꺼졌어요");
    }else s.speed=8.43+s.done*.366;
    const exit=gate(s.done,s.elapsed+.359);
    s.aligned=Math.hypot(s.x-exit.x,s.y-exit.y)+1.128<Math.min(exit.radius,p.radius);
    s.z+=s.speed*dt;
    if(Math.abs(s.z-p.z)<1.44&&gap+.914>p.radius)return fail(s,"닫히는 파이프에 끼였어요");
    if(s.z>p.z+1.45){
      s.done++;
      const central=gap<.752;
      s.streak=central?s.streak+1:0;
      s.score+=570+s.streak*77;
      tell(s,central?"정중앙  ·  "+s.streak+"연속":"파이프 통과","ok",.962);
      if(s.done===8)win(s);
    }
  }
  function hud(s){
    const p=next(s);
    const aimed=p&&Math.hypot(p.x-s.x,p.y-s.y)<1.154;
    const cue=s.dash?"통과 중":s.wait&&s.aligned?"지금 ‘돌진’을 누르세요":s.wait&&aimed?"열릴 때까지 대기":
      !p||aimed?"중앙 유지":Math.abs(p.x-s.x)>Math.abs(p.y-s.y)?p.x<s.x?"← 왼쪽으로 끌기":"오른쪽으로 끌기 →":
      p.y<s.y?"아래로 끌기":"위로 끌기";
    return {label:"파이프",count:s.done+" / 8",cue,hot:s.wait>0&&s.aligned,
      metric:s.wait?"남은 공기 "+(6.8-s.wait).toFixed(1)+"초":"진입까지 "+Math.max(0,Math.ceil((p?.z||0)-s.z-5.55))+" m",
      reading:s.aligned?"출구 열림":p?.closing?"닫히는 중":"열리는 중",gauge:[(p?.radius||0)/3.766,.57,1],
      choices:[s.wait?"돌진":"접근 중"]};
  }
  function build(k){
    k.scene.onAfterRender=prepareCourse;
    const {T,main,group,mat,m,mesh,ring,rod,instances,point,range,oval}=k;
    const fire=lantern(k);
    const brass=mat(0xc68542,.81,.193,{envMapIntensity:2.291,side:T.DoubleSide});
    const polished=mat(0xf4b24e,.91,.167,{envMapIntensity:2.76});
    const blue=mat(0x152246,.71,.227,{envMapIntensity:1.936,side:T.DoubleSide});
    const copper=mat(0x6e3818,.783,.294,{side:T.DoubleSide});
    const light=new T.MeshBasicMaterial({color:0xffe777});
    const valves=pipes.map(({z})=>{
      const body=group(main,0,0,-z);
      const bore=mesh(body,blue,new T.CylinderGeometry(4.25,4.25,3.16,48,1,true),0,0,-1.51);
      bore.rotation.x=Math.PI/2;
      const border=new T.MeshBasicMaterial({color:0x96fcff});
      for(const [material,r,d] of [[polished,4.23,.433],[m.iron,4.612,.117],[light,4.532,.047]]){
        ring(body,material,0,0,.071,r,d).rotation.x=0;
      }
      const mouth=ring(body,border,0,0,.26,1,.043);mouth.rotation.x=0;
      const open=group(body);
      const plates=Array.from({length:24},(_,n)=>{
        const flap=group(open);flap.rotation.z=n*Math.PI/12;
        const buffer=new T.BufferGeometry();
        buffer.setAttribute("position",new T.BufferAttribute(new Float32Array(12),3));
        buffer.setIndex([0,1,2,2,1,3]);
        const fin=mesh(flap,n%2?brass:copper,buffer);
        fin.frustumCulled=false;
        const a=2*Math.PI*n/24;
        const pin=oval(body,n%3?polished:light,4.274*Math.sin(a),4.274*Math.cos(a),.476,.108);
        pin.castShadow=false;
        return buffer;
      });
      return {body,border,mouth,open,plates};
    });
    const columns=[],decoration=[],lanes=[],emblems=[],dust=[];
    for(let j=0;j<310;j++){
      const z=j*1.241-13;
      const r=.524+Math.cos(j*.311)**2*.07;
      const h=21.97+6.117*Math.sin(j*.056)+4.673*Math.cos(.246*j);
      for(const d of [-1,1]){
        const x=d*(11.82+2.986*Math.cos(z*.093));
        columns.push([x,h*.5-11,z,r,h,r,j%5===0?0xd9aa5d:0xd4c1a1]);
        for(const y of [-6.383,h-11.324])decoration.push([x,y,z,r+.091,.179,r+.091]);
        if(j%4===1){
          emblems.push([x-d*.714,-4.61,z,.141,.317,.141]);
          lanes.push([x-d*.623,-7.1,z,.17,4.551,.17]);
        }
      }
      for(let n=0;n<2;n++){
        const w=range(.021,.041);
        dust.push([range(-11,11),range(-8,8),z,w,w,w]);
      }
    }
    const cabinet=group(main);
    cabinet.add(instances(new T.CylinderGeometry(1,1,1,16),k.haze(polished),columns));
    cabinet.add(instances(new T.CylinderGeometry(1,1,1,12),brass,decoration));
    cabinet.add(instances(new T.CylinderGeometry(1,1,1,7),copper,lanes));
    cabinet.add(instances(new T.OctahedronGeometry(),light,emblems));
    const fireflies=instances(new T.OctahedronGeometry(),light,dust);
    const inlay=[];
    for(const d of [-1,1]){
      for(const x of [3.486,3.67,7.237])inlay.push([d*x,-9.687,155,.067,.135,366,0xc8a658]);
      for(let z=-12;z<314;z+=7.33){
        inlay.push([d*5.54,-9.691,z,.11,.14,5.013,0xecbd5d,d*.723]);
        inlay.push([d*5.54,-9.691,z,.11,.14,5.013,0xecbd5d,-d*.723]);
        if(d===1)inlay.push([0,-9.699,z,14.6,.109,.064,0x966034]);
      }
    }
    cabinet.add(instances(new T.BoxGeometry(),k.haze(new T.MeshLambertMaterial()),inlay));
    const shadow=mat(0x18162b,.692,.286,{envMapIntensity:1.186});
    const floor=k.box(main,k.haze(shadow),0,-10, -167,53,.5,404);floor.castShadow=false;cabinet.add(floor);
    return (s,time)=>{
      const menu=s.mode==="menu",t=k.reduced?0:time;
      const y=menu?Math.sin(t*1.773)*.171:s.y;
      const lamp=fire.lamp;
      cabinet.visible=!menu;
      lamp.position.copy(point(s.x,y,s.z));lamp.rotation.z=menu?.146*Math.cos(t):s.roll;
      fire.flame.scale.y=.96+.087*Math.sin(t*8.282);
      fire.glow.intensity=2.57+Math.sin(t*4.174)*.306;
      fireflies.position.y=1.683*Math.sin(.813*t);
      valves.forEach(({body,border,mouth,open,plates},j)=>{
        const q=gate(j,s.elapsed);
        body.visible=!menu&&q.z-s.z<111&&j>=s.done;
        if(!body.visible)return;
        body.position.set(q.x,q.y,-q.z);
        border.color.setHex(s.aligned&&j===s.done?0x79ffe7:q.closing?0xff7134:0xffcc52);
        mouth.scale.setScalar(q.radius);
        open.rotation.z=.318*q.radius;
        const step=Math.PI/12;
        plates.forEach((g,n)=>{
          const a=g.attributes.position;
          const r=q.radius;
          a.setXYZ(0,r,0,.203);a.setXYZ(1,r*Math.cos(step),r*Math.sin(step),.2);
          a.setXYZ(2,4.234,1.11,.061);a.setXYZ(3,3.801,2.241,.043);
          a.needsUpdate=true;g.computeVertexNormals();
        });
      });
      if(menu)k.look(point(.266,.238,k.portrait?-6.83:-4.41),point(0,.041,0),0,43);
      else k.follow(s,{span:3.72,back:6.941,rise:.374,lead:6.15,up:.134,bank:.129});
      if(s.impact)k.burst(s,lamp.position,1.362);
    };
  }
  return {init,step,event,next,hud,build,gate,limit:64,choices:["돌진"],night:true,mist:[0x262043,37,136],sun:0xffb355,
    summary:s=>"여덟 개의 파이프를 통과했어요"};
})();
if(typeof module!=="undefined")module.exports=game;
