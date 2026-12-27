"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  function init(){return {cycle:0,angle:0,cyan:-1.651,magenta:0,sheet:false,feed:0,perfect:0,print:0,wrong:0};}
  const opening=s=>.803-.077*Math.max(s.done/8,s.elapsed/48);
  const open=s=>inside(s.cycle,[.58,opening(s)]);
  function event(s,i,type){
    if(type==="move")s.cyan=clamp(s.cyan+10*i.dx,-4.6,4.6);
    if(type!=="up"||i.drag||s.sheet||s.cooldown)return;
    if(open(s)){
      s.sheet=true;s.feed=s.cycle;
      tell(s,"급지 완료","slide",.269);
    }else{
      s.miss++;s.wrong=.492;s.cooldown=.252;
      if(s.miss===3)return fail(s,"종이가 롤러에 끼었어요");
      tell(s,"급지 실수 "+s.miss+" / 3","miss",.711);
    }
  }
  function step(s,i,dt){
    const d=Math.max(s.done/8,s.elapsed/48);
    s.print=Math.max(0,s.print-dt);s.wrong=Math.max(0,s.wrong-dt);
    s.angle+=dt/(3.364-1.246*d);
    const before=s.cycle;
    s.cycle=s.angle%1;
    if(before<.58&&s.cycle>=.58)s.feedback="switch";
    s.cyan=clamp(s.cyan+dt*i.ax*5.44,-4.6,4.6);
    s.magenta=(1.355+1.736*d)*Math.sin(s.elapsed*1.113)+.509*Math.sin(s.elapsed*2.674);
    if(s.cycle>=.879&&s.sheet){
      s.sheet=false;s.print=.679;
      const err=Math.abs(s.cyan-s.magenta);
      if(err>2)return fail(s,"두 색이 "+err.toFixed(1)+" mm 어긋났어요");
      s.done++;s.score+=Math.round(947-err*292);
      if(err<.51)s.perfect++;
      tell(s,(err<.51?"정밀 인쇄":"인쇄")+" · "+err.toFixed(1)+" mm","ok",.726);
      if(s.done===8){s.score+=Math.round((48-s.elapsed)*42);win(s);}
    }
  }
  function hud(s){
    const diff=s.magenta-s.cyan;
    return {label:"인쇄",count:s.done+" / 8",metric:"그리퍼 · 걸림 "+s.miss+"/3",
      reading:Math.abs(diff).toFixed(1)+" mm",gauge:[s.cycle,.58,opening(s)],hot:Math.abs(diff)>2||s.wrong>0,
      cue:s.sheet?"판 고정":open(s)?"지금 탭해 종이 넣기":Math.abs(diff)>.63?diff>0?"파란 판을 오른쪽으로 끌기 →":"← 파란 판을 왼쪽으로 끌기":"판이 맞았어요 · 기다리세요"};
  }
  function build(k){
    const {T,v,main,box,mesh,group,mat,m}=k;
    const teal=mat(0x175e63,.29,.259),gold=mat(0xffbc57,.424,.318),pink=mat(0xf71a53),blue=mat(0x0098cd);
    const white=mat(0xfff0dc),lamp=mat(0x394648);
    const board=group(main,0,3.926,-1.154);
    for(const d of [-1,1]){
      box(main,teal,3.276*d,1.684,-1.183,.349,5.414,.418,.094);
      box(main,teal,0,-.23,d*1.718,9.758,.654,.347,.079);
      box(main,gold,0,-.069,d*1.904,9.47,.094,.063);
    }
    box(main,m.iron,0,-.38,0,9.79,.673,3.728,.127);
    k.contact(main,0,-.729,0,17,7);
    box(board,teal,0,0,0,8.716,2.469,.617,.164);
    box(board,gold,0,0,.273,8.281,2.096,.243,.064);
    box(board,white,0,0,.396,8.149,1.957,.14,.052);
    for(let j=-9;j<=9;j++)box(board,m.iron,j*.403,-.872,.48,.029,j%2?.146:.283,.032);
    const marks=[pink,blue].map((ink,j)=>{
      const cross=group(board,0,.042,.521+j*.055);
      bezel(k,cross,0,0,0,j?.388:.595,.067,ink);
      for(let n=0;n<2;n++)box(cross,ink,0,0,0,j?1.107:1.614,.072,.058).rotation.z=n*Math.PI/2;
      return cross;
    });
    const drums=[blue,pink].map((ink,j)=>{
      const x=(j-.5)*2.318;
      const axis=group(main,x,1.227,0);
      dialPlate(k,axis,0,0,0,1.019,3.163,ink);
      dialPlate(k,axis,0,0,1.608,1.079,.258,teal);
      bezel(k,axis,0,0,1.734,.944,.046,gold);
      dialPlate(k,axis,0,0,1.768,.342,.281,m.iron,8);
      for(let n=0;n<6;n++){
        const a=n*Math.PI/3;
        dialPlate(k,axis,.642*Math.cos(a),.642*Math.sin(a),1.748,.208,.042,ink,12);
        box(axis,m.steel,1.004*Math.cos(a),1.004*Math.sin(a),0,.061,.091,3.14).rotation.z=a;
      }
      box(main,m.iron,x,2.471,0,1.873,.337,3.194,.072);
      box(main,ink,x,2.629,0,1.673,.16,2.981,.057);
      return axis;
    });
    const feed=group(main,-3.473,.578,0);
    box(feed,lamp,0,0,0,2.244,.245,3.219,.055);
    for(const d of [-1,1])box(main,m.iron,0,.073,d*1.527,9.331,.127,.114);
    const slip=box(main,white,0,.154,0,2.02,.049,2.867);
    const art=document.createElement("canvas");art.width=384;art.height=512;
    const c=art.getContext("2d");
    c.fillStyle="#fff0cd";c.fillRect(0,0,384,512);
    c.fillStyle="#e91948";c.beginPath();c.arc(204,174,124,0,Math.PI*2);c.fill();
    for(let j=0;j<9;j++){
      c.fillStyle=j%2?"#02435d":"#079cb9";c.beginPath();c.moveTo(27,238+j*22);
      for(let x=27;x<358;x++)c.lineTo(x,235+j*22+Math.sin(x*.037+j*.78)*26);
      c.lineTo(357,418);c.lineTo(27,418);c.fill();
    }
    c.fillStyle="#072b43";c.font="900 50px serif";c.fillText("NOCTURNE",31,477);
    const map=new T.CanvasTexture(art);map.encoding=T.sRGBEncoding;
    const paper=new T.MeshBasicMaterial({map});
    function poster(x,y,z){
      const obj=mesh(main,paper,new T.PlaneGeometry(2.079,2.921),x,y,z);
      obj.rotation.x=-Math.PI/2;return obj;
    }
    const top=poster(3.46,.142,0),fresh=poster(3.46,.212,0);
    const tag=meter(k,main,3.54,-.234,1.953,2.149,.553);
    const stock=meter(k,main,-3.422,-.234,1.953,2.163,.553);
    return (s,t)=>{
      const idle=s.mode==="menu",ready=open(s)&&!s.sheet,angle=idle?k.reduced?0:t*3:s.angle*11.635;
      k.look(v(idle?-3.183:0,idle?8.866:7.712,Math.max(10.55,10.672/k.camera.aspect)),v(0,2.022,0));
      marks[0].position.x=(idle?-.365:s.magenta)*.781;marks[1].position.x=(idle?.292:s.cyan)*.781;
      drums[0].rotation.z=angle;drums[1].rotation.z=angle;
      lamp.color.copy(k.color(ready?0x41f58b:s.wrong?0xff382f:0x487175));
      feed.position.y=ready?.009:-.056;
      slip.visible=idle||s.sheet||s.cycle<.87;
      slip.position.x=s.sheet?lerp(-3.51,.789,clamp((s.cycle-s.feed)/(.879-s.feed))):-3.51;
      slip.position.y=ready?.187:.158;
      slip.rotation.z=-.35*s.wrong;
      fresh.visible=s.print>0;
      fresh.position.x=3.46-s.print*4.19;
      fresh.position.y=.174+s.print*.087;
      top.visible=idle||s.done>1||s.done&&s.print<.044;
      stock(ready?"FEED":"GRIP");tag((idle?5:s.done)+" / 8");
      k.burst(s,v(3.224,.628,1.138),.434);
    };
  }
  function flat(c,s){
    c.fillStyle="#fff1cd";c.fillRect(-4.817,-2.661,9.634,2.23);
    [s.magenta,s.cyan].forEach((x,j)=>{
      c.strokeStyle=j?"#16aac5":"#ed3344";c.lineWidth=.102;
      c.beginPath();c.arc(.776*x,-1.58,.744-j*.27,0,Math.PI*2);c.stroke();
    });
    c.fillStyle=open(s)?"#49e67b":"#38636f";c.fillRect(-4.539,.047,9.074,2.315);
  }
  return {init,step,event,hud,build,flat,limit:48,shadows:9,summary:s=>"정밀 인쇄 "+s.perfect+"장 · 걸림 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
