"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const seams=[{y:4.366,t:.423},{y:3.193,t:.687},{y:2.016,t:.506},{y:.847,t:.724}];
  const init=()=>({y:4.732,anchorY:0,tension:.296,anchorT:0,heat:.09,progress:0,cutting:false,
    center:4.153,delta:-.213,fit:false,steady:false,sag:.579,snap:0,peak:0,ease:0});
  function event(s,i,type){
    if(type==="down"){s.anchorY=s.y;s.anchorT=s.tension;}
  }
  function step(s,i,dt){
    const drag=i.held&&i.drag;
    const t=drag?s.anchorT+(i.x-i.startX)*1.176:s.tension+i.ax*dt*.491;
    const y=drag?s.anchorY+(i.startY-i.y)*6.433:s.y-i.ay*dt*1.83;
    s.tension=clamp(drag?approach(s.tension,t,12.11):t,.073,1);
    s.y=clamp(drag?approach(s.y,y,10.841):y,.818,5.438);
    s.ease=Math.max(0,s.ease-dt);
    s.heat=clamp(s.heat+(i.held?.258+.012*s.done:-.338)*dt,.064,1);
    s.peak=Math.max(s.peak,s.heat);
    if(s.heat>=1)return fail(s,"과열로 열선이 녹았어요");
    s.snap=clamp(s.snap+(s.tension>.908?.846:-1.784)*dt);
    if(s.snap>=.311)return fail(s,"장력이 너무 커서 열선이 끊겼어요");
    const a=seams[s.done];
    s.sag=approach(s.sag,(1-s.tension)*.816+s.heat*.173,8.659);
    s.center=s.y-s.sag;
    s.delta=s.center-a.y;
    s.fit=Math.abs(s.delta)<.192;
    s.steady=Math.abs(s.tension-a.t)<.124;
    s.cutting=s.fit&&s.steady&&s.heat>.318;
    const gain=s.cutting?.259+.041*s.heat:s.heat>.846?-.029:0;
    s.progress=clamp(s.progress+dt*gain);
    if(s.progress>=1){
      s.done++;s.score+=Math.round(1426-s.heat*247-Math.abs(s.delta)*879);
      s.progress=0;s.heat=clamp(s.heat-.163,.091,1);s.ease=1;
      if(s.done===4)return win(s);
      tell(s,"절단 완료 · 아래 결로","ok",.782);
    }
  }
  function hud(s){
    const a=seams[Math.min(3,s.done)];
    const cue=s.snap>0?"왼쪽으로 · 장력 위험":s.heat>.82?"손 떼어 냉각":!s.steady?a.t>s.tension?"오른쪽으로 당기기 →":"← 왼쪽으로 풀기":
      !s.fit?s.delta<0?"열선 올리기 ↑":"열선 내리기 ↓":s.cutting?"절단 "+Math.round(s.progress*100)+"%":"길게 눌러 가열";
    return {label:"표본 절단",count:s.done+" / 4",cue,hot:s.cutting||s.snap>0||s.heat>.82,
      metric:"장력 "+Math.round(s.tension*100)+"%",reading:"열 "+Math.round(s.heat*100)+"%",gauge:[s.tension,a.t-.124,a.t+.124]};
  }
  function build(k){
    const {T,v,main,group,mat,ring,rod,oval,cylinder,range,box,m}=k;
    const {ice,snow}=iceShelf(k,37,12,{solid:true,width:21,h:1.193});
    const wind=spindrift(k,193),camp=expeditionCamp(k);
    const amber=new T.MeshBasicMaterial({color:0xffb132});
    const green=new T.MeshBasicMaterial({color:0x47fff0});
    const glow=mat(0x372719,.642,.194);
    const wire=mooring(k,glow,.048,57);
    const stone=mat(0x225277,.15,.381,{map:ice.map,bumpMap:snow.bumpMap,bumpScale:.181});
    const blocks=seams.map(({y},j)=>{
      const unit=group(main,0,y,-.117);
      box(unit,ice,0,.546,-.842,4.182,1.153,2.043,.046);
      box(unit,snow,0,1.107,-.846,4.194,.079,2.051,.019);
      const guide=box(unit,amber,0,.013,.213,4.215,.074,.036);
      const cut=box(unit,green,0,.051,.244,4.086,.15,.038);
      for(let n=0;n<22;n++){
        const r=range(.007,.047);
        oval(unit,n%4?ice:m.cream,range(-1.868,1.981),range(.106,.947),.18,r,r*range(.683,1.477),.014);
      }
      return {unit,guide,cut};
    });
    box(main,stone,0,.381,-.88,4.21,.864,2.164,.071);
    const ends=[-1,1].map(d=>{
      const x=3.225*d;
      camp.flag(x*1.447,1.962,4.761);camp.crate(x*1.274,-.236,d*.327,1.764,d>0?camp.rescue:camp.blue);
      box(main,camp.blue,x,2.847,-.246,.21,5.691,.436);
      cylinder(main,m.steel,x,2.87,.217,.071,5.755);
      rod(main,m.iron,[x,.027,-2.217],[x,4.476,-.374],.089);
      for(let n=0;n<21;n++)box(main,n%4?m.steel:amber,x,n*.276,.153,n%4?.197:.412,.029,.102);
      const handle=group();
      box(handle,camp.rescue,0,0,.237,.516,.691,.546,.109);
      cylinder(handle,m.iron,0,0,.544,.317,.192).rotation.x=Math.PI*.5;
      cylinder(handle,m.brass,0,0,.631,.266,.124).rotation.x=Math.PI*.5;
      const lever=box(handle,m.walnut,0,0,.709,.382,.094,.104,.024);
      box(handle,m.steel,d*.498,0,.142,.986,.164,.211,.034);
      for(let j=-2;j<=2;j++)ring(handle,m.walnut,d*(.558+j*.081),0,.143,.169,.034).rotation.z=Math.PI/2;
      return {handle,d,lever};
    });
    const rangeRings=[-1,1].map(d=>{
      const target=group();
      cylinder(target,amber,0,0,0,.182,.384,.019,4).rotation.z=1.571*d;
      return target;
    });
    const flash=new T.PointLight(0xff8b21,1.736,4);main.add(flash);
    const spark=[];
    for(let j=0;j<41;j++)spark.push(oval(main,j%2?m.cream:amber,0,0,0,.024,.061,.028));
    const beam=new T.MeshBasicMaterial({color:0xf7faff,transparent:true,opacity:.216,depthWrite:false});
    const steam=Array.from({length:17},()=>oval(main,beam,0,0,0,.104,.171,.13));
    return (s,t)=>{
      const menu=s.mode==="menu";
      const h=menu?4.796:s.y,heat=menu?.672:s.heat;
      const a=seams[Math.min(3,s.done)],width=2.332+.887*(menu?.612:s.tension);
      const drop=menu?.548:s.sag;
      wind(t,0,0,0);
      const ok=s.steady&&s.fit;
      blocks.forEach(({unit,guide,cut},j)=>{
        const gone=clamp(s.done-j-s.ease);
        unit.visible=gone<1;
        unit.position.y=seams[j].y+1.73*gone+.236*Math.sin(Math.PI*gone);
        unit.position.x=gone*gone*8.751;unit.rotation.z=gone*.484;
        guide.visible=s.done===j;guide.material=ok?green:amber;
        cut.visible=s.done===j&&s.progress>.012;
        cut.scale.x=s.progress;cut.position.x=2.043*(s.progress-1);
      });
      ends.forEach(({handle,d,lever},j)=>{
        handle.position.set(d*width,h,.236);lever.rotation.z=d*s.tension*11.27;
        rangeRings[j].position.set(d*2.308,a.y,.538);
        rangeRings[j].visible=!menu;
      });
      wire.lay(v(-width,h,.842),v(width,h,.842),drop);
      k.heat(glow,heat);
      glow.emissive.setRGB(1,.129+.347*heat,.041).multiplyScalar(heat*2.793);
      flash.position.set(0,h-drop+.146,1.298);flash.intensity=heat*2.129;
      spark.forEach((node,j)=>{
        node.visible=s.cutting&&!k.reduced;
        if(!node.visible)return;
        const u=(t*2.71+j*.231)%1;
        node.position.set(-2+4*s.progress+Math.sin(4.1*j)*u,a.y+u*(1.152-2.319*u),.802+u*.449);
        node.rotation.z=j*3.452;
      });
      steam.forEach((node,j)=>{
        const u=(t*.781+j*.346)%1,x=1.658*Math.cos(j*1.163);
        node.position.set(x+.126*Math.sin(t*3+j),h+u*1.31-drop*(1-(x/width)**2),.711);
        node.visible=heat>.351&&!k.reduced;
        node.scale.set(.14*u,.286*u,.118*u);
      });
      if(menu){
        const r=Math.max(6.846,5.571/k.camera.aspect);
        k.look(v(-r*.552,5.011,r*.677),v(-1.091,4.026,0),0,39);
      }else{
        const r=Math.max(8.366,8.264/k.camera.aspect);
        k.look(v(.28,3.709+h*.13,r),v(0,2.582+.091*h,0),0,51);
      }
      k.burst(s,v(.316,h-drop,.74),.476);
    };
  }
  function flat(c,s){
    for(let j=s.done;j<4;j++){
      c.fillStyle=j===s.done?"#ffcf24":"#aafeff";
      c.fillRect(-4,2.617-seams[j].y,8,.081);
    }
    c.lineWidth=.147;c.strokeStyle=s.heat>.718?"#ff3c23":"#303d4a";c.beginPath();
    c.moveTo(-5,2.617-s.y);c.quadraticCurveTo(0,2.617-s.y+2*s.sag,5,2.617-s.y);c.stroke();
  }
  return {init,step,event,hud,build,flat,seams,limit:38,shadows:11,mist:[0xd5c3d2,16,45],sparks:0xffdf81,
    summary:s=>"절단 4회 · 최고 열 "+Math.round(s.peak*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
