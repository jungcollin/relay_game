"use strict";

function makeSky(canvas,game,reduced) {
  const T=THREE;
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(56,1,.048,386);
  const main=new T.Group();
  scene.add(main);
  const k=makeModelKit(T,main,reduced,game.seed);
  const {v,color,random,mesh}=k;
  k.screen=pos=>{
    const p=pos.clone().project(camera);
    return [(1+p.x)/2,(1-p.y)/2];
  };
  const {clamp}=Stage;
  const night=!!game.night;
  const mist=game.mist||[0xb3d8f7,59,242];
  scene.fog=new T.Fog(mist[0],mist[1],mist[2]);
  const point=(x,y,z)=>v(x,y,-z);
  const sun=new T.DirectionalLight(game.sun||0xffebc2,night?.79:1.48);
  const skyLight=new T.HemisphereLight(night?0x7791e1:0xc1e3ff,game.bounce||0xffd391,night?.59:.813);
  const rim=new T.DirectionalLight(night?0x7cc8ff:0xd7f5ff,.442);
  rim.position.set(2,1,-4);
  sun.castShadow=true;
  const extent=game.shadows||28;
  Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:.48,far:159});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.bias=-.00039;sun.shadow.normalBias=.024;
  scene.add(sun,skyLight,sun.target,rim);
  let background;
  const pictures=new T.TextureLoader();
  const waiting=[];
  function texture(data){
    let tex;
    waiting.push(new Promise((resolve,reject)=>{tex=pictures.load(data,resolve,undefined,reject);}));
    tex.encoding=T.sRGBEncoding;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping;
    return tex;
  }
  waiting.push(new Promise((resolve,reject)=>{
    background=pictures.load(workshopMap,tex=>{
      tex.encoding=T.sRGBEncoding;
      scene.background=tex;
      const sky=tex.clone();
      sky.mapping=T.EquirectangularReflectionMapping;sky.needsUpdate=true;
      scene.environment=sky;resolve();
    },undefined,reject);
  }));
  const range=(a,b)=>a+(b-a)*random();
  const pixels={value:new T.Vector2()};
  function haze(material){
    const before=material.onBeforeCompile;
    material.customProgramCacheKey=()=>"horizon-"+material.id;
    material.onBeforeCompile=function(shader,renderer){
      before.call(this,shader,renderer);
      Object.assign(shader.uniforms,{pixels,panorama:{value:background},crop:{value:background.matrix}});
      shader.fragmentShader="uniform vec2 pixels;uniform sampler2D panorama;uniform mat3 crop;\n"+
        shader.fragmentShader.replace("#include <fog_fragment>",`
          #include <fog_fragment>
          float fade=smoothstep(fogFar*.538,fogFar*.966,vFogDepth);
          if(fade>0.){
            vec2 uvSky=(crop*vec3(gl_FragCoord.xy/pixels,1.)).xy;
            gl_FragColor.rgb=mix(gl_FragColor.rgb,linearToOutputTexel(texture2D(panorama,uvSky)).rgb,fade);
          }
        `);
    };
    return material;
  }
  // All flight routes use metres forward, while the camera looks along local -Z.
  function instances(geometry,material,items,shadows=false){
    if(!items.length)return;
    const batch=new T.InstancedMesh(geometry,material,items.length);
    const pose=new T.Object3D();
    items.forEach(([x,y,z,w,h,d,tint,az=0,bank=0],j)=>{
      pose.scale.set(w,h,d);
      pose.rotation.set(0,az,bank);
      pose.position.set(x,y,-z);pose.updateMatrix();
      batch.setMatrixAt(j,pose.matrix);
      if(tint!=null)batch.setColorAt(j,typeof tint==="number"?color(tint):tint);
    });
    batch.receiveShadow=true;batch.castShadow=shadows;
    batch.frustumCulled=false;
    main.add(batch);return batch;
  }
  function triangles(parent,mat,coords,faces){
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(coords.flat(),3));
    g.setIndex(faces.flat());g.computeVertexNormals();return mesh(parent,mat,g);
  }
  function rod(parent,mat,a,b,r=.02){
    const from=v(...a),end=v(...b);
    const line=k.cylinder(parent,mat,0,0,0,r,from.distanceTo(end),r,10);
    line.position.copy(from).lerp(end,.5);
    line.quaternion.setFromUnitVectors(v(0,1,0),end.sub(from).normalize());
    return line;
  }
  let w=1,h=1,portrait=false,focus=0,dt=0;
  function resize(){
    w=canvas.clientWidth||1;h=canvas.clientHeight||1;
    camera.aspect=w/h;portrait=h>w;
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(1550000/(w*h))));
    renderer.setSize(w,h,false);camera.updateProjectionMatrix();
    pixels.value.set(canvas.width,canvas.height);
  }
  function look(from,to,roll=0,fov=56){
    camera.fov=fov;
    camera.position.copy(from);camera.lookAt(to);
    if(!reduced)camera.rotateZ(roll);
    camera.setViewOffset(w,h,portrait?0:-w*.174*focus,portrait?h*.038*focus:0,w,h);
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    sun.target.position.copy(to);sun.position.copy(to).add(v(-48,62,29));
  }
  function follow(s,options={}){
    const {x,y,z}=s;
    const width=options.span||5,depth=options.back||7.6;
    const back=Math.max(depth,width/(camera.aspect*(portrait?.813:.65)));
    const elevation=options.rise??.313;
    const yaw=focus*(options.swing??.72);
    const extra=focus*(portrait?.984:.847)+1-focus;
    const swing=back*extra*Math.sin(yaw);
    const high=y+back*elevation*extra;
    const fx=(s.vx||0)*.19*(1-focus);
    const from=point(x+swing-fx,high,z-back*extra*Math.cos(yaw));
    const aim=point(x+(options.pan||0),y+back*(options.up??.086)-focus*.271,z+(options.lead??14)*(1-focus));
    if(options.floor)from.y=Math.max(from.y,options.floor(from.x,-from.z)+.89);
    const spin=(s.roll||0)*(options.bank??.109)*(1-focus);
    look(from,aim,spin,options.fov||56);
  }
  const motes=new Float32Array(160*3);
  const geom=new T.BufferGeometry();
  geom.setAttribute("position",new T.BufferAttribute(motes,3));
  const flecks=new T.Points(geom,new T.PointsMaterial({size:.061,color:game.sparks||0xffdb7a,
    blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
  flecks.frustumCulled=false;scene.add(flecks);
  const burstAngles=Array.from({length:160},()=>[random()*Math.PI*2,range(.7,1.6),range(-1,1)]);
  function burst(s,where,scale=1){
    if(reduced||!s.impact)return;
    flecks.visible=true;
    const age=1-s.impact;
    flecks.material.opacity=s.impact;
    burstAngles.forEach(([a,r,d],j)=>{
      motes[j*3]=where.x+Math.cos(a)*r*age*3.1*scale;
      motes[j*3+1]=where.y+Math.sin(a)*r*age*2.75*scale+age*(1-age);
      motes[j*3+2]=where.z+age*d*3.61*scale;
    });
    geom.attributes.position.needsUpdate=true;
  }
  const compass=document.createElement("span");
  compass.setAttribute("aria-hidden","true");
  compass.id="course-marker";compass.hidden=true;
  canvas.after(compass);
  const nav=v();
  function guide(target,player){
    nav.copy(target).project(camera);
    if(nav.z>1||nav.z<0)return;
    const dx=nav.x,dy=-nav.y;
    const dist=Math.round(player.distanceTo(target));
    if(dist<7&&Math.abs(dx)<.87&&Math.abs(dy)<.662)return;
    compass.hidden=false;
    const offset=Math.max(1,Math.abs(dx)/.78,Math.abs(dy)/.444);
    compass.style.left=50+dx/offset*50+"%";
    compass.style.top=50+dy/offset*50+"%";
    compass.classList.toggle("edge",offset>1);
    compass.style.setProperty("--dir",(offset>1?Math.atan2(dy*h,dx*w)-Math.PI/2:0)+"rad");
    const label=dist+" m";
    if(compass.textContent!==label)compass.textContent=label;
  }
  Object.assign(k,{scene,camera,point,range,instances,triangles,rod,sun,skyLight,rim,look,follow,burst,guide,texture,haze});
  Object.defineProperties(k,{portrait:{get:()=>portrait},focus:{get:()=>focus},dt:{get:()=>dt}});
  const item=game.build(k);
  let last=0;
  const dir=v();
  function render(s,time,i,ending){
    const idle=s.mode==="menu";
    focus=idle?1:s.mode==="cleared"&&!reduced?clamp(ending*1.36):0;
    dt=clamp(time-last,0,.2);last=time;
    compass.hidden=true;flecks.visible=false;
    item(s,time,i,ending);
    camera.getWorldDirection(dir);
    const ratio=background.image?background.image.width/background.image.height:1.5;
    const x=Math.min(.944,camera.aspect/ratio),y=x*ratio/camera.aspect;
    const skyCenter=game.horizon??.475;
    const shift=clamp(.5+Math.atan2(dir.x,-dir.z)*.12-x*.5,0,1-x);
    const altitude=clamp(1-skyCenter-y*(.5-dir.y*.89),0,1-y);
    background.offset.set(shift,altitude);background.repeat.set(x,y);
    background.updateMatrix();
    renderer.render(scene,camera);
  }
  return {loaded:Promise.all(waiting),resize,render,pick:item.pick,cursor:item.cursor};
}

makeSky.flat=function(canvas,game) {
  let ctx=canvas.getContext("2d");
  if(!ctx){
    const layer=document.createElement("canvas");
    layer.style.pointerEvents="none";canvas.after(layer);ctx=layer.getContext("2d");
  }
  const bg=new Image();bg.src=workshopMap;
  let w,h,scale;
  function resize(){
    const dpr=Math.min(devicePixelRatio,2);
    w=canvas.clientWidth;h=canvas.clientHeight;
    ctx.canvas.width=w*dpr;ctx.canvas.height=h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    scale=Math.min(game.flat?.cursor?w/16:w*.044,h*.059);
  }
  function render(s,t,i){
    if(bg.naturalWidth){
      const fit=Math.max(w/bg.naturalWidth,h/bg.naturalHeight);
      const bw=bg.naturalWidth*fit,bh=bg.naturalHeight*fit;
      ctx.drawImage(bg,(w-bw)/2,(h-bh)/2,bw,bh);
      ctx.fillStyle="#04132173";ctx.fillRect(0,0,w,h);
    }
    ctx.save();
    ctx.translate(s.mode==="menu"&&w>h?w*.68:w*.5,h*.5);
    ctx.scale(scale,scale);
    if(game.flat)game.flat(ctx,s,t,i);
    else {
      const x=s.x||0,y=s.y||0,z=s.z||0;
      const next=game.next?.(s);
      const mid=game.mid?.(z)||0;
      if(next){
        ctx.strokeStyle="#ffdb49";ctx.lineWidth=.28;
        ctx.beginPath();ctx.arc(Stage.clamp(next.x-mid,-9,9),Stage.clamp((y-next.y)*.57,-5,5),1.28,0,Math.PI*2);ctx.stroke();
        ctx.fillStyle="#1b283a";ctx.font="bold .91px system-ui";ctx.textAlign="center";
        ctx.fillText(Math.round(next.z-z)+" m",Stage.clamp(next.x-mid,-9,9),Stage.clamp((y-next.y)*.57,-5,5)-1.55);
      }
      ctx.translate(x-mid,0);ctx.rotate(-(s.roll||0));
      ctx.beginPath();ctx.moveTo(0,-1.55);ctx.lineTo(2.11,.91);ctx.lineTo(0,.342);ctx.lineTo(-2.11,.91);
      ctx.closePath();ctx.fillStyle="#f45227";ctx.fill();ctx.strokeStyle="#fff";ctx.lineWidth=.134;ctx.stroke();
    }
    ctx.restore();
  }
  function pick(x,y){
    return game.pickFlat?.((x-.5)*w/scale,(.5-y)*h/scale);
  }
  // Invert the flat canvas hit test. Unconstrained axes keep the recorded swipe.
  function cursor(u,v,s,i){
    const [x,y]=game.flat.cursor(u,v,s,i);
    return [x==null?u:.5+x*scale/w,y==null?v:.5-y*scale/h];
  }
  return {render,resize,pick,cursor:game.flat?.cursor&&cursor,loaded:bg.decode()};
};
