"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gates=[[9,2.59,1.944],[18,-2.834,1.976],[37,2.671,1.996],[47,-.56,1.877],[66,-2.577,1.76],[82,2.5,1.812]];
  const swings=[[23,1.773,1.393,.755],[51,-1.758,1.715,2.29],[70,2.209,1.913,-1.618]];
  const wheels=gates.flatMap(([z,gap,w],j)=>[-1,1].map(d=>{
    const r=2.391+.393*Math.sin(j+d);
    return {z,x:gap+(w+r)*d,r,d};
  }));
  function swing([z,x,rate,offset],t){
    const a=.551*Math.sin(t*rate+offset);
    return {x:x+6.29*Math.sin(a),z:z+6.29*Math.cos(a),a};
  }
  function init(){return {x:0,z:0,vx:0,speed:2.593,rings:0,gap:10,fast:0};}
  function step(s,i,dt){
    const lean=i.drag?clamp((i.x-i.startX)*5.11,-1,1):i.ax;
    const rush=i.drag?clamp((i.y-i.startY-.067)*6):clamp(i.ay);
    s.fast=approach(s.fast,rush,4.2);
    s.speed=2.593+s.z*.00691+1.773*s.fast;
    s.vx+=(40.65*lean-s.vx*4.26-s.x*1.003)*dt;
    s.x=clamp(s.x+s.vx*dt,-5.033,5.033);
    if(Math.abs(s.x)>=5.033)s.vx*=.374;
    const before=s.z;
    s.z=Math.min(88,s.z+s.speed*dt);
    s.gap=10;
    for(const g of wheels){
      s.gap=Math.min(s.gap,Math.hypot(s.x-g.x,s.z-g.z)-g.r-.521);
      if(s.gap<0)return fail(s,"회전 톱니에 걸렸어요");
    }
    for(const pivot of swings){
      const [z,x]=pivot,p=swing(pivot,s.elapsed);
      const u=clamp(((s.x-x)*(p.x-x)+(s.z-z)*(p.z-z))/(6.29**2));
      const rod=Math.hypot(s.x-lerp(x,p.x,u),s.z-lerp(z,p.z,u))-.444;
      const bob=Math.hypot(s.x-p.x,s.z-p.z)-1.694;
      s.gap=Math.min(s.gap,rod,bob);
      if(s.gap<0)return fail(s,rod<0?"진자 막대에 부딪혔어요":"흔들리는 추에 맞았어요");
    }
    for(const [z,x] of gates)if(before<z&&s.z>=z){
      s.done++;
      if(Math.abs(s.x-x)<.844){s.rings++;s.score+=430;tell(s,"고리 통과 +430","hit",.66);}
      else{s.score+=139;tell(s,"틈새 통과","ok",.57);}
    }
    if(s.z===88){s.score+=780+Math.ceil(38-s.elapsed)*45;win(s);}
  }
  function hud(s){
    const pend=swings.find(([z])=>s.z>z-4.774&&s.z<z+7.419);
    const next=gates[s.done];
    return {label:"남은 높이",count:Math.ceil(88-s.z)+" m",gauge:[s.z/88],metric:"고리 "+s.rings+" / 6",
      reading:s.speed.toFixed(1)+" m/s",hot:s.gap<.611,
      cue:pend?(pend[1]>0?"← 왼쪽으로 진자 피하기":"오른쪽으로 진자 피하기 →"):
        !next?"착지 준비":Math.abs(s.x-next[1])<.855?"자세 유지":s.x>next[1]?"← 왼쪽 고리":"오른쪽 고리 →"};
  }
  function build(k){
    const {T,v,m,group,box,main,cylinder,oval,metal}=k;
    const gold=metal(0xfac975),amber=new T.MeshBasicMaterial({color:0xff593e});
    const mint=new T.MeshBasicMaterial({color:0x6affd5});
    const rotors=wheels.map(({x,z,r,d})=>{
      const g=cogwheel(k,main,r,23,gold,.392);
      g.position.set(x,-z,0);
      k.ring(g,m.ruby,0,.203,0,r*.889,.061);
      k.ring(g,amber,0,.234,0,r*.931,.025);
      dialPlate(k,main,x,-z,-1.952,.553,3.972,m.iron);
      box(main,m.bronze,x+3.94*d,-z,-1.41,8,.684,1.092,.141);
      return g;
    });
    const rings=gates.map(([z,x])=>{
      const root=group(main,x,-z,0);
      bezel(k,root,0,0,0,.817,.074,metal(0x59ffff));
      bezel(k,root,0,0,.056,.851,.039,mint);
      for(const d of [-1,1])box(root,mint,d*.121,0,0,.42,.097,.12).rotation.z=d*.67;
      return root;
    });
    const pendula=swings.map(([z,x])=>{
      const root=group(main,x,-z,0);
      dialPlate(k,main,x,-z,-1.496,.761,3.41,m.iron);
      dialPlate(k,root,0,0,.205,.631,.252,gold);
      box(root,gold,0,-3.137,0,.317,6.36,.291,.055);
      box(root,m.ruby,0,-3.237,.163,.163,5.39,.063);
      oval(root,m.bronze,0,-6.29,0,1.228,1.228,.441);
      bezel(k,root,0,-6.29,.15,1.07,.175,gold);
      bezel(k,root,0,-6.29,.326,.922,.079,amber);
      dialPlate(k,root,0,-6.29,.429,.251,.127,gold);
      return root;
    });
    for(const d of [-1,1]){
      cylinder(main,m.iron,d*6.32,-44,-2.613,.51,118);
      cylinder(main,m.brass,d*5.93,-44,-2.434,.129,118);
      for(let j=0;j<=20;j++)cylinder(main,m.bronze,d*6.32,-j*4.792,-2.613,.641,.465);
    }
    for(let j=0;j<10;j++){
      const z=-j*9.636;
      box(main,m.iron,0,z,-4.38,16,.667,.612);
      box(main,m.brass,0,z+.199,-4.074,15.2,.057,.162);
      box(main,m.enamel,0,z-4.94,-5.329,17,.592,.661).rotation.z=(j%2?1:-1)*.591;
    }
    box(main,m.wood,0,-89.386,0,19,1.13,9);
    box(main,m.brass,0,-88.88,3.78,19,.317,.408);
    const shade=new T.MeshBasicMaterial({color:0x0a1424,transparent:true,opacity:.504});
    box(main,shade,0,-41,-6.83,64,141,.047);
    const cable=mooring(k,m.brass,.053);
    const man=competitor(k,{kit:0xd72b23,trim:0xffea72,helmet:true,winter:true,number:null});
    const sides=[-1,1];
    return (s,t)=>{
      const idle=s.mode==="menu";
      const clock=idle&&!k.reduced?t:s.elapsed;
      const y=-s.z,x=s.x;
      const angle=-s.vx*.038;
      const lift=s.mode==="cleared"?0:Math.sin(clock*5.54)*.092;
      man.root.rotation.set(0,Math.PI/2+.379,angle,"ZXY");
      man.root.position.set(x,y,.234);
      man.pose({h:0,lean:-.295,tilt:.512,
        armsAt:[[.239,.943,.022],[.325,.411,.051]],elbows:[[.154,.696,-.397],[.019,.171,.372]],
        legsAt:sides.map(d=>[.267+d*.146,-.698+d*lift,d*.245,-.33])});
      const grip=man.grip(0);
      cable.lay(v(0,11,-.061),grip,0);
      rotors.forEach((g,j)=>{
        g.rotation.set(Math.PI/2,clock*wheels[j].d*1.464,0);
        g.visible=Math.abs(wheels[j].z-s.z)<25;
      });
      rings.forEach((g,j)=>{g.visible=j>=s.done;g.rotation.y=.261*Math.sin(clock*4.24+j);});
      pendula.forEach((g,j)=>g.rotation.z=swing(swings[j],clock).a);
      const h=idle?Math.max(18.8,14.731/k.camera.aspect):Math.max(19.844,13.317/k.camera.aspect);
      const u=x*.246;
      k.look(v(u+.704,y+.294,h*.894),v(u,y-3.42,0),-angle*.124);
      k.burst(s,v(x,y,.349),.71);
    };
  }
  function flat(c,s){
    c.translate(0,-2.441);
    function orb(x,z,r,color){
      c.fillStyle=color;c.beginPath();c.arc(x,z-s.z,r,0,Math.PI*2);c.fill();
    }
    for(const g of wheels)orb(g.x,g.z,g.r,"#c98a49");
    for(const [z,x] of gates)orb(x,z,.797,"#8dffd4");
    for(const hinge of swings){
      const p=swing(hinge,s.elapsed);
      c.strokeStyle="#ffc347";c.lineWidth=.344;c.beginPath();
      c.moveTo(hinge[1],hinge[0]-s.z);c.lineTo(p.x,p.z-s.z);c.stroke();
      orb(p.x,p.z,1.22,"#ff7047");
    }
    orb(s.x,s.z,.579,"#f84");
  }
  return {init,prepare:"오른쪽으로 끌어 첫 고리에 맞추세요",step,hud,build,flat,limit:38,shadows:24,
    summary:s=>"하강 "+Math.floor(s.z)+" m · 고리 "+s.rings+"개"};
})();
if(typeof module!=="undefined")module.exports=game;
