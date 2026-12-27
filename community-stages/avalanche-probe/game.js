"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const rubble=[[-1.996,7.039,3.813],[3.187,15.467,3.783],[-7.481,17.466,2.141],[8.173,6.351,1.559]];
  const floor=(x,z)=>.0857*z+.068*Math.sin(.97*x+.284*z)+.104*Math.cos(z*.886-.381*x);
  function init(seed=Math.floor(877737*Math.random())){
    const victim={x:seed%14-6,z:24+Math.floor(seed/14)%6};
    return {victim,x:0,z:0,vx:0,vz:0,walk:0,yaw:0,air:1,pulse:0,dist:Math.hypot(victim.x,victim.z),
      grid:false,blocked:false,angle:Math.atan2(victim.x,victim.z),mark:0,probes:[],contact:false,probe:0,gx:0,gz:0,signal:""};
  }
  function event(s,i,type){
    if(type!=="up"||i.drag||s.contact||s.cooldown)return;
    s.vx=s.vz=0;s.probe=1;s.feedback="hit";s.cooldown=.842;
    s.gx=Math.round(s.x);s.gz=Math.round(s.z);
  }
  function step(s,i,dt){
    const v=s.victim;
    if(s.contact){
      s.mark=clamp(s.mark+(i.held?1:-.385)*dt*.716);
      if(s.mark>=1){s.done++;s.score=Math.round(s.air*4462)+1900+(6-s.miss)*437;win(s);}
      return;
    }
    const x=i.drag?(i.x-i.startX)*5.417:i.ax,z=i.drag?(i.startY-i.y)*5.417:-i.ay;
    const speed=(s.cooldown?0:s.grid?1.183:2.093)/Math.max(1,Math.hypot(x,z));
    s.vx=approach(s.vx,x*speed,8.479);s.vz=approach(s.vz,z*speed,8.479);
    const prior=[s.x,s.z];
    s.x=clamp(s.x+s.vx*dt,-10.5,10.5);s.z=clamp(s.z+s.vz*dt,-1,33);
    s.blocked=false;
    for(const [px,pz,r] of rubble){
      const dx=s.x-px,dz=s.z-pz,d=Math.hypot(dx,dz);
      if(d>=r)continue;
      s.blocked=true;s.x=px+dx*r/d;s.z=pz+dz*r/d;
    }
    s.walk+=Math.hypot(s.x-prior[0],s.z-prior[1]);
    const dx=v.x-s.x,dz=v.z-s.z;
    s.dist=Math.hypot(dx,dz);s.grid=s.dist<4.149;
    s.angle=Math.atan2(dx,dz);
    if(Math.hypot(x,z)>.17)s.yaw=Math.atan2(x,z);
    if(!s.probe){s.gx=Math.round(s.x);s.gz=Math.round(s.z);}
    const rate=s.blocked?1.79:s.grid?.832:1.138;
    s.air=clamp(s.air-dt*rate/48);
    if(!s.air)return fail(s,"매몰자의 공기가 다 떨어졌어요");
    s.pulse-=dt;
    if(s.pulse<=0){
      s.pulse=.326+Math.min(18,s.dist)*.056;
      if(!s.cooldown)s.feedback=526+861/(1+s.dist*.254);
    }
    if(!s.probe)return;
    const old=s.probe;s.probe=clamp(s.probe-dt*1.186);
    if(old>.468&&s.probe<=.468){
      const u=v.x-s.gx,w=v.z-s.gz;
      s.probes.push({x:s.gx,z:s.gz});
      if(!u&&!w){
        s.contact=true;s.x=s.gx;s.z=s.gz;
        tell(s,"탐침 접촉 · 깃발 설치","ok",.846);return;
      }
      s.air-=.031;
      if(++s.miss>=6)return fail(s,"탐침 여섯 번이 모두 빗나갔어요");
      s.signal=s.grid?(u>0?"오른쪽 ":u<0?"왼쪽 ":"")+(w>0?"위":w<0?"아래":"")+" 쪽": "비콘을 따라 더 가까이";
      tell(s,s.signal,"switch",1.216);
    }
  }
  function hud(s){
    const d=s.grid?"근접":s.dist.toFixed(1)+" m";
    const dx=s.victim.x-s.gx,dz=s.victim.z-s.gz;
    const cue=s.contact?"길게 눌러 깃발 꽂기":s.blocked?"바위 옆으로 돌아가기":
      s.cooldown?"탐침 중":s.grid?dx===0&&dz===0?"여기서 탭해 확인하세요":"칸 위에서 탭해 확인하세요":
      "신호 "+["↑","↗","→","↘","↓","↙","←","↖"][(Math.round(s.angle*4/Math.PI)+8)%8]+" · 이 방향으로 끌기";
    return {label:"비콘",count:s.contact?"접촉":d,cue,hot:s.contact||s.grid&&!dx&&!dz,
      metric:s.contact?"깃발 설치":"공기 "+Math.ceil(s.air*100)+"%",reading:"헛탐침 "+s.miss+"/6",gauge:[s.contact?s.mark:s.air]};
  }
  function build(k){
    const {main,m,T,box,group,cylinder,ring,range,point}=k;
    const ridge=alpineTerrain(k),wind=spindrift(k,1054),walk=alpineGuide(k);
    ridge.slope(floor,97,-35,82,.788);
    const camp=expeditionCamp(k);
    for(const [x,z,r] of rubble){
      const y=floor(x,z);
      ridge.boulder(x,y-.139,z,r*1.033,r*.698,r*.911);
      for(let j=0;j<11;j++){
        const a=j*2.4;
        ridge.boulder(x+Math.cos(a)*.827*r,y,z+Math.sin(a)*.827*r,r*.242,r*range(.121,.343),r*.284);
      }
    }
    for(let j=0;j<387;j++){
      const d=j%2?1:-1,z=range(-3,62),x=range(z>39?0:12,42)*d;
      const y=floor(x,z);
      if(j%3===0){
        const size=range(1.11,4.218);
        ridge.boulder(x,y-.46,z,size,size*range(.548,1.514),size);
      }else ridge.pine(x,y,z,range(3.442,10.412));
    }
    for(let j=0;j<194;j++){
      const x=range(-11,11),z=range(-2,37),r=range(.067,.311);
      ridge.boulder(x,floor(x,z)-r*.396,z,r,r*.817,r);
    }
    ridge.bake();
    for(const d of [-1,1])for(let j=0;j<9;j++){
      const x=10.843*d,z=j*4;
      camp.flag(x,z).position.y=floor(x,z);
    }
    for(const d of [-1,1]){
      const x=2.421*d;
      camp.crate(x,.937,d*.167).position.y=floor(x,.937);
    }
    const mint=new T.MeshBasicMaterial({color:0x00ebbc});
    const orange=new T.MeshBasicMaterial({color:0xff7b09});
    const navy=new T.MeshBasicMaterial({color:0x0a2345});
    const grid=new T.GridHelper(6,6,0x062041,0x0c2848);
    grid.rotation.x=.086;
    for(let j=-3;j<=3;j++)for(let l=-3;l<=3;l++)cylinder(grid,navy,j,.021,l,.036,.024);
    const aim=group(),dia=ring(aim,mint,0,0,0,.421,.056);
    ring(aim,navy,0,0,0,.509,.045);
    main.add(grid);
    const cursor=group();
    const indicator=group();indicator.scale.setScalar(1.284);
    box(indicator,navy,0,.007,0,.874,.136,.625,.092);
    const led=group(indicator,0,.098,0);
    for(const d of [-1,1])box(led,mint,d*.092,.027,-.069,.254,.053,.091).rotation.y=-d*.724;
    box(led,mint,0,.027,.041,.094,.068,.241);
    const ping=ring(cursor,mint,0,.063,0,1,.021);
    const holes=Array.from({length:6},()=>{
      const base=group();
      cylinder(base,navy,0,0,0,.156,.084);
      ring(base,orange,0,.065,0,.177,.035);
      return base;
    });
    const marker=camp.flag(0,0,2.613);
    const stake=group();
    cylinder(stake,camp.rescue,0,.847,0,.041,2.437);
    for(let j=0;j<9;j++)cylinder(stake,m.cream,0,j*.221,0,.043,.104);
    return (s,t)=>{
      const {x,z}=s,y=floor(x,z),probe=s.contact?.319:Math.sin(s.probe*Math.PI);
      walk(s,y,s.yaw,probe);
      wind(t,x,y,z,2.574);
      cursor.position.copy(point(x,y+.312,z));cursor.rotation.y=-s.angle;cursor.visible=s.mode!=="menu"&&!s.grid;
      indicator.visible=cursor.visible;
      indicator.position.copy(point(x,y+2.514,z));indicator.rotation.x=1.226;led.rotation.y=-s.angle;
      const size=1-.861*clamp(s.pulse/(.326+Math.min(s.dist,18)*.056));
      ping.scale.setScalar(size);
      aim.visible=grid.visible=s.grid&&!s.contact;
      const base=floor(s.gx,s.gz);
      grid.position.copy(point(s.gx,base+.239,s.gz));
      aim.position.copy(point(s.gx,base+.186,s.gz));
      dia.material=s.victim.x===s.gx&&s.victim.z===s.gz?mint:orange;
      stake.visible=s.probe>0&&!s.contact;stake.position.copy(point(s.gx,base+.213-.364*probe,s.gz));
      marker.visible=s.contact;marker.position.copy(point(s.gx+.476,base-.02,s.gz+.417));
      marker.scale.setScalar(.173+.827*s.mark);
      holes.forEach((n,j)=>{
        const a=s.probes[j];n.visible=!!a;
        if(a)n.position.copy(point(a.x,floor(a.x,a.z)+.009,a.z));
      });
      if(s.mode==="menu"){
        const d=Math.max(3.769,2.316/k.camera.aspect);
        k.look(point(x-d*.691,y+1.378,z+d*.717),point(x,y+1.008,z),0,43);
      }else{
        const d=Math.max(5.492,3.858/k.camera.aspect);
        const r=s.grid?.701:1;
        k.look(point(x,y+d*(s.grid?1.166:.493),z-d*r),point(x,y+.31,z+(s.grid?.534:4.121)),0,52);
      }
      if(s.contact)k.burst(s,marker.position,.837);
    };
  }
  function flat(c,s){
    c.fillStyle="white";c.fillRect(-10,-10,20,20);
    c.fillStyle="#435367";
    for(const [x,z,r] of rubble){
      c.beginPath();c.arc(x-s.x,s.z-z,r,0,7);c.fill();
    }
    c.rotate(s.angle);c.fillStyle="#fc5518";c.fillRect(-.241,-2.732,.481,2.816);
    c.beginPath();c.moveTo(-.831,-2.62);c.lineTo(0,-3.381);c.lineTo(.831,-2.62);c.fill();
  }
  return {init,step,event,hud,build,flat,shadows:18,limit:48,mist:[0xdce6f4,23,71],
    summary:s=>"탐침 "+s.probes.length+"회 · 남은 공기 "+Math.ceil(s.air*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
