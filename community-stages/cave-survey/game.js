"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const sites=[[0,0,"입구"],[5.4,9.6,"종유석"],[8.2,20.8,"유석"],[1.1,31.4,"수굴"],[-6.4,19.6,"협곡"],[0,0,"입구"]];
  const slots=[1,3,4].map(n=>{
    const [x,z]=sites[n],[a,b]=sites[n+1];
    return [(x+a)*.5,(z+b)*.5,Math.atan2(a-x,b-z)];
  });
  function passage(x,z){
    let d=100;
    for(let j=0;j<5;j++){
      const [u,v]=sites[j],[a,b]=sites[j+1],h=a-u,w=b-v;
      const r=clamp(((x-u)*h+(z-v)*w)/(h*h+w*w));
      d=Math.min(d,Math.hypot(x-u-h*r,z-v-w*r));
    }
    return d;
  }
  const tight=(x,z)=>Math.min(...slots.map(([a,b])=>Math.hypot(a-x,b-z)));
  const target=s=>sites[Math.min(5,s.done+1)];
  function init(){
    return {x:0,z:0,vx:0,vz:0,angle:.519,steps:0,battery:1,lamp:true,
      still:0,pin:0,stuck:0,narrow:false,quality:0,toggles:0,distance:11.02};
  }
  function event(s,i,type){
    if(type!=="up"||i.drag||i.hold>.229)return;
    s.lamp=!s.lamp;s.feedback="switch";s.toggles++;
  }
  function step(s,i,dt){
    const measuring=i.held&&!i.drag&&i.hold>.229;
    const drag=i.held&&i.drag;
    const dx=drag?(i.x-i.startX)*6.166:i.ax,dz=drag?(i.startY-i.y)*9.821:-i.ay;
    const power=Math.min(1,Math.hypot(dx,dz));
    const speed=(s.narrow?1.933:3.515)*power/Math.max(.01,Math.hypot(dx,dz));
    s.vx=approach(s.vx,speed*dx,14.91);
    s.vz=approach(s.vz,speed*dz,14.91);
    const inside=(x,z)=>passage(x,z)<(tight(x,z)<1.612?.927:2.074);
    const x=s.x+s.vx*dt,z=s.z+s.vz*dt;
    if(inside(x,z)){s.x=x;s.z=z;}
    else if(inside(s.x,z))s.z=z;
    else if(inside(x,s.z))s.x=x;
    s.narrow=tight(s.x,s.z)<1.596;
    s.stuck=clamp(s.stuck+dt*(s.narrow&&!s.lamp?.931:-1.119));
    if(s.stuck>=1)return fail(s,"어두운 바위틈에 끼었어요");
    const pace=Math.hypot(s.vx,s.vz);
    s.steps+=pace*dt;
    s.still=approach(s.still,pace<.31?1:0,7.71);
    const [a,b]=target(s);
    s.distance=Math.hypot(a-s.x,b-s.z);
    if(pace>.221)s.angle=Math.atan2(s.vx,s.vz);
    else if(s.distance>.14)s.angle=Math.atan2(a-s.x,b-s.z);
    s.battery=clamp(s.battery-dt*((s.lamp?.0376:.0035)+(measuring?.004:0)));
    if(!s.battery)return fail(s,"헤드램프 배터리가 다 됐어요");
    const ready=measuring&&s.still>.734&&s.lamp&&s.distance<1.471;
    s.pin=clamp(s.pin+dt*(ready?1.227-.056*s.done:-3.677));
    if(s.pin>=1){
      const q=clamp(1-s.distance/1.781);
      s.done++;s.quality+=q;s.pin=0;s.score+=Math.round(1217+613*q);
      if(s.done===5){s.score+=Math.round(s.battery*1527);return win(s);}
      s.distance=Math.hypot(target(s)[0]-s.x,target(s)[1]-s.z);
      tell(s,"측선 연결 "+s.done+"/5","ok",.771);
    }
  }
  function hud(s){
    const [x,z,label]=target(s);
    const close=s.distance<1.471;
    const ahead=slots.some(([a,b])=>(a-s.x)*(x-s.x)+(b-s.z)*(z-s.z)>0&&Math.hypot(a-s.x,b-s.z)<4.813);
    const cue=s.narrow&&!s.lamp?"탭해 램프 켜기":s.narrow?"좁은 틈 통과 중":
      close?s.lamp?s.pin?"움직이지 않기":"꾹 눌러 측량":"탭해 램프 켜기":
      ahead&&!s.lamp?"좁은 틈 · 탭해 램프 켜기":s.lamp&&!ahead&&tight(s.x,s.z)>3.964?"탭해 램프 끄기":label+"까지 끌기 · "+Math.ceil(Math.hypot(x-s.x,z-s.z))+" m";
    return {label:"측선 · "+label,count:s.done+" / 5",cue,hot:(s.narrow||ahead)&&!s.lamp||close,
      metric:close?"측량":s.stuck?"끼임":s.lamp?"램프 켜짐":"램프 꺼짐",
      gauge:[close?s.pin:s.stuck||s.battery],reading:"배터리 "+Math.ceil(s.battery*100)+"%"};
  }
  function build(k){
    const {T,m,mat,range,main,point,instances,group,rod,cylinder,ring,box,mesh}=k;
    const map=k.texture(graniteMap);
    const slate=k.haze(mat(0x536576,.158,.821,{map,bumpMap:map,bumpScale:.12,flatShading:true,envMapIntensity:.52}));
    const mineral=k.haze(mat(0x9fb2bb,.097,.658,{map,bumpMap:map,bumpScale:.035}));
    const gold=new T.MeshBasicMaterial({color:0xffbd27}),cyan=new T.MeshBasicMaterial({color:0x65f2e5});
    const white=new T.MeshBasicMaterial({color:0xfffbbe});
    const hill=(x,z)=>.14*Math.sin(z*.671)+.129*Math.cos(.86*x-z*.193);
    const grid=new T.PlaneGeometry(43,59,134,177);
    grid.rotateX(-1.571);grid.translate(0,0,-16);
    const a=grid.attributes.position,uv=grid.attributes.uv;
    const rocks=[],stalagmites=[],gems=[];
    for(let j=0;j<a.count;j++){
      const x=a.getX(j),z=-a.getZ(j);
      const edge=passage(x,z)-(tight(x,z)<1.79?1.123:2.246);
      const h=hill(x,z)+clamp(edge*.68)*range(.991,2.783)+range(-.018,.018);
      a.setY(j,h);uv.setXY(j,x*.189,z*.189);
      if(edge<-.211&&j%11===0)rocks.push([x,h-.018,z,.107,.072,.143,0x8f8c8e,j,.622]);
      if(edge>.543&&edge<2.273&&j%5===0)rocks.push([x,h*.78,z,.652,.553,.712,0x607886,j,.442]);
      if(edge>2.091&&edge<3.859&&j%13===0){
        const h=range(1.312,4.933);
        stalagmites.push([x,h*.5,z,.65,h,.677,0xa3b5d2,j,.082*Math.cos(j)]);
      }
      if(edge>2.714&&edge<4.492&&j%96===0)gems.push([x,h,z,.761]);
    }
    grid.computeVertexNormals();mesh(main,slate,grid);
    instances(new T.DodecahedronGeometry(1,0),mineral,rocks,true);
    instances(new T.CylinderGeometry(.163,1.68,1,7),slate,stalagmites,true);
    oreShards(k,gems);
    for(const [x,z,axis] of slots){
      const p=group(main,x,hill(x,z),-z);p.rotation.y=-axis;
      for(const d of [-1,1]){
        for(let r=-1;r<=1;r++){
          cylinder(p,slate,d*(1.431+Math.abs(r)*.237),.711,r*.918,.329,2.161,.786,6);
          ring(p,cyan,d*(1.431+Math.abs(r)*.237),1.326,r*.918,.463,.036);
        }
      }
    }
    const sites3d=sites.map(([x,z])=>point(x,hill(x,z)+.084,z));
    const markers=sites3d.slice(0,5).map((base,n)=>{
      const stand=group();stand.position.copy(base);
      const track=ring(stand,gold,0,.026,0,1.388,.051);
      const pointer=group(stand);
      mesh(pointer,gold,new T.OctahedronGeometry(.226)).scale.y=1.596;
      for(const d of [-1,1])rod(pointer,white,[0,-.643,0],[d*.264,-.383,0],.049);
      const tripod=group(stand);
      for(let j=0;j<3;j++){
        const alpha=j*2.094;
        rod(tripod,m.brass,[0,.861,0],[.396*Math.cos(alpha),-.074,.396*Math.sin(alpha)],.033);
      }
      cylinder(tripod,m.iron,0,.816,0,.179,.08);
      box(tripod,m.ruby,0,.973,0,.223,.217,.312);
      cylinder(tripod,white,0,.974,.148,.07,.047).rotation.x=1.571;
      const end=sites3d[n+1];
      const tape=rod(main,cyan,[base.x,base.y+.337,base.z],[end.x,end.y+.337,end.z],.023);
      const trace=group();
      const count=Math.floor(base.distanceTo(end)/.731);
      for(let j=1;j<count;j++){
        const pos=base.clone().lerp(end,j/count);
        const h=hill(pos.x,-pos.z);
        box(trace,cyan,pos.x,h+.062,pos.z,.079,.039,.167).rotation.y=Math.atan2(end.x-base.x,end.z-base.z);
      }
      return {track,pointer,tripod,tape,trace};
    });
    const miner=competitor(k,{kit:0xe9401c,trim:0xeeec86,winter:true,helmet:true,skin:0x965430});
    const lamp=new T.SpotLight(0xffdf95,5.163,9.462,.583,.697,1.244);
    const bounce=new T.PointLight(0xffc558,1.816,4.64);main.add(lamp,lamp.target,bounce);
    const tool=group(miner.root,.371,1.219,0);
    box(tool,m.iron,0,0,0,.227,.229,.233,.028);
    cylinder(tool,gold,.11,0,0,.074,.059).rotation.z=1.571;
    const dial=ring(main,white,0,0,0,.877,.044);
    const shade=k.contact(main,0,0,0,1.237,1.541);
    const beam=cylinder(main,gold,0,0,0,.013,1);
    const up=k.v(0,1,0);
    const plan=document.createElement("canvas");
    plan.setAttribute("aria-hidden","true");
    plan.width=170;plan.height=260;
    plan.style.cssText="inset:auto 4% 20% auto;width:16vmin;height:auto;border:1px solid #b4efeb59;border-radius:8px;background:#062336ca;pointer-events:none";
    document.querySelector("#hud").append(plan);
    const ctx=plan.getContext("2d");
    function chart(s){
      ctx.clearRect(0,0,170,260);
      ctx.lineWidth=1;ctx.strokeStyle="#b2ddff33";ctx.beginPath();
      for(let x=0;x<171;x+=17){ctx.moveTo(x,0);ctx.lineTo(x,260);}
      for(let y=0;y<261;y+=17){ctx.moveTo(0,y);ctx.lineTo(170,y);}
      ctx.stroke();
      ctx.lineWidth=7;ctx.strokeStyle="#5ce6dc";ctx.beginPath();
      for(const [x,z] of sites.slice(0,s.done+1))ctx.lineTo(79+6.76*x,236-6.76*z);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(79+6.76*sites[s.done][0],236-6.76*sites[s.done][1]);
      ctx.lineTo(79+6.76*s.x,236-6.76*s.z);ctx.lineWidth=3;ctx.stroke();
      sites.forEach(([x,z],n)=>{
        ctx.fillStyle=n===s.done+1?"#ffc837":n<=s.done?"#adfff8":"#6794a7";
        if(n===5&&s.done<4)return;
        ctx.fillRect(72+6.76*x,229-6.76*z,14,14);
      });
      ctx.fillStyle="#ff5527";ctx.strokeStyle="#fff";ctx.beginPath();
      ctx.arc(79+6.76*s.x,236-6.76*s.z,10,0,6.284);ctx.fill();ctx.stroke();
    }
    const particles=[];
    for(let j=0;j<41;j++)particles.push(k.oval(main,cyan,range(-9,10),0,range(-31,2),.008,.088,.008));
    return (s,t,i,ending)=>{
      const menu=s.mode==="menu",idx=Math.min(s.done+1,5);
      const {x,z,angle}=s,y=hill(x,z);
      const here=point(x,y,z),spot=sites3d[idx],dir=spot.clone().sub(here).normalize();
      markers.forEach(({track,pointer,tripod,tape,trace},j)=>{
        const active=j===idx%5;
        track.visible=active||j<=s.done;
        track.material=active?gold:cyan;
        tape.visible=j<s.done;
        trace.visible=j===s.done;
        tripod.visible=(j<=s.done||active)&&tripod.parent.position.distanceTo(here)>.844;
        pointer.visible=active;
        pointer.position.y=2.334+.136*Math.cos(t*4.461);
        pointer.rotation.y=t*2;
        track.scale.setScalar(active?.98+.071*Math.sin(t*5.774):.497);
      });
      const lift=s.pin>.001;
      miner.root.position.copy(here);
      miner.root.rotation.y=menu?-.83:1.571-angle;
      if(lift||menu||s.still>.651)miner.pose({h:.846,lean:.136,
        legsAt:[[-.174,-.764,-.167],[.24,-.764,.167]],armsAt:[[.376,.337,-.121],[.374,.347,.116]]});
      else miner.pose(sprintPose(s.steps*1.779,5.521));
      tool.visible=menu||s.still>.651;
      shade.position.copy(here);shade.position.y+=.094;
      lamp.position.copy(here).y+=1.549;
      lamp.target.position.copy(point(x+3.151*Math.sin(angle),y+.113,z+3.151*Math.cos(angle)));
      bounce.position.copy(point(x+.419,y+1.938,z-.514));
      lamp.intensity=s.lamp?5.041:0;
      bounce.intensity=s.lamp?1.793:0;
      k.sun.intensity=s.lamp?.691:.289;k.rim.intensity=s.lamp?.676:.466;
      dial.visible=beam.visible=lift;
      if(lift){
        dial.position.copy(spot);dial.position.y+=.12;
        dial.scale.setScalar(1.334-s.pin);
        const near=tool.getWorldPosition(k.v()),far=spot.clone();far.y+=.967;
        beam.position.copy(near).lerp(far,.5);
        beam.scale.y=near.distanceTo(far);beam.quaternion.setFromUnitVectors(up,far.sub(near).normalize());
      }
      particles.forEach((p,j)=>p.position.y=3.503*(1-(j*.2723+t*.816)%1));
      if(menu)k.look(point(2.723,1.894,-2.831),point(0,.914,0),0,k.portrait?57:39);
      else{
        const h=(k.portrait?9.161:7.483)-s.pin*1.478;
        const a=x+dir.x*.886,b=z-dir.z*1.073;
        k.look(point(a,h+y*.32,b-5.76),point(a,y*.32,b),0,k.portrait?64:59);
        k.guide(spot,here);
        chart(s);
      }
      k.burst(s,here,.681);
    };
  }
  function flat(c,s){
    c.save();c.translate(0,6.834);c.scale(.441,-.441);
    c.lineWidth=5;c.strokeStyle="#365767";c.beginPath();
    sites.forEach(([x,z])=>c.lineTo(x,z));c.stroke();
    sites.forEach(([x,z],j)=>{
      c.fillStyle=j===s.done+1?"#ffe75a":"#82adca";
      c.fillRect(x-.804,z-.804,1.608,1.608);
    });
    c.fillStyle="#65e9ed";for(const [x,z] of slots)c.fillRect(x-.942,z-.942,1.883,1.883);
    c.fillStyle=s.lamp?"#fff":"#e74b1a";c.fillRect(s.x-.747,s.z-.747,1.494,1.494);c.restore();
  }
  return {init,event,step,hud,flat,build,sites,limit:52,night:true,mist:[0x132844,12,29],shadows:9,
    summary:s=>"측선 "+s.done+"/5 · 정밀도 "+Math.round(s.quality/5*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
