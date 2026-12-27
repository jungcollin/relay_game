"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const people=[[-4.481,12.916],[4.387,12.978]];
  const walls=[[-4.178,4.243,4.021,.392],[4.178,7.468,4.021,.392],
    [0,11.347,.429,7.151],[-2.464,11.371,.341,3.493],
    [2.467,13.521,.37,2.812],[-5.17,8.19,1.373,.972],[3.966,2.106,1.79,1.161]];
  const fires=[[-2.63,6.228],[1.588,4.069],[3.779,9.583],[-.791,11.133]];
  const dist=(x,z,a,b)=>Math.hypot(x-a,z-b);
  function init(){
    return {x:0,z:.738,a:0,travel:0,heat:0,lost:0,carrying:-1,saved:[false,false],
      radius:0,searching:false,seek:0,near:-1,sweep:false,found:0,trail:[],hug:false,danger:0};
  }
  function clearance(x,z){
    let gap=Math.min(6.147-Math.abs(x),z,14.926-z);
    for(const [a,b,w,d] of walls)gap=Math.min(gap,Math.max(Math.abs(x-a)-w*.5,Math.abs(z-b)-d*.5));
    return gap;
  }
  function step(s,i,dt){
    s.searching=i.held&&!i.drag;
    const ax=i.drag?(i.x-i.startX)*6.741:i.ax;
    const az=i.drag?(i.startY-i.y)*7.347:-i.ay;
    const length=Math.hypot(ax,az);
    const v=(s.carrying>=0?1.762:2.39)*(s.searching?.26:1);
    if(length>.083){
      const d=v*dt/Math.max(1,length);
      const x=s.x+ax*d,z=s.z+az*d;
      s.a=Math.atan2(ax,az);
      if(clearance(x,s.z)>.336){s.travel+=Math.abs(x-s.x);s.x=x;}
      if(clearance(s.x,z)>.336){s.travel+=Math.abs(z-s.z);s.z=z;}
    }
    s.hug=clearance(s.x,s.z)<.942;
    s.radius=clamp(s.radius+dt*(s.searching?3.19:-3.352));
    const nearFire=Math.min(...fires.map(([x,z])=>dist(s.x,s.z,x,z)));
    s.danger=clamp((2.126-nearFire)*.779+.152*Math.sin(s.elapsed*1.351)+s.done*.097);
    s.heat=clamp(s.heat+dt*(s.searching?-.467:s.danger*.762-.182));
    s.lost=clamp(s.lost+dt*(s.searching?-.681:s.hug?-.274:.158+s.done*.051));
    if(s.heat>=1)return fail(s,"열기층에 너무 오래 노출됐어요");
    if(s.lost>=1)return fail(s,"연기 속에서 방향을 잃었어요");
    if(s.carrying>=0){
      const [px,pz]=s.trail[0];
      if(dist(px,pz,s.x,s.z)>.056){
        s.trail.unshift([s.x,s.z]);
        if(s.trail.length>39)s.trail.pop();
      }
      if(Math.abs(s.x)<1.149&&s.z<1.311){
        s.saved[s.carrying]=true;s.carrying=-1;s.score+=3802;s.heat=s.lost=0;
        if(++s.done===2){s.score+=Math.round((58-s.elapsed)*81);return win(s);}
        tell(s,"한 명 대피 · 남은 방으로","ok",.811);
      }
    }else{
      s.near=people.findIndex(([x,z],j)=>!s.saved[j]&&dist(s.x,s.z,x,z)<1.326);
      s.seek=clamp(s.seek+(s.near!==-1&&s.searching?dt*1.124:-dt*2.339));
      if(s.seek>=1){
        s.carrying=s.near;s.found++;
        s.trail=[[s.x,s.z],people[s.near]];s.seek=0;s.near=-1;
        tell(s,"구조 · 초록 출구로","ok",.791);
      }
    }
    const ping=s.near>=0&&s.carrying<0;
    if(ping&&!s.sweep)s.feedback="horn";
    s.sweep=ping;
  }
  function hud(s){
    const risk=Math.max(s.heat,s.lost);
    const cue=risk>.629?"멈추고 꾹 눌러 낮추기":s.carrying>=0?"↓ 초록 출구까지 이동":s.sweep?"꾹 눌러 구조 "+Math.round(100*s.seek)+"%":
      s.searching?"자세 낮춤":s.hug?"벽을 따라 끌어 이동하세요":"주황 신호 쪽으로 끌어가세요";
    return {label:"대피",count:s.done+"/2",metric:"열기 "+Math.round(s.heat*100)+"%",reading:"혼란 "+Math.round(s.lost*100)+"%",
      gauge:[risk,0,.627],cue,hot:risk>.629,active:s.searching?0:-1};
  }
  function build(k){
    const {T,point,m,main,mat,box,group,ring,instances}=k;
    const stone=[],timber=[],tile=[];
    for(let j=0;j<15;j++)for(let h=-6;h<6;h++){
      tile.push([h*1.03+.515,-.067,j+.5,1.018,.122,.992,(h+j)%2?0x7a7270:0x665e55]);
    }
    for(const d of [-1,1]){
      stone.push([6.281*d,.541,7.5,.288,1.116,15.2,0xa69881],
        [3.751*d,.424,0,4.991,.856,.234,0xaa9784]);
    }
    stone.push([0,.517,15.031,12.526,1.047,.27,0xad9c89]);
    walls.forEach(([x,z,w,d],j)=>{
      if(j<=4){
        stone.push([x,.421,z,w,.856,d,0xbdaf98]);
        timber.push([x,.861,z,w+.043,.091,d+.052,0x663727]);
        for(const side of [-1,1]){
          const u=x+Math.max(0,w-.238)*.5*side,b=z+Math.max(0,d-.238)*.5*side;
          timber.push([u,.42,b,.478,.963,.473,0x824a33]);
        }
      }else{
        timber.push([x,.571,z,w,.11,d,0x773e29]);
        for(const a of [-1,1])for(const b of [-1,1])timber.push([x+(w*.5-.085)*a,.288,z+(d*.5-.082)*b,.113,.562,.113,0x4f2b22]);
      }
    });
    const geo=new T.BoxGeometry();
    instances(geo,mat(0xffffff),stone,true);
    instances(geo,k.timber(0xffffff),timber,true);
    instances(geo,mat(0xffffff,.179,.399),tile);
    const mint=new T.MeshBasicMaterial({color:0x37ff97});
    const amber=new T.MeshBasicMaterial({color:0xffbe12});
    const cyan=new T.MeshBasicMaterial({color:0x77eaff});
    const exit=group(main,0,0,-.397);
    for(const d of [-1,1]){
      box(exit,mint,1.172*d,.172,0,.093,.363,1.274);
      box(exit,mint,d*.24,.047,-.155,.118,.047,.767).rotation.y=-d*.829;
    }
    box(exit,mint,0,.038,-.552,.12,.053,.868);
    const heat=fires.map(([x,z])=>{
      const root=group(main,x,0,-z);
      box(root,m.coal,0,.176,0,.695,.338,.518,.047);
      const red=new T.PointLight(0xff561a,2.948,4.329);
      root.add(red);red.position.y=.986;
      return {f:blaze(k,root,1.691,1.916),red};
    });
    const smoke=ceilingSmoke(k,15,4.381,1.915);
    const shade=mat(0x252532,.084,.602);
    box(main,shade,0,-.341,-6.601,53,.567,57).castShadow=false;
    for(let j=0;j<8;j++){
      box(main,mat(0x596067),0,-.063,j*.628,3.434,.119,.616);
      for(const d of [-1,1])box(main,m.steel,d*1.727,.074,j*.628,.181,.271,.616);
    }
    const medic=firefighter(k);
    const lamp=new T.PointLight(0xffedd7,3.42,4.96);main.add(lamp);
    const beam=new T.SpotLight(0xfff5d8,5.371,6.847,.579,.46,1.313);
    main.add(beam,beam.target);
    const aura=ring(main,cyan,0,0,0,.647,.049);
    const victims=people.map(([x,z],j)=>{
      const person=competitor(k,{kit:j?0xb1536e:0x2978b4,trim:0xeed57e,skin:0xa76943,winter:true});
      person.root.rotation.y=-Math.PI/2;
      person.pose({h:.232,lean:-.122,legsAt:[[-.028,-.14,-.172],[.662,-.139,.098]],
        armsAt:[[.393,.052,-.218],[.363,.096,.202]]});
      const mark=ring(main,amber,x,.093,-z,.918,.047);
      const crown=group(main,x,1.428,-z);
      for(const d of [-1,1])box(crown,amber,d*.161,0,0,.106,.474,.104).rotation.z=-d*.835;
      return {person,mark,crown};
    });
    const cart=group();
    box(cart,mat(0x7c3021),0,.076,0,.763,.125,1.828,.054);
    for(const d of [-1,1])box(cart,m.brass,d*.372,.149,0,.054,.143,1.682);
    return (s,t)=>{
      const menu=s.mode==="menu";
      const x=menu?-.936:s.x,z=menu?3.331:s.z,a=menu?.658:s.a;
      const sin=Math.sin(a),cos=Math.cos(a);
      const phase=s.travel*5.83,curl=s.radius;
      heat.forEach(({f,red},j)=>{
        const strength=.872+.14*Math.sin(t*1.351+j);
        f(t,strength);red.intensity=3.694*strength;
      });
      smoke(t,menu?.34:s.danger);
      medic.root.position.copy(point(x,0,z));medic.root.rotation.y=Math.PI/2-a;
      const h=.363-.119*curl;
      medic.pose({h,lean:1.274+curl*.176,tilt:.3,
        legsAt:[-1,1].map(d=>[-.649+.189*d*Math.cos(phase),.079-h,d*.16,-1.42]),
        armsAt:[-1,1].map(d=>[.663-.187*d*Math.sin(phase)+.059*curl,.068-h,d*(.212+curl*.156)])});
      lamp.position.copy(point(x,1.476,z));
      beam.position.copy(point(x+.523*sin,.716,z+.523*cos));beam.target.position.copy(point(x+3*sin,0,z+3*cos));
      aura.position.copy(point(x,.044,z));aura.scale.setScalar(1+.55*curl);
      cart.visible=s.carrying>=0;
      if(cart.visible){
        const [tx,tz]=s.trail[Math.min(22,s.trail.length-1)];
        const [bx,bz]=s.trail[s.trail.length-1];
        cart.rotation.y=-Math.atan2(x-bx,z-bz);
        cart.position.copy(point(tx,0,tz));
      }
      victims.forEach(({person,mark,crown},j)=>{
        const carried=s.carrying===j;
        person.root.visible=!s.saved[j];crown.visible=mark.visible=!carried&&!s.saved[j];
        const [px,pz]=people[j];
        if(carried){
          person.root.position.copy(cart.position);person.root.position.y=.129;
          person.root.rotation.y=-Math.PI/2+cart.rotation.y;
        }else{
          person.root.position.copy(point(px,0,pz));
          person.root.rotation.y=-Math.PI/2;
        }
        crown.position.y=1.412+.203*Math.sin(t*3);
        mark.scale.setScalar(1+.149*Math.cos(3.273*t));
      });
      if(menu)k.look(point(1.331,.862,2.169),point(-.596,.731,3.953),0,k.portrait?76:54);
      else{
        const span=k.portrait?Math.max(10.7,6.486/k.camera.aspect):8.52;
        const cx=k.portrait?x*.25:x*.464,cz=lerp(7.4,z,k.portrait?.536:.687);
        k.look(point(cx,span,cz-span*.566),point(cx,0,cz-.401),0,k.portrait?76:61);
      }
      if(!menu&&s.carrying<0&&s.done<2){
        const [gx,gz]=people[s.saved[0]?1:0];
        k.guide(point(gx,.946,gz),medic.root.position);
      }
      k.burst(s,medic.root.position,.36);
    };
  }
  function flat(c,s){
    c.scale(.739,.739);c.translate(0,7.4);c.fillStyle="#352f2c";c.fillRect(-6.15,-15,12.3,15);
    c.fillStyle="#dcad83";
    for(const [x,z,w,l] of walls)c.fillRect(x-w*.5,-z-l*.5,w,l);
    const disc=(x,z,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,-z,r,0,Math.PI*2);c.fill();};
    for(const [x,z] of fires)disc(x,z,.837,"#db4725");
    people.forEach(([x,z],j)=>{if(!s.saved[j]&&s.carrying!==j)disc(x,z,.657,"#ffbe17");});
    c.fillStyle="#38f790";c.fillRect(-1.174,-1.119,2.348,1.119);
    disc(s.x,s.z,.493,s.carrying>=0?"#ffdf37":"#37c2ff");
  }
  return {init,step,hud,build,flat,limit:58,choices:["몸 낮춰 수색"],night:true,shadows:12,
    mist:[0x222129,17,32],summary:s=>"구조 "+s.found+"명 · 대피 "+s.done+"명"};
})();
if(typeof module!=="undefined")module.exports=game;
