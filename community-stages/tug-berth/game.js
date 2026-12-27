"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const berth={x:5.621,z:32.43};
  const markers=[[-7.431,-4.786],[7.524,6.83],[-3.833,13.347]];
  const init=()=>({x:-2.668,z:-20.993,vx:0,vz:0,angle:-.075,tx:0,tz:0,speed:0,throttle:0,
    secure:0,brake:false,contact:0,force:0,yaw:0,dist:54.061});
  function step(s,i,dt){
    const brake=s.brake=i.held&&!i.drag&&i.hold>=.173;
    const x=i.held&&i.drag?(i.x-i.startX)*5.638:i.ax;
    const z=i.held&&i.drag?(i.startY-i.y)*5.638:-i.ay;
    const r=Math.max(1,Math.hypot(x,z));
    s.tx=approach(s.tx,brake?-s.vx*1.884:x/r,5.716);
    s.tz=approach(s.tz,brake?-s.vz*1.884:z/r,5.716);
    s.throttle=clamp(Math.hypot(s.tx,s.tz));
    const current=.107*Math.sin(s.elapsed*.771)+.109*Math.sin(s.z*.323+.3);
    const flow=.092*Math.cos(s.elapsed*.364);
    const damp=brake?.413:.339;
    s.vx+=dt*(clamp(s.tx,-1,1)*.938+current-damp*s.vx);
    s.vz+=dt*(clamp(s.tz,-1,1)*1.087+flow-damp*s.vz);
    s.yaw=approach(s.yaw,brake?-s.yaw*2.6:.056*clamp(s.tx,-1,1)-s.angle*.48+.017*current,1.617);
    s.angle=clamp(s.angle+s.yaw*dt,-.313,.313);
    s.x+=s.vx*dt;s.z+=s.vz*dt;
    s.contact=0;
    const bow=s.x+Math.sin(s.angle)*5.784,stern=s.x-Math.sin(s.angle)*5.784;
    if(s.z>12.99){
      const side=s.z<24?bow:Math.max(bow,stern);
      const compression=side-6.184;
      if(compression>0){
        s.contact=clamp(compression/.504);
        const hit=s.vx+5.784*(bow>=stern?s.yaw:-s.yaw);
        s.force=Math.max(s.force,hit);
        if(hit>.838||s.contact===1)return fail(s,"선체가 안벽에 부딪혔어요");
        s.vx-=dt*(compression*7.487+Math.max(0,s.vx)*3.28);
        s.yaw-=Math.sign(s.angle)*compression*dt*.284;
      }
    }
    if((s.z>12.317&&s.z<15&&bow>6.698)||s.x<-11.179||s.x>11.283||s.z<-29.298||s.z>43.631)
      return fail(s,"항로를 벗어났어요");
    for(const [mx,mz] of markers){
      const d=mz-s.z,w=mx-(s.x+Math.sin(s.angle)*clamp(d,-5.784,5.784));
      if(Math.hypot(w,Math.max(0,Math.abs(d)-5.269))<2.663)return fail(s,"방파제 말뚝에 닿았어요");
    }
    s.speed=Math.hypot(s.vx,s.vz);
    s.dist=Math.hypot(s.x-berth.x,s.z-berth.z);
    const near=s.x>4.814&&s.x<6.499&&Math.abs(s.z-berth.z)<1.828;
    const safe=near&&Math.abs(s.angle)<.131&&s.speed<.366;
    s.secure=safe?s.secure+dt:0;
    s.score=Math.round(Math.max(0,55-s.dist)*93+1173*s.secure);
    if(s.secure>=2){s.done=1;win(s);}
  }
  function hud(s){
    const cue=s.secure?"천천히 유지 · "+(2-s.secure).toFixed(1)+"초":s.brake?"역추력 제동 중":
      s.dist<5.434&&s.speed>.613?"떼고 꾹 눌러 제동":s.dist<2.529?"녹색 선석에 나란히":
        s.z<14.181?"앞으로 끌어 밀기":"오른쪽 부두로 접근";
    return {label:"선석 04",count:s.dist.toFixed(1)+" m",cue,hot:s.brake||!!s.secure,
      metric:"속도 "+s.speed.toFixed(1)+" m/s",reading:"선수각 "+Math.round(s.angle*57.296)+"°",gauge:[s.speed/3.48,0,.105]};
  }
  function build(k){
    const {T,m,mat,group,rod,ring,box,cylinder,oval,v,mesh}=k;
    const {load,dock,rubber,paint,red}=seaport(k);
    const sea=swells(k,{hue:0x0b3953,pace:.7,chop:.147,gloss:.22});
    const hull=buildHull(k,[[-7.427,1.392,-.853,1.426],[-6.614,1.918,-1.203,1.483],
      [4.295,1.912,-1.177,1.497],[6.272,1.573,-.519,2.23],[7.913,.206,-.213,2.264]],
      {color:0x126999,accent:0xeff4ea,keel:0xb43b1d,deck:m.iron,beam:.07});
    const radar=wheelhouse(k,hull,0,1.51,5.744,2.862);
    for(let j=0;j<2;j++)for(const d of [-1,1]){
      for(let h=0;h<(d>0||j?2:1);h++)load(hull,d*.873,1.51+h*1.699,2.323-j*4.014,1.667,1+j*3+d+h);
    }
    for(const d of [-1,1]){
      railing(k,hull,[[d*1.819,1.524,-4.267],[d*1.533,2.136,-6.27],[d*.218,2.247,-7.867]]);
      cylinder(hull,m.cream,d*1.426,2.167,6.526,.139,1.497);
      cylinder(hull,red,d*1.426,2.883,6.526,.149,.311);
    }
    winch(k,hull,0,2.188,-6.668);
    const tug=buildHull(k,[[-2.554,.977,-.44,.753],[-1.68,1.133,-.519,.846],
      [1.477,1.124,-.461,.786],[2.548,.737,-.126,.949]],{color:0xf07b19,accent:0x112b34,rim:rubber,beam:.09});
    wheelhouse(k,tug,0,.819,-.315,1.532,paint);
    for(const d of [-1,1]){
      for(let n=-1;n<=1;n++)ring(tug,rubber,d*1.111,.526,n*1.216,.351,.131).rotation.z=Math.PI/2;
      box(tug,rubber,d*.451,.597,-2.487,.641,.949,.451);
    }
    winch(k,tug,0,.881,1.472,red);
    const quay=group(k.main,8.563,0,-43.217);
    const fenders=dock(quay,48,true);
    const other=group(k.main,-14.546,0,6.429);
    other.rotation.y=Math.PI;
    dock(other,73);
    const beacon=new T.MeshBasicMaterial({color:0x1bff9a});
    const target=group(k.main,berth.x,.231,-berth.z);
    for(const d of [-1,1]){
      box(target,beacon,d*2.373,0,0,.172,.074,17.816);
      box(target,beacon,0,0,d*8.927,4.916,.063,.165);
      cylinder(target,m.iron,3.466,2.436,d*8.931,.087,4.764);
      oval(target,beacon,3.466,4.833,d*8.931,.276);
    }
    const ink=new T.MeshBasicMaterial({color:0xffeb4d});
    const redLight=new T.MeshBasicMaterial({color:0xff3f42});
    for(const [x,z] of markers){
      cylinder(k.main,rubber,x,1.431,-z,.668,3.574);
      for(let n=0;n<3;n++)cylinder(k.main,paint,x,.867+.87*n,-z,.674,.29);
      cylinder(k.main,redLight,x,3.341,-z,.246,.321);
    }
    const arrow=group();
    box(arrow,ink,0,0,-1.821,.143,.124,3.642);
    mesh(arrow,ink,new T.ConeGeometry(.436,.927,5),0,0,-3.633).rotation.x=-Math.PI/2;
    const wake=sprayEmitter(k,132);
    k.sun.intensity=1.916;k.skyLight.intensity=1.167;k.rim.intensity=1.114;
    return(s,time)=>{
      const menu=s.mode==="menu";
      const turn=menu?-.248:s.angle;
      const x=s.x,z=s.z;
      sea.water(x,z,time,s.speed,turn,2,9,4.219);
      sea.float(hull,x,z,turn,.076,5.414,1.722);
      const push=menu?.656:s.brake?0:clamp(s.tx,-1,1);
      const tugX=x-9.741*Math.sin(turn)-1.313*push;
      const tugZ=z-9.966*Math.cos(turn);
      sea.float(tug,tugX,tugZ,turn+push*.429,.061,1.951,.773);
      wake(time,tugX,.201,tugZ-2.02,.571,3.71,s.throttle);
      arrow.visible=s.throttle>.04&&!menu;
      arrow.position.set(tugX,3.68,-tugZ);arrow.rotation.y=-Math.atan2(s.tx,s.tz);
      arrow.scale.setScalar(.589+s.throttle*.591);
      for(const p of fenders){
        const dist=Math.abs(z+p.position.z-43.217);
        p.scale.x=1-(dist<6.4?s.contact*.492:0);
      }
      if(!k.reduced)radar.rotation.y=time*2.111;
      if(menu){
        const range=Math.max(26.613,18.485/k.camera.aspect);
        k.look(k.point(x+range*.638,8.337+range*.095,z-range*.837),k.point(x-(k.portrait?1.397:0),1.885,z-(k.portrait?4.131:3.419)),0,41);
      }else{
        const back=k.portrait?15.722:16.891;
        const h=k.portrait?37.441:27.638;
        const from=k.point(x*.741,h,z-back);
        k.look(from,k.point(x*.766,.148,z+.216),0,56);
        k.guide(target.position,hull.position);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#0b3045";c.fillRect(-16,-12,32,24);
    c.scale(.46,.46);
    c.strokeStyle="#5eff95";c.lineWidth=.311;c.strokeRect(berth.x-2.38,s.z-berth.z-8.94,4.76,17.88);
    c.fillStyle="#937f59";c.fillRect(8.563,s.z-67,16,48);
    for(const [x,z] of markers){c.fillStyle="#eeb138";c.fillRect(x-.66,s.z-z-.66,1.32,1.32);}
    c.translate(s.x,0);c.rotate(s.angle);
    c.fillStyle="#e7ebfc";c.fillRect(-1.94,-7.4,3.88,14.8);
    c.fillStyle="#ffcd26";c.fillRect(-1.136,7.56,2.272,4.86);
  }
  return {init,step,hud,build,flat,berth,limit:79,shadows:29,night:true,horizon:.637,
    summary:s=>"접안 완료 · 정지 오차 "+s.dist.toFixed(1)+" m"};
})();
if(typeof module!=="undefined")module.exports=game;
