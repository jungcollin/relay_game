"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const colors=[0x66ffd1,0xff8bb5,0xa689ff,0x6cf4fb,0xffcf68,0xf587ff];
  const ribbons=[[-5.21,10.36],[4.36,15.134],[-2.89,5.499],[5.614,10.39],[-4.483,14.394],[1.752,8.127]];
  const depth=(x,y)=>Math.sqrt(Math.max(7,23*23-x*x-(y-2)*(y-2)));
  function next(s){
    const p=ribbons[s.done];
    if(!p)return;
    const x=p[0]+2.068*Math.sin(s.elapsed*.987+s.done*1.371);
    const y=p[1]+1.347*Math.sin(s.elapsed*.947-s.done*.751);
    return {x,y,z:depth(x,y)};
  }
  function init(){
    return {x:0,y:7,z:depth(0,7),vx:0,vy:0,roll:0,aimX:0,aimY:7,tension:.22,
      burn:0,rush:0,wind:0,caught:0,stable:0,delay:0,slack:true};
  }
  function step(s,i,dt){
    const held=i.held&&!i.key;
    s.slack=!(held||i.ax||i.ay);
    const t=s.elapsed;
    s.rush=Math.max(0,Math.sin(t*1.314-1.736))**4;
    s.wind=Math.sin(t*.89)*(1.89+.256*s.done)+2.412*s.rush;
    if(held){
      s.aimX=clamp((i.x-.5)*23.3,-9.12,9.12);
      s.aimY=clamp(10.351+(.5-i.y)*23.5,2.51,17.7);
    }else{
      s.aimX=clamp(s.aimX+i.ax*dt*10.824,-9.12,9.12);
      s.aimY=clamp(s.aimY-i.ay*dt*9.423,2.51,17.72);
      if(s.slack)s.aimY-=dt*2.464;
    }
    const dx=s.aimX-s.x,dy=s.aimY-s.y;
    const load=.083+.047*Math.abs(s.x)+.037*Math.max(0,s.y-8)+.47*s.rush;
    const strain=clamp(Math.hypot(dx,dy)*.123)*.61;
    s.tension=approach(s.tension,(load+strain)*(s.slack?.39:1),3.14);
    s.burn=clamp(s.burn+dt*(s.tension>.945?1.413:-1.323));
    const turn=clamp(2.391*dx,-6.832,6.832);
    s.vx=approach(s.vx,turn+s.wind,2.728);
    s.vy=approach(s.vy,clamp(1.835*dy,-5.437,5.437)+.791*Math.cos(t)-.056*Math.abs(turn),2.79);
    s.roll=approach(s.roll,-s.vx*.071,3.174);
    s.x=clamp(s.x+s.vx*dt,-10.587,10.587);
    s.y=clamp(s.y+s.vy*dt,0,18.849);s.z=depth(s.x,s.y);
    if(s.burn>=1)return fail(s,"돌풍에 연줄이 끊어졌어요");
    if(s.y<1.633)return fail(s,"연이 바위에 닿았어요");
    s.delay=Math.max(0,s.delay-dt);
    const p=next(s);
    const dist=Math.hypot(p.x-s.x,p.y-s.y);
    const steady=s.tension<.911;
    const n=dist<2.014-s.done*.073&&steady&&!s.delay;
    s.caught=clamp(s.caught+dt*(n?.391:-.376));
    if(n)s.stable+=dt*(1-s.tension);
    if(s.caught>=1){
      s.done++;s.score+=572+Math.round(200*s.stable);
      s.delay=1.248;s.stable=s.caught=0;
      tell(s,"극광 리본  +1","ok",1.023);
      if(s.done===6)win(s);
    }
  }
  function hud(s){
    const p=next(s)||s;
    const stress=s.tension>.847;
    const dx=p.x-s.x,dy=p.y-s.y;
    const cue=stress?"연줄을 잠깐 놓으세요":s.y<3.531?"위로 당겨요":
      s.delay?"":Math.hypot(dx,dy)<1.64?"빛을 모으는 중":Math.abs(dx)>Math.abs(dy)?
      dx>0?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기":dy>0?"위로 끌기":"아래로 끌기";
    return {label:"극광 리본",count:s.done+" / 6",metric:"장력 "+Math.round(s.tension*100)+"%",
      reading:s.rush>.58?"돌풍":"빛 "+Math.floor(s.caught*100)+"%",hot:stress||s.y<3.531,
      cue,gauge:[s.tension,0,.911]};
  }
  function kiteFrame(k){
    const {T,group,m,main,mat,triangles,path,rod,oval}=k;
    const rig=group(main);
    const silk=hex=>mat(hex,.113,.558,{side:T.DoubleSide,emissive:k.color(hex).multiplyScalar(.391)});
    const red=silk(0xff2348),sapphire=silk(0x356dee),saffron=silk(0xffbd25),snow=silk(0xffe3b8);
    for(const d of [-1,1]){
      const a=[0,2.362,0],b=[d*2.131,.297,0],c=[0,-2.467,0],o=[0,.297,.336];
      const v=[a,b,c,o,[d*.956,.31,.294],[d*.834,1.128,.151],[d*.722,-.993,.144],
        [d*1.436,.91,.026],[d*1.363,-.658,.056]];
      triangles(rig,red,v,[[0,5,3],[3,4,5],[2,6,3],[3,4,6]]);
      triangles(rig,saffron,v,[[5,7,4],[4,8,6],[0,7,5],[2,6,8]]);
      triangles(rig,sapphire,v,[[7,1,4],[4,1,8]]);
      path(rig,m.brass,[a,v[7],b,v[8],c],.05);
      rod(rig,m.walnut,[0,.321,.367],b,.047);
      rod(rig,m.cream,[0,0,1.25],b,.022);
      oval(rig,snow,d*1.891,.295,.056,.092);
    }
    path(rig,m.brass,[[0,2.362,0],[0,.297,.362],[0,-2.467,0]],.044);
    oval(rig,saffron,0,.273,.371,.514,.507,.097);
    oval(rig,red,0,.275,.394,.381,.381,.112);
    return rig;
  }
  function silk(k,mat,count){
    const g=new k.T.BufferGeometry(),vertices=new k.T.BufferAttribute(new Float32Array(count*6),3);
    g.setAttribute("position",vertices);
    const faces=[];
    for(let j=1;j<count;j++){const a=j*2;faces.push(a-2,a-1,a,a-1,a+1,a);}
    g.setIndex(faces);
    const band=k.mesh(k.main,mat,g);band.frustumCulled=false;band.castShadow=false;
    return f=>{
      for(let n=0;n<count;n++){
        const [x,y,z,wx,wy]=f(n/(count-1));
        vertices.setXYZ(2*n,x-wx,y-wy,z);
        vertices.setXYZ(2*n+1,x+wx,y+wy,z);
      }
      vertices.needsUpdate=true;
    };
  }
  function build(k){
    const {T,point,main,mat,range,ring,group,mesh,instances}=k;
    const rig=kiteFrame(k);
    const stripe=hue=>new T.MeshBasicMaterial({color:hue,side:T.DoubleSide,transparent:true,opacity:.857,depthWrite:false});
    const tails=[0xffb71e,0xff3562,0x51fbde].map(c=>silk(k,stripe(c),34));
    const wave=stripe(0x3cfcc4),outer=stripe(0x56ffbd);
    outer.opacity=.263;
    const ribbon=silk(k,wave,74),halo=silk(k,outer,74);
    const line=stripe(0xffedc7),thread=silk(k,line,34);
    const post=group(main,0,1.8,0);
    k.cylinder(post,k.m.wood,0,-10,0,.243,20,.322);
    k.cylinder(post,k.m.brass,0,0,0,.224,1.02).rotation.z=Math.PI/2;
    for(const d of [-1,1]){
      k.cylinder(post,k.m.bronze,d*.41,0,0,.414,.11).rotation.z=Math.PI/2;
      k.rod(post,k.m.iron,[0,-.888,0],[d*.469,0,0],.078);
    }
    for(let j=-3;j<=3;j++)ring(post,k.m.cream,j*.083,0,0,.263,.046).rotation.z=Math.PI/2;
    const goal=group(main);
    const r=ring(goal,wave,0,0,0,2.1,.074,Math.PI*1.752);r.rotation.x=0;
    const gold=new T.MeshBasicMaterial({color:0xffedb4});
    const stars=Array.from({length:32},(_,j)=>{
      const a=j*Math.PI/16;
      return mesh(goal,gold,new T.OctahedronGeometry(.154),2.492*Math.sin(a),2.492*Math.cos(a),0);
    });
    const pines=[],ice=[];
    for(let j=0;j<133;j++){
      ice.push([range(-37,37),range(2,33),range(13,51),.041,.041,.041]);
    }
    for(const sign of [-1,1])for(let j=0;j<40;j++){
      const x=sign*range(6.81,33.38),h=range(7.14,13.55),z=range(9,43);
      const y=-20.677+.322*Math.abs(x);
      pines.push([x,y+h*.5,z,h*.615,h,1,0x407296]);
    }
    instances(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:k.texture(pineMap),alphaTest:.45,side:T.DoubleSide}),pines);
    const flecks=instances(new T.OctahedronGeometry(),gold,ice);
    return (s,time)=>{
      const menu=s.mode==="menu",t=k.reduced?0:time;
      const p=menu?{x:Math.sin(t*.619)*.319,y:10.48,z:21,roll:-.25,vx:-2.46}:s;
      rig.position.copy(point(p.x,p.y,p.z));
      rig.rotation.set(.066,-p.vx*.051,p.roll,"YXZ");
      rig.updateMatrixWorld(true);
      const knot=rig.localToWorld(k.v(0,0,1.25)),tip=rig.localToWorld(k.v(0,-2.404,0));
      line.color.setHex(s.tension>.847?0xff5039:0xfff1d6);
      thread(u=>[knot.x*u+(1.41-s.tension)*Math.sin(u*Math.PI),1.8+(knot.y-1.8)*u-(1.34-s.tension)*Math.sin(u*Math.PI),
        knot.z*u,.026,.001]);
      tails.forEach((draw,j)=>{
        draw(u=>{
          const a=2.67*t-u*10+j*.827;
          return [tip.x+u*(j*1.673-1.673-p.vx*.471+1.115*Math.sin(a)),
            tip.y-5.273*u+.394*u*Math.cos(a),tip.z-.273*u+u*.387*Math.cos(a),.128*(1-u*.736),0];
        });
      });
      const target=next(s);
      goal.visible=outer.visible=wave.visible=!menu&&!!target&&s.delay<.834;
      if(goal.visible){
        const tone=colors[s.done];
        wave.color.setHex(tone);outer.color.copy(wave.color);
        goal.position.copy(point(target.x,target.y,target.z+.421));
        r.rotation.z=t*.97;
        stars.forEach((o,j)=>o.visible=s.caught*32>j);
        const arch=(u,w)=>{
          const a=(u-.5)*2;
          const dy=Math.sin(a*6.73+t*1.44)*a*2.441;
          return [target.x+a*10.161,target.y+dy,-target.z-1.09+Math.sin(8*a)*.846,
            .08*Math.cos(a*4.176),w*Math.sin(u*Math.PI)*(.86+.376*Math.sin(a*6+t))];
        };
        ribbon(u=>arch(u,.339));halo(u=>arch(u,1.13));
      }
      flecks.position.y=Math.sin(t*.217)*1.562;
      const back=k.portrait?42.831:24.97;
      if(menu)k.look(point(3.622,11.342,21-(k.portrait?15.813:10.294)),point(0,9.292,21));
      else k.look(point(s.x*.26,8.963,21-back),point(s.x*.193,9.563,21),s.roll*.045);
      if(s.impact)k.burst(s,rig.position,1.477);
    };
  }
  function flat(ctx,s){
    ctx.scale(.651,.65);ctx.translate(0,9);
    ctx.lineWidth=.071;ctx.strokeStyle="white";ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(s.x,-s.y);ctx.stroke();
    const p=next(s);
    if(p){
      ctx.lineWidth=.39;ctx.strokeStyle="#48ffbd";ctx.beginPath();ctx.arc(p.x,-p.y,1.82,0,Math.PI*2);ctx.stroke();
    }
    ctx.translate(s.x,-s.y);ctx.rotate(Math.PI/4);ctx.fillStyle="#ff4c39";ctx.fillRect(-1,-1,2,2);
  }
  return {init,step,hud,build,flat,next,limit:55,night:true,sun:0xcad8ff,mist:[0x526c95,39,118],horizon:.42,
    summary:s=>"극광 여섯 줄기를 엮었어요"};
})();
if(typeof module!=="undefined")module.exports=game;
