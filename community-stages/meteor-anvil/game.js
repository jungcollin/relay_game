"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const marks=[[.95,-.66],[-1.04,.39],[.48,.812],[-.66,-.62],[1.18,.28],[-.094,-.81],[.78,.46],[-.91,.74],[.06,-.45]];
  function init(){return {phase:"fall",x:0,z:0,tx:.95,tz:-.66,fall:0,temp:1,aimX:0,aimZ:0,hammer:0,gold:0};}
  const range=s=>[.421+s.done*.009,.816-s.done*.009];
  const radius=s=>.48-.018*s.done;
  const offset=s=>Math.hypot(s.tx-s.x,s.tz-s.z);
  function event(s,i,type){
    if(type==="move"&&s.phase==="fall"){
      s.aimX=clamp((i.x-.5)*5.06,-1.576,1.576);
      s.aimZ=clamp((i.y-.5)*5.74,-1.092,1.092);
    }
    if(s.phase!=="strike"||type!=="down")return;
    if(s.temp>range(s)[1]){
      s.hammer=.67;
      tell(s,"금빛이 될 때까지 기다리세요","miss",.57);
      return;
    }
    if(s.temp<range(s)[0]){fail(s,"식은 운석을 쳤어요");return;}
    const perfect=Math.abs(s.temp-.614)<.083;
    s.score+=perfect?720:460;s.gold+=+perfect;
    s.hammer=1;s.cooldown=1.06;s.done++;s.phase="out";
    tell(s,perfect?"별의 핵을 꺼냈어요":"운석 단조","hit");
  }
  function step(s,i,dt){
    s.hammer=Math.max(0,s.hammer-2.33*dt);
    if(s.phase==="out"){
      if(s.cooldown)return;
      if(s.done===6){win(s);return;}
      s.phase="fall";s.fall=0;s.temp=1;
    }
    if(s.phase==="fall"){
      const index=s.done+s.miss;
      if(i.ax||i.ay){
        s.aimX=clamp(s.aimX+i.ax*dt*1.73,-1.56,1.56);
        s.aimZ=clamp(s.aimZ+i.ay*dt*1.56,-1.08,1.08);
      }
      s.x=approach(s.x,s.aimX,5.48);
      s.z=approach(s.z,s.aimZ,5.48);
      s.fall=clamp(s.fall+dt/(4.44-.232*s.done));
      s.tx=marks[index][0]+Math.sin(5*s.fall+index)*.21*(1+s.done*.116);
      s.tz=marks[index][1]+Math.cos(4*s.fall-index)*.19;
      if(s.fall>=1){
        if(offset(s)<radius(s)){
          s.phase="strike";
          s.aimX=s.x;s.aimZ=s.z;
          tell(s,"포착","switch",.45);
        }else{
          s.miss++;
          tell(s,"놓쳤어요 · "+s.miss+" / 4","miss");
          s.phase="out";s.cooldown=.87;
          if(s.miss>=4)fail(s,"운석 네 개를 놓쳤어요");
        }
      }
    }else{
      s.temp=clamp(s.temp-dt*(.337+.028*s.done));
      if(!s.temp)fail(s,"운석이 식었어요");
    }
  }
  function hud(s){
    const falling=s.phase==="fall",ready=falling?offset(s)<radius(s):inside(s.temp,range(s));
    return {label:"운석 단조",count:s.done+" / 6",metric:falling?"낙하":"열기",
      gauge:falling?[s.fall]:[s.temp,...range(s)],reading:"놓침 "+s.miss+" / 4",
      cue:s.phase==="out"?"":falling?(ready?"그 자리에서 받으세요":"모루를 빛 안으로 끌어 주세요"):
        ready?"지금 탭하세요":s.temp>.6?"금빛을 기다리세요":"식었어요",hot:ready};
  }
  function build(k){
    const {T,main,group,box,m,mat,mesh,cylinder,ring,oval}=k;
    const board=group(main);
    k.contact(main,0,0,0,6.06,4.63,.79);
    box(board,m.iron,0,.135,0,4.263,.267,3.069,.117);
    const sky=mat(0x232e58,.33,.28);
    box(board,sky,0,.271,0,4.124,.069,2.958,.032);
    for(const side of [-1,1]){
      box(board,m.brass,0,.324,side*1.455,4.11,.042,.062,.019);
      box(board,m.brass,side*2.032,.324,0,.064,.042,2.93,.019);
    }
    for(let n=1;n<=4;n++)ring(board,n===4?m.brass:m.steel,0,.303,0,n*.324,.009);
    const blue=mat(0x79d8ff,.13,.3,{emissive:0x1687ac});
    const hot=mat(0xef7411,.13,.37,{emissive:0xff7c0b});
    const silver=mat(0xbdac77,.76,.32);
    for(let j=0;j<20;j++){
      const a=j*Math.PI/10;
      const g=group(board);
      g.rotation.y=a;
      box(g,silver,0,.315,1.26,.017,.012,j%5?.081:.235);
      if(j%5===0)oval(g,blue,0,.337,1.28,.046);
    }
    const count=Array.from({length:6},(_,n)=>{
      cylinder(board,m.bronze,-1.24+n*.497,.368,1.435,.121,.091,.124,8);
      return mesh(board,blue,new T.OctahedronGeometry(.104),-1.24+n*.497,.468,1.435);
    });
    const sled=group(main);
    const disc=k.pedestal(sled,0,0,.469,m.iron);
    disc.scale.y=.61;
    ring(sled,blue,0,.146,0,.434,.018);
    box(sled,m.iron,0,.216,0,.469,.199,.412,.044);
    box(sled,m.steel,0,.368,0,.814,.143,.581,.03);
    cylinder(sled,m.steel,.486,.363,0,.027,.253,.103).rotation.z=-Math.PI/2;
    const hammer=group(sled);
    box(hammer,m.bronze,-.69,0,0,1.41,.076,.094,.028);
    box(hammer,m.steel,0,0,0,.252,.391,.267,.037);
    box(hammer,m.brass,0,.039,0,.257,.091,.27,.006);
    const mark=group(board);
    const inside=ring(mark,blue,0,.345,0,.46,.025);
    const pulse=ring(mark,blue,0,.36,0,.56,.014);
    const core=group(main);
    const rock=mat(0x260e27,.22,.78);
    mesh(core,hot,new T.IcosahedronGeometry(.273,1));
    for(let j=0;j<32;j++){
      const o=mesh(core,j%5?rock:m.iron,new T.DodecahedronGeometry(.058+k.random()*.065));
      const a=j*2.4,y=1-2*(j+.5)/32,r=Math.sqrt(1-y*y);
      o.position.set(.245*r*Math.sin(a),.244*y,.245*r*Math.cos(a));
      o.rotation.set(a,a*.7,y);
    }
    const tail=Array.from({length:19},(_,n)=>oval(main,n%2?hot:blue,0,0,0,.046));
    return (s,t)=>{
      const idle=s.mode==="menu",falling=s.phase==="fall";
      const size=idle?1.31:1;
      sled.scale.setScalar(size);
      sled.position.set(idle?.529:s.x,.322,idle?.133:s.z);
      mark.position.set(s.tx,0,s.tz);
      mark.visible=!idle&&falling;
      inside.scale.setScalar(radius(s)/.46);
      inside.material=offset(s)<radius(s)?hot:blue;
      pulse.scale.setScalar(1+(1-s.fall)*.717);
      hammer.visible=idle||!falling;
      const swing=Math.sin((1-s.hammer)*Math.PI);
      hammer.position.set(-.18+.18*swing,1.735-.624*swing,0);
      hammer.rotation.z=(1-swing)*.818;
      core.visible=idle||s.phase!=="out"||s.hammer>.51;
      const h=idle?1.36:falling?3.28*(1-s.fall*s.fall):0;
      core.position.set((falling?s.tx:s.x)-.587*h,1.02+h,(falling?s.tz:s.z)-.216*h);
      if(idle)core.position.set(-.28,1.942,.056);
      if(!k.reduced)core.rotation.set(t*.9,t*1.23,t*.81);
      k.heat(hot,falling?.839:s.temp);
      rock.emissive.setRGB(.4,.103,.004).multiplyScalar(falling?.213:s.temp);
      k.flame.position.copy(core.position);k.flame.intensity=core.visible?2.78:0;
      tail.forEach((spark,j)=>{
        const p=(j+(k.reduced?0:t*5%1))*.071;
        spark.visible=idle||falling;
        spark.position.copy(core.position).add(k.v(-p*.54+.096*Math.sin(104*j),p,-.217*p+.053*Math.sin(j)));
        spark.scale.setScalar(.066*(1-j/20));
      });
      if(s.hammer)k.scatter(s.impact,s.x,1.056,s.z);
      count.forEach((o,j)=>o.visible=j<s.done);
    };
  }
  function flat(ctx,s){
    ctx.fillStyle="#668dac";ctx.fillRect(s.x-.34,s.z-.26,.68,.46);
    ctx.strokeStyle="#a0e4fe";ctx.lineWidth=.047;ctx.beginPath();ctx.arc(s.tx,s.tz,radius(s),0,Math.PI*2);ctx.stroke();
    ctx.fillStyle="#ffac42";ctx.beginPath();ctx.arc(s.tx,s.tz-1+s.fall,.213,0,Math.PI*2);ctx.fill();
  }
  return {init,event,step,hud,build,flat,limit:63,width:5.28,aim:.87,angle:.712,light:"day",
    summary:s=>"운석 6개 · 핵 "+s.gold+"개 추출"};
})();
if(typeof module!=="undefined")module.exports=game;
