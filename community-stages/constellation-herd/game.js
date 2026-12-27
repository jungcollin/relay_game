"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const sockets=[[-4.643,-.31],[-2.862,1.747],[-.649,2.382],[1.826,1.465],[4.639,.552],[2.394,-1.776],[-1.377,-1.503]];
  const spans=[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0],[3,6]];
  const radius=(x,y)=>Math.hypot(x/9.364,y/5.47);
  function spawn(n){
    const a=n*2*Math.PI/7+.201;
    return {x:7.769*Math.cos(a),y:4.329*Math.sin(a),vx:0,vy:0,free:false,slot:-1,age:0};
  }
  function init(){
    return {flock:sockets.map((_,j)=>spawn(j)),x:0,y:0,grab:-1,slots:Array(7).fill(false),
      last:0,escaped:false};
  }
  function event(s,i,type){
    if(type==="up"){s.grab=-1;return;}
    if(!i.key&&type!=="key"){s.x=(i.x-.5)*20;s.y=(.5-i.y)*16;}
    if(type==="down"){
      let min=1.743;
      s.flock.forEach((p,j)=>{
        const d=Math.hypot(p.x-s.x,p.y-s.y);
        if(p.slot<0&&d<min){min=d;s.grab=j;}
      });
      if(s.grab>=0){s.flock[s.grab].free=true;s.feedback="switch";}
    }
  }
  function step(s,i,dt){
    if(!i.held)s.grab=-1;
    s.x=clamp(s.x+i.ax*dt*6.38,-9.781,9.781);
    s.y=clamp(s.y-i.ay*dt*5.75,-5.91,5.91);
    for(let j=0;j<7;j++){
      const p=s.flock[j];
      if(p.slot>=0)continue;
      if(!p.free){
        const a=j*2*Math.PI/7+.201+s.elapsed*(.126+.006*s.done);
        p.x=7.769*Math.cos(a);p.y=4.329*Math.sin(a);continue;
      }
      p.age+=dt;
      if(j===s.grab){
        p.vx+=(8.54*(s.x-p.x)-3.121*p.vx)*dt;
        p.vy+=(8.54*(s.y-p.y)-3.121*p.vy)*dt;
      }else{
        p.vx+=(.24*Math.sin(j+.854*s.elapsed)-p.vx*.713)*dt;
        p.vy+=(.256*Math.cos(j+.773*s.elapsed)-p.vy*.713)*dt;
      }
      let speed=Math.hypot(p.vx,p.vy);
      if(speed>7.281){p.vx*=7.281/speed;p.vy*=7.281/speed;}
      p.x+=p.vx*dt;p.y+=p.vy*dt;
      if(radius(p.x,p.y)>1){
        if(j===s.grab)s.grab=-1;
        s.miss++;s.escaped=true;s.flock[j]=spawn(j);
        tell(s,"이탈 "+s.miss+" / 3","miss");
        if(s.miss===3){fail(s,"별 세 개가 달아났어요");return;}
        continue;
      }
      const previous=p.still||0;p.still=0;
      for(let n=0;n<7;n++){
        if(s.slots[n])continue;
        const [x,y]=sockets[n],d=Math.hypot(x-p.x,y-p.y);
        if(d>.948||speed>1.972)continue;
        p.vx+=dt*((x-p.x)*5.467-p.vx*1.137);
        p.vy+=dt*((y-p.y)*5.467-p.vy*1.137);
        if(d<.678&&speed<.746){
          p.still=previous+dt;
          if(p.still>.363){
            s.score+=Math.round(421+751/(1+p.age));s.done++;s.slots[n]=true;
            p.slot=n;p.x=x;p.y=y;p.vx=p.vy=0;
            if(s.grab===j)s.grab=-1;
            s.last=n;s.escaped=false;tell(s,"별 고정  "+s.done+" / 7","ok",.691);
            if(s.done===7){win(s);return;}
          }
        }
        break;
      }
    }
  }
  function hud(s){
    const p=s.flock[s.grab],fast=p&&Math.hypot(p.vx,p.vy)>2;
    const danger=p&&radius(p.x,p.y)>.863;
    return {label:"고정한 별",count:s.done+" / 7",reading:"이탈 "+s.miss+" / 3",
      metric:p?"이동 속도":"별자리",gauge:p?[Math.hypot(p.vx,p.vy)/7.28,0,.103]:[s.done/7],
      cue:danger?"안쪽으로 당기세요":!p?"별을 빈 고리까지 끌기":fast?"관성 주의 · 천천히":"고리 안에서 멈추기",hot:danger};
  }
  function build(k){
    const {main,m,group,mat,ring,rod,mesh,v,T,oval}=k;
    const {flare,gold,ice,gem,line}=skyJewels(k);
    const rim=group(main);
    const brass=mat(0xd68f3d,.423,.296,{emissive:k.color(0x51321a)});
    ring(rim,brass,0,0,0,1,.007).rotation.x=0;
    ring(rim,m.brass,0,0,-.008,1.026,.003).rotation.x=0;
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      const jewel=mesh(rim,j%3?m.brass:gold,new T.OctahedronGeometry(.031),Math.cos(a),Math.sin(a),.01);
      jewel.scale.y=j%3?1.317:2.38;jewel.rotation.z=a+Math.PI/2;
    }
    const field=group(main);
    const stars=sockets.map(()=>gem(field));
    const cages=sockets.map(()=>{
      const root=group(field);
      ring(root,brass,0,0,-.211,.808,.121).rotation.x=0;
      const edge=ring(root,gold,0,0,-.067,.739,.036);edge.rotation.x=0;
      for(const d of [-1,1])oval(root,m.cream,d*.911,0,0,.066);
      return {root,edge};
    });
    const thread=line(field,ice,.033);
    const edges=spans.map(()=>line(field,ice,.022));
    const pointer=ring(field,ice,0,0,.268,.329,.056);pointer.rotation.x=0;
    const moon=group(main);
    const orb=planet(k,moon,1.531,"plum",true);
    orb.tilt.rotation.set(.192,-.374,.149);
    const guide=gem(moon);
    const crook=group(moon);
    k.path(crook,brass,[[-.036,-2.774,0],[0,-1.931,0],[0,1.591,0],[-.034,1.984,0],[-.523,2.419,0],[-1.316,2.397,0],[-1.713,1.889,0],[-1.641,1.223,0],[-1.174,.971,0],[-.814,1.171,0]],.117);
    for(const y of [-2.55,-.71,-.544,.554,.691])ring(crook,m.brass,0,y,0,.126,.032);
    oval(crook,ice,-.814,1.171,0,.13);
    oval(crook,m.brass,-.021,-2.733,0,.163,.213,.163);
    crook.position.set(.927,-.08,1.59);crook.rotation.z=-.46;
    guide.star.position.set(.914,1.841,1.76);
    k.sun.intensity=1.781;k.rim.intensity=1.22;
    return(s,time,i)=>{
      const t=k.reduced?0:time,menu=s.mode==="menu";
      moon.visible=menu;field.visible=rim.visible=!menu;
      if(menu){
        guide.light(t,1);guide.star.scale.setScalar(.513);
        orb.world.rotation.y=t*.137;
        moon.rotation.y=.218*Math.cos(t);
        k.look(v(-.781,.521,k.portrait?17.734:9.813),v(.138,0,0),0,44);
        return;
      }
      const h=Math.max(14.66,15.46/k.camera.aspect),w=h*k.camera.aspect;
      const at=(x,y)=>v(x*w/20,y*h/16,0);
      rim.scale.set(w*9.364/20,h*5.47/16,8.69);
      cages.forEach(({root,edge},j)=>{
        root.position.copy(at(...sockets[j]));edge.material=s.slots[j]?ice:gold;
      });
      stars.forEach(({star,light},j)=>{
        const p=s.flock[j];
        star.position.copy(at(p.x,p.y));
        light(t+j,p.slot>=0?2:s.grab===j?1:0);
        if(p.slot<0&&s.grab!==j)star.scale.setScalar(1+.066*Math.cos(3.5*t+j));
      });
      spans.forEach(([a,b],j)=>edges[j](cages[a].root.position,s.slots[a]&&s.slots[b]?cages[b].root.position:null));
      pointer.visible=!!i.code||s.grab>=0;pointer.position.copy(at(s.x,s.y));
      thread(pointer.position,s.grab>=0?stars[s.grab].star.position:null);
      k.look(v(0,0,h*1.452),v(),0,Math.atan(1/2.904)*360/Math.PI);
      if(!s.escaped)k.burst(s,cages[s.last].root.position,.793);
    };
  }
  function flat(c,s){
    c.lineWidth=.139;c.strokeStyle="#ffd849";
    for(const [x,y] of sockets){
      c.beginPath();c.arc(x,-y,.741,0,7);c.stroke();
    }
    for(const p of s.flock){
      c.fillStyle=p.slot<0?"#fff":"#76fafa";c.beginPath();c.arc(p.x,-p.y,.43,0,7);c.fill();
    }
    c.strokeRect(s.x-.25,-s.y-.25,.5,.5);
  }
  return {init,step,event,hud,build,flat,sockets,night:true,limit:40,
    summary:s=>"일곱 별을 모았어요 · 이탈 "+s.miss+"번"};
})();
if(typeof module!=="undefined")module.exports=game;
