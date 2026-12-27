"use strict";

// Workbench coordinates use metres relative to the middle of the tabletop.
function makeStudio(canvas,game,reduced) {
  const T=THREE;
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.035,60);
  const warm=game.light!=="day";
  const main=new T.Group();
  scene.add(main);
  const model=makeModelKit(T,main,reduced);
  const {v,color,mesh,random}=model;
  const diffuse=new T.HemisphereLight(warm?0xc8d9eb:0xfffff8,0x705345,.7);
  const key=new T.DirectionalLight(warm?0xe2f4ff:0xffedd1,2.23);
  key.position.set(-4,6,4);key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{near:.2,far:17,left:-3.8,right:3.8,top:3.5,bottom:-3.5});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias=-.00042; key.shadow.normalBias=.006;
  const rim=new T.DirectionalLight(warm?0xff8c49:0xffd7a2,2.37);
  rim.position.set(2,3,-3);
  const flame=new T.PointLight(warm?0xff7419:0xffbe81,warm?3:1.24,5);
  flame.position.set(1.34,1.14,.96);
  scene.add(diffuse,key,rim,flame);
  const picture=new T.TextureLoader();
  let background;
  const loaded=new Promise((resolve,reject)=>{
    background=picture.load(workshopMap,texture=>{
      texture.encoding=T.sRGBEncoding;
      scene.background=texture;
      const reflection=texture.clone();
      reflection.mapping=T.EquirectangularReflectionMapping;
      reflection.needsUpdate=true;
      scene.environment=reflection;
      resolve();
    },undefined,reject);
  });
  const table=mesh(scene,new T.ShadowMaterial({opacity:.48}),new T.PlaneGeometry(13,4),0,.002,1);
  const top={value:1};
  table.material.onBeforeCompile=shader=>{
    shader.uniforms.top=top;
    shader.fragmentShader="uniform float top;\n"+shader.fragmentShader.replace(
      "#include <tonemapping_fragment>",
      "gl_FragColor.a*=1.-smoothstep(top*.71,top,gl_FragCoord.y);\n#include <tonemapping_fragment>");
  };
  table.rotation.x=-Math.PI/2;table.castShadow=false;
  const sparkGeometry=new T.BufferGeometry();
  const sparks=new Float32Array(132*3),tones=new Float32Array(sparks.length);
  const velocity=Array.from({length:sparks.length/3},()=>v(random()-.5,.34+random(),random()-.5));
  velocity.forEach((u,i)=>color(i%2?0xff8918:0xffdc78).toArray(tones,i*3));
  sparkGeometry.setAttribute("position",new T.BufferAttribute(sparks,3));
  sparkGeometry.setAttribute("color",new T.BufferAttribute(tones,3));
  const burst=new T.Points(sparkGeometry,new T.PointsMaterial({vertexColors:true,size:.04,
    blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
  burst.frustumCulled=false;main.add(burst);
  function scatter(strength,x,y,z,power=1) {
    burst.visible=!reduced&&strength>.001;
    if(!burst.visible)return;
    burst.material.opacity=strength;
    const t=(1-strength)*.56;
    velocity.forEach((u,i)=>{
      sparks[i*3]=x+u.x*t*power*6;
      sparks[i*3+1]=y+u.y*t*power*3.8-5.86*t*t;
      sparks[i*3+2]=z+u.z*t*4;
    });
    sparkGeometry.attributes.position.needsUpdate=true;
  }
  const selectable=[],ray=new T.Raycaster();
  function target(obj,id){obj.userData.pick=id;selectable.push(obj);return obj;}
  function pick(x,y){
    if(!selectable.length)return null;
    ray.setFromCamera({x:x*2-1,y:1-y*2},camera);
    let o=ray.intersectObjects(selectable,true)[0]?.object;
    while(o&&o.userData.pick==null)o=o.parent;
    return o?.userData.pick??null;
  }
  const kit={...model,scene,camera,flame,scatter,target};
  const renderItem=game.build(kit);
  let w,h,portrait;
  function resize(){
    w=Math.max(1,canvas.clientWidth);h=Math.max(1,canvas.clientHeight);
    camera.aspect=w/h;
    portrait=camera.aspect<.94;
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(1600000/(w*h))));
    renderer.setSize(w,h,false);
    const ratio=background.image?background.image.width/background.image.height:1.5;
    // Keep the back edge of the bench just behind the work even in tall portrait views.
    const edge=game.horizon??.72;
    const tableAt=Stage.clamp(.425+((game.aim??1.15)-.09)/span(),.53,.70);
    const y=Math.min(1,ratio/camera.aspect,(1-edge)/(1-tableAt),edge/tableAt);
    const x=y*camera.aspect/ratio;
    background.repeat.set(x,y);
    background.offset.set(.5-x*.5,1-edge-y*(1-tableAt));
    top.value=canvas.height*(1-tableAt);
  }
  function span(){
    return Math.max((game.width||4.9)/camera.aspect,game.choices?.length?4.63:4.24);
  }
  function render(s,time,i,ending){
    const idle=s.mode==="menu",result=s.mode==="failed"||s.mode==="cleared";
    const focus=idle?1:result?Stage.clamp(ending*2.3):0;
    const lookHeight=game.aim??1.15;
    const dist=span()*1.58;
    const angle=game.angle??.24;
    const swing=game.swing??.19;
    const az=(game.azimuth||0)+focus*(swing+(reduced?0:.038*Math.sin(time*.47)));
    const pitch=angle+(idle?.028:0);
    const distance=dist*(idle&&!portrait?.92:1);
    camera.position.set(Math.sin(az)*Math.cos(pitch)*distance,lookHeight+Math.sin(pitch)*distance,Math.cos(pitch)*distance*Math.cos(az));
    camera.lookAt(0,lookHeight,0);
    camera.setViewOffset(w,h,portrait?0:-focus*w*.19,h*(portrait?.018:idle?0:game.choices?.length?.068:.019),w,h);
    camera.updateProjectionMatrix();
    flame.intensity=warm?2.36:1.24;
    if(!reduced&&warm)flame.intensity+=.19*Math.cos(time*23)+.16*Math.sin(time*15);
    burst.visible=false;
    renderItem(s,time,i,ending);
    renderer.render(scene,camera);
  }
  return {render,resize,pick,cursor:kit.cursor,loaded};
}

