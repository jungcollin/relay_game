"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const tau=Math.PI*2;
  const phase=d=>Math.atan2(Math.sin(d),Math.cos(d));
  const goal=s=>Math.min(4,2+s.done);
  const ready=s=>s.turns>=goal(s);
  const aim=s=>phase(s.angle+s.sign*(Math.PI*.5-.042));
  const limit=s=>.309-.028*s.done;
  function next(){
    return {phaseName:"spin",angle:.197,sign:1,spin:0,turns:0,last:0,omega:0,loading:0,
      balance:1,wind:0,active:false,loss:0,flight:0,missed:false,heading:0,hx:0,hy:0,hz:0,
      vx:0,vy:0,vz:0,mark:0,wait:0};
  }
  const init=()=>({...next(),best:0});
  function event(s,i,type){
    if(s.phaseName!=="spin")return;
    const a=Math.atan2(i.y-.5,i.x-.5);
    if(type==="down")s.last=a;
    if(type==="move"&&i.drag){
      const step=phase(a-s.last);
      if(Math.hypot(i.x-.5,i.y-.5)>.068)s.loading+=step;
      s.last=a;
    }
    if(type!=="up"||i.drag)return;
    if(!ready(s))return tell(s,"회전이 부족해요","miss",.719);
    s.heading=aim(s);
    s.missed=Math.abs(s.heading)>limit(s);
    if(Math.abs(s.heading)>.707)return fail(s,"해머가 안전망에 걸렸어요");
    const speed=17.197+s.wind*6.21+s.balance*2.916;
    s.vx=Math.cos(s.heading)*speed*.811;
    s.vy=speed*.584;
    s.vz=Math.sin(s.heading)*speed*.811;
    s.hx=Math.cos(s.angle)*1.781;s.hz=Math.sin(s.angle)*1.781;
    s.hy=1.245;
    s.feedback="hit";s.phaseName="flight";s.active=false;
  }
  function step(s,i,dt){
    if(s.phaseName==="spin"){
      let delta=s.loading+dt*5.361*i.ax;s.loading=0;
      s.active=!!(i.ax||i.held&&i.drag);
      if(delta){
        const sign=Math.sign(delta);
        if(s.turns>.14&&s.sign!==sign)s.balance-=Math.abs(delta)*.097;
        if(s.turns<.14)s.sign=sign;
        s.spin+=Math.abs(delta);
        s.turns=Math.floor(s.spin/tau*10)/10;
        s.angle+=delta;
      }
      s.omega=approach(s.omega,Math.abs(delta)/dt,5.56);
      if(!s.active&&s.turns>.13){
        s.angle+=s.sign*dt*(ready(s)?1.394:1.967);
      }
      s.balance=clamp(s.balance+(.047-Math.max(0,s.omega-8.347)*.306)*dt);
      s.wind=clamp(s.wind+(Math.abs(delta)*.094-dt*.073));
      if(!s.balance)fail(s,"회전 균형을 잃었어요");
      return;
    }
    if(s.phaseName==="flight"){
      const u=dt*.861;
      s.flight+=u;
      s.hx+=s.vx*u;s.hz+=s.vz*u;
      s.hy+=s.vy*u-4.905*u*u;s.vy-=9.81*u;
      if(s.hy<=.102){
        s.hy=.102;s.phaseName="land";s.wait=1.68;
        if(s.missed)return fail(s,"투척 구역 밖에 떨어졌어요");
        s.mark=Math.hypot(s.hx,s.hz);
        s.best=Math.max(s.best,s.mark);s.done++;
        s.score+=Math.round(s.mark*31+s.balance*373);
        tell(s,s.mark.toFixed(2)+" m","ok",1.571);
      }
    }else if((s.wait-=dt)<=0){
      if(s.done===3)win(s);else Object.assign(s,next());
    }
  }
  function hud(s){
    const base={label:"유효 투척",count:s.done+" / 3"};
    if(s.phaseName!=="spin")return {...base,cue:s.mark?"투척 완료":"해머 비행",
      metric:"비거리",reading:Math.hypot(s.hx,s.hz).toFixed(1)+" m",gauge:[Math.hypot(s.hx,s.hz)/78]};
    if(!ready(s))return {...base,cue:s.omega>8.61?"감속 · 균형을 유지하세요":"선수 주위로 원을 그리세요",
      hot:s.omega>8.61,metric:"회전 "+s.turns.toFixed(1)+" / "+goal(s),reading:"균형 "+Math.round(s.balance*100)+"%",gauge:[s.turns/goal(s)]};
    const a=aim(s),edge=limit(s);
    return {...base,cue:s.active?"손을 떼고 방향 확인":Math.abs(a)<=edge?"탭해서 지금 투척":"초록 구간에서 탭",hot:!s.active&&Math.abs(a)<=edge,
      metric:"투척 방향",reading:Math.round(a*180/Math.PI)+"°",gauge:[.5+a/tau,.5-edge/tau,.5+edge/tau]};
  }
  function build(k){
    const {T,m,group,metal,mat,v,box,color,oval,rod,cylinder,ring}=k;
    const field=stadium(k,"circle");
    const athlete=competitor(k,{kit:0xeb5917,trim:0xffdf31,shorts:0x181830,skin:0x925230,build:1.197,number:58});
    const cage=group();
    const iron=metal(0x364a57,.63),yellow=mat(0xffd311),crimson=mat(0xd91836);
    k.mesh(cage,new T.MeshBasicMaterial({color:color(0x293e48),wireframe:true,transparent:true,opacity:.449,depthWrite:false}),
      new T.CylinderGeometry(3.11,3.11,3.192,96,22,true,Math.PI*.5+.616,Math.PI*2-1.232),0,1.61,0);
    for(let j=0;j<=10;j++){
      const n=.616+j*(tau-1.232)/10;
      const pillar=group(cage);pillar.rotation.y=-n;
      cylinder(pillar,iron,3.11,1.67,0,.032,3.361);
      cylinder(pillar,crimson,3.11,3.367,0,.054,.086);
      if(!j||j===10)cylinder(pillar,yellow,3.11,.342,0,.094,.683);
    }
    const ball=group();
    oval(ball,metal(0x364252,.226),0,0,0,.147);
    ring(ball,yellow,0,0,0,.146,.019);
    const cable=cylinder(k.main,m.steel,0,0,0,.017,1);
    const handle=group();
    rod(handle,m.iron,[0,0,-.149],[0,0,.149],.024);
    for(const d of [-1,1])rod(handle,m.steel,[0,0,.149*d],[.146,0,0],.013);
    const up=v(0,1,0);
    const shadow=k.contact(k.main,0,.034,0,1.36,.938);
    const path=group();
    ring(path,m.cream,0,.019,0,1.87,.028);
    const glow=new T.MeshBasicMaterial({color:color(0x2bfff1)}),pointer=group(path);
    const arrow=new T.MeshBasicMaterial({color:color(0xfbec43)});
    const landing=[0,1,2].map(done=>{
      const w=limit({done});
      const arc=k.mesh(path,glow,new T.RingGeometry(1.98,2.28,36,1,-w,2*w),0,.042,0);
      arc.rotation.x=-Math.PI/2;
      return arc;
    });
    box(pointer,new T.MeshBasicMaterial({color:color(0x111833)}),1.461,.102,0,1.557,.049,.18);
    box(pointer,arrow,1.484,.155,0,1.552,.039,.117);
    for(const d of [-1,1])box(pointer,arrow,2.159,.133,.151*d,.506,.066,.137).rotation.y=d*.724;
    const stripes=group();
    for(let n=0;n<14;n++)oval(stripes,yellow,0,0,0,.064-.003*n);
    return(s,t)=>{
      const menu=s.mode==="menu",spin=s.phaseName==="spin",time=k.reduced?0:t;
      const a=menu?.426+.123*Math.sin(time*1.75):spin?s.angle:s.angle+s.sign*clamp(s.flight*3)*1.836;
      const lean=menu?.3:.073+.339*s.wind;
      const h=.832+.057*Math.cos(a*2);
      const pose={h,lean:-lean,turn:.233*s.sign,twist:.096*s.sign,
        legsAt:[[-.281,.093-h+.147*Math.max(0,Math.cos(a)),-.159,-.226],[.377,.088-h,.167]],
        armsAt:[[.462,.456,-.053],[.46,.452,.053]],elbows:[[-1,-.674,-.581],[-1,-.674,.581]]};
      if(!spin)pose.armsAt=[[-.176,.013,-.386],[.554,.61,.217]];
      athlete.root.rotation.y=-a;
      athlete.pose(pose);
      const grip=athlete.grip(0).lerp(athlete.grip(1),.5);
      handle.position.copy(grip);handle.rotation.y=-a;
      const pos=spin?grip.clone().add(v(1.34*Math.cos(a),menu?-.391:.324*Math.cos(a),1.34*Math.sin(a))):v(s.hx,s.hy,s.hz);
      ball.position.copy(pos);
      ball.rotation.z=(spin?a:s.flight*7.4)*.93;
      shadow.rotation.z=a;
      if(!spin){
        const heading=v(s.vx,s.vy,s.vz).normalize();
        grip.copy(pos).addScaledVector(heading,-1.337);
        grip.y=Math.max(.033,grip.y);handle.position.copy(grip);
        handle.quaternion.setFromUnitVectors(v(1,0,0),heading);
      }
      cable.position.copy(grip).lerp(pos,.5);
      cable.scale.y=grip.distanceTo(pos);cable.quaternion.setFromUnitVectors(up,pos.clone().sub(grip).normalize());
      field.update(time);
      cage.visible=!menu&&(spin||s.flight<.046);
      path.visible=!menu&&spin;
      landing.forEach((arc,n)=>arc.visible=s.done===n);
      pointer.rotation.y=-aim(s);
      arrow.color.copy(color(ready(s)&&Math.abs(aim(s))<=limit(s)?0xfffdf4:0xffcc22));
      stripes.visible=!spin&&!k.reduced&&s.phaseName!=="land";
      stripes.children.forEach((o,j)=>{
        const dt=(j+1)*.0217;
        o.position.set(s.hx-s.vx*dt,s.hy-s.vy*dt-4.905*dt*dt,s.hz-s.vz*dt);
        o.visible=dt<s.flight;
      });
      if(menu){
        const d=Math.max(3.071,3.968/k.camera.aspect);
        field.look(v(-d*.362,1.171,d*.935),v(.507,.976,0),0,45);
      }else if(spin){
        const d=Math.max(6.45,5.286/k.camera.aspect);
        field.look(v(0,d,1.982),v(0,.327,0),0,48);
      }else{
        const fly=s.phaseName==="flight";
        const d=Math.max(4.52,3.418/k.camera.aspect);
        const centre=v(s.hx,Math.max(.371,s.hy),s.hz);
        const camera=v(-d*.517,fly?.757:1.972,d*.681);
        field.look(centre.clone().add(camera),centre,0,44);
        if(!fly)k.burst(s,pos,.628);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#aebab5";c.beginPath();c.arc(0,0,4.4,0,tau);c.fill();
    c.strokeStyle="#27f5cd";c.lineWidth=.71;
    c.beginPath();c.arc(0,0,5.1,-limit(s),limit(s));c.stroke();
    c.rotate(aim(s));c.fillStyle="#ffd344";c.fillRect(0,-.228,5,.456);
    c.rotate(-s.sign*Math.PI/2);c.fillStyle="#141f34";c.beginPath();c.arc(3.2,0,.64,0,tau);c.fill();
  }
  return {init,step,event,hud,build,flat,aim,goal,limit:50,shadows:11,
    summary:s=>"최장 "+s.best.toFixed(2)+" m · 유효 투척 3회"};
})();
if(typeof module!=="undefined")module.exports=game;
