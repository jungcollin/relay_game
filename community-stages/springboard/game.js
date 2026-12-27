"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const degree=180/Math.PI;
  const windowAt=s=>[-2.211+s.done*.129,-.626];
  const tolerance=s=>[19,16,13][Math.min(2,s.done)];
  const spring=s=>[.488+s.done*.062,.872];
  function next(){return {x:-6.836,y:3.951,hurdle:0,from:0,bend:0,phaseName:"approach",charge:0,correction:0,
    vy:0,flight:0,airtime:0,angle:0,entry:0,goal:0,spin:0,error:0,wait:0,splash:false};}
  const init=()=>({...next(),accuracy:0});
  function event(s,i,type){
    if(s.phaseName==="approach"&&type==="down"){
      const [a,b]=windowAt(s);
      if(s.x<a)return tell(s,"더 걸어가세요","switch",.51);
      if(s.x>b)return fail(s,"판 끝을 놓쳤어요");
      s.phaseName="hurdle";s.from=s.x;s.feedback="slide";
    }else if(s.phaseName==="press"&&type==="up"){
      if(!inside(s.charge,spring(s)))return fail(s,s.charge<spring(s)[0]?"판이 덜 휘었어요":"판이 너무 휘었어요");
      s.phaseName="lift";s.wait=.234;
      s.feedback="hit";
    }
  }
  function step(s,i,dt){
    if(s.phaseName==="approach"){
      const firstTakeoff=!s.done&&s.x>=windowAt(s)[0];
      s.x+=dt*(firstTakeoff?.575:1.644+s.done*.131);
      if(s.x>windowAt(s)[1])return fail(s,"판 끝을 놓쳤어요");
    }else if(s.phaseName==="hurdle"){
      s.hurdle=clamp(s.hurdle+dt/1.046);
      s.x=lerp(s.from,-.132,s.hurdle);
      s.y=3.95+2.52*s.hurdle*(1-s.hurdle);
      if(s.hurdle>=1){s.phaseName="press";s.feedback="switch";}
    }else if(s.phaseName==="press"){
      if(i.held)s.charge=clamp(s.charge+dt*(.627+s.done*.063));
      s.bend=s.charge*.614;
      s.y=3.953-s.bend-s.charge*.201;
      if(s.charge>.95)return fail(s,"판을 너무 오래 눌렀어요");
    }else if(s.phaseName==="lift"){
      s.wait-=dt;
      const e=clamp(1-s.wait/.234);
      s.bend=s.charge*.614*Math.cos(e*1.833);
      s.y=3.953-s.bend-s.charge*.201*(1-e);
      if(s.wait<=0){
        s.phaseName="air";
        s.vy=2.479+s.charge*4.238;
        s.airtime=(s.vy+Math.sqrt(s.vy*s.vy+19.62*(s.y-1.026)))/9.81;
        s.goal=s.done?Math.PI*3:Math.PI;
        s.spin=(s.goal+[-1.18,1.339,-1.562][s.done]+(s.charge-.679)*2.713)/s.airtime;
        s.feedback="slide";
      }
    }else if(s.phaseName==="air"){
      const f=Math.min(dt*.393,s.airtime-s.flight);
      const adjust=i.held&&i.drag?clamp((i.startY-i.y)*6.33,-1,1):-i.ay;
      s.correction=approach(s.correction,adjust,13.34);
      s.angle+=f*(s.spin+s.correction*2.371);
      s.flight+=f;s.x+=f*2.194;
      s.y+=s.vy*f-4.905*f*f;s.vy-=9.81*f;
      s.bend=-.154*Math.cos(s.flight*19)*Math.exp(-s.flight*5);
      s.error=(s.angle+s.spin*(s.airtime-s.flight)-s.goal)*degree;
      if(s.flight>=s.airtime-1e-6){
        s.phaseName="water";s.entry=s.error;s.splash=true;s.wait=0;s.feedback="hit";
      }
    }else{
      s.wait+=dt;s.y-=dt*(3.06+1.37*Math.cos(s.wait*5.14));s.x+=.345*dt;
      if(s.splash&&s.wait>.41){
        if(Math.abs(s.entry)>tolerance(s))return fail(s,"몸이 수면에 부딪혔어요");
        s.splash=false;s.done++;s.accuracy+=Math.abs(s.entry);
        s.score+=Math.round(2162-56*Math.abs(s.entry)+235*s.charge);
        tell(s,"입수 오차 "+Math.abs(s.entry).toFixed(1)+"°","ok",1.16);
      }
      if(s.wait>1.587){
        if(s.done>=3)win(s);else Object.assign(s,next());
      }
    }
  }
  function hud(s){
    const base={label:"수직 입수",count:s.done+" / 3"};
    if(s.phaseName==="approach"){
      const [a,b]=windowAt(s);
      return {...base,cue:s.x>=a?"지금 한 번 눌러 뛰세요":"흰 선이 초록 칸에 올 때까지 기다리세요",hot:s.x>=a,
        metric:"판 끝까지",reading:(-s.x).toFixed(1)+" m",gauge:[1+s.x/6.836,1+a/6.836,1+b/6.836]};
    }
    if(s.phaseName==="hurdle")return {...base,cue:"길게 눌러 발판을 누르세요"};
    if(s.phaseName==="press"||s.phaseName==="lift")return {...base,cue:s.phaseName==="lift"?"도약":
      s.charge<spring(s)[0]?"길게 누르세요":"손을 떼서 도약",hot:s.charge>=spring(s)[0],
      metric:"휘어짐",reading:Math.round(s.charge*100)+"%",gauge:[s.charge,...spring(s)]};
    if(s.phaseName==="water")return {...base,cue:"입수"};
    const diff=tolerance(s);
    return {...base,cue:Math.abs(s.error)<diff?"손을 떼고 몸을 펴세요":s.error>0?"아래로 끌어 감속":"위로 끌어 회전",
      metric:"예상 입수 오차",reading:Math.round(s.error)+"°",gauge:[.5+s.error/211,.5-diff/211,.5+diff/211]};
  }
  function build(k){
    const {T,m,mat,box,mesh,rod,v,group,oval,range,color}=k;
    const swimmer=competitor(k,{kit:0x052a6e,trim:0xf4244c,skin:0xaa663e,dive:true,
      shorts:0x0a2252,build:.987});
    const blue=mat(0x106990,.079,.481),foam=mat(0x71baae,.082,.778);
    const pool=group();
    const map=k.texture(workshopMap);
    const arena=mesh(pool,new T.MeshBasicMaterial({map}),
      new T.PlaneGeometry(79,51),0,6.988,-32);
    arena.receiveShadow=arena.castShadow=false;
    const fluid=new T.ShaderMaterial({
      uniforms:{sky:{value:map},time:{value:0},front:{value:0},splash:{value:0}},
      vertexShader:`
        varying vec3 coord;
        uniform float time;
        void main(){
          coord=(modelMatrix*vec4(position,1.)).xyz;
          coord.y+=.032*sin(dot(coord.xz,vec2(.6,4.26))+time*1.6)
             +.017*cos(coord.x*7.+coord.z*3.13+time*2.);
          gl_Position=projectionMatrix*viewMatrix*vec4(coord,1.);
        }`,
      fragmentShader:`
        varying vec3 coord;
        uniform float time,front,splash;
        uniform sampler2D sky;
        void main(){
          vec2 p=coord.xz;
          float wave=sin(dot(p,vec2(2.7,14.))+time*1.9+.71*cos(p.x*3.66+time*.91))+
            .45*cos(dot(p,vec2(18.11,-7.67))+time*3.);
          float noise=sin(p.x*5.1+3.7*sin(p.y*6.57+time*.61)+2.*wave+time);
          vec3 eye=normalize(coord-cameraPosition);
          float rim=pow(1.-abs(eye.y),3.);
          float d=length(p-vec2(front,0.));
          float circular=max(0.,1.-6.*abs(d-splash*2.4))*smoothstep(.11,.25,splash);
          vec2 ref=vec2(.5+.43*eye.x+.007*noise,.336+.47*abs(eye.y)+.057*wave+.026*noise+.11*circular);
          vec3 stone=texture2D(sky,ref).rgb;
          vec3 wet=vec3(.004,.326,.492)+vec3(.037,.095,.081)*noise;
          vec3 tint=mix(wet,stone,.114+.521*rim);
          float spec=pow(max(0.,.61*noise+.39*wave),8.);
          tint+=vec3(.561,.786,1.)*(spec*.635+circular*.432);
          gl_FragColor=vec4(tint,.863+.1*rim);
          #include <encodings_fragment>
        }`,
      transparent:true,depthWrite:false});
    mesh(pool,fluid,new T.PlaneGeometry(56,53,164,149),0,0,-8).rotation.x=-Math.PI/2;
    box(pool,blue,0,-3.51,0,50,.16,52);
    for(let n=-15;n<15;n++)box(pool,m.cream,n*3,-3.403,0,.222,.056,52);
    for(let n=0;n<8;n++){
      const z=-2.41-n*2.68;
      rod(pool,m.cream,[-13,.034,z],[24,.034,z],.054);
      for(let j=-12;j<23;j+=1.121)rod(pool,n%2?m.ruby:blue,[j,.046,z],[j+.69,.046,z],.079);
    }
    const stand=group();
    box(stand,m.cream,-7.906,2.847,0,5.875,.292,2.571,.048);
    box(stand,blue,-6.359,1.196,0,1.289,3.161,2.267);
    for(const side of [-1,1]){
      for(let j=0;j<5;j++)rod(stand,m.steel,[-9.1+j,2.867,side],[-9.1+j,4.139,side],.051);
      rod(stand,m.steel,[-9.1,4.139,side],[-5.1,4.139,side],.033);
      rod(stand,m.steel,[-9.1,3.59,side],[-5.1,3.59,side],.029);
      rod(stand,blue,[-5.7,1.728,side*.67],[-3.467,2.861,side*.349],.111);
      box(stand,blue,-4.571,2.839,side*.442,2.448,.164,.114);
    }
    rod(stand,blue,[-3.367,2.948,-.601],[-3.367,2.948,.601],.13);
    const board=Array.from({length:39},(_,j)=>box(stand,j>36?m.cream:foam,0,3.04,0,.18,.091,.721));
    const splash=Array.from({length:112},(_,n)=>{
      const a=range(0,Math.PI*2),r=range(.17,1.489),h=range(.976,4.232);
      const p=oval(pool,n%2?m.cream:new T.MeshBasicMaterial({color:color(0x8cfff9)}),0,0,0,.032,.079,.034);
      return {p,h,x:r*Math.cos(a),z:r*Math.sin(a)};
    });
    const light=m.cream;
    const rings=Array.from({length:4},()=>k.ring(pool,light,0,.037,0,1,.018));
    k.sun.intensity=1.281;
    return(s,t)=>{
      const menu=s.mode==="menu",run=s.phaseName==="approach"&&!menu,wet=s.phaseName==="water";
      const inAir=menu||s.phaseName==="air"||wet;
      const u=menu?.493:clamp(s.flight/(s.airtime||1));
      const a=menu?2.162:s.angle;
      const x=menu?.868:s.x,y=menu?4.163:s.y;
      const pose=run?sprintPose(x):{h:0};
      if(run){
        pose.lean=.121;pose.legsAt.forEach(p=>{p[0]*=.754;});
      }else if(inAir){
        const tuck=menu?0:Math.sin(u*Math.PI)*clamp(.53+s.correction*.487);
        pose.lean=tuck*.647-(menu?.133:0);
        pose.tilt=menu?.452:.29*tuck;
        pose.legsAt=[-1,1].map(d=>[.037+.156*tuck,-.853+.677*tuck,d*.096,-1.46+.49*tuck]);
        pose.armsAt=[-1,1].map(d=>[.068+.254*tuck,1.046-1.107*tuck,d*(.067+.109*tuck)]);
        pose.elbows=[[-.7,.19,-.483],[-.7,.19,.483]];
      }else{
        const tuck=s.phaseName==="press"?s.charge:s.phaseName==="lift"?s.charge*clamp(s.wait/.234):0;
        pose.lean=.626*tuck;
        pose.legsAt=[-1,1].map(d=>[-.068,-.831+.206*tuck,d*.107]);
        pose.armsAt=[-1,1].map(d=>[-.406*tuck,.987-.842*tuck,d*(.168+.188*tuck)]);
      }
      swimmer.root.position.set(x,run?3.045:y,0);
      swimmer.pivot.rotation.z=-a;
      swimmer.pose(pose);
      const bend=x=>s.bend*clamp((x+3.37)/3.37)**2;
      board.forEach((item,n)=>{
        const x=-6.487+.168*n;
        item.position.set(x,3.029-bend(x),0);
        item.rotation.z=-Math.atan2(bend(x+.077)-bend(x-.077),.154);
      });
      const base=s.x-.345*s.wait;
      fluid.uniforms.time.value=k.reduced?0:t;
      fluid.uniforms.splash.value=wet?s.wait:0;
      fluid.uniforms.front.value=base;
      const strength=clamp(.557+Math.abs(s.error)*.017,.53,1.517);
      for(const {p,h,x,z} of splash){
        const d=s.wait;
        p.visible=wet&&!k.reduced&&d<1.2;
        p.position.set(base+x*d*strength*2.27,d*(h*strength-4.91*d),z*d*strength);
        p.rotation.z=-x;
      }
      rings.forEach((o,j)=>{
        const r=(s.wait-.063*j)*1.93;
        o.visible=wet&&r>0;
        o.scale.setScalar(.163+Math.max(0,r));o.position.x=base;
      });
      if(menu){
        const d=Math.max(3.551,2.986/k.camera.aspect);
        k.look(v(x+.365*d,4.389,d*.911),v(x-.079,y-.174,0),0,42);
      }else{
        const d=Math.max(4.931,4.766/k.camera.aspect);
        const w=clamp((x+4.831)*.294);
        const height=lerp(4.122,lerp(3.424,Math.max(1.382,y*.826),clamp(u*3.362)),w);
        const r=d+(2.831-.929*Math.sin(u*Math.PI))*w;
        k.look(v(x+1.57,height+1.25,r),v(x+.346,height,0),0,44);
      }
    };
  }
  function flat(c,s){
    c.translate(0,5);c.fillStyle="#16c5e1";c.fillRect(-12,0,24,7);
    c.fillStyle="#f5f5f7";c.fillRect(-9,-5.017+s.bend,9,.197);
    c.translate(s.x*1.328,-s.y*1.6);c.rotate(s.angle);
    c.fillStyle="#124580";c.fillRect(-.346,-1.364,.69,2.767);
    c.fillStyle="#f23e41";c.beginPath();c.arc(0,-1.493,.39,0,7);c.fill();
  }
  return {init,event,step,hud,build,flat,limit:47,shadows:8,
    summary:s=>"수직 입수 3회 · 평균 오차 "+(s.accuracy/3).toFixed(1)+"°"};
})();
if(typeof module!=="undefined")module.exports=game;
