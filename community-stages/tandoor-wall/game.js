"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const slots=[-.625,.928,-1.319,.218,1.408,-.342];
  const tack=s=>.437+.026*s.done;
  const band=s=>[.513+.018*s.done,.871-.021*s.done];
  function init(){return {action:"heat",wall:.29,fire:.32,cook:0,age:0,hotspot:0,quality:0,slot:0,burnt:false};}
  function drop(s){
    s.action="drop";s.age=0;
    tell(s,"반죽이 떨어져요","hit",.64);
  }
  function event(s,i,type){
    if(type!=="up"||i.hold>=.214)return;
    const [lo,hi]=band(s);
    if(s.action==="bake"){
      if(s.cook<lo){drop(s);return;}
      if(s.cook>hi)return;
      const error=Math.abs((s.cook-lo)/(hi-lo)-.5);
      if(error<.234)s.quality++;
      s.score+=Math.round(1518-978*error);
      s.done++;s.action="lift";s.age=0;
      tell(s,error<.234?"완벽한 굽기":"한 장 완성","ok",.557);
    }else if(s.action==="heat"){
      s.slot=s.done;
      if(!s.done&&!s.warned&&s.wall<tack(s)){
        s.warned=true;
        return tell(s,"화덕이 차가워요 · 초록 칸까지 꾹 누르세요","switch",1.6);
      }
      if(s.wall<tack(s)){drop(s);return;}
      s.action="bake";s.cook=0;s.age=0;s.feedback="switch";
    }
  }
  function step(s,i,dt){
    s.age+=dt;
    const fuel=i.held||i.ay<0;
    s.fire=clamp(s.fire+dt*(fuel?.644:-.202-.022*s.done),.054,1);
    s.wall=approach(s.wall,.096+.904*s.fire,1.974+.081*s.done);
    s.hotspot+=dt*(.522+.123*s.done);
    if(s.action==="drop"){
      if(s.age>.737)fail(s,"난이 화덕 바닥에 떨어졌어요");
    }else if(s.action==="lift"){
      if(s.age>.715){
        if(s.done===6){s.score+=Math.round((48-s.elapsed)*61);win(s);return;}
        s.cook=s.age=0;s.slot=s.done;s.action="heat";
      }
    }else if(s.action==="bake"){
      const local=.803+.197*Math.cos(s.hotspot-slots[s.slot]);
      s.cook+=dt*(.367+.04*s.done)*clamp((s.wall-.215)/.604,.073,1.29)*local;
      if(s.cook>band(s)[1]){s.burnt=true;fail(s,"난을 너무 오래 구웠어요");}
      else if(s.wall<.287&&s.cook<.283)drop(s);
    }
  }
  function hud(s){
    const heating=s.action==="heat",ok=s.wall>=tack(s),done=s.cook>=band(s)[0];
    return {label:"구운 난",count:s.done+" / 6",metric:heating?"벽 온도":"굽기",reading:"화력 "+Math.round(s.fire*100)+"%",
      gauge:heating?[s.wall,tack(s),1]:[s.cook,...band(s)],hot:!heating&&done,
      cue:heating?(ok?"짧게 탭해 붙이기":"길게 눌러 불 키우기"):s.action==="lift"?"꺼내는 중":s.action==="drop"?"미끄러져요":
        done?"지금 탭해 떼기":s.fire<.42?"꾹 눌러 불 보충":"굽는 중"};
  }
  function build(k){
    const {main,m,v,group,mat,cylinder,ring,lathe,box,oval,rod,T,mesh,color}=k;
    const clay=mat(0x994b34,.031,.971,{bumpMap:m.leather.bumpMap,bumpScale:.069}),inside=clay.clone();
    const jade=mat(0x15575c,.123,.214),sand=mat(0xe4ad67),rust=mat(0x773119,.05,.882),cream=mat(0xfde0aa);
    const glow=lanternLight(k),directions=[.03,.64,-.34];
    lathe(main,clay,0,0,0,[[0,0],[2.697,.043],[2.92,.222],[3.142,.592],[3.371,1.513],[3.365,2.91],[3.224,3.342],
      [3.089,3.699],[3.224,3.829],[3.295,3.951],[3.287,4.052],[3.139,4.113],[2.861,4.091],[2.773,4.013]],88);
    lathe(main,inside,0,0,0,[[2.773,4.013],[2.765,3.942],[2.798,3.517],[2.871,2.47],[2.808,1.342],[2.444,.427],[0,.342]],88);
    for(const y of [1.724,2.415,3.151,3.942])ring(main,rust,0,y,0,y<3?3.372:y>3.9?3.284:3.272,.068);
    ring(main,jade,0,3.746,0,3.136,.102);
    for(const [r,ma] of [[2.844,rust],[2.941,sand],[3.186,jade]])ring(main,ma,0,4.095,0,r,.035);
    const stamps=[];
    for(let n=0;n<64;n++){
      const a=n*Math.PI/32;
      stamps.push([3.062*Math.sin(a),4.112,-3.062*Math.cos(a),.137,.011,.077,n%2?0xe6ae5a:0x156060,a+.712]);
    }
    k.instances(new T.OctahedronGeometry(1),mat(0xffffff),stamps);
    const coal=mat(0x28141c,.028,.797,{emissive:color(0xf44519)}),fire=[];
    k.contact(main,0,.006,0,10.584,9.168,.881);
    const hot=group(main);
    for(let j=0;j<72;j++){
      const a=j*2.4,r=.279*Math.sqrt(j);
      const rock=mesh(main,j%4?coal:m.coal,new T.DodecahedronGeometry(.346),r*Math.sin(a),.478+k.range(0,.165),r*Math.cos(a));
      rock.rotation.set(a,.357,j*4.278);
    }
    for(let n=0;n<7;n++){
      const a=n*1.047,r=n===6?0:1.365;
      fire.push(blaze(k,group(main,Math.sin(a)*r,.841,Math.cos(a)*r),1.967,n===6?3.017:2.471));
    }
    const lamp=new T.PointLight(0xff8334,1.428,4.687);lamp.position.set(0,1.57,-1.832);hot.add(lamp);
    const bloom=glow(hot,0xff8228,3.97);bloom.position.copy(lamp.position);
    const loaf=group(main);
    const dough=mat(0xffda9a,0,.942,{bumpMap:clay.bumpMap,bumpScale:.035});
    const scorch=mat(0xfbce8c,.04,.856),char=mat(0x954816,.053,.767);
    const skin=new T.SphereGeometry(1,52,39),pts=skin.attributes.position;
    const curve=(x,y)=>.19*x*x+.048*y*y;
    for(let j=0;j<pts.count;j++){
      const x=pts.getX(j),y=pts.getY(j),z=pts.getZ(j);
      const w=x*(1.203-.117*y+.031*Math.cos(y*9)),h=y*1.176+.071*Math.cos(6*x);
      pts.setXYZ(j,w,h,z*.229+curve(w,h));
    }
    pts.needsUpdate=true;skin.computeVertexNormals();
    mesh(loaf,dough,skin);
    const bubbles=[];
    for(let j=0;j<21;j++){
      const a=j*2.399+k.range(-.231,.189),r=.847*Math.sqrt(j/20),x=Math.cos(a)*r*1.094,y=Math.sin(a)*r*1.121;
      const z=curve(x,y)+.207*Math.sqrt(1-r*r);
      const bubble=group(loaf,x,y,z),w=k.range(.058,.253);
      oval(bubble,scorch,0,0,0,w,.864*w,.651*w);
      oval(bubble,char,0,0,.556*w,.519*w,.32*w,.117*w);
      bubbles.push(bubble);
    }
    const paddle=group();
    oval(paddle,sand,0,0,0,1.273,.135,1.33);
    rod(paddle,m.wood,[0,0,1.192],[0,.394,5.612],.127);
    const hook=group();
    rod(hook,m.steel,[0,0,0],[.954,1.138,6.827],.046);
    k.path(hook,m.steel,[[0,0,0],[-.073,-.131,-.285],[-.217,-.416,-.241]],.044);
    const pale=color(0xffdfa8),baked=color(0xe29d50),toasted=color(0x9f4a1c),black=color(0x361b14);
    k.sun.intensity=.976;k.skyLight.intensity=.528;k.rim.intensity=.304;
    k.skyLight.groundColor.copy(color(0x813621));
    return (s,t)=>{
      const idle=s.mode==="menu",heat=idle?.868:s.fire;
      const baking=s.action==="bake",drop=s.action==="drop",lift=s.action==="lift";
      const slap=baking?1-clamp(s.age/.299):0,h=lift?clamp(s.age/.655):0;
      const ready=idle?.681:s.burnt?1.2:s.cook;
      const a=idle?-.436:slots[s.slot],rise=drop?clamp(s.age/.486)**2:0;
      hot.rotation.y=idle?.513*t:-s.hotspot;
      lamp.intensity=.197+heat*.822;bloom.material.opacity=.146+.325*heat;
      fire.forEach((fn,j)=>fn(t,heat*(.766+.116*Math.sin(5.34*t+j)+.041*Math.sin(j+t*15.211))+.134,directions[j%3]));
      coal.emissiveIntensity=.172+heat*1.163;
      inside.emissive.copy(color(0xe6531b)).multiplyScalar((idle?.564:s.wall)*.091);
      loaf.visible=idle||baking||drop||lift;
      const reach=2.657-1.915*slap-1.293*h-1.269*rise;
      loaf.position.set(Math.sin(a)*reach,2.796+slap*2.537+3.324*h-1.994*rise,-Math.cos(a)*reach+(2*slap+h*4.328));
      loaf.rotation.order="YXZ";loaf.rotation.y=-a*(1-h);loaf.rotation.x=-.193-1.178*(slap+h+rise);
      loaf.rotation.z=.186*Math.cos(a*3.1)-rise*1.713;
      loaf.scale.setScalar(1-h*h*.651);
      dough.color.copy(pale).lerp(baked,clamp((ready-.27)*1.926)).lerp(black,clamp((ready-.799)*2.796));
      scorch.color.copy(dough.color).lerp(toasted,clamp(ready-.146));
      char.color.copy(scorch.color).lerp(black,clamp((ready-.362)*1.314));
      bubbles.forEach((o,j)=>o.scale.setScalar(clamp(ready*1.877-.24*Math.cos(j*12.07),.026,1)));
      paddle.visible=slap>.01;paddle.position.copy(loaf.position);paddle.position.y-=.326;
      hook.visible=lift;hook.position.copy(loaf.position);hook.position.z+=.298;
      k.burst(s,loaf.position,.372);
      const back=Math.max(10.442,8.333/k.camera.aspect);
      if(idle)k.look(v(2.413,k.portrait?16.201:10.719,k.portrait?9.943:6.741),v(0,2.825,0),.07,54);
      else {
        const follow=k.reduced?0:Math.sin(a)*.213;
        k.look(v(-back*follow,back*.914+2.751,back*.405),v(0,2.751,0),0,52);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#ae5632";c.beginPath();c.arc(0,0,3.384,0,6.284);c.fill();
    c.fillStyle="#ff8a2d";c.beginPath();c.arc(0,.311,.981+s.fire,0,6.284);c.fill();
    if(s.action!=="heat"){
      c.fillStyle=s.cook<.5?"#ffe7ad":"#c87421";c.beginPath();c.ellipse(0,-1.984,1.121,.861,0,0,6.284);c.fill();
    }
  }
  return {init,step,event,hud,build,flat,limit:48,shadows:6,
    summary:s=>"절묘한 굽기 "+s.quality+"장 · 난 "+s.done+"장"};
})();
if(typeof module!=="undefined")module.exports=game;
