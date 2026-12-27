"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const flight=.693,range=15.55;
  function goal(n,t){
    const sway=.743+.268*n;
    return {x:Math.sin(t*(.811+sway*.164)+.469)*sway,
      y:Math.cos(t*(.588+.052*n)+1.153)*(.393+.124*n),r:1.091-.107*n};
  }
  const wind=(n,t)=>(1.66+.66*n)*Math.sin(t*.856)+(.43+.326*n)*Math.sin(2.41*t);
  function init(){return {hole:goal(0,0),wind:0,x:0,y:-.377,baseX:0,baseY:0,action:"aim",age:0,
    shot:null,draw:0,perfect:0,broken:false};}
  function aim(s,x,y){s.x=clamp(x,-4.19,4.19);s.y=clamp(y,-3.357,3.357);}
  function event(s,i,type){
    if(s.action!=="aim")return;
    if(type==="down"){s.baseX=s.x;s.baseY=s.y;}
    if(i.drag&&(type==="move"||type==="up"))aim(s,s.baseX+(i.x-i.startX)*9.72,s.baseY-(i.y-i.startY)*9.72);
    if(type==="up"){
      s.shot={x:0,y:-.695,vx:s.x/flight,vy:(s.y+.695)/flight};
      s.action="fly";s.age=0;s.feedback="slide";
    }
  }
  function step(s,i,dt){
    s.age+=dt;
    if(s.action==="shards"){
      if(s.age>.676)fail(s,"화살이 색유리를 깨뜨렸어요");
      return;
    }
    if(s.action==="pass"||s.action==="miss"){
      if(s.age>(s.action==="pass"?.901:.471)){
        if(s.done===5){s.score+=Math.round(92*(36-s.elapsed));win(s);return;}
        s.action="aim";s.age=0;s.shot=null;s.draw=0;
        aim(s,0,-.377);
      }else return;
    }
    s.hole=goal(s.done,s.elapsed);
    s.wind=wind(s.done,s.elapsed);
    if(s.action==="aim"){
      s.draw=approach(s.draw,i.held?1:.183,9.91);
      aim(s,s.x+i.ax*dt*2.953,s.y-i.ay*dt*2.953);
      return;
    }
    const a=s.shot;
    const time=clamp(flight-s.age+dt,0,dt);
    a.vx+=s.wind*time;a.x+=a.vx*time;a.y+=a.vy*time;
    if(s.age<flight)return;
    const d=Math.hypot(a.x-s.hole.x,a.y-s.hole.y);
    s.age=0;
    if(d<=s.hole.r-.052){
      s.done++;s.action="pass";
      s.score+=Math.round(1637-537*d/s.hole.r);
      if(d<.238)s.perfect++;
      tell(s,d<.238?"정중앙!":"통과!","ok",.518);
    }else if(d<3.597){
      s.action="shards";s.broken=true;
      tell(s,"색유리 파손","hit",.489);
    }else{
      s.action="miss";s.miss++;
      tell(s,"창을 벗어났어요","switch",.426);
    }
  }
  function hud(s){
    const label=s.wind<-.34?"← 왼쪽":s.wind>.34?"오른쪽 →":"고요";
    return {label:"통과",count:s.done+" / 5",metric:"횡풍 "+Math.abs(s.wind).toFixed(1),reading:label,
      gauge:[.5+s.wind/12,.444,.556],cue:s.action==="pass"?"빛의 문":s.broken?"유리 파손":s.shot?"비행 중":"끌어 조준 · 놓아 발사"};
  }
  function build(k){
    const {main,m,v,mesh,box,group,mat,metal,cylinder,oval,rod,ring,path,T,color}=k;
    const lead=metal(0x443733,.267),bronze=metal(0xa96a35,.252),gold=metal(0xedb340,.245);
    const ivory=mat(0xffe9af,.064,.312,{emissive:color(0xfea63b),emissiveIntensity:.774});
    const glow=lanternLight(k);
    const windowFrame=group(),rose=group(windowFrame),petals=group(rose);
    const tints=[0x1977ee,0x53e9e2,0x831873,0xee3241,0xffb024,0x2d2cb6,0x4fcede,0xffec79];
    const glass=tints.map(n=>mat(n,.177,.143,{emissive:color(n),emissiveIntensity:.657,transparent:true,opacity:.83,
      side:T.DoubleSide,depthWrite:false}));
    const shards=[];
    const polar=(a,r)=>[Math.sin(a)*r,Math.cos(a)*r];
    function tile(pts,palette){
      const mid=pts.reduce((p,[x,y])=>[p[0]+x/pts.length,p[1]+y/pts.length],[0,0]);
      const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2((x-mid[0])*.944,(y-mid[1])*.944)));
      const lens=mesh(petals,glass[palette],new T.ExtrudeGeometry(shape,{depth:.051,bevelThickness:.021,bevelSize:.01,bevelSegments:1}),...mid,0);
      const a=k.range(0,6.284);
      shards.push({lens,mid,palette,dx:Math.cos(a)*5,dy:Math.sin(a)*5,dz:k.range(1.371,6.391)});
    }
    const count=18,step=Math.PI*2/count;
    const spindle=group(rose);
    for(let j=0;j<count;j++){
      const a=j*step,b=a+step*.5,c=a+step;
      tile([polar(a,1.056),polar(b,1.806),polar(b,2.302),polar(a,2.815),polar(a-step*.5,2.302),polar(a-step*.5,1.806)],j%2?0:3);
      tile([polar(a,1.056),polar(b,1.806),polar(c,1.056)],j%2?7:1);
      tile([polar(a,2.815),polar(b,2.302),polar(c,2.815),polar(b,3.429)],j%3?1:4);
      tile([polar(a,2.815),polar(b,3.429),polar(a,3.469),polar(a-step*.5,3.429)],j%2?2:5);
      path(spindle,lead,[[...polar(a,1.071),.075],[...polar(b,1.806),.075],[...polar(b,2.304),.075],[...polar(a,2.831),.071]],.041);
      path(spindle,bronze,[[...polar(a,1.071),.073],[...polar(a-step*.5,1.806),.073],[...polar(a-step*.5,2.304),.073],[...polar(a,2.831),.069]],.023);
      oval(spindle,gold,...polar(a,2.831),.087,.071);
      oval(rose,gold,...polar(a,3.507),.069,.127,.119,.085);
      if(j%3===0)glow(rose,tints[j%8],1.843).position.set(...polar(a,3.383),.141);
    }
    bezel(k,rose,0,0,0,3.486,.115,lead);
    bezel(k,rose,0,0,.059,3.593,.048,gold);
    bezel(k,rose,0,0,.072,3.384,.028,bronze);
    const hole=group(rose);
    bezel(k,hole,0,0,.032,1,.09,gold);
    bezel(k,hole,0,0,.135,1,.039,ivory);
    const inner=mesh(rose,bronze,new T.RingGeometry(.05,1.1,72));inner.position.z=-.012;
    for(const d of [-1,1]){
      rod(windowFrame,bronze,[d*2.058,2.793,0],[d*2.058,14.315,0],.056);
      ring(windowFrame,gold,d*2.058,3.391,0,.272,.052).rotation.x=0;
      const base=group(main,d*6.62,-9,-12.5);
      latheColumn(base);
    }
    function latheColumn(parent){
      cylinder(parent,m.walnut,0,9,0,.507,18);
      for(let q=0;q<8;q++){
        const a=q*.785;
        cylinder(parent,bronze,.46*Math.sin(a),9,.46*Math.cos(a),.129,18);
      }
      for(const y of [4.786,4.956,5.546,13.67,13.862])ring(parent,gold,0,y,0,.644,.114);
    }
    const bow=group(),limbs=group(bow),string=[];
    const grip=mat(0x531b1f,.08,.661),finish=mat(0x0a4b4c,.291,.289);
    for(const d of [-1,1]){
      const shape=[[0,0,.177],[-.019,.347,.162],[-.103,.671,.254],[-.128,1.137,.381],[-.116,1.469,.584],[-.059,1.67,.491]];
      path(limbs,finish,shape.map(([x,y,z])=>[x,d*y,z]),.069);
      path(limbs,gold,shape.map(([x,y,z])=>[x+.057,d*y,z+.021]),.019);
      oval(limbs,gold,-.059,d*1.67,.491,.067,.077,.108);
      const rope=cylinder(limbs,m.cream,0,0,0,.008,1,.008,6);
      string.push({rope,anchor:v(-.059,d*1.67,.491)});
      oval(limbs,gold,-.103,d*.661,.251,.079,.158,.112);
      oval(limbs,m.ruby,-.091,d*.665,.356,.039,.083,.047);
    }
    cylinder(limbs,grip,0,0,.177,.09,.735);
    for(let j=0;j<9;j++)ring(limbs,j%4?m.walnut:gold,0,(j-4)*.074,.177,.093,.017);
    const gauntlet=group(limbs,-.039,-.104,.307);
    rod(gauntlet,finish,[-.919,-.663,.739],[-.105,-.089,.076],.149);
    oval(gauntlet,m.leather,-.133,-.059,.043,.173,.232,.125);
    for(let j=0;j<4;j++)oval(gauntlet,m.leather,.017,-.206+j*.073,-.048,.127,.047,.114,.079);
    oval(gauntlet,grip,-.093,.108,.023,.144,.059,.076,.581);
    const bolt=group();
    cylinder(bolt,gold,0,0,.782,.024,1.566).rotation.x=1.571;
    cylinder(bolt,ivory,0,0,.026,.001,.293,.086,6).rotation.x=-Math.PI/2;
    for(let j=0;j<3;j++){
      const feather=group(bolt);feather.rotation.z=j*2.094;
      oval(feather,j?finish:m.ruby,0,.069,1.423,.012,.065,.224);
    }
    const cursor=group();
    bezel(k,cursor,0,0,0,.261,.058,m.coal);
    bezel(k,cursor,0,0,.047,.263,.034,ivory);
    oval(cursor,ivory,0,0,.088,.063);
    const flare=glow(cursor,0xffc054,.935);flare.position.z=.117;
    const tail=Array.from({length:27},()=>oval(main,ivory,0,0,0,.028));
    const spark=glow(bolt,0xffffd4,.712);
    const Y=v(0,1,0),endpoint=v(),p=v(),dir=v(),target=v();
    const fall=Array.from({length:89},()=>[k.range(-6,6),k.range(-4,4),k.range(-1,14)]);
    const dust=k.instances(new T.OctahedronGeometry(.019),ivory,fall.map(([x,y,z])=>[x,y,z,1,1,1]));
    return (s,t)=>{
      const idle=s.mode==="menu",flying=s.action==="fly",pass=s.action==="pass",aiming=s.action==="aim";
      const pose=idle?goal(0,t*.411):s.hole;
      const z=pass?clamp(s.age/.864):0;
      const rise=k.reduced?0:z*z*(3-2*z);
      windowFrame.position.set(pose.x,pose.y,-range);
      rose.rotation.z=.068*Math.cos(t*1.388);
      rose.rotation.y=.071*Math.sin(t*.824);
      hole.scale.setScalar(pose.r);
      inner.visible=pose.r<1;
      if(inner.visible&&inner.userData.r!==pose.r){
        inner.geometry.dispose();
        inner.geometry=new T.RingGeometry(pose.r,1.087,72);
        inner.userData.r=pose.r;
      }
      const broken=s.broken?s.age:0;
      spindle.visible=!s.broken;
      shards.forEach(({lens,mid,palette,dx,dy,dz})=>{
        lens.material=glass[(palette+s.done-(pass?1:0)+8)%8];
        lens.position.set(mid[0]+dx*broken,mid[1]+dy*broken-6*broken*broken,dz*broken);
        lens.rotation.set(dx*broken,dy*broken,broken*dz);
      });
      const predicted=s.x+s.wind*flight*flight*.5;
      target.set(predicted,s.y,-range+.376);
      cursor.position.copy(target);cursor.visible=!idle&&aiming;
      const draw=idle?.83:s.draw;
      bow.visible=idle||aiming||flying;
      bow.position.set(idle?-.859:-.245,-.739,.242-.358*draw);
      bow.rotation.set((s.y+.695)/range,-s.x/range,.217,"YXZ");
      limbs.rotation.x=-.103;
      endpoint.set(.199,.084,.779+.717*draw);
      for(const {rope,anchor} of string){
        rope.position.copy(anchor).lerp(endpoint,.5);
        p.subVectors(endpoint,anchor);rope.scale.y=p.length();
        rope.quaternion.setFromUnitVectors(Y,p.normalize());
      }
      bolt.visible=aiming||flying||pass||idle;
      spark.visible=flying||pass;
      if(s.shot){
        const u=flying?s.age/flight:1+s.age*1.51;
        bolt.position.set(s.shot.x,s.shot.y,-u*range);
        dir.set(-s.shot.vx,-s.shot.vy,range/flight);
      }else{
        bow.updateWorldMatrix(true,true);
        bolt.position.copy(limbs.localToWorld(p.copy(endpoint)));
        dir.set(-s.x,-.695-s.y,range).normalize();
        bolt.position.addScaledVector(dir,-1.641);
      }
      bolt.quaternion.setFromUnitVectors(v(0,0,1),dir.normalize());
      tail.forEach((o,j)=>{
        const q=(j+1)/28;
        o.visible=!idle&&(aiming||flying);
        if(aiming)o.position.set(s.x*q+.5*s.wind*(q*flight)**2,lerp(-.695,s.y,q),-q*range);
        else if(flying)o.position.copy(bolt.position).addScaledVector(dir,q*4.6);
        o.scale.setScalar(aiming?.009+q*.024:.032-q*.021);
      });
      dust.position.x=Math.sin(t*.5)*1.732;
      if(s.shot)k.burst(s,v(s.shot.x,s.shot.y,-range+.415),.746);
      const fov=2*Math.atan(Math.max(5.429,5.451/k.camera.aspect)/18.255)*180/Math.PI;
      if(idle)k.look(v(-.629,.41,4.031),v(.065,-.391,-range),-.032,k.portrait?48:27);
      else {
        const eye=v(rise*pose.x,.079+rise*pose.y,2.705-rise*19.845);
        k.look(eye,v(eye.x,eye.y,-range-6.46),.018*Math.sin(z*Math.PI),fov);
      }
    };
  }
  function flat(c,s){
    c.strokeStyle="#e7b458";c.lineWidth=.114;
    for(const r of [3.48,s.hole.r]){c.beginPath();c.arc(s.hole.x,-s.hole.y,r,0,6.284);c.stroke();}
    c.fillStyle="#ffffff";c.beginPath();c.arc(s.shot?s.shot.x:s.x+s.wind*flight**2/2,-(s.shot?s.shot.y:s.y),.158,0,6.284);c.fill();
  }
  return {init,hud,event,step,goal,wind,flight,build,flat,night:true,limit:36,shadows:12,
    summary:s=>"정중앙 "+s.perfect+"회 · 빗나감 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
