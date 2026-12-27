"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const trip=1.349;
  const cycles=[3.564,3.216,2.99,2.738,2.657];
  const beat=s=>s.clock/cycles[Math.min(4,s.done)]%1;
  const width=s=>.472-.049*s.done;
  const launch=s=>Math.abs((beat(s)-.5)*cycles[Math.min(4,s.done)])<width(s);
  const side=s=>s.done%2?-1:1;
  const crossing=(s,j)=>trip*(.5+(j-1)*.259*side(s));
  function lift(s,j){
    const cycle=cycles[Math.min(4,s.done)];
    const dt=Math.abs(((s.clock-crossing(s,j)+cycle)%cycle)-.5*cycle);
    return clamp(.5+(width(s)-dt)*1.731);
  }
  function init(){return {clock:0,flight:0,air:false,through:0,perfect:0,edge:0,snag:-1};}
  function event(s,i,type){
    if(type!=="down"||s.air||s.cooldown)return;
    s.air=true;s.through=0;s.flight=0;s.snag=-1;s.feedback="slide";
    s.edge=Math.abs((beat(s)-.5)*cycles[s.done]);
  }
  function step(s,i,dt){
    if(s.cooldown)return;
    const was=launch(s);
    s.clock+=dt;
    if(!s.air){
      if(!was&&launch(s))s.feedback="switch";
      return;
    }
    s.flight+=dt;
    const j=side(s)===1?s.through:2-s.through;
    if(s.through<3&&s.flight>=crossing(s,j)){
      if(lift(s,j)<.499){
        s.miss++;s.air=false;s.snag=j;s.cooldown=.649;
        tell(s,(j+1)+"번 날실 걸림 "+s.miss+"/3","miss",.847);
        if(s.miss===3)fail(s,"북이 날실에 걸렸어요");
        return;
      }
      s.through++;s.feedback=444+j*74;
    }
    if(s.flight>=trip){
      s.air=false;s.done++;s.clock=s.flight=0;s.cooldown=.477;
      const exact=s.edge<.142;
      if(exact)s.perfect++;
      s.score+=exact?882:521;
      tell(s,exact?"정확한 직조 +882":"한 줄 완성 +521","ok",.735);
      if(s.done===5){s.score+=Math.round(36-s.elapsed)*51;win(s);}
    }
  }
  function hud(s){
    const w=width(s)/cycles[Math.min(4,s.done)];
    return {label:"비단",count:s.done+" / 5",metric:"걸림 "+s.miss+"/3",
      reading:side(s)>0?"왼쪽 → 오른쪽":"오른쪽 → 왼쪽",
      cue:s.air?"날실 통과 "+s.through+" / 3":s.cooldown?"북 정리":launch(s)?"지금 탭해 발사":"첫 불을 기다리세요",
      gauge:[beat(s),.5-w,.5+w]};
  }
  function build(k){
    const {T,main,v,group,m,box,mat,oval,metal,cylinder}=k;
    const silk=fabric(k),gold=metal(0xe9ab44),teal=mat(0x124751,.119,.382);
    const palette=[0xd9272c,0xf4c547,0x139473,0x3368a8,0x8c2348].map(c=>silk(c));
    const green=new T.MeshBasicMaterial({color:0x6cff9d});
    const red=new T.MeshBasicMaterial({color:0xff4e36});
    const bar=(material,x,y,z,r,w)=>{
      const item=cylinder(main,material,x,y,z,r,w);item.rotation.z=Math.PI/2;return item;
    };
    for(const d of [-1,1]){
      const x=d*5.081;
      box(main,m.walnut,x,.33,-.734,.557,7.886,.641,.088);
      box(main,m.wood,x,-3.361,0,.968,.413,5.642,.113);
      box(main,m.walnut,x,-2.112,1.952,.462,2.729,.538,.059);
      box(main,gold,x,3.756,-.734,.625,.291,.685,.05);
      box(main,m.wood,x,-.733,0,.578,.475,5.047,.046);
      bar(m.brass,x,-.775,1.936,.317,1.183);
    }
    box(main,m.wood,0,3.738,-.734,10.515,.487,.594,.047);
    bar(m.walnut,0,-.757,1.934,.41,10.114);
    bar(teal,0,1.394,-2.427,.433,10.817);
    box(main,m.walnut,0,-.432,.123,11.552,.22,.746,.075);
    k.contact(main,0,-3.581,0,18.774,8.394,.786);
    const tapes=palette.map((material,j)=>{
      const strip=group(main,0,-.662-j*.466,2.346);
      box(strip,material,0,0,0,7.382,.503,.081);
      box(strip,gold,0,.21,.052,7.379,.021,.032);
      for(let n=-7;n<=7;n++){
        box(strip,(n+j)%2===0?m.cream:gold,n*.472,0,.071,.21,.21,.024).rotation.z=.785;
      }
      return strip;
    });
    const reed=[-1,0,1].map((d,j)=>{
      const root=group(main,d*2.528,0,-.949);
      box(root,teal,0,0,0,2.401,.227,.274,.038);
      const lines=[];
      for(let n=0;n<15;n++){
        const x=(n-7)*.162;
        const color=n%4===0?m.cream:n%3?gold:palette[(j+2)%5];
        const yarn=cylinder(main,color,0,0,0,.021,1,.021,6);
        const tail=cylinder(main,color,0,0,0,.021,1,.021,6);
        cylinder(root,m.brass,x,-.532,0,.018,1.096,.018,6);
        lines.push({x:d*2.528+x,yarn,tail});
      }
      for(let d of [-1,1])cylinder(root,m.iron,d*1.018,1.21,0,.033,2.531);
      const lamp=oval(main,green,d*2.528,3.741,-.395,.203,.203,.087);
      return {root,lines,lamp};
    });
    const ship=group(main);
    const boat=bar(m.wood,0,0,0,.251,1.064);ship.add(boat);
    for(const d of [-1,1]){
      const nose=cylinder(ship,gold,d*.741,0,0,.018,.451,.248,16);
      nose.rotation.z=-d*Math.PI/2;
    }
    const bobbin=spool(k,ship,0,.048,.131,.236,.694,palette[0]);
    bobbin.base.rotation.z=1.571;
    const weft=bar(gold,0,.06,.269,.043,1);
    const lamps=[-1,1].map(d=>oval(main,teal,d*5.076,1.186,-.378,.343,.343,.102));
    function connect(yarn,x,y0,z0,y1,z1){
      yarn.position.set(x,(y0+y1)*.5,(z0+z1)*.5);
      yarn.scale.y=Math.hypot(y1-y0,z1-z0);
      yarn.rotation.x=Math.atan2(z1-z0,y1-y0);
    }
    return s=>{
      const idle=s.mode==="menu",dir=side(s);
      const h=idle?3.248:k.portrait?2.725:3.644;
      k.look(v(idle?-4.145:.144,h,Math.max(12.167,13.028/k.camera.aspect)),v(0,k.portrait?1.283:.081,0));
      const position=idle?.437:s.air||s.cooldown&&s.snag>=0?s.flight/trip:0;
      ship.position.set(9.764*dir*(position-.5),0,.096);
      bobbin.yarn.material=weft.material=palette[Math.min(4,s.done)];
      weft.scale.y=Math.max(.001,9.764*position);
      weft.position.x=-dir*4.882*(1-position);
      reed.forEach(({root,lines,lamp},j)=>{
        const open=idle?.971:lift(s,j);
        const bad=s.snag===j&&s.cooldown>0;
        root.position.y=1.143+1.276*open;
        lamp.material=bad?red:open>.5?green:m.brass;
        lines.forEach(({x,yarn,tail},i)=>{
          const y=i%2?.083+1.254*open:-.058-.648*open;
          connect(yarn,x,y,-.941,-.433,1.692);
          connect(tail,x,y,-.941,1.423,-2.411);
        });
      });
      lamps.forEach((light,j)=>light.material=(j===0)===(dir>0)&&launch(s)&&!s.air&&!s.cooldown?green:teal);
      tapes.forEach((strip,j)=>{
        strip.visible=j<(idle?5:s.done);
        strip.position.y=-.683-.467*((idle?5:s.done)-j-1);
      });
      k.burst(s,ship.position,.449);
    };
  }
  function flat(c,s){
    for(let j=0;j<3;j++)for(const d of [-1,1]){
      c.fillStyle=lift(s,j)>.5?"#6affae":"#e19637";
      c.fillRect((j-1)*2.528-.725,d*lift(s,j)*1.496,1.45,d*2);
    }
    c.fillStyle="#ffdc81";c.fillRect((s.flight/trip-.5)*9.764*side(s)-.58,-.212,1.16,.424);
  }
  return {init,step,hud,event,beat,launch,lift,build,flat,limit:36,shadows:11,
    summary:s=>"정확한 직조 "+s.perfect+"줄 · 걸림 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
