"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const pots=[[1.85,-.35],[-3.15,2.25],[4.55,3.05],[-1.35,-4.35],[5.05,-3.55],[-5.15,-1.05]];
  function init(seed=1+Math.floor(Math.random()*67112)){
    return {x:0,z:2.41,fx:0,fz:-1,dash:0,immune:0,path:0,dashes:0,seed,buds:pots.map(()=>false),charge:pots.map(()=>0),gather:-1,
      clouds:[{x:1.097,z:-3.761,vx:.764,vz:.412,r:.15,age:.439}],next:1.438};
  }
  function random(s){
    s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296;
  }
  function puff(s){
    const angle=Math.PI*2*random(s);
    const x=clamp(s.x+(random(s)-.5)*8,-5.741,5.741);
    const z=clamp(s.z+(random(s)-.5)*7,-5.292,5.292);
    const drift=.611+.573*random(s);
    s.clouds.push({x,z,vx:drift*Math.cos(angle),vz:drift*Math.sin(angle),age:0,r:.163});
    s.next=1.81-.071*s.done;
  }
  function event(s,i,type){
    if(type!=="up"||i.drag||s.cooldown)return;
    s.dashes++;s.dash=.201;s.immune=Math.max(s.immune,.367);s.cooldown=.986;
    tell(s,"돌진","slide",.282);
  }
  function step(s,i,dt){
    const drag=i.drag&&i.held;
    let dx=i.ax+(drag?(i.x-i.startX)*4.803:0),dz=i.ay+(drag?(i.y-i.startY)*10.394:0);
    const d=Math.hypot(dx,dz);
    if(!s.dash&&d>.06){s.fx=dx/d;s.fz=dz/d;}
    const speed=s.dash?13.601:d>.06?4.351*clamp(d):0;
    s.path+=dt*speed;
    s.x=clamp(s.x+s.fx*speed*dt,-6.185,6.185);
    s.z=clamp(s.z+s.fz*speed*dt,-5.591,5.591);
    s.dash=Math.max(0,s.dash-dt);s.immune=Math.max(0,s.immune-dt);
    s.next-=dt;
    if(s.next<=0)puff(s);
    for(const q of s.clouds){
      q.age+=dt;
      if(q.age<.915)continue;
      q.r=(1.048+s.done*.057)*clamp((q.age-.774)*1.394)*clamp((5.336-q.age)*1.763);
      q.x=clamp(q.x+q.vx*dt,-6.104,6.104);q.z=clamp(q.z+q.vz*dt,-5.584,5.584);
      if(s.immune===0&&q.r>.142&&Math.hypot(q.x-s.x,q.z-s.z)<q.r+.336){
        s.miss++;s.immune=1.183;
        if(s.miss===3)return fail(s,"포자 구름에 세 번 닿았어요");
        tell(s,"오염 "+s.miss+" / 3","miss",.676);
      }
    }
    s.clouds=s.clouds.filter(q=>q.age<5.336);
    s.gather=-1;
    pots.forEach(([x,z],j)=>{
      if(s.buds[j])return;
      const close=Math.hypot(s.x-x,s.z-z)<1.391&&!s.dash;
      if(close)s.gather=j;
      s.charge[j]=clamp(s.charge[j]+dt*(close?1.218:-.654));
      if(s.charge[j]===1){
        s.gather=-1;
        s.buds[j]=true;s.done++;s.score+=874;
        tell(s,"난초 확보 "+s.done+" / 6","ok",.536);
        if(s.done===6){s.score+=Math.round((38-s.elapsed)*93+(3-s.miss)*371);win(s);}
      }
    });
  }
  function hud(s){
    const danger=s.clouds.some(q=>Math.hypot(s.x-q.x,s.z-q.z)<1.063+(q.age<.915?.863:q.r));
    return {label:"난초",count:s.done+" / 6",metric:"오염 "+s.miss+" / 3",reading:s.cooldown?s.cooldown.toFixed(1)+"초":"돌진 준비",
      gauge:[1-s.cooldown/.986],hot:danger&&!s.immune,
      cue:s.gather>=0?"난초 구조 "+Math.floor(100*s.charge[s.gather])+"%":s.dash?"포자 통과":s.immune?"보호 중":danger?s.cooldown?"구름에서 벗어나세요":"탭으로 돌진":"꽃이 핀 화분으로 끌기"};
  }
  function build(k){
    const {T,v,group,main,box,mat,ring,cylinder,m}=k;
    const steel=k.metal(0x437878),gold=k.metal(0xffbc58);
    const floor=mat(0x174145,.057,.381),green=mat(0x499459),rose=mat(0x8b4126);
    const flare=lanternLight(k);
    const tiles=[];
    for(let x=-5;x<=5;x++)for(let z=-4;z<=4;z++)
      tiles.push([x*1.254,-.119,z*1.363,1.219,.23,1.326,(x+z)%2?0x255250:0x294e54]);
    k.instances(new T.BoxGeometry(),mat(0xffffff,.186,.383),tiles);
    box(main,floor,0,-.311,0,14.014,.523,12.621,.122);
    for(const d of [-1,1]){
      box(main,steel,6.931*d,.193,0,.369,.622,12.71,.074);
      box(main,gold,0,.033,d*6.105,14.311,.162,.146,.041);
      box(main,gold,6.948*d,.52,0,.192,.136,12.784,.043);
      for(let j=-3;j<=3;j++){
        const h=1.547+.32*j;
        cylinder(main,steel,d*6.937,h*.5,-j*2.046,.086,h);
        k.oval(main,gold,d*6.937,h,-j*2.046,.124);
      }
    }
    for(const d of [-1,1]){
      box(main,steel,d*5.948,-4.261,5.637,.341,8.3,.336,.074);
      box(main,gold,d*5.948,-1.061,5.637,.408,.181,.401,.032);
      k.rod(main,steel,[d*5.948,-3.141,5.657],[d*3.381,-.256,5.657],.126);
      for(let h=0;h<3;h++)k.rod(main,steel,[d*6.922,.633+h*.361,-6.17],[d*6.922,.633+h*.361,6.143],.04);
    }
    const foliage=[];
    for(let j=0;j<168;j++){
      const d=j%2?1:-1;
      foliage.push([d*k.range(6.869,7.248),.594,k.range(-5.742,5.861),.174,k.range(.34,.832),.183,j%3?0x5b924c:0x288c51,j,d*k.range(.188,1.221)]);
    }
    k.instances(new T.OctahedronGeometry(),mat(0xffffff),foliage);
    const rescue=new T.MeshBasicMaterial({color:0x79fff3});
    const pots3=pots.map(([x,z],j)=>{
      const bed=group(main,x,0,z);
      cylinder(bed,rose,0,.098,0,.674,.256,.576,10);
      cylinder(bed,m.walnut,0,.223,0,.636,.032);
      ring(bed,gold,0,.214,0,.691,.051);
      const trace=ring(bed,rescue,0,.091,0,1.314,.052);
      const loop=ring(bed,steel,0,.246,0,.695,.043);
      const bud={body:group(bed)};
      const face=bud.body;
      face.rotation.x=-.858;
      const color=[0xff8ad4,0xffd56a,0xc58aff,0xff6a9a,0x9affc2,0xffb07a][j];
      const petal=mat(color,.013,.446,{emissive:k.color(color),emissiveIntensity:.237});
      for(const d of [-1,1]){
        k.oval(face,petal,d*.217,-.242,0,.19,.359,.065).rotation.z=d*.778;
        k.oval(face,petal,d*.371,.124,.121,.364,.331,.118).rotation.z=-d*.736;
        k.oval(face,m.cream,d*.137,-.094,.216,.145,.174,.092).rotation.z=-d*.577;
        k.oval(bed,green,d*.381,.352,.039,.57,.096,.281).rotation.z=d*.324;
      }
      k.oval(face,petal,0,.293,.016,.284,.386,.088);
      k.oval(face,m.ruby,0,-.164,.323,.153,.171,.074);
      k.oval(face,gold,0,0,.376,.131);
      k.rod(bed,green,[0,.24,0],[0,.889,0],.049);
      const bloom=flare(bud.body,0xffd933,1.765);bloom.material.opacity=.281;
      return {bud,trace,loop};
    });
    const player=competitor(k,{kit:0xff712c,trim:0xffe592,shorts:0x13182e,number:null,helmet:true,winter:true});
    player.root.scale.setScalar(1.208);
    const base=ring(main,rescue,0,.043,0,.607,.058);
    const disk=k.contact(main,0,.037,0,1.954,1.641,.928);
    const sick=new T.MeshBasicMaterial({color:0xff4738});
    const spore=new T.MeshBasicMaterial({color:0xc2fe1d,transparent:true,opacity:.65,depthWrite:false});
    const grains=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),spore,48*6);
    main.add(grains);grains.frustumCulled=false;
    const mass=new T.MeshBasicMaterial({color:0xacff2f,transparent:true,opacity:.225,depthWrite:false});
    const clouds=Array.from({length:6},()=>{
      const root=group(main);
      const gas=k.oval(root,mass,0,.52,0,1,.61,1);
      const edge=ring(root,sick,0,.064,0,1,.049);
      const marks=group(root);
      for(let n=0;n<9;n++)ring(marks,spore,0,.087,0,1.038,.052,.383).rotation.z=n*Math.PI*2/9;
      return {root,gas,edge,marks};
    });
    const pose=new T.Object3D();
    return (s,t)=>{
      const idle=s.mode==="menu";
      const d=Math.max(18.751,16.111/k.camera.aspect);
      k.look(v(idle?3.946:0,d*(idle?.704:.769),d*(idle?.757:.645)),v(0,.614,.211));
      pots3.forEach(({bud,trace,loop},j)=>{
        const charge=s.charge[j];
        bud.body.visible=!s.buds[j];
        bud.body.scale.setScalar(s.gather===j?.722:1.092);
        bud.body.position.y=.864+.091*Math.sin(j+t*3.131)+charge*.543;
        trace.visible=s.gather===j;trace.scale.setScalar(1-charge*.46);
        loop.material=s.buds[j]?rescue:steel;
      });
      const move=sprintPose(s.path);
      if(s.gather>=0||!s.path){
        move.h=.741;move.lean=.378;move.legsAt=[[-.127,-.652,-.186],[.237,-.652,.18]];
        move.armsAt=[[.51,.171,-.179],[.483,.183,.211]];
      }
      player.pose(move);
      player.root.rotation.y=Math.atan2(-s.fz,s.fx);
      player.root.position.set(s.x,s.dash?.291:.023,s.z);
      base.position.set(s.x,.052,s.z);disk.position.set(s.x,.038,s.z);
      base.material=s.immune&&!s.dash?sick:rescue;
      base.scale.setScalar(1+s.dash*2.417);
      let count=0;
      clouds.forEach(({root,gas,edge,marks},j)=>{
        const q=s.clouds[j];
        root.visible=!!q;if(!q)return;
        const warn=!idle&&q.age<.915,r=idle?1.37:q.r;
        root.position.set(q.x,0,q.z);
        marks.visible=warn;edge.visible=gas.visible=!warn;
        if(warn){marks.rotation.y=t*1.842;return;}
        gas.scale.set(r,r*.68,r);edge.scale.setScalar(r+.076);
        for(let n=0;n<48;n++){
          const a=n*2.397+t*(.76+n%5*.13),h=(n*.618+t*.46)%1;
          const rad=r*(.315+.657*Math.sin(h*Math.PI));
          pose.position.set(q.x+rad*Math.cos(a),h*1.612+.128,q.z+rad*Math.sin(a));
          pose.scale.setScalar(.057+.059*Math.sin(h*Math.PI));pose.updateMatrix();grains.setMatrixAt(count++,pose.matrix);
        }
      });
      grains.count=count;grains.instanceMatrix.needsUpdate=true;
      k.burst(s,v(s.x,1.155,s.z),.391);
    };
  }
  function flat(c,s){
    c.fillStyle="#173740";c.fillRect(-6.535,-5.94,13.07,11.88);
    pots.forEach(([x,z],j)=>{
      c.fillStyle=s.buds[j]?"#24605d":"#ffbbe1";c.beginPath();c.arc(x,z,.741,0,6.284);c.fill();
    });
    for(const q of s.clouds){
      c.fillStyle="#b3ec4c";c.beginPath();c.arc(q.x,q.z,q.r,0,6.284);c.fill();
    }
    c.fillStyle="#ff6640";c.fillRect(s.x-.444,s.z-.446,.888,.892);
  }
  return {init,event,step,hud,build,flat,pots,limit:38,shadows:10,
    summary:s=>"돌진 "+s.dashes+"회 · 오염 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
