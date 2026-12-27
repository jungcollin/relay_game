"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const rail=[[0,0],[-3.56,4.823],[-3.93,10.69],[2.42,13.524],[3.984,19.723],[-2.692,22.691],[-3.648,28.613]];
  const antennas=[[.031,6.291],[-.936,15.719],[1.173,24.759]];
  const reach=8.642;
  const target=s=>rail[Math.min(s.anchor+1,rail.length-1)];
  const dist=(s,[x,y])=>Math.hypot(x-s.x,y-s.y);
  function init(){
    return {x:0,y:0,vx:0,vy:0,anchor:0,length:0,work:0,wrap:0,grip:false};
  }
  function event(s,i,type){
    if(type!=="up"||i.drag||i.hold>.32||s.anchor%2)return;
    if(dist(s,target(s))>1.473){tell(s,"노란 고리에 더 가까이","switch",.64);return;}
    s.anchor++;s.score+=172;
    tell(s,"안전줄 연결","ok",.904);
  }
  function segmentDistance(a,b,x,y){
    const dx=b[0]-a[0],dy=b[1]-a[1];
    const t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1));
    return Math.hypot(a[0]+t*dx-x,a[1]+t*dy-y);
  }
  function step(s,i,dt){
    let dx=i.ax,dy=-i.ay;
    if(i.drag){
      dx=(i.x-i.startX)*6.9;dy=(i.startY-i.y)*6.9;
    }
    const norm=Math.max(1,Math.hypot(dx,dy));
    const a=rail[s.anchor],b=target(s);
    const near=dist(s,b)<1.336;
    s.grip=i.held&&!i.drag&&i.hold>.226&&segmentDistance(a,b,s.x,s.y)<1.433;
    if(s.grip){
      s.vx=0;s.vy=0;
      if(near){s.x=approach(s.x,b[0],4);s.y=approach(s.y,b[1],4);}
    }else{
      s.vx=approach(s.vx,1.828*dx/norm,3.84);s.vy=approach(s.vy,1.828*dy/norm,3.84);
      s.x=clamp(s.x+s.vx*dt,-7.47,7.47);
      s.y=clamp(s.y+s.vy*dt,-2,31.4);
    }
    s.length=dist(s,a);
    const snagged=antennas.some(([x,y])=>segmentDistance(a,[s.x,s.y],x,y)<1.186);
    s.wrap=clamp(s.wrap+(snagged?.785:-1.663)*dt);
    if(s.wrap>=1){fail(s,"안전줄이 안테나에 감겼어요");return;}
    if(s.length>reach){fail(s,"고리를 옮기기 전에 줄이 끊어졌어요");return;}
    if(s.anchor%2&&near&&s.grip){
      s.work+=dt;
      if(s.work>2.064){
        s.done++;s.anchor++;s.work=0;s.score+=879;
        tell(s,"패널 교체 "+s.done+" / 3","ok",1.099);
        if(s.done===3)win(s);
      }
    }else s.work=Math.max(0,s.work-dt*.551);
  }
  function hud(s){
    const working=s.anchor%2===1,d=dist(s,target(s)),near=d<(working?1.336:1.473);
    const warn=s.wrap>0||s.length>7.586;
    const cue=warn?s.wrap?"안테나 피해 복귀":"줄 끝 · 뒤로 이동":near?
      working?"길게 눌러 교체":"짧게 탭해 연결":working?"다음 판으로 끌어 이동하세요":"노란 고리로 끌어 이동하세요";
    return {label:"패널 교체",count:s.done+" / 3",cue,hot:!!warn||near,
      metric:warn&&s.wrap?"감김":s.work?"조임":"안전줄",
      reading:s.wrap?Math.round(s.wrap*100)+"%":s.work?Math.round(s.work/2.064*100)+"%":s.length.toFixed(1)+" / 8.6 m",
      gauge:[s.wrap||s.work/2.064||s.length/reach]};
  }
  function build(k){
    const {T,main,group,rod,box,ring,oval,lathe,v,cylinder,mat,m}=k;
    const {panel,truss,habitat,green,danger,amber,pallor}=stationParts(k);
    const eva=spaceSuit(k,0x2264c8),flare=starGlow(k);
    const deck=group(main);
    const gray=mat(0x343955,.31,.559);
    const gold=new T.MeshBasicMaterial({color:k.color(0xffe341)});
    const cyan=new T.MeshBasicMaterial({color:k.color(0x65fcff)});
    for(let j=0;j<4;j++){
      const y=j*10.26;
      habitat(deck,0,y,-3.71,3.16,9.382);
      truss(deck,0,y,-4.389,38,2.121,19);
      for(const d of [-1,1]){
        const array=group(deck,13*d,y,-4.2);
        array.rotation.set(-.383,.153*d,0);
        for(let a=0;a<2;a++)for(const h of [-1,1])panel(array,3.635*a*d,2.367*h,0,3.41,4.406);
        const duct=habitat(deck,d*3.822,y,-2.483,1.41,8.73);
        duct.rotation.y=j*.12;
        for(let n=0;n<6;n++){
          box(deck,j%2?m.steel:pallor,4.539*d,y+(n-2.5)*1.62,-.917,1.392,1.48,.206,.072);
          box(deck,m.iron,4.682*d,y+(n-2.5)*1.62,-.788,.76,.772,.053);
        }
      }
    }
    batchRigid(deck);
    const sensors=antennas.map(([x,y])=>{
      const mast=group(deck,x,y,.033);
      const dish=group(mast,0,0,.861);dish.rotation.x=1.346;
      cylinder(dish,m.iron,0,-.631,0,.224,2.186);
      lathe(dish,pallor,0,0,0,[[.02,0],[.667,.072],[1.145,.312],[1.145,.448],[.761,.257],[.02,.071]]);
      cylinder(dish,m.steel,0,.817,0,.067,1.714);
      for(let j=0;j<3;j++){
        const a=2*j*Math.PI/3;
        rod(dish,m.steel,[1.086*Math.sin(a),.374,1.086*Math.cos(a)],[0,1.598,0],.031);
      }
      oval(dish,danger,0,1.726,0,.164);
      ring(mast,danger,0,0,.556,1.227,.059).rotation.x=0;
      return dish;
    });
    const anchors=rail.map(([x,y],j)=>{
      const part=group(deck,x,y,.054),service=j&&j%2===0;
      if(j){
        const [u,w]=rail[j-1];
        rod(deck,gray,[u,w,-.453],[x,y,-.453],.493);
        rod(deck,m.steel,[u,w,.122],[x,y,.122],.097);
        for(let step=1;step<6;step++){
          const gap=step/6;
          const hook=group(deck,lerp(x,u,gap),lerp(y,w,gap),.212);
          hook.rotation.z=Math.atan2(y-w,x-u);
          box(hook,amber,0,0,0,.236,.333,.071);
        }
      }
      const module=group(part);
      if(service){
        box(module,gray,0,0,-.264,3.757,2.841,.498,.134);
        panel(module,0,0,.061,3.424,2.381);
        panel(module,0,0,-.559,3.424,2.381);
        for(let w=0;w<3;w++){
          const fault=box(module,danger,w*.411-.467,w*.486-.421,.269,.648,.059,.044);
          fault.rotation.z=w===1?1.79:.569;
        }
        box(module,green,0,-1.227,-.68,3.49,.113,.118);
        for(let n=-1;n<=1;n++)box(module,pallor,1.469*n,0,.18,.087,2.438,.098);
      }else{
        box(part,m.iron,0,0,-.081,1.79,1.81,.341,.157);
        ring(part,m.steel,0,0,.214,.689,.161).rotation.x=0;
        box(part,amber,0,0,.365,.523,.14,.132);
        box(part,amber,0,0,.365,.134,.523,.132);
      }
      const signal=ring(part,gold,0,0,.352,service?1.656:1.035,.084);signal.rotation.x=0;
      const beacon=flare(part,service?0x4dfff8:0xffbd2a,4);
      beacon.position.z=.392;
      return {part,module,signal,beacon};
    });
    const links=Array.from({length:18},(_,j)=>cylinder(deck,j%4?gold:m.iron,0,0,0,.062,1,.062,7));
    const up=v(0,1,0);
    const pointLight=new T.PointLight(0xe1e1ff,1.1,3.96);main.add(pointLight);
    const edge=new T.DirectionalLight(0x99bcff,.761);edge.position.set(2,3,-4);k.scene.add(edge);
    k.sun.intensity=1.127;k.skyLight.intensity=.473;
    return(s,time)=>{
      const t=k.reduced?0:time,menu=s.mode==="menu";
      const [x,y]=target(s),a=rail[s.anchor];
      const progress=s.work/2.064;
      const actor=eva.root;
      actor.scale.setScalar(menu?1:.741);
      actor.position.set(menu?0:s.x,menu?.136*Math.sin(t):s.y-1.031*progress,
        menu?2.391:1.753+.088*Math.sin(t*1.637));
      actor.rotation.set(menu?-.086:.343,menu?-.519:Math.PI-.237+s.vx*.273,menu?.267:clamp(-s.vx*.347,-.467,.467),"YXZ");
      eva.pose(t,s.grip?.97:0,Math.hypot(s.vx,s.vy)*.361);
      pointLight.position.copy(actor.position).add(v(.5,1.71,1.339));
      deck.position.set(menu?4.35:0,0,menu?-4.721:0);deck.rotation.z=menu?-.36:0;
      sensors.forEach((dish,j)=>dish.rotation.y=t*.61+j);
      anchors.forEach(({module,signal,beacon},j)=>{
        const current=j===s.anchor+1;
        const done=j<=s.anchor;
        signal.visible=current||done;
        signal.material=done?green:j%2?gold:cyan;
        signal.scale.setScalar(current?1.034+.107*Math.sin(t*4):.796);
        beacon.visible=current;beacon.material.opacity=.64+.244*Math.sin(3*t);
        const flip=clamp(progress*1.5-.213);
        module.rotation.y=!j||j%2?0:current?flip*Math.PI:done?Math.PI:0;
        if(j&&j%2===0)signal.position.z=done?.836:.412;
      });
      let prev=v(a[0],a[1],.391);
      if(menu){deck.updateWorldMatrix(true,false);actor.updateWorldMatrix(true,false);}
      const end=menu?deck.worldToLocal(actor.localToWorld(v(.416,-.176,-.323))):actor.position.clone().add(v(.173,-.194,.227));
      links.forEach((o,j)=>{
        const u=(j+1)/links.length;
        const p=v(a[0],a[1],.391).lerp(end,u);
        p.z+=Math.sin(u*Math.PI)*(s.grip?.156:.49);
        p.y-=Math.sin(u*Math.PI)*(.137+.044*Math.sin(t));
        o.position.copy(prev).lerp(p,.5);
        o.scale.y=p.distanceTo(prev)+.02;
        o.quaternion.setFromUnitVectors(up,prev.sub(p).normalize());
        o.material=s.wrap||s.length>7.55?danger:j%4?gold:m.iron;
        prev=p;
      });
      if(menu)k.look(v(.631,1.251,k.portrait?13.471:8.774),v(0,.016,2.314),0,41);
      else{
        const d=Math.max(19.767,15.947/k.camera.aspect);
        const cy=s.y+1.939;
        k.look(v(1.543+s.x*.321,cy-2.979,d),v(s.x*.271,cy,0),0,44);
        if(s.mode==="running")k.guide(v(x,y,.681),actor.position);
        k.burst(s,v(a[0],a[1],.56),.712);
      }
    };
  }
  function flat(c,s){
    c.translate(0,s.y+1.831);
    c.beginPath();
    for(const [x,y] of rail)c.lineTo(x,-y);
    c.lineWidth=.217;c.strokeStyle="#fff";c.stroke();
    for(const [x,y] of antennas){
      c.fillStyle="#ff6345";c.beginPath();c.arc(x,-y,1.186,0,7);c.fill();
    }
    const [x,y]=target(s);
    c.strokeStyle="#fc4";c.beginPath();c.arc(x,-y,1.43,0,7);c.stroke();
    c.fillStyle="#54ffff";c.fillRect(s.x-.55,-s.y-.55,1.1,1.1);
  }
  return {init,step,event,hud,build,flat,target,limit:50,night:true,mist:[0x18234c,77,187],
    summary:s=>"외부 패널 세 장 교체"};
})();
if(typeof module!=="undefined")module.exports=game;
