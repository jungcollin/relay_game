"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gem=(j,n)=>({x:[-.354,.722,-.672][j],z:[-.83,-.224,.739][j],vx:0,vz:0,
    state:"free",age:0,tone:(j+n)%4});
  const lot=(n,size)=>Array.from({length:size},(_,j)=>gem(j,n));
  function init(){return {sand:1,shake:0,tx:0,tz:0,power:0,batch:0,gems:lot(0,3),refill:0,overspeed:0,spill:0,tip:0};}
  function event(s,i,type){
    if(type==="move"&&i.held)s.power+=Math.hypot(i.dx,i.dy);
    if(type==="key"&&i.ax&&!i.ay)s.power+=.283;
  }
  function step(s,i,dt){
    if(s.refill){
      for(const g of s.gems)g.age+=dt;
      s.refill=Math.max(0,s.refill-dt);
      if(!s.refill){
        if(s.done>=8){s.score+=Math.round(97*(36-s.elapsed));win(s);return;}
        s.gems=lot(++s.batch,Math.min(3,8-s.done));
        s.sand=1;s.power=s.shake=s.tx=s.tz=s.tip=0;
      }
      return;
    }
    s.shake=approach(s.shake,s.power/dt,5.31);
    s.power=0;
    const ax=i.ax*.594+(i.held?(i.x-i.startX)*2.642:0);
    const az=i.ay*.594+(i.held?(i.y-i.startY)*3.336:0);
    s.tx=approach(s.tx,clamp(ax,-1,1),7.916);
    s.tz=approach(s.tz,clamp(az,-1,1),7.916);
    const fast=s.shake>2.739-.211*s.batch;
    const edge=Math.hypot(s.tx,s.tz);
    const clear=s.sand<.146;
    const risky=fast||(!clear&&edge>.817);
    s.overspeed=clamp(s.overspeed+dt*(risky?1:-1.313));
    s.spill=Math.max(0,s.spill-dt);
    if(!clear&&s.shake>.187)s.sand=clamp(s.sand-dt*.369*Math.min(1.2,s.shake));
    const pour=clear&&s.tx>.352&&s.tz>.313&&s.shake<.741;
    s.tip=approach(s.tip,+pour,5.912);
    if(s.shake>.67&&!s.cooldown&&!clear){s.feedback="slide";s.cooldown=.361;}
    for(const [j,g] of s.gems.entries()){
      if(g.state!=="free"){g.age+=dt;continue;}
      g.vx+=dt*(s.tx*10.416-5.712*g.x-4.066*g.vx+s.shake*Math.sin(j+s.elapsed*8.669));
      g.vz+=dt*(s.tz*10.416-5.712*g.z-4.066*g.vz+s.shake*Math.cos(j+s.elapsed*8.669));
      g.x+=g.vx*dt;g.z+=g.vz*dt;
      for(let n=0;n<j;n++){
        const b=s.gems[n];
        if(b.state!=="free")continue;
        const dx=g.x-b.x,dz=g.z-b.z,dist=Math.hypot(dx,dz);
        if(dist<.544&&dist>.0001){
          const scale=(.544-dist)/dist*.5;
          g.x+=dx*scale;g.z+=dz*scale;b.x-=dx*scale;b.z-=dz*scale;
        }
      }
      const r=Math.hypot(g.x,g.z);
      if(r>1.943){g.x*=1.943/r;g.z*=1.943/r;}
      if(!s.spill&&s.overspeed>.174){
        g.state="lost";s.spill=.517;s.miss++;
        if(s.miss>=4){fail(s,"보석 네 알이 튀어나갔어요");return;}
        tell(s,"천천히 흔들기","hit",.479);
      }else if(pour&&s.tip>.849&&g.x+g.z>1.192){
        g.state="caught";s.done++;s.score+=1065;
        tell(s,"보석 "+s.done+" / 8","ok",.411);
      }
    }
    if(s.gems.every(g=>g.state!=="free"))s.refill=.916;
  }
  function hud(s){
    const ready=s.sand<.146,hot=s.overspeed>.061;
    return {label:"모은 보석",count:s.done+" / 8",metric:ready?"기울기":"남은 모래 "+Math.round(s.sand*100)+"%",reading:"유실 "+s.miss+" / 4",hot,
      cue:s.refill?"주머니 확인":hot?"조금 천천히":ready?s.tip>.1?"유지하세요":"오른쪽 아래로 ↘":"좌우로 짧게 끌어 흔들기",
      gauge:ready?[s.tip,.849,1]:[s.sand,0,.146]};
  }
  function build(k){
    const {main,T,mat,metal,group,cylinder,lathe,ring,mesh,oval,rod,box,v,color,m}=k;
    const map=k.texture(sandMap),sand=mat(0xffdfa2,0,.921,{map,bumpMap:map,bumpScale:.029});
    const brass=metal(0xeab04f),timber=k.timber(0x87411f),silk=fabric(k),aqua=silk(0x137178);
    const iris=lanternLight(k);
    const earth=box(main,sand,0,-.521,0,65,1.036,27);earth.receiveShadow=true;
    map.repeat.set(2.5,2);
    const sieve=group(main),bowl=group(sieve);
    lathe(bowl,timber,0,0,0,[[2.163,-.188],[2.292,-.18],[2.39,.493],[2.396,.714],[2.327,.789],[2.254,.733],[2.152,-.188]],92);
    for(const y of [-.092,.568,.728]){
      const r=2.322+.138*y;
      ring(bowl,y===.568?m.bronze:brass,0,y,0,r,.039);
    }
    for(let j=0;j<20;j++){
      const a=j*.31416;
      oval(bowl,m.brass,2.342*Math.sin(a),.346,2.342*Math.cos(a),.062);
    }
    for(const d of [-1,1]){
      const h=k.path(bowl,timber,[[d*2.277,.266,-.531],[d*2.959,.541,-.411],[d*3.113,.531,0],[d*2.959,.541,.411],[d*2.277,.266,.531]],.124);
      h.castShadow=true;
      for(let j=-2;j<3;j++)oval(bowl,brass,d*3.083,.537,j*.095,.148,.14,.029);
    }
    for(let j=-17;j<=17;j++){
      const x=j*.12,a=Math.sqrt(2.18**2-x*x);
      rod(bowl,m.iron,[-a,.008,x],[a,.008,x],.019);
      rod(bowl,m.iron,[x,.029,-a],[x,.029,a],.018);
    }
    const dune=cylinder(bowl,sand,0,.366,0,2.259,1,2.161,90);
    const shadow=k.contact(main,0,0,-.62,6.886,5.685,.687);
    const pool=group(main,2.238,0,2.596);
    lathe(pool,aqua,0,0,0,[[0,0],[.887,.063],[1.096,.437],[.989,.844],[.8,1.113],[.931,1.309],[.796,1.317],[.699,1.107],[.678,.716],[0,.376]],66);
    ring(pool,brass,0,1.259,0,.911,.036);
    ring(pool,m.cream,0,1.041,0,.853,.056);
    const lip=ring(pool,brass,0,1.341,0,.824,.033);
    const aura=iris(pool,0x66ffee,2.894);aura.position.set(0,1.316,0);
    for(const d of [-1,1])k.path(pool,m.cream,[[.443,1.064,.749],[.434+d*.246,.834,.909],[.336+d*.291,.56,1.054]],.033);
    cylinder(pool,mat(0x1c1822),0,.972,0,.781,.186);
    for(let j=0;j<12;j++){
      const a=j*.524;
      oval(pool,brass,Math.sin(a)*1.093,.424,Math.cos(a)*1.093,.048);
    }
    const hues=[0x0fe5c1,0xce1250,0x4e58ff,0x722aca],stone=hues.map(c=>mat(c,.354,.118,{flatShading:true,emissive:color(c),emissiveIntensity:.133}));
    const cut=parent=>lathe(parent,stone[0],0,0,0,[[.02,-.253],[.328,.029],[.332,.084],[.178,.216],[0,.216]],8);
    const gems=Array.from({length:3},()=>{
      const gem=cut(main),sparkle=iris(gem,0xfffed9,.685);
      sparkle.position.set(.117,.161,.105);
      return {gem,sparkle};
    });
    const stash=Array.from({length:8},(_,j)=>{
      const crystal=cut(pool);crystal.material=stone[j%4];
      crystal.scale.setScalar(.694);
      crystal.position.set(Math.sin(j*2.4)*.196*Math.sqrt(j),1.12+j*.017,Math.cos(j*2.4)*.196*Math.sqrt(j));
      crystal.rotation.x=.275*j;return crystal;
    });
    const drifting=new Float32Array(3*529),dust=new T.BufferGeometry();
    dust.setAttribute("position",new T.BufferAttribute(drifting,3));
    const grains=new T.Points(dust,new T.PointsMaterial({color:0xfad472,size:.054}));
    grains.frustumCulled=false;main.add(grains);
    const patterns=Array.from({length:529},(_,j)=>[j*1.379,k.range(.184,1.975),k.random()]);
    const p=v(),base=v(),dest=v();
    k.sun.intensity=1.111;k.skyLight.intensity=.592;
    return (s,t)=>{
      const idle=s.mode==="menu",buzz=idle?.493:Math.min(1,s.shake*.711);
      const hop=k.reduced?0:buzz*.087*Math.sin(t*19.614);
      sieve.position.set(-.72+s.tx*.727,2.109+hop+s.tip*.531,-.503+s.tz*.751);
      sieve.rotation.set(.169+s.tz*.569,0,-.55*s.tx+hop*.333);
      shadow.position.x=sieve.position.x;
      shadow.position.z=sieve.position.z;
      const h=idle?.218:s.sand>.145?s.sand*.616:.077;
      dune.scale.y=h;dune.position.y=h*.5+.038;
      dune.visible=s.sand>.146||idle;
      const pouring=s.sand<.146;
      lip.scale.setScalar(pouring?1.093+.061*Math.sin(t*6):1);
      aura.material.opacity=pouring?.687:.098;
      sieve.updateWorldMatrix(true,true);
      gems.forEach(({gem,sparkle},j)=>{
        const g=s.gems[j];
        gem.visible=!!g&&g.age<.715;
        if(!gem.visible)return;
        const u=clamp(g.age/.715),gone=g.state==="lost";
        base.set(g.x,.29+Math.abs(hop)*1.731,g.z);bowl.localToWorld(base);
        dest.set(gone?-4.416:2.238,gone?0:1.121,gone?1.316:2.596);
        gem.position.lerpVectors(base,dest,u);gem.position.y+=Math.sin(Math.PI*u)*(gone?1.97:.621);
        gem.material=stone[g.tone];
        gem.rotation.set(-.338+u*5.418,t*.842*g.tone+g.vx,hop+.25*j);
        const size=idle?1.34:1-u*.373;
        gem.scale.setScalar(size);
        sparkle.material.opacity=(.535+.448*Math.sin(4.816*t+j*3))*clamp(1.315-h*2.51);
      });
      const collected=s.done-s.gems.filter(g=>g.state==="caught"&&g.age<.711).length;
      stash.forEach((o,j)=>o.visible=idle?j<4:j<collected);
      grains.visible=!!buzz&&dune.visible&&!k.reduced;
      if(grains.visible){
        for(let j=0;j<patterns.length;j++){
          const [a,r,q]=patterns[j],u=(t*1.435+q)%1;
          p.set(Math.cos(a)*r,0,Math.sin(a)*r);
          sieve.localToWorld(p);
          drifting[j*3]=p.x+u*.25*Math.cos(a*4);
          drifting[j*3+1]=p.y*(1-u*u);
          drifting[j*3+2]=p.z;
        }
        dust.attributes.position.needsUpdate=true;
      }
      k.burst(s,v(2.238,1.311,2.596),.415);
      const d=Math.max(11.071,8.671/k.camera.aspect);
      if(idle)k.look(v(2.716,7.382,k.portrait?13.753:7.319),v(-.043,1.65,.433),-.084,49);
      else k.look(v(0,1.217+d*.596,d*.803),v(0,1.217,.051),0,54);
    };
  }
  function flat(c,s){
    c.fillStyle="#88613e";c.beginPath();c.arc(s.tx-.5,s.tz-.5,2.374,0,6.284);c.fill();
    c.fillStyle="#e9c272";c.beginPath();c.arc(s.tx-.5,s.tz-.5,2.228*s.sand,0,6.284);c.fill();
    c.fillStyle="#0d595c";c.fillRect(1.401,2.018,1.817,1.348);
    for(const g of s.gems)if(g.state==="free"){
      c.fillStyle="#58fdc4";c.fillRect(g.x+s.tx-.72,g.z+s.tz-.82,.513,.596);
    }
  }
  return {init,step,event,hud,build,flat,limit:36,shadows:7,summary:s=>"모은 보석 "+s.done+"알 · 유실 "+s.miss+"알"};
})();
if(typeof module!=="undefined")module.exports=game;
