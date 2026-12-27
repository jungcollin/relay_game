"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const order=[0,2,1,1,0,2,2,1,0,0,2,1];
  const slot=n=>({x:(order[Math.min(order.length-1,n)]-1)*2.487,y:.336+.321*Math.floor(n/3)});
  const init=()=>({x:0,z:0,tx:0,tz:0,carry:false,drift:0,grip:0,slip:0,loss:0,leak:-1,
    patches:[],damage:0,fill:.181,combo:0,seal:0});
  function event(s,i,type){
    if(s.cooldown||type!=="up")return;
    if(!s.carry&&i.hold<.327){
      if(s.leak>=0){
        s.patches.push(s.leak);s.leak=-1;s.damage=clamp(s.damage-.169);
        s.seal=1;s.score+=377;s.cooldown=.428;tell(s,"진흙으로 봉합","ok",.527);
      }
      return;
    }
    if(s.leak>=0||s.done===order.length)return;
    s.carry=false;
    if(s.grip<1){
      s.loss++;s.damage+=.266;s.combo=0;s.cooldown=.847;s.slip=1;
      tell(s,"가지가 떠내려갔어요","miss",.839);
      return;
    }
    s.score+=531+48*s.combo++;s.done++;s.cooldown=.48;s.grip=0;
    if(s.done%3===2||s.done===12){
      s.leak=s.done===12?11:s.done-(s.done%2?1:2);
      tell(s,"누수 · 짧게 탭","switch",.412);
    }else tell(s,"끼워졌어요","hit",.468);
  }
  function step(s,i,dt){
    const target=slot(s.done);
    s.slip=clamp(s.slip-dt*1.243);s.seal=clamp(s.seal-dt*1.57);
    s.drift=(.38+.035*s.done)*Math.sin(.79*s.elapsed+.67*s.done);
    const can=s.leak<0&&s.done<order.length&&!s.cooldown;
    s.carry=can&&i.held&&(i.drag||i.hold>.219);
    if(!s.carry){
      s.tx=s.tz=0;
    }else if(i.drag){
      s.tx=clamp((i.x-i.startX)*8.514,-3.308,3.308);
      s.tz=clamp((i.startY-i.y)*11.494,0,2.811);
    }else{
      s.tx=clamp(s.tx+i.ax*dt*3.473,-3.307,3.307);
      s.tz=clamp(s.tz-i.ay*dt*4.415,0,2.811);
    }
    if(!s.slip){
      s.x=approach(s.x,s.tx+s.drift*(s.tz/2.811),7.736);
      s.z=approach(s.z,s.tz,8.337);
    }
    const aligned=s.carry&&s.z>2.489&&Math.abs(s.x-target.x)<.431;
    s.grip=clamp(s.grip+dt*(aligned?2.966:-4.139));
    s.damage=clamp(s.damage+dt*(s.leak>=0?.214:s.done<12?.019:-.167));
    if(s.damage>=1)return fail(s,"물이 새어 댐이 터졌어요");
    const desired=s.done===12&&s.leak<0?1:.18+.052*s.done;
    s.fill=clamp(s.fill+dt*(s.leak>=0?-.037:s.fill<desired?.107:0),.081,1);
    if(s.fill>=.88)return win(s);
  }
  function hud(s){
    const delta=slot(s.done).x-s.x;
    const cue=s.leak>=0?"누수 · 탭해 메우기":s.done===12?"저수지 채우는 중":s.grip>=1?"고정 · 손 놓기":
      s.z<2.489?"밝은 홈까지 밀어 올리기":Math.abs(delta)<.431?"그대로 유지":delta>0?"오른쪽으로 →":"← 왼쪽으로";
    return {label:"저수율",count:Math.floor(s.fill*100)+"%",cue,hot:s.leak>=0||s.grip===1,
      metric:"고정 "+s.done+" / 12",reading:"손상 "+Math.round(s.damage*100)+"%",gauge:[s.damage,0,.589]};
  }
  function build(k){
    const {T,main,group,point,m,mat,path,cylinder,box,oval,range}=k;
    const river=creek(k,{width:5.217,pace:-1.224,chop:.097});
    const keeper=riverBeaver(k);
    const sap=k.timber(0xcd823e),bark=k.timber(0x624128),clay=mat(0x79462c,.084,.494);
    const gold=new T.MeshBasicMaterial({color:0xffca23});
    const jade=new T.MeshBasicMaterial({color:0x21e5c2});
    const foam=new T.MeshBasicMaterial({color:0xe1fcff});
    const rim=mat(0xf2db98,.081,.673);
    const dam=3.68;
    function branch(n){
      const log=group();
      cylinder(log,n%2?sap:m.wood,0,0,0,.174,2.49,.182,14).rotation.z=1.571;
      for(const d of [-1,1]){
        cylinder(log,rim,d*1.235,0,0,.167,.049).rotation.z=1.571;
        k.ring(log,bark,d*.992,0,0,.172,.046).rotation.z=1.571;
      }
      const a=range(-.791,.416);
      k.rod(log,bark,[a,0,.073],[a+.381,.077,.256],.061);
      k.rod(log,bark,[a+.219,.039,.18],[a+.284,.146,.239],.034);
      return log;
    }
    for(let j=0;j<4;j++){
      const x=(j-1.5)*2.487;
      for(const d of [-1,1]){
        const pole=group(main,x,0,-dam+d*.193);
        cylinder(pole,bark,0,.544,0,.143,2.739,.239,13);
        cylinder(pole,sap,0,1.941,0,.147,.059);
        for(let a=0;a<3;a++)k.ring(pole,rim,0,1.564+a*.073,0,.148,.041);
      }
    }
    for(let j=0;j<3;j++)for(let n=0;n<2;n++){
      const a=branch(j+n);
      a.position.copy(point(slot(j).x,.032+n*.119,dam));
      a.rotation.z=(j-1.2)*.072;
    }
    const fill=box(main,mat(0x217981,.243,.254),0,-1,-dam-2.024,8.196,2.206,3.741);
    const level=group();
    for(const d of [-1,1]){
      for(let j=0;j<11;j++){
        box(main,m.cream,d*3.796,.177+.125*j,-3.244,j%5?.084:.159,.031,.063);
      }
      box(level,jade,d*3.796,0,-3.176,.241,.074,.079);
    }
    const logs=order.map((_,n)=>{
      const a=slot(n),node=branch(n);
      node.position.copy(point(a.x,a.y,dam));
      const patch=group(main,a.x+.562,a.y,-dam+.17);
      for(let j=0;j<9;j++)oval(patch,clay,range(-.206,.219),range(-.079,.171),range(.026,.107),.191,.167,.106);
      return {node,patch};
    });
    const leak=group();
    for(let j=0;j<3;j++)path(leak,j?foam:jade,[[.04*j,0,0],[.02*j,.147,.291],[.106*j,-.191,.691],[.216*j,-1.481,1.317]],.049);
    const hand=branch(8),goal=group();
    const flash=[];
    for(const d of [-1,1]){
      flash.push(box(goal,gold,0,.192*d,0,2.116,.054,.142));
      flash.push(box(goal,gold,d*1.029,0,0,.088,.419,.224));
    }
    for(let j=0;j<7;j++)flash.push(box(goal,gold,.26*(j-3),0,0,.169,.081,.032));
    const foamDots=Array.from({length:52},(_,j)=>oval(main,foam,range(-4,4),0,0,.027,.019,.083));
    return (s,t)=>{
      const menu=s.mode==="menu",pos=slot(s.done);
      const x=menu?0:s.x,z=menu?-.287:s.z;
      river.water(x,z,t,s.carry?2.67:0,0,.363,2.413,.393);
      const lift=s.carry?s.z/2.811:0;
      keeper.root.position.copy(point(x,.077+.044*Math.sin(t*3.513)+lift*pos.y*.114,z));
      keeper.root.rotation.y=menu?-.093:Math.PI;
      keeper.root.scale.setScalar(menu?1.334:1);
      keeper.swim(t,lift);
      logs.forEach(({node,patch},j)=>{
        node.visible=menu?j<8:j<s.done;
        patch.visible=s.patches.includes(j);
      });
      fill.position.y=-1.223+1.374*s.fill;
      level.position.y=fill.position.y+1.162;
      const patch=slot(s.leak<0?0:s.leak);
      leak.position.copy(point(patch.x+.562,patch.y,dam-.316));leak.visible=s.leak>=0;
      leak.scale.x=1+.222*Math.sin(t*28.69);
      const fall=1-s.slip;
      hand.visible=!menu&&s.done<12&&s.leak<0&&(!s.cooldown||s.slip>0);
      hand.position.copy(point(x,lerp(.45,pos.y,lift)+.261*(1-lift),z+.876));
      if(s.slip)hand.position.add(point(1.43*fall,-.426*fall,-4.568*fall));
      hand.rotation.y=s.slip?fall*2.193:.113*s.drift;
      hand.rotation.z=s.slip?.116:0;
      goal.visible=!menu&&s.leak<0&&!s.cooldown&&s.done<order.length;
      goal.position.copy(point(pos.x,pos.y+.114,dam-.317));
      for(const a of flash)a.material=s.grip>=1?jade:gold;
      goal.scale.y=1.279-s.grip*.286;
      if(s.carry&&s.grip>0)goal.position.y+=.537;
      foamDots.forEach((a,j)=>{
        const u=(j*.619+t*.317)%1;
        a.position.z=5.243-8.663*(1-u);
        a.position.y=river.height(a.position.x,-a.position.z)+.024;
      });
      if(menu){
        const d=Math.max(4.816,3.838/k.camera.aspect);
        k.look(point(.226*d,1.696,z-d*.91),point(0,1.122,z),0,37);
      }else{
        const d=Math.max(7.846,9.692/k.camera.aspect);
        k.look(point(x*.054,1.199+.298*d,3.183-d),point(.086*x,.796,2.111),0,47);
      }
      k.burst(s,s.seal>0?keeper.root.position:hand.position,.461);
    };
  }
  function flat(c,s){
    for(let j=0;j<12;j++){
      const a=slot(j);c.fillStyle=j===s.leak?"#41fff1":j===s.done?"yellow":j<s.done?"#984d1a":"#283933";
      c.fillRect(a.x-1.16,1-2*a.y,2.32,.532);
    }
    c.fillStyle="#7a4127";c.beginPath();c.arc(s.x,5.471-s.z*1.591,.742,0,7);c.fill();
  }
  return {init,step,event,hud,build,flat,slot,limit:48,shadows:11,mist:[0xaddbcb,19,61],
    summary:s=>"가지 12개 · 봉합 "+s.patches.length+"회 · 유실 "+s.loss+"개"};
})();
if(typeof module!=="undefined")module.exports=game;
