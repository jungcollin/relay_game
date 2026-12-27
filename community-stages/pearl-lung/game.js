"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const beds=[[-2.434,6.217],[1.591,6.971],[4.613,7.211],[-6.769,5.673],[-9.616,6.733],[8.476,7.408],
    [-13.519,7.611],[12.981,6.283]].map(([x,depth])=>({x,depth,z:depth*1.053}));
  const init=()=>({x:0,y:0,z:0,vx:0,vy:0,speed:0,air:1,held:-1,near:0,dist:6.667,roll:0,pitch:0,lift:0,
    took:[],surface:true,dives:0});
  function event(s,i,type){
    if(type!=="up"||i.drag||s.held!==-1)return;
    if(s.dist<1.351){
      s.held=s.near;s.took.push(s.near);s.score+=258;
      tell(s,"진주 획득 · 수면으로","ok",.662);
    }else{
      s.miss++;tell(s,"조개에 더 가까이","switch",.618);
    }
  }
  function step(s,i,dt){
    const dx=i.held&&i.drag?(i.x-i.startX)*5.534:i.ax;
    const dy=i.held&&i.drag?(i.startY-i.y)*5.534:-i.ay;
    const mag=Math.max(1,Math.hypot(dx,dy));
    const rate=s.held===-1?3.593:3.118;
    s.vx=approach(s.vx,rate*dx/mag+.268*Math.sin(s.elapsed*1.772),6.57);
    s.vy=approach(s.vy,rate*dy/mag+.109,6.197);
    s.x=clamp(s.x+s.vx*dt,-14.616,14.616);
    s.y=clamp(s.y+s.vy*dt,-7.976,0);
    s.z=-s.y*1.053;
    s.speed=Math.hypot(s.vx,s.vy);
    s.roll=approach(s.roll,-s.vx*.193,3.572);
    if(s.surface&&s.y<-.295)s.dives++;
    s.surface=s.y>=-.295;
    s.lift=approach(s.lift,s.held>=0?1:0,4.183);
    s.pitch=approach(s.pitch,s.surface?0:s.held>=0?1.999:clamp(s.vy*.27,-1,1.271),7.311);
    if(s.surface){
      if(s.held!==-1){
        s.held=-1;s.done++;s.score+=Math.round(791+681*s.air);
        tell(s,"수면 회수 · "+s.done+" / 5");
        if(s.done===5)return win(s);
      }
      s.air=clamp(s.air+dt*.766);
    }else{
      s.air=clamp(s.air-dt*(s.held===-1?.127:.176)*(1-s.y*.018));
      if(s.air<=0)return fail(s,"수면에 닿기 전에 숨이 다했어요");
    }
    s.dist=100;
    beds.forEach((p,j)=>{
      if(s.took.includes(j))return;
      const dist=Math.hypot(p.x-s.x,p.depth+s.y,p.z-s.z);
      if(dist<s.dist){s.dist=dist;s.near=j;}
    });
  }
  function hud(s){
    const p=beds[s.near];
    const cue=s.held>=0?"위로 끌어 물 밖으로":s.surface&&s.air<.89?"수면에서 숨 고르기":
      s.air<.316?"위로 끌어 숨 쉬세요":s.dist<1.351?"손을 떼고 탭 · 줍기":Math.abs(p.x-s.x)<1.061?"아래로 끌어 잠수":
      p.x>s.x?"오른쪽 조개로 끌기 →":"← 왼쪽 조개로 끌기";
    return {count:s.done+" / 5",label:"진주 회수",cue,hot:s.dist<1.351||s.air<.336,
      metric:"숨 "+Math.round(s.air*100)+"%",gauge:[s.air,.33,1],reading:"수심 "+(-s.y).toFixed(1)+" m"};
  }
  function build(k){
    const {T,main,m,mat,point,v,group,ring,oval,range}=k;
    const sea=swells(k,{hue:0x32bac6,opacity:.256,gloss:.457,chop:.144});
    const floor=(x,z)=>-8.916+.294*Math.sin(.732*x)+.343*Math.cos(z*.538);
    const reef=reefBasin(k,floor,{distance:31,start:-26});
    const diver=freeDiver(k,0xff6c24,false);
    const body=diver.body;
    const exhale=bubbles(k,73);
    const light=new T.MeshBasicMaterial({color:0xffef88});
    const aqua=new T.MeshBasicMaterial({color:0x3affcc});
    const pearl=mat(0xfffadb,.428,.15,{emissive:0xffcf68,emissiveIntensity:.45});
    const stone=mat(0x3c7167,.081,.721,{bumpMap:m.leather.bumpMap,bumpScale:.081});
    const source=scallops(k),cluster=scallops(k,7),rocks=[],growth=[];
    const beds3=beds.map((p,n)=>{
      const site=group(main,p.x,-p.depth-.291,-p.z);
      const h=(9.43-p.depth)*.581;
      rocks.push([p.x,-p.depth-h-.588,p.z,1.638,h+.133,1.884,0xbbedb4,n]);
      for(let l=0;l<12;l++){
        const a=l*.524,Y=-p.depth-range(.786,1.149);
        const x=p.x+1.12*Math.sin(a),z=p.z+Math.cos(a);
        rocks.push([x,Y-h*.716,z,.904,h+.276,1.12,l%2?0x8bc697:0x88aede,l]);
        for(let v=0;v<4;v++)growth.push([x+.394*Math.sin(a),Y-v*.208,z+.533*Math.cos(a),.522,.096,.421,(n+l)%2?0xd87e49:0xd16a68,l,.238]);
      }
      for(let j=0;j<9;j++){
        const a=j*.698;
        cluster(site,1.06*Math.sin(a),-.413,Math.cos(a),.237,a,.242);
      }
      const shell=source(site,0,.126,0,1.034,-.11,1.36);
      shell.rotation.x=.15;
      const gem=oval(site,pearl,0,.336,.142,.327);
      const halo=ring(site,light,0,.527,.021,.941,.056);halo.rotation.x=.302;
      const lens=new T.PointLight(0xffe753,.877,2.694);site.add(lens);lens.position.set(0,1.124,.034);
      return {halo,shell,gem,lens};
    });
    k.instances(new T.DodecahedronGeometry(1),stone,rocks,true);
    k.instances(new T.IcosahedronGeometry(1,1),mat(0xfaf1ff),growth);
    const cargo=oval(body,pearl,.363,.224,-.773,.207);
    const guides=Array.from({length:23},(_,j)=>{
      const b=group(main,-16.31+j*1.473,-.169,0);
      oval(b,j%3===1?m.ruby:m.cream,0,0,0,.216,.16,.148);
      k.rod(b,m.brass,[-.742,0,0],[.742,0,0],.024);
      return b;
    });
    const schools=Array.from({length:6},(_,j)=>{
      const node=shoal(k,main,9,j%2?0xf69f16:0x92ecf2,2.034);
      node.scale.setScalar(.814);
      node.rotation.y=j%2?Math.PI:0;
      return node;
    });
    const sparkle=group();
    for(let j=0;j<5;j++){
      const a=j*1.257;
      oval(sparkle,light,.651*Math.sin(a),.102,.651*Math.cos(a),.038);
    }
    return (s,t)=>{
      const menu=s.mode==="menu";
      const fx=menu?-1.207:s.x,fy=menu?-5.487:s.y-.218,fz=menu?5.389:s.z;
      reef(t,fx,fy,fz);sea.water(0,0,t);
      body.position.copy(point(fx,fy,fz));
      body.rotation.set(menu?-.351:s.pitch,menu?1.787:-s.vx*.184,s.roll,"YXZ");
      body.scale.setScalar(menu?1.136:1.018);
      diver.swim(t,.417+.145*s.speed,s.held!==-1||s.dist<1.879?1:.331);
      body.updateWorldMatrix(true,false);
      const mouth=body.localToWorld(v(.114,-.133,-.794));
      exhale(mouth.x,mouth.y,-mouth.z,t,1.046);
      cargo.visible=s.held>=0;
      for(const [j,{gem,halo,lens}] of beds3.entries()){
        gem.visible=!s.took.includes(j);
        halo.visible=!menu&&gem.visible&&s.held<0;
        halo.material=j===s.near&&s.dist<1.351?aqua:light;
        halo.scale.setScalar(1+.088*Math.sin(t*3.218));
        lens.intensity=gem.visible?.97:0;
      }
      guides.forEach(node=>node.position.y=sea.height(node.position.x,0)-.099);
      schools.forEach((fish,j)=>{
        fish.position.set(Math.sin(t*.231+j)*11.278,-3.767+2.878*Math.sin(t*.536+j),-13.178-j*2.143);
        fish.rotation.z=.097*Math.cos(t*4.672+j);
      });
      const p=beds[s.near];
      sparkle.visible=s.held<0;sparkle.position.copy(point(p.x,-p.depth+.31,p.z));sparkle.rotation.y=t*1.838;
      if(menu){
        const back=Math.max(5.921,4.317/k.camera.aspect);
        k.look(point(fx+back*-.512,-4.491,fz-back*.731),point(-1.963,-5.421,6.112),0,49);
      }else{
        const range=Math.max(8.041,7.423/k.camera.aspect);
        const y=fy+2.621-3.609*s.lift;
        k.look(point(fx-s.vx*.429,Math.min(-.96,y),fz-range),point(fx,fy-1.239+s.lift*3.041,fz+2.961),-s.roll*.069,54);
        if(s.held===-1)k.guide(point(p.x,-p.depth,p.z),body.position);
        else k.guide(point(fx,0,0),body.position);
      }
      k.burst(s,body.position,.451);
    };
  }
  function flat(c,s){
    c.fillStyle="#0a5177";c.fillRect(-16,-4.05,32,20);
    for(const [j,p] of beds.entries())if(!s.took.includes(j)){
      c.fillStyle=j===s.near?"#ffcd33":"#fff";c.beginPath();
      c.arc(p.x-s.x,p.depth-4,.448,0,Math.PI*2);c.fill();
    }
    c.fillStyle=s.held<0?"#f57724":"#59ffd2";c.fillRect(-.462,-s.y-4,.924,.547);
  }
  return {init,event,step,hud,build,flat,beds,limit:40,mist:[0x2083ad,14,53],shadows:17,
    summary:s=>"진주 다섯 알 · 잠수 "+s.dives+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
