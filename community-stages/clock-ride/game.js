"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const arcTime=.908,reach=3.081;
  const handAngle=(n,t)=>n?-.163*(17.91-t):.351+.632*t;
  const end=n=>n?4.511:5.771;
  function at(n,t,r=end(n)){
    const a=handAngle(n,t);
    return n===2?[0,6.971]:[Math.sin(a)*r,Math.cos(a)*r];
  }
  function init(){return {grip:1,r:5.487,swing:null,recover:false,catches:0,slips:0,locked:false};}
  const distance=(s,t=s.elapsed)=>{
    const [x,y]=at(s.done,t,s.r),[a,b]=at(s.done+1,t+arcTime);
    return Math.hypot(a-x,b-y);
  };
  function event(s,i,type){
    if(type==="down")s.locked=!!s.swing;
    if(s.locked||s.swing||type!=="up"||i.hold>=.241)return;
    if(!s.done&&!s.warned&&distance(s)>reach){
      s.warned=true;
      return tell(s,"바늘이 가까워질 때만 짧게 탭하세요","switch",1.6);
    }
    const [x,y]=at(s.done,s.elapsed,s.r),[a,b]=at(s.done+1,s.elapsed+arcTime);
    const scale=Math.min(1,reach/Math.max(.01,Math.hypot(a-x,b-y)));
    s.swing={x,y,a:x+(a-x)*scale,b:y+(b-y)*scale,age:0,catchable:scale===1};
    s.feedback="slide";
  }
  function rider(s){
    if(!s.swing)return at(s.done,s.elapsed,s.r);
    const {age,x,y,a,b}=s.swing,f=age/arcTime;
    return [lerp(x,a,f),lerp(y,b,f)+5.38*f*(1-f)];
  }
  function step(s,i,dt){
    if(s.swing){
      s.swing.age+=dt;
      const [x,y]=rider(s);
      if(Math.hypot(x,y)<1.311)return fail(s,"중앙 톱니에 부딪혔어요");
      if(s.swing.age>=arcTime){
        if(!s.swing.catchable){
          if(s.swing.age>1.431||y< -7.867)fail(s,"거리가 멀어 추락했어요");
        }else{
          s.done++;s.catches++;s.score+=1150+Math.round(s.grip*275);
          s.swing=null;s.r=end(s.done);s.recover=false;
          if(s.done===2){s.score+=Math.ceil(36-s.elapsed)*22;win(s);}
          else{tell(s,"시침을 잡았어요","hit");s.grip=1;}
        }
      }
      return;
    }
    const cling=i.held&&!s.recover;
    s.grip=clamp(s.grip+(cling?-.283:.498)*dt);
    if(!s.grip){s.recover=true;s.slips++;tell(s,"악력 고갈 · 미끄러짐","miss");}
    if(s.grip>.74&&!i.held)s.recover=false;
    s.r=Math.min(end(s.done),s.r+(cling?1.517:s.recover?-1.958:-.895)*dt);
    if(s.r<1.52)fail(s,"중앙 톱니에 끼었어요");
  }
  function hud(s,i){
    const jump=distance(s)<=reach;
    return {label:"목표",count:s.done?"12시 종":"시침",metric:"악력",reading:Math.round(s.grip*100)+"%",
      gauge:[s.grip],cue:s.swing?"도약":jump?"지금 짧게 탭하세요":s.recover||s.grip<.225?"손을 놓아 악력 회복":
        !i?.held||s.r<3.21?"길게 눌러 바늘 끝으로 가세요":"악력이 줄면 잠깐 놓으세요",hot:jump||s.grip<.225};
  }
  function build(k){
    const {T,m,group,main,v,box,oval,lathe,ring,mat,metal,camera,reduced}=k;
    const clock=group(),gold=metal(0xf5bd58),ice=metal(0x93e8fa);
    clockFace(k,clock,8.443,mat(0x112e4d,.247,.334));
    bezel(k,main,0,0,.037,4.513,.027,m.bronze);
    bezel(k,main,0,0,.037,5.764,.022,m.brass);
    const hazard=cogwheel(k,main,1.323,18,m.bronze,.26);
    hazard.position.z=1.087;
    const hands=[gold,ice].map((material,j)=>{
      const node=group(main,0,0,j?.321:.715),r=end(j);
      box(node,material,0,(r-1.451)*.5,0,j?.513:.354,r+1.451,.243,.067);
      box(node,m.enamel,0,r*.53,.128,.097,.819*r,.027);
      bezel(k,node,0,-1.417,0,.354,.094,material);
      bezel(k,node,0,r,0,.454,.097,material);
      return node;
    });
    dialPlate(k,main,0,0,1.248,.389,.222,m.brass);
    dialPlate(k,main,0,0,1.379,.162,.156,m.ruby);
    const bell=group(main,0,7.982,.691);
    lathe(bell,gold,0,0,0,[[.04,0],[.362,-.139],[.479,-.313],[.59,-.879],[.846,-1.089],
      [.878,-1.177],[.794,-1.226],[.449,-.764],[.331,-.281],[.021,-.107]]);
    ring(bell,m.bronze,0,-1.017,0,.731,.05);
    oval(bell,m.bronze,0,-1.189,0,.193,.291,.19);
    const green=new T.MeshBasicMaterial({color:0x62ffcd}),white=new T.MeshBasicMaterial({color:0xffecb5});
    const halo=bezel(k,main,0,0,.813,.821,.084,green);
    const climber=competitor(k,{winter:true,kit:0xff3317,trim:0xfff259,number:null,helmet:true});
    const bar=box(main,m.steel,0,0,0,1.114,.102,.122,.039);
    const badge=bezel(k,main,0,0,0,.208,.044,m.brass);
    const sides=[-1,1];
    return (s,t,i)=>{
      const idle=s.mode==="menu",clockTime=idle&&!reduced?.53*Math.sin(t*.518):s.elapsed;
      hands.forEach((g,j)=>g.rotation.z=-handAngle(j,clockTime));
      bell.rotation.z=s.done===2&&!reduced?Math.sin(t*9)*.483:0;
      hazard.rotation.set(Math.PI/2,-2*clockTime,0);
      const [x,y]=idle?at(0,clockTime+.739,5.61):rider(s);
      if(idle)hands[0].rotation.z=-handAngle(0,clockTime+.739);
      const [a,b]=at(Math.min(2,s.done+1),clockTime);
      halo.position.set(a,b,.881);halo.visible=s.done!==2;
      const ready=distance(s)<=reach;
      halo.material=ready?green:white;
      halo.scale.setScalar(ready&&!reduced?1.08+.093*Math.sin(t*8):1);
      const jump=s.swing?Math.sin(Math.PI*clamp(s.swing.age/arcTime)):0;
      const swing=reduced?0:-Math.cos(handAngle(s.done,clockTime))*(s.done?.124:.326)+.091*Math.sin(t*3.3);
      const work=i.held&&!s.recover&&!s.swing?Math.sin(t*12.94):0;
      climber.root.rotation.set(0,Math.PI/2,swing,"ZXY");
      const z=(s.done===1?.836:1.171)+jump*1.2;
      climber.root.position.set(x+Math.sin(swing)*.974,y-Math.cos(swing)*.974,z+.254);
      climber.pose({h:0,lean:.079,tilt:-.412,
        legsAt:sides.map(d=>[.032-.163*d,-.752+d*(work*.122+jump*.171),d*(.182+.171*jump),-.412]),
        armsAt:sides.map(d=>[.255,.974-jump*(.453+.24*d),d*(.291+jump*.32+.069*work)])});
      bar.position.set(x,y,z);bar.rotation.z=swing;
      badge.position.set(x,y,z);badge.visible=bar.visible=!s.swing;
      const follow=idle?.247:.571;
      const h=idle?Math.max(20.5,17.03/camera.aspect):Math.max(18.952,12.682/camera.aspect);
      const aim=v(x*follow,y*follow+.128,0);
      k.look(aim.clone().add(v(.853,.423,h*.941)),aim);
      k.burst(s,v(x,y,z),.82);
    };
  }
  function flat(c,s){
    c.scale(.903,-.903);
    c.strokeStyle="#ffbe69";c.lineWidth=.269;
    c.beginPath();c.arc(0,0,7.69,0,Math.PI*2);c.stroke();
    for(const n of [0,1]){
      c.strokeStyle=n?"#89dfff":"#ffba69";c.beginPath();c.moveTo(0,0);c.lineTo(...at(n,s.elapsed));c.stroke();
    }
    c.beginPath();c.arc(...at(s.done+1,s.elapsed),.687,0,Math.PI*2);
    c.strokeStyle=distance(s)<reach?"#52fcd3":"#fff";c.stroke();
    c.fillStyle="#ff4b31";c.beginPath();c.arc(...rider(s),.537,0,Math.PI*2);c.fill();
  }
  return {init,prepare:"꾹 눌러 바늘 끝으로 올라가세요",event,step,hud,build,flat,distance,reach,shadows:9,limit:36,
    summary:s=>"도약 성공 "+s.catches+"회 · 악력 고갈 "+s.slips+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
