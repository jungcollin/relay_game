"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const target=14,stoneRadius=.196,red=.691;
  const rounds=[
    {drag:.707,spin:.232,guard:[]},
    {drag:.887,spin:-.319,guard:[[-.362,10.112]]},
    {drag:.976,spin:.472,guard:[[.284,9.49],[-1.23,11.989]]}
  ];
  const sheet=s=>rounds[Math.min(2,s.done)];
  function next(s){
    return {phaseName:"aim",x:0,z:0,v:0,startV:0,angle:0,theta:0,power:.363,turn:0,
      sweep:0,broom:2.665,wait:0,distance:0,hit:false,
      guards:sheet(s).guard.map(([x,z])=>({x,z,vx:0,vz:0}))};
  }
  const init=()=>({...next({done:0}),closest:20});
  function event(s,i,type){
    if(s.phaseName!=="aim")return;
    if(type==="move"&&!i.key){
      s.power=clamp((i.y-i.startY)*3.93);
      s.angle=clamp((i.startX-i.x)*.616,-.196,.196);
    }
    if(type==="up"&&(i.drag||i.key)&&s.power>.074){
      s.phaseName="slide";s.startV=s.v=3.072+2.751*s.power;
      s.theta=s.angle;s.feedback="slide";
    }
  }
  function glide(s,ice,sweeping,dt){
    const old=s.v;
    s.v=Math.max(0,s.v-ice.drag*(sweeping?.745:1)*dt);
    const dist=(old+s.v)*dt*.5;
    const slow=1-s.v/s.startV;
    s.theta+=ice.spin*(sweeping?.482:1)*(slow**2)*dt*.613;
    s.x+=Math.sin(s.theta)*dist;
    s.z+=Math.cos(s.theta)*dist;
    s.turn+=Math.sign(ice.spin)*dist*.849;
  }
  function forecast(s){
    const f={x:0,z:0,theta:s.angle,turn:0,startV:3.072+2.751*s.power};
    f.v=f.startV;
    const path=[];
    for(let j=0;j<32;j++){
      glide(f,sheet(s),false,f.startV/sheet(s).drag/32);
      path.push([f.x,f.z]);
    }
    return path;
  }
  function step(s,i,dt){
    if(s.phaseName==="aim"){
      s.power=clamp(s.power-i.ay*.429*dt);
      s.angle=clamp(s.angle+i.ax*.131*dt,-.196,.196);
    }else if(s.phaseName==="slide"){
      const sweeping=i.held&&s.broom>0;
      if(sweeping)s.broom=Math.max(0,s.broom-dt);
      s.sweep=approach(s.sweep,sweeping?1:0,14);
      glide(s,sheet(s),sweeping,dt);
      for(const g of s.guards){
        const x=g.x-s.x,z=g.z-s.z,d=Math.max(.0001,Math.hypot(x,z));
        const vx=s.v*Math.sin(s.theta),vz=s.v*Math.cos(s.theta);
        const impulse=.927*((vx-g.vx)*x+(vz-g.vz)*z)/d;
        if(d<stoneRadius*2&&impulse>0){
          g.vx+=impulse*x/d;g.vz+=impulse*z/d;
          const u=vx-impulse*x/d,w=vz-impulse*z/d;
          s.v=Math.hypot(u,w);s.theta=Math.atan2(u,w);
          s.feedback="hit";
        }
        g.x+=g.vx*dt;g.z+=g.vz*dt;
        const ratio=clamp(1-dt*.861/Math.max(.001,Math.hypot(g.vx,g.vz)));
        g.vx*=ratio;g.vz*=ratio;
      }
      if(!s.v||Math.abs(s.x)>2.186||s.z>16.538){
        s.distance=Math.hypot(s.x,s.z-target);
        s.hit=s.distance<=red;
        s.phaseName="rest";s.wait=1.49;
        if(s.hit){
          s.done++;s.score+=Math.round(2314-1522*s.distance);
          s.closest=Math.min(s.closest,s.distance);
          tell(s,"중심에서 "+Math.round(s.distance*100)+" cm","ok",1.3);
        }else{
          s.miss++;tell(s,"놓침 "+s.miss+" / 4","miss",1.194);
          if(s.miss===4)fail(s,"네 번 놓쳤어요");
        }
      }
    }else if((s.wait-=dt)<=0){
      if(s.done===3)win(s);else Object.assign(s,next(s));
    }
  }
  function hud(s){
    const base={label:"하우스",count:s.done+" / 3"};
    if(s.phaseName==="aim"){
      const p=(Math.sqrt(2*target*sheet(s).drag)-3.072)/2.751;
      return {...base,cue:"아래로 당기기 · "+(sheet(s).spin>0?"우회전":"좌회전"),metric:"세기 "+Math.round(s.power*100)+"%",
        reading:"조준 "+(s.angle*57.296).toFixed(1)+"°",gauge:[s.power,p-.038,p+.039]};
    }
    if(s.phaseName==="rest")return {...base,cue:s.hit?"원 안에 멈췄어요":"다음 투구 준비"};
    const left=s.z+s.v*s.v/(2*sheet(s).drag)-target;
    return {...base,cue:left<-.45&&s.broom>0?"짧아요 · 눌러서 쓸기":left>.64?"길어요 · 손을 떼세요":"그대로 유지",
      metric:"쓸기 "+s.broom.toFixed(1)+"초",reading:"예상 "+(left>0?"+":"")+left.toFixed(1)+" m",gauge:[s.broom/2.665]};
  }
  function build(k){
    const {T,m,mat,group,box,ring,lathe,cylinder,v,color}=k;
    const gray=k.texture(graniteMap);
    gray.repeat.set(3,1);
    const granite=mat(0x71849f,.162,.211,{map:gray,bumpMap:gray,bumpScale:.0064});
    const band=mat(0xbac3c3,.173,.156,{map:gray,bumpMap:gray,bumpScale:.0041});
    const ruby=mat(0xc0091d,.166,.228),sun=mat(0xffaa09,.146,.311);
    const ice=mat(0xcfe1ec,.16,.416,{bumpMap:m.walnut.bumpMap,bumpScale:.0049});
    ice.bumpMap.repeat.set(3,12);
    const white=mat(0xdde6e9,.107,.429),blue=mat(0x1454ba,.03,.493),paint=mat(0xd31e3b,.107,.337);
    const field=group(),navy=mat(0x0b2a48,.087,.347);
    box(field,navy,0,-.319,-7,48,.361,28);
    for(let j=-2;j<=2;j++){
      const lane=group(field,j*4.878);
      box(lane,ice,0,-.082,-7,4.781,.161,21.62);
      for(const d of [-1,1]){
        box(lane,navy,d*2.38,.007,-7,.085,.042,21.674);
        box(lane,blue,0,.002,d>0?-4:-10,4.746,.003,.054);
        box(lane,paint,0,.002,d>0?1.53:-15.971,4.746,.004,.034);
      }
      for(const z of [0,-14]){
        for(const [a,r] of [1.732,1.231,.691,.281].entries()){
          cylinder(lane,[blue,white,paint,white][a],0,.002+a*.002,z,r,.009,r,80);
        }
        box(lane,navy,0,.014,z,4.734,.002,.014);
      }
      box(lane,navy,0,.014,-7,.013,.002,20.827);
      box(lane,blue,0,.423,-17.648,4.885,.95,.146);
      banners(k,lane,"ICE   /   "+(j+3),0,.382,-17.566,2.173,.691);
      for(const n of [-1,1]){
        box(lane,navy,n*.179,.04,1.327,.226,.082,.341);
        for(let j=0;j<24;j++)box(lane,navy,n*2.248,.008,-3-j*.53,j%4?.084:.14,.006,.034);
      }
    }
    const lamps=[];
    for(let j=-2;j<=2;j++)for(let n=-1;n<2;n++){
      lamps.push([j*4.877+n*.492,.022,16.178,.092,.093,.092,n?0xf9b30c:0xf61a4b]);
    }
    k.instances(new T.SphereGeometry(1,12,8),new T.MeshLambertMaterial(),lamps);
    function stone(handle){
      const body=group();
      const shadow=k.contact(body,0,.01,0,.692,.692,.827);
      lathe(body,granite,0,0,0,[[.001,.022],[.146,.021],[.164,.028],[.186,.054],[.196,.081],[.196,.104],
        [.19,.128],[.173,.155],[.143,.171],[.091,.181],[.001,.174]],66);
      cylinder(body,band,0,.094,0,.197,.032,.197,72);
      cylinder(body,handle,0,.177,0,.113,.017,.151,56);
      ring(body,handle,0,.178,0,.136,.008);
      cylinder(body,handle,0,.199,0,.041,.041,.059);
      k.path(body,handle,[[.016,.212,0],[.066,.224,0],[.078,.256,0],[.055,.272,0],[-.121,.272,0]],.022,16);
      k.oval(body,handle,-.121,.272,0,.022);
      cylinder(body,m.steel,0,.222,0,.016,.009);
      return {body,shadow};
    }
    const rock=stone(ruby),guards=[stone(sun),stone(sun)];
    const sweep=group();
    box(sweep,blue,0,.069,0,.423,.056,.143,.019);
    box(sweep,m.cream,0,.038,0,.409,.032,.132);
    k.rod(sweep,m.iron,[0,.078,0],[1.189,1.637,.122],.027);
    k.rod(sweep,ruby,[.166,.307,.013],[.537,.817,.056],.036);
    const view=group();
    const redInk=new T.MeshBasicMaterial({color:color(0xc41e37)});
    const blackInk=new T.MeshBasicMaterial({color:color(0x093763)});
    const track=Array.from({length:32},(_,j)=>k.oval(view,j%3?blackInk:redInk,0,.032,0,.043,.016,.043));
    const dot=ring(view,redInk,0,.032,0,.193,.032);
    const halo=ring(view,blackInk,0,.031,0,.248,.014);
    const spinner=ring(field,sun,0,.034,-14,red,.023);
    k.sun.intensity=.926;k.skyLight.intensity=.849;k.rim.intensity=.586;
    return(s,time)=>{
      const menu=s.mode==="menu",t=k.reduced?0:time,aim=s.phaseName==="aim";
      rock.body.position.set(s.x,.002,-s.z);
      rock.body.rotation.y=menu?-.64+t*.127:-s.turn;
      guards.forEach((o,n)=>{
        const g=s.guards[n];
        o.body.visible=menu||!!g;
        o.body.position.set(menu?-.426-n*.619:g?.x||0,0,menu?-.604-n*.335:-(g?.z||0));
      });
      sweep.visible=s.sweep>.018&&s.phaseName==="slide";
      sweep.rotation.y=.217*Math.sin(t*29);
      sweep.position.set(s.x+.266*Math.sin(t*29),.014,-s.z-.399);
      view.visible=!menu&&aim;
      if(view.visible){
        const line=forecast(s);
        line.forEach(([x,z],n)=>track[n].position.set(x,.032,-z));
        const [x,z]=line[31];
        dot.position.set(x,.046,-z);
        halo.position.copy(dot.position);
      }
      spinner.visible=!menu;spinner.scale.setScalar(1+.021*Math.cos(t*4));
      if(menu){
        const d=Math.max(.981,.823/k.camera.aspect);
        k.look(v(.314*d,.141+.461*d,.856*d),v(-.072,.139,-.047),0,38);
      }else{
        const e=clamp(s.z/14);
        const aspect=k.camera.aspect;
        const rise=lerp(4.98,5.332,e);
        const from=v(s.x*.799,rise,-s.z+lerp(6.196,1.381,e));
        const at=v(s.x*.479,0,-s.z-4.151*(1-e));
        if(k.portrait)from.y=Math.max(rise,1.92/aspect+1.886*e);
        k.look(from,at,0,56);
      }
      if(s.hit)k.burst(s,rock.body.position,.422);
    };
  }
  function flat(c,s){
    c.fillStyle="#dbeefc";c.fillRect(-4.9,-8,9.8,16);
    for(const [r,h] of [[1.81,"#153bb2"],[1.331,"#fff"],[.691,"#f32632"]]){
      c.fillStyle=h;c.beginPath();c.arc(0,-5.448,r,0,7);c.fill();
    }
    if(s.phaseName==="aim"){
      c.fillStyle="#102039";for(const [x,z] of forecast(s))c.fillRect(x,5.752-z*.8,.118,.12);
    }
    for(const p of [s,...s.guards]){
      c.beginPath();c.arc(p.x,5.752-p.z*.8,.246,0,7);c.fillStyle=p===s?"#ff3339":"#efa102";c.fill();
    }
  }
  return {init,event,step,hud,build,flat,forecast,sheet,limit:76,shadows:8,
    summary:s=>"하우스 3개 · 중심 최단 거리 "+Math.round(s.closest*100)+" cm"};
})();
if(typeof module!=="undefined")module.exports=game;
