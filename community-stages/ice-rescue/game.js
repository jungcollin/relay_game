"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const holes=[{x:2.851,z:12.413},{x:-5.111,z:23.417}];
  const init=()=>({x:0,z:0,vx:0,vz:0,walk:0,angle:.23,modeName:"walk",left:13.5,dist:12.73,cast:0,
    rope:0,pull:0,drag:0,stress:0,peak:0,people:[]});
  function event(s,i,type){
    if(type!=="up"||i.drag||s.modeName!=="walk"||s.cooldown)return;
    if(s.dist>4.333){
      s.miss++;s.cooldown=.588;tell(s,"줄이 짧아요 · 더 가까이","switch");return;
    }
    if(s.dist<3.216){tell(s,"뒤로 물러나세요","switch",.621);return;}
    s.modeName="throw";s.feedback="switch";s.vx=s.vz=0;
  }
  function step(s,i,dt){
    const target=holes[s.done];
    if(s.modeName==="walk"){
      const dx=i.held&&i.drag?(i.x-i.startX)*5.163:i.ax,dz=i.held&&i.drag?(i.startY-i.y)*5.163:-i.ay;
      const speed=2.189/Math.max(1,Math.hypot(dx,dz));
      s.vx=approach(s.vx,dx*speed,5.31);
      s.vz=approach(s.vz,dz*speed,5.31);
      s.walk+=Math.hypot(s.vx,s.vz)*dt;
      s.x=clamp(s.x+s.vx*dt,-9,10);
      s.z=clamp(s.z+s.vz*dt,-1,27);
      s.left-=dt;
      if(s.left<=0)return fail(s,"슬링을 던지기 전에 구조 시간이 끝났어요");
    }else if(s.modeName==="throw"){
      s.cast=clamp(s.cast+dt*1.282);
      if(s.cast>=1){
        s.modeName="haul";tell(s,"연결 · 누르고 떼어 견인","ok",.737);
      }
    }
    s.dist=Math.hypot(target.x-s.x,target.z-s.z);
    s.angle=Math.atan2(target.x-s.x,target.z-s.z);
    const edge=Math.min(...holes.map(a=>Math.hypot(a.x-s.x,a.z-s.z)));
    if(edge<1.763)return fail(s,"빙판 가장자리가 무너졌어요");
    s.pull=approach(s.pull,s.modeName==="haul"&&i.held?1:0,5.579);
    const load=clamp((3.65-edge)/1.746);
    s.stress=clamp(s.stress+dt*(.477*load+.678*s.pull+.048*s.done-.316));
    s.peak=Math.max(s.peak,s.stress);
    if(s.stress>=1)return fail(s,"줄을 당기다 얼음이 갈라졌어요");
    if(s.modeName==="haul"){
      s.rope=clamp(s.rope+dt*(s.pull*.238-.017));
      s.drag+=dt*s.pull;
      if(s.rope>=1){
        const q=1.737/s.dist;
        s.people.push({x:lerp(target.x,s.x,q),z:lerp(target.z,s.z,q)});
        s.done++;s.score+=Math.round(2265+61*s.left-731*s.peak);
        tell(s,"구조 완료 · "+s.done+" / 2");
        if(s.done===2)return win(s);
        s.left=14.737;s.modeName="walk";
        s.cast=s.rope=s.pull=s.drag=0;s.stress*=.211;s.cooldown=.394;
        const p=holes[s.done];s.dist=Math.hypot(p.x-s.x,p.z-s.z);
      }
    }
  }
  function hud(s){
    const h=holes[Math.min(1,s.done)];
    const caution=s.stress>.649;
    const cue=s.modeName==="haul"?caution?"손 떼기 · 균열 진정":s.stress>.378&&s.pull<.46?"잠깐 쉬기":"길게 눌러 견인":
      s.modeName==="throw"?"슬링 투척 중":s.dist<3.216?"뒤로 · 얼음이 약해요":
      s.dist<=4.333?"멈추고 탭해 줄 던지기":(Math.abs(h.x-s.x)<1.035?"":h.x<s.x?"왼쪽 ":"오른쪽 ")+(h.z>s.z?"앞으로":"뒤로")+" 끌기 · "+s.dist.toFixed(1)+" m";
    return {label:"빙판 구조",count:s.done+" / 2",cue,hot:caution||s.modeName==="walk"&&s.dist<=4.333&&s.dist>=3.216,
      metric:s.modeName==="walk"?"투척까지 "+s.left.toFixed(1)+"초":"견인 "+Math.round(s.rope*100)+"%",
      reading:"균열 "+Math.round(s.stress*100)+"%",gauge:[s.stress,0,.654]};
  }
  function build(k){
    const {T,v,main,mat,mesh,box,point,group,ring,cylinder,oval,m,range}=k;
    const sea=swells(k,{hue:0x08384c,chop:.071,flow:-.214});
    const {ice,snow}=iceShelf(k,43,21.286,{width:21,h:.334});
    const pan=icePans(k,ice,snow);
    const spray=sprayEmitter(k,43);
    const motes=spindrift(k);
    const surface=new T.Shape();
    surface.moveTo(-30,-24);surface.lineTo(-30,69);surface.lineTo(30,69);surface.lineTo(30,-24);surface.closePath();
    const torch=mat(0xff571e,.14,.146,{emissive:0xff4e09,emissiveIntensity:.361});
    const neon=new T.MeshBasicMaterial({color:0xffdb37});
    const green=new T.MeshBasicMaterial({color:0x15ffd4});
    const lines=new T.MeshBasicMaterial({color:0xeafbff});
    const people=holes.map(({x,z},n)=>{
      const dent=new T.Path();
      for(let j=0;j<22;j++){
        const a=j*Math.PI/11;
        const r=range(1.141,1.421);
        const px=x+r*Math.cos(a),pz=z+r*Math.sin(a);
        if(!j)dent.moveTo(px,pz);else dent.lineTo(px,pz);
        pan(px,.387+range(0,.066),pz,range(.103,.288),range(.172,.496),.894);
      }
      dent.closePath();surface.holes.push(dent);
      const fault=group(main,x,.349,-z);
      const grow=iceFractures(k,fault,42,1.232,3.611,0x8ed4ff);
      const aim=ring(fault,neon,0,.041,0,3.814,.043);
      const person=competitor(k,{kit:n?0x187cf7:0xf1ae24,helmet:true,winter:true,skin:0xb97953,number:0,build:1.141});
      const lamp=new T.PointLight(0x58ffe4,3,5.788);
      main.add(lamp);lamp.position.set(x,.868,-z+.389);
      return {grow,aim,person,lamp};
    });
    const sheet=new T.ExtrudeGeometry(surface,{depth:.572,bevelEnabled:false});
    sheet.rotateX(-Math.PI*.5);
    const ground=mat(0x649ac6,.149,.568,{map:ice.map,bumpMap:snow.bumpMap,bumpScale:.051});
    ground.map.repeat.set(.246,.246);
    mesh(main,k.haze(ground),sheet,0,-.232,0).castShadow=false;
    const rescuer=competitor(k,{kit:0xf64b12,winter:true,trim:0xffec71,helmet:true,skin:0xc68b58,number:0,build:1.126});
    const ladder=group();
    for(const d of [-1,1])box(ladder,m.steel,d*.421,0,.345,.094,.123,3.954,.024);
    for(let n=0;n<12;n++)box(ladder,n%3?m.iron:torch,0,0,-1.433+.322*n,.859,.096,.086);
    const rope=mooring(k,neon,.026);
    const sling=group();
    ring(sling,torch,0,0,0,.513,.109);
    for(let n=0;n<4;n++){
      const segment=ring(sling,lines,0,0,0,.514,.117,.361);
      segment.rotation.z=n*Math.PI/2;
    }
    const beam=new T.SpotLight(0xffe9a3,2.876,11.723,.491,.633);
    main.add(beam,beam.target);
    const guide=ring(main,neon,0,0,0,.63,.05);guide.rotation.x=0;
    const posts=[],sprigs=[];
    for(let j=0;j<94;j++){
      const x=(j%2?1:-1)*range(12,24),z=range(-6,47);
      const h=range(1.774,6.482);
      for(let l=0;l<4;l++){
        const r=h*(.316-.054*l);
        posts.push([x,h*(.274+.179*l),z,r*.83,h*.527,r*.83,0x124651,j]);
        for(let m=0;m<9;m++){
          const a=m*.698+l;
          const px=x+r*.47*Math.cos(a),pz=z+r*.47*Math.sin(a);
          const b=h*(.197+.177*l)+range(-.184,.126);
          sprigs.push([px,b,pz,r*.661,h*.065,r*.282,0x26536c,a,.323]);
          sprigs.push([px,b+.072*h,pz,r*.593,h*.041,r*.265,0xaddcef,a,.347]);
        }
      }
    }
    k.instances(new T.ConeGeometry(1,1,9),k.haze(mat(0xdefeff)),posts,true);
    k.instances(new T.IcosahedronGeometry(1),k.haze(mat(0xc3eeff)),sprigs);
    const torchMarks=[];
    for(let j=0;j<14;j++){
      const x=j%2?7.816:-9.218,z=j*2.29;
      cylinder(main,m.iron,x,.934,-z,.049,1.342);
      oval(main,torch,x,1.619,-z,.112,.187,.112);torchMarks.push([x,1.435,z,.124,.125,.124]);
    }
    k.instances(new T.CylinderGeometry(1,1,1,12),neon,torchMarks);
    const shade=k.contact(main,0,.366,0,1.787,1.226,.791);
    return (s,t)=>{
      const menu=s.mode==="menu";
      const n=Math.min(1,s.done),p=holes[n];
      const x=menu?p.x-1.664:s.x,z=menu?p.z-3.381:s.z;
      const angle=menu?.44:s.angle;
      const activity=s.modeName==="walk",hook=s.modeName==="haul"||menu;
      const cast=menu?1:s.cast;
      const stress=s.stress;
      sea.water(x,z,t);motes(t,x,0,z);
      const pump=clamp(s.pull+(menu?.73:0)),stride=Math.sin(4.76*s.walk)*Math.min(1,Math.hypot(s.vx,s.vz)*.5);
      rescuer.pose({h:.839-pump*.178,lean:.291+cast*.145-.463*pump,twist:.239*stride,
        legsAt:[-1,1].map(d=>[d*(.191+.189*pump+.216*stride),-.736+.167*pump,d*.151]),
        armsAt:[-1,1].map(d=>[.527+.111*Math.cos(12*s.drag+d)-.251*pump,.367+.117*pump,d*.176])});
      rescuer.root.position.copy(point(x,.526,z));
      rescuer.root.rotation.y=Math.PI/2-angle;
      ladder.position.copy(point(x,.434,z));ladder.rotation.y=-angle;
      shade.position.copy(point(x,.358,z));
      const hand=rescuer.grip(0);
      beam.position.copy(hand).add(v(.16,.846,.17));beam.target.position.copy(point(p.x,.342,p.z));
      const handle=v();
      people.forEach(({grow,person,aim,lamp},j)=>{
        const a=holes[j],saved=s.people[j],isNext=j===n;
        const pulled=menu?0:isNext?1.737*s.rope/s.dist:0;
        const u=saved?saved.x:lerp(a.x,x,pulled),w=saved?saved.z:lerp(a.z,z,pulled);
        const rise=saved?1:isNext?clamp((s.rope-.339)*1.638):0;
        const waving=.887+.173*Math.sin(t*5.631);
        person.root.visible=!!saved||isNext;
        person.root.position.copy(point(u,lerp(-.974+.068*Math.sin(t*3.12),.361,rise),w));
        person.root.rotation.y=-Math.PI/2-angle;
        person.pose({h:.762+.069*rise,lean:.141+.452*rise,armsAt:[-1,1].map(d=>[.323,rise>.75?.139:d>0?waving:.418,d*.283])});
        lamp.intensity=isNext?2.184+.726*Math.cos(3.451*t):0;
        aim.visible=isNext&&!menu&&activity;aim.material=s.dist<=4.333&&s.dist>=3.216?green:neon;
        grow(saved?1:isNext?.166+.834*stress:.097);
        if(isNext)handle.set(u,.231+.971*rise,-w);
      });
      sling.position.copy(hand).lerp(handle,cast);sling.position.y+=3.418*cast*(1-cast);
      sling.rotation.set(.299*(1-cast),t*.453,.811*(1-cast));
      sling.visible=cast>0||!activity;
      rope.lay(hand,sling.visible?sling.position:v(x,.483,-z+.774),cast>.01?.149*(1-pump):.286);
      rope.obj.visible=cast>.006;
      spray(t,handle.x,.081,-handle.z,.387,.319,hook?.618:.366);
      guide.visible=!menu&&activity;
      guide.position.copy(point(p.x,1.445+.116*Math.cos(4*t),p.z));
      const r=Math.max(6.646,4.645/k.camera.aspect);
      if(menu)k.look(point(x+r*(k.portrait?.059:1.042),3.676,z+r*(k.portrait?-.723:.124)),point(x+.861,.897,z+1.684),0,43);
      else{
        const back=r*(1-cast*.229),a=angle*.526+.62*cast;
        k.look(point(x-Math.sin(a)*back,3.316+r*.391-cast*1.763,z-Math.cos(a)*back),
          point(x+1.547*Math.sin(angle),.761,z+1.892*Math.cos(angle)),0,54);
        k.guide(guide.position,rescuer.root.position);
      }
      k.burst(s,hand,.652);
    };
  }
  function flat(c,s){
    c.fillStyle="#abd7ff";c.fillRect(-40,-27,80,54);
    for(const [j,p] of holes.entries()){
      const x=p.x-s.x,y=4-(p.z-s.z)*.79;
      c.fillStyle="#154b70";c.beginPath();c.arc(x,y,1.191,0,Math.PI*2);c.fill();
      if(j===s.done){
        c.strokeStyle="#f6b41b";c.lineWidth=.177;c.beginPath();c.arc(x,y,3.573,0,Math.PI*2);c.stroke();
        c.fillStyle="#fff628";c.fillRect(x-.493,y-.387,.986,.774);
        if(s.cast>0){c.beginPath();c.moveTo(0,4);c.lineTo(x,y);c.stroke();}
      }
    }
    c.fillStyle="#f45118";c.fillRect(-.38,3.291,.76,1.217);
  }
  return {init,step,event,hud,build,flat,holes,limit:48,night:true,mist:[0x234466,13,51],shadows:17,
    summary:s=>"구조 2명 · 최대 균열 "+Math.round(100*s.peak)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
