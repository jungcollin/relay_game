"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const angles=[.37,-.37,1.02,-1.02,1.638,-1.638];
  const offsets=[.33,.642,.42,.709,.274,.573,.68,.294,.71,.455,.663,.325];
  function init(){return {nail:0,angle:.53,target:.33,seat:0,timing:0,patience:1,slam:0,perfect:0,phase:"seat"};}
  const fit=s=>[s.target-.093+.014*s.done,s.target+.093-.014*s.done];
  const beat=s=>[.544+.032*s.done,.832-.022*s.done];
  function event(s,i,type){
    if(s.cooldown)return;
    if(type==="move"&&s.phase==="seat")s.angle=clamp(.5+(i.x-.5)*1.72);
    if(type!=="up"||i.drag||i.hold>.51||s.phase!=="nail")return;
    s.slam=1;
    if(!inside(s.timing,beat(s))){fail(s,"못이 비스듬히 들어갔어요");return;}
    const precise=Math.abs(s.timing-.696)<.057;
    s.perfect+=+precise;
    s.score+=precise?410:277;
    s.patience=clamp(s.patience+.352);
    s.nail++;
    s.phase="advance";s.cooldown=.76;
    tell(s,precise?"반듯한 타격":"고정 성공","hit",.67);
    if(s.nail===6){
      s.done++;s.cooldown=1.738;
      tell(s,s.done===1?"반대쪽 발굽":"두 번째 편자 완성","ok",1.48);
    }
  }
  function step(s,i,dt){
    s.slam=clamp(s.slam-dt*2.98);
    if(s.cooldown)return;
    if(s.done===2){win(s);return;}
    if(s.phase==="advance"){
      if(s.nail===6){s.nail=0;s.patience=1;}
      s.seat=s.timing=0;
      s.phase="seat";
    }
    const pos=s.nail+s.done*6;
    s.patience=clamp(s.patience-dt*(.117+.023*s.done));
    if(!s.patience){fail(s,"말이 발을 뺐어요");return;}
    if(s.phase==="seat"){
      s.target=offsets[pos]+Math.sin(s.elapsed*1.45)*(.036+.021*s.done);
      s.angle=clamp(s.angle+i.ax*dt*.576);
      s.seat=clamp(s.seat+dt*(inside(s.angle,fit(s))?1.28:-1.56));
      if(s.seat>=1){s.phase="nail";tell(s,"각도 고정","switch",.52);}
    }else{
      s.timing+=dt*(.5+.061*s.done);
      if(s.timing>=1){
        s.timing=0;s.patience=clamp(s.patience-.148);
        tell(s,"다음 타격을 준비하세요","slide",.58);
      }
    }
  }
  function hud(s){
    const ready=s.phase==="nail",b=ready?beat(s):fit(s);
    return {label:(s.done===0?"왼쪽":"오른쪽")+" 편자",count:s.nail+" / 6",metric:ready?"망치":"발굽 각도",
      gauge:[ready?s.timing:s.angle,...b],reading:"여유 "+Math.ceil(s.patience*100)+"%",
      cue:s.cooldown?"":ready?(inside(s.timing,b)?"지금 탭하세요":"망치가 다가옵니다"):
        inside(s.angle,b)?"그대로 고정":s.angle<b[0]?"오른쪽으로 끌어 주세요":"왼쪽으로 끌어 주세요",hot:ready&&inside(s.timing,b)};
  }
  function build(k){
    const {T,m,mat,metal,oval,ring,cylinder,box,main,group,path}=k;
    k.contact(main,0,0,0,4.337,2.53,.69);
    const stand=k.pedestal(main,0,0,1.137,m.walnut);
    cylinder(stand,m.iron,0,.328,0,.39,.236,.584);
    const ankle=group(main,0,1.512,-.244);
    const horn=mat(0x79513d,.028,.789);
    const sole=mat(0xb79067,.028,.858);
    const wall=mat(0x412c21,.06,.624);
    oval(ankle,m.leather,0,.055,-.946,.934,1.012,1.131);
    cylinder(ankle,horn,0,0,-.022,1.138,.659,1.018,64).rotation.x=Math.PI/2;
    oval(ankle,wall,0,0,.254,1.111,1.181,.246);
    oval(ankle,sole,0,.024,.361,.929,1.073,.184);
    for(const side of [-1,1]){
      const frog=oval(ankle,horn,side*.133,-.276,.51,.143,.593,.071);
      frog.rotation.z=.243*side;
      oval(ankle,m.leather,side*.341,-.608,.48,.207,.292,.083);
    }
    const edge=group(ankle,0,.015,.564);
    const pos=(a,r=1)=>[Math.sin(a)*.892*r,Math.cos(a)*1.023*r,0];
    const shape=new T.Shape();
    for(const sign of [1,-1]){
      for(let j=-32;j<=32;j++){
        const [x,y]=pos(sign*j*2.154/32,1+.165*sign);
        if(j===-32&&sign===1)shape.moveTo(x,y);else shape.lineTo(x,y);
      }
    }
    shape.closePath();
    const steel=metal(0x939598,.306);
    k.mesh(edge,steel,new T.ExtrudeGeometry(shape,{depth:.084,bevelEnabled:true,bevelThickness:.026,bevelSize:.02,bevelSegments:3}));
    for(const a of [-2.117,2.117]){
      const [x,y]=pos(a);box(edge,m.iron,x,y,.115,.32,.148,.116,.031).rotation.z=-a;
    }
    const holes=angles.map((a,j)=>{
      const [x,y]=pos(a);
      const groove=ring(edge,m.iron,x,y,.119,.091,.023);groove.rotation.x=0;
      cylinder(edge,m.coal,x,y,.115,.082,.034).rotation.x=Math.PI/2;
      const nail=cylinder(edge,m.brass,x,y,.163,.084,.119,.067,6);nail.rotation.x=Math.PI/2;
      return nail;
    });
    const halo=mat(0xffe7a4,.383,.256,{emissive:0xb36813});
    const aim=ring(edge,halo,0,0,.194,.156,.017);aim.rotation.x=0;
    const guide=ring(edge,m.cream,0,0,.185,.211,.019);guide.rotation.x=0;
    const hammer=group(edge);
    const shaft=cylinder(hammer,m.wood,.753,0,0,.064,1.483,.089);shaft.rotation.z=-Math.PI/2;
    for(let n=0;n<7;n++)ring(hammer,m.leather,1.186+.055*n,0,0,.082,.022).rotation.y=Math.PI/2;
    box(hammer,m.iron,0,0,0,.239,.249,.536,.039);
    cylinder(hammer,m.steel,0,0,-.306,.13,.103,.145).rotation.x=Math.PI/2;
    cylinder(hammer,m.brass,0,0,.281,.104,.088).rotation.x=Math.PI/2;
    return (s,t)=>{
      const idle=s.mode==="menu",last=s.phase==="advance",n=clamp(s.nail-(last?1:0),0,5);
      const [x,y]=pos(angles[n]);
      const side=x>0?1:-1;
      const jolt=Math.sin(s.slam*Math.PI);
      ankle.rotation.z=idle?.083:(s.angle-.5)*.63;
      ankle.rotation.y=(s.done===1?-.083:.083);
      ankle.position.y=1.518+(k.reduced?0:.019*Math.sin(t*1.44));
      edge.position.z=.574+.109*(1-s.seat);
      for(const [j,nail] of holes.entries())nail.visible=idle||j<s.nail;
      aim.position.set(x,y,.196);guide.position.set(x,y,.211);
      aim.visible=guide.visible=!idle&&!last;
      guide.scale.setScalar(1.37-.921*s.timing);
      hammer.visible=s.phase==="nail"||s.slam>.086;
      const dist=(1-jolt)*clamp((.69-s.timing)*1.137,-.3,.58);
      hammer.position.set(x+dist*side,y+dist,.944-.459*jolt);
      hammer.rotation.z=side>0?-.75:-2.391;
      hammer.rotation.y=side*(.347+.342*dist);
      if(!k.reduced&&s.slam)k.scatter(s.slam,x,1.47+y,.652,.443);
    };
  }
  function flat(ctx,s){
    ctx.rotate(.5-s.angle);ctx.lineWidth=.296;ctx.strokeStyle="#cad1db";
    ctx.beginPath();ctx.arc(0,0,1,-3.735,.592);ctx.stroke();
    for(const [j,a] of angles.entries()){
      ctx.fillStyle=j<s.nail?"#fcbb33":j===s.nail?"#98ffd0":"#2a2d37";
      ctx.beginPath();ctx.arc(Math.sin(a),-Math.cos(a),.116,0,Math.PI*2);ctx.fill();
    }
  }
  return {init,event,step,hud,build,flat,limit:65,aim:1.41,angle:.152,width:4.57,light:"day",horizon:.659,
    summary:s=>"편자 한 쌍 고정 · 정타 "+s.perfect+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
