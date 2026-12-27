"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const charts=[
    [[-4.79,3.56],[-1.748,3.56],[2.919,1.585],[-2.896,-.074],[2.655,-2.187],[-1.341,-3.967]],
    [[4.663,2.817],[2.131,3.754],[-3.139,2.461],[2.685,-1.475],[-2.771,-3.118],[1.481,-4.136]],
    [[-4.53,2.621],[-2.752,1.345],[1.566,3.711],[3.098,-2.826],[-3.263,-1.885],[.514,-4.187]]
  ];
  const starts=[.826,-.657,.553,-.767,-.748,.766,-.861,.68,.867,-.615,-.896,.762];
  const points=s=>charts[Math.min(2,Math.floor(s.done/4))];
  const active=s=>1+Math.min(11,s.done)%4;
  const bearing=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]);
  function init(){return {deflect:starts[0],turn:starts[0],charge:0,leak:0,focus:0};}
  function event(s,i,type){
    if(type==="move"&&s.cooldown===0)s.turn=clamp(s.turn+i.dx*2.051,-1.229,1.229);
  }
  function trace(s){
    const chart=points(s),n=active(s),p=chart[n],q=chart[n+1];
    const angle=bearing(p,q);
    const a=angle+s.deflect;
    const d=Math.hypot(q[0]-p[0],q[1]-p[1]);
    const good=Math.abs(Math.sin(s.deflect))*d<.496;
    const rift=angle+Math.sign(starts[Math.min(11,s.done)])*.449;
    const risk=Math.abs(a-rift)<.188;
    const place=(t,r)=>[p[0]+Math.cos(t)*r,p[1]+Math.sin(t)*r];
    return {p,q,a,good,risk,voidPos:place(rift,d*.61),end:place(a,good?d:risk?d*.61:7.745)};
  }
  function step(s,i,dt){
    if(s.cooldown)return;
    s.turn=clamp(s.turn+i.ax*1.113*dt,-1.229,1.229);
    s.deflect=approach(s.deflect,s.turn,12.816);
    const ray=trace(s);
    s.leak=clamp(s.leak+dt*(ray.risk?.914:-.586));
    if(s.leak===1){
      s.leak=0;s.miss++;s.deflect=s.turn=starts[s.done];
      tell(s,"공허 누출 "+s.miss+"/3","miss",.756);
      if(s.miss===3)fail(s,"별빛을 모두 잃었어요");
      return;
    }
    s.charge=clamp(s.charge+dt*(ray.good?1.394:-2.319));
    if(s.charge===1){
      const precise=Math.abs(s.deflect)<.031;
      s.done++;s.score+=precise?547:332;
      if(precise)s.focus++;
      s.charge=0;s.leak=0;
      s.turn=s.deflect=starts[s.done]||0;
      if(s.done===12){s.score+=Math.round((40-s.elapsed)*36);return win(s);}
      s.cooldown=s.done%4?.219:.654;
      tell(s,s.done%4?"광로 연결":"성소 점등","ok",s.cooldown+.194);
    }
  }
  function hud(s){
    const {good,risk}=trace(s);
    return {label:"성소",count:Math.floor(s.done/4)+" / 3",metric:"프리즘 "+active(s)+" · 누출 "+s.miss+"/3",
      reading:risk?"공허 "+Math.round(s.leak*100)+"%":Math.round(s.charge*100)+"%",
      cue:good?"고정 · 충전 중":(risk?"공허 위험　":"")+(s.deflect>0?"← 왼쪽으로 회전":"오른쪽으로 회전 →"),
      hot:risk,gauge:risk?[s.leak]:[.5+s.deflect*.398,.465,.535]};
  }
  function build(k){
    const {T,v,main,mat,metal,m,group,ring,box,oval,cylinder,mesh}=k;
    const light=color=>new T.MeshBasicMaterial({color});
    const blue=light(0x8eeeff),gold=light(0xffdd57),green=light(0x6fffad),red=light(0xff3257);
    const ink=mat(0x1b2d55,.31,.195),silver=metal(0xc8c6fc);
    const dock=group();
    const orbits=group(dock,0,-1.323,0);
    for(const r of [3.454,4.761,5.204]){
      ring(orbits,silver,0,0,0,r,.026);
    }
    for(let n=0;n<36;n++){
      const a=Math.PI*n/18;
      box(orbits,n%3?m.brass:silver,Math.cos(a)*5,-.024,Math.sin(a)*5,n%3?.182:.491,.073,.064).rotation.y=-a;
    }
    const dust=Array.from({length:350},()=>{
      const a=k.range(0,6.283),r=k.range(5.942,16.881),size=k.range(.014,.062);
      return [Math.cos(a)*r,k.range(-3,1),Math.sin(a)*r,size,size,size];
    });
    k.instances(new T.OctahedronGeometry(),blue,dust);
    const gates=charts[0].map((_,n)=>{
      const root=group(dock);
      cylinder(root,ink,0,-.623,0,.721,.694,.323,8);
      ring(root,m.brass,0,-.477,0,.613,.051);
      const halo=ring(root,blue,0,-.223,0,.722,.047);
      const marker=ring(root,gold,0,-.196,0,.938,.045);
      let glass;
      if(n===0||n===5){
        glass=mesh(root,n?gold:blue,new T.OctahedronGeometry(.561));
        glass.scale.y=1.617;
        for(let d of [-1,1])ring(root,m.brass,0,0,0,.661,.037).rotation.set(0,d*.749,.455);
      }else{
        glass=prism(k,root,.624,.673);
        box(glass,blue,0,.351,-.292,1.017,.039,.069);
      }
      return {root,glass,halo,marker};
    });
    const rays=[0xffeea5,0x72ecff,0x87ffbc,0xf2aaff,0xffe164].map(color=>lightRay(k,color,.051));
    const eye=group(main);
    oval(eye,light(0x090418),0,0,0,.424);
    ring(eye,red,0,0,0,.411,.064);
    const disc=ring(eye,red,0,.063,0,.568,.043,4.582);
    disc.rotation.x=1.263;
    const aim=oval(main,green,0,0,0,.174);
    const pos=([x,z],y=0)=>v(x,y,z);
    const ticks=Array.from({length:16},()=>box(main,green,0,0,0,.083,.066,.196));
    return (s,t)=>{
      const idle=s.mode==="menu";
      const state=idle?{done:3,deflect:.008}:s;
      const list=points(state),n=active(state),at=trace(state);
      k.look(v(idle?-3.241:0,Math.max(idle?11.411:13.784,11.541/k.camera.aspect),idle?8.182:4.532),v(0,-.237,.728));
      const spin=k.reduced?0:t;
      orbits.rotation.y=spin*.046;
      gates.forEach(({root,glass,halo,marker},j)=>{
        root.position.copy(pos(list[j]));
        halo.material=j<n?green:j===n?gold:blue;
        marker.visible=j===n+1&&!idle;
        marker.scale.setScalar(1+.054*Math.sin(spin*4.55));
        if(j===0||j===5)glass.rotation.y=spin*.772;
        else {
          const incident=bearing(list[j-1],list[j]);
          const reflected=bearing(list[j],list[j+1])+(j<n?0:j===n?state.deflect:starts[j-1]);
          glass.rotation.y=-(incident+reflected)*.5;
        }
      });
      const target=pos(at.end);
      rays.forEach((paint,j)=>paint(pos(list[j]),j===n?target:pos(list[j+1]),j<=n?1:0));
      eye.rotation.y=spin*3.147;
      eye.visible=!idle;
      eye.position.copy(pos(at.voidPos,.236));
      eye.scale.setScalar(at.risk?1+s.leak*.616:1);
      aim.position.copy(target);
      aim.material=at.risk?red:at.good?green:gold;
      ticks.forEach((tick,j)=>{
        tick.visible=j/16<s.charge;
        const a=Math.PI*j/8;
        tick.position.copy(pos(at.q,.053)).add(v(.91*Math.sin(a),0,-.91*Math.cos(a)));
        tick.rotation.y=-a;
      });
      k.burst(s,pos(at.p),.371);
    };
  }
  function flat(c,s){
    const list=points(s),n=active(s),at=trace(s);
    c.lineWidth=.084;c.strokeStyle="#7cecff";c.beginPath();c.moveTo(...list[0]);
    for(let j=1;j<=n;j++)c.lineTo(...list[j]);
    c.lineTo(...at.end);c.stroke();
    list.forEach(([x,z],j)=>{
      c.fillStyle=j===n+1?"#ffce57":"#96ffe8";c.fillRect(x-.326,z-.326,.652,.652);
    });
    c.fillStyle="#fc334d";c.beginPath();c.arc(...at.voidPos,.511,0,Math.PI*2);c.fill();
  }
  return {init,event,step,hud,trace,build,flat,limit:40,night:true,shadows:10,
    summary:s=>"정밀 반사 "+s.focus+"회 · 누출 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
