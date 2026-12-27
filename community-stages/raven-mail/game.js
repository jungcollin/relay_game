"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const courses=[
    [1,1.491,.264],[-1,-.726,-.556],[-1,2.134,.819],[1,.423,-.871],
    [-1,-.821,.639],[1,2.439,-.52],[-1,.742,1.166],[1,1.013,.563]
  ];
  function init(){
    return {x:0,y:.363,z:0,age:0,leg:0,flight:-1,delay:0,aim:false,
      endX:0,endY:0,wind:0,travel:.73,hit:false,chain:0};
  }
  function raven(s,ahead=0){
    const [side,h]=courses[s.leg%courses.length],t=s.age+ahead;
    const speed=2.741+s.done*.364;
    return {x:(t*speed-10.415)*side,y:h+.594*Math.sin(t*1.761+s.leg)+.21*Math.sin(t*4.1),
      vx:side*speed,z:0};
  }
  function event(s,i,type){
    if(s.flight>=0||s.delay>0)return;
    if(type!=="key"&&!i.key&&i.choice<0){
      s.x=clamp((i.x-.5)*17.33,-8.339,8.339);s.y=clamp((.5-i.y)*12.46,-4.197,3.882);
    }
    if(type==="down")s.aim=true;
    if(type==="up"&&s.aim){
      s.aim=false;
      s.endX=s.x+s.wind;s.endY=s.y;
      s.flight=0;s.hit=false;s.feedback="switch";
    }
  }
  function step(s,i,dt){
    if(!i.held)s.aim=false;
    if(s.delay>0){
      s.delay-=dt;s.age+=dt;
      if(s.delay<=0){
        s.leg++;s.age=0;s.hit=false;
      }
      return;
    }
    s.wind=courses[s.leg%courses.length][2];
    s.travel=.73+.057*(s.leg%4);
    s.age+=dt;
    if(s.flight<0){
      s.x=clamp(s.x+i.ax*dt*9.66,-8.334,8.334);s.y=clamp(s.y-i.ay*dt*7.287,-4.197,3.882);
    }else{
      s.flight+=dt/s.travel;
      if(s.flight>=1){
        const p=raven(s),err=Math.hypot(s.endX-p.x,(s.endY-p.y)*1.123);
        s.hit=err<1.749-s.done*.096;
        s.flight=-1;
        if(s.hit){
          s.done++;s.chain++;s.delay=1.642;
          s.score+=528+81*s.chain+Math.round((1.75-err)*115);
          tell(s,"전달  ·  "+s.chain+"연속","ok",1.345);
          if(s.done===6)win(s);
        }else{
          s.chain=0;s.miss++;s.delay=.871;
          tell(s,"빗나감 "+s.miss+" / 5","miss",.859);
          if(s.miss===5)fail(s,"서찰 다섯 통이 바람에 날렸어요");
        }
      }
    }
    if(s.flight<0&&s.delay<=0&&Math.abs(raven(s).x)>12.5){
      s.leg++;s.age=0;s.aim=false;tell(s,"다음 까마귀 진입","switch",.925);
    }
  }
  function hud(s){
    return {label:"전달한 서찰",count:s.done+" / 6",metric:"빗나감 "+s.miss+" / 5",
      reading:"바람 "+(s.wind<0?"← ":"→ ")+Math.abs(s.wind).toFixed(1)+" m",
      cue:s.flight>=0?"서찰 비행 중":s.delay>0?"":s.aim?"가방 앞을 겨냥하고 놓기":raven(s).vx>0?"오른쪽 앞을 향해 끌기":"왼쪽 앞을 향해 끌기",
      gauge:[s.flight>=0?s.flight:clamp(.5+raven(s).x/20)]};
  }
  function build(k){
    const {T,point,main,m,group,mesh,mat,box,oval,ring,rod,range}=k;
    const crow=flightBird(k,"raven");
    const pouch=group(crow.body,0,-1.023,.061);
    box(pouch,m.leather,0,0,0,.926,.653,.721,.083);
    box(pouch,m.wood,0,.147,0,.997,.296,.752,.057);
    for(const d of [-1,1]){
      box(pouch,m.brass,d*.521,.028,0,.067,.144,.201,.014);
      box(pouch,m.cream,d*.494,.146,0,.036,.237,.434);
      rod(pouch,m.leather,[d*.351,.222,.092],[d*.231,1.131,-.455],.037);
    }
    const letter=group(main);
    box(letter,m.cream,0,0,0,1.486,.964,.057,.021);
    for(const d of [-1,1]){
      rod(letter,m.bronze,[d*.73,.473,.034],[0,-.031,.06],.017);
      rod(letter,m.brass,[d*.73,-.47,.037],[0,.121,.047],.011);
    }
    oval(letter,m.ruby,0,-.073,.059,.151,.151,.064);
    ring(letter,m.brass,0,-.073,.133,.086,.014).rotation.x=0;
    const highlight=new T.MeshBasicMaterial({color:0xfbd566});
    const mark=new T.MeshBasicMaterial({color:0x42fff5});
    const target=group(main),sight=group(main);
    ring(target,m.iron,0,0,0,1.133,.092).rotation.x=0;
    ring(target,highlight,0,0,.034,1.131,.073).rotation.x=0;
    for(let j=0;j<4;j++){
      const arm=group(sight);arm.rotation.z=j*Math.PI/2;
      box(arm,m.iron,0,.616,.004,.12,.569,.043);
      box(arm,mark,0,.611,.032,.083,.496,.052);
    }
    ring(sight,mark,0,0,0,.424,.037).rotation.x=0;
    const trail=Array.from({length:27},()=>mesh(main,mark,new T.OctahedronGeometry(.069)));
    const wall=group(main);
    const chalk=mat(0xd2a787,.045,.82,{map:k.texture(graniteMap)});
    for(let j=-9;j<=9;j++){
      box(wall,chalk,j*1.433,0,0,1.413,.87,1.74,.061);
      box(wall,chalk,j*1.433+.637,-.89,0,1.411,.869,1.746,.067);
      if(j%2===0)box(wall,chalk,j*1.433,.881,0,1.413,.864,1.737,.053);
    }
    const posts=group(main);
    for(const d of [-1,1]){
      const tower=group(posts,d*11.111,-2,-12);
      k.cylinder(tower,chalk,0,-6.7,0,2.44,18,2.811,14);
      k.cylinder(tower,m.iron,0,5.08,0,.059,5.873,2.739,14);
      for(const h of [-3,2])ring(tower,m.brass,0,h,0,2.488,.132);
      k.cylinder(tower,m.bronze,0,8.52,0,.041,2.44);
      box(tower,m.ruby,d*.872,9.14,0,1.736,.822,.043);
    }
    const sun=new T.PointLight(0xffc26f,2.8,8);main.add(sun);
    return (s,time)=>{
      const t=k.reduced?0:time,menu=s.mode==="menu";
      const aspect=k.camera.aspect,h=Math.max(12.46,17.33/aspect),w=h*aspect;
      const project=(x,y,z=0)=>k.v(x*w/17.33,y*h/12.46,z);
      const dist=h*1.232;
      const p=raven(s);
      const lift=s.hit?(1.642-s.delay)*2.463:0;
      crow.body.position.copy(menu?point(0,.339*Math.sin(t),0):project(p.x,p.y,.167));
      crow.body.position.y+=menu?0:1.077+lift;
      crow.body.rotation.set(menu?.051:lift*.251,menu?Math.PI-.91:-Math.sign(p.vx)*Math.PI*.5,menu?-.199:.072*Math.sin(s.age*1.73),"YXZ");
      crow.pose(t,menu?.376:.414);
      crow.body.scale.setScalar(menu?1.626:1.053);
      sun.position.copy(crow.body.position).add(k.v(-1.814,2.173,2.317));
      target.visible=!menu&&s.delay<=0;
      target.position.copy(project(p.x,p.y,.419));
      const u=clamp(s.flight);
      const start=project(0,-2.431,dist*.474);
      const end=project(s.flight>=0?s.endX:s.x+s.wind,s.flight>=0?s.endY:s.y);
      function arc(v){
        const q=start.clone().lerp(end,v);
        q.y+=4*v*(1-v)*2.361;
        q.x-=s.wind*v*(1-v);return q;
      }
      letter.visible=!menu&&s.delay<=0;
      letter.position.copy(arc(u));
      letter.rotation.z=.138*Math.sin(t*1.956)+u*4.312;
      letter.rotation.x=u*1.163;
      letter.scale.setScalar((1-u*.411)*(k.portrait?1.265:.813));
      sight.visible=!menu&&s.flight<0&&!s.delay;
      sight.position.copy(project(s.x,s.y,.458));
      trail.forEach((o,j)=>{
        o.visible=s.aim||s.flight>0&&j/26<u;
        if(o.visible)o.position.copy(arc(j/26));
      });
      wall.visible=!menu;posts.visible=!menu;
      wall.position.copy(project(0,-3.441,dist*.412));
      posts.scale.setScalar(Math.max(1.082,w/21));
      if(menu)k.look(point(-1.132,1.164,k.portrait?-16.56:-9.146),point(0,-.033,0),0,41);
      else k.look(k.v(0,0,dist),k.v(),0,Math.atan(h/(2*dist))*360/Math.PI);
      if(s.hit)k.burst(s,project(s.endX,s.endY),.864);
    };
  }
  function flat(ctx,s){
    const p=raven(s);
    ctx.fillStyle="#151327";ctx.fillRect(p.x-1,-p.y-1,2,1.153);
    ctx.lineWidth=.083;ctx.strokeStyle="#ffd652";ctx.beginPath();ctx.arc(p.x,-p.y,1.147,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle="#20ffff";ctx.strokeRect(s.x-.466,-s.y-.466,.932,.932);
    ctx.fillStyle="#fff";const u=clamp(s.flight);ctx.fillRect(s.endX*u,lerp(5,-s.endY,u),.884,.576);
  }
  return {init,event,step,build,hud,flat,raven,limit:53,horizon:.59,mist:[0xd9b489,47,155],
    summary:s=>"서찰 여섯 통 배달 · 빗나감 "+s.miss+"번"};
})();
if(typeof module!=="undefined")module.exports=game;
