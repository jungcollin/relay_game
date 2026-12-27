"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const pools=[[4.26,42],[-6.78,96],[5.358,156]];
  const pits=[[-2.28,23,1.55],[7.973,30,1.427],[1.857,61,.998],[-4.416,68,1.114],
    [1.036,78,1.673],[-9.211,84,1.229],[-3.073,118,1.164],[2.323,122,1.531],[-4.867,132,1.211],[1.863,146,1.218]];
  const oasis=s=>pools[Math.min(s.done,2)];
  const near=s=>Math.hypot(s.x-oasis(s)[0],s.z-oasis(s)[1])<3.816;
  const pace=3.842;
  const space=3.826;
  function init(){
    return {x:0,z:0,vx:0,vz:pace,thirst:.284,tension:0,drink:0,twist:0,heat:0,
      herd:Array.from({length:5},(_,j)=>({x:0,z:-j*space,vx:0,vz:pace,yaw:0,step:j*.731,slack:0})),lost:-1};
  }
  function event(s,i,type){
    if(type!=="up"||s.drink||i.drag||i.hold>.238)return;
    if(!near(s))return tell(s,"물가에서 탭하세요","switch",.436);
    s.drink=1.817;s.done++;
    s.score+=Math.round(3271-521*s.tension-567*s.thirst);
    tell(s,"급수 "+s.done+"/3","ok",1.218);
  }
  function step(s,i,dt){
    if(s.drink){
      s.thirst=Math.max(.017,s.thirst-.682*dt);
      s.drink=Math.max(0,s.drink-dt);
      if(!s.drink&&s.done===3){s.score+=Math.round((52-s.elapsed)*177+738);return win(s);}
      return;
    }
    const steer=i.drag?clamp((i.x-i.startX)*4.428,-1,1):i.ax;
    const to=steer*3.662;
    const last=s.vx;
    s.vx=approach(s.vx,to,3.291);
    s.vz=pace-Math.abs(s.vx)*.22;
    s.x=clamp(s.x+s.vx*dt,-14,14);s.z+=s.vz*dt;
    const herd=s.herd;
    Object.assign(herd[0],{x:s.x,z:s.z,vx:s.vx,vz:s.vz});
    let peak=0;
    for(const [n,c] of herd.entries()){
      if(n){
        const prev=herd[n-1];
        const dx=prev.x-c.x,dz=prev.z-c.z;
        const span=Math.hypot(dx,dz);
        const pull=span-space;
        c.slack=clamp(-pull*2.311);
        const speed=clamp(Math.hypot(prev.vx,prev.vz)+pull*2.661,1,5.116);
        const wander=Math.sin(.773*s.elapsed+2.412*n)*c.slack;
        c.vx=approach(c.vx,dx*speed/span+wander,4.133);
        c.vz=approach(c.vz,dz*speed/span,5.542);
        c.x+=dt*c.vx;c.z+=dt*c.vz;
        peak=Math.max(peak,pull);
      }
      c.step+=dt*Math.hypot(c.vx,c.vz);
      c.yaw=Math.atan2(c.vx,c.vz);
      for(const [x,z,r] of pits){
        if(Math.hypot(c.x-x,c.z-z)<r+.326){
          s.lost=n;return fail(s,(n+1)+"번째 낙타가 모래에 빠졌어요");
        }
      }
    }
    s.twist=approach(s.twist,Math.abs(s.vx-last)/dt,2.547);
    s.heat=clamp(s.heat+dt*(Math.abs(steer)>.828?.55:-.272));
    s.tension=clamp(peak*.711+s.twist*.086+s.heat*.759);
    if(s.tension>=1)return fail(s,"급회전에 밧줄이 끊어졌어요");
    s.thirst+=dt*(.0531+.002*Math.abs(steer));
    if(s.thirst>=1)return fail(s,"낙타가 목이 말라 멈췄어요");
    if(s.z>oasis(s)[1]+3.823)return fail(s,"오아시스를 지나쳤어요");
  }
  function hud(s){
    const [x,z]=oasis(s);
    const cue=s.drink?"물 마시는 중":near(s)?"탭 · 물 먹이기":s.tension>.728?"당기지 말고 직진":
      (Math.abs(s.x-x)<1.41?"↑ ":s.x<x?"오른쪽으로 끌기 → ":"← 왼쪽으로 끌기 ")+Math.ceil(Math.hypot(x-s.x,z-s.z))+" m";
    return {label:"급수",count:s.done+"/3",cue,hot:s.tension>.728||s.thirst>.84,
      metric:"밧줄 장력",reading:"물 "+Math.round(100*(1-s.thirst))+"%",gauge:[s.tension,0,.73]};
  }
  function camel(k,n){
    const {part,v,body,posePair}=athleteRig();
    const hide=[0xc78546,0xd49650,0x9d6636,0xc9854c,0xba8651][n];
    const nose=0x774530,trim=0xfcc269,tack=0x512c1b;
    const blanket=[0xb82919,0x126569,0x334c91,0x86233c,0xd84d23][n];
    const trunk=part(({pad,box,seam})=>{
      pad(hide,0,0,0,.921,.448,.352);
      pad(hide,.632,-.031,0,.374,.454,.318,.087);
      pad(hide,-.647,.067,0,.397,.434,.346);
      pad(hide,-.073,.334,0,.545,.447,.335,.067);
      pad(hide,-.069,.543,0,.342,.331,.252,.053);
      for(const d of [-1,1]){
        seam(tack,[[.513,.417,0],[.473,.25,d*.307],[.417,0,d*.366],[.411,-.317,d*.26],[.391,-.443,0]],.036);
        box(blanket,-.111,.124,d*.347,1.151,.631,.063,-.03);
        for(const j of [-1,1]){
          box(trim,-.119,.136+j*.222,d*.387,1.109,.053,.016);
          box(0xe8aa58,-.101+j*.293,.126,d*.391,.172,.171,.021,.785);
        }
        for(let j=0;j<8;j++)pad(trim,-.6+j*.143,-.218,d*.378,.03,.059,.021);
        if(n){
          box(0x99633e,-.051,.419,d*.371,.636,.361,.311);
          for(const r of [-1,1])box(tack,-.048+.211*r,.419,d*.371,.061,.374,.329);
        }
      }
      seam(tack,[[-1,.124,0],[-1.169,-.211,0],[-1.173,-.469,.136]],.028);
      pad(nose,-1.164,-.521,.132,.049,.149,.071);
    });
    const neck=part(({pad,seam})=>{
      pad(hide,.177,.059,0,.452,.289,.254,.281);
      pad(hide,.447,.323,0,.404,.199,.193,1.203);
      pad(hide,.554,.677,0,.345,.159,.151,1.378);
      seam(hide,[[.29,.087,0],[.479,.478,0],[.611,.927,0]],.157);
    });
    const face=part(({pad,seam})=>{
      pad(hide,.696,.919,0,.289,.202,.168,-.091);
      pad(hide,.894,.869,0,.259,.133,.156,-.224);
      pad(nose,1.067,.816,0,.114,.116,.131);
      pad(tack,.994,.749,0,.138,.029,.122,-.184);
      for(const d of [-1,1]){
        pad(hide,.537,1.074,.091*d,.066,.111,.046,.423);
        pad(nose,1.132,.862,.087*d,.031,.028,.022);
        pad(0x211b18,.757,.972,.158*d,.041,.039,.022);
        pad(0xffdfab,.763,.986,.176*d,.012,.011,.007);
        seam(tack,[[.566,1.106,0],[.602,.934,.168*d],[.681,.786,.136*d],[.981,.787,.159*d]],.019);
        seam(blanket,[[.997,.988,0],[.995,.893,.153*d],[.996,.724,.103*d]],.029);
      }
    });
    face.geometry.translate(-.611,-.927,0);
    const legs=[];
    for(const end of [-1,1])for(const side of [-1,1]){
      const upper=part(({pad})=>{
        pad(hide,0,.148,0,end<0?.189:.156,.341,.142);
        pad(hide,0,.446,0,.099,.285,.094);
        pad(nose,0,.613,0,.084,.119,.078);
      });
      const lower=part(({pad})=>{
        pad(hide,0,.316,0,.064,.368,.067);
        pad(hide,0,.576,0,.089,.116,.078);
      });
      const hoof=part(({pad})=>{
        pad(nose,.041,.013,0,.159,.093,.103);
        for(const d of [-1,1])pad(0x482c25,.146,-.009,d*.047,.069,.047,.043);
      });
      legs.push({upper,lower,hoof,end,side});
    }
    k.main.add(body);
    k.contact(body,.184,.019,0,3.573,1.477,.331);
    function walk(c,rest,still){
      const q=lerp(c.step*2.27,Math.round(c.step*2.27/Math.PI)*Math.PI,still),h=1.386+.047*Math.cos(2*q);
      body.position.copy(k.point(c.x,0,c.z));
      body.rotation.y=Math.PI/2-c.yaw;
      trunk.position.y=h;trunk.rotation.x=.046*Math.cos(q);
      neck.position.set(.649,h-.013,0);
      neck.rotation.z=.058*Math.sin(2*q)-rest*1.856;
      face.position.set(.611,.927,0).applyQuaternion(neck.quaternion).add(neck.position);
      face.rotation.z=neck.rotation.z+.723*rest;
      for(const {upper,lower,hoof,end,side} of legs){
        const a=q+.374*end+(side>0?0:Math.PI);
        const foot=v(.623*end-.458*Math.sin(a),.086+.251*Math.max(0,-Math.cos(a))*(1-still),.224*side);
        posePair(upper,lower,v(.611*end,h-.121,.221*side),foot,v(end,0,0),.645,.648);
        hoof.position.copy(foot);
      }
    }
    return {body,walk,head:()=>face.localToWorld(v(.388,-.129,0)),tail:()=>trunk.localToWorld(v(-.991,.241,0))};
  }
  function build(k){
    const {T,main,mat,m,group,box,mesh,ring,point,look,range,cylinder,color}=k;
    const map=k.texture(sandMap);map.repeat.set(4.1,8.47);
    const sand=k.haze(mat(0xdba869,.016,.888,{map,bumpMap:map,bumpScale:.011}));
    box(main,sand,0,-.193,-78,138,.348,238);
    const trees=palms(k),dunes=[],rocks=[];
    for(let j=0;j<142;j++){
      const d=j%2?1:-1;
      const x=range(27,66)*d,z=range(-25,191);
      const h=range(.824,5.653);
      dunes.push([x,-.538,z,range(7.334,15.223),h,range(5.396,18.432),j%3?0xcb894d:0xc28151,range(-.217,.194)]);
    }
    for(let j=0;j<249;j++){
      const x=range(-34,34),z=range(-21,181);
      const r=Math.abs(x)>12?range(.119,1.337):range(.043,.123);
      rocks.push([x,0,z,r*1.384,r,r,0x9d6744,j]);
    }
    const dust=mat(0xd1ae93,.03,.947,{map:k.texture(sandMap)});
    k.instances(new T.SphereGeometry(1,26,14),k.haze(dust),dunes,true);

    const bowl=mat(0x5d3423,.018,.927);
    const lip=mat(0x985629,.134,.778);
    const flag=mat(0xf04018);
    const holes=[];
    for(const [x,z,r] of pits){
      const p=group(main,x,0,-z);
      holes.push(p);
      cylinder(p,bowl,0,.026,0,r,.093,r*1.042);
      for(let j=0;j<3;j++)ring(p,lip,0,.097-.014*j,0,r*(1-j*.234),.084-.017*j);
      for(const d of [-1,1]){
        cylinder(p,m.walnut,d*r,.466,0,.035,1.101);
        box(p,flag,d*(r+.184),.829,0,.427,.296,.04);
      }
    }
    const sea=mat(0x157e93,.196,.317,{bumpMap:m.iron.bumpMap,bumpScale:.061});
    const glow=new T.MeshBasicMaterial({color:color(0x32edff)});
    const at=pools.map(([x,z],j)=>{
      const p=group(main,x,0,-z);
      cylinder(p,sea,0,.029,0,3.819,.068,3.827,56);
      cylinder(p,lip,0,.017,0,4.139,.043,4.247,49);
      const ripples=[0,1,2].map(()=>ring(p,glow,0,.083,0,1,.016));
      for(let n=0;n<21;n++){
        const a=range(-1.2,1.23)+(n%2?Math.PI:0);
        const d=range(.093,.394);
        rocks.push([4.18*Math.cos(a)+x,.051,z+4.18*Math.sin(a),d*1.447,.631*d,d,0xce9559,n]);
      }
      const water=ring(p,glow,0,.046,0,3.816,.055);
      for(let n=0;n<5+j;n++){
        const d=n%2?1:-1;
        trees.tree(x+d*range(7.879,10.239),0,z+range(-1.322,4.211),range(3.841,6.716));
      }
      const camp=group(p,j%2?-8.119:8.119,0,-3.686);
      cylinder(camp,m.cream,0,.734,0,1.687,1.442,1.878,10);
      cylinder(camp,flag,0,1.966,0,.12,1.046,2.294,10);
      box(camp,m.walnut,0,.784,1.767,1.063,1.454,.09);
      return {p,ripples,water};
    });
    k.instances(new T.DodecahedronGeometry(),dust,rocks,true);
    trees.bake();
    const team=Array.from({length:5},(_,j)=>camel(k,j));
    const ropes=team.slice(1).map(()=>mooring(k,mat(0x522a14),.026,13));
    const bad=color(0xff3014),tack=color(0x6b3010);
    const trails=Array.from({length:46},()=>mesh(main,mat(0xffce84),new T.IcosahedronGeometry(.081)));
    k.sun.intensity=1.119;
    return (s,t,i,ending)=>{
      const a=k.focus,idle=s.mode==="menu";
      const z=s.z;
      const sip=Math.sin(Math.PI*s.drink/1.817);
      for(const [j,c] of team.entries()){
        const animal=s.herd[j];
        c.walk(animal,j===0?sip:sip*.163,sip);
        if(idle){
          c.body.position.x=.877*Math.sin(.924*j);
          c.body.rotation.y+=.18*Math.sin(.884*j);
        }
        if(s.mode==="failed"&&j===s.lost)c.body.position.y=-clamp(1.45*ending);
        c.body.updateWorldMatrix(true,true);
        if(j){
          const link=ropes[j-1];
          link.lay(team[j-1].tail(),c.head(),.144+animal.slack*.473);
          link.obj.material.color.copy(tack).lerp(bad,clamp((s.tension-.441)*2.16));
        }
      }
      for(const p of holes)p.visible=Math.abs(p.position.z+z)<37;
      for(const [j,r] of at.entries()){
        r.p.visible=Math.abs(z-pools[j][1])<41;
        r.water.visible=j===s.done;
        for(const [n,p] of r.ripples.entries()){
          p.visible=!k.reduced;
          const u=(.312*t+n/3)%1;
          p.scale.setScalar(.22+3.512*u);
        }
        r.water.scale.setScalar(.982+.026*Math.sin(t*4.111));
      }
      for(const [j,p] of trails.entries()){
        const c=s.herd[j%5],q=(t*.877+j*.282)%1;
        p.visible=!idle&&!s.drink&&!k.reduced;
        p.position.copy(point(c.x+.556*Math.sin(j+q),.127+q*.416,c.z-.776-q*1.817));
        p.scale.setScalar(1-q);
      }
      const lead=team[0].body.position;
      const centre=s.herd[2];
      const back=k.portrait?23.916:21.429;
      const drift=lerp(s.x,centre.x,.512);
      const follow=point(drift+(k.portrait?1.006:6.914),k.portrait?9.114:10.619,z-back);
      const focus=point(drift,.632,z-(k.portrait?6.716:7.496));
      const pose=Math.max(a,k.reduced?0:clamp(sip*1.183)**2);
      const from=point(s.x+4.938,lerp(3.341,1.943,a),z+(k.portrait?6.922:4.971));
      const subject=point(s.x,1.151-.584*sip,z+(k.portrait?.324:-.574));
      look(follow.lerp(from,pose),focus.lerp(subject,pose),0,56);

      k.burst(s,lead,1.419);
    };
  }
  function flat(c,s){
    c.fillStyle="#ebac65";c.fillRect(-7,-9,14,18);
    for(const [x,z] of pools.concat(pits)){
      c.fillStyle=pools.some(p=>p[1]===z)?"#39cfd6":"#6d361e";
      c.beginPath();c.arc((x-s.x)*.28,(s.z-z)*.28,pools.some(p=>p[1]===z)?1.05:.412,0,7);c.fill();
    }
    for(const p of s.herd){
      c.fillStyle="#784211";c.fillRect(.28*(p.x-s.x)-.233,.28*(s.z-p.z)-.417,.466,.834);
    }
  }
  return {init,event,step,hud,build,flat,pools,limit:52,shadows:21,mist:[0xffcc8d,23,79],
    summary:s=>"오아시스 3곳 · 낙타 5마리 도착"};
})();
if(typeof module!=="undefined")module.exports=game;
