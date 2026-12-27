"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const weld=s=>[.606+s.done*.012,.843-s.done*.005];
  function init(){return {phase:"heat",layers:1,heat:.164,spread:0,scale:0,grip:0,tempered:0};}
  function event(s,i,type){
    if(type==="up"&&s.phase==="heat"&&inside(s.heat,weld(s))){
      s.phase="fold";tell(s,"다시 탭해 반으로 접기","switch",1.04);
    }else if(type==="down"&&s.phase==="fold"){
      if(s.heat<.506){s.phase="heat";return;}
      s.phase="work";s.cooldown=.742;s.spread=0;s.grip=0;
      s.layers*=2;s.done++;s.score+=250+Math.round(100*(1-s.scale));
      tell(s,s.layers+"층으로 접었습니다","hit",.86);
    }else if(s.phase==="work"&&!s.cooldown&&type==="move"){
      brush(s,i.dx);
    }
  }
  function brush(s,dx){
    s.grip=clamp(s.grip+dx*3.1,-1.13,1.13);
    s.spread=clamp(s.spread+Math.abs(dx)/(.84+.095*s.done));
    s.scale=Math.max(0,s.scale-Math.abs(dx)*.78);
    if(s.spread>=1){
      s.phase=s.done===6?"temper":"heat";
      s.heat=.227;s.score+=135;s.cooldown=.28;
      tell(s,s.done===6?"마지막 열처리":"불순물을 털었어요","slide");
    }
  }
  function step(s,i,dt){
    if(s.phase==="set"){s.heat=approach(s.heat,0,3);if(!s.cooldown)win(s);return;}
    if(s.phase==="work"){
      if(s.cooldown)return;
      s.heat-=dt*(.056+.004*s.done);
      if(i.ax)brush(s,i.ax*dt*.69);
      if(s.heat<.265)fail(s,"쇠가 식어 갈라졌어요");
      return;
    }
    if(s.phase==="fold"){
      s.heat-=dt*.047;
      if(s.heat<.512){s.phase="heat";tell(s,"한 번 더 가열하세요","slide");}
      return;
    }
    const heating=i.held&&!s.cooldown;
    s.heat=clamp(s.heat+(heating?.213+.009*s.done:-.135)*dt);
    s.scale=clamp(s.scale+dt*(s.heat>.891?.97:s.heat>.73?.11:-.05));
    if(s.scale>=1){fail(s,"산화물이 끼었어요");return;}
    if(s.phase==="temper"&&inside(s.heat,[.45,.64])){
      s.tempered=clamp(s.tempered+dt*.27);
      if(s.tempered===1){
        s.phase="set";s.cooldown=1.56;s.score+=970;tell(s,"칼날 무늬가 드러납니다");
      }
    }
  }
  function hud(s){
    const b=s.phase==="temper"?[.45,.64]:weld(s);
    const cue=s.phase==="temper"?(s.heat>b[1]?"손을 떼세요":s.heat<b[0]?"눌러서 온도 올리기":"이 온도를 유지하세요"):
      s.phase==="set"?"":s.phase==="work"?(s.cooldown?"접는 중":"좌우로 문질러 늘리세요"):
      s.phase==="fold"?"탭해서 접으세요":s.heat>b[1]?"과열 · 손을 떼세요":inside(s.heat,b)?"지금 손을 떼세요":"길게 눌러 달구세요";
    const work=s.phase==="work";
    return {label:"강철 층수",count:s.layers+" / 64",cue,hot:inside(s.heat,b)||s.phase==="fold",
      gauge:work?[s.spread]:[s.heat,...b],metric:work?"펴낸 길이":s.phase==="temper"?"열처리":"가열",
      reading:s.phase==="temper"?Math.floor(s.tempered*100)+"%":work?"남은 열기 "+Math.round(s.heat*100)+"%":"산화 "+Math.round(s.scale*100)+"%"};
  }
  function build(k){
    const {T,main,m,box,ring,cylinder,group,mat,oval}=k;
    k.contact(main,0,0,0,5.46,2.67);
    box(main,m.iron,0,.176,0,3.48,.33,1.82,.083);
    box(main,m.bronze,0,.382,0,3.2,.122,1.64,.035);
    box(main,m.iron,0,.606,0,3.12,.414,1.636,.061);
    box(main,m.steel,0,.897,0,3.67,.224,1.946,.035);
    const coals=mat(0xea5723);
    for(let n=-6;n<=6;n++){
      box(main,m.coal,.217*n,.64,.824,.142,.237,.04,.018);
      box(main,coals,.217*n,.64,.842,.07,.176,.012);
    }
    for(const x of [-1.39,1.39]){
      cylinder(main,m.brass,x,.137,0,.142,.264);
      for(const z of [-.73,.73])cylinder(main,m.bronze,x,1.013,z,.066,.037,.066,6);
    }
    const steel=mat(0x43454e,.55,.42),lines={value:3};
    steel.onBeforeCompile=shader=>{
      shader.uniforms.lines=lines;
      shader.vertexShader="varying vec3 p;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\np=position;");
      shader.fragmentShader="uniform float lines;varying vec3 p;\n"+shader.fragmentShader.replace("#include <emissivemap_fragment>",`
        #include <emissivemap_fragment>
        float u=p.z*2.1+p.y*4.2+.035*sin(9.*p.x+cos(16.*p.y));
        float v=u+.027*sin(p.x*19.+u*4.)+.086*sin(p.x*4.+u*6.)+.031*cos(p.x*31.+3.*u);
        float ripple=.5+.5*sin(v*lines*3.14);
        float stripe=smoothstep(.5,.71,ripple);
        diffuseColor.rgb*=.56+stripe*2.44;
        totalEmissiveRadiance*=.62+stripe*.45;
        `);
    };
    const stock=group(main,0,1.01,0);
    const hinge=group(stock,0,.245,0);
    const left=box(stock,steel,-.688,.124,0,1.377,.248,.68,.025);
    box(hinge,steel,.688,-.121,0,1.377,.248,.68,.025);
    const brush=group(main);
    box(brush,m.walnut,0,.127,0,.473,.227,.83,.05);
    for(let j=-4;j<=4;j++){
      cylinder(brush,m.steel,j*.042,-.059,0,.016,.759).rotation.x=Math.PI/2;
    }
    cylinder(brush,m.wood,0,.236,.68,.071,1.21,.085).rotation.x=Math.PI/2;
    cylinder(brush,m.brass,0,.236,.547,.094,.177).rotation.x=Math.PI/2;
    const press=group(main);
    for(const x of [-1.506,1.506]){
      cylinder(press,m.iron,x,1.82,-.79,.097,1.64);
      cylinder(press,m.brass,x,2.46,-.79,.136,.118);
    }
    box(press,m.iron,0,2.643,-.79,3.285,.247,.323,.056);
    for(let n=-4;n<=4;n++)oval(press,m.bronze,.34*n,2.632,-.612,.046);
    const toe=group(press);
    box(toe,m.bronze,.64,0,0,.453,.131,.75,.045);
    k.path(toe,m.steel,[[.64,.05,0],[.64,.34,0],[.64,.4,-.41],[.64,.762,-.774]],.092);
    return (s,t,i)=>{
      const idle=s.mode==="menu",drawing=s.phase==="work",f=drawing?1-clamp(s.cooldown/.742):0;
      const fold=f*f*(3-2*f);
      stock.scale.set(drawing?1+s.spread:1,drawing?1-.5*s.spread:1,1);
      stock.position.x=fold*.689*(1+s.spread);
      hinge.rotation.z=Math.PI*fold;
      k.heat(steel,idle?.29:s.heat);
      k.heat(coals,idle?.76:.28+s.heat*.62);
      lines.value=idle?13:Math.min(s.layers*.76+1,24);
      const reach=Math.sin(f*Math.PI);
      toe.position.y=1.954-.59*reach;
      toe.position.x=-.64*fold;
      brush.visible=drawing&&!s.cooldown;
      brush.position.set(s.grip,1.59-.244*s.spread,.39);
      brush.rotation.y=s.grip*.31;
      k.flame.intensity=1.55+.86*s.heat+Number(i.held)*1.076;
      k.scatter(s.impact,0,1.27,0,.94);
    };
  }
  function flat(ctx,s){
    const half=s.phase==="work"?.65+.66*s.spread:1.31;
    ctx.fillStyle="hsl("+s.heat*43+" 94% "+(21+s.heat*54)+"%)";ctx.fillRect(-half,-.4,half*2,.8);
    ctx.fillStyle="#53321c";
    for(let j=1;j<s.layers;j++)ctx.fillRect(-half,-.4+.8*j/s.layers,half*2,.007);
    if(s.phase==="work")ctx.fillRect(s.grip-.14,-.53,.28,1.06);
  }
  return {init,event,step,hud,build,flat,limit:64,width:4.89,aim:1.28,angle:.524,
    summary:s=>"여섯 번 접고 늘린 64층 강철"};
})();
if(typeof module!=="undefined")module.exports=game;
