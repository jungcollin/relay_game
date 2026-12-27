"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const bays=[
    {title:"전진",start:[-3.62,-3.793,Math.PI/2],target:[2.43,5.657],width:3.512,length:5.967,
      cars:[[-.836,5.657],[-4.26,5.657],[5.562,5.657],[-3.95,.291]]},
    {title:"후진",start:[3.632,3.903,Math.PI/2],target:[-2.436,-5.68],width:3.178,length:5.751,
      cars:[[-5.601,-5.68],[.738,-5.68],[4.192,-5.68],[4.071,.061]]},
    {title:"평행",start:[.188,6.011,0],target:[3.53,0],width:2.967,length:6.537,
      cars:[[3.53,-5.628],[3.53,5.628],[-3.36,2.305],[-3.36,-4.029]]}
  ];
  const init=()=>place(0);
  function place(round){
    const [x,z,a]=bays[round].start;
    return {x,z,a,speed:0,steer:0,lock:0,distance:0,park:0,brake:true,near:false,angle:0,reset:false,gear:round?-1:1};
  }
  function event(s,i,type){
    if(type!=="down"||s.cooldown)return;
    if(i.choice===0||i.choice===3){
      const lock=i.choice===0?-1:1;
      s.lock=s.lock===lock?0:lock;s.feedback="switch";
    }else if(i.choice<0)s.lock=0;
  }
  // Project both rectangles onto each car's longitudinal and lateral axes.
  function contact(x,z,a,cars){
    const u=Math.sin(a),v=Math.cos(a),w=.896,l=2.043;
    const spanX=w*Math.abs(v)+l*Math.abs(u),spanZ=l*Math.abs(v)+w*Math.abs(u);
    if(Math.abs(x)+spanX>7.115||Math.abs(z)+spanZ>9.165)return true;
    return cars.some(([cx,cz])=>{
      const dx=x-cx,dz=z-cz;
      return Math.abs(dx)<spanX+w&&Math.abs(dz)<spanZ+l&&
        Math.abs(dx*v-dz*u)<spanX+w&&Math.abs(dx*u+dz*v)<spanZ+l;
    });
  }
  function advance(x,z,a,steer,d){
    const turn=d*Math.tan(steer)/2.494;
    return [x+Math.sin(a+turn*.5)*d,z+Math.cos(a+turn*.5)*d,a+turn];
  }
  function step(s,i,dt){
    if(s.cooldown)return;
    if(s.reset){Object.assign(s,place(s.done));return;}
    const bay=bays[s.done];
    const axis=v=>Math.sign(v)*clamp((Math.abs(v)-.118)/.882);
    const throttle=i.drag?axis((i.startY-i.y)*6.125):i.held&&i.choice===1?1:i.held&&i.choice===2?-1:-i.ay;
    const turn=i.drag?axis((i.x-i.startX)*4.64):i.ax||s.lock;
    s.steer=approach(s.steer,turn*.605,11.16);
    s.speed=approach(s.speed,throttle*(throttle>0?3.684:2.941),throttle?3.83:9.935);
    s.brake=!throttle||throttle*s.speed<0;
    if(throttle)s.gear=Math.sign(throttle);
    const d=s.speed*dt;
    const [x,z,a]=advance(s.x,s.z,s.a,s.steer,d);
    if(contact(x,z,a,bay.cars)){
      s.speed=0;s.brake=true;s.miss++;s.park=0;s.reset=true;s.cooldown=1.04;
      if(s.miss===3)return fail(s,"세 번째 접촉 사고가 났어요");
      return tell(s,"접촉 "+s.miss+"/3 · 자리 재도전","miss",1.037);
    }
    Object.assign(s,{x,z,a});s.distance+=d;
    const [tx,tz]=bay.target;
    const sin=Math.abs(Math.sin(a)),cos=Math.abs(Math.cos(a));
    s.angle=Math.asin(sin);
    s.near=Math.abs(x-tx)+cos*.896+sin*2.043<bay.width/2&&
      Math.abs(z-tz)+sin*.896+cos*2.043<bay.length/2&&s.angle<.251;
    s.park=s.near&&Math.abs(s.speed)<.19?s.park+dt:0;
    if(s.park>=.496){
      const error=Math.hypot(x-tx,z-tz)+s.angle*2.51;
      s.score+=2200+Math.max(0,Math.round(784-540*error));
      if(++s.done===3){s.score+=Math.round((84-s.elapsed)*16+(3-s.miss)*274);return win(s);}
      s.reset=true;s.cooldown=1.15;
      tell(s,bay.title+" 성공 · 다음은 "+bays[s.done].title+"주차","ok",1.147);
    }
  }
  const index=s=>Math.min(2,s.done-(s.reset&&s.near?1:0));
  function hud(s){
    const bay=bays[index(s)];
    const direction=s.gear===1?"전진":"후진";
    const cue=s.near?"손 떼고 정지":s.lock?(s.brake?"바퀴 고정 · "+direction+"을 눌러 이동":"같은 화살표로 핸들 풀기"):bay.title==="평행"?"후진하며 오른쪽으로 진입":bay.title+"을 눌러 민트색 칸에 주차";
    return {label:bay.title+"주차",count:s.done+"/3",metric:"접촉 "+s.miss+"/3",reading:direction+" "+Math.round(Math.abs(s.speed)*3.6)+" km/h",
      gauge:[.5+s.steer*.796,.435,.565],cue,hot:s.miss===2,active:[s.lock<0,!s.brake&&s.speed>0,!s.brake&&s.speed<0,s.lock>0]};
  }
  function build(k){
    const {T,main,mat,mesh,v,point,box,group}=k;
    const {tree,lamp,blocks,bake,line}=street(k,22.6);
    const white=0xeaeae4;
    for(const d of [-1,1]){
      for(let j=-9;j<=9;j++)blocks.push([7.29*d,.224,j,.334,.465,.995,j%2?0xe6772a:white]);
      for(let j=-7;j<=7;j++)blocks.push([j,.217,9.369*d,.992,.436,.342,j%2?white:0xd95f25]);
      for(let j=-3;j<=3;j++)blocks.push([2.312*j,.663,9.731*d,.138,1.294,.213,0x39535e]);
      for(const h of [.719,1.246])blocks.push([0,h,9.733*d,14.519,.104,.109,0x2b5467]);
      for(const z of [-7.82,-3.641,4.136,7.906])tree(d*8.734,z);
      for(const z of [-6.22,0,6.22])lamp(7.752*d,z,-d);
      for(let j=-17;j<=17;j++)line(j*.394,8.936*d,.135,.444,0xffad32,-d*.643);
      line(d*6.967,0,.088,17.667);
    }
    // Give the rooftop an actual drop and lower streets on both sides.
    blocks.push([0,-9.041,0,22.52,18.078,22.52,0x616572],[0,-18.051,0,162,.137,132,0x333948]);
    for(const d of [-1,1]){
      blocks.push([11.11*d,.17,0,.27,.489,22.6,0xe8d2c3],[0,.17,11.131*d,22.6,.489,.27,0xe8d2c3]);
      for(let i=-7;i<=7;i++){
        blocks.push([15.694*d,-17.955,i*2.95,.172,.014,1.492,0xffd357]);
        for(let j=0;j<3;j++){
          const x=(22.87+10.672*j)*d,z=i*8.98,h=k.range(-13,-5.462);
          blocks.push([x,h*.5-9,z,9.613,18+h,8.432,[0xbb6144,0xe9c989,0x848983][j]],
            [x,h,z,9.803,.336,8.535,0x6f6564],[x+d*2.62,h+.75,z+1.33,2.143,1.456,2.542,0xac9f8f]);
          for(const side of [-1,1])blocks.push([x+4.706*side,h+.236,z,.229,.65,8.474,0xd5966b],
            [x,h+.236,z+4.136*side,9.795,.659,.233,0xd5966b]);
          for(let r=0;r<4;r++)for(const sign of [-1,1])blocks.push([x-4.844*d,h-1.469-r*2.619,z+sign*1.477,.089,1.53,1.859,0x273f59]);
        }
      }
    }
    bake();
    const driver=coupe(k,0xff6c0f,true);
    const others=[0x3c78a5,0x922f4e,0xdfd6bf,0x255755].map(c=>coupe(k,c));
    const green=new T.MeshBasicMaterial({color:0x32ffbb});
    const arrow=new T.MeshBasicMaterial({color:0xfafff7});
    const pad=group();
    const spot=box(pad,mat(0x148268,.095,.452),0,.025,0,1,.019,1);
    const border=group(pad);
    const markers=group();
    for(const d of [-1,1]){
      box(border,green,d*.5,.042,0,.049,.022,1.016);
      box(border,green,0,.044,d*.5,1,.022,.026);
      box(pad,arrow,d*.309,.063,-.624,.196,.036,.916).rotation.y=d*.839;
      box(driver.root,arrow,d*.198,.954,-1.498,.083,.036,.49).rotation.y=d*.956;
    }
    for(let j=-3;j<=3;j++){
      const frame=group(markers,j*3.125,0,0);
      for(const d of [-1,1])box(frame,k.m.cream,1.523*d,.016,0,.061,.021,5.311);
    }
    const dots=Array.from({length:16},()=>mesh(main,arrow,new T.CylinderGeometry(.082,.082,.025,8)));
    const red=new T.MeshBasicMaterial({color:0xff5027});
    let last=-1;
    return (s,t)=>{
      const n=index(s),bay=bays[n],menu=s.mode==="menu";
      if(last!==n){
        last=n;
        const [tx,tz]=bay.target;
        pad.position.copy(point(tx,0,tz));
        spot.scale.set(bay.width,.019,bay.length);border.scale.set(bay.width,1,bay.length);
        markers.visible=n!==2;markers.position.copy(point(tx,0,tz));
        others.forEach((car,j)=>car.pose(...bay.cars[j],j%2?Math.PI:0,0));
      }
      driver.pose(s.x,s.z,s.a,s.distance,s.steer,s.brake,s.speed*s.steer*.012);
      let x=s.x,z=s.z,a=s.a,blocked=false;
      for(let j=0;j<dots.length;j++){
        [x,z,a]=advance(x,z,a,s.steer,s.gear*.478);
        const dot=dots[j];
        dot.visible=!menu&&!s.near&&!blocked&&j>=3;
        blocked=contact(x,z,a,bay.cars);
        dot.material=blocked?red:arrow;
        dot.position.copy(point(x,.103,z));dot.scale.setScalar(blocked?2.18:1.227);
      }
      if(menu){
        const camera=point(s.x+4.89,2.492,s.z-3.431);
        k.look(camera,point(s.x+.134,1.062,s.z),0,k.portrait?82:48);
      }else if(s.mode==="cleared")k.look(point(s.x-4.98,3.96,s.z+3.91),point(s.x,1.049,s.z),0,k.portrait?78:48);
      else{
        const zoom=k.portrait?Math.max(22.6,10.59/k.camera.aspect):21.08;
        k.look(point(0,zoom,-zoom*.224),point(0,0,-.342),0,k.portrait?75:66);
      }
      k.burst(s,point(s.x,1.107,s.z),.752);
    };
  }
  function flat(c,s){
    const bay=bays[index(s)];
    c.scale(.622,.622);
    c.fillStyle="#31394a";c.fillRect(-7.116,-9.165,14.232,18.33);
    c.fillStyle="#1d9679";c.fillRect(bay.target[0]-bay.width/2,-bay.target[1]-bay.length/2,bay.width,bay.length);
    const car=(x,z,a,color)=>{
      c.save();c.translate(x,-z);c.rotate(a);c.fillStyle=color;c.fillRect(-.89,-2,1.78,4);
      c.fillStyle="#173652";c.fillRect(-.72,-1.157,1.44,.698);
      c.fillStyle="#fff";c.fillRect(-.742,-1.94,1.487,.24);c.restore();
    };
    for(const [x,z] of bay.cars)car(x,z,0,"#8194ac");
    car(s.x,s.z,s.a,"#ff8613");
  }
  return {init,event,step,hud,build,flat,choices:["↶ 왼쪽","전진","후진","오른쪽 ↷"],limit:84,
    sun:0xffd5a2,shadows:12,mist:[0xdcafb2,27,66],summary:s=>"주차 "+s.done+"회 · 접촉 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
