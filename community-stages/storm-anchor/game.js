"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const rocks=[[-2.637,10.765],[3.496,14.167],[-3.276,16.74],[2.786,11.773]];
  const target=s=>rocks[Math.min(3,s.done)];
  const radius=s=>1.39-s.done*.139;
  function launch(s){
    const t=s.elapsed;
    const list=.787*Math.sin(t*1.817)+.436*Math.sin(t*3.141);
    const pitch=.918*Math.cos(t*1.676);
    const wind=.956*Math.sin(.783*t)+.206*Math.cos(t*2.121);
    return {x:s.aim+list+wind,z:s.range+pitch,y:1.945+.243*list,
      time:1.197+s.range*.054,list,pitch};
  }
  const init=()=>({aim:0,range:7.977,phaseName:"aim",drift:.113,flight:0,cast:null,wait:0,best:9});
  function event(s,i,type){
    if(s.phaseName!=="aim")return;
    if(type==="move"&&i.drag){
      s.aim=clamp((i.x-i.startX)*18.536,-6.035,6.035);
      s.range=clamp(7.221+(i.startY-i.y)*32.114,6.62,18.99);
    }
    if(type==="up"&&(i.key||i.drag)){
      s.phaseName="cast";s.cast=launch(s);s.flight=0;s.feedback="slide";
    }
  }
  function step(s,i,dt){
    s.drift=clamp(s.drift+dt*(s.phaseName==="pull"&&s.hit?-.122:.024+.009*Math.sin(s.elapsed*1.6)));
    if(s.drift>=1)return fail(s,"배가 암초에 밀려왔어요");
    if(s.phaseName==="aim"){
      s.aim=clamp(s.aim+dt*i.ax*3.864,-6.035,6.035);
      s.range=clamp(s.range-dt*i.ay*4.687,6.62,18.99);
    }else if(s.phaseName==="cast"){
      s.flight=clamp(s.flight+dt/s.cast.time);
      if(s.flight<1)return;
      const [x,z]=target(s);
      const distance=Math.hypot(x-s.cast.x,z-s.cast.z);
      s.hit=distance<=radius(s);s.phaseName="pull";s.wait=s.hit?3.034:1.661;
      if(s.hit){
        s.best=Math.min(s.best,distance);s.score+=Math.round(1887-686*distance);
        tell(s,"닻 고정","ok",1.476);
      }else{
        s.drift+=.236;s.miss++;
        tell(s,"빗나감 · 표류 증가","miss",.884);
      }
    }else if((s.wait-=dt)<=0){
      if(s.hit&&++s.done===4)return win(s);
      s.phaseName="aim";s.aim=0;s.range=7.977;s.cast=null;
    }
  }
  function hud(s){
    const p=launch(s),[x,z]=target(s),ok=Math.hypot(p.x-x,p.z-z)<=radius(s);
    const cue=s.phaseName==="pull"?(s.hit?"배를 끌어당기는 중":"닻 회수 중"):s.phaseName==="cast"?"투하":
      ok?"지금 놓으세요":Math.abs(p.z-z)>1.022?(p.z<z?"위로 끌어 멀리":"아래로 끌어 가까이"):(p.x>x?"왼쪽 조준":"오른쪽 조준");
    return {label:"닻 고정",count:s.done+" / 4",cue,hot:s.phaseName==="aim"&&ok,
      metric:"표류 "+Math.round(s.drift*100)+"%",reading:"목표 "+z.toFixed(1)+" m",gauge:[s.drift]};
  }
  function build(k){
    const {T,v,m,group,mat,cylinder,ring,mesh,oval,rod,path,box}=k;
    const sea=squall(k),gold=k.metal(0xeb9831,.243);
    const amber=mat(0xf3a02a,.198,.344,{emissive:k.color(0xd24005),emissiveIntensity:.874});
    const beacon=new T.MeshBasicMaterial({color:0xffe357});
    const steel=k.metal(0x73808b);
    const dark=mat(0x242425,.113,.763,{map:k.texture(graniteMap)});
    const deck=group();
    const prow=buildHull(k,[[-3,2.376,-1.542,.934],[1.2,2.324,-1.414,.97],[3.347,1.123,-.618,1.144],
      [4.27,.054,-.349,1.226]],{color:0x085262,accent:0xe6ae57,rim:gold,beam:.035});
    deck.add(prow);prow.position.z=4.27;
    const reel=winch(k,deck,0,1.161,1.307,amber);
    for(const d of [-1,1]){
      railing(k,deck,[[d*2.324,1.02,4.834],[d*2.306,.994,3.076],[d*1.671,1.113,1.788],[d*.557,1.193,.436]],.674,m.brass);
      const lamp=group(deck,.608*d,1.127,.468);
      cylinder(lamp,m.iron,0,.396,0,.046,.756);
      cylinder(lamp,gold,0,.771,0,.133,.096);
      cylinder(lamp,beacon,0,.911,0,.095,.274);
      cylinder(lamp,steel,0,1.083,0,.032,.108,.149);
      for(let n=0;n<8;n++)ring(deck,m.cream,d*1.069,1.131+n*.048,2.091,.294,.028);
    }
    const anchor=group();
    cylinder(anchor,gold,0,.089,0,.087,1.089,.067);
    ring(anchor,gold,0,.774,0,.147,.041).rotation.x=0;
    ring(anchor,steel,0,.937,0,.087,.023).rotation.z=1.571;
    rod(anchor,m.iron,[-.418,.418,0],[.418,.418,0],.051);
    for(const d of [-1,1]){
      rod(anchor,gold,[d*.035,.418,0],[d*.371,.418,0],.066);
      oval(anchor,m.steel,d*.416,.418,0,.081);
      path(anchor,gold,[[0,-.392,0],[d*.237,-.323,0],[d*.441,-.138,0],[d*.568,.089,0]],.068);
      const tip=mesh(anchor,gold,new T.ConeGeometry(.157,.339,4),d*.574,.097,0);
      tip.rotation.z=-d*.128;
      cylinder(anchor,m.steel,0,.546,0,.096,.056);
    }
    oval(anchor,m.brass,0,-.39,0,.137,.109,.087);
    const cable=sea.cable(m.cream,.024);
    const aim=group(),landing=ring(aim,beacon,0,0,0,.529,.038);
    const outline=ring(aim,m.coal,0,0,0,.607,.021);
    const beads=Array.from({length:21},()=>oval(aim,beacon,0,0,0,.053));
    const targetRing=group();
    const rim=ring(targetRing,amber,0,1.262,0,1,.161);
    ring(targetRing,beacon,0,1.303,0,1,.064);
    const pointer=mesh(targetRing,beacon,new T.ConeGeometry(.321,.618,6),0,2.682,0);
    pointer.rotation.x=Math.PI;
    for(let n=0;n<17;n++){
      const a=n*2.4;
      const b=mesh(targetRing,dark,new T.DodecahedronGeometry(1,0),1.356*Math.cos(a),.069,1.316*Math.sin(a));
      b.rotation.set(.1,n,.36);b.scale.set(.463,.956,.59);
    }
    for(let n=0;n<8;n++){
      const a=n*Math.PI/4;
      cylinder(targetRing,steel,Math.sin(a),.651,Math.cos(a),.081,1.466);
    }
    const lamp=new T.PointLight(0xffb13d,1.448,4.124);
    lamp.position.set(-.591,2.842,.311);
    deck.add(lamp);
    const splash=sprayEmitter(k,154);
    const breakers=[-1,1].map(d=>{
      const b=group();
      for(let n=0;n<8;n++){
        const r=mesh(b,dark,new T.DodecahedronGeometry(1,0),d*k.range(.031,3.476),-.236,-k.range(3,21));
        r.rotation.y=n;r.scale.set(k.range(.728,1.857),k.range(1.063,3.764),1.988);
      }
      return {b,d};
    });
    const wheel=v(),rope=v();
    return(s,t)=>{
      const menu=s.mode==="menu",p=s.cast||launch(s),[x,z]=target(s);
      const time=k.reduced?0:t;
      sea.storm(t);
      const swell=launch(s);
      deck.rotation.set(-.071*swell.pitch,.033*swell.list,-.129*swell.list,"XYZ");
      deck.position.y=.172*Math.sin(time*2.375);
      for(const {b,d} of breakers)b.position.x=d*(13.641-8.084*s.drift);
      targetRing.position.set(x,.041*Math.cos(time*2.719),-z);
      targetRing.scale.setScalar(radius(s));
      pointer.position.y=2.631+.173*Math.sin(time*4.553);
      targetRing.visible=!menu;
      const hit=Math.hypot(p.x-x,p.z-z)<radius(s);
      beacon.color.set(hit?0x68ffc1:0xffcf22);
      const progress=s.phaseName==="cast"?s.flight:s.phaseName==="pull"?s.hit?1:s.wait/1.661:0;
      const foot=v(0,p.y,0);
      function flight(u){
        const y=lerp(foot.y,rim.position.y*radius(s)+.174,u)+4.905*p.time*p.time*u*(1-u);
        return k.point(p.x*u,y,p.z*u);
      }
      anchor.position.copy(flight(progress));
      anchor.rotation.set(-.174*progress,menu?-.154+.103*Math.cos(time):.071,-.05*Math.sin(time*3.771)+progress*Math.PI*2);
      anchor.scale.setScalar(menu?1.132:progress*.462+.739);
      anchor.updateMatrixWorld(true);deck.updateMatrixWorld(true);
      reel.rotation.x=progress*23.146;
      cable.lay(deck.localToWorld(wheel.set(0,1.842,.897)),anchor.localToWorld(rope.set(0,.977,0)),s.hit&&progress===1?.276:.411);
      aim.visible=!menu&&s.phaseName==="aim";
      if(aim.visible){
        beads.forEach((b,n)=>b.position.copy(flight((n+1)/22)));
        landing.position.copy(flight(1));outline.position.copy(landing.position);
      }
      splash(t,p.x,.884,p.z,.39,1.133,s.phaseName==="pull"?clamp(1+(s.wait-(s.hit?3.034:1.661))*1.644)*1.819:0);
      if(menu){
        const back=Math.max(4.163,2.693/k.camera.aspect);
        k.look(v(-back*.402,p.y+.451,-back*.912),foot.clone().add(v(0,.243,0)),0,37);
      }else{
        const b=k.portrait?7.738:5.164;
        k.look(v(0,6.413+.23*swell.pitch,b),v(p.x*.292,1.374,-7.072),-.047*swell.list,61);
      }
    };
  }
  function flat(c,s){
    const [x,z]=target(s),l=launch(s);
    c.fillStyle="#09334a";c.fillRect(-12,-12,24,24);
    function loop(a,b,r,h){
      c.strokeStyle=h;c.lineWidth=.161;c.beginPath();c.arc(.671*a,6.172-b*.71,r,0,7);c.stroke();
    }
    loop(x,z,radius(s)*.67,"#fc2");loop(l.x,l.z,.32,"#fff");
    if(s.cast)loop(s.cast.x*s.flight,s.cast.z*s.flight,.332,"#ff8d31");
  }
  return {init,step,event,hud,build,flat,launch,target,limit:67,shadows:19,horizon:.584,night:true,
    summary:s=>"닻 네 곳 고정 · 최소 오차 "+s.best.toFixed(2)+" m"};
})();
if(typeof module!=="undefined")module.exports=game;
