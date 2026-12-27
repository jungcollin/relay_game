"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  function init(){return {pressure:.076,stress:0,rotor:0,angle:0,dry:0,away:0,oil:0,vent:0,bursts:0};}
  const good=s=>inside(s.pressure,[.74,.90]);
  const surge=t=>[9.21,16.69,24.33,29.85,37.12].some(at=>t>at&&t<at+1.573);
  function event(s,i,type){
    if(type!=="up"||i.hold>.188)return;
    if(s.rotor>.221&&s.pressure>.491){
      s.oil+=.547;tell(s,"역류 위험 · 잠시 대기","miss",.723);
      if(s.oil>=1)return fail(s,"펌프 오일이 역류했어요");
    }else s.feedback="slide";
    s.vent=.316;s.bursts++;s.pressure=clamp(s.pressure-.074);
    s.stress=clamp(s.stress-.154);
  }
  function step(s,i,dt){
    s.vent=Math.max(0,s.vent-dt);
    const pump=i.held&&i.hold>.154;
    s.rotor=approach(s.rotor,pump?1:0,pump?6.283:2.677);
    s.angle+=s.rotor*dt*13.41;
    const leak=.023+.008*Math.sin(s.elapsed*.885)+(surge(s.elapsed)?.059:0);
    s.pressure=clamp(s.pressure+dt*(s.rotor*(.208-s.pressure*.049)-leak));
    s.stress=clamp(s.stress+dt*(s.pressure>.919?.841:
      s.rotor>.884?.103:-.188));
    s.oil=clamp(s.oil-dt*.142);
    if(s.stress===1)return fail(s,"유리종에 금이 갔어요");
    if(good(s)){
      s.away=0;
      s.dry=Math.min(30,s.dry+dt);
    }else{
      s.away+=dt;
      if(s.away>.414)s.dry=Math.max(0,s.dry-1.379*dt);
    }
    s.score=Math.floor(s.dry*133);
    if(s.dry>=30){s.done=1;s.score+=Math.round(48-s.elapsed)*41;win(s);}
  }
  function hud(s){
    const hot=s.stress>.718;
    return {label:"건조",count:s.dry.toFixed(1)+" / 30",metric:"진공도",reading:Math.round(s.pressure*100)+"%",
      gauge:[s.pressure,.74,.90],hot:hot||s.pressure>.904,
      cue:hot?"유리 균열 위험 · 탭해 해제":s.pressure>.90?"손을 떼고 짧게 탭":s.pressure>.816?"손을 놓아 쉬세요":
        surge(s.elapsed)?"공기 유입 · 보충":s.pressure<.776?"길게 눌러 펌프":"초록 구간 유지"};
  }
  function build(k){
    const {T,v,group,main,m,mat,metal,path,box,mesh,cylinder,lathe,oval,ring}=k;
    const table=group(main,-1.655,-1.556,0),pump=group(main,2.238,-1.337,0);
    const steel=metal(0x9ebcbf),teal=mat(0x175567,.242,.31);
    const green=new T.MeshBasicMaterial({color:0x52ffaf});
    const white=new T.MeshBasicMaterial({color:0xf2fdff});
    const danger=new T.MeshBasicMaterial({color:0xff6632});
    box(main,teal,0,-2.032,0,8.592,.638,4.49,.152);
    box(main,steel,0,-1.743,0,8.472,.142,4.384,.071);
    k.contact(main,0,-2.351,.127,10.954,5.412,.647);
    cylinder(table,m.iron,0,.148,0,2.146,.622,2.196,72);
    ring(table,m.brass,0,.391,0,2.07,.093);
    cylinder(table,m.steel,0,.498,0,1.933,.107);
    ring(table,m.enamel,0,.565,0,1.867,.116);
    const glass=mat(0xbdefff,.616,.141,{transparent:true,depthWrite:false,opacity:.213,side:T.DoubleSide});
    lathe(table,glass,0,0,0,[[1.922,.574],[1.824,.754],[1.747,.943],[1.737,3.106],[1.693,3.493],
      [1.537,3.814],[1.262,4.049],[.92,4.218],[.467,4.353],[0,4.374]],72);
    for(const d of [-1,1]){
      path(table,steel,[[1.873*d,.691,0],[1.757*d,.997,0],[1.718*d,3.167,0],
        [1.413*d,3.928,0],[.281*d,4.399,0]],.039);
      path(table,white,[[1.511*d,.972,.837],[1.511*d,2.899,.837],[1.416*d,3.423,.873]],d===1?.019:.043);
    }
    cylinder(table,m.brass,0,4.47,0,.347,.292,.411);
    oval(table,teal,0,4.81,0,.384,.346,.381);
    const quartz=mat(0x207fe7,.21,.183);
    const gems=Array.from({length:12},(_,n)=>{
      const a=n*Math.PI/6,r=n%3?.826:.413,h=k.range(.641,1.272);
      const g=group(table,Math.sin(a)*r,.518,Math.cos(a)*r);
      g.rotation.z=-.49*Math.sin(a);
      cylinder(g,quartz,0,.521*h,0,.222,h,.296,5);
      cylinder(g,quartz,0,h+.244,0,.007,.476,.222,5);
      return g;
    });
    const drops=Array.from({length:44},(_,j)=>{
      const a=k.range(-1.276,1.276);
      const drop=oval(table,glass,Math.sin(a)*1.731,k.range(.969,3.319),Math.cos(a)*1.731,.056,.103,.063);
      return drop;
    });
    const fracture=Array.from({length:6},(_,j)=>{
      const x=-1.17+j*.461;
      return path(table,white,[[x,3.554,1.367],[x+.217,2.743,1.601],[x-.057,2.378,1.797],[x+.09,1.544,1.667]],.022);
    });
    path(main,m.iron,[[.404,-1.384,.063],[.891,-1.113,.054],[1.332,.23,.149],[1.927,.417,0]],.119);
    box(pump,m.enamel,0,.869,0,2.878,2.419,2.343,.191);
    for(let n=0;n<6;n++)box(pump,m.iron,1.362,.562+n*.218,.045,.248,.099,1.873,.04);
    cylinder(pump,steel,0,2.083,0,.163,.676);
    const fly=group(pump,0,.973,1.306);
    dialPlate(k,fly,0,0,0,.919,.26,m.iron);
    bezel(k,fly,0,0,.117,.911,.085,steel);
    for(let j=0;j<3;j++)box(fly,m.brass,0,0,.178,.102,1.648,.139).rotation.z=j*1.047;
    dialPlate(k,fly,0,0,.207,.208,.193,teal);
    const gauge=group(pump,0,3.326,.182);
    dialPlate(k,gauge,0,0,0,1.31,.461,m.brass);
    dialPlate(k,gauge,0,0,.19,1.18,.169,m.coal);
    const a=p=>Math.PI*(1.23-1.46*p);
    const band=bezel(k,gauge,0,0,.291,.968,.101,green,Math.PI*1.46*.16);
    band.rotation.z=a(.9);
    for(let j=0;j<=20;j++){
      const angle=a(j/20);
      box(gauge,j>=19?danger:m.cream,.916*Math.cos(angle),.916*Math.sin(angle),.313,.15,.026,.029).rotation.z=angle;
    }
    const pointer=group(gauge,0,0,.352);
    box(pointer,white,.42,0,0,1.169,.06,.051,.021);
    dialPlate(k,pointer,0,0,.048,.138,.101,m.brass);
    const read=meter(k,gauge,0,-.614,.302,1.124,.431);
    const status=box(main,m.iron,-.166,-1.99,2.267,7.614,.179,.092);
    const stress=box(main,danger,-.166,-1.99,2.318,7.614,.172,.083);
    return (s,t)=>{
      const idle=s.mode==="menu",p=idle?.813:s.pressure;
      const h=Math.max(9.723,10.088/k.camera.aspect);
      k.look(v(idle?-2.241:.375,2.719,h*.914),v(0,.227,0));
      pointer.rotation.z=a(p);
      fly.rotation.z=-s.angle-(idle&&!k.reduced?t*2.431:0);
      read(Math.round(p*100)+"%");
      stress.scale.x=Math.max(.001,s.stress);
      stress.position.x=status.position.x-3.807*(1-s.stress);
      const dry=s.dry/30;
      quartz.color.copy(k.color(0x146ad1)).lerp(k.color(0x78eeca),dry);
      gems.forEach((g,n)=>g.scale.y=1+.271*dry);
      drops.forEach((g,n)=>g.visible=n/44>dry);
      fracture.forEach((g,n)=>g.visible=s.stress>.748+.036*n);
      k.burst(s,v(-1.642,2.813,0),.678);
    };
  }
  function flat(c,s){
    c.fillStyle="#124579";c.fillRect(-5,-3.5,10,7);
    c.fillStyle="#34e6aa";c.fillRect(-5,3.5-7*s.dry/30,10,7*s.dry/30);
    c.fillStyle="#ff602d";c.fillRect(-5,4,10*s.stress,.457);
  }
  return {init,event,step,hud,build,flat,limit:48,shadows:8,summary:s=>"건조 "+s.dry.toFixed(1)+"초 · 압력 해제 "+s.bursts+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
