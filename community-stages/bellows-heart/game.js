"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gap=s=>s.beat?.97-s.done*.029:2.67-s.done*.082;
  function init(){return {beat:0,heat:.51,pump:0,left:2.67,pair:0,streak:0,perfect:0};}
  function pump(s){
    if(s.cooldown||s.done===8)return;
    s.cooldown=.29;s.pump=1;
    const delta=Math.abs(s.left);
    if(delta>.293-.008*s.done){
      s.heat+=.143;
      tell(s,"엇박 · 과열 주의","miss",.49);
      return;
    }
    const precise=delta<.106;
    s.score+=precise?230:130;s.perfect+=+precise;
    s.heat+=s.beat?.068:.098;
    s.pair++;
    if(s.beat&&s.pair===2){
      s.done++;s.streak++;
      s.score+=s.streak*35;
      tell(s,"고동 "+s.streak+"연속","hit",1);
    }else tell(s,precise?"정박":"박자 일치","hit",.44);
    next(s);
    if(s.done===8)s.cooldown=.93;
  }
  function next(s){
    s.beat=1-s.beat;
    s.left+=gap(s);
    if(!s.beat)s.pair=0;
  }
  function event(s,i,type){if(type==="down")pump(s);}
  function step(s,i,dt){
    s.pump=Math.max(0,s.pump-dt*1.94);
    if(s.done===8){if(!s.cooldown)win(s);return;}
    s.left-=dt;
    s.heat-=dt*(.045+s.done*.0017);
    if(s.left<-.293+.008*s.done){
      s.heat-=.064;
      s.miss++;s.streak=0;
      tell(s,"놓쳤어요","miss",.62);next(s);
    }
    if(s.heat<.071)fail(s,"불이 꺼졌어요");
    if(s.heat>.97)fail(s,"화로가 과열됐어요");
  }
  function hud(s){
    const on=Math.abs(s.left)<.293-s.done*.008;
    return {label:"화로 박동",count:s.done+" / 8",metric:"불의 세기",gauge:[s.heat,.14,.86],
      reading:Math.round(s.heat*100)+"%",cue:s.done===8?"":on?"지금 누르세요":s.beat?"이번엔 고리가 빨리 겹쳐요":"고리가 겹칠 때까지 기다리세요",hot:on};
  }
  function build(k){
    const {T,main,group,cylinder,box,ring,path,oval,mat,m,metal}=k;
    k.contact(main,0,0,0,5.4,2.57);
    const hearth=group(main,.54,0,0);
    k.pedestal(hearth,0,0,1.035);
    k.lathe(hearth,m.iron,0,0,0,[[0,.22],[.92,.22],[.78,.35],[.81,.53],[1,.62],[1.019,.77],[.86,.75],[.76,.63],[0,.63]]);
    for(const y of [.352,.54,.64,.75])ring(hearth,m.bronze,0,y,0,y>.6?1.008:.806,.039);
    for(let n=0;n<20;n++){
      const leg=group(hearth);leg.rotation.y=n*Math.PI/10;
      box(leg,n%2?m.steel:m.iron,0,.469,.817,.116,.264,.067,.022);
      oval(leg,m.brass,0,.467,.862,.033);
    }
    const ember=mat(0xe84919),heart=mat(0xb72008,.49,.273);
    const fuel=Array.from({length:54},(_,j)=>{
      const a=k.random()*Math.PI*2,r=Math.sqrt(k.random())*.85;
      const coal=k.mesh(hearth,j%4?m.coal:ember,new T.DodecahedronGeometry(.112+k.random()*.09),Math.cos(a)*r,.752+k.random()*.166,Math.sin(a)*r);
      coal.rotation.set(a,0,r);return coal;
    });
    const heartStand=group(hearth,0,1.72,0);
    const shape=new T.Shape();
    shape.moveTo(0,-.66);
    shape.bezierCurveTo(-.24,-.41,-.74,-.15,-.65,.31);
    shape.bezierCurveTo(-.603,.647,-.204,.671,0,.384);
    shape.bezierCurveTo(.204,.671,.603,.647,.65,.31);
    shape.bezierCurveTo(.74,-.15,.24,-.41,0,-.66);
    const geom=new T.ExtrudeGeometry(shape,{depth:.24,bevelThickness:.116,bevelSize:.086,bevelSegments:5});
    geom.center();k.mesh(heartStand,heart,geom);
    const gold=metal(0xfcd279,.26);
    const contour=shape.getSpacedPoints(72).map(q=>[q.x,q.y+.039,.25]);
    path(heartStand,gold,contour,.024);
    for(const dir of [-1,1]){
      path(heartStand,m.brass,[[0,-.45,.227],[.266*dir,-.12,.257],[.38*dir,.29,.221],[.29*dir,.449,.233]],.041);
    }
    const gem=k.mesh(heartStand,ember,new T.OctahedronGeometry(.188),0,.016,.27);
    const fixed=ring(hearth,m.brass,0,1.72,-.09,1.047,.052);
    fixed.rotation.x=0;
    const beatMat=new T.MeshBasicMaterial({color:0xffed9d,transparent:true,depthWrite:false});
    const pulse=ring(hearth,beatMat,0,1.72,0,.999,.031);pulse.rotation.x=0;
    const bellows=group(main,-.63,.48,.47);
    cylinder(bellows,m.brass,.045,0,0,.093,.478,.152).rotation.z=-Math.PI/2;
    const leather=mat(0x913818,.05,.52);
    const top=group(bellows),bottom=group(bellows);
    for(const frame of [top,bottom]){
      oval(frame,m.wood,-.651,0,0,.713,.087,.493);
      box(frame,m.walnut,-1.306,0,0,.755,.123,.204,.036);
      for(let j=0;j<10;j++)oval(frame,m.brass,-.67+.582*Math.cos(j*.628),.064,.411*Math.sin(j*.628),.033);
    }
    const folds=Array.from({length:5},(_,n)=>group(bellows));
    for(const fold of folds){
      oval(fold,leather,-.65,0,0,.714,.139,.482);
      const piping=ring(fold,m.leather,-.65,0,0,.497,.047);
      piping.scale.x=1.42;
    }
    bottom.rotation.z=.196;
    return (s,t)=>{
      const idle=s.mode==="menu";
      const heat=idle?.65:s.heat;
      const stroke=idle&&!k.reduced?.5+.47*Math.sin(t*2.6):Math.sin(s.pump*Math.PI);
      top.rotation.z=-.486+stroke*.51;
      folds.forEach((o,j)=>o.rotation.z=lerp(.19,top.rotation.z,(j+.5)/folds.length));
      const u=idle?(k.reduced?.14:1-t%1.6/1.6):s.left;
      const swell=Math.exp(-18*u*u);
      k.heat(heart,.31*heat+.33+swell*.188);
      k.heat(ember,.46+heat*.61);
      heartStand.scale.setScalar(.88+(k.reduced?0:swell*.23+.048*stroke));
      gem.rotation.y=k.reduced?0:t;
      pulse.visible=!idle&&s.done<8;
      pulse.scale.setScalar(1.05+clamp(u,-.34,1.5)*.52);
      beatMat.opacity=1-clamp(Math.abs(u)*.76);
      k.flame.position.set(.4,1.4,.76);
      k.flame.intensity=2.4*heat+1.77*stroke;
      k.scatter(s.impact,.53,1.14,.21,1.1);
    };
  }
  function flat(ctx,s,t){
    ctx.fillStyle="#ec4a19";ctx.strokeStyle="#ffeac3";ctx.lineWidth=.04;
    for(const r of [.54,1,1+clamp(s.left,-.37,1.1)*.6]){
      ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);
      if(r===.54)ctx.fill();else ctx.stroke();
    }
  }
  return {init,event,step,hud,build,flat,width:5.29,aim:1.3,angle:.21,limit:51,
    summary:s=>"화로 점화 · 정확한 압축 "+s.perfect+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
