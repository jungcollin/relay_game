"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gates=[
    [-4.2,2.6],[3.4,4.8],[6.6,-2.8],[-1.9,-5.2],[-6.4,.9],[.4,4.9],[7.3,2.2],
    [2.8,-4.8],[-5.5,-2.3],[-6.9,4],[2.9,4.2],[6.6,-3.4],[-5.7,-3.1],[-3.6,4]
  ];
  function gate(j,t){
    const [x,y]=gates[j];
    return {x:x+.47*Math.sin(.96*t+j),y:y+.592*Math.sin(1.19*t-j*3),z:78+j*82,r:3.71-.061*j};
  }
  function next(s){return gate(Math.min(gates.length-1,s.done+s.miss),s.elapsed);}
  const rocks=[[166,-4,-3,3.8],[202,2.3,.3,2.12],[296,5,2.7,3.1],[365,-.3,.6,2.59],
    [453,-5.08,-2,2.1],[527,6,-3.7,3.4],[609,1,4.2,2.3],[704,5,.4,2.58],
    [784,-2,-2.6,2.48],[864,-4,1,2.2],[933,3.4,3.7,3.1],[1033,-.88,2,2.43],[1114,-4,-3.6,3.43]];
  function rock(j,t){
    const [z,x,y,r]=rocks[j];
    return {x:x+1.371*Math.sin(j*2.31+t*.86),y:y+1.169*Math.sin(t+j),z,r};
  }
  function init(){return {x:0,y:0,z:0,vx:0,vy:0,speed:21,roll:0,boost:0,combo:0,perfect:0};}
  function step(s,i,dt){
    const x=i.held?clamp((i.x-.5)*5.45,-1,1):i.ax;
    const y=i.held?clamp((.5-i.y)*5.45,-1,1):-i.ay;
    s.vx=approach(s.vx,x*9.9,x?6.75:9);
    s.vy=approach(s.vy,y*8.58,y?6.75:9);
    s.x=clamp(s.x+s.vx*dt,-10,10);s.y=clamp(s.y+s.vy*dt,-7,7);
    s.roll=approach(s.roll,-s.vx*.064,6);
    s.boost=Math.max(0,s.boost-dt);
    s.speed=21+.229*s.elapsed+5.661*s.boost;
    s.z+=s.speed*dt;
    for(let j=0;j<rocks.length;j++)if(Math.abs(rocks[j][0]-s.z)<5.8){
      const p=rock(j,s.elapsed);
      if(Math.hypot(p.x-s.x,p.y-s.y,p.z-s.z)<p.r+.668){
        fail(s,"운석에 부딪혔어요");return;
      }
    }
    const p=next(s);
    if(s.z>=p.z){
      const d=Math.hypot(p.x-s.x,p.y-s.y);
      if(d<p.r-.5){
        s.done++;s.combo++;
        if(d<1.21){s.perfect++;s.boost=1.131;}
        s.score+=Math.round(539+123*(p.r-d)+66*s.combo);
        tell(s,(d<1.21?"정중앙 · 가속":"통과")+"  ×"+s.combo,"ok",1.054);
        if(s.done>=12)win(s);
      }else{
        s.combo=0;s.miss++;
        tell(s,"벗어남  "+s.miss+" / 3","miss");
        if(s.miss>=3)fail(s,"링 세 개를 놓쳤어요");
      }
    }
  }
  function hud(s){
    const p=next(s),x=p.x-s.x,y=p.y-s.y;
    const distance=Math.hypot(x,y);
    const arrow=["→","↗","↑","↖","←","↙","↓","↘"][(8+Math.round(4*Math.atan2(y,x)/Math.PI))%8];
    const dir=distance<1.21?"정중앙":distance<p.r-.5?"정렬 완료":arrow+" 이쪽을 누르세요 · "+distance.toFixed(1)+" m";
    const danger=rocks.some((r,j)=>{
      if(r[0]-s.z>34||r[0]<s.z)return false;
      const q=rock(j,s.elapsed);return Math.hypot(q.x-s.x,q.y-s.y)<q.r+1.583;
    });
    return {label:"링",count:s.done+" / 12",metric:"놓침 "+s.miss+" / 3",
      reading:Math.round(s.speed*3.6)+" km/h",gauge:[1-(p.z-s.z)/82],
      cue:danger?"운석을 피해 옆을 누르세요":dir,hot:danger};
  }
  function build(k){
    const {T,main,m,mesh,group,mat,point,ring,box,color,v,range}=k;
    const jet=spaceJet(k),aim=flightReticle(k);
    const gas=planet(k,main,73,"dune",true),moon=planet(k,main,15,"sea");
    gas.tilt.rotation.set(.248,0,-.26);
    const sky=stardust(k,1134);
    const aqua=new T.MeshBasicMaterial({color:color(0x6cffe0)});
    const accent=new T.MeshBasicMaterial({color:color(0xffd345)});
    const ghost=new T.MeshBasicMaterial({color:color(0x4a7083),transparent:true,opacity:.65});
    const rim=mat(0x295268,.61,.447);
    const glow=starGlow(k);
    const gates3d=Array.from({length:4},()=>{
      const root=group(main);
      ring(root,rim,0,0,0,1,.074).rotation.x=0;
      const edge=ring(root,aqua,0,0,.044,.956,.036);
      edge.rotation.x=0;
      const beacon=[];
      for(let j=0;j<8;j++){
        const g=group(root);g.rotation.z=j*Math.PI/4;
        box(g,m.cream,0,.997,.013,.102,.184,.227);
        box(g,m.iron,0,1.084,.041,.107,.092,.185);
        box(g,accent,0,1.063,.14,.064,.022,.018);
        beacon.push(glow(g,0x69ffee,.696,.85));beacon.at(-1).position.set(0,.923,.132);
      }
      return {root,edge,beacon};
    });
    const field=rocks.map(()=>{
      const g=new T.IcosahedronGeometry(1,2);
      const attr=g.attributes.position;
      for(let n=0;n<attr.count;n++){
        const x=attr.getX(n),y=attr.getY(n),z=attr.getZ(n);
        const r=.957+.138*Math.sin(7*x+y*3)*Math.cos(z*5-y);
        attr.setXYZ(n,x*r,y*r,z*r);
      }
      g.computeVertexNormals();
      const rockMat=mat(0x762920,.14,.87,{map:k.texture(graniteMap),flatShading:true,emissive:color(0x4a160c)});
      const stone=mesh(main,rockMat,g);
      const fire=glow(stone,0xff310d,5.66,.926);
      fire.position.z=-.3;
      for(let n=0;n<8;n++){
        const a=range(-2.14,2.14);
        k.rod(stone,accent,[Math.sin(a)*.98,0,Math.cos(a)*.98],
          [Math.sin(a+.188)*.94,.238,Math.cos(a+.188)*.94],.033);
      }
      return stone;
    });
    k.skyLight.intensity=.806;k.sun.intensity=1.395;
    const side=new T.DirectionalLight(0x51dfff,1.392);
    side.position.set(0,-1,-2);k.scene.add(side);
    return (s,time)=>{
      const menu=s.mode==="menu",t=k.reduced?0:time;
      const p=next(s),j0=s.done+s.miss;
      const width=k.camera.aspect;
      const body=jet.body;
      body.scale.setScalar(menu?1:.639);
      body.position.copy(point(s.x,s.y,s.z));
      body.rotation.set(menu?-.089:s.vy*.027,menu?2.346:-s.vx*.033,
        menu?-.209+.084*Math.sin(t*1.531):s.roll,"YXZ");
      jet.fly(t,menu?.38:1+s.boost);
      gas.tilt.position.copy(point(menu?-41:46-s.z*.098,51+Math.sin(s.z*.004)*27,222+s.z));
      gas.world.rotation.y=t*.018;
      moon.tilt.position.copy(point(-47+s.z*.076,-23,127+s.z));
      sky(s.z);
      gates3d.forEach(({root,edge,beacon},n)=>{
        const j=j0+n-1;
        root.visible=!menu&&j>=0&&j<gates.length;
        if(!root.visible)return;
        const g=gate(j,s.elapsed);
        root.visible=g.z>s.z-13;
        root.position.copy(point(g.x,g.y,g.z));root.scale.setScalar(g.r);root.rotation.z=t*.263-.427*j;
        edge.material=n===1?aqua:ghost;
        for(const lamp of beacon)lamp.visible=n===1;
      });
      field.forEach((obj,j)=>{
        const r=rock(j,s.elapsed);
        obj.visible=!menu&&r.z-s.z>-9&&r.z-s.z<195;
        if(!obj.visible)return;
        obj.position.copy(point(r.x,r.y,r.z));obj.scale.setScalar(r.r);obj.rotation.set(t*.597,j+t*.2,t*.43);
      });
      if(menu)k.look(v(-.72,1.57,k.portrait?15.57:6.347),v(0,-.1,0),0,44);
      else{
        const back=Math.max(6.3,5.336/width);
        k.look(point(s.x*(k.portrait?.912:.813),back*.301+s.y*.837,s.z-back),point(s.x*(k.portrait?.912:.813),s.y*.837+.388,s.z+19),
          s.roll*.091,57+s.boost*5.3);
        aim(point(s.x,s.y,s.z+Math.min(11,p.z-s.z)),Math.hypot(p.x-s.x,p.y-s.y)<p.r-.5);
        if(s.mode==="running")k.guide(point(p.x,p.y,p.z),body.position);
        if(s.combo)k.burst(s,point(s.x,s.y,s.z+2.041),1.59);
      }
    };
  }
  function flat(ctx,s){
    const p=next(s);
    ctx.lineWidth=.28;ctx.strokeStyle="#8fffe1";ctx.beginPath();ctx.arc(p.x,-p.y,p.r,0,7);ctx.stroke();
    for(let j=0;j<rocks.length;j++){
      const q=rock(j,s.elapsed);
      if(q.z>s.z-2&&q.z-s.z<48){ctx.fillStyle="#eb5113";ctx.beginPath();ctx.arc(q.x,-q.y,q.r,0,7);ctx.fill();}
    }
    ctx.fillStyle="#fff";ctx.fillRect(s.x-1,-s.y-.31,2,.62);
  }
  return {init,step,hud,build,flat,next,rock,limit:55,night:true,mist:[0x0f172d,99,267],
    summary:s=>"정중앙 "+s.perfect+"회  ·  놓침 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
