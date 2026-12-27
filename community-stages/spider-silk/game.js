"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const burrs=[[0,-10.4,1.107],[1.238,-6.72,1.392],[-1.167,-3.612,1.371]];
  const pearls=[[2.134,-10.172],[.193,-8.619],[-1.672,-6.792],[.026,-5.173],[1.678,-3.561]];
  const storms=[3.981,8.837,13.5,17.982,22.206,26.256,29.984,33.554];
  function init(){return {x:0,z:-13.86,vx:0,vz:0,vib:.08,dist:13.86,braced:false,gait:0,bearing:0,
    picking:pearls.map(()=>true),caught:false,warning:false,gust:0,snapped:0,peak:0};}
  function step(s,i,dt){
    if(s.snapped){
      s.snapped+=dt;
      if(s.snapped>.639)fail(s,"진동 때문에 거미줄이 끊어졌어요");
      return;
    }
    const ax=i.ax+(i.drag?(i.x-i.startX)*5.75:0),az=-i.ay+(i.drag?(i.startY-i.y)*9.851:0);
    const mag=Math.hypot(ax,az),speed=mag<.158?0:clamp(mag)*2.622;
    s.braced=!speed&&i.hold>.133;
    const factor=speed/Math.max(.1,mag);
    s.vx=approach(s.vx,ax*factor,s.braced?32:14);
    s.vz=approach(s.vz,az*factor,s.braced?32:14);
    s.x+=s.vx*dt;s.z+=s.vz*dt;
    s.gait+=Math.hypot(s.vx,s.vz)*dt;
    if(speed){
      const angle=Math.atan2(ax,az)-s.bearing;
      s.bearing+=Math.atan2(Math.sin(angle),Math.cos(angle))*dt*12;
    }
    const d=Math.hypot(s.x,s.z);
    if(d>14.15){s.x*=14.15/d;s.z*=14.15/d;}
    s.dist=Math.min(d,14.15);
    const next=storms.find(t=>t>=s.elapsed)??99;
    s.warning=next-s.elapsed<1.236;
    s.gust=Math.max(0,s.gust-dt);
    if(next-s.elapsed<dt){
      s.gust=.746;
      if(!s.braced)s.vib+=.283;
      tell(s,s.braced?"돌풍을 버텼어요":"돌풍",s.braced?"ok":"horn",.525);
    }
    s.caught=burrs.some(([x,z,r])=>Math.hypot(x-s.x,z-s.z)<r);
    const tension=(s.braced?-.955:speed?.136*speed:-.117)+(s.gust&&!s.braced?.225:0)+(s.caught?1.258:0);
    s.vib=clamp(s.vib+dt*tension);
    s.peak=Math.max(s.peak,s.vib);
    if(s.vib>=1){s.snapped=.01;s.feedback="miss";return;}
    for(const [n,[x,z]] of pearls.entries()){
      if(!s.picking[n]||Math.hypot(x-s.x,z-s.z)>.674)continue;
      s.picking[n]=false;s.vib=clamp(s.vib-.193);s.done++;s.score+=614;
      tell(s,"이슬 · 진동 완화","ok",.395);
    }
    if(s.dist<.725){s.score+=Math.round(3364+74*(36-s.elapsed));win(s);}
  }
  function hud(s){
    const cue=s.snapped?"파열":s.caught?"가시에서 벗어나기":s.warning?"돌풍 대비 · 멈춰서 꾹":s.braced?"진동 억제":s.vib>.675?"멈춰서 꾹 누르기":
      Math.abs(s.x)>.75&&s.z>-2.43?(s.x>0?"← 중심":"중심 →"):"가운데 꽃으로 끌기";
    return {label:"남은 거리",count:Math.max(0,s.dist-.725).toFixed(1)+" m",metric:"거미줄 진동",reading:Math.round(s.vib*100)+"%",
      gauge:[s.vib],hot:s.vib>.716||s.caught||s.warning,cue};
  }
  function build(k){
    const {T,v,main,oval,group,mat,ring,point}=k;
    const light=lanternLight(k);
    const silk=[],dew=[];
    const spoke=(j,r)=>v(Math.sin(j*Math.PI/12)*r,0,Math.cos(j*Math.PI/12)*r);
    function line(a,b,w){
      const dx=b.x-a.x,dz=b.z-a.z;
      silk.push([(a.x+b.x)/2,0,-(a.z+b.z)/2,w,w,Math.hypot(dx,dz)+.013,null,Math.atan2(dx,dz)]);
    }
    for(let j=0;j<24;j++){
      for(let n=1;n<=18;n++){
        const r=n*.861,a=spoke(j,r),b=spoke(j+1,r);
        line(spoke(j,r-.861),a,.024);
        const m=a.clone().lerp(b,.5).multiplyScalar(.971);
        line(a,m,.015);line(m,b,.015);
        if(n>2){
          const p=m.clone().lerp(a,k.random()),d=k.range(.016,.069);
          dew.push([p.x,.017,-p.z,d,d*1.313,d]);
        }
      }
      line(spoke(j,15.498),spoke(j,23),.046);
    }
    const origin={value:v()},phase={value:0},power={value:0};
    function ripple(material){
      material.onBeforeCompile=shader=>{
        Object.assign(shader.uniforms,{origin,phase,power});
        shader.vertexShader="uniform vec3 origin;uniform float phase,power;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
          #include <begin_vertex>
          float d=distance((instanceMatrix*vec4(transformed,1.)).xyz,origin);
          transformed.y+=power*sin(d*2.4-phase)*exp(-.273*d)/length(instanceMatrix[1].xyz);
        `);
      };
      return material;
    }
    const thread=ripple(new T.MeshBasicMaterial({color:0x87c7e2,transparent:true,opacity:.729}));
    k.instances(new T.CylinderGeometry(.5,.5,1,5).rotateX(1.571),thread,silk);
    k.instances(new T.SphereGeometry(1,10,8),ripple(mat(0xacf7ff,.64,.075)),dew);
    const cyan=new T.MeshBasicMaterial({color:0x7bfffc}),red=new T.MeshBasicMaterial({color:0xff456c});
    const pearl=mat(0x52f6ff,.423,.13,{emissive:k.color(0x2baad4)});
    const drops=pearls.map(([x,z])=>{
      const g=group(main,x,0,-z);
      oval(g,pearl,0,.342,0,.256,.315,.256);
      oval(g,cyan,-.08,.475,.194,.055);
      light(g,0x5ffff8,2.572).position.y=.34;
      ring(g,cyan,0,.024,0,.472,.021);
      return g;
    });
    const spikes=[],cores=[];
    for(const [x,z,r] of burrs){
      ring(main,red,x,.029,-z,r,.037);
      cores.push([x,.165,z,r*.801,.335,r*.801]);
      for(let n=0;n<60;n++){
        const a=n*2.396,d=r*.819*Math.sqrt(n/60);
        spikes.push([x+d*Math.cos(a),.37-d*.113,z+d*Math.sin(a),.135,k.range(.416,.814),.135,n%4?0xff2a54:0xff9973,a,-.65*d]);
      }
    }
    k.instances(new T.ConeGeometry(1,1,6),mat(0xffffff,.31,.327),spikes);
    k.instances(new T.SphereGeometry(1,26,11),mat(0x81032b),cores);
    const gem=mat(0xffc449,.295,.24,{emissive:k.color(0xe08713)});
    for(let j=0;j<12;j++){
      const a=j*.5236;
      oval(main,gem,.632*Math.sin(a),.186,.632*Math.cos(a),.192,.129,.428).rotation.set(-.325,a,0,"YXZ");
    }
    light(main,0xffcd45,5.186).position.y=.417;
    oval(main,gem,0,.25,0,.434,.326,.434);
    const root=group(main),abdomen=group(root);
    const shell=mat(0xff7a1a,.17,.314),black=mat(0x17102b,.241,.201),ivory=mat(0xffdf82,.287,.332);
    oval(abdomen,shell,0,.391,.314,.363,.347,.474);
    oval(abdomen,black,0,.624,.325,.164,.13,.237);
    for(const d of [-1,1]){
      for(const j of [0,1,2])oval(abdomen,ivory,d*(.262-j*.034),.592,.133+j*.178,.076,.066,.071);
      oval(root,black,.111*d,.303,-.537,.107,.123,.122);
      oval(root,cyan,.112*d,.502,-.497,.068);
      oval(root,ivory,.268*d,.367,-.32,.072);
    }
    oval(root,black,0,.346,-.206,.318,.286,.354);
    oval(root,shell,0,.503,-.193,.251,.142,.264);
    const legs=[];
    for(const d of [-1,1])for(let j=0;j<4;j++){
      const a=(j-1.5)*.714;
      const leg=walkingLeg(k,root,black,shell,v(d*.127,.297,-.065+a*.175),.066);
      legs.push((gait,brace)=>{
        const t=gait+(j+(d>0?1:0))*Math.PI;
        const u=Math.cos(a),z=Math.sin(a);
        leg(v(d*(.301+.304*u),.435-brace*.168+.071*Math.sin(t),z*.658),
          v(d*(.324+.55*u),.013+.152*Math.max(0,Math.sin(t))*(1-brace),z*.986+.139*Math.cos(t)));
      });
    }
    return (s,t)=>{
      const idle=s.mode==="menu",brace=s.braced?1:0;
      const {x,z}=s;
      origin.value.copy(point(x,0,z));phase.value=t*13;
      power.value=k.reduced?0:s.snapped?.739:.014+.224*s.vib+.17*s.gust;
      thread.color.setHex(s.caught||s.vib>.746?0xff456c:s.braced?0x77ffdd:0x97dff7);
      drops.forEach((g,j)=>{g.visible=s.picking[j];g.position.y=.025+.063*Math.sin(t*3+j);});
      root.position.copy(point(x,-power.value*Math.sin(phase.value)-13*s.snapped*s.snapped,z));
      root.rotation.set(4*s.snapped,idle?2.586:-s.bearing,0,"YXZ");
      abdomen.position.y=.035*Math.cos(t*3)-brace*.125;
      for(const leg of legs)leg(s.gait*8.686,brace);
      if(idle){
        const zoom=k.portrait?1.548:1;
        k.look(point(x+2.531*zoom,2.143*zoom,z-2.441*zoom),point(x,.269,z),-.085,51);
      }
      else {
        const span=Math.max(6.236,3.932/k.camera.aspect),target=point(.917*x,.024,z+1.338);
        k.look(point(x,span*.874,z-span*.374),target,s.gust*.051,56);
        if(s.z>1.45||Math.abs(x)>2.65)k.guide(v(),root.position);
      }
      k.burst(s,root.position,.476);
    };
  }
  function flat(c,s){
    function dot(x,z,r,color){c.fillStyle=color;c.beginPath();c.arc(x-s.x,s.z-z+3,r,0,6.284);c.fill();}
    for(const [x,z,r] of burrs)dot(x,z,r,"#fc4064");
    pearls.forEach(([x,z],j)=>{if(s.picking[j])dot(x,z,.354,"#75fff3");});
    dot(0,0,.737,"#ffe663");dot(s.x,s.z,.516,"#ff852f");
  }
  return {init,step,hud,pearls,build,flat,limit:36,night:true,mist:[0x386385,10,36],shadows:7,
    summary:s=>"이슬 "+s.done+"개 · 최대 진동 "+Math.round(s.peak*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
