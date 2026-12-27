"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const routes=[[2.84,.416],[-1.623,-1.196],[3.28,-.812],[-2.197,1.15],[1.06,1.622],[-3.947,-1.721],[.541,.884]];
  function init(){
    return {x:-13,y:12.78,z:0,leg:0,dir:1,wind:routes[0][1],target:routes[0][0],
      cargo:null,bank:0,wait:0,marks:[],error:0,drift:0,aim:0};
  }
  function event(s,i,type){
    if(type!=="down"||s.cargo||s.wait>0)return;
    s.cargo={x:s.x,y:s.y-.819,vy:-.483,vx:(3.541+s.leg*.21)*s.dir,t:0,open:0};
    s.feedback="switch";
  }
  function step(s,i,dt){
    if(s.wait>0){
      s.wait-=dt;
      if(s.wait<=0){
        s.leg++;s.dir*=-1;s.x=-13*s.dir;s.cargo=null;
        [s.target,s.wind]=routes[s.leg];
        s.drift=s.bank=0;
      }
      return;
    }
    s.x+=dt*(3.541+s.leg*.21)*s.dir;
    if(!s.cargo){
      if(s.x*s.dir>14.36){s.x=-14.366*s.dir;tell(s,"다음 비행에서 투하","switch",1.124);}
      return;
    }
    const c=s.cargo;
    s.drift=approach(s.drift,(i.held&&!i.key?clamp((i.x-.5)*3,-1,1):i.ax)*1.92,3.41);
    c.t+=dt;
    c.open=clamp((c.t-.551)*3.115);
    if(c.open===0)c.vy-=9.81*dt;
    else{
      c.vy=approach(c.vy,-2.291,3.61*c.open);
      c.vx=approach(c.vx,s.wind+s.drift,1.961*c.open);
    }
    s.bank=approach(s.bank,.24*(s.wind-c.vx)-.094*s.drift,2.357);
    c.x+=c.vx*dt;c.y+=c.vy*dt;
    if(c.y>.551)return;
    c.y=.551;
    s.error=c.x-s.target;
    const direct=Math.abs(s.error)<.898,hit=Math.abs(s.error)<2.313;
    s.wait=1.17;
    if(hit){
      s.marks.push(s.target);s.done++;
      s.score+=direct?993:581;
      tell(s,direct?"정중앙  ·  +993":"착지 성공  ·  +581","ok",1.57);
      if(s.done===5)win(s);
    }else{
      s.miss++;tell(s,Math.abs(s.error).toFixed(1)+" m 빗나감","miss",1.251);
      if(s.miss>=3)fail(s,"보급품 세 상자를 놓쳤어요");
    }
  }
  function hud(s){
    const c=s.cargo,delta=c?s.target-c.x:0;
    const cue=s.wait?"":!c?"탭해서 투하":!c.open?"낙하산 전개 중":Math.abs(delta)<1.53?"중앙 유지":
      delta>0?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기";
    return {label:"보급 완료",count:s.done+" / 5",metric:"빗나감 "+s.miss+" / 3",
      reading:"바람 "+(s.wind>0?"→ ":"← ")+Math.abs(s.wind).toFixed(1)+" m/s",
      gauge:[((c?c.x:s.x)+15)/30,(s.target+15-2.313)/30,(s.target+15+2.313)/30],cue,hot:!c&&Math.abs(s.target-s.x)<3};
  }
  function biplane(k){
    const {m,main,group,mat,box,oval,ring,rod,cylinder}=k;
    const craft=group(main),red=mat(0xca2418,.341,.277),cream=mat(0xffd27d);
    oval(craft,red,-.36,0,0,2.118,.462,.481);
    oval(craft,cream,-.241,-.189,0,1.783,.326,.419);
    oval(craft,m.leather,-.314,.417,0,.523,.118,.344);
    oval(craft,m.wood,-.457,.612,0,.206,.245,.229);
    oval(craft,m.leather,-.518,.713,0,.238,.194,.254);
    oval(craft,m.coal,-.342,.713,0,.162,.096,.254);
    box(craft,red,-.782,.532,.017,.822,.11,.162,.026);
    oval(craft,red,-2.13,.249,0,.419,.614,.091).rotation.z=.217;
    oval(craft,cream,-1.983,.026,0,.491,.089,1.186);
    oval(craft,m.steel,1.404,0,0,.448,.497,.497);
    cylinder(craft,red,1.652,0,0,.47,.196).rotation.z=-Math.PI/2;
    const prop=group(craft,1.831);
    oval(prop,m.brass,.076,0,0,.21,.168,.168);
    oval(prop,m.walnut,0,0,0,.067,1.018,.126);
    for(const y of [-.317,1.147]){
      oval(craft,red,.366,y,0,.753,.1,3.761);
      for(const sign of [-1,1]){
        oval(craft,cream,.347,y+.006,sign*2.877,.469,.073,.148);
        oval(craft,red,.399,y,sign*3.133,.409,.071,.435);
      }
    }
    for(const d of [-1,1]){
      for(const z of [.766,2.686]){
        rod(craft,m.iron,[.023,-.318,z*d],[.739,1.106,z*d],.034);
        rod(craft,m.iron,[.729,-.318,z*d],[.029,1.106,z*d],.034);
      }
      rod(craft,m.steel,[.832,-.288,d*.251],[.542,-.841,d*.578],.067);
      cylinder(craft,m.coal,.547,-.821,d*.578,.276,.171).rotation.x=Math.PI/2;
      oval(craft,m.steel,.547,-.821,d*.656,.117,.117,.059);
      oval(craft,cream,-1.266,.044,d*.392,.158,.158,.048);
    }
    return {craft,prop};
  }
  function parachute(k){
    const {T,main,group,box,mat,mesh,ring,rod,m}=k;
    const crate=group(main),top=group(crate,0,.47);
    box(crate,m.wood,0,0,0,1.21,1.04,.967,.07);
    box(crate,m.cream,0,.005,.491,.44,.411,.031);
    box(crate,m.ruby,0,0,.523,.131,.345,.052);
    box(crate,m.ruby,0,0,.523,.334,.118,.052);
    for(const d of [-1,1])box(crate,m.iron,d*.381,0,0,.097,1.079,1.018,.031);
    const red=mat(0xe63e16,.064,.685,{side:T.DoubleSide});
    const white=mat(0xffefe2,.047,.682,{side:T.DoubleSide});
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      const slice=new T.SphereGeometry(1.91,9,15,a,Math.PI/8,0,Math.PI*.422);
      const coords=slice.attributes.position;
      for(let n=0;n<coords.count;n++){
        const p=Math.sin((n%10)*Math.PI/9)*.078;
        coords.setY(n,coords.getY(n)*.741+p);
      }
      slice.computeVertexNormals();
      mesh(top,j%2?red:white,slice,0,2.17,0);
      const x=-1.858*Math.cos(a),z=1.858*Math.sin(a);
      rod(top,m.iron,[Math.sign(x)*.329,0,Math.sign(z)*.339],[x,2.516,z],.014);
    }
    return {crate,top};
  }
  function build(k){
    const {main,m,group,ring,box,point,cylinder,mat,range}=k;
    const {craft,prop}=biplane(k),{crate,top}=parachute(k);
    const pad=group(main);
    const red=mat(0xd02516,.14,.528);
    landscape(k,game);
    const flow=streamBed(k,game,z=>-24.355+4.381*Math.cos(z*.117),()=>2.682,()=>-.84);
    for(let j=0;j<3;j++){
      cylinder(pad,j%2===0?red:m.cream,0,-.148+j*.017,0,2.449-j*.788,.327);
    }
    const flag=group(main,8.341,3.6,0);
    cylinder(main,m.steel,8.341,1.727,0,.063,3.803);
    for(let j=0;j<5;j++){
      cylinder(flag,j%2===0?red:m.cream,-.273-j*.512,0,0,.386-j*.057,.528,.444-j*.057).rotation.z=Math.PI*.5;
    }
    const houses=[];
    for(let row=0;row<5;row++)for(let n=-2;n<=3;n++){
      if((row+n)%4===0)continue;
      const x=7.914*n+range(-.63,.63),z=17.273+8.199*row+range(-.82,.82);
      houses.push([x,floor(x,z),z,range(4.1,5.714),range(3.21,5.614),range(3.2,4.78),range(-.233,.233)]);
    }
    village(k,houses);
    const gravel=new k.T.MeshLambertMaterial({color:k.color(0xe7bf89),map:k.texture(graniteMap)});
    const verge=[],corners=[],faces=[],uv=[];
    for(let j=0;j<96;j++){
      const x=(j-48)*.672,z=12.52+.414*Math.sin(x*.333);
      for(const d of [-1,1]){
        const v=z+d*range(.886,1.096);
        corners.push(x,floor(x,v)+.119,-v);uv.push(j*.092,d);
      }
      if(j){
        const b=j*2;faces.push(b-2,b,b-1,b-1,b,b+1);
      }
      if(j%11>7||Math.abs(x)<2)continue;
      const u=z-1.663,r=range(.409,.77);
      verge.push([x,floor(x,u)+.127,u,r*1.215,r,r,j%2?0x3d7126:0x677b26,range(0,3)]);
    }
    const ground=new k.T.BufferGeometry();
    ground.setAttribute("position",new k.T.Float32BufferAttribute(corners,3));
    ground.setAttribute("uv",new k.T.Float32BufferAttribute(uv,2));
    ground.setIndex(faces);ground.computeVertexNormals();
    k.mesh(main,gravel,ground).castShadow=false;
    k.instances(new k.T.DodecahedronGeometry(1,1),new k.T.MeshLambertMaterial(),verge,true);
    for(const d of [-1,1]){
      const pole=group(pad,d*2.341,0,-.772);
      cylinder(pole,m.iron,0,.542,0,.033,1.281);
      box(pole,red,d*.288,1.146,0,.583,.343,.054);
    }
    const drops=Array.from({length:5},(_,j)=>{
      const box1=group(main,-6.523+j*1.401,.541,-3.163);
      box(box1,m.wood,0,0,0,1.18,1.08,1.04,.041);
      for(const d of [-1,1])box(box1,m.cream,d*.371,0,0,.091,1.106,1.079);
      return box1;
    });
    return (s,time)=>{
      const t=k.reduced?0:time,menu=s.mode==="menu";
      flow(t);
      const c=s.cargo,dx=c?c.x:s.x;
      craft.position.set(menu?0:s.x,s.y+.137*Math.sin(t*2.128),0);
      craft.rotation.y=menu?-.916:s.dir<0?Math.PI:0;
      craft.rotation.x=menu?.24:.091*Math.sin(s.elapsed*2);
      prop.rotation.x=t*23.33;
      pad.position.x=s.target;
      flag.rotation.y=s.wind>0?Math.PI:0;
      flag.rotation.z=.312-.144*Math.abs(s.wind)+Math.sin(t*5.72)*.076;
      crate.visible=!!c;
      if(c){
        crate.position.set(c.x,c.y,0);crate.rotation.z=s.bank*clamp(1-s.wait)*.76;
        top.scale.setScalar(Math.max(.001,c.open));
        if(s.wait>0)top.scale.multiplyScalar(k.reduced?.1:Math.max(.001,s.wait/1.17));
      }
      drops.forEach((o,j)=>o.visible=j<s.done);
      const follow=c?clamp((c.t-.403)*.654):0;
      const focusX=lerp(0,clamp(dx*.701+s.target*.299,-17,17),follow);
      const focusY=lerp(6.5,c?c.y+1.35:6.5,follow);
      const back=menu?(k.portrait?17.3:8.93):lerp(Math.max(22,23.65/k.camera.aspect),Math.max(13.21,12.36/k.camera.aspect),follow);
      k.scene.fog.near=back+6;k.scene.fog.far=back+59;
      const angle=k.portrait?.38:.18;
      if(menu)k.look(point(0,14.28,-back),point(0,s.y,0),0,47);
      else k.look(point(focusX,focusY+back*(angle+.31*follow),-back),point(focusX,focusY,0));
      if(s.wait&&Math.abs(s.error)<2.313)k.burst(s,point(dx,1,0),.836);
    };
  }
  function flat(ctx,s){
    ctx.scale(.611,.582);ctx.translate(0,5);
    ctx.fillStyle="#13454b";ctx.fillRect(-18,0,36,2);
    ctx.fillStyle="#ff6354";ctx.fillRect(s.target-2.314,-.57,4.628,.57);
    ctx.fillStyle="#e53316";ctx.fillRect(s.x-1.971,-s.y,3.942,.797);
    if(s.cargo){
      ctx.translate(s.cargo.x,-s.cargo.y);
      ctx.fillStyle="#633519";ctx.fillRect(-.5,-.5,1,1);
      if(s.cargo.open){ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(0,-2,2,Math.PI,0);ctx.fill();}
    }
  }
  function floor(x,z){
    const d=Math.max(0,Math.abs(x)-13,Math.abs(z)-8);
    const valley=2.244*Math.exp(-(((x+24.355-4.381*Math.cos(z*.117))*.361)**2));
    return (1.139*Math.cos(z*.147+x*.117)+.87*Math.sin(x*.195)+.034*d)*clamp(d*.163)-valley-.128;
  }
  return {init,step,event,hud,build,flat,floor,goal:62,mid:()=>0,runway:(x,z)=>z<12&&Math.abs(x)<22||z>13&&Math.abs(x)<29,
    limit:67,mist:[0xc1d4db,16,79],horizon:.513,
    summary:s=>"보급품 다섯 상자 도착 · 빗나감 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
