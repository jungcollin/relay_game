"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const init=()=>({x:-1.714,z:0,vx:0,vz:1.426,current:0,gate:1,tide:0,offset:0,
    spin:[{x:-1.275,z:3.811},{x:1.363,z:7.128}],next:0,escaped:0,angle:0,clean:0});
  function event(s,i,type){
    if(type!=="down"||s.next)return;
    const j=i.choice>=0?i.choice:i.hit??Math.min(2,Math.floor(i.x*3));
    if(j<0)return;
    s.gate=s.gate===j?1:j;s.feedback="switch";
  }
  function step(s,i,dt){
    if(s.next){
      s.next=Math.max(0,s.next-dt);
      if(!s.next){
        const j=s.done+s.miss;
        s.x=(j%2?1:-1)*1.814;s.vx=s.z=s.angle=0;
        s.offset=s.elapsed;s.gate=1;s.current=0;
      }
      return;
    }
    if(!s.z)s.offset=s.elapsed-dt;
    const age=s.elapsed-s.offset,tier=s.done+s.miss,sign=tier%2?-1:1;
    s.spin[0].x=-sign*(1.276+.338*Math.sin(1.461*age));
    s.spin[1].x=sign*(1.362+.452*Math.cos(1.217*age));
    s.current=approach(s.current,s.gate-1,5.128);
    s.tide=.213*Math.cos(1.34*age+tier)+.036*tier*Math.sin(1.979*age);
    let pull=0;
    for(const well of s.spin){
      const distance=Math.hypot(s.x-well.x,s.z-well.z);
      pull+=(well.x-s.x)*1.79*clamp(1-distance/2.148);
    }
    const centre=s.gate===1&&Math.abs(s.x)<1.156?s.x*.55:0;
    s.vx=approach(s.vx,s.current*2.978+s.tide+pull-centre,5.472);
    s.vz=1.814+.129*s.done+.11*Math.cos(age*2.814);
    s.angle=Math.atan2(s.vx,s.vz);
    s.x+=s.vx*dt;s.z+=s.vz*dt;
    const swept=s.spin.some(p=>Math.hypot(s.x-p.x,s.z-p.z)<.958);
    if(swept||Math.abs(s.x)>3.686||(s.z>=10.626&&Math.abs(s.x)>1.156)){
      s.miss++;s.escaped=0;
      if(s.miss>=3)return fail(s,"잉어 세 마리가 급류에 휩쓸렸어요");
      tell(s,swept?"소용돌이 · 물길 바꾸기":"금빛 문 쪽으로","miss",.716);
      s.next=.803;
    }else if(s.z>=10.626){
      s.done++;s.escaped=1;s.score+=Math.round(1594-533*Math.abs(s.x));
      if(Math.abs(s.x)<.45)s.clean++;
      tell(s,"연못 도착 · "+s.done+" / 5","ok",.717);
      if(s.done===5)return win(s);
      s.next=.803;
    }
  }
  function hud(s){
    const target=s.x<-1.156?2:s.x>1.156?0:1;
    const cue=s.next?"다음 잉어 준비":s.gate!==target?
      ["← 왼쪽을 누르세요","↑ 지금 직진을 누르세요","오른쪽을 누르세요 →"][target]:
      target!==1?"눈금이 초록에 오면 직진":s.z>8.16?"금빛 문으로 직진":"직진 중 · 물살을 보세요";
    return {label:"귀향",count:s.done+" / 5",cue,active:s.gate,hot:!s.next&&target!==s.gate,
      metric:"물길",reading:"유실 "+s.miss+" / 3",gauge:[.5+s.x/7.372,.343,.657]};
  }
  function build(k){
    const {T,main,group,m,box,point,ring,mat,cylinder,oval}=k;
    k.sun.intensity=1.108;k.skyLight.intensity=.686;
    const ripples=gardenCourt(k,10.724,4.637);
    const carp=pondCarp(k,main,0xff541e);carp.body.scale.setScalar(1.38);
    const red=new T.MeshBasicMaterial({color:0xff452e}),foam=new T.MeshBasicMaterial({color:0xc4fffa});
    const gold=new T.MeshBasicMaterial({color:0xffbd31}),dark=mat(0x062529);
    const eddies=[-1,1].map(d=>{
      const root=group();
      cylinder(root,dark,0,-.012,0,.922,.112,.578);
      ring(root,red,0,.118,0,.957,.056);
      for(let j=0;j<4;j++){
        const stream=ring(root,j%2?foam:red,0,.134,0,.183+j*.191,.036,4.61);
        stream.rotation.z=d*j*1.12;
      }
      for(let j=0;j<12;j++){
        const a=j*2.397;
        oval(root,foam,Math.sin(a)*.896,.122,Math.cos(a)*.869,.052);
      }
      return root;
    });
    const current=group();
    const gates=[-1,0,1].map(d=>{
      const post=group(main,d*2.543,0,1.613);
      const panel=group(post);
      box(panel,m.walnut,0,.091,0,1.814,.456,1.229,.078);
      const signal=box(panel,gold,0,.324,0,1.517,.061,1.011,.029);
      const chevron=group(panel,0,.434,.023);
      chevron.rotation.y=-d*1.271;
      for(const side of [-1,1]){
        box(chevron,dark,side*.174,0,0,.498,.098,.16).rotation.y=-side*.746;
        cylinder(post,m.wood,side*.943,.144,0,.122,1.272,.164);
        cylinder(post,m.brass,side*.943,.804,0,.155,.071);
      }
      box(chevron,dark,0,0,.168,.161,.097,.419);
      return {panel,signal};
    });
    const flow=Array.from({length:37},(_,j)=>{
      const ox=(j*6.639)%6.876-3.438;
      const node=oval(current,foam,ox,.113,0,.022,.019,.144);
      return {node,ox};
    });
    function draw(s,t){
      const menu=s.mode==="menu";
      const x=menu?-.683:s.x,z=menu?8.286:s.z;
      ripples(t);
      carp.body.position.copy(point(x,.036+.039*Math.sin(t*3.813),z));
      carp.body.rotation.y=menu?-2.704-.147*Math.sin(t*1.261):-s.angle;
      carp.swim(t*1.286);
      if(!menu&&s.next)carp.body.position.y+=s.escaped?.315*Math.sin(s.next*3.912):-.851*(1-s.next);
      gates.forEach(({panel,signal},j)=>{
        panel.position.y=j===s.gate?-.124:.154;
        signal.material=j===s.gate?gold:foam;
      });
      for(let j=0;j<eddies.length;j++){
        const whirl=eddies[j],p=s.spin[j];
        whirl.visible=!menu;whirl.position.copy(point(p.x,.007,p.z));whirl.rotation.y=(j?1:-1)*t*3.328;
      }
      flow.forEach(({node,ox},j)=>{
        const u=(t*.272+j*.618)%1;
        node.position.set(((ox+3.45+u*s.current*3.29+6.911)%6.911)-3.455,.058,-u*10.726);
        node.rotation.y=-s.current*.914;node.visible=!menu;
      });
      if(menu){
        const d=Math.max(4.331,3.514/k.camera.aspect);
        k.look(point(-d*.438,d*.431,z-d*.649),point(-.683,.289,z+.116),0,38);
      }else{
        const tall=k.portrait,d=tall?Math.max(24.221,11.786/k.camera.aspect):17.326;
        const z=tall?3.122:3.357;
        k.look(point(0,d*(tall?.94:.698),z-d*(tall?.343:.716)),point(0,0,z),0,45);
      }
      k.burst(s,carp.body.position,.481);
    }
    draw.pick=(x,y)=>{
      const p=point(0,.431,-1.613).project(k.camera);
      const width=point(1.271,.431,-1.613).project(k.camera).x;
      return Math.abs(y*2-1+p.y)<.154?Math.abs(x*2-1)<width?1:x<.5?0:2:null;
    };
    return draw;
  }
  function flat(c,s){
    c.fillStyle="#075164";c.fillRect(-5,-7,10,14);
    for(const w of s.spin){
      c.strokeStyle="#fc4d24";c.lineWidth=.23;c.beginPath();c.arc(w.x,5-w.z,1,0,7);c.stroke();
    }
    c.fillStyle="#ffb21d";c.fillRect(-1.234,-5.56,2.468,.435);
    c.translate(s.x,5-s.z);c.rotate(s.angle);c.fillStyle="#f5f7ea";c.fillRect(-.331,-.761,.662,1.427);
    c.fillStyle="#ff521b";c.fillRect(-.244,-.618,.489,.36);
  }
  return {init,prepare:"오른쪽 버튼을 눌러 출발하세요 →",step,event,hud,build,flat,limit:43,choices:["← 왼쪽","↑ 직진","오른쪽 →"],shadows:11,
    mist:[0x8bd7c5,31,68],summary:s=>"귀향 "+s.done+"마리 · 중앙 통과 "+s.clean+"마리"};
})();
if(typeof module!=="undefined")module.exports=game;
