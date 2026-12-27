"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const hills=[[24,59,87,6.35,54,72],[108,149,182,9.27,143,165],[207,249,288,12.82,243,265]];
  const mid=z=>3.946*Math.sin(z*.0431)+1.037*Math.sin(z*.0754);
  function rise(z){
    let h=0;
    for(const [a,b,c,height] of hills){
      if(z<a||z>c)continue;
      const t=z<b?(z-a)/(b-a):(c-z)/(c-b);
      h+=height*t*t*(3-2*t);
    }
    return h;
  }
  const grade=z=>(rise(z+.533)-rise(z-.533))/1.066;
  function init(){
    return {z:0,speed:5.717,aim:.324,throttle:.324,pressure:.622,water:.715,heat:.634,boil:0,inject:0,
      stall:0,inside:false,slope:0,coal:0,pumps:0,fire:0};
  }
  function event(s,i,type){
    if(type==="move"&&i.drag)s.aim=clamp(.5+(.5-i.y)*1.966,.06,.984);
    const tap=type==="up"&&!i.drag&&i.hold<.192&&i.choice===-1;
    if((tap||type==="down"&&i.choice===0)&&!s.cooldown){
      s.coal++;s.cooldown=.448;s.fire=1;
      s.heat=clamp(s.heat+.258,0,1.134);s.feedback="hit";
    }
  }
  function step(s,i,dt){
    s.slope=grade(s.z);
    s.inside=hills.some(h=>s.z>=h[4]&&s.z<=h[5]);
    s.aim=clamp(s.aim-i.ay*dt*.617,.06,.984);
    s.throttle=approach(s.throttle,s.aim,5.211);
    const fill=i.held&&!i.drag&&(i.choice===1||i.choice===-1&&i.hold>.198);
    if(fill&&s.inject===0){s.pumps++;s.feedback="slide";}
    s.fire=Math.max(0,s.fire-dt*2.691);
    s.inject=clamp(s.inject+dt*(fill?4.182:-6.338));
    const cool=clamp((s.water-.74)*4.761);
    s.heat=clamp(s.heat-dt*(.044+(s.inside?.031:0)+(.084+.215*cool)*s.inject),0,1.134);
    s.water=clamp(s.water+dt*(s.inject*.348-.059*s.heat-.021*s.throttle));
    const gen=.359*s.heat*(1-.454*cool)*clamp(s.water/.284)*(s.inside?.79:1);
    s.pressure=clamp(s.pressure+dt*(gen-.041-.277*s.throttle),0,1.195);
    s.boil=clamp(s.boil+dt*(s.pressure>1.026?1.648:-.844));
    if(s.boil>=1)return fail(s,"보일러 압력 한계를 넘었어요");
    const pull=s.throttle*(s.pressure*6.714+.274);
    s.speed=clamp(s.speed+dt*(pull-.324-.138*s.speed-.0157*s.speed*s.speed-10.824*s.slope),0,15.9);
    s.z+=dt*s.speed;
    s.stall=clamp(s.stall+dt*(s.speed<.538&&s.slope>.027?1.375:-1));
    if(s.stall>=1)return fail(s,"오르막에서 기관차가 멈췄어요");
    if(s.z>=hills[s.done][2]){
      s.score+=2081+Math.round(62*s.speed);
      if(++s.done===3){s.score+=Math.round(98*(50-s.elapsed));return win(s);}
      tell(s,"고개 "+s.done+"/3 · 다음 터널","horn",.856);
    }
  }
  function hud(s){
    const climbing=grade(s.z+8)>.091;
    const cue=s.z<5&&s.throttle<.42?"↑ 위로 끌어 가속":s.pressure>.927?"↑ 위로 끌어 증기 빼기":s.water<.318?"급수 꾹 누르기":s.heat<.634&&s.pressure<.774?"석탄 버튼을 누르세요":
      s.pressure<.451?"↓ 아래로 끌어 증기 아끼기":climbing&&s.throttle<.776?"↑ 위로 끌어 가속":s.inside?"터널 · 수위 확인":
      "화력 "+Math.round(s.heat*100)+"% · 수위 "+Math.round(s.water*100)+"%";
    return {label:"고개",count:s.done+"/3",metric:"가속 "+Math.round(s.throttle*100)+"%",reading:Math.round(s.speed*3.6)+" km/h",
      gauge:[s.pressure/1.161,.464,.794],cue,hot:s.pressure>.917||s.speed<2.324||s.water<.27,
      active:s.fire>.16?0:s.inject>.3?1:-1};
  }
  function build(k){
    const {T,m,mat,main,v,point,group,box,mesh,cylinder,path,instances,ring,range}=k;
    const rock=k.haze(mat(0x645f5d,.113,.783,{side:T.DoubleSide,bumpMap:m.leather.bumpMap,bumpScale:.057}));
    const metal=k.haze(k.metal(0x8c9995,.32)),wood=k.haze(k.timber(0xffffff));
    const sleepers=[],ballast=[],fences=[],trees=[],lamps=[];
    const angle=z=>-Math.atan2(mid(z+.45)-mid(z-.45),.9);
    const terrain=(x,z)=>rise(z)-.376+Math.max(0,Math.abs(x-mid(z))-2.846)*(.362+.325*Math.cos(z*.1+x*.188));
    pasture(k,{length:327,edge:5.67,mid,floor:terrain});
    for(const sign of [-1,1]){
      const pts=Array.from({length:336},(_,j)=>{
        const z=j-13;
        return [mid(z)+sign*.742,rise(z)-.076,-z];
      });
      path(main,metal,pts,.084,7);
    }
    for(let j=-14;j<424;j++){
      const z=j*.746,x=mid(z),y=rise(z);
      sleepers.push([x,y-.184,z,2.294,.143,.248,j%2?0x92623f:0x69412c,angle(z)]);
      ballast.push([x,y-.445,z,2.72,.179,1.03,0xb9ae9e,angle(z)]);
      if(j%4===0)for(const d of [-1,1]){
        fences.push([x+d*2.291,y+.113,z,.109,1.11,.109,0x664532],
          [x+d*2.291,y+.347,z,.155,.145,.162,0xf7d792]);
      }
      if(j%16===0){
        fences.push([x+3.476,y+2.004,z,.172,4.593,.154,0x99674a],[x+3.476,y+3.84,z,1.436,.144,.127,0x583829]);
        for(const d of [-1,1])fences.push([x+3.476+d*.528,y+4.026,z,.147,.256,.143,0xc3d7d1]);
      }
    }
    for(const [,,,,a,b] of hills){
      const sides=14,p=[],tri=[];
      for(let z=a;z<=b;z++){
        const x=mid(z),y=rise(z),offset=p.length;
        const arch=[];
        for(let j=0;j<=sides;j++){
          const q=j*Math.PI/sides;
          const h=Math.sin(q)*6.749-.589;
          const pt=[x+3.384*Math.cos(q),y+h,-z];
          p.push(pt);arch.push(pt);
          if(z>a&&j){
            const i=offset+j,n=sides+1;
            tri.push([i-n-1,i-1,i],[i-n-1,i,i-n]);
          }
        }
        if((z-a)%4===0||z===b){
          path(main,metal,arch,.151,8);
          for(const d of [-1,1])lamps.push([x+2.626*d,y+3.181,z,.264,.159,.373,0xffcc72]);
        }
        if(z%3===0)for(const d of [-1,1])trees.push([x+d*5.627,y+2.614,z,2.784,range(3.425,5.787),3.123,0x786e6a,z]);
      }
      k.triangles(main,rock,p,tri);
      const arch=group(main,mid(a)-2.463,rise(a),-a+3);
      cylinder(arch,m.iron,0,1.176,0,.074,2.351);
      box(arch,m.iron,0,2.494,0,.598,1.368,.381,.074);
      for(const d of [-1,1])cylinder(arch,d<0?new T.MeshBasicMaterial({color:0x65ff9a}):m.coal,
        0,2.487+.306*d,.24,.201,.108).rotation.x=Math.PI/2;
    }
    const g=new T.BoxGeometry();
    instances(g,wood,sleepers);instances(g,wood,fences,true);
    instances(g,rock,ballast);
    instances(new T.DodecahedronGeometry(1,0),rock,trees,true);
    instances(g,k.haze(new T.MeshBasicMaterial()),lamps);
    const engine=group(),shell=mat(0x145149,.316,.367),brass=k.metal(0xeead4c,.25);
    const iron=k.metal(0x303839,.29),red=mat(0x9f2b1d,.266,.349);
    const lit=c=>new T.MeshBasicMaterial({color:c});
    const gold=lit(0xffb441),water=lit(0x2ad9ff),black=lit(0x18232f),danger=lit(0xff302d);
    box(engine,red,0,.771,0,1.472,.319,6.653);
    box(engine,iron,0,1.013,0,2.035,.186,6.494);
    cylinder(engine,shell,0,1.864,-.512,.832,4.639,.832,32).rotation.x=Math.PI/2;
    for(let j=-2;j<=2;j++)cylinder(engine,brass,0,1.864,-.512+j*1.094,.856,.094,.856,32).rotation.x=Math.PI/2;
    cylinder(engine,iron,0,1.853,-2.932,.841,.249,.84,32).rotation.x=Math.PI/2;
    cylinder(engine,m.coal,0,1.853,-3.092,.711,.179,.722,32).rotation.x=Math.PI/2;
    cylinder(engine,brass,0,1.853,-3.214,.196,.134,.212,16).rotation.x=Math.PI/2;
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      cylinder(engine,brass,.611*Math.sin(a),1.856+.611*Math.cos(a),-3.174,.047,.057,.048,6).rotation.x=Math.PI/2;
    }
    cylinder(engine,iron,0,2.915,-2.19,.326,1.033,.238,16);
    cylinder(engine,brass,0,3.457,-2.19,.353,.102,.353,16);
    cylinder(engine,shell,0,2.631,.472,.397,.611,.373);
    k.oval(engine,brass,0,2.932,.472,.391,.118,.392);
    cylinder(engine,brass,0,2.654,-.689,.225,.457);
    cylinder(engine,brass,0,2.784,-2.82,.237,.342).rotation.x=Math.PI/2;
    cylinder(engine,lit(0xffeda4),0,2.784,-3.01,.179,.061).rotation.x=Math.PI/2;
    const wheels=[];
    for(const d of [-1,1]){
      box(engine,shell,d*1.024,1.558,2.398,.089,1.084,1.547);
      box(engine,shell,d*1.017,2.618,1.731,.103,3.226,.114);
      box(engine,shell,d*1.017,2.618,3.128,.103,3.226,.143);
      cylinder(engine,brass,.832*d,2.066,-.398,.042,4.916).rotation.x=Math.PI/2;
      cylinder(engine,brass,.797*d,2.317,-.258,.037,4.849).rotation.x=Math.PI/2;
      for(let j=-1;j<=1;j++){
        const wheel=group(engine,d*.737,.578,j*1.352+.462);
        ring(wheel,iron,0,0,0,.511,.078).rotation.set(0,Math.PI/2,0);
        cylinder(wheel,brass,0,0,0,.169,.195).rotation.z=Math.PI/2;
        for(let n=0;n<6;n++)box(wheel,red,0,0,0,.095,.961,.068).rotation.x=n*.524;
        wheels.push(wheel);
      }
      for(const z of [-2.694,-1.984]){
        cylinder(engine,iron,d*.745,.347,z,.345,.156).rotation.z=Math.PI/2;
        cylinder(engine,brass,d*.829,.347,z,.136,.053).rotation.z=Math.PI/2;
      }
      box(engine,m.ruby,d*.935,1.264,-2.672,.204,.486,.851);
    }
    const bars=[-1,1].map(d=>box(engine,m.steel,d*.938,.411,.517,.112,.137,3.458));
    const roof=box(engine,m.coal,0,4.178,2.273,2.541,.168,2.178,.076);
    const cab=group(engine,0,2.772,1.685);
    box(cab,m.walnut,0,-.448,0,1.989,.814,.174,.026);
    box(cab,iron,0,-.063,0,1.996,.116,.214);
    const fire=blaze(k,group(cab,0,-.666,.148),.576,.617);
    const lever=group(cab,0,-.197,.168);
    box(lever,brass,0,.157,0,.043,.421,.054);
    cylinder(lever,red,0,.369,0,.052,.193).rotation.z=Math.PI/2;
    function dial(x,waterGauge){
      const d=group(cab,x,.191,.122);
      cylinder(d,brass,0,0,0,.233,.141,.244,48).rotation.x=Math.PI/2;
      cylinder(d,lit(0xffedcd),0,0,.08,.205,.026,.203,48).rotation.x=Math.PI/2;
      for(let j=-9;j<=9;j++){
        const theta=j*.251;
        const c=waterGauge?(j< -4?danger:water):(j>6?danger:black);
        box(d,c,.159*Math.sin(theta),.159*Math.cos(theta),.103,.018,j%3?.034:.067,.013).rotation.z=-theta;
      }
      const hand=group(d,0,0,.116);
      box(hand,black,0,.041,0,.017,.211,.016);
      cylinder(hand,red,0,0,.013,.027,.031).rotation.x=Math.PI/2;
      box(d,waterGauge?water:gold,0,-.151,.111,.131,.019,.017);
      return hand;
    }
    const boiler=dial(-.534,false),level=dial(.534,true);
    const smoke=Array.from({length:18},(_,j)=>mesh(engine,mat(j%2?0x666062:0x8e877b,.014,.881,{transparent:true,opacity:.516,depthWrite:false}),
        new T.IcosahedronGeometry(1,0)));
    const lamp=new T.PointLight(0xffd166,1,13);
    engine.add(lamp);lamp.position.set(0,2.399,-3.528);
    const local=(x,y,z)=>engine.localToWorld(v(x,y,z));
    return (s,t)=>{
      const menu=s.mode==="menu",z=menu?16:s.z;
      engine.position.copy(point(mid(z),rise(z),z));
      engine.rotation.set(Math.atan(grade(z)),angle(z),0,"YXZ");
      const spin=-z/.589;
      wheels.forEach(w=>w.rotation.x=spin);
      bars.forEach(b=>{b.position.y=.581+.293*Math.cos(spin);b.position.z=.488+.293*Math.sin(spin);});
      boiler.rotation.z=2.241-s.pressure*3.915;
      level.rotation.z=2.241-s.water*4.482;
      lever.rotation.z=.773-s.throttle*1.546;
      fire(t,s.heat*.813+s.fire*.29,0);
      lamp.intensity=s.inside?3.241:.872;
      smoke.forEach((f,j)=>{
        const u=(j/18+t*1.266)%1;
        f.visible=!k.reduced&&s.heat>.061;
        f.position.set(.183*u*Math.sin(j),3.51+u*1.679,-2.189+u*s.speed*.543);
        f.scale.setScalar((.131+u*.434)*(s.heat+.311));
        f.rotation.y=u*7.435;f.material.opacity=.563*(1-u);
      });
      engine.updateWorldMatrix(true,false);
      const shake=k.reduced?0:.012*Math.cos(s.z*4.314);
      roof.visible=menu||!k.portrait;
      if(menu)k.look(local(5.045,2.277,-7.254),local(0,1.979,-.645),0,k.portrait?79:45);
      else k.look(local(0,3.681+shake,3.968),local(0,2.183,-3.484),shake*.166,k.portrait?81:51);
      k.burst(s,local(0,2.618,-3.861),.474);
    };
  }
  function flat(c,s){
    c.fillStyle="#50443b";c.fillRect(-3.773,1,7.546,4);
    const band=(x,v,y,color)=>{c.fillStyle=color;c.fillRect(x,4-v*3,.834,3*v);c.fillStyle="#fff";c.fillRect(x,4-y*3,.834,.059);};
    band(-2.784,s.heat,.712,"#ffb73b");band(-.447,s.pressure,.984,"#e54729");band(1.947,s.water,.349,"#56c8f5");
    c.strokeStyle="#eee";c.lineWidth=.162;
    for(const d of [-1,1]){
      c.beginPath();
      for(let j=0;j<23;j++)c.lineTo(d*1.291+.218*(mid(s.z+j)-mid(s.z)),-j*.188-.123*(rise(s.z+j)-rise(s.z)));
      c.stroke();
    }
  }
  return {init,event,step,hud,build,flat,limit:50,choices:["석탄","급수"],mist:[0xc1b699,47,115],shadows:17,
    summary:s=>"고개 "+s.done+"곳 · 석탄 "+s.coal+"회 · 급수 "+s.pumps+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
