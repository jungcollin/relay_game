"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const route=[0,1,-1,0,-1,1,0,1,-1,1,0,-1,1,0];
  const spans=[3,6,8,11,13];
  const surface=n=>1.686+1.132*n;
  const stepZ=n=>n*3.18+spans.filter(j=>j<=n).length*1.917;
  const charge=t=>clamp((t-.147)/.912);
  const surges=[8.91,16.66,24.49];
  function init(){return {x:0,z:0,y:surface(0),tide:-.468,leap:null,aim:0,power:0,drop:0,full:0};}
  function event(s,i,type){
    if(s.drop||s.leap||s.cooldown)return;
    if(type==="key"||i.key)s.aim=i.ax;
    else s.aim=i.x<.353?-1:i.x>.647?1:0;
    if(type==="up"){
      const d=3.18+2.485*charge(i.hold);
      s.leap={age:0,x:s.x,z:s.z,length:d,dx:1.886*s.aim-s.x,duration:.481+.102*d};
      s.feedback="slide";
    }
  }
  function step(s,i,dt){
    const t=s.elapsed;
    for(const at of surges)if(t>=at&&t-dt<at)tell(s,"밀물 쇄도","horn",.758);
    s.tide+=dt*(.421+(surges.some(at=>t>=at&&t<at+1.25)?1.363:0));
    if(s.drop){
      s.drop+=dt;s.y-=dt*(2.83+s.drop*19.621);
      if(s.drop>.921||s.y<=s.tide)fail(s,"계단을 놓쳐 바다에 빠졌어요");
      return;
    }
    if(s.y<s.tide+.06)return fail(s,"밀물이 계단을 삼켰어요");
    s.power=i.held?charge(i.hold):0;
    const jump=s.leap;
    if(!jump)return;
    jump.age+=dt;
    const f=clamp(jump.age/jump.duration);
    s.x=jump.x+jump.dx*f;s.z=jump.z+jump.length*f;
    s.y=surface(s.done+f)+f*(1-f)*6.25;
    if(f===1){
      const n=s.done+1,miss=route[n]!==s.aim;
      const err=s.z-stepZ(n);
      if(miss||Math.abs(err)>.784){
        s.drop=.01;tell(s,miss?"방향이 달라요":err<0?"거리가 짧아요":"너무 멀리 뛰었어요","miss");
      }else{
        s.done++;s.z=stepZ(n);s.leap=null;s.cooldown=.134;
        s.score+=215;s.feedback="ok";
        if(spans.includes(n)){s.score+=161;s.full++;tell(s,"긴 도약 +161","hit",.367);}
        if(n===13){s.score+=Math.ceil((36-t)*37);win(s);}
      }
    }
  }
  function hud(s,i){
    const n=s.done+1,long=spans.includes(n);
    const direction=["← 왼쪽","가운데","오른쪽 →"][route[n]+1];
    return {label:"계단",count:s.done+" / 13",metric:"도약 거리",reading:(3.18+s.power*2.485).toFixed(1)+" m",
      gauge:long?[s.power,.457,.999]:[s.power,0,.315],
      cue:s.drop?"추락":s.leap?"등대까지 "+(13-s.done)+"칸":direction+(long?" · 꾹 누르기":" · 탭"),
      hot:s.y-s.tide<1.13};
  }
  function build(k){
    const {T,main,v,point,group,box,cylinder,ring,mat,m,instances,range}=k;
    const foul=swells(k,{chop:.348,hue:0x135d73,foam:1.336,pace:1.247,flow:-.732});
    const wake=sprayEmitter(k,148),granite=k.texture(graniteMap);
    const rock=mat(0x697683,.081,.693,{map:granite,bumpMap:granite,bumpScale:.146});
    const tile=mat(0xb6b5a2,.046,.571,{map:granite,bumpMap:granite,bumpScale:.092});
    const yellow=new T.MeshBasicMaterial({color:0xffbc27}),white=new T.MeshBasicMaterial({color:0xfff9dd});
    const active=new T.MeshBasicMaterial({color:0x6bffca});
    const pads=route.map((lane,n)=>{
      const platform=group(main,lane*1.886,surface(n),-stepZ(n)),h=surface(n)+2;
      const long=spans.includes(n);
      cylinder(platform,rock,0,-h*.5-.141,0,.994,h,1.168,7).rotation.y=n;
      box(platform,tile,0,-.175,0,1.971,.338,1.971,.115);
      const light=box(platform,m.cream,0,-.197,.988,1.584,.092,.025,.011);
      if(n>0)for(let j=0;j<(long?2:1);j++){
        box(platform,long?yellow:white,0,.013,(long?.364:.521)+j*.297,1.364,.035,.147,.012);
      }
      return {platform,light};
    });
    const cliffs=[];
    for(const d of [-1,1])for(let j=0;j<92;j++){
      const z=range(-17,129),x=d*range(10.71,39.671);
      const height=range(3.132,19.44)+z*.132;
      cliffs.push([x,height*.462-2,z,range(1.012,5.631),height,range(2.291,4.631),null,j,range(-.126,.126)]);
    }
    instances(new T.CylinderGeometry(.489,.838,1,6),k.haze(rock),cliffs,true);
    const beacon=group(main,0,surface(13),-stepZ(13)-4.25);
    cylinder(beacon,rock,0,-10.031,0,3.872,20,4.377,15);
    cylinder(beacon,m.cream,0,4.823,0,1.716,9.647,2.871);
    cylinder(beacon,m.ruby,0,5.12,0,2.163,2.346,2.442);
    cylinder(beacon,m.iron,0,9.786,0,2.211,.459);
    box(beacon,m.enamel,0,1.46,2.801,1.714,2.917,.137,.059);
    box(beacon,m.wood,0,1.253,2.96,1.369,2.522,.226,.033);
    ring(beacon,m.brass,0,2.384,3.12,.741,.054,Math.PI).rotation.x=0;
    for(let n=0;n<10;n++){
      const a=n*Math.PI/5;
      cylinder(beacon,m.iron,1.582*Math.sin(a),11.053,1.582*Math.cos(a),.054,2.226);
    }
    cylinder(beacon,m.ruby,0,12.997,0,.049,1.892,2.018);
    for(const band of [2.56,3.966,6.23,9.586]){
      ring(beacon,m.iron,0,band,0,2.91-band*.117,.048);
    }
    for(const d of [-1,1]){
      box(beacon,m.brass,d*.738,1.209,3.123,.086,2.455,.081);
      const pane=group(beacon);pane.rotation.y=d*.694;
      box(pane,m.iron,0,1.907,2.699,.743,1.359,.166,.052);
      box(pane,m.enamel,0,1.907,2.801,.643,1.214,.123);
      box(pane,m.brass,0,1.914,2.88,.699,.082,.053);
      box(pane,m.brass,0,1.914,2.88,.079,1.215,.053);
    }
    for(let j=-3;j<=3;j++)box(beacon,m.walnut,.181*j,1.181,3.079,.023,2.349,.014);
    k.oval(beacon,m.brass,.414,1.049,3.151,.102);
    ring(beacon,m.brass,0,5.18,2.321,.549,.047).rotation.x=0;
    cylinder(beacon,m.enamel,0,5.18,2.326,.525,.091).rotation.x=Math.PI/2;
    for(let n=0;n<17;n++){
      const a=n*Math.PI*2/17;
      cylinder(beacon,m.iron,2.131*Math.sin(a),10.497,2.131*Math.cos(a),.027,1.03);
    }
    ring(beacon,m.iron,0,11.009,0,2.134,.047);
    const lens=new T.MeshBasicMaterial({color:0xffeda3});
    cylinder(beacon,lens,0,11,0,1.272,1.937);
    const lamp=group(beacon,0,11,0);
    const ray=mat(0xffe598,0,.497,{transparent:true,opacity:.134,depthWrite:false});
    cylinder(lamp,ray,10.416,0,0,3.563,21,.316).rotation.z=-Math.PI/2;
    const man=competitor(k,{kit:0xd64a12,trim:0xffdf61,helmet:true,winter:true,number:null});
    const shade=k.contact(main,0,0,0,1.527,1.432,.602);
    const spot=ring(main,active,0,0,0,.464,.063);
    return (s,t,i)=>{
      const idle=s.mode==="menu",a=s.leap;
      const clock=idle&&!k.reduced?t:s.elapsed;
      const next=Math.min(13,s.done+1),n=s.done;
      const top=surface(n),f=a?clamp(a.age/a.duration):0;
      const center=lerp(top,surface(n+1),f);
      foul.water(0,s.z,clock);foul.ocean.position.y=s.tide;
      wake(clock,s.x,s.tide,s.z,.736,1.52,s.drop?1.951:.857);
      lamp.rotation.y=clock*.931;
      pads.forEach(({light},j)=>light.material=j===next?active:m.iron);
      shade.position.copy(point(s.x,top+.039,s.z));shade.visible=!a;
      const chosen=i.held?s.aim:route[next];
      spot.visible=!a&&s.mode==="running";
      spot.material=chosen===route[next]?active:yellow;
      spot.position.copy(point(chosen*1.886,surface(next)+.061,stepZ(next)));
      man.root.position.copy(point(s.x,s.y+.036,s.z));
      man.root.rotation.y=Math.PI/2-(a?Math.atan2(a.dx,a.length):chosen*.312);
      man.pose(climbingPose(f,Math.max(s.cooldown/.134,s.power)));
      const dist=Math.max(idle?6.395:6.443,(idle?4.538:4.049)/k.camera.aspect);
      const x=idle?1.574:s.x*.701;
      k.look(point(x,center+3.914,s.z-dist),point(x*.243,center+1.377,s.z+3.881));
      k.burst(s,point(s.x,top,s.z),.517);
    };
  }
  function flat(c,s){
    c.fillStyle="#26748e";c.fillRect(-11,-9,22,18);
    for(const [j,lane] of route.entries()){
      const y=4+.831*(s.z-stepZ(j));
      c.fillStyle=spans.includes(j)?"#ffce2e":"#fff7d0";
      c.fillRect(lane*1.886-1,y-.93,2,1.864);
    }
    c.fillStyle="#fe5421";c.fillRect(s.x-.376,3.019,.752,1.197);
  }
  return {init,prepare:"화면 오른쪽을 짧게 눌러 뛰세요",event,step,hud,build,flat,route,spans,limit:36,mist:[0xc6c8ca,23,82],shadows:34,
    summary:s=>"착지 "+s.done+"회 · 긴 도약 "+s.full+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
