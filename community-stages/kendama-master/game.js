"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const width=s=>.597-s.done*.034;
  const hoop=1.024;
  const goals=[1,-1,1,-1,1,-1,0];
  function init(){return {action:"ready",y:0,vy:0,age:0,from:-1,to:-1,peak:0,perfect:0,best:0,tries:0};}
  function miss(s,reason){
    s.action="spill";s.age=0;s.miss++;s.done=0;
    tell(s,reason,"hit",.775);
  }
  function event(s,i,type){
    if(type!=="down")return;
    if(s.action==="ready"){
      s.to=goals[s.done];
      s.age=0;s.action="toss";
      s.peak=2.492+1.026*(.5+.5*Math.sin(++s.tries*8.129));
      s.g=11.673+1.447*s.done;
      s.vy=Math.sqrt(2*s.g*s.peak);
      s.feedback="slide";return;
    }
    if(s.action!=="toss")return;
    const d=Math.abs(hoop-s.y);
    if(s.vy>=0||d>width(s)){miss(s,s.vy>=0||s.y>hoop?"너무 일찍 받았어요":"조금 늦었어요");return;}
    s.action="snag";s.lift=s.y;s.age=0;
    const error=d/width(s);
    s.done++;s.best=Math.max(s.done,s.best);
    const centered=d<.206;
    if(centered)s.perfect++;
    s.score+=Math.round(1216+96*s.done-413*error);
    tell(s,centered?"한가운데!":s.done+"연속!","ok",.445);
  }
  function step(s,i,dt){
    s.age+=dt;
    if(s.action==="toss"||s.action==="spill"){
      s.vy-=s.g*dt;s.y+=s.vy*dt;
      if(s.action==="toss"&&s.vy<0&&s.y<=.061)miss(s,"공을 놓쳤어요");
      if(s.action==="spill"&&s.age>.981){
        if(s.miss>=3)fail(s,"공을 세 번 놓쳤어요");
        s.action="ready";s.from=s.to=-1;s.y=0;
      }
      return;
    }
    if(s.action==="snag"){
      const u=clamp(s.age/.444);
      s.y=s.lift*(1-u)**2-.196*Math.sin(Math.PI*u);
      if(s.age>.525){
        if(s.done===7){s.score+=Math.round(19*(52-s.elapsed));win(s);}
        s.from=s.to;s.action="ready";
      }
    }
  }
  function hud(s){
    const flying=s.action==="toss",down=flying&&s.vy<0,inZone=down&&Math.abs(s.y-hoop)<=width(s);
    const cup=["작은 컵","꼬챙이","큰 컵"][1+(goals[s.done]??0)];
    return {label:"연속 받기",count:s.done+" / 7",metric:"다음 · "+cup,reading:"놓침 "+s.miss+" / 3",hot:s.miss===2,
      gauge:[s.y/3.62,(hoop-width(s))/3.62,(hoop+width(s))/3.62],
      cue:s.action==="spill"?"놓침":s.action==="snag"?"받았어요":inZone?"지금 탭해 받으세요":down?"고리를 보세요":flying?"올라가는 중":"탭해서 던지기"};
  }
  function build(k){
    const {main,group,mat,oval,ring,lathe,cylinder,m,timber,v}=k;
    const {vermilion,ink}=lacquerTable(k);
    const pine=timber(0xf9b969),gold=k.metal(0xffca65),cream=mat(0xfff0c1);
    const ken=group(),ball=group(),zone=group(),a=v(),b=v();
    lathe(ken,pine,0,0,0,[[0,-2.202],[.274,-2.272],[.356,-2.357],[.442,-2.358],[.427,-2.209],
      [.259,-2.072],[.236,-1.952],[.228,-1.532],[.31,-1.522],[.31,-1.414],[.216,-1.356],[.183,-.385],[.237,-.288],[.215,.152],[.172,.404],[.054,1.272],[0,1.293]]);
    cylinder(ken,ink,0,-1.832,0,.241,.439);
    for(let j=0;j<5;j++)ring(ken,vermilion,0,-1.99+.079*j,0,.24,.017);
    ring(ken,vermilion,0,.417,0,.167,.035);
    ring(ken,gold,0,-2.302,0,.427,.028);
    for(const d of [-1,1]){
      const cup=group(ken);
      cup.rotation.z=-d*Math.PI/2;
      const w=d===1?.556:.451;
      lathe(cup,pine,0,0,0,[[0,0],[.329,0],[.292,.275],[.302,.464],[w,.789],[w,.927],
        [w-.089,.933],[.192,.791],[0,.764]]);
      ring(cup,ink,0,.803,0,w,.036);
      ring(cup,gold,0,.84,0,w,.017);
      cylinder(cup,d===1?vermilion:ink,0,.448,0,.316,.125);
    }
    const cord=mooring(k,m.cream,.021);
    const peg=group(ken,0,-.219,.303);
    oval(peg,ink,0,0,0,.07);
    const spin=group(ball);
    lathe(spin,vermilion,0,0,0,[[0,-.327],[.127,-.359],[.173,-.57],[.212,-.61],
      ...Array.from({length:37},(_,j)=>{const t=-1.233+j*2.804/36;return [.649*Math.cos(t),.649*Math.sin(t)];})]);
    const knot=group(ball,.327,-.091,.551);
    oval(knot,cream,0,0,0,.055);
    ring(spin,cream,0,0,0,.641,.046);
    for(const d of [-1,1]){
      ring(spin,gold,0,.09*d,0,.645,.019);
      ring(spin,ink,0,.39*d,0,.524,.016);
    }
    ring(spin,cream,0,-.59,0,.218,.036);
    const light=lanternLight(k);
    const target=mat(0xfdb52c,.092,.329,{emissive:k.color(0xffb940)});
    ring(zone,target,0,0,0,1.156,.04);
    for(const d of [-1,1]){
      const fl=light(zone,0xffc342,1.615);fl.position.x=1.17*d;
      const p=oval(zone,cream,1.17*d,0,0,.079,.102,.079);
      p.rotation.z=d*Math.PI/4;
    }
    const stripe=[-1,1].map(d=>ring(zone,target,0,d,0,1.043,.013));
    const drift=group(),dashes=[];
    for(let j=0;j<8;j++)dashes.push(oval(drift,cream,0,0,0,.047-j*.004));
    return (s,t)=>{
      const idle=s.mode==="menu",air=s.action==="toss",miss=s.action==="spill",caught=s.action==="snag";
      const u=air?clamp(.5-s.vy/Math.sqrt(8*s.g*s.peak)):1;
      const q=clamp((u-.093)*1.574),turn=lerp(s.from,s.to,q*q*(3-2*q));
      const lift=air?.338*Math.sin(Math.PI*clamp(u*4)):caught?s.y:0;
      const spill=miss?clamp(s.age*2.489):0;
      const height=d=>d===0?1.659:d===1?1.366:1.432;
      const rest=2.526;
      ken.position.set(0,idle?2.379:rest+lift,0);
      ken.rotation.order="YXZ";
      ken.rotation.z=idle?-.471:turn*1.571;
      ken.rotation.y=idle?-.365:.368+.149*Math.sin(t*1.7);
      const bx=idle?-.656:air?Math.sin(Math.PI*u)**2*s.to*.722:-spill*1.969;
      const by=idle?4.492+.138*Math.sin(t*1.923):rest+lerp(height(s.from),height(s.to),q)+s.y;
      ball.position.set(bx,Math.max(.657,by),miss?.911*spill:0);
      spin.rotation.x=idle?.405:2*Math.PI*clamp(u*1.158)+spill*4.11;
      spin.rotation.z=idle?.325:Math.sin(Math.PI*u)*2.011*s.from+spill*3.414;
      knot.getWorldPosition(b);peg.getWorldPosition(a);
      cord.lay(a,b,Math.max(.125,2.674-(b.y-a.y)*.547));
      zone.position.y=rest+height(s.to)+hoop;
      zone.visible=air;stripe.forEach((r,j)=>r.position.y=(2*j-1)*width(s));
      target.emissiveIntensity=s.vy<0&&Math.abs(s.y-hoop)<width(s)?2.8:.916;
      drift.visible=air;
      dashes.forEach((p,j)=>p.position.set(bx,by-s.vy*.026*(j+1),-.044*j));
      k.burst(s,ball.position,.584);
      const back=Math.max(11.549,6.688/k.camera.aspect);
      if(idle)k.look(v(2.52,4.117,k.portrait?8.883:6.592),v(-.124,2.86,0),-.087,56);
      else k.look(v(1.631,5.839,back),v(0,3.989,0),0,53);
    };
  }
  function flat(c,s){
    c.fillStyle="#f4a631";c.fillRect(-1.024,.51,2.048,.266);c.fillRect(-.082,.733,.164,1.864);
    if(s.action==="toss")c.fillRect(-1.811,-hoop,3.622,.112);
    c.fillStyle="#db1923";c.beginPath();c.arc(0,-Math.max(-2.415,s.y),.527,0,6.284);c.fill();
  }
  return {init,step,event,hud,build,flat,limit:52,shadows:6,summary:s=>"최고 "+s.best+"연속 · 한가운데 "+s.perfect+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
