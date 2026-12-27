"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const lanes=[
    [35,4.36,5.62],[71,-2.923,4.832],[108,2.467,3.685],
    [144,6.09,4.509],[179,-4.135,3.745],[219,1.79,4.814],[252,0,4.07]
  ];
  const storms=[[59,79],[133,149],[198,221]];
  function init(){
    return {x:0,z:0,vx:0,speed:4.573,pressure:0,angle:0,roll:0,
      edge:false,load:0,perfect:0};
  }
  function next(s){
    const j=Math.min(s.done,lanes.length-1);
    const [z,x,w]=lanes[j];
    return {x:j===6?0:x+.696*Math.sin(s.elapsed*.569+j),z,w};
  }
  function event(s,i,type){
    if(type==="up"&&!i.drag){
      s.edge=!s.edge;s.feedback="switch";
    }
  }
  function storm(z){return storms.find(([a,b])=>z>=a&&z<b);}
  function step(s,i,dt){
    const steer=i.held&&i.drag?clamp((i.x-i.startX)*4.35,-1,1):i.ax;
    s.angle=approach(s.angle,steer*.969,4.96);
    s.roll=approach(s.roll,s.edge?1:0,5.299);
    const sunlight=storm(s.z)?2.53:1;
    const face=Math.cos(s.angle);
    s.pressure=sunlight*face*face*(1-s.roll*.861);
    s.load=clamp(s.load+dt*(s.pressure>1.15?(s.pressure-1.15)*.471:-.329));
    if(s.load>=1){fail(s,"광압이 너무 높아 돛이 찢어졌어요");return;}
    s.speed=approach(s.speed,2.01+6.521*Math.min(s.pressure,1.144),.673);
    s.vx+=dt*(Math.sin(s.angle)*9.925*face*(1-.278*s.roll)-s.vx*.837);
    s.x=clamp(s.x+s.vx*dt,-9.66,9.66);
    s.z+=s.speed*dt;
    const p=next(s);
    if(s.z>=p.z){
      const gap=Math.abs(s.x-p.x);
      if(gap+2.111-1.147*s.roll>p.w){fail(s,s.done===6?"도킹 링을 빗나갔어요":"위성 잔해에 돛이 닿았어요");return;}
      s.done++;s.score+=Math.round(371+(p.w-gap)*104+s.speed*43);
      if(gap<1.191)s.perfect++;
      tell(s,"잔해대 통과","ok",.788);
      if(s.done===7)win(s);
    }
  }
  function hud(s){
    const p=next(s),x=p.x-s.x;
    const stormNow=storm(s.z),soon=storm(s.z+s.speed*1.4);
    const danger=(stormNow||soon)&&!s.edge;
    const dir=Math.abs(x)<.995?"중앙 정렬":x<0?"← 왼쪽으로 끌기":"오른쪽으로 끌기 →";
    const cue=danger?"태양풍 · 탭해 돛 세우기":s.edge&&!stormNow&&!soon?"탭해 돛 펼치기":dir;
    return {label:"도킹까지",count:Math.max(0,Math.ceil(252-s.z))+" m",
      metric:"돛 부하 "+Math.round(s.load*100)+"%",reading:s.speed.toFixed(1)+" m/s",
      gauge:[s.load],cue,hot:!!danger};
  }
  function build(k){
    k.scene.onAfterRender=prepareCourse;
    const {T,m,mat,mesh,color,ring,main,box,group,cylinder,rod,v,point,range}=k;
    const {panel,truss,habitat,pallor,amber,green,danger}=stationParts(k);
    const sail=group(main),frame=group(sail),glow=starGlow(k);
    const iridescent=new T.ShaderMaterial({
      uniforms:{strain:{value:0},sunlight:{value:1}},
      vertexShader:`varying vec3 dir,norm;varying vec2 foil;
        void main(){
          norm=normalMatrix*normal;foil=uv;
          vec4 p=modelViewMatrix*vec4(position,1.);
          dir=-p.xyz;gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`varying vec3 dir,norm;varying vec2 foil;
        uniform float strain,sunlight;
        void main(){
          vec3 n=normalize(norm),toEye=normalize(dir);
          float f=abs(dot(n,toEye));
          vec2 uv=foil*15.;
          float folds=sin(uv.x*6.283)*cos(uv.y*6.283);
          vec2 cell=abs(fract(uv)-.5);
          float seam=smoothstep(.438,.5,max(cell.x,cell.y));
          float light=abs(dot(n,normalize(vec3(-.4,.55,1.))));
          float gleam=pow(abs(dot(normalize(n+vec3(folds*.057)),normalize(vec3(-.194,.269,.94)))),24.);
          vec3 c=mix(vec3(.41,.058,.008),vec3(1.,.54,.036),light);
          c=mix(c,vec3(1.,.891,.47),gleam);
          c+=vec3(.224,.389,.721)*pow(1.-f,2.2);
          c*=.674+.106*folds+.25*min(sunlight,2.)-.15*seam;
          gl_FragColor=vec4(mix(c,vec3(1.,.056,.018),strain),1.);
          #include <encodings_fragment>
        }`,
      side:T.DoubleSide
    });
    const fabric=[];
    for(const x of [-1,1])for(const y of [-1,1]){
      const g=new T.PlaneGeometry(1,1,22,14);
      const p=g.attributes.position,uv=g.attributes.uv;
      const heights=[];
      for(let j=0;j<p.count;j++){
        const a=uv.getX(j),b=uv.getY(j);
        const u=.18+2.201*a,w=.139+1.237*b;
        const fold=.036*Math.sin(a*18.331)*Math.sin(b*23.092);
        const h=Math.sin(a*Math.PI)*Math.sin(b*Math.PI)*(.431+fold);
        heights.push(h);
        p.setXYZ(j,x*u,y*w,-h);
      }
      const curtain=mesh(frame,iridescent,g);curtain.castShadow=false;
      fabric.push([p,heights,g]);
      rod(frame,m.steel,[0,0,.069],[x*2.441,y*1.437,.069],.041);
      rod(frame,m.iron,[0,y*1.413,0],[x*2.453,y*1.413,0],.033);
      rod(frame,m.iron,[x*2.421,0,0],[x*2.421,y*1.421,0],.031);
      rod(frame,pallor,[0,0,.811],[x*2.425,y*1.409,.037],.011);
      box(frame,m.iron,x*2.417,y*1.399,0,.212,.208,.204,.043);
      box(frame,green,x*2.417,y*1.399,.111,.143,.138,.015);
    }
    rod(frame,m.steel,[-2.412,0,0],[2.412,0,0],.069);
    rod(frame,m.steel,[0,-1.46,0],[0,1.46,0],.057);
    const pod=habitat(sail,0,0,0,.367,1.66);pod.rotation.x=Math.PI/2;
    cylinder(pod,green,0,.936,0,.209,.088);
    const belts=lanes.slice(0,-1).map(([z,x,w],j)=>{
      const root=group(main,x,0,-z);
      for(const d of [-1,1]){
        const wreck=group(root,d*w,0,0);
        truss(wreck,d*10.516,0,0,21,1.257,14);
        const h=habitat(wreck,d*1.33,0,0,1.286,7.121);
        h.rotation.y=j;
        for(const y of [-1,1]){
          const a=panel(wreck,d*7.292,y*2.206,0,8.645,3.131);
          a.rotation.x=d*.417;
          box(wreck,danger,d*.134,y*1.613,1.117,.13,2.863,.126);
          glow(wreck,0xff2704,4.28).position.set(d*.1,y*2.94,1.203);
          box(wreck,amber,d*1.327,y*3.428,1.438,.779,.132,.075);
        }
      }
      batchRigid(root);
      return root;
    });
    const wreckage=[];
    for(let j=0;j<480;j++){
      const a=range(.16,1.239),b=range(-22,23),y=range(7,34)*(j%2?-1:1);
      wreckage.push([b,y,range(-12,284),a,a*.68,a*range(1,3),j%3?0x635058:0xbb7139,y,b]);
    }
    const debris=k.instances(new T.DodecahedronGeometry(1),new T.MeshLambertMaterial({flatShading:true}),wreckage);
    const dock=group(main,0,0,-252);
    ring(dock,m.iron,0,0,0,4.51,.55).rotation.x=0;
    ring(dock,green,0,0,.36,4.148,.116).rotation.x=0;
    for(let j=0;j<8;j++){
      const frame=group(dock);frame.rotation.z=j*Math.PI/4;
      box(frame,m.steel,0,4.78,0,.716,1.319,1.216);
      box(frame,green,0,4.71,.634,.391,.173,.077);
      if(j%2===0)habitat(frame,0,7,0,1.106,4.671);
    }
    const stream=[];
    for(const [a,b] of storms)for(let j=0;j<290;j++)
      stream.push([range(-16,16),range(-6.6,7.7),range(a,b),.027,.023,range(.33,2.921)]);
    const solar=k.instances(new T.BoxGeometry(),new T.MeshBasicMaterial({color:color(0xffd087),
      blending:T.AdditiveBlending,transparent:true,opacity:.638,depthWrite:false}),stream);
    k.sun.intensity=1.397;k.rim.intensity=.71;
    return(s,time)=>{
      const t=k.reduced?0:time,menu=s.mode==="menu";
      sail.position.copy(point(s.x,0,s.z));
      sail.rotation.y=menu?-.576:-s.angle;
      frame.rotation.z=menu?.416+.107*Math.cos(t):s.roll*1.571;
      frame.rotation.y=menu?0:s.roll*.993;
      frame.rotation.x=menu?.184:-.148;
      iridescent.uniforms.strain.value=s.load;
      iridescent.uniforms.sunlight.value=menu?1.22:s.pressure;
      for(const [pos,heights,g] of fabric){
        for(let j=0;j<pos.count;j++)pos.setZ(j,-heights[j]*(.573+s.pressure*.471+.143*Math.sin(j*.739+t*5.643)));
        pos.needsUpdate=true;g.computeVertexNormals();
      }
      debris.visible=solar.visible=!menu;dock.visible=!menu&&s.z>168;
      solar.position.z=Math.sin(t*8)*.79;
      for(let j=0;j<belts.length;j++){
        const b=belts[j],g=lanes[j];
        b.visible=!menu&&g[0]-s.z<73&&g[0]-s.z>-2.133;
        b.position.x=g[1]+.696*Math.sin(s.elapsed*.569+j);
        b.rotation.x=.13*Math.sin(.893*t+j);
      }
      if(menu)k.look(v(0,2,k.portrait?17.449:9.159),v(),0,46);
      else{
        const d=Math.max(12.567,7.76/k.camera.aspect);
        k.look(point(s.x*.842-s.angle,d*.339,s.z-d),point(s.x*.862,.377,s.z+17),-.04*s.angle,56);
        const p=next(s);
        if(s.mode==="running")k.guide(point(p.x,1.63,p.z),sail.position);
        if(s.done)k.burst(s,point(s.x,0,s.z+1.1),1.1);
      }
    };
  }
  function flat(c,s){
    const p=next(s);
    c.fillStyle="#ff3e17";c.fillRect(-24,-5,p.x+24-p.w,2);c.fillRect(p.x+p.w,-5,24,2);
    c.translate(s.x,3);c.rotate(s.roll*1.571);c.fillStyle="#ffde77";c.fillRect(-2.42,-1.47,4.84,2.94);
  }
  return {init,prepare:"오른쪽으로 끌어 잔해를 피하세요",event,hud,step,build,flat,next,storm,limit:50,mist:[0x2c161b,44,115],night:true,sparks:0xffcc64,
    summary:s=>"잔해대 통과 · 중앙 정렬 "+s.perfect+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
