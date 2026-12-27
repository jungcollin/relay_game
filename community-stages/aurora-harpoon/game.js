"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const eye=4.192;
  const phases=[-1.203,1.236,-.211,1.784,.731,-1.624];
  function serpent(n,t){
    const w=t*(.784+n*.069)+phases[n];
    const z=31.038-t*(2.934+n*.093);
    const l=clamp((z+1.361)/18);
    return {x:6.432*Math.sin(w)*l,y:2.916+Math.sin(1.327*t+n*2.113)*1.611+.464*Math.cos(w*1.674),z};
  }
  const init=()=>({time:0,head:serpent(0,0),x:0,y:-.071,power:0,shot:null,splash:null,phaseName:"hunt"});
  function target(s,i){
    s.x=clamp(i.hit?.x??(i.x-.5)*.93,-.441,.441);
    s.y=clamp(i.hit?.y??(.5-i.y)*2.013,-.562,.319);
  }
  function event(s,i,type){
    if(s.shot||s.cooldown)return;
    if(!i.key)target(s,i);
    if(type==="up"){
      if(s.power<.58){tell(s,"조금 더 길게 당기세요","switch",.648);s.power=0;return;}
      const speed=21.594+s.power*7.176;
      const travel=(s.head.z+4.638)/(speed+2.934+s.done*.093);
      s.shot={x:s.x,y:s.y,distance:speed*travel,duration:travel,age:0};
      s.feedback="hit";s.power=0;
    }
  }
  function step(s,i,dt){
    if(s.cooldown){
      if(s.phaseName==="dive"){s.head.y-=dt*4.364;}
      return;
    }
    if(s.phaseName==="dive"){s.time=0;s.phaseName="hunt";}
    s.time+=dt;
    s.head=serpent(s.done,s.time);
    if(s.head.z<1.435)return fail(s,"서펀트가 유빙에 부딪혔어요");
    if(!s.shot){
      s.x=clamp(s.x+i.ax*dt*.471,-.441,.441);s.y=clamp(s.y-i.ay*dt*.374,-.562,.319);
      s.power=i.held?clamp(s.power+dt*1.261):0;
      return;
    }
    const bolt=s.shot;
    bolt.age+=dt;
    if(bolt.age<bolt.duration)return;
    const x=bolt.x*bolt.distance,y=eye+bolt.y*bolt.distance;
    s.splash={x,y,z:s.head.z};
    const r=Math.hypot(x-s.head.x,y-s.head.y);
    s.shot=null;
    if(r<1.697){
      s.score+=Math.round(1530-376*r+16*s.head.z);
      s.done++;s.cooldown=1.484;s.phaseName="dive";
      tell(s,"명중 · "+s.done+" / 6");
      if(s.done===6)win(s);
    }else{
      s.miss++;s.cooldown=.516;tell(s,"빗나감 · 조금 더 앞으로","miss");
      if(s.miss===5)fail(s,"작살을 다섯 번 놓쳤어요");
    }
  }
  function hud(s){
    const p=s.power;
    const cue=s.shot?"작살 비행 중":s.phaseName==="dive"?"다음 물결":p>.58?"머리 앞을 겨누고 놓기":"길게 눌러 작살 당기기";
    return {count:s.done+" / 6",label:"서펀트",cue,hot:p>.58,gauge:[p,.58,1],
      metric:s.shot?"비행 "+Math.max(0,s.shot.duration-s.shot.age).toFixed(1)+"초":"거리 "+Math.ceil(s.head.z)+" m",reading:"빗나감 "+s.miss+" / 5"};
  }
  function build(k){
    const {T,m,mat,v,point,mesh,group,main,rod,ring,path,cylinder,oval,box}=k;
    const sea=swells(k,{hue:0x0a2151,chop:.362,gloss:.221});
    const {ice,snow}=iceShelf(k,65,13.568,{width:16,h:.853});
    cylinder(main,ice,0,-.056,6.491,6.318,2.797,7.091,11);
    cylinder(main,snow,0,1.279,6.491,6.601,.495,6.513,11);
    const scale=mat(0x1658a4,.417,.174,{bumpMap:m.leather.bumpMap,bumpScale:.053,emissive:0x04295e});
    const teal=mat(0x39ffd7,.283,.216,{emissive:0x13ffd3,emissiveIntensity:.538});
    const blue=mat(0x62abff,.315,.253,{emissive:0x365eef,emissiveIntensity:.611});
    const frost=new T.MeshBasicMaterial({color:0xe2ffff});
    const gold=new T.MeshBasicMaterial({color:0xffce47});
    const head=group();
    oval(head,scale,0,.113,-.044,1.214,1.119,1.454);
    oval(head,teal,0,-.538,.76,.845,.287,1.246);
    oval(head,scale,0,-.287,.864,.957,.497,1.136);
    for(const d of [-1,1]){
      oval(head,gold,d*.784,.309,.934,.34,.199,.251).rotation.z=d*.379;
      oval(head,m.coal,d*.802,.309,1.151,.056,.178,.071);
      oval(head,m.coal,d*.386,-.149,1.909,.086);
      path(head,teal,[[d*.594,.847,-.296],[d*.861,1.371,-.923],[d*1.331,1.722,-1.622]],.151);
      path(head,m.brass,[[d*.694,-.174,1.331],[d*1.881,-.527,1.013],[d*2.272,.097,-.637],[d*2.672,.743,-1.316]],.039);
      for(let j=0;j<3;j++)oval(head,j===1?blue:teal,d*(1.245+j*.125),.247-j*.423,-.476,.946,.181,.449).rotation.z=d*(.781-j*.155);
    }
    const spine=Array.from({length:24},(_,j)=>{
      const segment=group();
      const r=1.006*Math.pow(1-j/26,.618);
      oval(segment,scale,0,0,0,.93*r,r,.757+.211*r);
      const bead=ring(segment,j%3?blue:teal,0,0,.023,.941*r,.048);bead.rotation.x=0;
      for(const d of [-1,1])oval(segment,j%3?teal:blue,d*.741*r,.625*r,0,.182*r,.662*r,.276*r).rotation.z=-d*.883;
      return segment;
    });
    const aura=new T.PointLight(0x20ffe3,2.689,8.415);
    main.add(aura);
    const bow=group();
    box(bow,m.walnut,0,0,.318,.286,.219,2.21,.045);
    box(bow,m.iron,0,.126,.348,.214,.119,2.391);
    for(const d of [-1,1]){
      path(bow,m.brass,[[0,0,-.446],[d*.63,.07,-.294],[d*1.331,.105,.144],[d*1.543,.094,.122]],.068);
      path(bow,m.walnut,[[0,-.063,-.446],[d*.63,-.027,-.314],[d*1.331,.03,.14],[d*1.543,.023,.124]],.057);
      box(bow,m.brass,d*.127,.098,-.381,.064,.222,.862);
      for(let j=0;j<3;j++)oval(bow,teal,d*.147,.204,j*.196-.581,.026);
      rod(bow,m.cream,[1.533*d,.072,.131],[d*.066,.162,1.398],.013);
    }
    const bolt=group();
    rod(bolt,m.brass,[0,0,1.239],[0,0,-.849],.054);
    for(const d of [-1,1])rod(bolt,teal,[d*.162,0,-.498],[0,0,-1.028],.038);
    cylinder(bolt,m.steel,0,0,-.921,.014,.432,.11).rotation.x=-Math.PI/2;
    const aim=group();
    ring(aim,m.iron,0,0,0,.426,.064).rotation.x=0;
    const sight=ring(aim,gold,0,0,.068,.425,.037);sight.rotation.x=0;
    oval(aim,frost,0,0,.083,.053);
    const froth=sprayEmitter(k,178,0xc4ffff);
    const origin=point(0,eye,-4.638);
    const render=(s,t)=>{
      const menu=s.mode==="menu";
      const a=k.camera.aspect;
      const h=Math.max(.823,.93/a);
      const p=menu?{x:.413,y:3.676,z:10.312}:s.head;
      const clock=menu?t:s.time;
      const n=Math.min(s.done,5);
      sea.water(p.x,p.z,t,3.451,Math.PI,1.13,15.621,2.287);
      head.position.copy(point(p.x,p.y,p.z));
      head.rotation.y=menu?-.497:-.215+.529*Math.cos(clock*(.784+n*.069)+phases[n]);
      head.rotation.x=-.094*Math.sin(clock*2.913);
      aura.position.copy(head.position);aura.position.y=.931;
      spine.forEach((node,j)=>{
        const u=(j+1)*.663;
        const z=p.z+u;
        const x=p.x+.387*u*Math.sin(.42*u+clock*1.684);
        const y=lerp(p.y,-.761,clamp(u*.192))+Math.sin(.694*u-clock*2.876)*1.237*clamp(u*.216);
        node.position.copy(point(x,y,z));
        node.rotation.set(.287*Math.sin(.457*u-clock*2.876),.426*Math.sin(.42*u+clock*1.684),0);
      });
      froth(t,p.x,.143,p.z+3.912,.571,-2.248,1.663);
      bow.visible=bolt.visible=!menu;aim.visible=!menu&&!s.shot&&!s.cooldown;
      const d=2.858;
      bow.position.copy(origin).add(v(.099,-.364*d*h,d*-1));
      bow.rotation.set(.197+s.y*.369,-s.x*.824,.071*s.x,"YXZ");
      bow.scale.setScalar(.638*h);
      bow.updateWorldMatrix(true,false);
      const launch=bow.localToWorld(v(0,.265,.278+s.power*.593));
      const line=origin.clone().add(v(s.x*9,s.y*9,-9));
      aim.position.copy(line);aim.scale.setScalar(h*.682);
      sight.material=s.power>.58?teal:gold;
      if(s.shot){
        const shot=s.shot,r=clamp(shot.age/shot.duration);
        const end=origin.clone().add(v(shot.x*shot.distance,shot.y*shot.distance,-shot.distance));
        bolt.position.lerpVectors(launch,end,r);
        bolt.position.y+=3.379*r*(1-r);
        bolt.rotation.set(Math.atan(shot.y+.211-.422*r),-Math.atan(shot.x),0,"YXZ");
        bolt.scale.setScalar(.648+r*.43);
      }else{
        bolt.position.copy(launch);bolt.rotation.copy(bow.rotation);bolt.scale.setScalar(.652*h);
      }
      if(menu){
        const dist=Math.max(8.638,7.986/a);
        k.look(point(-.324*dist,4.914,p.z-dist),point(.289,3.412,p.z),0,46);
      }else k.look(origin,point(0,eye,14),0,Math.atan(.5*h)*114.592);
      if(s.splash)k.burst(s,point(s.splash.x,s.splash.y,s.splash.z),.847);
    };
    render.cursor=(x,y)=>{
      const h=Math.max(0.823,0.93/k.camera.aspect);
      return [.5+(x-.5)*0.93/(h*k.camera.aspect),.5+(y-.5)*2.013/h];
    };
    render.pick=(x,y)=>{
      const h=Math.max(.823,.93/k.camera.aspect);
      return {x:(x-.5)*k.camera.aspect*h,y:(.5-y)*h};
    };
    return render;
  }
  flat.cursor=(x,y)=>[(x-.5)*.93*18,(.5-y)*2.013*18];
  function flat(c,s){
    const p=s.head,scale=18/(p.z+4.638);
    c.fillStyle="#113c7d";c.beginPath();c.arc(p.x*scale,(eye-p.y)*scale,scale*1.477,0,Math.PI*2);c.fill();
    c.strokeStyle="#51ffdd";c.lineWidth=.185;c.stroke();
    c.strokeStyle=s.power>.58?"#64ff9a":"#ffd346";c.beginPath();c.arc(18*s.x,-18*s.y,.611,0,Math.PI*2);c.stroke();
    if(s.shot){c.fillStyle="#ffdb53";c.fillRect(s.shot.x*18,-s.shot.y*18,.136,.861);}
  }
  return {init,event,step,hud,build,flat,serpent,night:true,horizon:.583,limit:75,
    pickFlat:(x,y)=>({x:x/18,y:y/18}),mist:[0x45629b,35,157],shadows:21,sparks:0x70ffd8,
    summary:s=>"명중 6회 · 빗나감 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
