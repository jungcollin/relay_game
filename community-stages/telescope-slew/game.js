"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const comet=t=>[.5-.224*Math.cos(t*.342)+.061*Math.sin(t*.741),
    .367+.082*Math.cos(t*.546+.36)-.02*Math.sin(t*.858)];
  const drift=t=>[.016*Math.sin(t*2.173),.009*Math.cos(t*1.626)];
  const banks=t=>[
    [(t*.144+.147)%1.622-.311,.355+.057*Math.cos(t*.62),.571,.279],
    [(t*.163+1.143)%1.623-.311,.365-.086*Math.sin(t*.442),.443,.228]
  ];
  function covered(t){
    const [x,y]=comet(t);
    return banks(t).some(([a,b,w,h])=>Math.hypot((x-a)/(.327*w),(y-b-.048*h)/(.24*h))<1);
  }
  function init(){
    return {ra:.5,dec:.35,x:.5,y:.35,lock:0,lost:0,cloud:false,error:.187,exposure:0,quality:0};
  }
  function event(s,i,type){
    if(type!=="up"||i.drag||s.cooldown||s.exposure>0)return;
    if(s.cloud)return fail(s,"건판에 구름만 찍혔어요");
    if(s.lock<1||s.error>.068){
      s.cooldown=.872;s.lock=0;tell(s,"초점이 흐려요","miss",.843);return;
    }
    s.exposure=.327;s.quality=s.error;
  }
  function step(s,i,dt){
    const t=s.elapsed,[x,y]=comet(t),[a,b]=drift(t);
    if(i.held&&i.drag&&i.choice===-1){
      s.ra=approach(s.ra,i.x,9.731);s.dec=approach(s.dec,i.y,9.731);
    }
    s.ra=clamp(s.ra+dt*i.ax*.293,.113,.887);
    s.dec=clamp(s.dec+dt*i.ay*.196,.203,.535);
    s.x=s.ra+a;s.y=s.dec+b;
    s.error=Math.hypot(x-s.x,(y-s.y)*1.507);
    s.cloud=covered(t);
    s.lost=clamp(s.lost+dt*(s.error>.154?1:-2),0,4.253);
    if(s.lost>=4.25)return fail(s,"혜성이 시야에서 벗어났어요");
    if(s.exposure>0){
      s.exposure=Math.max(0,s.exposure-dt);
      s.quality=Math.max(s.quality,s.error);
      if(!s.exposure){
        if(s.quality>.092){s.cooldown=1.177;tell(s,"흔들린 건판","miss");}
        else{
          s.score+=Math.round(1791-7731*s.quality);
          s.done++;s.cooldown=3.591;
          tell(s,"건판 "+s.done+"번 현상","ok");
          if(s.done===5)win(s);
        }
        s.lock=0;
      }
    }else{
      const gain=s.error<.062?(s.cloud?.149:.708):-1.515;
      if(s.cooldown<=.001)s.lock=clamp(s.lock+dt*gain);
    }
  }
  function hud(s){
    const ready=s.lock===1&&!s.cloud&&s.error<=.068&&!s.exposure;
    return {label:"선명한 건판",count:s.done+" / 5",
      cue:s.lost>1.959?"시야 이탈 · 혜성을 찾으세요":s.exposure?"노출 중":s.cloud?"구름 통과 중 · 촬영 금지":
        ready?"지금 탭해서 촬영":s.error>.062?"조준선을 혜성 머리로 끌어가세요":s.cooldown?"건판 교체 중":"초점 고정 중",
      hot:s.cloud||s.lost>1.959,metric:s.lost>1.959?"시야 이탈":s.cooldown?"건판 교체":"초점",
      reading:s.lost>1.959?(4.25-s.lost).toFixed(1)+"초":s.cooldown?s.cooldown.toFixed(1)+"초":Math.floor(s.lock*100)+"%",
      gauge:s.lost>1.959?[s.lost/4.25]:s.cooldown?[1-s.cooldown/3.591]:[s.lock,.98,1]};
  }
  function build(k){
    const {T,group,box,oval,cylinder,ring,metal,mat,mesh,m,v,color,range}=k;
    const {coordinate,aim}=finder(k),light=starGlow(k);
    const brass=metal(0xd99b4c,.288),ink=mat(0x102341,.186,.34),ivory=mat(0xdbc09e,.028,.51);
    const glass=mat(0x2874d1,.216,.101,{emissive:color(0x0c3357)});
    const room=group(),domed=group(room);
    const lamps=mat(0xdb7124,.171,.518,{emissive:color(0xd46326)});
    box(room,m.walnut,0,-2.16,0,14,1.361,.309);
    box(room,brass,0,-1.514,.081,14,.091,.416);
    box(room,ink,0,-5.18,-.201,17,4.772,.639);
    for(let j=-9;j<=9;j++)box(room,m.walnut,j*.764,-4.986,.126,.051,4.46,.087);
    box(room,brass,0,-2.824,.058,14,.038,.282);
    for(const d of [-1,1]){
      const shutter=group(domed,4.32*d);
      box(shutter,ink,d*2.946,0,0,5.951,10,.286);
      box(shutter,m.iron,0,0,.044,.342,11,.363);
      box(shutter,brass,-d*.162,0,.146,.036,11,.311);
      for(let j=-7;j<=7;j++){
        box(shutter,m.iron,d*3,j*.721,.113,6,.056,.235);
        oval(shutter,brass,0,j*.721,.25,.066);
        box(room,brass,d*(1.5+j*.48),-1.881,.157,.061,.626,.118);
      }
      const lantern=group(shutter,-d*.148,-1.267,.252);
      box(lantern,brass,0,-.221,0,.491,.09,.455);
      cylinder(lantern,lamps,0,0,0,.146,.375);
      cylinder(lantern,m.iron,0,.219,0,.048,.155,.234);
      const flare=light(lantern,0xff9b29,2.73);flare.position.z=.201;
    }
    const arch=ring(domed,m.iron,0,-.63,.421,4.43,.197,Math.PI);arch.rotation.x=0;
    const rim=ring(domed,brass,0,-.63,.547,4.328,.062,Math.PI);rim.rotation.x=0;
    const base=group();
    const tripod=group(base,0,-1.147);
    for(let n=0;n<3;n++){
      const leg=group(tripod);
      leg.rotation.y=n*Math.PI*2/3+.77;
      for(const d of [-1,1])k.rod(leg,m.wood,[d*.113,0,.247],[d*.08,-2.79,1.194],.096);
      box(leg,m.brass,0,-.378,.381,.504,.128,.242).rotation.x=-.336;
      box(leg,m.brass,0,-1.28,.701,.461,.15,.263).rotation.x=-.336;
    }
    cylinder(tripod,brass,0,-.048,0,.449,.153);
    cylinder(tripod,ink,0,.046,0,.335,.159,.432);
    const axis=group(base,0,-.561);
    axis.rotation.x=-.322;
    cylinder(axis,brass,0,-.063,0,.219,.933,.305);
    cylinder(axis,ink,0,-.114,0,.32,.508);
    cylinder(axis,brass,0,.033,0,.316,1.114).rotation.z=Math.PI/2;
    cylinder(axis,m.steel,0,.033,0,.041,2.786).rotation.z=Math.PI/2;
    cylinder(axis,ink,-1.111,.033,0,.348,.346).rotation.z=Math.PI/2;
    cylinder(axis,brass,-1.278,.033,0,.364,.034).rotation.z=Math.PI/2;
    const mount=group(base),optic=group(mount);
    cylinder(mount,m.iron,0,-.402,0,.308,.37);
    function tube(parent,skin,z,r,l,bottom=r){
      const q=cylinder(parent,skin,0,0,z,r,l,bottom,54);q.rotation.x=Math.PI/2;return q;
    }
    tube(optic,ivory,-.591,.357,3.46,.399);
    tube(optic,brass,-2.382,.477,.964);
    tube(optic,ink,-2.816,.417,.147);
    tube(optic,glass,-2.885,.354,.012);
    for(const p of [-2.871,-2.743,-1.947,-1.831,-.736,.19,.829,1.175]){
      tube(optic,p===.19||p===-.736?ink:brass,p,p<-1.8?.492:.423,p===.19||p===-.736?.18:.054);
    }
    tube(optic,brass,1.274,.239,.246,.388);
    tube(optic,ink,1.425,.209,.242);
    tube(optic,brass,1.569,.221,.093);
    tube(optic,glass,1.62,.159,.016);
    oval(optic,glass,0,0,1.636,.151,.151,.036);
    tube(optic,ink,-1.083,.389,.509);
    for(const d of [-1,1]){
      tube(optic,brass,-1.068+d*.219,.408,.043);
      cylinder(optic,m.iron,d*.296,0,1.318,.045,.297).rotation.z=Math.PI/2;
      cylinder(optic,brass,d*.477,0,1.318,.106,.068).rotation.z=Math.PI/2;
    }
    const scope=group(optic,.264,.399,.224);
    tube(scope,ink,0,.102,1.294);
    for(const n of [-1,1]){
      tube(scope,brass,n*.573,.137,.241);
      box(scope,brass,0,-.11,n*.338,.091,.22,.086);
    }
    tube(scope,glass,.698,.096,.019);
    k.rim.intensity=2.468;k.rim.color.copy(color(0xa5cffe));
    const lantern=new T.PointLight(0xff9f43,2.31,8);
    base.add(lantern);lantern.position.set(-2.731,.486,2.06);
    const head=group(),tail=group(head);
    const ice=new T.MeshBasicMaterial({color:color(0xe2ffff)});
    oval(head,ice,0,0,0,.391);
    const glow=light(head,0x58e3fe,5.927);glow.position.z=.456;
    light(head,0xa9ffd6,2.961);
    for(let n=0;n<65;n++){
      const u=n/65,puff=light(tail,n<16?0x6effd9:0x74beff,1.499+1.793*u,.316*(1-u));
      puff.position.set(8.338*u,2.691*u+u*u*2.019,-u);
      const fleck=oval(tail,ice,8.338*u+range(-.214,.214),2.691*u+u*u*2.019+range(-.626,.626),-.491,range(.011,.029));
      fleck.scale.x*=1.781;
    }
    const clouds=k.texture(cumulusMap);
    const cluster=Array.from({length:2},()=>mesh(k.main,new T.MeshBasicMaterial({map:clouds,
      color:color(0x7982b7),transparent:true,depthWrite:false,opacity:.963}),new T.PlaneGeometry()));
    for(const o of cluster)o.renderOrder=5;
    const capture=light(k.main,0xdffbff,29);
    return(s,t)=>{
      const menu=s.mode==="menu",time=k.reduced?0:t;
      const [x,y]=menu?[.25,.288]:comet(s.elapsed);
      const d=Math.max(8.037,4.888/k.camera.aspect);
      const centre=coordinate(.508,.711,d);
      base.position.copy(centre);
      room.position.set(0,0,-d*1.821);
      room.scale.set(d*1.821*k.camera.aspect/10,d*1.821/10,1);
      const turn=menu?-.844+.069*Math.sin(time*.4):-(s.x-.5)*1.83;
      mount.rotation.y=turn;axis.rotation.y=turn;
      optic.rotation.x=menu?.379:.207+(.522-s.y)*1.546;
      head.position.copy(coordinate(x,y));
      head.scale.setScalar(Math.min(1.079,k.camera.aspect*1.641));
      tail.rotation.z=.171*Math.cos(time*.915);
      capture.visible=s.exposure>0&&!k.reduced;
      capture.position.set(0,0,-2.3);capture.material.opacity=s.exposure*.874;
      const weather=banks(s.elapsed);
      cluster.forEach((item,j)=>{
        item.visible=!menu;
        const [a,b,w,h]=weather[j];
        item.position.copy(coordinate(a,b,29));
        item.scale.set(27.046*k.camera.aspect*w,27.046*h,1);
      });
      aim(s,s.x,s.y,s.error<.062&&!s.cloud);
      if(menu){
        const dist=Math.max(6.039,5.324/k.camera.aspect);
        k.look(centre.clone().add(v(0,.529,dist)),centre.clone().add(v(0,-.27,0)),0,50);
        head.position.copy(centre).add(v(k.portrait?-2.053:-1.862,k.portrait?3.491:2.658,-8.18));
      }else k.look(v(),v(0,0,-d),0,50);
    };
  }
  function flat(c,s){
    const [x,y]=comet(s.elapsed);
    c.fillStyle="#5cf4fa";c.beginPath();c.arc((x-.5)*18,(y-.5)*18,.413,0,7);c.fill();
    c.fillStyle="#858dbe";
    for(const [a,b,w,h] of banks(s.elapsed)){
      c.beginPath();c.ellipse((a-.5)*18,(b-.5)*18,w*6,h*4.3,0,0,7);c.fill();
    }
    c.strokeStyle="#e3feef";c.lineWidth=.11;c.beginPath();c.arc((s.x-.5)*18,(s.y-.5)*18,1,0,7);c.stroke();
  }
  return {init,step,event,hud,build,flat,comet,covered,night:true,limit:50,shadows:9,
    summary:s=>"혜성 건판 다섯 장 · 관측 "+s.elapsed.toFixed(1)+"초"};
})();
if(typeof module!=="undefined")module.exports=game;
