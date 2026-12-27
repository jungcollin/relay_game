"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const tau=Math.PI*2;
  const arm=(x,z)=>Math.round((Math.atan2(x,-z)+tau)*5/tau)%5;
  const angles=Array.from({length:5},(_,j)=>j*tau/5);
  function init(){return {x:0,z:0,arm:0,tilt:0,flow:0,fill:[0,0,0,0,0],heat:1,spill:0,freeze:0,metal:0};}
  function step(s,i,dt){
    const touch=i.held&&!i.key;
    const k=Math.hypot(i.ax,i.ay)||1;
    const x=touch?(i.x-i.startX)*3.1:i.ax*.64/k;
    const z=touch?(i.y-i.startY)*4.6:i.ay*.64/k;
    s.x=approach(s.x,clamp(x,-1,1),5.64);
    s.z=approach(s.z,clamp(z,-1,1),5.64);
    if(s.done===5){
      s.flow=0;s.freeze=clamp(s.freeze+dt*.39);
      if(s.freeze>=1)win(s);
      return;
    }
    s.tilt=Math.hypot(s.x,s.z);
    if(s.tilt>.19)s.arm=arm(s.x,s.z);
    s.flow=clamp((s.tilt-.197)*1.72);
    const overshoot=s.fill[s.arm]===1;
    s.heat=clamp(s.heat+dt*(s.flow>.19?.17:-.084));
    s.spill=clamp(s.spill+dt*((s.tilt>.87?.42:overshoot?.295*s.flow:-.026)));
    if(s.heat===0){fail(s,"별빛이 굳었어요");return;}
    if(s.spill===1){fail(s,"틀 밖으로 넘쳤어요");return;}
    if(!overshoot){
      s.fill[s.arm]=clamp(s.fill[s.arm]+s.flow*dt*.242);
      if(s.fill[s.arm]===1){
        s.done++;s.score+=435;
        tell(s,s.done<5?"다른 꼭짓점으로":"별빛이 식고 있어요","ok",1.28);
      }
    }
    s.metal=s.fill.reduce((a,b)=>a+b)/5;
  }
  function hud(s){
    const warning=s.tilt>.87||s.spill>.48;
    return {label:"주형",count:s.done+" / 5",metric:s.done<5?"따르는 각도":"굳히기",
      gauge:s.done<5?[s.tilt,.355,.864]:[s.freeze],reading:"넘침 "+Math.floor(s.spill*100)+"%　열기 "+Math.ceil(s.heat*100)+"%",
      hot:warning||s.heat<.3,cue:s.done===5?"별빛 응고 중":s.tilt>.87?"조금 덜 기울이세요":s.fill[s.arm]===1?"빈 꼭짓점 쪽으로 끌어 주세요":
        s.flow<.19?"꼭짓점 방향으로 끌어 주세요":["위","오른쪽","오른쪽 아래","왼쪽 아래","왼쪽"][s.arm]+" "+Math.round(s.fill[s.arm]*100)+"%"};
  }
  function build(k){
    const {main,T,m,mat,group,mesh,ring,cylinder,oval}=k;
    const deck=k.pedestal(main,0,0,1.718,m.enamel);
    k.contact(main,0,0,0,5.31,4.26);
    k.bolts(deck,1.583,.261,20);
    const dark=mat(0x101522,.35,.455);
    const light=mat(0xffcf42,.32,.21,{emissive:0xa94c03});
    const enamel=mat(0x254680,.41,.284);
    const coordinates=(r,u)=>[r*Math.sin(u),-r*Math.cos(u)];
    const poly=(parent,points,material,depth,y,bevel=.018)=>{
      const shape=new T.Shape();
      points.forEach(([x,z],j)=>shape[j?"lineTo":"moveTo"](x,-z));
      shape.closePath();
      const geom=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:3});
      const part=mesh(parent,material,geom,0,y,0);part.rotation.x=-Math.PI/2;
      return part;
    };
    const star=(r,q)=>angles.flatMap(a=>[coordinates(r,a),coordinates(q,a+tau/10)]);
    poly(deck,star(1.54,.771),m.brass,.183,.258,.035);
    poly(deck,star(1.434,.661),dark,.026,.453);
    const mainStar=group(deck);
    const hub=poly(mainStar,angles.map(a=>coordinates(.61,a+tau/10)),light,.046,.497);
    const streamMat=mat(0xffa924,.18,.21,{emissive:0xff721a});
    const jewel=mat(0xafffff,.27,.184,{emissive:0x4f868a});
    const arms=angles.map(a=>{
      const holder=group(mainStar,0,.515,0);
      holder.rotation.y=-a;
      const wedge=poly(holder,[[-.353,-.49],[0,-1.403],[.353,-.49]],light,.044,0,.009);
      wedge.geometry.translate(0,-.49,0);wedge.position.z=-.49;
      const lamp=oval(holder,jewel,0,-.182,-1.615,.077,.059,.077);
      const link=ring(holder,m.brass,0,-.161,-1.624,.105,.018);
      return {wedge,lamp};
    });
    const vessel=group(main,-1.14,1.91,-.721);
    k.vase(vessel,enamel,0,-.288,0,[[.272,0],[.341,.14],[.407,.546],[.423,.574]]);
    for(const y of [-.245,.113,.292])ring(vessel,m.brass,0,y,0,.297+(y+.252)*.232,.026);
    const fluid=cylinder(vessel,streamMat,0,.208,0,.348,.039);
    vessel.rotation.order="YXZ";
    k.path(vessel,m.brass,[[-.304,.161,0],[-.71,.203,0],[-.741,-.031,0],[-.331,-.146,0]],.048);
    const flux=cylinder(main,streamMat,0,0,0,.033,1,.046);
    const axis=k.v(0,1,0),from=k.v(),to=k.v();
    const stars=Array.from({length:30},(_,j)=>({obj:oval(main,light,0,0,0,.011+j%4*.003),a:k.random()*tau,r:k.random()*1.2,q:k.random()}));
    return (s,t)=>{
      const idle=s.mode==="menu",q=idle?.29:s.flow;
      const phase=idle?1:s.freeze;
      light.color.copy(k.color(0xd5630b)).lerp(k.color(0xd49529),phase);
      light.emissive.setRGB(.76,.192,.004).multiplyScalar(1-.82*phase);
      hub.visible=idle||s.metal>.003;
      hub.scale.setScalar(idle?1:clamp(s.metal*9,.04,1));
      mainStar.position.y=(idle?.19:phase*.48)+(idle&&!k.reduced?.018*Math.sin(t*2):0);
      arms.forEach(({wedge,lamp},j)=>{
        const fill=idle?1:s.fill[j];
        wedge.visible=fill>0;
        wedge.scale.y=clamp(fill,.01,1);
        lamp.material=fill===1?light:j===s.arm&&s.tilt>.191?streamMat:jewel;
      });
      vessel.rotation.z=-.026-q*1.04;
      vessel.position.y=1.702+phase*.217;
      const [x,z]=coordinates(.533+.77*s.fill[s.arm],angles[s.arm]);
      vessel.rotation.y=idle?0:-Math.atan2(z-vessel.position.z,x-vessel.position.x);
      vessel.updateWorldMatrix(true,false);
      from.set(.398,.264,0);vessel.localToWorld(from);
      to.set(x,.59,z);
      flux.visible=!idle&&s.flow>.023;
      flux.position.copy(from).lerp(to,.5);
      flux.scale.set(q,from.distanceTo(to),q);
      flux.quaternion.setFromUnitVectors(axis,from.sub(to).normalize());
      fluid.position.y=idle?.193:.174-.128*s.metal;
      k.flame.position.set(x,1.02,z);k.flame.intensity=q*.85;
      stars.forEach(({obj,q,a,r})=>{
        const u=k.reduced?q:(q+t*.247)%1;
        obj.position.set(r*Math.sin(a+u),.637+u*1.6,r*Math.cos(a+u));
        obj.visible=(idle||s.metal>.02)&&u<.79;obj.scale.setScalar(.018*(1-u));
      });
    };
  }
  function flat(ctx,s){
    for(const [j,a] of angles.entries()){
      ctx.save();ctx.rotate(a);
      ctx.fillStyle=s.arm===j?"#87eeff":"#142e45";ctx.fillRect(-.2,-1.39,.4,1.39);
      ctx.fillStyle="#ffce69";ctx.fillRect(-.18,-1.33*s.fill[j],.36,1.36*s.fill[j]);ctx.restore();
    }
  }
  return {init,step,hud,build,flat,width:4.78,aim:.702,angle:.685,light:"day",limit:56,
    summary:s=>"꼭짓점 다섯 곳 완성 · 넘침 "+Math.floor(100*s.spill)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
