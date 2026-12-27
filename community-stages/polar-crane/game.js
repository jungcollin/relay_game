"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const cargo=[[-3.363,-2.424,1],[3.363,-2.424,-1],[-1.799,-4.392,1],[1.799,-4.392,-1],[0,-2.424,1]];
  const pads=[[-2.552,3.743,1],[2.552,3.743,-1]];
  const dist=(s,[x,z])=>Math.hypot(s.x-x,s.z-z);
  const pole=p=>p===1?"N":"S";
  function init(){
    return {x:0,z:0,tx:0,tz:0,hookX:0,hookZ:0,vx:0,vz:0,speed:0,sign:1,held:-1,boxes:cargo.map(a=>a.slice()),
      dock:-1,near:-1,dwell:0,stacks:[0,0],moves:0,hoist:0};
  }
  function event(s,i,type){
    if(type==="move"&&i.drag){
      const [x,z]=i.hit||[(i.x-.5)*12,(.5-i.y)*14];
      s.tx=clamp(x,-4.817,4.817);s.tz=clamp(z,-5.273,5.144);
    }
    if(type!=="up"||i.drag||s.cooldown)return;
    s.sign*=-1;s.moves++;s.feedback="switch";s.cooldown=.256;s.dwell=0;
    if(s.held<0)return;
    const c=s.boxes[s.held];
    if(s.dock>=0&&s.speed<1.719){
      const [x,z,p]=pads[s.dock];
      if(p!==c[2])return fail(s,"다른 극성의 부두에 내렸어요");
      c[0]=x;c[1]=z;c[3]=++s.stacks[s.dock];
      s.held=-1;s.done++;s.hoist=0;
      s.score+=1455+Math.round(379*(1-dist(s,pads[s.dock])));
      if(s.done===5){s.score+=Math.round((48-s.elapsed)*54);return win(s);}
      tell(s,pole(p)+" 부두 적재","ok",.641);
    }else if(s.z< -1.768&&s.z> -4.877&&Math.abs(s.x)<4.3&&s.speed<1.69){
      if(s.boxes.some((a,j)=>j!==s.held&&dist(s,a)<1.168))return fail(s,"다른 화물 위로 떨어졌어요");
      c[0]=s.x;c[1]=s.z;s.held=-1;s.hoist=0;
      tell(s,"선적장에 내려놓음","switch",.481);
    }else{
      return fail(s,s.speed>=1.719?"흔들리는 화물이 떨어졌어요":"화물이 바다에 떨어졌어요");
    }
  }
  function step(s,i,dt){
    s.tx=clamp(s.tx+i.ax*4.212*dt,-4.817,4.817);
    s.tz=clamp(s.tz-i.ay*4.212*dt,-5.273,5.144);
    const dx=s.tx-s.hookX,dz=s.tz-s.hookZ;
    const q=Math.min(1,dt*(s.held>=0?4.688:6.394)/Math.max(.001,Math.hypot(dx,dz)));
    s.hookX+=dx*q;s.hookZ+=dz*q;
    const spring=s.held>=0?53:83;
    s.vx+=dt*(spring*(s.hookX-s.x)-9.762*s.vx);
    s.vz+=dt*(spring*(s.hookZ-s.z)-9.762*s.vz);
    s.x+=s.vx*dt;s.z+=s.vz*dt;s.speed=Math.hypot(s.vx,s.vz);
    s.dock=pads.findIndex(a=>dist(s,a)<1.167);
    s.near=s.boxes.findIndex(a=>!a[3]&&dist(s,a)<.821);
    if(s.held>=0){
      s.hoist=clamp(s.hoist+dt*2.696);
    }else if(s.near>=0&&s.speed<1.4&&!s.cooldown){
      s.dwell+=dt;
      if(s.dwell>=.438){
        if(s.boxes[s.near][2]!==s.sign)return fail(s,"자석과 화물의 극성이 달라요");
        s.held=s.near;s.hoist=0;s.dwell=0;s.feedback="hit";
      }
    }else s.dwell=0;
  }
  function hud(s){
    const carrying=s.held>=0,ok=carrying&&s.dock>=0&&pads[s.dock][2]===s.sign;
    const clash=carrying?s.dock>=0&&!ok:s.near>=0&&s.boxes[s.near][2]!==s.sign;
    const cue=clash?(carrying?"반대쪽 부두로":"극성 바꾸기"):ok?(s.speed<1.719?"정렬 완료 · 내려놓기":"흔들림 멈추기"):
      carrying?pole(s.sign)+" 부두까지 끌기":s.dwell?"화물 결합 중":pole(s.sign)+" 화물까지 자석 끌기";
    return {label:"적재",count:s.done+"/5",metric:"자석 "+pole(s.sign),reading:"흔들림 "+Math.round(s.speed*10)+"%",
      gauge:[clamp(s.speed*.1),0,.1719],cue,hot:clash,choices:[carrying?"내려놓기":pole(-s.sign)+" 전환"]};
  }
  function build(k){
    const {T,m,main,point,group,box,mat,mesh,rod,cylinder,ring,v}=k;
    const harbor=seaport(k);
    const sea=swells(k,{hue:0x095773,chop:.113,pace:.821});
    const {paint,rubber,asphalt,blue,lamp}=harbor;
    const light=c=>new T.MeshBasicMaterial({color:c});
    const mint=light(0x39ffaf),yellow=light(0xffce35),white=light(0xfff9ef);
    const signal=[light(0xff4e32),light(0x38bfff)],painted=[mat(0xd53124,.22,.342),mat(0x1266b9,.17,.411)];
    const deck=group(main,0,0,3.374);
    box(deck,rubber,0,.067,0,10.265,1.297,5.131,.215);
    box(deck,asphalt,0,.761,0,10.134,.217,5.077);
    box(main,asphalt,0,.076,-5.963,15.761,1.62,8.083);
    for(const d of [-1,1]){
      box(deck,paint,0,.898,d*2.39,10.023,.061,.12);
      box(deck,paint,d*4.938,.899,0,.113,.061,4.816);
      box(main,rubber,d*5.847,.464,0,.711,1.067,14.472);
      box(main,m.steel,d*5.847,1.017,0,.149,.151,14.425);
      for(let j=-3;j<=3;j++){
        box(main,m.steel,d*5.847,2.466,j*2.289,.191,2.984,.229);
        box(main,paint,d*5.847,3.966,j*2.289,.39,.164,.483);
        box(main,lamp,d*5.757,4.123,j*2.289,.21,.171,.269);
      }
      box(main,paint,d*5.847,3.86,0,.248,.273,14.359);
      harbor.crane(main,12.727*d,.356,-12.187,.864);
      for(let j=-1;j<=1;j++){
        harbor.load(main,2.259*j+3.41*d,.867,-7.752,1.839,(j+4)*2+d);
        if(j!==1)harbor.load(main,2.259*j+3.41*d,2.733,-7.752,1.756,j+4+d);
      }
    }
    for(let j=-14;j<=14;j++)box(main,j%2?rubber:paint,j*.524,.901,-2.086,.462,.077,.367).rotation.y=-.317;
    const labels=["N","S"].map(c=>{
      const canvas=document.createElement("canvas");canvas.width=canvas.height=128;
      const pen=canvas.getContext("2d");pen.fillStyle="white";pen.font="900 108px system-ui";pen.textAlign="center";
      pen.fillText(c,64,104);
      return new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false});
    });
    function text(parent,j,x,y,z,w){
      const a=mesh(parent,labels[j],new T.PlaneGeometry(w,w),x,y,z);
      a.rotation.x=-Math.PI/2;return a;
    }
    pads.forEach(([x,z],j)=>{
      const p=group(main,x,.901,-z);
      cylinder(p,painted[j],0,.081,0,1.407,.162,1.473,8);
      ring(p,signal[j],0,.177,0,1.309,.06);
      text(p,j,0,.189,0,1.312);text(p,j,0,.095,-1.684,.847);
    });
    const containers=cargo.map(([,,pol])=>{
      const p=group(),f=pol===1?0:1;
      box(p,painted[f],0,.397,0,1.261,.779,1.151,.059);
      for(const d of [-1,1]){
        for(const e of [-1,1])box(p,m.steel,.579*d,.401,.534*e,.13,.794,.129);
        box(p,signal[f],0,.781,d*.485,1.082,.041,.049);
        for(let j=-2;j<=2;j++)box(p,painted[f],j*.204,.393,d*.587,.12,.678,.051);
      }
      text(p,f,0,.802,0,.809);
      return p;
    });
    const crane=group();
    const magnet=group();
    cylinder(magnet,rubber,0,.093,0,.594,.187,.742,12);
    const rim=cylinder(magnet,signal[0],0,.207,0,.613,.147,.66,12);
    cylinder(magnet,m.iron,0,.364,0,.317,.256,.593);
    const cables=[];
    const sign=text(magnet,0,0,.564,.113,.617);
    for(const d of [-1,1]){
      box(crane,paint,5.85*d,4.17,0,.572,.411,1.117);
      box(crane,rubber,5.85*d,4.389,0,.643,.065,.953);
      box(crane,paint,5.85*d,4.983,0,.314,1.134,.441);
      box(main,asphalt,12.706*d,-.617,-14.485,9.153,1.991,14.238);
      cables.push(cylinder(main,m.steel,0,0,0,.027,1));
    }
    const target=ring(main,yellow,0,.966,0,.949,.061);
    const tip=ring(main,white,0,.963,0,.229,.038);
    const motor=group();
    box(motor,paint,0,0,0,.84,.433,.512,.05);
    for(const d of [-1,1]){
      cylinder(motor,rubber,d*.318,0,0,.244,.207).rotation.z=Math.PI/2;
      box(motor,m.iron,d*.417,0,0,.103,.477,.437);
    }
    const line=rod(main,m.iron,[0,0,0],[1,0,0],.05);
    const ray=new T.Raycaster(),plane=new T.Plane(v(0,1,0),-.941),aim=v();
    const up=v(0,1,0),dir=v();
    function align(bar,from,to){
      bar.position.copy(from).lerp(to,.5);
      bar.scale.y=dir.subVectors(to,from).length();bar.quaternion.setFromUnitVectors(up,dir.normalize());
    }
    function draw(s,t){
      const menu=s.mode==="menu",moving=menu||s.held>=0;
      sea.water(0,0,t);
      const x=menu?-.267:s.x,z=menu?.272:s.z;
      const weight=menu?1:s.hoist;
      const h=moving?1.693+weight*1.572:2.067+Math.min(1,s.speed*.31)*.752-s.dwell*.732;
      const f=s.sign>0?0:1;
      containers.forEach((p,j)=>{
        const [cx,cz,,count]=s.boxes[j];
        if(menu?j===0:s.held===j)p.position.copy(point(x,h-.793,z));
        else p.position.copy(point(cx,count?1.046+.817*(count-1):.887,cz));
      });
      crane.position.z=-s.hookZ;
      magnet.position.copy(point(x,h,z));
      sign.material=labels[f];rim.material=signal[f];
      motor.position.copy(point(menu?x:s.hookX,5.451,s.hookZ));
      align(line,point(-5.888,5.461,s.hookZ),point(5.888,5.461,s.hookZ));
      cables.forEach((c,j)=>{
        const d=(2*j-1)*.204;
        align(c,point(x+d,h+.39,z),point(motor.position.x+d,5.488,s.hookZ));
      });
      tip.position.copy(point(s.tx,.968,s.tz));tip.visible=!menu;
      target.position.copy(point(x,s.dock<0?.967:1.124,z));
      target.material=s.held>=0&&s.dock>=0&&s.speed<1.719&&s.sign===pads[s.dock][2]?mint:yellow;
      target.visible=!menu;
      if(menu)k.look(point(3.88,3.93,-4.131),point(-.233,2.865,.217),0,k.portrait?67:46);
      else if(k.portrait)k.look(v(0,18,9.2),v(0,1,0),0,74);
      else k.look(v(0,14.811,7.622),v(0,1,0),0,57);
      k.burst(s,magnet.position,.464);
    }
    draw.cursor=(x,y)=>k.screen(k.v((x-.5)*12,.941,(y-.5)*14));
    draw.pick=(x,y)=>{
      ray.setFromCamera(new T.Vector2(2*x-1,1-2*y),k.camera);
      return ray.ray.intersectPlane(plane,aim)?[aim.x,-aim.z]:null;
    };
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*12*.883,(.5-y)*14*.883];
  function flat(c,s){
    c.scale(.883,.883);c.fillStyle="#273442";
    c.fillRect(-5,1,10,4.986);c.fillRect(-5,-5.719,10,3.922);
    c.textAlign="center";c.font="bold .737px system-ui";
    function icon(x,z,p,r){
      c.fillStyle=p===1?"#c63127":"#2c7acf";c.fillRect(x-r,-z-r,r*2,r*2);c.fillStyle="#fff";c.fillText(pole(p),x,-z+.238);
    }
    for(const [x,z,p] of pads)icon(x,z,p,1.2);
    s.boxes.forEach(([x,z,p],j)=>{if(s.held!==j)icon(x,z,p,.611);});
    c.strokeStyle="#ffe626";c.lineWidth=.134;c.beginPath();c.arc(s.x,-s.z,.921,0,Math.PI*2);c.stroke();
    icon(s.x,s.z,s.sign,.468);
  }
  return {init,event,step,hud,build,flat,choices:["극성 변경"],pickFlat:(x,z)=>[x/.883,z/.883],
    limit:48,shadows:16,mist:[0x253c6b,26,62],summary:s=>"N "+s.stacks[0]+"개 · S "+s.stacks[1]+"개 적재"};
})();
if(typeof module!=="undefined")module.exports=game;
