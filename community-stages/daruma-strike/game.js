"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const stepH=.695;
  function init(){return {angle:.175,energy:0,hit:0,knock:0,finishing:false,fall:0,perfect:0,point:0,scattered:[]};}
  const aim=s=>.668+1.046*Math.cos(s.angle);
  const tolerance=s=>.266-.018*s.done;
  function event(s,i,type){
    if(type!=="down"||s.hit||s.fall||s.finishing)return;
    s.hit=.001;s.point=aim(s);s.feedback="slide";
  }
  function step(s,i,dt){
    s.energy=clamp(s.energy-dt*.246);
    s.knock=Math.max(0,s.knock-dt);
    if(s.fall){
      s.fall+=dt;
      if(s.fall>1.215){
        if(s.miss===3)fail(s,"달마가 세 번 쓰러졌어요");
        else {s.fall=0;s.angle=.415;s.hit=s.energy=0;}
      }
      return;
    }
    if(s.finishing){if(!s.knock)win(s);return;}
    if(!s.hit){s.angle+=(2.053+.303*s.done)*dt;return;}
    s.hit+=dt;
    if(s.hit-dt<.126&&s.hit>=.126){
      const delta=Math.abs(s.point);
      if(delta>tolerance(s)||s.energy>.567){
        s.miss++;s.fall=.001;
        tell(s,s.energy>.567?"흔들림이 커요":s.point>0?"너무 높아요":"너무 낮아요","hit",.789);
        return;
      }
      const clean=delta<.096;
      s.energy=clamp(s.energy+.409+.238*delta/tolerance(s)+.046*s.done);
      s.scattered.push(s.elapsed);
      s.knock=.717;
      if(clean)s.perfect++;
      s.done++;s.score+=Math.round(1584-delta*3911);
      tell(s,clean?"정중앙!":"성공 "+s.done+" / 5","ok",.426);
      if(s.done===5){s.finishing=true;s.score+=Math.round((42-s.elapsed)*83);}
    }
    if(s.hit>.443){s.hit=0;s.angle=.207;}
  }
  function hud(s){
    const dist=s.hit?s.point:aim(s),w=tolerance(s);
    return {label:"쳐낸 단",count:s.done+" / 5",metric:"망치 높이",reading:"넘어짐 "+s.miss+" / 3",
      gauge:[.206+dist*.456,.206-w*.456,.206+w*.456],hot:s.energy>.567,
      cue:s.fall?"넘어짐":s.finishing?"소원 성취":s.energy>.567?"진정될 때까지 기다리기":Math.abs(dist)<=w?"지금 탭해 치세요":"망치가 금띠와 겹치면 탭"};
  }
  function build(k){
    const {main,group,mat,metal,timber,m,oval,ring,cylinder,lathe,path,v}=k;
    const {vermilion,ink}=lacquerTable(k);
    const black=mat(0x160e15),gold=metal(0xffc558,.238),ivory=mat(0xffdeb0),wood=timber(0xf4b564);
    const rise=.459;
    cylinder(main,ink,0,.193,0,1.039,.389,1.133);
    cylinder(main,gold,0,.397,0,1.038,.046);
    cylinder(main,wood,0,.441,0,1.038,.042);
    const stack=group(),head=group(stack);
    lathe(head,vermilion,0,0,0,[[0,0],[.553,.003],[.653,.063],[.809,.297],[.921,.658],[.897,.941],
      [.825,1.32],[.706,1.559],[.501,1.753],[.312,1.816],[0,1.855]]);
    ring(head,gold,0,.105,0,.682,.026);
    oval(head,ink,0,1.041,.577,.816,.686,.384);
    oval(head,ivory,0,1.055,.619,.794,.651,.382);
    const white=mat(0xfff7e7),iris=[];
    for(const d of [-1,1]){
      oval(head,black,d*.307,1.095,.972,.219,.21,.057);
      oval(head,white,d*.307,1.095,.995,.197,.187,.052);
      iris.push(oval(head,black,d*.283,1.079,1.036,.119,.127,.027));
      iris.push(oval(head,white,d*.255,1.128,1.062,.027));
      for(let j=0;j<3;j++){
        path(head,black,[[d*.036,1.236+j*.036,1.009],[d*.236,1.386+j*.047,.967],[d*.453,1.454+j*.023,.886],[d*.633,1.386+.063*j,.805]],.039-j*.005);
        path(head,ink,[[d*.036,.839-j*.022,1.011],[d*.225,.733-j*.044,.956],[d*.453,.747-j*.055,.901],[d*.686,.956-j*.054,.812]],.038-j*.005);
        const x=d*(.275+j*.132);
        oval(head,gold,x,.333,Math.sqrt(.854**2-x*x),.031,.169,.025).rotation.z=d*.278;
      }
      oval(head,vermilion,d*.593,.957,.89,.088,.044,.036);
    }
    oval(head,vermilion,0,.93,1.008,.092,.057,.041);
    oval(head,ink,0,.576,.925,.14,.127,.028);
    oval(head,gold,0,.315,.863,.107,.162,.03);
    const blocks=[0xffad2b,0x2b8084,0xcd3933,0x334a82,0x4d8a5d].map(tint=>{
      const g=group(stack);
      const enamel=mat(tint,.081,.29);
      lathe(g,enamel,0,0,0,[[0,-.341],[.803,-.341],[.862,-.289],[.862,.288],[.801,.34],[0,.34]]);
      for(const d of [-1,1]){
        ring(g,wood,0,d*.307,0,.846,.021);
        ring(g,gold,0,d*.225,0,.863,.016);
      }
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        oval(g,ivory,.857*Math.sin(a),0,.857*Math.cos(a),.078,.079,.02).rotation.y=a;
      }
      return g;
    });
    const target=group();
    const band=mat(0xffad1f,.17,.338,{emissive:k.color(0xffbd35),emissiveIntensity:.884});
    ring(target,band,0,0,0,.87,.051);
    for(const d of [-1,1])ring(target,gold,0,d*.157,0,.86,.023);
    const hammer=group(),handle=group(hammer,0,0,0);
    handle.rotation.z=-Math.PI/2;
    lathe(handle,wood,0,0,0,[[0,-.554],[.217,-.554],[.284,-.498],[.284,.498],[.217,.554],[0,.554]]);
    for(const d of [-1,1]){
      cylinder(handle,ink,0,d*.368,0,.293,.133);
      for(const y of [.308,.417])ring(handle,gold,0,d*y,0,.293,.018);
      cylinder(handle,vermilion,0,d*.559,0,.223,.021);
    }
    lathe(hammer,wood,0,0,0,[[0,-1.979],[.112,-1.978],[.117,-1.749],[.086,-.262],[.108,.315],[0,.315]]);
    cylinder(hammer,ink,0,-1.462,0,.123,.796);
    for(let j=0;j<7;j++)ring(hammer,vermilion,0,-1.792+j*.107,0,.123,.015);
    const glow=lanternLight(k)(hammer,0xffca5a,.876);glow.position.set(.578,0,.036);
    return (s,t)=>{
      const idle=s.mode==="menu",dist=idle?.317+.337*Math.sin(1.952*t):s.hit?s.point:aim(s);
      const drop=1-s.knock/.717,reset=clamp((s.fall-.797)*2.481);
      const tip=clamp(s.fall*1.912)**2*(1-reset),a=s.done%2?1:-1;
      const sway=s.energy*Math.sin((s.elapsed-(s.scattered.at(-1)||0))*17.1)*.153;
      stack.rotation.z=sway*(1-tip)+a*tip*1.526;
      stack.position.y=rise+tip*.875+stepH*(1-clamp(drop*3.4)**2)+.083*Math.max(0,Math.sin((drop-.294)*16))*(1-drop);
      head.position.y=stepH*(5-s.done);
      head.rotation.y=idle?.162*Math.sin(t*1.363):.267*sway;
      iris[2].visible=iris[3].visible=s.finishing;
      blocks.forEach((b,j)=>{
        if(j>=s.done){
          if(b.parent!==stack)stack.add(b);
          b.position.set(0,(j-s.done+.5)*stepH,0);b.rotation.set(0,0,0);b.visible=true;return;
        }
        if(b.parent!==main)main.add(b);
        const age=s.elapsed-s.scattered[j],sign=j%2?-1:1;
        b.position.set(sign*(.038+9.113*age),.351+rise*(1-clamp(age*2.4))+Math.abs(Math.sin(7.4*age))*Math.max(0,.859-age),1.745*age);
        b.rotation.z=sign*age*4.702;b.rotation.x=age*2.016;
        b.visible=age<1.862;
      });
      target.visible=!s.fall&&!s.finishing&&drop>.266;
      target.position.y=stepH/2+rise;
      target.scale.y=tolerance(s)/.157;
      const travel=s.hit?(s.hit<.126?Math.pow(s.hit/.126,2):1+.372*Math.sin(clamp((s.hit-.126)*4.853)*Math.PI)-clamp((s.hit-.189)/.246)):0;
      const side=s.hit>=.126&&!s.fall?-a:a;
      hammer.visible=!s.finishing||s.knock>.421;
      hammer.position.set(side*((idle?2.056:2.674)-1.257*travel),stepH/2+dist+rise,1.305*(1-clamp(travel)));
      hammer.rotation.order="YZX";
      hammer.rotation.z=side*.058*(1-travel);
      hammer.rotation.x=-1.52;
      hammer.rotation.y=side*(.667-.628*travel);
      glow.material.opacity=clamp(1-Math.abs(dist)/tolerance(s))*.913;
      k.burst(s,v(0,.57+rise,.264),.556);
      const mid=2.651-s.done*.278,back=Math.max(9.114,7.621/k.camera.aspect);
      if(idle)k.look(v(1.317,3.522,k.portrait?10.828:7.754),v(-.493,2.738,0),-.049,53);
      else k.look(v(.351,mid+2.257,back),v(0,mid,0),0,54);
    };
  }
  function flat(c,s){
    c.fillStyle="#cc3322";c.beginPath();c.arc(0,1.435-(5-s.done)*stepH,.853,0,6.284);c.fill();
    for(let j=0;j<5-s.done;j++){
      c.fillStyle=j?"#59ae90":"#ffc647";c.fillRect(-.875,2.348-stepH*(j+1),1.75,stepH-.042);
    }
    c.fillStyle="#fff7bb";c.fillRect(s.done%2?1:-2.2,1.806-(s.hit?s.point:aim(s)),1.2,.363);
  }
  return {init,step,event,hud,aim,build,flat,limit:42,shadows:6,summary:s=>"정중앙 "+s.perfect+"회 · 넘어짐 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
