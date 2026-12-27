"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const course=[
    [-3.274,4.15,[[.51,-.248,1.83,12.45,"sea"]]],
    [3.936,-3.82,[[-.428,1.06,2.11,15.62,"rust"]]],
    [-3.96,.791,[[-1.76,-1.01,1.518,9.917,"plum"],[3.23,2.077,1.217,5.062,"moon"]]],
    [3.751,-2.945,[[1.09,-.516,1.64,10.824,"dune"],[-3.448,1.729,1.623,9.41,"sea"]]]
  ];
  function launchpad(index){
    const [x,goalX]=course[index];
    return {x,y:-6.443,goalX,goalY:6.11,wait:0,flying:false,
      charge:3.05,angle:-x*.147,vx:0,vy:0,burns:2,flight:0,boost:0};
  }
  const init=()=>launchpad(0);
  function launch(s){
    s.flying=true;
    s.vx=Math.sin(s.angle)*s.charge;s.vy=Math.cos(s.angle)*s.charge;
    s.feedback="switch";s.boost=.692;
  }
  function advance(p,level,dt){
    let ax=0,ay=0;
    for(const [x,y,r,m] of course[level][2]){
      const dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
      if(d<r+.237)return "collision";
      const g=m/(d*d*d);
      ax+=dx*g;ay+=dy*g;
    }
    p.vx+=dt*ax;p.vy+=dt*ay;
    p.x+=dt*p.vx;p.y+=dt*p.vy;
    if(Math.hypot(p.x-p.goalX,p.y-p.goalY)<1.213)return "capture";
    if(Math.abs(p.x)>7.672||Math.abs(p.y)>8.181)return "escape";
    return "";
  }
  function trajectory(s,collect){
    const p={x:s.x,y:s.y,vx:s.vx,vy:s.vy,angle:s.angle,charge:s.charge,goalX:s.goalX,goalY:s.goalY};
    if(!s.flying)launch(p);
    for(let j=0;j<1260;j++){
      const hit=advance(p,s.done,1/120);
      if(j%11===0||hit)collect?.(p.x,p.y);
      if(hit)return hit;
    }
    return "";
  }
  function event(s,i,type){
    if(s.wait>0)return;
    if(type==="down"&&s.flying&&s.burns>0){
      const dx=i.key?i.ax:i.x-.5,dy=i.key?-i.ay:.5-i.y;
      const len=Math.hypot(dx,dy);
      if(len>.031){
        s.vx+=dx/len*.824;s.vy+=dy/len*.824;s.burns--;s.boost=.347;s.feedback="switch";
      }
      return;
    }
    if(s.flying)return;
    if(type==="move"&&i.drag){
      const dx=i.x-i.startX,dy=i.startY-i.y;
      s.angle=clamp(Math.atan2(dx,Math.max(.018,dy)),-1.37,1.37);
      s.charge=clamp(Math.hypot(dx,dy)*6.946+1.045,1.517,5.23);
    }
    if(type==="up"&&(i.drag||i.key))launch(s);
  }
  function step(s,i,dt){
    if(s.wait>0){
      s.wait-=dt;
      if(s.wait<=0)Object.assign(s,launchpad(s.done));
      return;
    }
    s.boost=Math.max(0,s.boost-dt);
    if(!s.flying){
      s.angle=clamp(s.angle+i.ax*.831*dt,-1.37,1.37);
      s.charge=clamp(s.charge-i.ay*1.396*dt,1.517,5.23);
      return;
    }
    s.flight+=dt;
    const hit=advance(s,s.done,dt);
    if(hit==="collision")fail(s,"행성 표면에 부딪혔어요");
    else if(hit==="escape"||s.flight>11.74)fail(s,"탐사선이 항로를 벗어났어요");
    else if(hit==="capture"){
      s.score+=Math.round(835+161*s.burns+865/s.flight);
      s.done++;s.wait=1.493;s.flying=false;s.boost=0;
      tell(s,"중계기 연결 "+s.done+" / 4","ok",1.257);
      if(s.done===4)win(s);
    }
  }
  function hud(s){
    const aim=s.wait?"":trajectory(s);
    return {label:"중계 부표",count:s.done+" / 4",metric:"보정 "+s.burns+" / 2",
      reading:(s.flying?Math.hypot(s.vx,s.vy):s.charge).toFixed(1)+" m/s",
      gauge:[s.flying?Math.hypot(s.vx,s.vy)/7:s.charge/5.23],
      cue:s.wait?"":aim==="capture"?s.flying?"부표 진입 경로":"점선이 맞았어요 · 놓아서 발사":s.flying?
        (s.burns?"보정할 방향을 탭하세요":"보정 연료 소진"):aim==="collision"?"위로 끌어 점선을 맞추세요":"위로 끌어 궤도를 맞추세요",hot:aim==="collision"};
  }  function build(k){
    const {T,m,mat,mesh,group,main,ring,box,cylinder,rod,v,oval,color}=k;
    const probe=group(main),flare=starGlow(k);
    const icy=new T.MeshBasicMaterial({color:color(0xa4fbff)});
    const bright=new T.MeshBasicMaterial({color:color(0xffbe4e)});
    const glass=mat(0x1c5a82,.431,.173);
    cylinder(probe,m.brass,0,.112,0,.332,1.214,.451,12);
    cylinder(probe,m.cream,0,.856,0,.037,.526,.363,12);
    ring(probe,m.iron,0,.587,0,.342,.067);
    ring(probe,m.iron,0,-.376,0,.432,.065);
    cylinder(probe,m.iron,0,-.619,0,.22,.359,.376);
    oval(probe,glass,0,.281,.293,.229,.391,.183);
    for(const d of [-1,1]){
      rod(probe,m.steel,[0,-.141,0],[d*1.484,-.199,0],.074);
      for(let col=0;col<4;col++){
        const dx=d*(.639+.263*col);
        box(probe,m.steel,dx,-.153,0,.272,.726,.073);
        for(let n=0;n<3;n++)box(probe,glass,dx,n*.226-.16,.052,.236,.2,.039);
      }
      oval(probe,icy,d*1.53,-.176,0,.084);
    }
    const jet=flare(probe,0x21e4ff,2.512);jet.position.y=-1;
    oval(probe,icy,0,-.857,0,.22,.26,.219);
    const buoy=group(main);
    const hoop=ring(buoy,bright,0,0,0,1.213,.061);hoop.rotation.x=0;
    ring(buoy,m.steel,0,0,-.151,1.326,.102).rotation.x=0;
    for(let j=0;j<4;j++){
      const beam=group(buoy);beam.rotation.z=j*Math.PI/2;
      box(beam,m.cream,0,1.307,0,.61,.332,.386,.051);
      box(beam,m.iron,0,1.391,.171,.536,.127,.158);
      box(beam,bright,0,1.391,.257,.31,.043,.04);
      flare(beam,0xff9a36,1.8).position.set(0,1.215,.198);
    }
    const bodies=course.map(([,,list])=>list.map(([x,y,r,mass,look])=>{
      const ball=planet(k,main,r,look,look==="dune");
      ball.tilt.position.set(x,y,0);ball.tilt.rotation.set(.34,0,.21*x);
      const area=group(main,x,y,0);
      for(let n=0;n<3;n++){
        const outline=ring(area,new T.MeshBasicMaterial({color:0xbdedff,transparent:true,
          opacity:.219-n*.056,depthWrite:false}),0,0,0,r+.394+n*.366,.012,4.77-n*.48);
        outline.rotation.set(0,0,n*.883);
      }
      return {ball,area};
    }));
    const trail=new T.InstancedMesh(new T.SphereGeometry(.061,8,5),new T.MeshBasicMaterial(),125);
    trail.frustumCulled=false;main.add(trail);
    const pose=new T.Matrix4();
    const tint=new T.PointLight(0x48f7ff,1.793,3.56);probe.add(tint);tint.position.set(0,0,1.472);
    return (s,time)=>{
      const menu=s.mode==="menu",t=k.reduced?0:time;
      const stage=s.wait?s.done-1:s.done;
      bodies.forEach((cluster,j)=>cluster.forEach(({ball,area})=>{
        ball.tilt.visible=area.visible=j===stage;
        if(j!==stage)return;
        ball.world.rotation.y=t*.073;
        area.rotation.z=t*.179;
        if(menu){ball.tilt.position.set(-3.263,.98,-4);ball.tilt.scale.setScalar(1.86);area.visible=false;}
        else{ball.tilt.position.copy(area.position);ball.tilt.scale.setScalar(1);}
      }));
      probe.position.set(menu?0:s.x,menu?.16*Math.sin(t):s.y,menu?0:.37);
      probe.rotation.set(menu?.493:0,menu?-.416:0,menu?-.659:s.flying?Math.atan2(-s.vx,s.vy):-s.angle,"ZXY");
      jet.material.opacity=menu?.93:.392+s.boost;
      probe.scale.setScalar(menu?1.112:.541);
      buoy.visible=!menu;buoy.position.set(s.goalX,s.goalY,0);buoy.rotation.z=t*.351;
      trail.visible=!menu&&!s.wait;
      if(trail.visible){
        let dots=0;
        const prediction=trajectory(s,(x,y)=>trail.setMatrixAt(dots++,pose.makeTranslation(x,y,.17)));
        trail.count=dots;trail.instanceMatrix.needsUpdate=true;
        trail.material.color.copy(color(prediction==="capture"?0x52ffee:prediction==="collision"?0xff6427:0xffdf69));
        hoop.material=prediction==="capture"?icy:bright;
      }
      const h=Math.max(21.572,17.43/k.camera.aspect);
      if(menu)k.look(v(1.3,1.573,k.portrait?11.642:5.82),v(0,0,0),0,41);
      else k.look(v(0,0,h*1.48),v(),0,Math.atan(1/2.96)*360/Math.PI);
      if(s.wait)k.burst(s,buoy.position,.923);
    };
  }
  function flat(ctx,s){
    if(!s.wait){
      ctx.fillStyle="#fff";trajectory(s,(x,y)=>ctx.fillRect(x,-y,.163,.163));
    }
    for(const [x,y,r] of course[s.wait?s.done-1:s.done][2]){
      ctx.beginPath();ctx.arc(x,-y,r,0,7);ctx.fillStyle="#d26736";ctx.fill();
    }
    ctx.strokeStyle="#ffce53";ctx.lineWidth=.136;ctx.beginPath();ctx.arc(s.goalX,-s.goalY,1.213,0,7);ctx.stroke();
    ctx.fillStyle="#54f1ff";ctx.fillRect(s.x-.46,-s.y-.46,.93,.93);
  }
  return {init,step,event,hud,build,flat,trajectory,limit:63,mist:[0x100e2c,91,273],sparks:0x8affff,
    summary:s=>"중계 부표 네 곳 연결"};
})();
if(typeof module!=="undefined")module.exports=game;
