"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const rates=[.541,.627,.496,.673];
  function init(){return {temp:.359,speed:.241,set:.241,heat:false,angle:0,spun:0,stress:0,snarled:0,
    tie:0,joined:0,quality:0};}
  const joining=s=>s.spun>=.568&&s.joined<=s.done;
  const target=s=>joining(s)?.199:rates[Math.min(s.done,3)];
  const warm=s=>inside(s.temp,[.471,.76]);
  function event(s,i,type){
    if(type==="move"&&i.drag)s.set=clamp(s.set+i.dx*1.38,.075,.946);
  }
  function step(s,i,dt){
    s.set=clamp(s.set+i.ax*dt*.578,.075,.946);
    s.speed=approach(s.speed,s.set,5.818);
    s.heat=i.held&&!i.drag&&i.hold>.115;
    s.temp=clamp(s.temp+dt*(s.heat?.219:-.071-.043*s.speed),.191,.994);
    s.angle+=s.speed*dt*10.125;
    if(s.cooldown)return;
    const join=joining(s);
    const fast=s.speed>target(s)+.226||s.temp<.382&&s.speed>.466;
    s.stress=clamp(s.stress+dt*(fast?.627:-.431));
    s.snarled=clamp(s.snarled+dt*(s.temp>.849?.981:-.562));
    if(s.snarled===1)return fail(s,"뜨거운 탕에서 실이 엉켰어요");
    if(s.stress===1)return fail(s,"힘을 못 이겨 실이 끊어졌어요");
    const good=warm(s)&&Math.abs(s.speed-target(s))<.126;
    if(join){
      s.tie=clamp(s.tie+dt*(good?1.695:-.696));
      if(s.tie===1){
        s.joined++;s.tie=0;s.score+=412;
        tell(s,"새 고치를 이었어요","ok",.61);
      }
    }else if(good){
      s.spun+=dt*(.164+.162*s.speed);
      if(Math.abs(s.speed-target(s))<.044)s.quality+=dt;
      if(joining(s))tell(s,"고치 이음 · 왼쪽으로","switch",.656);
      if(s.spun>=1){
        s.done++;s.spun=0;s.cooldown=.662;s.score+=664;
        tell(s,"한 타래 완성","hit",.652);
        if(s.done===4){s.score+=Math.round(s.quality*42+31*(48-s.elapsed));win(s);}
      }
    }
  }
  function hud(s){
    const a=target(s),join=joining(s),high=s.temp>.761;
    return {label:"타래",count:s.done+" / 4",metric:"물 온도 "+Math.round(s.temp*100)+"°C",reading:"진행 "+Math.round(s.spun*100)+"%",
      hot:s.stress>.394||high,gauge:[s.speed,a-.126,a+.126],
      cue:high?"손을 떼어 식히기":s.temp<.489?"가만히 눌러 가열":s.speed>a+.104?join?"← 감속해 고치 잇기":"← 왼쪽으로 끌어 감속":s.speed<a-.104?"오른쪽으로 끌어 가속 →":join?"새 실 잇는 중":"명주실 감는 중"};
  }
  function build(k){
    const {T,main,m,mat,metal,v,group,path,oval,ring,box,lathe,cylinder}=k;
    const silk=fabric(k)(0xfff4cb);
    const copper=metal(0xc06329),gold=metal(0xf5b94f,.235),ink=mat(0x2b373b);
    const light=tint=>new T.MeshBasicMaterial({color:tint});
    const glow=light(0xffd262),green=light(0x52ffa4),white=light(0xffffff),red=light(0xff5f3f);
    box(main,m.walnut,0,-.584,0,10.942,.965,4.114,.144);
    box(main,m.wood,0,-.111,0,11.013,.216,4.243,.044);
    k.contact(main,0,-1.091,0,18.379,6.171,.73);
    const bath=group(main,-2.641,.061,0);
    lathe(bath,copper,0,0,0,[[1.537,.042],[1.517,.381],[1.714,.563],[1.911,1.112],
      [2.027,1.474],[1.99,1.661],[1.91,1.564],[1.912,1.312],[0,1.227]],72);
    for(const y of [.091,.448,1.593])ring(bath,y>.4?gold:ink,0,y,0,y>1?2.016:1.579,.069);
    const water=mat(0x327f8a,.28,.079,{transparent:true,opacity:.718});
    cylinder(bath,water,0,1.402,0,1.926,.063);
    const bubbles=Array.from({length:15},(_,j)=>{
      const a=j*2.4,x=Math.sin(a)*Math.sqrt(j)*.392,z=Math.cos(a)*Math.sqrt(j)*.392;
      const cocoon=oval(bath,silk,x,1.531,z,.249,.228,.368);
      cocoon.rotation.set(.137,a,.185);return cocoon;
    });
    const vapor=group(bath,0,1.547,0),steam=geyser(k,vapor,true);
    vapor.traverse(part=>{if(part.isMesh)part.material.opacity=.158;});
    const monitor=group(main,-.405,0,.913);
    box(monitor,m.iron,0,1.797,0,.457,3.573,.438,.067);
    box(monitor,green,0,2.069,.234,.278,.974,.063);
    const temp=box(monitor,white,0,0,.318,.551,.117,.043);
    const heatLamp=ring(bath,red,0,.311,0,1.564,.094);
    const read=meter(k,main,-2.684,-.606,2.082,2.144,.626);
    box(main,m.walnut,2.577,1.639,-1.154,.816,3.267,.649,.107);
    for(const d of [-1,1])k.rod(main,m.wood,[2.577,1.876,-1.23],[2.577+d*1.792,.023,-1.239],.162);
    dialPlate(k,main,2.577,2.561,-.526,.293,2.874,m.iron);
    const swift=group(main,2.577,2.561,.208);
    for(let j=0;j<6;j++){
      const a=j*Math.PI/3,x=Math.cos(a),y=Math.sin(a);
      for(const z of [-.728,.728]){
        box(swift,m.wood,x,y,z,2.147,.158,.151,.032).rotation.z=a;
        dialPlate(k,swift,2*x,2*y,z,.131,.234,gold,12);
      }
      dialPlate(k,swift,2*x,2*y,0,.118,1.425,m.walnut);
    }
    dialPlate(k,swift,0,0,.79,.411,.347,copper);
    dialPlate(k,swift,0,0,.981,.195,.106,gold,6);
    const turns=Array.from({length:16},(_,j)=>{
      const loop=k.mesh(swift,silk,new T.CylinderGeometry(2.148,2.148,.074,6,1,true),0,0,(j-7.5)*.077);
      loop.rotation.set(Math.PI/2,Math.PI/6,0);
      return loop;
    });
    box(main,m.wood,-1.893,2.463,-1.568,.189,5.037,.211,.055);
    k.rod(main,gold,[-1.893,4.835,-1.568],[-1.893,4.835,.241],.086);
    const guide=bezel(k,main,-1.893,4.714,.213,.213,.056,gold);
    for(let j=0;j<5;j++){
      const c=bubbles[j].position;
      path(main,silk,[[c.x-2.641,1.641,c.z],[-2.104,3.217,.19],[-1.893,4.734,.206]],.014);
    }
    const binding=k.mesh(swift,silk,new T.RingGeometry(1.778,2.169,6,1,0),0,0,-.619);
    const thread=path(main,silk,[[-1.893,4.734,.206],[.28,4.574,.219],[2.644,4.6,.208]],.039);
    const join=oval(main,glow,-1.893,4.734,.206,.116);
    const stock=Array.from({length:4},(_,j)=>{
      const x=.141+j*1.268;
      const item=spool(k,main,x,-.621,2.221,.317,.632,silk);
      item.base.rotation.z=1.571;
      return item.base;
    });
    return (s,t)=>{
      const idle=s.mode==="menu",a=idle?.61:s.temp;
      const spin=idle&&!k.reduced?t*1.14:s.angle;
      k.look(v(idle?-4.439:1.84,5.514,Math.max(11.283,12.683/k.camera.aspect)),v(0,k.portrait?4.368:2.13,0));
      steam(k.reduced?0:t,(a-.196)*3.011);
      temp.position.y=.187+3.068*a;
      heatLamp.material=s.heat?glow:ink;
      read(Math.round(a*100)+"°C");
      guide.material=joining(s)?green:gold;
      thread.material=s.stress>.515?red:silk;
      join.position.x=-1.893+4.44*((spin*.191)%1);
      join.position.y=4.744-.151*((spin*.191)%1);
      swift.rotation.z=-spin;
      bubbles.forEach((g,j)=>g.position.y=1.513+.083*Math.sin(spin+j*1.151));
      binding.position.z=-.619+1.251*(idle?.841:s.spun);
      binding.visible=idle||s.spun>.011;
      turns.forEach((g,j)=>g.visible=j*.0625<(idle?.841:s.spun));
      stock.forEach((g,j)=>g.visible=j<(idle?2:s.done));
      k.burst(s,v(-1.893,4.714,.213),.418);
    };
  }
  function flat(c,s){
    c.fillStyle="#912e13";c.fillRect(-5,2,4,-5*s.temp);
    c.fillStyle="#6df699";c.fillRect(-5,2-5*.751,.251,1.419);
    c.fillStyle="#f9dd9a";c.beginPath();c.arc(2.5,0,1.673+s.spun,0,Math.PI*2);c.fill();
  }
  return {init,event,step,hud,build,flat,target,limit:48,shadows:10,
    summary:s=>"고치 "+s.joined+"회 이음 · 고른 결 "+s.quality.toFixed(1)+"초"};
})();
if(typeof module!=="undefined")module.exports=game;
