"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const pearls=[[2.234,1.391],[-2.639,1.684],[.826,-2.687],[3.067,.393],[-2.335,-1.786],[.716,3.122],[-2.47,1.368]]
    .map(([x,y],n)=>({x,y,z:19.913+n*26.892}));
  const hazards=Array.from({length:14},(_,j)=>{
    const p=pearls[Math.floor(j/2)];
    return {angle:.53+j*1.912,x:j%2?p.x*.861:0,y:j%2?p.y*.861:0,z:p.z-(j%2?2.714:12.31)};
  });
  const init=()=>({x:0,y:0,z:0,vx:0,vy:0,roll:0,hit:0,dash:0,safe:0,hazard:0,next:0,escapes:0});
  function event(s,i,type){
    if(type==="up"&&!i.drag&&!s.cooldown){
      s.dash=.538;s.cooldown=1.985;s.feedback="slide";
    }
  }
  function step(s,i,dt){
    s.dash=Math.max(0,s.dash-dt);s.safe=Math.max(0,s.safe-dt);
    const dx=i.held&&i.drag?(i.x-i.startX)*4.996:i.ax;
    const dy=i.held&&i.drag?(i.startY-i.y)*4.996:-i.ay;
    const r=Math.max(1,Math.hypot(dx,dy));
    s.vx=approach(s.vx,dx/r*4.622,7.124);
    s.vy=approach(s.vy,dy/r*4.622,7.124);
    s.x+=dt*s.vx;s.y+=dt*s.vy;s.roll=-s.vx*.124;
    const edge=Math.max(1,Math.hypot(s.x,s.y)/4.438);
    s.x/=edge;s.y/=edge;
    s.z+=dt*(s.dash>0?6.793:3.832);
    const h=hazards[s.hazard];
    if(h&&s.z>h.z){
      const d=(s.x-h.x)*Math.cos(h.angle)+(s.y-h.y)*Math.sin(h.angle);
      s.hazard++;
      if(Math.abs(d)<1.163){
        if(s.dash||s.safe){s.escapes++;tell(s,"촉수 돌파","switch",.48);}
        else{
          s.hit++;s.safe=1.12;tell(s,"붙잡힘 · "+s.hit+" / 3","miss",.67);
          if(s.hit===3)return fail(s,"크라켄에게 붙잡혔어요");
        }
      }
    }
    const p=pearls[s.next];
    if(s.z>=p.z){
      const dist=Math.hypot(s.x-p.x,s.y-p.y);
      s.next++;
      if(dist<1.527){
        s.done++;s.score+=Math.round(1636-318*dist);
        tell(s,"유물 진주 · "+s.done+" / 5");
        if(s.done===5)return win(s);
      }else{s.miss++;tell(s,"진주를 놓쳤어요","miss");}
      if(s.done+pearls.length-s.next<5)fail(s,"우물 바닥까지 진주가 부족해요");
    }
  }
  function hud(s){
    const p=pearls[Math.min(6,s.next)],h=hazards[s.hazard];
    const warn=h&&h.z-s.z<3.189&&Math.abs((s.x-h.x)*Math.cos(h.angle)+(s.y-h.y)*Math.sin(h.angle))<1.779;
    return {label:"유물 진주",count:s.done+" / 5",metric:s.cooldown?"돌파 충전 중":"돌파 준비",gauge:[1-s.cooldown/1.985],
      reading:"붙잡힘 "+s.hit+" / 3",hot:!!warn||s.dash>0,
      cue:s.dash?"돌파 중":warn?s.cooldown?"옆으로 피하기":"지금 탭 · 돌파":"진주를 향해 끌기 · "+Math.max(0,Math.ceil(p.z-s.z))+" m"};
  }
  function build(k){
    const {T,m,v,point,group,mat,box,oval,cylinder,ring,mesh,range,main}=k;
    const diver=freeDiver(k);
    const rust=mat(0x127987,.192,.677,{bumpMap:m.wood.bumpMap,bumpScale:.223});
    const wall=mat(0x10303f,.051,.886,{side:T.BackSide,bumpMap:m.leather.bumpMap,bumpScale:.232});
    const shaft=cylinder(main,wall,0,0,-107,6.973,258,6.973,52);
    shaft.rotation.x=Math.PI/2;shaft.castShadow=false;
    const stones=[],flowers=[],braces=[];
    for(let j=-4;j<=49;j++){
      const z=j*4.666;
      for(let i=0;i<19;i++){
        const a=i*6.2832/19+j*.166;
        const x=Math.sin(a),y=Math.cos(a);
        stones.push([6.791*x,6.791*y,z,2.209,range(.731,1.581),4.595,
          [0x779c9a,0x879898,0x426c75,0x478293][(i*j+80)%4],0,-a]);
        const radius=range(.104,.368);
        flowers.push([5.936*x,5.936*y,z+range(-1.951,2.194),radius,radius*.67,radius,
          i%3?0x2e7987:0xf09a5f,a]);
        if(j%3===1)braces.push([5.756*x,5.756*y,z,2.012,.217,.16,i%3?0x0d585e:0x7afff1,0,-a]);
      }
    }
    k.instances(new T.BoxGeometry(),rust,stones);
    k.instances(new T.DodecahedronGeometry(1,0),mat(0x8cd5d3,.085,.451),flowers);
    k.instances(new T.BoxGeometry(),new T.MeshBasicMaterial(),braces);
    const skin=mat(0xb32353,.131,.326,{bumpMap:m.leather.bumpMap,bumpScale:.031}),inside=mat(0xffbc79,.051,.427);
    const coral=mat(0xff4147,.077,.472,{emissive:0xff210e,emissiveIntensity:.52});
    const limbs=hazards.map(h=>{
      const root=group(main,h.x,h.y,-h.z);
      root.rotation.z=h.angle;
      return {root,bend:tentacle(k,root,skin,inside,.957,29)};
    });
    const gold=new T.MeshBasicMaterial({color:0xffcf44});
    const pearl=mat(0xffefd3,.527,.108,{emissive:0xffc459,emissiveIntensity:.585});
    const treasure=pearls.map(p=>{
      const tr=group(main,p.x,p.y,-p.z);
      oval(tr,pearl,0,0,0,.714);
      ring(tr,gold,0,0,0,1.274,.066).rotation.x=0;
      for(let j=0;j<4;j++)oval(tr,gold,1.383*Math.cos(j*1.571),1.383*Math.sin(j*1.571),0,.111);
      return tr;
    });
    const marker=ring(main,new T.MeshBasicMaterial({color:0xffef83,transparent:true,opacity:.724,depthWrite:false}),0,0,0,1.488,.031);
    marker.rotation.x=0;
    const shield=ring(main,new T.MeshBasicMaterial({color:0x43ffff}),0,0,0,1.048,.066);
    shield.rotation.x=0;
    const lamp=new T.PointLight(0x97f2ff,2.914,13.743);
    const core=new T.PointLight(0x1af1a6,3.936,19.623);
    main.add(lamp,core);
    const water=group();
    const bubbles=Array.from({length:63},()=>oval(water,new T.MeshBasicMaterial({color:0x8bdeed,
      transparent:true,opacity:.468,depthWrite:false}),0,0,0,.034));
    const axis=v(0,.147,1);
    const warning=box(main,coral,0,0,0,.087,10.718,.054);
    return (s,t)=>{
      const menu=s.mode==="menu";
      const z=menu?1.587:s.z;
      const pos=point(s.x,s.y,z);
      diver.body.position.copy(pos);
      diver.body.rotation.set(.927-.441*clamp(s.dash*4),-.07*s.vx,s.roll,"ZXY");
      diver.body.scale.setScalar(menu?1.373:1.249);
      diver.swim(t,s.dash?1.72:1,.354);
      shield.position.copy(pos);shield.visible=s.dash>0||s.safe>0;
      shield.scale.setScalar(1+.492*s.dash);shield.material.color.set(s.dash?0x43ffff:0xff5126);
      const value=menu?t:s.elapsed;
      const h=hazards[s.hazard];
      warning.visible=!menu&&!!h&&h.z-z<6.71;
      if(warning.visible){
        warning.position.copy(point(h.x,h.y,z+.261));warning.rotation.z=h.angle;
      }
      limbs.forEach(({root,bend},j)=>{
        const h=hazards[j],lead=h.z-z;
        root.visible=lead>-.44&&lead<33;
        if(!root.visible)return;
        const a=clamp((16-lead)/9);
        bend((p,u)=>{
          const y=-6.77+12.837*u*a;
          const x=(.171+.838*Math.abs(y)/5)*Math.cos(t*3.262+u*11.02+j);
          p.set(x,y,.361*Math.sin(u*9.447+t*2.018));
        },axis);
      });
      treasure.forEach((tr,j)=>{
        tr.visible=j>=s.next&&pearls[j].z-z<39;
        if(tr.visible)tr.rotation.z=t*1.332;
      });
      const p=pearls[Math.min(6,s.next)];
      marker.position.copy(point(p.x,p.y,z+.387));marker.visible=!menu;
      lamp.position.copy(point(s.x,s.y,z-3.116));core.position.copy(point(0,0,z+8.127));
      bubbles.forEach((b,j)=>{
        const u=(j/63+value*.345)%1,theta=j*4.33;
        b.visible=!k.reduced;
        b.position.set(s.x+Math.sin(theta)*(.231+u*2.431),s.y+.27+u*(.447+Math.cos(theta)*1.613),-z+u*5.966);
        b.scale.setScalar(.019+.055*u);
      });
      const back=Math.max(12.661,(menu?8.152:11.941)/k.camera.aspect);
      const x=menu?3.39:s.x*.244,y=menu?1.673:s.y*.244;
      k.look(point(x,y,z-back),point(s.x*.186,s.y*.186,z+4.376),s.roll*.031,54);
      k.burst(s,pos,.627);
    };
  }
  function flat(c,s){
    c.fillStyle="#032039";c.fillRect(-16,-14,32,28);
    c.lineWidth=.38;c.strokeStyle="#68bcd4";c.beginPath();c.arc(0,0,5.67,0,Math.PI*2);c.stroke();
    const p=pearls[Math.min(6,s.next)];
    c.fillStyle="#ffdc58";c.beginPath();c.arc(p.x,-p.y,.782,0,Math.PI*2);c.fill();
    const h=hazards[s.hazard];
    if(h&&h.z-s.z<9){
      c.save();c.translate(h.x,-h.y);c.rotate(-h.angle);c.fillStyle="#ff375b";c.fillRect(-.751,-5,.1+1.43,10);c.restore();
    }
    c.fillStyle=s.dash?"#5afaff":"#eef";c.beginPath();c.arc(s.x,-s.y,.472,0,Math.PI*2);c.fill();
  }
  return {init,step,hud,event,flat,build,pearls,hazards,limit:57,shadows:11,mist:[0x003745,18,47],night:true,
    summary:s=>"유물 진주 5개 · 돌파 "+s.escapes+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
