"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gusts=[7.93,17.63,26.486,34.594,42.661,50.3];
  const target=t=>[.5+.289*Math.sin(t*.397-1.086)+.041*Math.sin(t*.987),
    .329+.064*Math.cos(t*.763+.21)+.019*Math.sin(t*1.128)];
  function init(){
    return {x:.5,y:.389,tx:.5,ty:.389,wind:6,gust:false,warning:8,stow:0,strain:0,lock:0,signal:0,
      ax:0,ay:0,safe:0,holdX:0,holdY:0};
  }
  function event(s,i,type){
    if(type==="down"&&i.choice<0&&!i.key){
      s.holdX=i.y>.525?s.x-i.x:0;
      s.holdY=i.y>.525?s.y-i.y:0;
    }
  }
  function step(s,i,dt){
    const t=s.elapsed,stowing=i.held&&(i.choice===0||i.key);
    if(i.held&&!stowing){
      s.tx=i.x+s.holdX;s.ty=i.y+s.holdY;
    }
    s.tx=clamp(s.tx+i.ax*.379*dt,.094,.906);
    s.ty=clamp(s.ty+i.ay*.243*dt,.207,.525);
    s.ax=approach(s.ax,clamp((s.tx-s.x)*7,-.585,.585),13.3);
    s.ay=approach(s.ay,clamp((s.ty-s.y)*7,-.438,.438),13.3);
    s.x+=s.ax*dt;s.y+=s.ay*dt;
    s.stow=clamp(s.stow+dt*(stowing?1.654:-1.927));
    const gust=gusts.find(n=>t<n+2.13);
    const eta=(gust??60)-t;
    s.warning=eta;
    const prev=s.gust;
    s.gust=eta<=0;
    if(prev&&!s.gust){s.safe++;tell(s,"돌풍 통과","ok",.71);}
    s.wind=6.7+2.43*Math.sin(1.52*t)+1.591*Math.sin(3.17*t)+
      (s.gust?18+3.78*Math.sin(-eta*1.47):clamp(1-eta*.5)*6.273);
    s.strain=clamp(s.strain+dt*(s.gust?1.239-1.641*s.stow:-.351));
    if(s.strain>=1)return fail(s,"돌풍에 접시가 꺾였어요");
    const [x,y]=target(t);
    const error=Math.hypot(s.x-x,(s.y-y)*1.43);
    s.signal=clamp(1-(error/.088)**2)*(1-s.stow);
    const isLocked=s.signal>.52&&!s.gust;
    s.lock+=isLocked?dt*s.signal:0;
    s.done=Math.floor(s.lock);
    s.score=Math.round(412*s.lock+231*s.safe);
    if(s.lock>=21.5)win(s);
  }
  function hud(s){
    const warning=s.warning<2.1;
    const cue=warning?(s.stow>.79?"바람이 잦아들 때까지 유지":s.gust?"‘접기’를 꾹 누르세요":"돌풍 "+s.warning.toFixed(1)+"초 전 · 접기 꾹 누르기"):
      s.stow>.16?"손을 떼고 다시 추적":s.signal>.52?"수신 중 · 위성을 따라가세요":"위성까지 조준선을 끌어가세요";
    return {label:"수신 목표 21.5초",count:s.lock.toFixed(1)+" s",cue,hot:warning,active:s.stow>.514?0:-1,
      metric:"풍속 "+Math.round(s.wind)+" m/s",reading:warning?"접힘 "+Math.round(100*s.stow)+"%":"신호 "+Math.round(s.signal*100)+"%",
      gauge:warning?[s.stow,.75,1]:[s.signal,.52,1]};
  }
  function build(k){
    const {T,m,mat,metal,box,rod,cylinder,ring,oval,group,color,v,range}=k;
    const light=starGlow(k),{coordinate,aim}=finder(k);
    const enamel=mat(0xeee9df,.19,.38),edge=metal(0x82929e,.51);
    const white=mat(0xf4f6ef,.08,.514),red=mat(0xd94a25,.156,.503);
    const base=group(),stand=group(base),turn=group(stand);
    const dish=group(turn),bowl=group(dish,0,.368,0);
    const diode=mat(0xaf2112,.087,.272,{emissive:color(0xe92817)});
    cylinder(stand,m.iron,0,-2.196,0,.561,2.415,1.259,12);
    cylinder(stand,white,0,-2.035,0,.606,2.073,1.196,12);
    for(let n=0;n<3;n++)ring(stand,m.iron,0,-2.759+n*.74,0,1.152-n*.201,.029);
    cylinder(stand,edge,0,-.961,0,.85,.221,.695);
    cylinder(turn,enamel,0,-.771,0,.743,.194,.791);
    ring(turn,m.iron,0,-.869,0,.764,.047);
    k.bolts(turn,.678,-.67,18,m.iron);
    for(const d of [-1,1]){
      box(turn,edge,d*.504,-.286,0,.253,.796,.553,.044);
      cylinder(turn,white,d*.504,-.025,0,.285,.297).rotation.z=Math.PI/2;
      cylinder(turn,red,d*.654,-.025,0,.175,.025).rotation.z=Math.PI/2;
      box(stand,edge,d*.623,-1.834,.61,.623,.501,.61,.038);
      for(let n=0;n<8;n++)box(stand,m.iron,d*.623,-1.99+n*.043,.918,.438,.02,.024);
      rod(stand,m.steel,[d*.114,-1.159,.647],[d*.114,-3.139,1.321],.023);
    }
    for(let n=0;n<13;n++)rod(stand,edge,[-.134,-1.24-n*.156,.683+n*.051],[.134,-1.24-n*.156,.683+n*.051],.018);
    ring(stand,m.steel,0,-1.154,0,1.157,.024);
    ring(stand,m.iron,0,-1.469,0,1.157,.054);
    for(let j=0;j<15;j++){
      const a=2*j*Math.PI/15;
      cylinder(stand,m.steel,Math.cos(a)*1.156,-1.31,Math.sin(a)*1.156,.023,.32);
    }
    cylinder(dish,edge,0,0,0,.29,1.421,.26).rotation.z=Math.PI/2;
    cylinder(bowl,m.iron,0,-.214,0,.552,.322,.381);
    const parabola=r=>r*r*.147;
    const profile=Array.from({length:23},(_,n)=>[n*.1,parabola(n*.1)]);
    k.lathe(bowl,white,0,0,0,profile,80);
    k.lathe(bowl,enamel,0,-.044,0,profile.slice().reverse(),80);
    for(const r of [.717,1.392,1.941,2.2]){
      ring(bowl,edge,0,parabola(r)-.112,0,r,.042);
      ring(bowl,edge,0,parabola(r)+.001,0,r,r>2?.036:.01);
    }
    for(let n=0;n<24;n++){
      const rib=group(bowl);rib.rotation.y=n*Math.PI/12;
      rod(rib,enamel,[.389,-.239,0],[2.182,.624,0],.029);
      for(let j=0;j<4;j++){
        const r=.443+j*.435;
        rod(rib,edge,[r,parabola(r),0],[r+.435,parabola(r+.435),0],.008);
        rod(rib,edge,[r,parabola(r)-.094,0],[r+.411,-.239+(r+.022)*.481,0],.022);
      }
      if(n%6===0){
        rod(rib,m.steel,[1.81,.479,0],[.079,1.838,0],.036);
        rod(rib,red,[.567,1.45,0],[.079,1.838,0],.043);
        oval(rib,diode,2.2,.726,0,.046);
      }
    }
    cylinder(bowl,m.iron,0,1.666,0,.097,.536,.228);
    cylinder(bowl,white,0,1.821,0,.206,.346,.173);
    cylinder(bowl,red,0,2.034,0,.139,.119,.193);
    batchRigid(stand,{moving:[turn]});
    batchRigid(bowl);
    const lamp=light(bowl,0xff341c,.726);
    lamp.position.set(0,2.189,0);oval(bowl,diode,0,2.131,0,.064);
    const satellite=group(),panel=mat(0x1d3f71,.32,.293),foil=metal(0xffbd65);
    box(satellite,foil,0,0,0,.518,.518,.624,.041);
    rod(satellite,edge,[-1,0,0],[1,0,0],.028);
    for(const d of [-1,1]){
      const wing=group(satellite,1.039*d,0,0);
      box(wing,enamel,0,0,0,1.163,.677,.042);
      for(let j=-2;j<=2;j++)for(const z of [-1,1])box(wing,panel,j*.225,z*.156,.049,.208,.286,.014);
    }
    batchRigid(satellite);
    const glint=light(satellite,0xffcd7a,3.92);glint.position.z=.511;
    const signal=group();
    const radio=new T.MeshBasicMaterial({color:color(0x68fff4),transparent:true,depthWrite:false});
    for(let n=0;n<4;n++)ring(signal,radio.clone(),0,0,0,1,.022).rotation.x=0;
    const dust=[];
    for(let j=0;j<144;j++)dust.push([range(-18,18),range(-5,3.55),range(3,16),range(.17,.706),.009,.009,0xf6c897]);
    const streaks=k.instances(new T.BoxGeometry(),new T.MeshBasicMaterial({transparent:true,depthWrite:false}),dust);
    k.rim.color.copy(color(0xff9155));k.rim.intensity=1.872;
    k.sun.color.copy(color(0xffe5d7));k.sun.intensity=1.188;
    return(s,t)=>{
      const menu=s.mode==="menu",time=k.reduced?0:t;
      const d=Math.max(10.326,6.163/k.camera.aspect);
      const [x,y]=target(s.elapsed);
      const basePos=coordinate(.5,k.portrait?.668:.727,d);
      base.position.copy(basePos);
      turn.rotation.y=menu?-2.45+Math.sin(time*.41)*.29:-(s.x-.5)*2.768;
      dish.rotation.x=lerp(menu?-.84:-(.937+(s.y-.314)*1.76),-.023,s.stow);
      dish.rotation.z=k.reduced?0:s.strain*Math.sin(41*t)*.117;
      lamp.material.opacity=s.warning<2.1?1:.549+.379*Math.cos(time*4);
      const vis=s.mode==="running";
      satellite.visible=vis;satellite.position.copy(coordinate(x,y));
      const scale=Math.min(1.381,k.camera.aspect*1.421);
      satellite.scale.setScalar(scale);satellite.rotation.z=-.443+.226*Math.sin(time*.73);
      glint.material.opacity=.723+.242*Math.sin(time*6);
      signal.visible=vis&&s.signal>.52&&!s.gust;
      bowl.updateWorldMatrix(true,false);
      const source=bowl.localToWorld(v(0,2.079,0));
      signal.children.forEach((o,j)=>{
        const f=(time*.766+j*.25)%1;
        o.position.copy(satellite.position).lerp(source,f);
        o.material.opacity=.66*Math.sin(f*Math.PI);
        o.scale.setScalar(scale*(1-f)*1.626+.149);
      });
      streaks.visible=!k.reduced&&s.warning<1.646;
      streaks.material.opacity=s.gust?.746:.236;
      if(streaks.visible){
        const matrix=new T.Matrix4();
        dust.forEach(([x,y,z,w,h,r],n)=>{
          matrix.makeScale(w*(s.gust?1.717:1),h,r);
          matrix.setPosition((x+18+time*(13+z))%36-18,y+.24*Math.sin(time*5+x),-z);
          streaks.setMatrixAt(n,matrix);
        });
        streaks.instanceMatrix.needsUpdate=true;
      }
      aim(s,s.x,s.y,s.signal>.52,s.stow<.427);
      if(menu){
        const f=Math.max(6.429,5.316/k.camera.aspect);
        k.look(basePos.clone().add(v(.36,.723,f)),basePos.clone().add(v(0,-.096,0)),0,50);
      }else k.look(v(),v(0,0,-d),0,50);
    };
  }
  function flat(c,s){
    const [x,y]=target(s.elapsed);
    c.fillStyle="#fff4bf";c.fillRect((x-.5)*18-.62,(y-.5)*18-.24,1.24,.48);
    c.strokeStyle="#63ffef";c.lineWidth=.113;c.beginPath();
    c.arc((s.x-.5)*18,(s.y-.5)*18,1,0,7);c.stroke();
    c.fillStyle="#ededec";c.fillRect(-.32,3.2,.64,4);
    c.translate(0,3.2);c.rotate((s.x-.5)*(1-s.stow));
    c.beginPath();c.arc(0,-1.25,1.743,0,Math.PI);c.fill();
  }
  return {init,event,step,hud,build,flat,target,limit:50,choices:["접기"],shadows:8,horizon:.601,
    summary:s=>"위성 신호 21.5초 수신 · 돌풍 "+s.safe+"회 통과"};
})();
if(typeof module!=="undefined")module.exports=game;
