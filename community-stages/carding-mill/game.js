"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const fibers=[.07,-.051,.14,.021,.107,-.091];
  const need=s=>.244+.578*s.load+fibers[Math.min(5,s.done)];
  function init(){return {load:.257,speed:.422,set:.422,angle:0,twist:0,snap:0,fill:0,stock:0,perfect:0};}
  function event(s,i,type){
    if(type==="move")s.set=clamp(s.set-i.dy*2.542,.087,.969);
    if(type==="up"&&!i.drag&&i.hold<.296&&s.stock===0){
      const excess=s.load>.581;
      s.stock=.456;s.load=clamp(s.load+.461);
      s.feedback=excess?"miss":"switch";
      if(excess){
        s.twist+=.667;
        tell(s,"너무 많은 양모","miss",.655);
      }
    }
  }
  function step(s,i,dt){
    s.set=clamp(s.set-i.ay*.527*dt,.087,.969);
    s.speed=approach(s.speed,s.set,5.887);
    s.stock=Math.max(0,s.stock-dt);
    s.angle+=dt*s.speed*10.841;
    const gap=s.speed-need(s),ok=Math.abs(gap)<.127;
    if(s.elapsed>1.872){
      s.twist=clamp(s.twist+dt*(gap<-.177?.273-1.632*gap:-.196));
      s.snap=clamp(s.snap+dt*(gap>.171?.222+1.323*gap:-.208));
    }
    if(s.twist>=1)return fail(s,"원모가 빗에 엉켰어요");
    if(s.snap>=1)return fail(s,"섬유 다발이 끊어졌어요");
    if(s.load<=0)return;
    const pull=(.0145+.1455*s.speed)*dt;
    s.load=clamp(s.load-pull);
    if(ok){
      s.fill+=pull*2.548;
      if(Math.abs(gap)<.046)s.perfect+=dt;
      if(s.fill>=1){
        s.done++;s.fill-=1;s.score+=510;
        tell(s,"슬라이버 "+s.done+" / 6","ok",.612);
        if(s.done===6){s.score+=Math.round(s.perfect*38+(48-s.elapsed)*35);win(s);}
      }
    }
  }
  function hud(s){
    const goal=need(s);
    return {label:"슬라이버",count:s.done+" / 6",metric:"원모 "+Math.round(s.load*100)+"%",
      reading:Math.round(s.speed*180)+" rpm",gauge:[s.speed,goal-.127,goal+.127],hot:s.snap>.53||s.twist>.53,
      cue:s.snap>.54?"끊김 주의 · 아래로 끌기":s.twist>.54?"엉킴 주의 · 위로 끌기":s.load<.26?"탭해 양털 넣기":
        s.speed<goal-.086?"위로 끌어 가속":s.speed>goal+.086?"아래로 끌어 감속":"고르게 빗는 중"};
  }
  function build(k){
    const {T,main,v,group,box,cylinder,mat,metal,mesh,oval,m,path}=k;
    const textile=fabric(k);
    const wool=textile(0xffefd6),felt=textile(0xf7e2c0);
    const green=mat(0x114a47,.29,.257),steel=metal(0x7d95a1),brass=metal(0xe9ae5b);
    box(main,m.walnut,0,-.636,0,10.431,1.128,3.826,.154);
    box(main,green,0,-.107,0,10.531,.313,3.931,.11);
    k.contact(main,0,-1.207,0,18.112,8.33,.874);
    for(const d of [-1,1]){
      for(const x of [-.826,1.626]){
        box(main,green,x,.935,d*1.504,.379,2.153,.249,.076);
      }
      box(main,green,.456,2.072,d*1.504,3.091,.328,.263,.039);
    }
    function drum(x,y,r,amount){
      const body=group(main,x,y,0);
      dialPlate(k,body,0,0,0,r,2.375,steel);
      const teeth=new T.InstancedMesh(new T.ConeGeometry(.044,.167,3),m.steel,amount*16);
      const pose=new T.Object3D();
      for(let j=0;j<amount;j++){
        const a=j*Math.PI*2/amount;
        for(let h=0;h<16;h++){
          pose.position.set((r+.058)*Math.cos(a),(r+.058)*Math.sin(a),(h-7.5)*.136);
          pose.rotation.z=a-1.316;pose.updateMatrix();teeth.setMatrixAt(j*16+h,pose.matrix);
        }
      }
      body.add(teeth);
      dialPlate(k,body,0,0,1.224,r,.127,green);
      bezel(k,body,0,0,1.286,r*.948,.052,brass);
      for(let n=0;n<4;n++)box(body,brass,0,0,1.308,r*1.793,.071,.063).rotation.z=n*Math.PI/4;
      dialPlate(k,body,0,0,1.451,.177,.573,m.iron);
      dialPlate(k,body,0,0,1.773,.241,.085,brass,8);
      return body;
    }
    for(const d of [-1,1]){
      k.rod(main,green,[.028,2.163,1.551*d],[.937,3.913,1.551*d],.116);
      k.rod(main,green,[-2.873,1.893,1.445*d],[-2.873,.065,1.445*d],.139);
      k.rod(main,green,[-4.305,.08,1.013*d],[-4.446,3.091,1.013*d],.132);
      k.rod(main,brass,[-4.461,2.853,1.013*d],[-2.861,2.591,1.013*d],.091);
    }
    const big=drum(-.549,1.912,1.496,56),small=drum(1.936,2.22,.73,26);
    const feed=drum(-2.873,1.893,.515,22),worker=drum(.937,3.913,.719,26);
    const rail=group(main,-3.688,2.351,0);
    for(let d of [-1,1]){
      box(rail,green,d*.827,1.159,0,.16,2.497,2.341,.048).rotation.z=-d*.322;
      box(rail,brass,d*1.211,2.316,0,.269,.116,2.397,.041);
    }
    const bunch=group(rail);
    const seed=new T.IcosahedronGeometry(1,1);
    for(let j=0;j<27;j++){
      const h=k.range(.131,1.511),w=k.range(.234,.452);
      const ball=mesh(bunch,wool,seed,k.range(-1,1)*(.273+.248*h),h,k.range(-1.001,1.001));
      ball.scale.set(w,w*.937,w*.862);
    }
    for(let j=0;j<11;j++)oval(main,brass,-4.742+.953*j,-.116,1.972,.049);
    const wheel=spool(k,main,3.804,1.396,0,1.143,1.424,felt);
    wheel.base.rotation.x=1.571;
    box(main,green,3.804,.596,1.149,.612,1.678,.289,.101);
    dialPlate(k,main,3.804,1.396,1.337,.351,.182,m.brass);
    const strand=path(main,wool,[[1.729,3.089,0],[2.547,2.894,0],[3.468,2.7,0],[4.48,2.132,0],[4.625,1.217,0]],.143);
    const running=new T.InstancedMesh(seed,wool,63);
    running.frustumCulled=false;
    main.add(running);
    const tuft=new T.Object3D();
    const fill=meter(k,main,-3.677,-.683,1.937,2.144,.693);
    const slivers=Array.from({length:6},(_,j)=>{
      const x=-1.601+j*.991;
      bezel(k,main,x,-.692,1.924,.289,.048,brass);
      return dialPlate(k,main,x,-.692,1.927,.273,.084,wool,12);
    });
    return (s,t)=>{
      const idle=s.mode==="menu";
      const volume=idle?.776:s.load;
      k.look(v(idle?4.861:2.811,idle?6.412:5.258,Math.max(11.412,11.911/k.camera.aspect)),v(0,k.portrait?3.189:1.691,0));
      const spin=idle?k.reduced?0:t*1.478:s.angle;
      big.rotation.z=-spin;small.rotation.z=spin*1.823;worker.rotation.z=spin*1.99;
      feed.rotation.z=spin*2.561;
      wheel.base.rotation.y=-spin*.576;
      wheel.yarn.scale.x=wheel.yarn.scale.z=.376+.612*(idle?.81:s.fill);
      bunch.scale.y=Math.max(.001,volume*1.378);
      bunch.position.y=s.stock*.817;
      strand.visible=idle||s.load>.017;
      fill(Math.round(volume*100)+"%");
      slivers.forEach((g,j)=>g.visible=j<(idle?4:s.done));
      for(let j=0;j<63;j++){
        const f=(j*.618+spin*.113)%1;
        const a=3.283-3.097*f;
        const size=.093+.136*Math.sin(j*4.17)**2;
        tuft.scale.set(size,size*.734,size);
        tuft.position.set(-.549+1.714*Math.cos(a),1.91+1.677*Math.sin(a),Math.sin(j*13.241));
        tuft.rotation.z=a;tuft.updateMatrix();running.setMatrixAt(j,tuft.matrix);
      }
      running.count=Math.min(63,Math.floor(136*volume));
      running.instanceMatrix.needsUpdate=true;
      k.burst(s,v(s.twist>.587?-3.554:3.483,2.647,.393),.516);
    };
  }
  function flat(c,s){
    c.fillStyle="#f7d3a4";c.fillRect(-4.716,2.269,2.948,-4.831*s.load);
    c.fillStyle="#255850";c.beginPath();c.arc(1.003,0,2.434,0,Math.PI*2);c.fill();
    c.fillStyle="#fff2d1";c.fillRect(-1.516,3.115,5.481*s.fill,.344);
  }
  return {init,step,event,hud,need,build,flat,limit:48,shadows:10,
    summary:s=>"고른 결 "+s.perfect.toFixed(1)+"초"};
})();
if(typeof module!=="undefined")module.exports=game;
