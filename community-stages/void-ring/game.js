"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const portals=[[-3.4,1.49,0],[3.51,-1.82,1],[.91,2.47,1],[-3.12,-1.43,0],
    [2.11,1.23,1],[-.79,-1.745,0],[3.15,-1.23,0],[-2.83,2.1,1]];
  function portal(j,t){
    const [x,y,vertical]=portals[j];
    const a=t*(.72+.049*j)+j*2.69;
    return {x:x+1.251*Math.sin(a),y:y+.91*Math.cos(a*1.33),z:101+j*96,
      vertical,angle:vertical*Math.PI/2+.161*Math.sin(a*.79)};
  }
  const next=s=>portal(Math.min(portals.length-1,s.done+s.miss),s.elapsed);
  function init(){return {x:0,y:0,z:0,sx:0,sy:0,tx:0,ty:0,vertical:0,roll:0,chain:0};}
  function event(s,i,type){
    if(type==="down"){
      if(i.choice===0||i.key){
        s.vertical=1-s.vertical;s.feedback="switch";return;
      }
      s.sx=s.tx;s.sy=s.ty;
    }
    if(type==="move"&&i.drag){
      s.tx=clamp(s.sx+(i.x-i.startX)*16,-6.21,6.21);
      s.ty=clamp(s.sy+(i.startY-i.y)*11,-4.57,4.57);
    }
  }
  function fit(s,g){
    const dx=s.x-g.x,dy=s.y-g.y;
    const c=Math.cos(g.angle),u=Math.sin(g.angle),a=s.roll-g.angle;
    const x=dx*c+dy*u,y=dy*c-dx*u;
    let extent=0;
    for(const tip of [-1.749,0,1.749]){
      extent=Math.max(extent,Math.hypot((x+tip*Math.cos(a))/3.812,(y+tip*Math.sin(a))/1.567));
    }
    return extent;
  }
  function step(s,i,dt){
    s.tx=clamp(s.tx+i.ax*dt*5.21,-6.21,6.21);s.ty=clamp(s.ty-i.ay*dt*4.592,-4.57,4.57);
    s.roll=approach(s.roll,s.vertical*Math.PI/2,8.8);
    s.x+=clamp(s.tx-s.x,-1.32,1.32)*dt*5.91;
    s.y+=clamp(s.ty-s.y,-1.23,1.23)*dt*5.91;
    s.z+=dt*(15.443+.161*s.elapsed);
    const g=next(s);
    if(s.z>=g.z){
      const d=fit(s,g);
      if(d<=1){
        s.done++;s.chain++;s.score+=589+143*s.chain+Math.round(614*(1-d));
        if(s.done===6)win(s);
        tell(s,"관통  ×"+s.chain,"ok");
      }else if(Math.hypot(g.x-s.x,g.y-s.y)>6.86){
        s.miss++;s.chain=0;tell(s,"고리를 지나쳤어요","miss");
        if(s.miss>=3)fail(s,"마지막 고리를 지났어요");
      }else fail(s,g.vertical!==s.vertical?"날개 방향이 고리와 달라요":"날개 끝이 고리에 닿았어요");
    }
  }
  function hud(s){
    const p=next(s),wrong=p.vertical!==s.vertical;
    const ready=fit(s,p)<=1;
    const a=Math.atan2(p.y-s.y,p.x-s.x);
    const dir=["→","↗","↑","↖","←","↙","↓","↘"][(8+Math.round(a*4/Math.PI))%8];
    return {label:"고리 통과",count:s.done+" / 6",reading:Math.max(0,Math.ceil(p.z-s.z))+" m",
      metric:s.vertical?"세로 비행":"가로 비행",gauge:[1-(p.z-s.z)/96],
      cue:wrong?(p.vertical?"‘세로로 돌리기’를 누르세요":"‘가로로 돌리기’를 누르세요"):ready?"통과 가능":dir+" 방향으로 끌어 가운데 맞추기",
      choices:[s.vertical?"가로로 돌리기":"세로로 돌리기"],hot:wrong};
  }
  function build(k){
    const {T,group,mat,mesh,m,box,main,v,ring,color,point}=k;
    const jet=spaceJet(k,true),dust=stardust(k,951);
    const voidCore=group(main);
    const hole=new T.ShaderMaterial({
      uniforms:{elapsed:{value:0}},
      vertexShader:`varying vec2 positionOnDisk;
        void main(){positionOnDisk=(uv-.5)*6.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 positionOnDisk;uniform float elapsed;
        void main(){
          vec2 p=positionOnDisk;
          float r=length(p);
          float phi=atan(p.y,p.x);
          float ring=abs(r-.994);
          float warp=(.04+.85*smoothstep(-1.17,1.08,p.y))*exp(-p.x*p.x*.76);
          vec2 disk=vec2(p.x,(p.y-warp-.065)*4.41);
          float lane=length(disk);
          float spin=atan(disk.y,disk.x)-elapsed*.462-lane*2.7;
          float gas=.44+.17*sin(103.*lane+1.4*sin(spin*3.))+
            .18*sin(41.*lane+3.*sin(spin*2.))+.072*sin(225.*lane+spin*8.);
          float a=exp(-abs(lane-1.15)*1.65)*(.24+gas)*smoothstep(.48,.89,lane);
          float edge=.065/(.043+ring)+.27*exp(-ring*8.);
          float bloom=(a+edge*.43)*clamp(1.17-.36*p.x,.6,1.8);
          float lit=smoothstep(.97,1.02,r);
          float jet=exp(-abs(p.y-.059)*15.-abs(p.x)*.51)*(.74+.21*sin(p.y*222.));
          vec3 col=vec3(.54,.11,.92)*bloom+vec3(1.,.41,.57)*bloom*bloom;
          col=col*lit+vec3(1.,.76,.93)*jet;
          float fade=(1.-smoothstep(2.11,3.,r));
          gl_FragColor=vec4(col,fade*max(1.-lit,clamp((bloom+jet)*3.12,0.,1.)));
          #include <encodings_fragment>
        }`,
      transparent:true,depthWrite:false
    });
    const core=mesh(voidCore,hole,new T.PlaneGeometry(247,247));
    core.rotation.z=-.24;
    const blue=new T.MeshBasicMaterial({color:color(0x61e7fb)});
    const gold=new T.MeshBasicMaterial({color:color(0xffb741)});
    const rose=new T.MeshBasicMaterial({color:color(0xf680ff)});
    const lilac=mat(0x45137c,.48,.19,{emissive:color(0x3d1164)});
    const sceneRings=Array.from({length:3},()=>{
      const root=group(main),band=group(root);
      band.scale.set(4.283,2.038,1);
      ring(band,m.iron,0,0,0,1,.119).rotation.x=0;
      ring(band,rose,0,0,0,1.143,.033).rotation.x=0;
      const rim=ring(band,blue,0,0,.089,.921,.051);rim.rotation.x=0;
      const lights=[];
      for(let j=0;j<18;j++){
        const a=j*Math.PI/9;
        const o=group(band,Math.cos(a)*1.021,Math.sin(a)*1.021,.042);
        o.rotation.z=a;
        box(o,lilac,0,0,0,.367,.203,.748);
        box(o,m.steel,0,0,.367,.254,.139,.084);
        lights.push(box(o,rose,0,0,.426,.197,.035,.038));
      }
      return {root,lights,rim};
    });
    const ghost=group(main);
    const span=box(ghost,blue,0,0,0,3.503,.069,.04);
    const dot=ring(ghost,blue,0,0,0,.276,.052);dot.rotation.x=0;
    const headlamp=new T.DirectionalLight(0xffcafb,1.61);headlamp.position.set(4,1,2);k.scene.add(headlamp);
    k.skyLight.intensity=1.1;
    return(s,time)=>{
      const p=next(s),idx=s.done+s.miss,menu=s.mode==="menu",t=k.reduced?0:time;
      const good=fit(s,p)<=1;
      jet.body.position.copy(point(s.x,s.y,s.z));
      jet.body.scale.setScalar(menu?1:.829);
      jet.body.rotation.set(menu?-.148:clamp(s.ty-s.y,-1,1)*.151,menu?2.39:-clamp(s.tx-s.x,-1,1)*.173,
        menu?.123+.1*Math.sin(t*.91):s.roll,"YXZ");
      jet.fly(t,menu?.456:1.282);
      dust(s.z);
      voidCore.position.copy(point(menu?-47:16,menu?-37:62,211+s.z));
      hole.uniforms.elapsed.value=t;
      sceneRings.forEach(({root,lights,rim},j)=>{
        const n=idx+j-1;
        root.visible=n>=0&&n<portals.length&&!menu;
        if(!root.visible)return;
        const g=portal(n,s.elapsed);
        root.visible=g.z>s.z-12;
        root.position.copy(point(g.x,g.y,g.z));root.rotation.z=g.angle;
        rim.material=j===1?(good?blue:gold):rose;
        lights.forEach((o,l)=>o.material=(l+Math.floor(6*t))%4===0?blue:rose);
      });
      ghost.visible=s.mode==="running"&&p.z-s.z>4.5;
      ghost.position.copy(point(s.x,s.y,Math.min(p.z-.17,s.z+25)));ghost.rotation.z=s.roll;
      dot.material=span.material=good?blue:gold;
      if(menu)k.look(v(-1.148,2.287,k.portrait?14.78:6.727),v(0,-.19,0),0,43);
      else{
        const d=Math.max(7.6,6.4/k.camera.aspect);
        k.look(point(s.x*.816,s.y*.77+d*.3,s.z-d),point(s.x*.816,s.y*.77+.11,s.z+23),0,55);
        if(s.chain)k.burst(s,point(s.x,s.y,s.z+1.839),1.38);
      }
    };
  }
  function flat(c,s){
    const g=next(s);
    c.strokeStyle="#ef86ff";c.lineWidth=.26;c.beginPath();c.ellipse(g.x,-g.y,4.282,2.038,-g.angle,0,7);c.stroke();
    c.translate(s.x,-s.y);c.rotate(-s.roll);
    c.fillStyle=fit(s,g)<=1?"#7cffee":"#ffe355";c.fillRect(-1.749,-.12,3.498,.24);
  }
  return {init,event,step,hud,build,flat,next,fit,choices:["세로로 돌리기"],limit:43,
    night:true,mist:[0x06091d,91,349],sparks:0xe2a8ff,summary:s=>"여섯 고리 관통 · 놓침 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
