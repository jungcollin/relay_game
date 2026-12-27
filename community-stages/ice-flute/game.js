"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const notes=[262,294,330,392,440,523];
  const init=(seed=Math.floor(Math.random()*17101))=>({seed,target:2,covered:-1,age:0,time:2.913,held:0,
    width:.412,last:2,wave:0,perfect:0,success:false});
  function judge(s,reason){
    s.success=!reason;s.last=s.target;s.wave=s.held;s.covered=-1;s.held=0;
    if(reason){
      s.miss++;
      if(s.miss>=3)return fail(s,reason+" · 피리가 갈라졌어요");
      tell(s,reason+" · 균열 "+s.miss+"/3","miss",.618);
    }else{
      s.done++;
      const dis=Math.abs(s.time-s.age),perfect=dis<.097;
      if(perfect)s.perfect++;
      s.score+=Math.round(1187-dis*821);
      tell(s,perfect?"맑은 울림":"공명",notes[s.target],.614);
      if(s.done===7)return win(s);
    }
    s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
    s.target=(1+s.target+s.seed%5)%6;
    s.width=.408-.022*s.done;
    s.time=2.483-.129*s.done+((s.seed>>4)&15)*.049;
    s.age=-.648;
  }
  function event(s,i,type){
    if(s.age<0)return;
    if(type==="down"){
      const n=i.choice>=0?i.choice:i.hit??Math.round((i.y-.5)/.091+2.5);
      if(n<0||n>5||s.covered!==-1)return;
      if(n!==s.target)return judge(s,"다른 구멍");
      s.held=0;s.covered=n;s.feedback="switch";
    }
    if(type==="up"&&s.covered>=0)judge(s,s.held<.238?"조금 더 길게":
      s.age<s.time-s.width?"너무 일찍 놓았어요":null);
  }
  function step(s,i,dt){
    s.age+=dt;
    if(s.covered>=0){
      if(!i.held){s.covered=-1;s.held=0;}else s.held+=dt;
    }
    if(s.age>s.time+s.width)judge(s,s.covered>=0?"너무 늦었어요":"바람을 놓쳤어요");
  }
  function hud(s){
    const hot=s.age>=s.time-s.width&&s.held>=.238;
    return {label:"울림",count:s.done+" / 7",metric:"균열 "+s.miss+"/3",reading:Math.max(0,s.time-s.age).toFixed(1)+"초",
      cue:s.age<0?"다음 바람":hot?"지금 놓기":s.covered<0?(s.target+1)+"번 구멍 누르기":"금테까지 유지",hot,
      gauge:[clamp(s.age/(s.time+.633)),(s.time-s.width)/(s.time+.633),(s.time+s.width)/(s.time+.633)]};
  }
  function build(k){
    const {T,v,group,mat,main,lathe,oval,rod,ring,box,cylinder,m}=k;
    const glass=k.texture(glacierMap);
    glass.repeat.set(2,3.767);
    const crystal=mat(0xa3faff,.231,.139,{map:glass,bumpMap:glass,bumpScale:.027,emissive:0x0b3751});
    const bore=mat(0x071224,.061,.487),pipe=group(),wind=spindrift(k);
    const enamel=mat(0x184770,.29,.247),gold=k.metal(0xffca68,.224);
    const glow=new T.MeshBasicMaterial({color:0xffbf37});
    const blue=new T.MeshBasicMaterial({color:0x87e5ff});
    lathe(pipe,crystal,0,0,0,[[.356,-4.66],[.952,-4.66],[.982,-4.561],[.783,-4.382],[.672,-3.814],
      [.63,3.734],[.518,4.173],[.433,4.28],[.42,4.676],[.307,4.676],[.356,-4.66]]);
    for(const d of [-1,1]){
      const y=d*3.713;
      cylinder(pipe,enamel,0,y,0,.699,.44);
      for(let n=-2;n<=2;n++)ring(pipe,n===0?blue:gold,0,y+n*.108,0,.697,n%2?.018:.043);
      for(let n=0;n<16;n++){
        const a=Math.PI*n/8;
        const stud=group(pipe,.69*Math.cos(a),y,.69*Math.sin(a));
        stud.rotation.y=Math.PI/2-a;
        box(stud,gold,0,0,0,.157,.157,.053).rotation.z=.785;
        oval(stud,blue,0,0,.041,.052);
      }
    }
    ring(pipe,gold,0,-4.556,0,.937,.085);
    ring(pipe,gold,0,4.61,0,.424,.045);
    for(const d of [-1,1]){
      rod(pipe,gold,[d*.615,-3.461,.206],[d*.592,3.452,.206],.034);
      rod(pipe,blue,[d*.596,-3.461,.28],[d*.562,3.452,.28],.017);
    }
    const holes=notes.map((_,j)=>{
      const y=(2.5-j)*1.149;
      const root=group(pipe,0,y,.611-y*.005);
      root.rotation.x=1.571;
      cylinder(root,bore,0,.019,0,.298,.113);
      ring(root,gold,0,.047,0,.35,.066);
      ring(root,m.bronze,0,.093,0,.291,.022);
      const band=ring(root,glow,0,.117,0,.361,.036);
      const lid=group(root);
      cylinder(lid,gold,0,0,0,.289,.081,.326);
      cylinder(lid,enamel,0,.063,0,.249,.063);
      oval(lid,blue,0,.106,0,.162,.091,.162);
      const damage=group(root,0,.048,0);
      const crack=iceFractures(k,damage,9,.279,.319,0xff6e47);
      for(let l=0;l<=j;l++)oval(root,gold,.46,-.111,(l-j*.5)*.083,.033);
      return {root,lid,band,crack};
    });
    const pulse=ring(pipe,glow,0,0,1,1,.021);pulse.rotation.x=0;
    const back=new T.PointLight(0x32ddff,4.38,4);
    pipe.add(back);
    const sparks=Array.from({length:53},(_,j)=>oval(pipe,j%4?blue:glow,0,0,0,.019,.054,.019));
    const scars=new Set();
    function draw(s,t){
      const menu=s.mode==="menu",tall=k.portrait;
      pipe.rotation.set(menu?-.246:0,menu?-.264:0,menu?(tall?-.376:-1.134):tall?0:-1.571);
      if(s.miss===0)scars.clear();
      if(s.impact&&!s.success)scars.add(s.last);
      const j=menu?2:s.age<0||s.mode!=="running"?s.last:s.target;
      const y=holes[j].root.position.y;
      const active=s.covered===j,ready=active&&s.age>=s.time-s.width&&s.held>=.238;
      glow.color.setHex(ready?0x32ffce:s.age<0&&!s.success?0xff3915:0xffab12);
      back.position.set(-.432,y,1.458);
      back.color.copy(glow.color);
      holes.forEach(({lid,band,crack},l)=>{
        band.visible=l===j;
        lid.visible=l===s.covered;
        lid.position.y=.105+.431*clamp(1-s.held*7.331);
        crack(scars.has(l)?1:0);
      });
      const r=menu?.789:.361+Math.max(0,s.time-s.age-s.width)*.51;
      pulse.position.y=y;pulse.visible=menu||s.age>=0;
      pulse.scale.set(r,r,1);
      for(let l=0;l<sparks.length;l++){
        const u=(l*.371+t*.507)%1,a=l*2.493+t*2.174;
        const len=(1-u)*(active?2.01:1.378);
        sparks[l].position.set(len*Math.sin(a),y+len*Math.cos(a),.92+len*.651);
        sparks[l].rotation.z=-a;
        sparks[l].visible=!k.reduced&&s.age>=0;
      }
      wind(t,0,0,0);
      const z=menu?(tall?9.546:7.213):tall?15.031:Math.max(8.187,12.731/k.camera.aspect);
      k.look(v(0,0,z),v(),0,48);
      if(s.impact)k.burst(s,holes[s.last].root.getWorldPosition(v()),.481);
    }
    draw.cursor=(_,y)=>k.screen(holes[Math.round((y-.5)/.091+2.5)].root.getWorldPosition(v()));
    draw.pick=(x,y)=>{
      let h=-1;
      for(let j=0;j<6;j++){
        const p=holes[j].root.getWorldPosition(v()).project(k.camera);
        if(Math.hypot((p.x-x*2+1)*k.camera.aspect,p.y+y*2-1)<(k.portrait?.102:.179))h=j;
      }
      return h;
    };
    return draw;
  }
  flat.cursor=(x,y)=>[0,(2.5-Math.round((y-.5)/.091+2.5))*2];
  function flat(c,s){
    c.fillStyle="#609abb";c.fillRect(-1.46,-6.613,2.92,13.226);
    for(let j=0;j<6;j++){
      c.beginPath();c.arc(0,(j-2.5)*2,.78,0,7);
      c.fillStyle=j===s.covered?"white":j===s.target?"#ffb510":"#091c48";c.fill();
    }
  }
  return {init,step,event,hud,build,flat,limit:34,shadows:7,night:true,sparks:0x6afffe,
    hotkeys:Object.fromEntries(notes.map((_,j)=>["Digit"+(j+1),j])),pickFlat:(x,y)=>Math.round(2.5-y*.5),
    summary:s=>"공명 "+s.done+"회 · 맑은 울림 "+s.perfect+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
