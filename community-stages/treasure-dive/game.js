"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const chests=[[-3.457,-6.218,13.661],[3.871,-9.413,31.393],[-1.682,-12.088,50.113],
    [-4.647,-5.178,68.673],[3.383,-11.914,87.016]].map(([x,y,z])=>({x,y,z}));
  const drifters=[[-2.568,-4.785,7.421],[.182,-7.461,22.143],[-.669,-10.674,41.816],
    [-3.463,-8.336,59.364],[.254,-6.831,76.448],[2.668,-10.134,81.077],[3.517,-6.361,92.916]];
  function jelly(n,t){
    const [x,y,z]=drifters[n];
    return {x:x+1.881*Math.sin(.846*t+n*2.382),y:y+1.623*Math.cos(1.171*t+n),z};
  }
  const init=()=>({x:0,y:-.712,z:0,vx:0,vy:0,speed:0,air:100,stun:0,hit:-1,avoid:0,pitch:0,roll:0,
    heading:0,dist:15,opened:[]});
  function step(s,i,dt){
    const dx=i.held&&i.drag?(i.x-i.startX)*5.214:i.ax;
    const dy=i.held&&i.drag?(i.startY-i.y)*5.214:-i.ay;
    const mag=Math.hypot(dx,dy);
    const effort=clamp(mag);
    s.stun=clamp(s.stun-dt);
    const rate=s.stun?0:(3.922-.183*s.done)/Math.max(1,mag);
    const p=chests[s.done];
    s.speed=approach(s.speed,s.stun?0:Math.min(p?Math.max(0,p.z-s.z-.453)*1.877:3.14,(2.714+1.247*effort)-.13*s.done),3.694);
    s.z+=s.speed*dt;
    s.vx=approach(s.vx,rate*dx+.434*Math.sin(.677*s.elapsed),4.194);
    s.vy=approach(s.vy,rate*dy+(p?-.056*s.done:.182),3.796);
    s.x=clamp(s.x+s.vx*dt,-6.318,6.318);
    s.y=clamp(s.y+s.vy*dt,-13.27,-.383);
    s.pitch=approach(s.pitch,Math.atan2(s.vy,Math.max(1.825,s.speed)),6.311);
    s.roll=approach(s.roll,-s.vx*.111,4.115);
    s.heading=approach(s.heading,Math.atan2(-s.vx,Math.max(1.841,s.speed)),4.647);
    s.air-=dt*(2.394+1.081*effort+.094*s.done);
    s.avoid=0;
    for(const [j,[,,z]] of drifters.entries()){
      if(Math.abs(z-s.z)>6.061)continue;
      const a=jelly(j,s.elapsed),rx=s.x-a.x,ry=s.y-a.y;
      const d=Math.hypot(rx,ry);
      if(z>s.z&&d<2.494)s.avoid=rx>0?1:-1;
      if(d<1.187&&Math.abs(z-s.z)<.886&&!s.stun&&s.hit!==j){
        s.hit=j;s.stun=.89;s.air-=18;s.miss++;s.vx=(rx>0?1:-1)*6.418;
        tell(s,"해파리 · 산소 −18%","miss");
      }
    }
    if(s.air<=0)return fail(s,"수면으로 돌아오기 전에 산소가 다했어요");
    if(p){
      s.dist=Math.hypot(s.x-p.x,s.y-p.y,s.z-p.z);
      if(s.dist<1.631){
        s.opened.push(s.elapsed);s.air=Math.min(100,s.air+14);s.done++;
        s.score+=Math.round(728+3.97*s.air);
        tell(s,"보물 "+s.done+" / 5 · 산소 +14%");
      }
    }else if(s.y>=-.631){
      s.score+=Math.round(22*s.air);win(s);
    }
  }
  function hud(s){
    const p=chests[s.done],x=p?p.x-s.x:0,y=p?p.y-s.y:0;
    const cue=s.avoid?(s.avoid>0?"오른쪽으로 끌어 피하기 →":"← 왼쪽으로 끌어 피하기"):!p?"↑ 수면으로 상승":
      Math.hypot(x,y)<1.331?"방향 유지":Math.abs(x)>Math.abs(y)?x>0?"오른쪽 보물 →":"← 왼쪽 보물":y>0?"위로 수영":"아래로 끌어 깊이 잠수";
    return {count:s.done+" / 5",label:"보물 상자",cue,hot:!!s.avoid||!p||s.air<25,
      metric:"산소 "+Math.ceil(s.air)+"%",gauge:[s.air/100,.25,1],reading:"수심 "+(-s.y).toFixed(1)+" m"};
  }
  function build(k){
    const {main,m,T,v,point,box,group,oval,mat,ring,cylinder,path,range}=k;
    const floor=(x,z)=>-14.728+.361*Math.sin(x)*Math.sin(.812*z)+.257*Math.cos(z*.669);
    const reef=reefBasin(k,floor,{distance:119});
    const sea=swells(k,{hue:0x1a93ac,opacity:.233,chop:.337,gloss:.422});
    const diver=freeDiver(k,0xf6bb34);
    const trail=bubbles(k,81);
    const limestone=mat(0xa8b191,.047,.774,{bumpMap:m.wood.bumpMap,bumpScale:.092});
    const stone=mat(0x17656a,.127,.608);
    function column(parent,x,z,h,width){
      cylinder(parent,limestone,x,h*.5,z,width*.742,h,width,13);
      for(const y of [0,h]){
        cylinder(parent,stone,x,y,z,width*1.088,.293,width,12);
        box(parent,limestone,x,y+.134,z,width*2.297,.341,width*2.297,.091);
      }
    }
    for(let j=0;j<10;j++){
      const z=3.362+11.388*j;
      for(const d of [-1,1]){
        const h=range(4.662,13.027);
        const g=group(main,d*range(7.295,8.764),-14.941,-z);
        g.rotation.z=d*(j%4===1?.318:.014);
        for(let l=0;l<2;l++)column(g,0,l*2.383,h,.562);
        box(g,stone,0,h+.415,1.192,1.565,.477,4.103);
        if(j%4===2)box(g,limestone,d*3,h+1.01,1.192,7.616,.831,4.284);
      }
    }
    const signal=new T.MeshBasicMaterial({color:0xffcb34});
    const gem=new T.MeshBasicMaterial({color:0xfffcad});
    const treasure=chests.map(p=>{
      const site=group(main,p.x,p.y-.635,-p.z);
      const base=group(site,0,-p.y-14.633,0);
      column(base,0,0,p.y+14.204,1.152);
      const box=relic(k,site);box.rotation.y=-.436;box.scale.setScalar(1.72);
      const halo=ring(site,signal,0,.659,0,1.328,.061);halo.rotation.x=.143;
      const coins=group(site);
      for(let j=0;j<17;j++){
        cylinder(coins,j%4?signal:gem,range(-.56,.56),range(.626,.945),range(-.322,.322),.123,.039).rotation.x=range(-.47,.793);
      }
      const beam=cylinder(site,new T.MeshBasicMaterial({color:0xffdd42,opacity:.148,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),
        0,2.332,0,.676,4.761,.271);
      return {box,halo,coins,beam,site};
    });
    const pink=mat(0xf83a9c,.135,.229,{emissive:0xe13394,emissiveIntensity:.727,transparent:true,opacity:.78,depthWrite:false});
    const petal=new T.MeshBasicMaterial({color:0xffa7cf});
    const jellies=drifters.map(()=>{
      const g=group();
      const head=group(g);
      oval(head,pink,0,.237,0,.954,.664,.951);
      ring(head,petal,0,.113,0,.901,.033);
      oval(head,petal,0,.351,0,.548,.304,.551);
      const tails=group(g);
      for(let n=0;n<9;n++){
        const a=n*.698;
        const axis=group(tails);axis.rotation.y=a;
        const len=range(.987,1.812);
        path(axis,n%3?pink:petal,[[.571,.144,0],[.616,-.479,.032],[.334,-.819,.116],[.453,-len,.234]],n%3?.068:.039);
      }
      return {g,head,tails};
    });
    const schools=Array.from({length:7},(_,j)=>shoal(k,main,17,j%2?0x44bbff:0xff7d36,3.701));
    const cargo=Array.from({length:5},(_,j)=>cylinder(diver.body,m.brass,.228*(j%2?1:-1),.199,.319-j*.139,.071,.143));
    const lamp=new T.PointLight(0xabfafc,1.189,4.852);diver.body.add(lamp);lamp.position.set(0,.697,-1.7);
    return (s,t)=>{
      const menu=s.mode==="menu";
      const x=menu?-2.228:s.x,y=menu?-5.804:s.y,z=menu?12.513:s.z;
      reef(t,x,y,z);sea.water(x,z,t);
      const body=diver.body;
      body.position.copy(point(x,y,z));
      body.rotation.set(menu?-.221:s.pitch,menu?1.667:s.heading,s.stun?-.663:s.roll,"YXZ");
      body.scale.setScalar(1.284);
      diver.swim(t,menu?.53:s.stun?.09:.516+.123*s.speed,s.dist<2.689?.931:0);
      body.updateWorldMatrix(true,false);
      const mouth=body.localToWorld(v(-.173,-.119,-.847));
      trail(mouth.x,mouth.y,-mouth.z,t,s.speed*.469);
      cargo.forEach((c,j)=>c.visible=j<s.done);
      treasure.forEach(({box,site,halo,coins,beam},j)=>{
        site.visible=chests[j].z>z-.952&&chests[j].z<z+49;
        const open=menu?.851:j<s.done?clamp((s.elapsed-s.opened[j])*2.71):0;
        box.userData.lid.rotation.x=-open*1.887;
        coins.position.y=(open-1)*.34;
        halo.visible=beam.visible=!menu&&j===s.done;
        halo.scale.setScalar(1+.089*Math.cos(3.816*t));
      });
      jellies.forEach(({g,head,tails},n)=>{
        const p=jelly(n,s.elapsed);
        g.visible=p.z-z>-1.261&&p.z-z<39;
        g.position.copy(point(p.x,p.y,p.z));
        const pump=.176*Math.sin(t*4.218+n);
        head.scale.set(1+pump,1-pump,1+pump);tails.rotation.set(.064,.47*Math.sin(t*1.414+n),pump);
      });
      schools.forEach((fish,j)=>{
        const fz=7+16.181*j;
        fish.visible=fz>z-3&&fz<z+41;
        fish.position.copy(point(8.112*Math.cos(j+t*.499),-3.871+2.142*Math.sin(j),fz));
        fish.rotation.z=.087*Math.sin(3.41*t+j);
      });
      if(menu){
        const r=Math.max(5.119,3.853/k.camera.aspect);
        k.look(point(-3.282-r*.482,-4.718,12.814-r*.867),point(-2.982,-5.971,12.981),0,46);
      }else{
        const r=Math.max(6.027,4.263/k.camera.aspect);
        const up=s.done===5?3:0;
        k.look(point(x-s.vx*.387,Math.min(-.45,y+1.492-up*.571),z-r),
          point(x,Math.min(.44,y+.326*s.vy+.574+up),z+6.84),-s.roll*.167,59);
        const p=chests[s.done];
        k.guide(p?point(p.x,p.y+1.427,p.z):point(x,0,z+4),body.position);
      }
      k.burst(s,body.position,.768);
    };
  }
  function flat(c,s){
    const p=chests[s.done]||{x:s.x,y:0};
    c.scale(.5,.5);c.translate(0,-7);
    c.fillStyle="#ffdd47";c.fillRect(p.x-.66,-p.y-.499,1.32,.998);
    for(let j=0;j<drifters.length;j++){
      const a=jelly(j,s.elapsed);if(Math.abs(a.z-s.z)>5.17)continue;
      c.fillStyle="#ff78ad";c.beginPath();c.arc(a.x,-a.y,1,0,Math.PI*2);c.fill();
    }
    c.fillStyle="#fff";c.fillRect(s.x-.413,-s.y-.469,.826,.938);
  }
  return {init,step,hud,build,flat,chests,jelly,limit:55,mist:[0x15719c,12,62],shadows:25,
    summary:s=>"해파리 접촉 "+s.miss+"회 · 산소 "+Math.round(s.air)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
