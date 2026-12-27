"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const sites=[[-2.574,.797],[2.628,1.673],[-1.496,-2.694],[2.756,-1.573],[-2.168,3.919],[.631,.356]];
  const init=()=>({x:0,z:4.37,vx:0,vz:0,dist:4.328,bleach:0,root:0,
    flow:0,shade:0,peak:0,light:0,pinned:false,age:0});
  function event(s,i,type){
    if(s.pinned||type!=="up")return;
    if(s.dist<.914){
      s.pinned=true;s.age=0;s.vx=s.vz=0;
      tell(s,"고정 · 햇빛을 살피세요","ok",.558);
    }else if(i.drag){
      s.miss++;tell(s,"노란 홈에 더 가까이","switch",.532);
    }
  }
  function step(s,i,dt){
    const [x,z]=sites[s.done];
    s.flow=(.366+.13*s.done)*Math.sin(1.904*s.elapsed+.815);
    if(!s.pinned){
      const drag=i.held&&i.drag;
      const dx=drag?(i.x-i.startX)*6.194:i.ax,dz=drag?(i.startY-i.y)*6.194:-i.ay;
      const speed=3.181/Math.max(1,Math.hypot(dx,dz));
      s.vx=approach(s.vx,dx*speed+s.flow+.354*Math.sin(.767*s.elapsed),5.181);
      s.vz=approach(s.vz,dz*speed-.194+.284*Math.sin(1.19*s.elapsed),4.839);
      s.x+=s.vx*dt;s.z+=s.vz*dt;
      s.dist=Math.hypot(s.x-x,s.z-z);
      if(Math.abs(s.x)>4.391||Math.abs(s.z)>5.483)return fail(s,"산호가 조류에 쓸려 나갔어요");
      return;
    }
    s.x=approach(s.x,x,9.32);s.z=approach(s.z,z,9.32);
    s.age+=dt;
    s.shade=approach(s.shade,i.held?1:0,7.56);
    const pulse=(s.age*(1+.066*s.done))%3.483;
    s.light=clamp(Math.min((pulse-.163)*1.54,(2.351-pulse)*1.93));
    s.bleach=clamp(s.bleach+dt*(Math.max(0,s.light-.451-s.shade*.876)*1.72-.124*s.shade));
    s.peak=Math.max(s.peak,s.bleach);
    if(s.bleach>=1)return fail(s,"강한 빛에 산호가 하얗게 변했어요");
    if(s.light<.562&&s.age>.86)s.root+=dt*(1-s.shade)*1.045;
    if(s.root>=1){
      s.done++;s.score+=Math.round(1412-s.bleach*692);
      tell(s,"활착 성공 · "+s.done+" / 6");
      if(s.done===6)return win(s);
      s.x=0;s.z=4.422;s.age=s.shade=s.light=s.root=0;s.pinned=false;
      s.dist=Math.hypot(s.x-sites[s.done][0],s.z-sites[s.done][1]);
      s.bleach*=.636;
    }
  }
  function hud(s){
    const cue=!s.pinned?s.dist<.914?"손 떼기 · 홈에 고정":s.flow<0?"← 조류 · 홈까지 끌기":"홈까지 끌기 · 조류 →":
      s.light>.362?"꾹 눌러 햇빛 가리기":s.age<.623?"빛을 가릴 준비":"손 떼기 · 뿌리 내리기";
    return {count:s.done+" / 6",label:"활착",cue,hot:s.pinned?s.light>.362:s.dist<.914,
      metric:s.pinned?"광량 "+Math.round(s.light*100)+"%":"홈까지 "+s.dist.toFixed(1)+" m",
      reading:"백화 "+Math.round(s.bleach*100)+"%",gauge:s.pinned?[s.light,0,.418]:[1-clamp(s.dist/8),.886,1]};
  }
  function build(k){
    const {T,v,main,m,mat,group,box,cylinder,range,ring,point,instances}=k;
    const reef=reefBasin(k,()=>-1.964,{distance:25});
    const coral=coralGarden(k);
    const rocks=[],barnacles=[];
    const crust=mat(0x728583,.143,.745,{bumpMap:m.leather.bumpMap,bumpScale:.054});
    for(let n=0;n<182;n++){
      const a=range(0,6.284),r=range(.07,1),x=5.297*r*Math.cos(a),z=6.48*r*Math.sin(a);
      const h=range(.552,1.15);
      rocks.push([x,-h-.165,z,1.445,h,1.278,0xdffae9,n]);
      if(r>.79)for(let b=0;b<6;b++){
        const q=range(.068,.164);
        barnacles.push([x+b*.174,-.213,z,q,.127,q,0xe7bfa2]);
      }
    }
    instances(new T.DodecahedronGeometry(1,0),crust,rocks,true);
    instances(new T.CylinderGeometry(.758,1,1,7),m.cream,barnacles);
    const yellow=new T.MeshBasicMaterial({color:0xffed42});
    const safe=new T.MeshBasicMaterial({color:0x44ffce});
    const pieces=sites.map(([x,z],j)=>{
      const b=group(main,x,-.123,-z);
      cylinder(b,m.cream,0,0,0,.721,.214,.849,14);
      cylinder(b,m.iron,0,.116,0,.531,.046,.625);
      const aim=ring(b,yellow,0,.201,0,.888,.059);
      const unit=group();
      cylinder(unit,m.brass,0,.071,0,.465,.142,.437,16);
      const plant=coral(unit,j);
      plant.g.position.y=.148;
      return {b,aim,unit,...plant};
    });
    const colonies=Array.from({length:24},(_,j)=>{
      const plant=coral(main,j,12);
      const a=.2618*j;
      plant.g.position.set(Math.cos(a)*6.531,-1.571,Math.sin(a)*8.142);
      plant.g.scale.setScalar(range(1.114,2.519));plant.g.rotation.y=-a*.238;
      return plant;
    });
    const cloth=group();
    const fabric=mat(0x009788,.087,.453,{transparent:true,opacity:.467,depthWrite:false,side:T.DoubleSide});
    for(let j=-3;j<=3;j++)box(cloth,fabric,j*.428,0,0,.372,.034,2.875);
    for(const d of [-1,1])box(cloth,m.brass,0,.022,d*1.424,3.118,.047,.084);
    const ray=new T.PointLight(0xffd564,2,5.314);main.add(ray);
    const cone=cylinder(main,new T.MeshBasicMaterial({color:0xffbd48,transparent:true,opacity:0,depthWrite:false,
      blending:T.AdditiveBlending}),0,0,0,.461,8.941,1.678);
    cone.rotation.z=-.298;
    const glints=Array.from({length:3},(_,j)=>shoal(k,main,12,j%2?0x25c3eb:0xf27820,2.446));
    const clamp=group();
    for(const d of [-1,1]){
      k.path(clamp,m.steel,[[d*.36,.182,0],[d*.584,.263,.318],[d*.549,.353,.816],[d*.178,.451,1.784]],.062);
      box(clamp,m.brass,d*.377,.137,0,.141,.294,.233,.051);
    }
    box(clamp,m.enamel,0,.472,1.979,.685,.269,.64,.072);
    return (s,t)=>{
      const menu=s.mode==="menu",n=Math.min(s.done,5);
      const x=menu?sites[0][0]:s.x,z=menu?sites[0][1]:s.z;
      reef(t,x,0,z);
      const light=s.light*(1-s.shade);
      k.sun.intensity=1.027+light*.939;
      ray.position.set(x,2.672,-z);ray.intensity=light*5.568;
      cone.position.set(x+1.33,4.217,-z);cone.material.opacity=.343*s.light;
      cone.visible=s.pinned;
      cloth.visible=s.shade>.03;cloth.position.set(x,1.846,-z);
      cloth.scale.x=s.shade;cloth.rotation.y=t*.17;
      pieces.forEach(({b,aim,g,skin,tint,unit},j)=>{
        const movable=j===n&&!menu&&s.mode!=="cleared";
        const growth=movable?s.root:1;
        unit.visible=menu||j<=n;
        unit.position.set(movable?x:b.position.x,movable?.034+.46*(s.pinned?Math.max(0,1-s.age*3):1):.034,movable?-z:b.position.z);
        g.scale.setScalar(.571+growth*.662);
        g.rotation.z=.057*Math.cos(t*2.431+j)+s.flow*(movable?.214:.03);
        skin.color.copy(k.color(tint)).lerp(k.color(0xffedde),movable?s.bleach:0);
        aim.visible=movable;
        aim.scale.setScalar(s.pinned?.448+s.root*.671:1+.077*Math.sin(3.131*t));
        aim.material=s.dist<.914?safe:yellow;
      });
      clamp.visible=!s.pinned;clamp.position.set(x,menu?.018:.471,-z);clamp.rotation.y=s.flow*.121;
      colonies.forEach(({g},j)=>g.rotation.z=.06*Math.cos(t*2.386+j));
      glints.forEach((fish,j)=>fish.position.set(7.764*Math.cos(.537*t+j),1.471,-6.947-j*1.372));
      if(menu){
        const a=Math.max(5.274,4.174/k.camera.aspect);
        k.look(point(x+a*.546,1.841+a*.221,z-a*.774),point(x+.184,.361,z+.345),0,48);
      }else{
        const r=Math.max(11.416,7.766/k.camera.aspect);
        k.look(point(.052*x,r*.798,.029*z-r*.604),point(.061*x,0,.061*z),0,53);
      }
      k.burst(s,pieces[n].unit.position,.563);
    };
  }
  function flat(c,s){
    sites.forEach(([x,z],j)=>{
      c.strokeStyle=j===s.done?"#ffdb22":"#fff";c.lineWidth=.12;
      c.beginPath();c.arc(x,-z,.914,0,Math.PI*2);c.stroke();
      if(j<s.done){c.fillStyle="#fa775b";c.fill();}
    });
    c.fillStyle=s.shade>.31?"#24fda8":"#ff5b53";c.fillRect(s.x-.42,-s.z-.42,.84,.84);
  }
  return {init,step,event,hud,build,flat,sites,limit:50,mist:[0x225669,13,43],shadows:13,
    summary:s=>"활착 6조각 · 최고 백화 "+Math.round(s.peak*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
