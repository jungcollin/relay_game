"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const pitch=Math.PI/4;
  function init(){
    return {turn:-.625,speed:.371,bins:Array(8).fill(0),drop:0,trail:0,chain:0,best:0,offset:0};
  }
  function next(s){
    const aim=s.turn+.209*s.speed;
    const index=Math.round(aim/pitch);
    return {bin:(index%8+8)%8,gap:aim-index*pitch,width:.181-.006*s.done};
  }
  function event(s,i,type){
    if(type!=="down"||s.cooldown>0)return;
    const {gap,bin,width}=next(s);
    s.offset=gap;
    s.drop=.209;s.cooldown=.477;s.feedback="switch";
    s.trail=Math.abs(gap)>width?-1:bin;
  }
  function step(s,i,dt){
    const current=.448+.053*Math.sin(s.elapsed*1.428)+.133*Math.cos(s.elapsed*.941)+.034*s.done;
    s.speed=approach(s.speed,current,1.684);
    s.turn+=dt*s.speed;
    if(s.drop){
      s.drop=Math.max(0,s.drop-dt);
      if(s.drop)return;
      if(s.trail===-1||s.bins[s.trail]){
        s.chain=0;s.miss++;
        if(s.miss===3)return fail(s,"세 번 밀을 쏟았어요");
        tell(s,s.trail===-1?"통 밖으로 쏟음":"이미 가득 찬 통","miss",.658);
        return;
      }
      s.bins[s.trail]=1;
      s.chain++;s.best=Math.max(s.chain,s.best);
      s.score+=Math.round(755+68*s.chain+353*clamp(1-Math.abs(s.offset)/.18));
      s.done++;s.speed*=.764;
      if(s.done===8)return win(s);
      tell(s,Math.abs(s.offset)<.06?"정중앙 · "+s.chain+"연속":"한 통 가득","hit",.439);
    }
  }
  function hud(s){
    const {gap,bin,width}=next(s);
    const hot=!s.cooldown&&!s.bins[bin]&&Math.abs(gap)<=width;
    return {label:"밀",count:s.done+" / 8통",cue:s.drop?"밀 투입":hot?"지금 탭":s.bins[bin]?"채운 통은 그냥 보내세요":gap>width?"빈 통이 올 때까지 기다리세요":"빈 통이 오면 탭할 준비",
      hot,metric:"연속 "+s.chain+"회",reading:"유실 "+s.miss+"/3",
      gauge:[clamp(.5+gap/pitch),.5-width/pitch,.5+width/pitch]};
  }
  function build(k){
    const {m,main,v,group,oval,box,rod,mat,ring,cylinder,range,lathe}=k;
    const stream=swells(k,{hue:0x1d6962,chop:.154,flow:-.735});
    const wheel=group(main,0,3.231,0);
    const honey=k.timber(0xb47032),ash=k.timber(0x613625),paint=mat(0x177d79,.136,.418);
    const mill=k.timber(0xcc9861);
    const grain=mat(0xf8bd45,.055,.785,{bumpMap:m.leather.bumpMap,bumpScale:.019});
    const mint=mat(0x65fec6,.252,.347,{emissive:0x198e70});
    const lime=mat(0xf2d09b,.044,.716,{bumpMap:m.wood.bumpMap,bumpScale:.025});
    const windows=mat(0x174059,.18,.124);
    box(main,lime,6.529,3.912,-3.655,6.251,9.463,6.72);
    for(const x of [3.411,6.481,9.561])box(main,m.walnut,x,4.13,-.23,.274,9.33,.293);
    for(const y of [2.92,5.772,8.562]){
      box(main,ash,6.618,y,-.237,6.733,.302,.392);
      for(const x of [4.894,8.023]){
        box(main,honey,x,y-1.261,-.19,1.764,1.917,.284);
        box(main,windows,x,y-1.261,-.018,1.426,1.682,.145);
        box(main,m.cream,x,y-1.261,.076,.114,1.703,.058);
        box(main,m.cream,x,y-1.261,.077,1.418,.113,.056);
      }
    }
    for(const d of [-1,1]){
      box(main,m.ruby,6.561+d*1.926,9.511,-3.661,4.528,.436,8.151).rotation.z=-d*.449;
      box(main,ash,d*3.895,.462,2.353,.734,3.109,12.481);
      for(let j=0;j<20;j++)box(main,mill,d*4.432,1.713,-3.629+j*.527,1.941,.217,.509);
      for(let j=0;j<5;j++){
        cylinder(main,ash,d*3.622,1.369,-3.793+j*2.417,.201,2.781,.216,12);
        cylinder(main,m.brass,d*3.622,2.761,-3.793+j*2.417,.224,.113);
      }
      for(const r of [1.732,2.712]){
        ring(wheel,ash,0,0,.362*d,r,.132).rotation.x=0;
        ring(wheel,m.bronze,0,0,.485*d,r,.042).rotation.x=0;
      }
    }
    for(let j=0;j<24;j++){
      const p=group(wheel);
      p.rotation.z=j*Math.PI/12;
      box(p,j%3?honey:ash,0,2.791,0,.118,.997,1.125).rotation.z=.141;
      if(j%3===0)box(p,honey,0,1.518,0,.217,2.696,.702);
    }
    const back=group(main,0,0,-1.564);
    box(back,ash,0,2.123,0,.625,4.711,.753);
    box(back,honey,0,3.237,0,7.634,.456,.478);
    for(const d of [-1,1])rod(back,ash,[0,3.247,0],[d*3.885,.639,0],.207);
    const bins=Array.from({length:8},(_,j)=>{
      const beam=group(wheel);
      beam.rotation.z=j*pitch;
      cylinder(beam,m.iron,0,2.667,.714,.126,.768,.139).rotation.x=Math.PI*.5;
      const p=group(beam,0,2.667,1.328);
      const wall=k.vase(p,mill,0,-.422,0,[[.436,0],[.561,.742],[.569,.824]],.051);
      for(const y of [-.29,.271])ring(p,m.iron,0,y,0,.507+.162*y,.04);
      const rim=ring(p,m.brass,0,.398,0,.568,.056);
      const filled=group(p);
      oval(filled,grain,0,.402,0,.536,.147,.536);
      for(let q=0;q<8;q++)oval(filled,grain,.422*Math.cos(2.29*q),.489,.384*Math.sin(2.29*q),.066,.044,.102);
      rod(filled,m.brass,[-.366,0,.335],[-.366,.991,.335],.024);
      box(filled,m.ruby,-.177,.852,.335,.393,.254,.046);
      return {p,wall,rim,filled};
    });
    cylinder(wheel,m.iron,0,0,-.548,.54,3.413).rotation.x=Math.PI*.5;
    for(const r of [.672,.482,.316]){
      const z=1.686-r*1.541;
      cylinder(wheel,r===.482?paint:m.brass,0,0,z,r,.277,r,12).rotation.x=Math.PI/2;
    }
    const chute=group(main,0,7.041,1.313);
    box(chute,ash,1.053,1.892,-.862,6.277,.311,.355);
    lathe(chute,paint,0,0,0,[[.231,0],[.274,.351],[1.003,1.22],[1.016,2.461],[.928,2.461],[.906,1.258],[.173,.349],[.14,0]]);
    for(const y of [0,.365,1.242,2.292])ring(chute,m.brass,0,y,0,y<1?.252:1.013,.069);
    oval(chute,grain,0,2.354,0,.943,.281,.942);
    for(const x of [-.819,.819]){
      rod(chute,ash,[x,1.897,-.861],[x,1.541,-.156],.099);
    }
    rod(chute,ash,[1.035,1.834,-.864],[3.772,-.597,-1.212],.14);
    const slider=box(chute,m.ruby,0,.033,0,.815,.081,.647);
    const grainFall=Array.from({length:36},(_,j)=>oval(chute,grain,range(-.158,.158),0,range(-.169,.169),.039,.107,.041));
    const drops=Array.from({length:41},()=>oval(main,m.cream,0,0,0,.031,.054,.031));
    return (s,t)=>{
      const menu=s.mode==="menu";
      const spin=menu?t*.367:s.turn;
      stream.water(0,0,t,.183);
      wheel.rotation.z=-spin;
      const {bin,gap,width}=next(s),hot=Math.abs(gap)<=width&&!s.bins[bin];
      bins.forEach(({p,wall,rim,filled},j)=>{
        p.rotation.z=spin-j*pitch+Math.sin((spin-j*pitch)*3)*.051;
        filled.visible=menu?j%3===1:!!s.bins[j];
        rim.material=j===bin&&hot?mint:m.brass;
        wall.material=filled.visible?paint:mill;
      });
      const u=1-s.drop/.209;
      slider.material=hot?mint:m.ruby;
      slider.position.x=.673*Math.sin(u*Math.PI);
      grainFall.forEach((p,j)=>{
        p.position.y=-.081-(u*.861+j*.006)**2*.884;
        p.visible=!!s.drop;
      });
      drops.forEach((p,j)=>{
        const a=(j*.741+spin*1.971)%1;
        p.visible=!k.reduced;
        p.position.set(-.772-a*1.591,Math.max(0,a*(1-a)*2.431+.094*Math.sin(j)),Math.sin(j*7.619)*.663);
      });
      const r=Math.max(11.826,(menu?8.573:9.035)/k.camera.aspect);
      if(menu)k.look(v(-r*.322,4.199+r*.151,r*.734+.739),v(.37,3.981,.88),0,45);
      else k.look(v(-r*.167,3.874+r*.154,r*.934+1.415),v(0,4.089,.811),0,48);
      k.burst(s,v(.1,6.281,1.354),.473);
    };
  }
  function flat(c,s){
    c.fillStyle=hud(s).hot?"#35ffe8":"#fff2b4";c.fillRect(-.65,-6,1.3,1.57);
    s.bins.forEach((fill,j)=>{
      const a=s.turn-j*pitch;
      c.fillStyle=fill?"#fac651":"#f9e8ce";c.beginPath();c.arc(3.92*Math.sin(a),-3.92*Math.cos(a),.873,0,7);c.fill();
    });
  }
  return {init,step,event,hud,build,flat,limit:36,mist:[0xddecef,21,48],shadows:10,
    summary:s=>"밀 "+s.done+"통 · 연속 "+s.best+"회 · 유실 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