makeStudio.flat=function(canvas,game,reduced) {
  let ctx=canvas.getContext("2d");
  if(!ctx){
    const replacement=document.createElement("canvas");
    replacement.style.pointerEvents="none";
    canvas.after(replacement);ctx=replacement.getContext("2d");
  }
  let w,h;
  const bg=new Image();bg.src=workshopMap;
  function resize(){
    const dpr=Math.min(devicePixelRatio,2);
    w=canvas.clientWidth;h=canvas.clientHeight;
    ctx.canvas.width=w*dpr;ctx.canvas.height=h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function render(s,t,i){
    if(bg.naturalWidth)ctx.drawImage(bg,0,0,w,h);
    ctx.save();
    const size=Math.min(w*.18,h*.235);
    ctx.translate(w*(s.mode==="menu"&&w>h?.7:.5),h*.56);ctx.scale(size,size);
    if(game.flat)game.flat(ctx,s,t,i);
    else {
      const h=game.hud(s,i);
      const value=h.gauge?.[0]??0;
      ctx.fillStyle="#18222a";ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();
      ctx.lineWidth=.13;ctx.strokeStyle="#f2c071";
      ctx.beginPath();ctx.arc(0,0,.84,-Math.PI/2,Math.PI*2*value-Math.PI/2);ctx.stroke();
      ctx.fillStyle="#fff5dd";ctx.textAlign="center";ctx.font="bold .32px sans-serif";ctx.fillText(h.count,0,.09);
    }
    ctx.restore();
  }
  return {render,resize,loaded:bg.decode()};
};
