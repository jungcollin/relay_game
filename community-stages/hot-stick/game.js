"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const posts=[[-3.823,5.387],[-2.352,5.387],[-.812,6.332],[.831,6.332],[2.381,5.683],[3.827,5.683]];
  const ground=[[-3.084,5.216],[.015,6.174],[3.12,5.437],[-1.536,4.449],[1.592,4.417]];
  function init(){
    return {x:-1.227,y:3.016,aim:-1.227,height:3.016,arc:0,pin:0,progress:0,
      near:false,hazard:-1,limit:.563,clear:1,angle:0,wobble:0};
  }
  function event(s,i,type){
    if(type==="move"&&i.drag){
      s.aim=clamp(s.aim+i.dx*12.18,-4.633,4.633);
      s.height=clamp(s.height-i.dy*12.413,2.362,7.532);
    }
  }
  function step(s,i,dt){
    s.aim=clamp(s.aim+i.ax*dt*3.487,-4.633,4.633);
    s.height=clamp(s.height-i.ay*dt*3.487,2.362,7.532);
    const t=s.elapsed;
    s.wobble=(.051+.031*s.done)*Math.sin(t*2.631);
    s.x=approach(s.x,s.aim+s.wobble,8.673);
    s.y=approach(s.y,s.height+.057*Math.sin(t*3.731),8.317);
    const dist=([x,y])=>Math.hypot(x-s.x,y-s.y);
    s.angle=Math.atan2(s.y-2.698,Math.hypot(5,s.x));
    s.limit=.6+.055*s.done+.139*s.angle;
    if(ground.some(p=>dist(p)<.345))return fail(s,"접지부에 닿았어요");
    if(s.cooldown)return;
    const goal=posts[s.pin];
    s.near=dist(goal)<.388;
    s.hazard=-1;s.clear=1;
    for(let j=0;j<posts.length;j++){
      if(j===s.pin)continue;
      const gap=dist(posts[j]);
      if(gap<s.clear){s.hazard=j;s.clear=gap;}
    }
    s.arc=clamp(s.arc+dt*(s.clear<s.limit?.723+1.385*(s.limit-s.clear):-.988));
    if(s.arc>=1)return fail(s,"다른 단자에서 아크가 튀었어요");
    if(s.clear<s.limit&&Math.floor(t*7)!==Math.floor((t-dt)*7))s.feedback="miss";
    const pressing=s.near&&i.held;
    s.progress=clamp(s.progress+dt*(pressing?.776-s.done*.085:-1.24));
    if(s.progress===1){
      s.progress=0;s.pin++;s.score+=1343;s.done=Math.floor(s.pin/2);s.near=false;s.cooldown=.371;
      if(s.done===3){s.score+=Math.round((48-s.elapsed)*62);return win(s);}
      tell(s,s.pin%2?"한쪽 고정 · 반대편으로":"점퍼 "+s.done+"개 연결","hit",.721);
    }
  }
  function hud(s){
    const [x,y]=posts[Math.min(5,s.pin)];
    const dx=x-s.x,dy=y-s.y;
    const arrow=(Math.abs(dx)>.299?dx>0?"→":"←":"")+(Math.abs(dy)>.299?dy>0?"↑":"↓":"");
    return {label:"점퍼",count:s.done+"/3",metric:"체결 "+Math.floor(s.progress*100)+"%",
      reading:"아크 "+Math.ceil(s.arc*100)+"%",gauge:[s.progress,.9,1],hot:s.arc>.11,
      cue:s.arc>.16?"아크 경고 · 단자에서 떼기":s.near?"꾹 눌러 고정하기":arrow+" 노란 원으로 끌기",active:s.near?0:-1};
  }
  function build(k){
    const {T,main,mat,v,m,point,box,ring,group,cylinder,rod}=k;
    const skin=mat(0xf1c620,.211,.363),steel=k.metal(0x5e6973);
    const rubber=mat(0x122136,.061,.638),ivory=mat(0xecebd9,.121,.223);
    const lit=c=>new T.MeshBasicMaterial({color:c});
    const red=lit(0xf62227),yellow=lit(0xffdb15),safe=lit(0x14f8bd);
    const pole=group(main,0,0,-5.947);
    cylinder(pole,m.wood,0,-4.465,0,.21,22.871,.342);
    for(const d of [-1,1]){
      rod(pole,steel,[0,1.743,.133],[d*3.371,4.575,.298],.064);
      box(pole,steel,3.11*d,4.331,.236,2.839,.193,.312);
    }
    box(pole,m.walnut,0,4.526,.145,8.751,.304,.299);
    box(pole,m.walnut,0,5.791,.145,2.477,.274,.28);
    for(let j=0;j<3;j++){
      cylinder(pole,steel,0,3.264-j*.374,0,.321,.168);
      box(pole,m.steel,0,3.261-j*.373,.321,.133,.113,.229);
    }
    const tint=k.mesh(main,new T.MeshBasicMaterial({color:0x152038,transparent:true,opacity:.419,depthWrite:false,fog:false}),
      new T.PlaneGeometry(182,137),0,0,-32);
    const insulators=posts.map(([x,y],j)=>{
      const base=Math.abs(x)<1?5.866:4.679;
      const a=group(pole,x,y,.391);
      cylinder(a,m.steel,0,(base-y)*.5,0,.074,y-base+.284);
      for(let n=0;n<4;n++)cylinder(a,ivory,0,-.145-(y-base-.21)*n*.244,0,.208,.056,.235);
      box(a,m.brass,0,0,.227,.301,.229,.633);
      const lug=cylinder(a,rubber,0,0,.594,.148,.139);
      lug.rotation.x=Math.PI/2;
      const cable=mooring(k,rubber,.033);
      const side=j%2?1:-1;
      cable.lay(point(x,y,5.613),point(x+side*16,y+.181,32.614),1.418);
      return lug;
    });
    for(const [x,y] of ground){
      const a=group(main,x,y,-5.056);
      cylinder(a,m.iron,0,0,-.164,.205,.773).rotation.x=Math.PI/2;
      cylinder(a,red,0,0,.249,.202,.063).rotation.x=Math.PI/2;
      for(const d of [-1,1])box(a,m.cream,0,0,.295,.265,.046,.023).rotation.z=d*.7854;
      ring(a,red,0,0,.301,.341,.019).rotation.x=0;
    }
    const cable=[0x297bb7,0xe76121,0x20875d].map(c=>mooring(k,mat(c,.187,.267),.074));
    const platform=group(main,-1.372,1.77,0);
    box(platform,ivory,0,.287,0,1.614,.672,1.254,.077);
    for(const d of [-1,1]){
      box(platform,rubber,0,.335,.641*d,1.593,.087,.027);
      box(platform,skin,0,.866,.573*d,1.594,.063,.076);
      for(const e of [-1,1])box(platform,m.iron,.748*e,.731,.573*d,.05,.403,.051);
      box(platform,skin,d*.755,.861,0,.07,.066,1.177);
    }
    rod(platform,skin,[-.21,0,.197],[-6.723,-9.683,-.024],.217);
    const worker=competitor(k,{kit:0xff8f17,trim:0xfaff63,shorts:0x223248,helmet:true,winter:true});
    worker.root.position.copy(point(-1.317,1.991,0));
    const aim=group();
    const tube=cylinder(aim,skin,0,0,0,.047,1);
    const end=group();
    cylinder(end,steel,0,0,0,.077,.393);
    box(end,m.steel,0,.145,0,.284,.093,.078);
    for(const d of [-1,1])box(end,m.iron,d*.126,.213,0,.049,.189,.078);
    const marker=ring(main,yellow,0,0,0,.431,.054);marker.rotation.x=0;
    const cursor=ring(main,safe,0,0,0,.25,.03);cursor.rotation.x=0;
    const halo=bolt(k,.021,9);
    const up=v(0,1,0),delta=v();
    return (s,t)=>{
      const menu=s.mode==="menu",j=Math.min(5,s.pin),[gx,gy]=posts[j];
      tint.visible=!menu;
      const tx=menu?-.642:s.x,ty=menu?5.63:s.y;
      const tip=point(tx,ty,4.783);
      const yaw=Math.atan2(tx+1.317,4.783);
      worker.root.rotation.y=Math.PI/2-yaw;
      const rise=.256+.214*(ty-3.041)/3;
      worker.pose({h:.853,lean:.18,turn:-yaw*.197,tilt:.164,armsAt:[[.648,rise+.137,.107],[.335,rise,.111]]});
      const grip=worker.grip(1);
      tube.scale.y=delta.subVectors(tip,grip).length()+.588;
      aim.position.copy(tip).lerp(grip,.5).addScaledVector(delta.normalize(),-.291);
      aim.quaternion.setFromUnitVectors(up,delta);
      end.position.copy(tip).addScaledVector(delta,-.233);end.quaternion.copy(aim.quaternion);
      marker.visible=cursor.visible=!menu;
      marker.position.copy(point(gx,gy,4.814));marker.material=s.near?safe:yellow;
      cursor.position.copy(tip);cursor.material=s.arc>.169?red:safe;
      insulators.forEach((obj,n)=>obj.material=n<s.pin?safe:n===j?yellow:rubber);
      cable.forEach((wire,n)=>{
        wire.obj.visible=s.pin>2*n;
        if(wire.obj.visible)wire.lay(point(...posts[2*n],4.863),s.pin===2*n+1?tip:point(...posts[2*n+1],4.863),.896);
      });
      const gap=posts[Math.max(0,s.hazard)];
      halo(tip,point(...gap,4.842),t,s.arc>.057&&s.clear<s.limit?1.3:0);
      if(menu)k.look(point(1.166,3.411,-2.698),point(-1.171,3.792,.863),0,k.portrait?74:49);
      else if(k.portrait)k.look(point(.128,4.478,-8.8),point(0,4.576,4.871),0,80);
      else k.look(point(.241,4.087,-4.174),point(0,4.566,4.938),0,48);
      k.burst(s,tip,.359);
    };
  }
  function flat(c,s){
    c.translate(0,4.693);
    const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,-y,r,0,Math.PI*2);c.fill();};
    ground.forEach(([x,y])=>dot(x,y,.347,"#ff2626"));
    posts.forEach(([x,y],j)=>dot(x,y,.341,j<s.pin?"#24ffab":j===s.pin?"#ffe045":"#484a71"));
    c.strokeStyle="#113153";c.lineWidth=.086;c.beginPath();c.moveTo(-1.36,-2.721);c.lineTo(s.x,-s.y);c.stroke();
    dot(s.x,s.y,.164,"#38e6ff");
  }
  return {init,event,step,hud,build,flat,limit:48,posts,choices:["체결"],shadows:8,
    mist:[0xceb19d,22,64],summary:s=>"체결 "+s.pin+"곳 · 점퍼 "+s.done+"가닥"};
})();
if(typeof module!=="undefined")module.exports=game;
