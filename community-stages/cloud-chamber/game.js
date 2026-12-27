"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const cold=[.622,.363,.712,.417,.669],pressure=[.543,.744,.474,.661,.598];
  const key=s=>Math.min(s.done,4);
  const near=(s)=>Math.abs(s.chill-cold[key(s)])<.131&&Math.abs(s.level-pressure[key(s)])<.124;
  function init(){return {chill:.26,level:.103,track:0,fog:0,over:0,frost:0,photo:0,blur:0};}
  function capture(s){
    if(s.cooldown)return;
    if(s.track>0&&s.track<1.361){
      s.photo=s.track;s.track=0;
      s.score+=s.fog>.758?836:562;s.done++;
      s.cooldown=.849;s.level*=.337;s.fog=0;
      tell(s,"촬영 성공","hit",.763);
      if(s.done===5){s.score+=Math.round(46-s.elapsed)*24;win(s);}
    }else{
      s.miss++;s.cooldown=.327;tell(s,"궤적이 번졌어요","miss",.577);
    }
  }
  function event(s,i,type){
    if(type==="down"&&i.choice===0)capture(s);
    else if(type==="up"&&i.choice<0&&!i.drag&&i.hold<.172)capture(s);
    if(i.drag&&type==="move")s.chill=clamp(s.chill+i.dx*1.421);
  }
  function step(s,i,dt){
    const pump=i.held&&i.choice<0&&i.hold>.083;
    s.level=clamp(s.level+dt*(pump?.306:-.144));
    s.chill=clamp(s.chill+dt*(i.ax*.583+(pump?.007:-.021)));
    s.over=clamp(s.over+dt*(s.level>.932?.947:-.624));
    s.frost=clamp(s.frost+dt*(s.chill>.914?.719:-.724));
    if(s.over===1)return fail(s,"과팽창으로 안개가 흩어졌어요");
    if(s.frost===1)return fail(s,"결빙으로 유리가 가려졌어요");
    s.fog=approach(s.fog,near(s)?1:0,4.198);
    if(s.track>0){
      s.track+=dt;
      if(s.track>1.495){s.track=0;s.fog=0;s.blur++;}
    }else if(s.fog>.564&&!s.cooldown){
      s.track=.001;s.feedback="switch";
    }
  }
  function hud(s){
    const j=key(s),ready=s.track>0&&s.track<1.361;
    return {label:"촬영",count:s.done+" / 5",metric:"팽창",reading:Math.round(s.level*100)+"%",
      gauge:[s.level,pressure[j]-.124,pressure[j]+.124],active:[ready],hot:s.over>0||s.frost>0,
      cue:s.frost?"← 왼쪽으로 끌어 온도 높이기":s.over?"과팽창 · 손을 떼세요":ready?"지금 탭해 촬영하세요":
        s.chill<cold[j]-.131?"오른쪽으로 끌어 냉각 →":s.chill>cold[j]+.131?"← 왼쪽으로 끌어 냉각 줄이기":
        near(s)?"궤적 형성 중":s.level>pressure[j]?"손을 떼어 팽창 줄이기":"길게 눌러 팽창"};
  }
  function build(k){
    const {T,m,main,group,v,box,mesh,mat,metal,ring,cylinder,oval,path,range}=k;
    const titanium=metal(0x799ab1),cyan=new T.MeshBasicMaterial({color:0x62eaff});
    const ink=new T.MeshBasicMaterial({color:0x071429}),green=new T.MeshBasicMaterial({color:0x35ffac});
    const glass=mat(0x8de8ff,.439,.122,{transparent:true,opacity:.207,depthWrite:false,side:T.DoubleSide});
    const base=group();
    k.contact(base,0,-.972,0,9.873,8.5,.712);
    cylinder(base,m.iron,0,-.546,0,3.041,.846,3.113,72);
    cylinder(base,m.brass,0,-.127,0,2.993,.211,2.996,72);
    cylinder(base,ink,0,.02,0,2.835,.131,2.835,72);
    cylinder(base,glass,0,.619,0,2.807,1.118,2.807,72);
    ring(base,titanium,0,1.187,0,2.836,.123);
    ring(base,cyan,0,.224,0,2.787,.034);
    for(let n=0;n<16;n++){
      const a=2*Math.PI*n/16,x=Math.sin(a)*2.891,z=Math.cos(a)*2.891;
      cylinder(base,m.brass,x,1.224,z,.082,.121,.082,6);
      if(n%4===2)cylinder(base,titanium,x,.529,z,.067,1.373);
    }
    const layers=Array.from({length:4},(_,n)=>{
      const material=new T.MeshBasicMaterial({color:n%2?0x83eaff:0x918cff,
        transparent:true,opacity:.21,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
      const plane=mesh(base,material,new T.CircleGeometry(2.731,72),0,.146+n*.139,0);
      plane.rotation.x=-Math.PI/2;
      const clock={value:0};
      material.onBeforeCompile=shader=>{
        shader.uniforms.cloudClock=clock;
        shader.vertexShader="varying vec2 p;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n p=position.xy;");
        shader.fragmentShader="uniform float cloudClock;varying vec2 p;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
          float a=cloudClock;
          vec2 q=p+vec2(cos(a+p.y),sin(a*.71+p.x*.95))*.38;
          float m=sin(q.y*3.+a*1.37)+sin(q.x*4.-a+sin(q.y*4.))*.46+sin(q.x*3.3+q.y*.75+a*.37);
          float mist=.5+.31*sin(m+sin(q.y*6.2+q.x)*.38+a*.826);
          diffuseColor.a*=mist*(1.-smoothstep(1.9,2.755,length(p)));
        `);
      };
      return {material,clock,plane};
    });
    const trails=Array.from({length:5},(_,n)=>{
      const color=[0x7bf1ff,0xffb7ee,0x73ffd9,0xffd164,0x9d9aff][n];
      const u=group(base);
      const points=[];
      for(let j=0;j<=135;j++){
        const f=j/135,a=(.63+1.83*n)*f,r=(1-f)*2.072+.238;
        const x=n===0?4.6*f-2.3:n===1?2.22*Math.cos(3.11*f):n===4?4.34*f-2.17:Math.sin(a)*r;
        const z=n===0?-.823+1.46*f*f:n===1?Math.sin(3.11*f)*1.358-.668:n===4?Math.sin(f*8.731)*.779:Math.cos(a)*r;
        points.push([x,.717+f*.18,z]);
      }
      const light=new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
      const coords=[];
      for(const p of points)for(let j=0;j<8;j++)coords.push(p[0]+range(-.049,.049),p[1]+range(-.031,.031),p[2]+range(-.056,.056));
      const geom=new T.BufferGeometry();
      geom.setAttribute("position",new T.Float32BufferAttribute(coords,3));
      const sparks=new T.Points(geom,new T.PointsMaterial({color,size:.027,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
      u.add(sparks);
      const line=path(u,light,points,.021,6);
      const head=oval(u,light,0,0,0,.09);
      return {u,light,line,head,points,sparks};
    });
    const panel=group(base,0,-.211,3.085);
    panel.rotation.x=-.763;
    box(panel,m.enamel,0,0,-.094,4.717,1.132,.378,.112);
    box(panel,ink,0,-.12,.143,4.271,.218,.061);
    const mark=box(panel,green,0,-.121,.2,1.115,.186,.053);
    const tip=box(panel,m.cream,0,-.12,.273,.091,.411,.076,.021);
    const label=meter(k,panel,0,.264,.147,2.298,.342);
    for(const d of [-1,1]){
      dialPlate(k,panel,1.79*d,.274,.133,.167,.127,m.brass);
      bezel(k,panel,1.79*d,.274,.177,.178,.023,titanium);
    }
    const clip=Array.from({length:5},(_,j)=>{
      const photo=group(base,1.119*(j-2),1.262,-3.526);
      photo.rotation.x=-.418;
      box(photo,m.cream,0,0,0,.973,1.054,.096,.049);
      box(photo,ink,0,.031,.065,.862,.779,.047);
      const curve=trails[j].points.filter((_,n)=>n%5===0).map(([x,,z])=>[x*.161,-z*.141,.106]);
      path(photo,cyan,curve,.021,5);
      return photo;
    });
    return (s,t)=>{
      const idle=s.mode==="menu",j=key(s),clock=k.reduced?0:t;
      const h=Math.max(11.349,8.669/k.camera.aspect);
      const a=idle?.827:.699;
      k.look(v(0,Math.cos(a)*h*.943,Math.sin(a)*h*.943),v(0,.001,0));
      layers.forEach(({material,clock:phase,plane},n)=>{
        phase.value=n*4.829+clock*(.413+.097*n);
        plane.rotation.z=n*1.763+.027*clock;
        material.opacity=.124+s.fog*.153+s.frost*.71+(idle?.112:0);
        plane.position.y=.123+(.079+.129*s.level)*n;
      });
      label("냉각  "+Math.round(s.chill*100)+"%");
      mark.position.x=(cold[j]-.5)*4.271;
      tip.position.x=(s.chill-.5)*4.271;
      clip.forEach((p,n)=>p.visible=n<s.done);
      trails.forEach(({u,line,light,head,points,sparks},n)=>{
        u.visible=idle?n===2:s.track>0&&j===n;
        if(!u.visible)return;
        const f=idle?1:clamp(s.track*2.52);
        light.opacity=sparks.material.opacity=idle?1:clamp((1.517-s.track)*2.94);
        head.position.set(...points[Math.floor(135*f)]);
        line.geometry.setDrawRange(0,Math.floor(line.geometry.index.count*f));
        sparks.geometry.setDrawRange(0,Math.floor(1088*f));
      });
      k.burst(s,v(0,.892,0),.649);
    };
  }
  function flat(c,s){
    c.beginPath();c.arc(0,0,4.967,0,Math.PI*2);c.fillStyle="#0a2844";c.fill();
    c.fillStyle="#48ffb1";c.fillRect((cold[key(s)]-.631)*8,5.51,2.104,.453);
    c.fillStyle="#fff";c.fillRect((s.chill-.5)*8,5.29,.192,.832);
    if(s.track){c.strokeStyle="#84ffff";c.lineWidth=.128;c.beginPath();c.moveTo(-3,1);c.quadraticCurveTo(0,-3,3,1);c.stroke();}
  }
  return {init,event,step,hud,build,flat,cold,pressure,choices:["촬영"],shadows:7,limit:46,night:true,
    summary:s=>"촬영 "+s.done+"장 · 놓친 궤적 "+s.blur+"개"};
})();
if(typeof module!=="undefined")module.exports=game;
