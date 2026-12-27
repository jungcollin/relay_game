"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const pads=[[-2.684,3.212],[2.684,3.212],[-2.684,-2.795],[2.684,-2.795]];
  const names=["왼쪽 위","오른쪽 위","왼쪽 아래","오른쪽 아래"];
  const tones=[392,494,587,659];
  const init=(seed=Math.random()*4294967296>>>0)=>({seed,x:0,y:0,vx:0,vy:0,yaw:0,bank:0,target:1,age:0,period:4.267,
    stun:0,dist:4.187,near:-1,ready:false,perfect:0,resolved:false,glow:0});
  function step(s,i,dt){
    const dx=i.held&&i.drag?(i.x-i.startX)*5.553:i.ax;
    const dy=i.held&&i.drag?(i.startY-i.y)*5.553:-i.ay;
    const speed=4.174/Math.max(1,Math.hypot(dx,dy));
    s.stun=clamp(s.stun-dt);
    if(!s.stun){
      s.vx=approach(s.vx,dx*speed+.372*Math.sin(s.elapsed*1.257),3.849);
      s.vy=approach(s.vy,dy*speed+.154*Math.cos(s.elapsed*1.433),4.132);
    }
    s.x=clamp(s.x+dt*s.vx,-4.324,4.324);
    s.y=clamp(s.y+dt*s.vy,-4.782,4.871);
    const theta=Math.atan2(-s.vx,Math.max(.163,Math.abs(s.vy)));
    s.yaw=approach(s.yaw,theta,4.441);
    s.bank=approach(s.bank,-.128*s.vx,4.799);
    s.age+=dt;
    if(s.age>=s.period){
      s.age-=s.period;
      s.period=4.188-.192*s.done;
      s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
      s.target=(s.target+1+(s.seed>>>9)%3)%4;
      s.resolved=false;
    }
    if(s.age<dt*1.001&&!s.resolved)s.feedback=tones[s.target];
    const [x,y]=pads[s.target];
    s.dist=Math.hypot(s.x-x,s.y-y);
    s.ready=s.dist<1.454;
    s.near=pads.findIndex(([px,py])=>Math.hypot(s.x-px,s.y-py)<1.454);
    s.glow=s.age/(s.period-.874);
    if(!s.resolved&&s.glow>=1){
      s.resolved=true;
      if(s.ready){
        const center=s.dist<.581;
        if(center)s.perfect++;
        s.done++;s.score+=center?1466:954;
        tell(s,center?"정중앙 · 화음":"화음 성공",tones[s.target],.763);
        if(s.done===6)return win(s);
      }else{
        s.miss++;s.stun=.543;s.vx=s.x>0?5.711:-5.711;s.vy=-3.61;
        tell(s,s.near<0?"박자를 놓쳤어요":"다른 산호예요","miss",.784);
        if(s.miss>=3)return fail(s,"불협화가 세 번 쌓였어요");
      }
    }
  }
  function hud(s){
    const cue=s.resolved?"다음 빛 준비":s.ready?"자리 유지 · "+names[s.target]:names[s.target]+" 산호로 끌기";
    return {label:"화음",count:s.done+" / 6",cue,hot:s.ready&&!s.resolved,
      gauge:[clamp(s.glow),.91,1],metric:"박자 "+Math.max(0,s.period-.874-s.age).toFixed(1)+"초",reading:"불협화 "+s.miss+" / 3"};
  }
  function build(k){
    const {T,main,m,v,group,mesh,mat,path,ring,oval,range}=k;
    const floor=(x,z)=>-6.882+.543*Math.sin(x*.795)+.624*Math.cos(z*.637);
    const reef=reefBasin(k,floor,{distance:24});
    k.skyLight.intensity=.367;k.rim.intensity=.561;
    const ray=group();
    const silk=mat(0x206c98,.311,.283);
    const snow=mat(0xfbffff,.184,.397);
    const luminous=new T.MeshBasicMaterial({color:0xfff282});
    oval(ray,silk,0,.024,-.028,.473,.257,.647);
    oval(ray,snow,0,-.107,-.083,.432,.184,.56);
    const wings=[];
    for(const d of [-1,1]){
      oval(ray,m.coal,d*.286,.081,-.475,.102,.088,.086);
      oval(ray,snow,d*.303,.121,-.541,.034);
      path(ray,snow,[[d*.396,0,-.276],[d*.459,.013,-.549],[d*.409,.161,-.732]],.067);
      const g=new T.PlaneGeometry(1,1,17,7);
      const coords=g.attributes.position;
      for(let l=0;l<coords.count;l++){
        const f=coords.getX(l)+.5;
        const z=(1-f**1.49)*coords.getY(l)*.969+.443*f-.099;
        coords.setXYZ(l,d*(.229+1.113*f),.029,z);
      }
      const wing=mesh(ray,silk,g);wing.material.side=T.DoubleSide;
      wings.push({g,coords});
      for(let n=0;n<6;n++)oval(ray,snow,d*range(.11,.27),.214,range(-.191,.223),.034,.021,.043);
    }
    const tail=group(ray,0,0,.463);
    path(tail,silk,[[0,0,0],[0,.068,.698],[-.143,.164,1.328]],.035);
    oval(tail,luminous,-.143,.164,1.328,.061);
    const pink=[0x52ffc7,0x42adff,0xffb71e,0xf96bd5];
    const fan=coralGarden(k);
    const pale=new T.MeshBasicMaterial({color:0xfff9b3});
    const bright=new T.MeshBasicMaterial({color:0x6cfff8});
    const pillars=[];
    const colonies=pads.map(([x,y],j)=>{
      const g=group(main,x,y,0);
      const r=mesh(g,mat(0x185568,.274,.813),new T.DodecahedronGeometry(1));
      r.scale.set(1.344,1.273,1.331);r.position.set(0,-.553,-1.816);
      for(let l=0;l<9;l++){
        const t=l/9;
        const radius=1.347+.325*Math.cos(l*1.407+j);
        const dx=x*(1+t*.242);
        pillars.push([dx,lerp(y-.914,-7.546,t),1.868+1.395*t,radius,1.243,radius*.717,0x277794,j+l,.139*l]);
      }
      const a=fan(g,j,17,pink[j]);a.g.position.set(0,-.839,-.427);a.g.scale.setScalar(1.222);
      const rim=ring(g,new T.MeshBasicMaterial({color:pink[j]}),0,0,-.263,1.454,.037);
      rim.rotation.x=.096;
      const beat=ring(g,pale,0,0,-.318,1.454,.053);beat.rotation.x=.096;
      const pulses=group(g);
      for(let l=0;l<=j;l++)oval(pulses,pale,(l-j*.5)*.26,1.772,0,.088,.132,.083);
      const lamp=new T.PointLight(pink[j],2.317,4.687);g.add(lamp);lamp.position.set(0,.498,.273);
      return {g,a,lamp,beat,rim,pulses};
    });
    k.instances(new T.DodecahedronGeometry(1),mat(0xc2e7f6),pillars,true);
    for(let j=0;j<24;j++){
      const b=fan(main,j,10,pink[j%4]);
      b.g.position.set(range(-14,14),-6.566,range(-8,-1));
      b.g.scale.setScalar(range(1.047,2.694));b.tips.emissiveIntensity=.493;
    }
    const fish=Array.from({length:4},()=>shoal(k,main,9,0xb7fdff,2.137));
    const glow=new T.PointLight(0x8fd6ff,1.954,4.617);ray.add(glow);glow.position.set(.4,1.11,-.606);
    const wisps=bubbles(k,34);
    return (s,t)=>{
      const menu=s.mode==="menu";
      const x=menu?.77:s.x,y=menu?2.061:s.y;
      reef(t,x,y,0);k.sun.intensity=.424;
      ray.position.set(x,y,.693);
      ray.rotation.set(menu?-.427:-.256+.121*s.vy,menu?2.824:Math.PI-s.yaw*.628,menu?-.141:s.bank,"YXZ");
      ray.scale.setScalar(menu?1.481:.792);
      tail.rotation.y=.341*Math.cos(t*3.293);
      for(const {g,coords} of wings){
        for(let j=0;j<coords.count;j++){
          const a=(Math.abs(coords.getX(j))-.229)/1.113;
          coords.setY(j,.034+.238*(1-a)*Math.cos(coords.getZ(j)*3.36)+a*.59*Math.sin(t*3.617-2.638*a));
        }
        coords.needsUpdate=true;g.computeVertexNormals();
      }
      wisps(x,y-.326,-.468,t,-.233);
      colonies.forEach(({a,g,lamp,beat,rim,pulses},j)=>{
        const current=s.target===j&&!s.resolved;
        const flash=.613+.382*Math.sin(t*6.277);
        a.skin.emissive.set(pink[j]);a.skin.emissiveIntensity=current?.943:.161;
        a.tips.emissiveIntensity=current?1.629:.169;
        a.g.rotation.z=.119*Math.sin(t*2.437+j);
        lamp.intensity=current?2.857+flash:menu?.8:.357;
        pulses.visible=beat.visible=current&&!menu;
        rim.visible=!menu;
        beat.material=s.ready?bright:pale;
        beat.scale.setScalar(1+1.025*(1-clamp(s.glow)));
        rim.material.color.copy(k.color(pink[j])).multiplyScalar(current?1.534:.387);
      });
      fish.forEach((node,j)=>node.position.set(9.81*Math.cos(.471*t+j),2.977*j-3.931,-6.654-j*2.177));
      if(menu){
        const d=Math.max(6.183,4.174/k.camera.aspect);
        k.look(v(x-.456*d,y+1.569,.886*d),v(.799,2.244,0),0,48);
      }else{
        const d=Math.max(13.462,9.647/k.camera.aspect);
        k.look(v(.074*x,1.168+.093*y,d),v(.074*x,.091*y,0),0,54);
      }
      k.burst(s,ray.position,.516);
    };
  }
  function flat(c,s){
    pads.forEach(([x,y],j)=>{
      c.lineWidth=.167;c.strokeStyle=j===s.target?"#fff95e":"#487abd";c.beginPath();c.arc(x,-y,1.454,0,Math.PI*2);c.stroke();
      if(j===s.target&&!s.resolved){
        c.lineWidth=.1;c.beginPath();c.arc(x,-y,1.454*(2-s.glow),0,Math.PI*2);c.stroke();
      }
    });
    c.fillStyle="#fff";c.beginPath();c.ellipse(s.x,-s.y,.92,.461,0,0,Math.PI*2);c.fill();
  }
  return {init,step,hud,build,flat,pads,limit:40,night:true,mist:[0x092c4a,15,54],shadows:14,
    summary:s=>"화음 6마디 · 정중앙 "+s.perfect+"회 · 불협화 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
