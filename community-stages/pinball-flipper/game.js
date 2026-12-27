"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const bumpers=[[-1.711,2.338,.669],[1.494,2.686,.712],[-.058,.435,.636]];
  const rails=[-1,1].flatMap(d=>[
    [4*d,-2.912,4*d,4.493],[4*d,4.493,2.545*d,5.938],[4*d,-2.912,2.074*d,-4.225],
    [2.971*d,-.804,2.411*d,-2.221],[2.411*d,-2.221,1.584*d,-2.849]
  ]);
  const targets=[-2.24,-1.12,0,1.12,2.24];
  const sideKeys={KeyA:0,ArrowLeft:0,KeyZ:0,KeyD:1,ArrowRight:1,KeyM:1,Slash:1,Space:2};
  const radius=.241,px=2.074,py=-4.225,arm=1.792,rest=-.476;
  function init(){
    return {x:3.517,y:-2.487,vx:0,vy:0,waiting:.821,angles:[rest,rest],flick:[0,0],flashes:[0,0,0],
      lit:0,sets:0,saves:0,returning:false,hitX:0,hitY:0};
  }
  function event(s,i,type){
    if(type!=="down"&&type!=="key")return;
    const n=type==="key"?sideKeys[i.code]:i.x<.5?0:1;
    if(n==null)return;
    if(n!==1)s.flick[0]=.107;
    if(n!==0)s.flick[1]=.107;
    s.feedback="switch";
  }
  function hit(s,value,name){
    if(s.mode!=="running")return;
    s.score+=value;s.done++;s.hitX=s.x;s.hitY=s.y;
    tell(s,name+"  +"+value,"ok",.412);
    if(s.score>=5000)win(s);
  }
  function segment(s,x,y,x2,y2,edge,angular=0){
    const dx=x2-x,dy=y2-y,f=clamp(((s.x-x)*dx+(s.y-y)*dy)/(dx*dx+dy*dy));
    const a=s.x-x-dx*f,b=s.y-y-dy*f,r=Math.hypot(a,b);
    if(r>=edge+radius||r<.00001)return;
    const nx=a/r,ny=b/r;
    s.x+=(edge+radius-r)*nx;s.y+=(edge+radius-r)*ny;
    const speed=s.vx*nx+s.vy*ny;
    const push=Math.max(0,(dx*ny-dy*nx)*f*angular);
    if(speed>=push)return;
    const change=(push-speed)*(angular?1.76:1.728);
    s.vx+=nx*change;s.vy+=ny*change;
    if(push>2.753&&!s.returning){
      s.saves++;s.returning=true;s.feedback="slide";
    }
  }
  function step(s,i,dt){
    const before=s.angles.slice();
    const held=[false,false];
    if(i.touches)for(const n of i.touches.values())held[n]=true;
    else if(i.held)held[i.startX<.5?0:1]=true;
    if(i.keys)for(const key of i.keys){
      if(sideKeys[key]===2)held.fill(true);
      else if(sideKeys[key]!=null)held[sideKeys[key]]=true;
    }
    for(let n=0;n<2;n++){
      s.flick[n]=Math.max(0,s.flick[n]-dt);
      const up=held[n]||s.flick[n]>0;
      s.angles[n]=clamp(s.angles[n]+dt*(up?12.753:-8.377),rest,.591);
    }
    for(let j=0;j<3;j++)s.flashes[j]=Math.max(0,s.flashes[j]-dt*4.156);
    if(s.waiting){
      s.waiting=Math.max(0,s.waiting-dt);
      if(s.waiting)return;
      if(s.miss===3){fail(s,"마지막 공이 빠졌어요");return;}
      s.vy=20.656+s.miss*.643;s.vx=-.312-s.miss*.109;s.feedback="slide";
    }
    s.vy-=dt*(14.052+1.938*s.score/5000);
    s.x+=s.vx*dt;s.y+=s.vy*dt;
    if(s.y>-2.5)s.returning=false;
    for(const wall of rails)segment(s,...wall,.085);
    if(s.y>5.473&&s.vy>0){
      const j=targets.findIndex(x=>Math.abs(s.x-x)<.554);
      s.y=5.473;s.vy*=-.874;
      if(j>=0){
        const fresh=!(s.lit&1<<j);
        s.lit|=1<<j;
        if(s.lit===31){s.lit=0;s.sets++;hit(s,1200,"궤도 완성");}
        else hit(s,fresh?325:200,"별");
      }
    }
    for(let j=0;j<bumpers.length;j++){
      const [x,y,r]=bumpers[j];
      const a=s.x-x,b=s.y-y,dist=Math.hypot(a,b);
      if(dist>=r+radius||dist<.00001)continue;
      const nx=a/dist,ny=b/dist,vel=s.vx*nx+s.vy*ny;
      s.x=x+nx*(r+radius);s.y=y+ny*(r+radius);
      if(vel>=0)continue;
      const impulse=-vel*1.853+4.986;
      s.vx+=nx*impulse;s.vy+=ny*impulse;
      if(!s.flashes[j]){
        s.flashes[j]=1;
        hit(s,225,"범퍼");
      }
    }
    for(let j=0;j<2;j++){
      const d=j?1:-1,a=s.angles[j];
      const angular=(a-before[j])/dt;
      segment(s,d*px,py,d*(px-arm*Math.cos(a)),py+arm*Math.sin(a),.177,-d*Math.max(0,angular));
    }
    const scale=Math.max(1,Math.hypot(s.vx,s.vy)/22.707);
    s.vx/=scale;s.vy/=scale;
    if(s.y<-6.65){
      s.miss++;s.waiting=1.118;
      tell(s,s.miss===3?"마지막 공":"다음 공","hit",.861);
      if(s.miss<3){s.y=-2.487;s.x=3.517;}
    }
  }
  function hud(s){
    return {label:"점수",count:s.score.toLocaleString("ko-KR"),metric:"목표 5,000",reading:"남은 공 "+(3-s.miss),gauge:[s.score/5000],
      cue:s.waiting?"자동 발사 · 공이 내려오면 탭":s.vy<0&&s.y<-2.257?(s.x<0?"왼쪽 화면을 누를 준비":"오른쪽 화면을 누를 준비"):"좌우를 눌러 튕기기",hot:s.miss>=2};
  }
  function build(k){
    const {T,main,v,m,mat,box,oval,group,mesh,rod,color}=k;
    const chrome=k.metal(0xb9c6ea,.218),ink=mat(0x0a102a,.16,.302),halo=lanternLight(k);
    const neon=(tone,power=1)=>mat(tone,.149,.309,{emissive:color(tone),emissiveIntensity:power});
    const pink=neon(0xff2a8a),blue=neon(0x04d9ff),amber=neon(0xffba29),violet=neon(0x843cff,.585);
    const paint=document.createElement("canvas");paint.width=768;paint.height=1152;
    const c=paint.getContext("2d"),sky=c.createRadialGradient(394,480,66,366,521,727);
    sky.addColorStop(0,"#672695");sky.addColorStop(.57,"#241453");sky.addColorStop(1,"#050f2e");
    c.fillStyle=sky;c.fillRect(0,0,768,1152);
    for(let j=0;j<624;j++){
      c.fillStyle=["#8894ff","#ffacda","#c8e9ff"][j%3];
      c.fillRect(k.random()*768,k.random()*1152,1+j%3,1+j%4);
    }
    c.save();c.translate(384,686);c.rotate(-.231);
    for(let j=0;j<6;j++){
      c.strokeStyle=j%2?"#7840b6":"#b33795";c.lineWidth=3;
      c.beginPath();c.ellipse(0,0,264+j*48,166+j*69,0,0,6.284);c.stroke();
    }
    const planet=c.createLinearGradient(-42,-115,29,121);
    planet.addColorStop(0,"#ff6887");planet.addColorStop(.422,"#b62b94");planet.addColorStop(1,"#211046");
    c.fillStyle=planet;c.beginPath();c.arc(0,0,122,0,6.284);c.fill();
    c.strokeStyle="#ffa75e";c.lineWidth=17;c.beginPath();c.ellipse(0,0,212,52,0,-.884,4.012);c.stroke();
    c.restore();
    c.textAlign="center";c.fillStyle="#ffca84";c.font="900 italic 46px sans-serif";c.fillText("S A T U R N",384,915);
    const map=new T.CanvasTexture(paint);map.encoding=T.sRGBEncoding;
    const print=mesh(main,new T.MeshBasicMaterial({map}),new T.PlaneGeometry(8.183,12.627));
    print.receiveShadow=false;
    box(main,ink,0,0,-.783,8.899,13.19,1.553,.243);
    for(const d of [-1,1]){
      box(main,chrome,d*4.272,0,.087,.467,12.958,.83,.126);
      box(main,d>0?pink:blue,d*4.29,0,.508,.133,12.87,.042,.017);
      for(let j=0;j<9;j++)dialPlate(k,main,d*4.301,j*1.468-5.901,.548,.067,.05,m.iron,6);
      box(main,m.iron,0,d*6.238,.069,8.537,.47,.637,.114);
      box(main,amber,0,d*6.264,.395,8.439,.089,.045,.02);
    }
    rails.forEach(([x,y,X,Y],j)=>{
      const material=x<0?blue:pink;
      rod(main,chrome,[x,y,.179],[X,Y,.179],.148);
      rod(main,material,[x,y,.323],[X,Y,.323],.046);
      if(j%5===4||j%5===3){
        dialPlate(k,main,x,y,.207,.219,.414,ink);
        bezel(k,main,x,y,.423,.156,.036,material);
        const g=halo(main,x<0?0x3af3ff:0xff266e,1.153);g.position.set(x,y,.49);
      }
    });
    const stars=targets.map((x,j)=>{
      const root=group(main,x,5.746,.214);
      box(root,ink,0,0,0,1.025,.621,.437,.076);
      const shape=new T.Shape();
      for(let n=0;n<10;n++){
        const a=Math.PI*n/5,r=n%2?.131:.298;
        shape[n?"lineTo":"moveTo"](Math.sin(a)*r,Math.cos(a)*r);
      }
      shape.closePath();
      const star=mesh(root,amber,new T.ExtrudeGeometry(shape,{depth:.07,bevelThickness:.012,bevelSize:.014,bevelSegments:2}),0,0,.223);
      const aura=halo(root,0xffbd3e,1.638);aura.position.z=.367;
      return {star,aura};
    });
    const disks=bumpers.map(([x,y,r],j)=>{
      const g=group(main,x,y,.071),edge=[blue,pink,amber][j];
      dialPlate(k,g,0,0,.151,r,.32,chrome);
      bezel(k,g,0,0,.222,r,.062,edge);
      dialPlate(k,g,0,0,.423,r*.871,.269,ink);
      bezel(k,g,0,0,.533,r*.812,.039,edge);
      inscription(k,g,0,0,.564,r*.674,"225","#fff6b8",["#1453af","#bd1062","#9b4416"][j]);
      const glint=halo(g,[0x2fc6ff,0xef2672,0xffbc21][j],3.24);glint.position.z=.619;
      return {g,glint};
    });
    const paddles=[-1,1].map(d=>{
      const g=group(main,d*px,py,.212),x=-d*arm;
      box(g,chrome,x/2,0,0,arm+.361,.431,.428,.158);
      box(g,d===1?pink:blue,x/2,0,.207,arm+.171,.255,.082,.036);
      dialPlate(k,g,0,0,.247,.222,.12,ink);
      bezel(k,g,0,0,.334,.137,.039,m.brass);
      dialPlate(k,g,0,0,.336,.078,.042,m.steel,6);
      for(let n=0;n<3;n++)rod(g,ink,[x*(.61+n*.086),-.094,.249],[x*(.57+n*.086),.094,.25],.033);
      return g;
    });
    const ball=group(),alloy=mat(0xd2efff,.617,.116,{emissive:color(0xa9ebff),emissiveIntensity:.345});
    oval(ball,alloy,0,0,0,radius);
    oval(ball,neon(0xffffff),-.067,.071,.192,.052);
    const flash=halo(ball,0xbdf1ff,1.184);flash.position.z=.205;flash.material.opacity=.512;
    const dots=Array.from({length:8},(_,j)=>oval(main,j<4?blue:violet,0,0,0,.079-j*.009));
    return (s,t)=>{
      const idle=s.mode==="menu";
      disks.forEach(({g,glint},j)=>{
        const power=idle?.35+.29*Math.sin(3.27*t+j*2):s.flashes[j];
        glint.material.opacity=.13+power*.737;g.position.z=.073-.147*power;
      });
      stars.forEach(({star,aura},j)=>{
        const on=idle?Math.floor(t*3.5)%6>=j:s.lit&1<<j;
        star.material=on?amber:chrome;aura.visible=!!on;
      });
      paddles.forEach((g,j)=>g.rotation.z=(j?-1:1)*(idle?Math.sin(t*2.11+j)*.338:s.angles[j]));
      ball.visible=s.miss<3;ball.position.set(idle?-.718:s.x,idle?-1.712:s.y,.258);
      dots.forEach((o,j)=>{
        o.visible=!idle&&!s.waiting&&!k.reduced;
        const r=.021+.0053*j;
        o.position.set(s.x-r*s.vx,s.y-r*s.vy,.138);
      });
      k.burst(s,v(s.hitX,s.hitY,.609),.452);
      const range=Math.max(16.241,9.947/k.camera.aspect);
      if(idle)k.look(v(3.04,-6.518,k.portrait?21.331:13.922),v(0,.131,0),.061,57);
      else k.look(v(0,-range*.232,range),v(0,-.235,0),0,54);
    };
  }
  function flat(c,s){
    c.fillStyle="#20194a";c.fillRect(-4,-6,8,12);c.strokeStyle="#5deaff";c.lineWidth=.185;
    function line(x,y,X,Y){c.beginPath();c.moveTo(x,-y);c.lineTo(X,-Y);c.stroke();}
    rails.forEach(r=>line(...r));
    s.angles.forEach((a,j)=>{const d=j?1:-1;line(d*px,py,d*(px-arm*Math.cos(a)),py+arm*Math.sin(a));});
    for(const [x,y,r] of [...bumpers,[s.x,s.y,radius]]){
      c.fillStyle=r===radius?"#fff":"#f35993";c.beginPath();c.arc(x,-y,r,0,6.284);c.fill();
    }
    targets.forEach((x,j)=>{c.fillStyle=s.lit&1<<j?"#ffca47":"#888";c.fillRect(x-.474,-5.98,.948,.427);});
  }
  return {init,step,event,hud,build,flat,sideKeys,limit:95,shadows:8,night:true,summary:s=>"플리퍼 반격 "+s.saves+"회 · 범퍼와 별 "+s.done+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
