"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const shots=[-.537,.247,.602,-.364,-.128,.512,-.677,.291,-.521,.648,
    .224,-.244,.701,-.671,.236,-.092,-.573,.454,-.423,.616];
  const lane=s=>(s.done+s.miss*7)%shots.length;
  function init(){
    return {paddle:0,v:0,aim:0,hand:.057,x:.07,source:1.096,y:1.096,z:-1.402,start:.07,end:shots[0],
      serve:1.229,incoming:true,spin:0,t:0,duration:.898,flash:0,high:0,good:0,offset:0};
  }
  function hit(s,incoming){
    s.incoming=incoming;s.t=0;s.start=s.x;s.source=s.y;
    const next=shots[lane(s)];
    s.end=incoming?clamp(next+.153*s.offset,-.697,.697):clamp(-s.x*.716-s.offset*.431,-.646,.646);
    s.spin=(incoming?(lane(s)%3-1)*.136:-s.offset*.115);
    s.duration=(incoming?.896:.824)-s.done*.0087;
  }
  // Solve the parabola on the way down, then bounce with a loss of vertical speed.
  function ball(s,t){
    const f=t/s.duration,bounce=s.duration*.668;
    const speed=(4.905*bounce*bounce+.788-s.source)/bounce;
    const after=t-bounce;
    const y=after<=0?s.source+speed*t-4.905*t*t:
      .788+(9.81*bounce-speed)*.724*after-4.905*after*after;
    return {x:lerp(s.start,s.end,f)+s.spin*Math.sin(f*Math.PI),y,z:(f-.5)*(s.incoming?2.876:-2.876)};
  }
  function step(s,i,dt){
    if(i.held&&!i.key)s.aim=clamp((i.x-.5)*2.044,-.861,.861);
    s.aim=clamp(s.aim+i.ax*dt*2.624,-.861,.861);
    s.v=approach(s.v,clamp((s.aim-s.paddle)*15.62,-3.224,3.224),28);
    s.paddle+=s.v*dt;
    s.flash=Math.max(0,s.flash-dt);
    const target=s.incoming?s.start:s.end;
    s.hand=approach(s.hand,target,7.487);
    if(s.serve>0){
      s.serve-=dt;
      if(s.serve<=0){hit(s,true);s.feedback="switch";}
      return;
    }
    const t=s.t;
    s.t=Math.min(s.duration,s.t+dt);
    Object.assign(s,ball(s,s.t));
    if(t<s.duration*.668&&s.t>=s.duration*.668)s.feedback="slide";
    if(s.t<s.duration)return;
    if(s.incoming){
      const diff=s.x-s.paddle;
      if(Math.abs(diff)>.172){
        s.miss++;s.done=0;s.good=0;s.offset=0;
        if(s.miss>=3)return fail(s,"공을 세 번 놓쳤어요");
        tell(s,"놓침 "+s.miss+" / 3 · 다시 서브","miss",1.064);
        s.serve=1.351;s.t=0;s.x=s.start=-.34*Math.sign(s.x);s.y=1.096;s.z=-1.438;
        s.end=shots[lane(s)];return;
      }
      s.done++;s.high=Math.max(s.high,s.done);
      s.offset=diff/.172;
      if(Math.abs(s.offset)<.421)s.good++;
      s.score+=Math.round(111+s.done*13+146*(1-Math.abs(s.offset)));
      s.flash=.201;s.impact=1;s.feedback="hit";
      if(s.done>=20)return win(s);
      if(s.done%5===0)tell(s,s.done+"연속","ok",.541);
      hit(s,false);
    }else{
      s.feedback="switch";hit(s,true);
    }
  }
  function hud(s){
    return {label:"연속 랠리",count:s.done+" / 20",metric:"놓침 "+s.miss+" / 3",
      reading:"정중앙 "+s.good+"회",gauge:[s.done/20],
      cue:s.serve>0?"공을 따라 라켓을 좌우로 끌기":s.done<2?"좌우로 끌어 받으세요":s.done===10?"속도 상승":""};
  }
  function build(k){
    const {m,mat,metal,group,box,mesh,oval,rod,v,T,color}=k;
    const floor=mat(0x97233c,.069,.59),rubber=mat(0x103c7c,.03,.681),sides=mat(0x072142),ink=mat(0x0b1929);
    const lines=mat(0xf3f8eb),red=mat(0xcb1935,.041,.627),ply=mat(0xf6ba75);
    const neon=new T.MeshBasicMaterial({color:color(0xffd344)});
    const table=group();
    box(table,floor,0,-.073,0,11,.139,8.56);
    box(table,sides,0,.686,0,1.534,.144,2.748,.016);
    box(table,rubber,0,.746,0,1.525,.026,2.74);
    for(const d of [-1,1]){
      box(table,lines,d*.748,.761,0,.017,.0034,2.726);
      box(table,lines,0,.761,d*1.35,1.501,.0034,.017);
      box(table,lines,0,.761,d*.669,.006,.0033,1.38);
      box(table,ink,d*2.763,.278,0,.063,.567,6.73);
      box(table,sides,0,.246,d*3.392,10.95,.528,.093);
      for(let n=-1;n<=1;n++)banners(k,table,"RELAY",n*1.608,.251,d*3.332,1.096,.31,"#0d1e49","#95bfc8");
      for(const p of [-1,1]){
        box(table,ink,d*.592,.351,p*1.03,.079,.616,.082);
        k.cylinder(table,m.iron,d*.593,.081,p*1.03,.071,.057).rotation.z=Math.PI/2;
        rod(table,ink,[d*.592,.251,p*1.03],[d*.592,.681,p*.274],.023);
      }
      box(table,ink,d*.798,.812,0,.031,.223,.052);
      box(table,lines,d*.799,.907,0,.031,.021,.053);
      box(table,ink,d*.777,.716,0,.074,.041,.058);
    }
    const net=mesh(table,new T.MeshBasicMaterial({color:color(0xc9dff9),transparent:true,opacity:.546,
      side:T.DoubleSide,wireframe:true}),new T.PlaneGeometry(1.593,.163,74,7),0,.843,0);
    net.castShadow=false;
    box(table,lines,0,.923,0,1.606,.011,.013);
    const foe=competitor(k,{kit:0x2b48cf,shorts:0x161b33,trim:0x65fcfa,number:14,skin:0xca824e,ponytail:true});
    foe.root.rotation.y=-Math.PI/2;
    function racket(){
      const tool=group();
      for(const d of [-1,1])oval(tool,d<0?ink:red,0,0,d*.0073,.126,.141,.0071);
      oval(tool,ply,0,0,0,.129,.145,.01);
      box(tool,ply,0,-.188,0,.047,.194,.037,.014);
      for(const d of [-1,1]){
        box(tool,rubber,0,-.201,.018*d,.014,.158,.005);
        box(tool,lines,0,-.231,.02*d,.044,.021,.004);
      }
      return tool;
    }
    const ours=racket(),theirs=racket();
    const skin=mat(0xa55c3a,.023,.762),sleeve=mat(0x134580);
    const fist=group(ours,0,-.204,.039);
    oval(fist,skin,.008,.001,0,.051,.077,.043);
    for(let j=0;j<4;j++)oval(fist,skin,-.029,-.042+.027*j,-.029,.018,.014,.03);
    oval(fist,skin,.019,.038,.008,.028,.054,.027).rotation.z=.782;
    const wrist=group();
    k.cylinder(wrist,skin,0,.23,0,.073,.487,.042);
    oval(wrist,skin,0,.447,0,.072,.081,.071);
    k.cylinder(wrist,sleeve,0,.862,0,.128,.919,.089);
    k.cylinder(wrist,lines,0,.43,0,.09,.035);
    k.cylinder(wrist,lines,0,.141,0,.061,.119);
    k.cylinder(wrist,sleeve,0,.157,0,.062,.026);
    const pulse=k.ring(k.main,new T.MeshBasicMaterial({color:color(0xffe14c),transparent:true,depthWrite:false}),
      0,0,0,.236,.009);
    pulse.rotation.x=0;
    const ballSkin=mat(0xffad0b,.09,.319,{emissive:color(0xe97d04)});
    const orb=group();
    oval(orb,ballSkin,0,0,0,.0335);
    k.ring(orb,lines,0,0,0,.033,.001);
    const ghost=Array.from({length:6},(_,j)=>oval(k.main,new T.MeshBasicMaterial({
      color:color(0xffbd26),transparent:true,opacity:(1-j/7)*.45,depthWrite:false}),0,0,0,.029-j*.0025));
    const left=group();
    k.ring(left,neon,0,0,0,.137,.008);
    for(const d of [-1,1])box(left,neon,d*.174,.001,0,.049,.009,.024);
    const drop=k.contact(k.main,0,.764,0,.186,.206,.75);
    const under=k.contact(k.main,0,0,-2.073,1.1,.711,.815);
    const spotlight=new T.SpotLight(0xfff7da,1.117,10,1.083,.78);
    spotlight.position.set(-2,4,1);k.main.add(spotlight);
    k.sun.intensity=1.131;k.skyLight.intensity=.693;k.rim.intensity=.91;
    return(s,t)=>{
      const menu=s.mode==="menu",time=k.reduced?0:t;
      const side=menu?-.311:s.hand;
      const stroke=s.incoming?1-clamp(s.t/.197):clamp((s.t-s.duration+.186)/.186);
      const h=.731+.051*Math.sin(time*6.79);
      const lean=.321+.217*stroke;
      const pose={h,lean,turn:side*.183,twist:.238-stroke*.547,
        armsAt:[[.407,.602,-.289],[.423+.213*stroke,.273+.142*stroke,.274]],
        legsAt:[[-.219,.093-h,-.417],[.097,.088-h,.401]]};
      foe.root.position.set(side+.269,0,-2.036);
      foe.pose(pose);
      under.position.x=side+.246;
      const hand=foe.grip(1);
      theirs.rotation.set(-.285,.265*stroke,-.466+.676*stroke);
      theirs.position.copy(hand).add(v(0,.157,0).applyQuaternion(theirs.quaternion));
      const playerX=menu?.291:s.paddle;
      const swing=Math.sin(s.flash/.201*Math.PI);
      ours.rotation.set(menu?-.307:-.149-.464*swing,menu?.531:-s.v*.071-.151,
        menu?.512:.391-.316*playerX);
      ours.position.set(playerX,menu?.941:1.031+.044*swing,1.491-.127*swing);
      fist.updateWorldMatrix(true,false);
      wrist.position.copy(fist.localToWorld(v(.019,-.037,0)));
      wrist.quaternion.setFromUnitVectors(v(0,1,0),v(.19,-.289,.462).normalize());
      wrist.scale.y=k.portrait?1.079:1;
      pulse.visible=s.flash>0&&!k.reduced;
      pulse.position.copy(ours.position);pulse.position.z+=.064;
      pulse.material.opacity=s.flash/.201;pulse.scale.setScalar(1.14-3*s.flash);
      orb.position.set(menu?.253:s.x,menu?1.217+.04*Math.sin(time*2.29):s.y,menu?1.193:s.z);
      orb.rotation.set(s.t*14,s.t*8,0);
      drop.position.set(orb.position.x,.765,orb.position.z);drop.material.opacity=.774-.675*(s.y-.76);
      left.visible=!menu&&s.incoming;
      left.position.set(s.end,.776,1.18);
      ghost.forEach((o,n)=>{
        const ago=s.t-.011*(n+1);
        o.visible=!menu&&s.serve<=0&&ago>=0&&!k.reduced;
        if(o.visible){
          const p=ball(s,ago);
          o.position.set(p.x,p.y,p.z);
        }
      });
      if(menu){
        const dist=Math.max(1.473,1.272/k.camera.aspect);
        k.look(v((k.portrait?.268:.416)*dist,1.112+.218*dist,1.146+.833*dist),
          v(.253,1.049,1.328),0,43);
      }else{
        const dist=Math.max(1.77,1.914/k.camera.aspect);
        const y=1.064+dist*.638;
        k.look(v(s.paddle*.074,y,1.46+dist),v(0,k.portrait?1.241:.886,.13),0,47);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#094a94";c.fillRect(-6.1,-6,12.2,12);c.fillStyle="#fff";
    c.fillRect(-6.2,0,12.4,.18);c.fillStyle="#f64353";c.fillRect(7*s.paddle-1.158,5.21,2.316,.381);
    c.fillStyle="#ffab31";c.beginPath();c.arc(s.x*7,3.78*s.z,.319,0,7);c.fill();
  }
  return {init,step,hud,build,flat,ball,night:true,shadows:4,limit:78,
    summary:s=>"20연속 리턴 · 정중앙 "+s.good+"회 · 놓침 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
