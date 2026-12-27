"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const init=()=>({depth:0,core:0,x:0,vx:0,temp:0,spin:0,drill:0,crack:0,peak:0,
    alignment:1,band:.371,layer:0,cut:0,extract:false,lift:0,anchor:0});
  function event(s,i,type){
    if(type==="down")s.anchor=s.x;
  }
  function step(s,i,dt){
    if(s.extract){
      s.lift=clamp(s.lift+dt*.478);
      s.drill=approach(s.drill,0,3.271);s.spin+=dt*s.drill*8.469;
      if(s.lift>=1){
        s.done=1;s.score+=Math.round(2473-1693*s.crack-661*s.peak);win(s);
      }
      return;
    }
    const hard=s.depth>.268&&s.depth<.391||s.depth>.673&&s.depth<.846;
    s.layer=hard?1:0;
    const phase=s.elapsed*.69+s.depth*4.51;
    s.core=(.719+s.depth*.353)*Math.sin(phase)+.217*Math.sin(phase*2.28);
    s.band=.426-s.depth*.117-(hard?.036:0);
    const move=i.held&&i.drag?clamp((s.anchor+(i.x-i.startX)*4.257-s.x)*13.71,-4.187,4.187):i.ax*2.727;
    s.vx=approach(s.vx,move,18.183);
    s.x=clamp(s.x+s.vx*dt,-1.527,1.527);
    const off=Math.abs(s.x-s.core);
    s.alignment=clamp(1-off/s.band);
    s.drill=approach(s.drill,i.held?1:0,i.held?7.863:13.363);
    s.spin+=s.drill*dt*(hard?11.747:18.611);
    s.temp=clamp(s.temp+dt*(s.drill*(hard?.313:.129)-(1-s.drill)*.571));
    s.peak=Math.max(s.peak,s.temp);
    s.crack+=s.drill*dt*(.014*(1-s.alignment)+.271*clamp((off-s.band)*1.53));
    if(s.crack>=1)return fail(s,"중심을 벗어나 빙핵에 금이 갔어요");
    if(s.temp>=1)return fail(s,"열이 올라 시추 날이 멎었어요");
    if(s.drill>.247){
      const gain=clamp(1-Math.max(0,off-s.band)*2.78)*(.799+.262*s.alignment);
      s.depth=clamp(s.depth+gain*dt*s.drill*(hard?.0424:.0651));
      if(s.depth>=.25*(s.cut+1)){
        s.cut++;s.score+=584;s.feedback="hit";s.impact=.911;
      }
      if(s.depth>=1){s.extract=true;tell(s,"시추 완료 · 표본 인출");}
    }
  }
  function hud(s){
    const hot=s.temp>.749;
    const cue=s.extract?"빙핵 인출 중":hot?"손 떼어 냉각":!s.alignment?s.x<s.core?"오른쪽으로 →":"← 왼쪽으로":
      s.drill<.389?"꾹 눌러 시추":s.layer?"단단한 층 · 열 주의":"정렬 유지";
    return {label:"시추 깊이",count:Math.floor(100*s.depth)+"%",cue,hot:hot||!s.alignment,
      metric:"날 온도 "+Math.floor(100*s.temp)+"%",reading:"균열 "+Math.floor(100*s.crack)+"%",
      gauge:[.5+s.x/3.501,.5+(s.core-s.band)/3.501,.5+(s.core+s.band)/3.501]};
  }
  function build(k){
    const {T,main,m,mat,group,cylinder,box,path,ring,oval,range,v,rod}=k;
    const {ice,snow}=iceShelf(k,31,17,{solid:true,width:14,h:.822});
    const wind=spindrift(k,176),camp=expeditionCamp(k);
    const yellow=mat(0xffa00a,.164,.335),ink=mat(0x104769,.542,.274);
    const hot=mat(0xffbf16,.61,.23);
    const cold=new T.MeshBasicMaterial({color:0x15ffca});
    const warn=new T.MeshBasicMaterial({color:0xff6934});
    const glass=mat(0x69eaf8,.164,.183,{map:ice.map,emissive:0x00beff,emissiveIntensity:.141});
    const tube=mat(0xe0fdff,.281,.296,{transparent:true,opacity:.257,depthWrite:false});
    const slab=group();
    box(slab,ice,0,.703,-.561,5.496,1.413,2.819,.121);
    box(slab,snow,0,1.417,-.56,5.493,.112,2.846,.031);
    box(slab,ink,0,.744,.924,4.619,1.156,.163,.059);
    const seam=group(slab,0,.803,1.007);
    cylinder(seam,glass,0,0,0,.349,1.244);
    for(let j=0;j<8;j++)ring(seam,j%2?m.steel:m.cream,0,j*.147-.53,0,.348,.017);
    for(let j=0;j<48;j++){
      const x=(j-23.5)*.089;
      box(slab,j%5?m.steel:yellow,x,1.176,1.056,.016,j%5?.086:.199,.034);
    }
    for(const d of [-1,1]){
      const x=d*2.396;
      camp.crate(3.916*d,-.717,-d*.311,1.511,d>0?camp.rescue:camp.blue);
      camp.flag(3.41*d,2.117,3.376);
      camp.light(3.343*d,3.619);
      box(main,ink,x,2.671,0,.269,5.292,.609,.038);
      cylinder(main,m.steel,x-d*.238,3.394,.213,.066,3.919);
      for(let j=0;j<9;j++)box(main,j%2?yellow:m.coal,x,1.849+.384*j,.276,.293,.214,.117);
      rod(main,m.steel,[x,3.518,-.316],[1.467*d,.117,-3.648],.076);
    }
    box(main,yellow,0,5.189,0,5.336,.349,.819,.078);
    for(let j=-2;j<=2;j++)box(main,m.iron,j*.901,5.197,.418,.587,.279,.052).rotation.z=.174;
    const slide=group();
    const spindle=group(slide);
    box(slide,ink,0,3.942,0,1.292,.872,1.016,.124);
    for(const d of [-1,1]){
      box(slide,yellow,d*.584,4.508,0,.237,1.261,.747,.071);
      box(slide,m.steel,d*.584,5.17,0,.341,.556,.992,.061);
      for(let j=0;j<4;j++)cylinder(slide,m.brass,d*.582,4.213+j*.226,.409,.049,.094,.05,6).rotation.x=Math.PI/2;
    }
    const hand=group(slide,0,3.913,.514);
    cylinder(hand,m.iron,0,0,0,.362,.131).rotation.x=Math.PI/2;
    cylinder(hand,m.cream,0,0,.073,.297,.031).rotation.x=Math.PI/2;
    for(let j=0;j<13;j++){
      const a=-2.127+.352*j;
      box(hand,j>9?warn:ink,Math.sin(a)*.244,Math.cos(a)*.244,.104,.021,.062,.016).rotation.z=-a;
    }
    const needle=group(hand,0,0,.118);
    box(needle,m.ruby,0,.082,0,.031,.294,.023);
    oval(needle,m.iron,0,0,0,.066);
    cylinder(spindle,m.steel,0,.586,0,.141,1.921);
    cylinder(slide,ink,0,3.472,0,.234,.431,.187);
    cylinder(spindle,ink,0,-.013,0,.354,.512,.197,18);
    cylinder(spindle,yellow,0,-.274,0,.437,.226);
    cylinder(spindle,tube,0,-.934,0,.421,1.13);
    const core=cylinder(spindle,glass,0,-1.11,0,.316,1.113);
    for(let j=0;j<2;j++){
      const spiral=Array.from({length:89},(_,n)=>{
        const a=j*Math.PI+n*.233;
        return [.436*Math.cos(a),-.346-n*.0125,.436*Math.sin(a)];
      });
      path(spindle,m.steel,spiral,.049);
    }
    ring(spindle,hot,0,-1.501,0,.438,.086);
    for(let j=0;j<18;j++){
      const a=Math.PI*j/9;
      cylinder(spindle,hot,.449*Math.sin(a),-1.596,.449*Math.cos(a),.069,.196,.018,5);
    }
    const target=group();
    const guides=[-1,1].map(d=>box(target,cold,d*.364,.811,1.391,.071,1.549,.058));
    const aim=box(slide,m.cream,0,1.313,1.424,.051,.661,.067);
    const bracket=ring(target,cold,0,1.491,0,.567,.069);
    const fractures=group(main,0,1.016,1.419);fractures.rotation.x=Math.PI/2;
    const cracks=iceFractures(k,fractures,23,.114,.976,0xd0f6ff);
    const chips=Array.from({length:48},(_,n)=>oval(main,n%4?snow:m.steel,0,0,0,.031,.024,.063));
    const lamp=new T.PointLight(0x22cbff,1.781,2.673);main.add(lamp);
    return (s,t)=>{
      const menu=s.mode==="menu";
      wind(t,0,0,0);
      const x=menu?.193:s.x,c=menu?.242:s.core;
      seam.position.x=target.position.x=fractures.position.x=c;
      seam.rotation.y=t*.184;seam.scale.y=1-.774*s.lift;seam.position.y=.803-.46*s.lift;
      slide.position.x=x;
      const depth=menu?.146:s.depth,lift=s.lift*s.lift*(3-2*s.lift);
      spindle.position.y=3.213-.989*depth+1.122*lift;
      spindle.rotation.y=menu?t*1.278:s.spin;
      core.visible=depth>.022;
      core.scale.y=depth;core.position.y=-1.535+.538*depth;
      hot.emissive.set(0xff3b04);hot.emissiveIntensity=s.temp*s.temp*1.521;
      needle.rotation.z=2.127-4.244*s.temp;
      lamp.position.set(c,1.514,.68);
      lamp.color.set(s.temp>.749?0xff6512:0x5afdff);
      lamp.intensity=1.156+.611*s.drill;
      guides.forEach((a,n)=>{a.position.x=(n?1:-1)*s.band;a.material=s.alignment?cold:warn;});
      bracket.material=aim.material=s.alignment?cold:warn;
      target.visible=aim.visible=!s.extract&&!menu;
      cracks(s.crack);
      chips.forEach((bit,j)=>{
        bit.visible=!k.reduced&&s.drill>.251&&!s.extract;
        const age=(j*.3187+t*2.293)%1;
        bit.position.set(x+(.416+.751*age)*Math.cos(j),1.451+age*(1-age)*2.263,.986*age*Math.sin(j));
        bit.rotation.z=t*5.189+j;
      });
      const r=Math.max(7.377,5.853/k.camera.aspect);
      if(menu)k.look(v(r*.548,3.414,r*.573),v(0,2.627,0),0,42);
      else k.look(v(s.x*.692+lift*2.63,4.252+.412*lift,r-lift*.922),v(s.x*.246,2.544+.637*lift,0),0,52);
      k.sun.position.set(-41,52,-9);
      k.burst(s,v(x,1.659,.431),.362);
    };
  }
  function flat(c,s){
    c.fillStyle="#78d8ff";c.fillRect(-6,0,12,4);
    c.fillStyle="#005885";c.fillRect((s.core-s.band)*3,0,6*s.band,4);
    c.fillStyle=s.temp>.75?"#ff5331":"#ffa416";
    c.fillRect(s.x*3-.31,-3+2*s.depth-2*s.lift,.62,3.1);
  }
  return {init,step,event,hud,build,flat,limit:36,mist:[0x89c8db,12,42],shadows:9,
    summary:s=>"빙핵 1 m · 균열 "+Math.round(100*s.crack)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
