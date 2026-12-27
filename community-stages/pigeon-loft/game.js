"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gate=-3.94;
  const distance=(p,x,z)=>Math.hypot(p.x-x,p.z-z);
  function hatchling(j){
    const side=j%2?1:-1;
    return {x:side*5,z:4.8,side,seed:j*1.74,angle:0,follow:false,landing:0,missing:0};
  }
  function init(){
    return {x:0,z:.31,flock:[hatchling(0),hatchling(1)],open:0,door:0,
      warning:0,hunt:5.1,hx:0,hz:0,side:1,escaped:0};
  }
  function event(s,i,type){
    if(type==="move"&&i.drag){
      s.x=clamp(18*(i.x-.5),-7,7);s.z=clamp(18*(.5-i.y),-6.2,6);
    }
    if(type==="up"&&!i.drag&&s.cooldown<=0){
      s.open=1.688;s.cooldown=2.59;s.feedback="switch";
    }
  }
  function step(s,i,dt){
    s.open=Math.max(0,s.open-dt);s.door=approach(s.door,s.open?1:0,9);
    s.x=clamp(s.x+i.ax*9*dt,-7,7);s.z=clamp(s.z-i.ay*9*dt,-6.2,6);
    const speed=2.586+s.done*.109;
    for(let j=0;j<2;j++){
      const p=s.flock[j];
      if(!p)continue;
      if(p.landing>0){
        p.landing+=dt;
        p.x=approach(p.x,0,6);p.z=approach(p.z,gate,6);
        if(p.landing>.88){
          s.score+=655+Math.round(s.open*129);s.done++;
          s.flock[j]=s.done<5?hatchling(s.done*2+j):null;
          tell(s,"귀환 "+s.done+" / 6","ok",.68);
          if(s.done===6){win(s);return;}
        }
        continue;
      }
      const arc=s.elapsed*.84+p.seed;
      const d=distance(p,s.x,s.z);
      if(!p.follow&&d<2.41){p.follow=true;s.feedback="switch";}
      const tx=p.follow?s.x:p.side*(4.86+1.18*Math.sin(arc));
      const tz=p.follow?s.z:3.925+1.49*Math.cos(arc);
      const a=Math.atan2(p.x-tx,tz-p.z);
      if(distance(p,tx,tz)>.11)p.angle+=Math.atan2(Math.sin(a-p.angle),Math.cos(a-p.angle))*dt*6.8;
      const mag=distance(p,tx,tz);
      const f=Math.min(4.8,speed/Math.max(.001,mag))*dt;
      p.x+=f*(tx-p.x);p.z+=f*(tz-p.z);
      if(p.follow){
        if(distance(p,0,gate)<1.826&&s.open>.25)p.landing=.001;
        p.missing=d>7.9?p.missing+dt:Math.max(0,p.missing-dt*3);
        if(p.missing>3.22){fail(s,"먹이에서 너무 멀어져 길을 잃었어요");return;}
      }
    }
    const tracked=s.flock.find(p=>p?.follow&&!p.landing&&distance(p,0,gate)>2.3);
    if(s.warning>0){
      s.warning-=dt;
      if(s.warning<=0){
        if(s.flock.some(p=>p?.follow&&!p.landing&&distance(p,0,gate)>2.3&&distance(p,s.hx,s.hz)<2.36)){
          fail(s,"매가 전서구를 낚아챘어요");return;
        }
        s.escaped++;s.score+=174;s.hunt=4.04-.216*s.done;
      }
    }else if((s.hunt-=dt)<=0&&tracked){
      s.side=-s.side;s.hx=tracked.x;s.hz=tracked.z;
      s.warning=1.927-.057*s.done;s.feedback="switch";
    }
  }
  function hud(s){
    const near=s.flock.some(p=>p?.follow&&!p.landing&&distance(p,0,gate)<2.96);
    const alert=s.warning>0;
    const lost=s.flock.some(p=>p?.missing>1.05);
    return {label:"귀환",count:s.done+" / 6",metric:"매 회피 "+s.escaped+"회",
      reading:s.open?"열림 "+s.open.toFixed(1)+"초":s.cooldown?"닫는 중":"탭 · 지붕 열기",
      gauge:[s.open?s.open/1.688:1-s.cooldown/2.59],
      cue:alert?"매 접근 · 붉은 원에서 탈출":lost?"새 가까이로 먹이 이동":near&&!s.cooldown?"지금 탭해서 열기":
      s.flock.some(p=>p?.follow)?"먹이를 지붕까지 끌기":"전서구까지 먹이를 끌어 보세요",hot:alert||lost};
  }
  function build(k){
    const {T,main,m,mat,box,group,oval,ring,v,range}=k;
    const birds=[flightBird(k,"pigeon"),flightBird(k,"pigeon")],hawk=flightBird(k,"falcon");
    const houses=[];
    for(let j=-5;j<=5;j++)for(let n=-5;n<=6;n++){
      if(Math.abs(j)<1&&Math.abs(n)<2)continue;
      houses.push([j*8.4,-25,n*8.7,range(4.4,7.16),range(7,13),range(4.8,6.66),range(-.26,.26)]);
    }
    village(k,houses);
    const ground=k.texture(graniteMap);ground.repeat.set(15,15);
    box(main,mat(0xbdb0a5,0,.916,{map:ground}),0,-25,0,158,1,158);
    const foliage=[],wood=[],road=[];
    for(let j=-7;j<=7;j++){
      for(const sign of [-1,1]){
        const x=sign*range(3.08,3.97),z=4.96*j;
        wood.push([x,-22,z,.312,6,.312,0x57351c]);
        for(let u=0;u<5;u++)foliage.push([x+range(-1,1),range(-20,-18),z+range(-1,1),
          range(.85,1.43),range(1,2.82),range(.72,1.38),[0x466526,0x6e9936,0x59781f,0x869549,0x72912c][u]]);
        road.push([sign*2.2,-24.41,z,.29,.08,4.91,0x665850]);
      }
    }
    k.instances(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({flatShading:true}),foliage,true);
    k.instances(new T.BoxGeometry(),new T.MeshLambertMaterial(),[...wood,...road],true);
    k.cylinder(main,m.cream,0,-24,-8,2.309,1.418);
    k.cylinder(main,mat(0x237a8e,.31,.094),0,-23.25,-8,2.051,.13);
    k.cylinder(main,m.bronze,0,-21.7,-8,.204,3.147);
    ring(main,m.cream,0,-23.167,-8,2.18,.139);
    k.cylinder(main,m.brass,0,-20.04,-8,1.31,.433,.721);
    for(let j=0;j<8;j++){
      const c=Math.cos(j*Math.PI*.25),u=Math.sin(j*Math.PI*.25);
      k.path(main,mat(0x96d8e1,.037,.113),[[0,-19.82,-8],[c*.89,-19.395,-8+u*.89],[c*1.741,-23,-8+u*1.741]],.057);
    }
    const gold=new T.MeshBasicMaterial({color:0xffd241});
    const teal=new T.MeshBasicMaterial({color:0x47ffff});
    const red=new T.MeshBasicMaterial({color:0xff3427});
    const base=group(main);
    const lime=mat(0xfae0bc,.071,.78,{map:k.texture(graniteMap)});
    k.cylinder(base,lime,0,-11,0,3.07,17,3.78,12);
    k.cylinder(base,m.walnut,0,-2.603,0,3.378,.28,3.341,12);
    k.cylinder(base,mat(0xba3d21,.025,.82,{map:k.texture(terracottaMap)}),0,-1.74,0,1.81,1.586,3.402,12);
    k.cylinder(base,m.coal,0,-.937,0,1.836,.149,1.88);
    ring(base,m.brass,0,-.834,0,1.85,.088);
    const doors=[-1,1].map(d=>{
      const hinge=group(base,d*1.571,-.737,0);
      for(let j=0;j<5;j++)box(hinge,m.wood,-d*(j+.5)*.311,0,0,.293,.173,2.763,.027);
      for(const z of [-.96,.96])box(hinge,m.iron,-d*.751,.121,z,1.51,.089,.158);
      box(hinge,m.brass,-d*1.344,.164,0,.234,.126,.29,.034);
      return hinge;
    });
    const rim=ring(base,gold,0,-.375,0,2.363,.087);
    const lure=group(main),warning=group(main);
    ring(lure,m.walnut,0,-.022,0,.744,.144);
    ring(lure,gold,0,0,0,.745,.084);
    for(let j=0;j<9;j++){
      const a=j*2.4;
      oval(lure,gold,.48*Math.cos(a),.13*Math.cos(a*3),.49*Math.sin(a),.115,.09,.177).rotation.y=a;
    }
    const halo=birds.map(()=>ring(main,gold,0,0,0,1.477,.066));
    ring(warning,red,0,0,0,2.356,.105);
    box(warning,red,0,0,0,66,.025,.12);
    const close=ring(warning,red,0,0,0,2.356,.043);
    const key=new T.PointLight(0xffe19d,1.57,8);main.add(key);
    return(s,time)=>{
      const menu=s.mode==="menu",t=k.reduced?0:time;
      const aspect=k.camera.aspect,H=Math.max(16,16/aspect),W=H*aspect,D=H*1.49;
      const at=(x,z,y=0)=>{
        const a=z*H/18,b=1/(1-a*.343/D);
        return v(x*W/18*b,y,-a*b*1.057);
      };
      base.position.copy(at(0,gate));lure.position.copy(at(s.x,s.z,.686));
      doors.forEach((o,j)=>o.rotation.z=(j?1:-1)*-s.door*1.454);
      rim.material=s.open?teal:gold;
      lure.visible=!menu;
      birds.forEach(({body,pose},j)=>{
        const p=s.flock[j];body.visible=!!p&&(!menu||j===0);halo[j].visible=!!p&&!p.landing&&!menu;
        if(!body.visible)return;
        body.position.copy(menu?v(0,.201*Math.sin(t),0):at(p.x,p.z,.349+.16*Math.sin(t*4.727+j)-2.623*p.landing**2));
        body.rotation.set(menu?.017:-p.landing,menu?2.37:p.angle,menu?.129:.12*Math.sin(t*2.629+j),"YXZ");
        body.scale.setScalar(menu?1.43:.794-.379*p.landing);
        pose(t+j*.311,menu?.317:.718,p.landing);
        halo[j].position.copy(at(p.x,p.z));halo[j].material=p.follow?teal:gold;
      });
      key.position.copy(birds[0].body.position).add(v(-1,2.61,1.871));
      warning.visible=s.warning>0;hawk.body.visible=!menu&&s.hunt<=0;
      if(hawk.body.visible){
        warning.position.copy(at(s.hx,s.hz,.073));
        const dx=at(s.hx+1,s.hz).x-at(s.hx,s.hz).x;
        warning.scale.set(dx,1,H/18);
        close.scale.setScalar(clamp(s.warning*.52));
        hawk.body.position.copy(warning.position);
        hawk.body.position.x+=s.side*s.warning*W*.612;
        hawk.body.position.y=1.683+s.warning*3.46;
        hawk.body.rotation.set(-.341,s.side*Math.PI/2,.293,"YXZ");
        hawk.pose(t,.238,.328);
      }
      if(menu)k.look(v(-2.56,2.69,k.portrait?14.524:8.967),v(0,-.324,0),0,40);
      else k.look(v(0,D*.945,D*.327),v(),0,Math.atan(H/(2*D))*360/Math.PI);
      if(s.notice.includes("귀환"))k.burst(s,base.position);
    };
  }
  function flat(ctx,s){
    ctx.lineWidth=.22;ctx.strokeStyle=s.open?"#5ff":"#fb6";ctx.strokeRect(-1.72,-gate-1.72,3.44,3.44);
    for(const p of s.flock)if(p){
      ctx.fillStyle=p.follow?"#68fafa":"#e9e9fa";ctx.beginPath();ctx.arc(p.x,-p.z,.948,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle="#ffc526";ctx.fillRect(s.x-.374,-s.z-.374,.748,.748);
    if(s.warning>0){
      ctx.strokeStyle="#ff2510";ctx.beginPath();ctx.arc(s.hx,-s.hz,2.36,0,Math.PI*2);ctx.stroke();
    }
  }
  return {init,step,event,build,hud,flat,limit:53,mist:[0xb2bbce,58,199],shadows:18,
    summary:s=>"전서구 여섯 마리 귀환 · 매 "+s.escaped+"회 회피"};
})();
if(typeof module!=="undefined")module.exports=game;
