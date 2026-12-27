"use strict";

function makeSlope(canvas,track,reduced) {
  const T=THREE,{level,center,goal,sport}=track;
  const jump=sport==="jump", luge=sport==="luge", sled=sport==="sled", slalom=sport==="slalom";
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(55,1,.07,230);
  const vec=(x,y,z)=>new T.Vector3(x,y,z);
  const tint=hex=>new T.Color(hex).convertSRGBToLinear();
  const clamp=Race.clamp;
  const point=(x,y,z)=>vec(x+center(z),y+level(z),-z);
  const yaw=z=>-Math.atan((center(z+1)-center(z-1))*.5);
  const grade=z=>Math.atan((level(z+1)-level(z-1))*.5);
  let seed=9104;
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const range=(a,b)=>a+(b-a)*rnd();
  const fog=luge?0x19356b:slalom?0xb5b1d9:0xbdd6ec;
  scene.fog=new T.Fog(tint(fog),sled?17:36,sled?103:185);
  const lamp=new T.DirectionalLight(luge?0xc4e6ff:slalom?0xffaa84:0xffedd4,luge?.89:1.37);
  lamp.castShadow=true;
  Object.assign(lamp.shadow.camera,{left:-16,right:16,top:21,bottom:-21,near:.5,far:80});
  lamp.shadow.camera.updateProjectionMatrix();
  lamp.shadow.mapSize.set(1024,1024);lamp.shadow.bias=-.00018;lamp.shadow.normalBias=.013;
  const fill=new T.HemisphereLight(luge?0x739cff:0xbcd6ff,luge?0x5366b4:0x8f9fc6,luge?.63:.76);
  const backlight=new T.DirectionalLight(luge?0x35e2ff:0xffede4,.42);
  backlight.position.set(1,.35,-1);
  scene.add(fill,lamp,lamp.target,backlight);
  const loader=new T.TextureLoader(), waiting=[];
  function map(id) {
    let m;
    waiting.push(new Promise((resolve,reject)=>{m=loader.load(snowMaps[id],resolve,undefined,reject);}));
    m.encoding=T.sRGBEncoding;
    m.wrapS=m.wrapT=T.MirroredRepeatWrapping;
    m.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    return m;
  }
  const sky=map("sky"), frost=map("ice"), fir=map("spruce");
  function mesh(g,mat,parent=scene){
    const object=new T.Mesh(g,mat);
    parent.add(object);return object;
  }
  const uniforms={panorama:{value:sky},aspect:{value:1},offset:{value:0},haze:{value:tint(fog)},height:{value:0}};
  const panoramaShader=`
      uniform sampler2D panorama;
      uniform float aspect,offset,height;
      uniform vec3 haze;
      vec3 landscape(vec2 screen){
        float y=.21+1.72*(screen.y-height);
        vec2 p=vec2(.5+offset+(screen.x-.5)*aspect,clamp(y,.001,.999));
        vec3 sky=texture2D(panorama,p).rgb;
        return mix(haze,sky,smoothstep(.135,.335,y));
      }`;
  const bg=mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 screen;
      void main(){screen=uv; gl_Position=vec4(position.xy,1.,1.);}`,
    fragmentShader:`varying vec2 screen;
      ${panoramaShader}
      void main(){
        gl_FragColor=vec4(landscape(screen),1.);
        #include <encodings_fragment>
      }`
  }));
  bg.frustumCulled=false;bg.renderOrder=-10;
  const wood=0x6a3829, black=0x0b1830, signal=0xff5424, snow=0xf2f5fc;
  const lime=0xc4ff2a, cyan=0x52ffed;
  const paint=new T.MeshLambertMaterial(), glow=new T.MeshBasicMaterial();
  const spruces=new T.MeshBasicMaterial({map:fir,side:T.DoubleSide,alphaTest:.42});
  const box=new T.BoxGeometry(), tube=new T.CylinderGeometry(.5,.5,1,10);
  const ball=new T.SphereGeometry(.5,16,10), foliage=new T.PlaneGeometry(1,1);
  const batches=new Map(), transform=new T.Object3D();
  function place(geo,p,dims,color,rotation=[0,0,0],material=paint){
    const key=geo.id+"/"+material.id+"/"+Math.floor(-p.z/68);
    if(!batches.has(key))batches.set(key,{geo,material,items:[],min:Infinity,max:-Infinity});
    const group=batches.get(key);
    transform.position.copy(p);transform.scale.set(...dims);
    transform.rotation.set(...rotation,"YXZ");
    transform.updateMatrix();
    group.items.push([transform.matrix.clone(),tint(color)]);
    group.min=Math.min(group.min,-p.z-dims[2]);group.max=Math.max(group.max,-p.z+dims[2]);
  }
  function solid(x,y,z,w,h,d,c,spin=0,lit=false) {
    place(box,point(x,y,z),[w,h,d],c,[0,0,spin],lit?glow:paint);
  }
  function bar(a,b,width,depth,color,mat=paint){
    const vec=b.clone().sub(a);
    const length=vec.length();
    const rx=-Math.asin(vec.y/length);
    const ry=Math.atan2(vec.x,vec.z);
    place(box,a.clone().lerp(b,.5),[width,depth,length+.028],color,[rx,ry,0],mat);
  }
  const trackMat=new T.MeshPhongMaterial({vertexColors:true,shininess:luge?58:12,
    specular:luge?0xc2ffff:0x28334b,side:T.DoubleSide});
  const rider={value:new T.Vector3()};
  trackMat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{frost:{value:frost},rider});
    shader.vertexShader="varying vec2 snowUV;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nsnowUV=uv;");
    shader.fragmentShader="varying vec2 snowUV;uniform sampler2D frost;uniform vec3 rider;\n"+shader.fragmentShader.replace(
      "#include <color_fragment>",`
      #include <color_fragment>
      vec3 rough=texture2D(frost,snowUV/10.).rgb;
      vec3 detail=texture2D(frost,snowUV.yx/2.6+rough.rg*.042).rgb;
      float ao=length((snowUV-rider.xy)*vec2(1.,.72));
      float line=sin(snowUV.x*101. + .45*sin(snowUV.y*.375));
      float streak=sin(snowUV.x*7.4 + sin(snowUV.y*.18)*.69+detail.r);
      float tracks=cos((snowUV.x+2.*cos(.15*snowUV.y)) * 7.);
      float edge=smoothstep(${luge?"2.4,3.62":"5.8,8.3"},abs(snowUV.x));
      diffuseColor.rgb*=.754+rough*.43+detail*.19+.028*streak+.019*line+.009*tracks;
      diffuseColor.rgb*=1.-(1.-smoothstep(.09,1.08,ao))*.54*(1.-min(rider.z,1.));
      ${luge?`float bar=pow(max(0.,cos(.25133*snowUV.y)),6.);
      diffuseColor.rgb+=edge*vec3(.0,.21,.43)+bar*vec3(.12,.18,.25);
      diffuseColor.rgb+=vec3(.1,.25,.4)*smoothstep(.14,.82,rough.b);`:
      `diffuseColor.rgb*=1.+edge*(detail.r-.2)*.47;`}
    `);
  };
  function terrain(from,to,width,cols,sample) {
    const g=new T.BufferGeometry(),verts=[],indices=[],uv=[],colors=[];
    const rows=Math.ceil((to-from)/1.25);
    for(let row=0;row<=rows;row++){
      const z=from+(to-from)*row/rows;
      for(let j=0;j<=cols;j++){
        const x=width*(2*j/cols-1);
        const [y,c]=sample(x,z);
        const p=point(x,y,z);
        verts.push(p.x,p.y,p.z);
        uv.push(x,z);colors.push(c.r,c.g,c.b);
        if(row&&j) {
          const a=verts.length/3-1,b=a-cols-1;
          indices.push(b-1,b,a-1,b,a,a-1);
        }
      }
    }
    g.setAttribute("position",new T.Float32BufferAttribute(verts,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();
    const strip=mesh(g,trackMat);strip.receiveShadow=true;
  }
  const sideHeight=(x,z)=>{
    const a=Math.max(0,Math.abs(x)-(luge?4:7.4));
    if(jump&&z<track.lip)return -(track.lip-z)*.26;
    const rise=a*(.21+.22*Math.sin(.062*z)+.13*Math.sin(.36*x))+
      Math.min(a,1.3)*(.44+.25*Math.sin(.72*z+.35*x)+.26*Math.cos(.31*z-2*x));
    return rise+(luge?-1.5:0);
  };
  for(let d=-36;d<goal+137;d+=48){
    terrain(d,d+48,35,72,(x,z)=>{
      const a=Math.abs(x),height=sideHeight(x,z);
      const c=tint(luge?0x5f80c1:slalom?0xc8c8f1:0xbad0e1);
      if(sled)c.multiplyScalar(.89+.07*Math.sin(z*.37+x*.5));
      if(a>7.4)c.multiplyScalar(.9+.09*Math.sin(.73*x+z*.38));
      return [height-(luge||jump?.085:.014),c];
    });
    if(luge)terrain(d,d+48,3.86,32,(x,z)=>[track.banking(x),tint(0x627da9)]);
  }
  if(jump){
    terrain(-15,track.lip,2.75,12,()=>[0,tint(0xa6bfda)]);
    terrain(track.lip,goal+61,7.4,32,()=>[0,tint(0xbfd6e8)]);
  }
  function tree(x,z,h,obstacle=false) {
    const ground=obstacle?0:sideHeight(x,z)-.4;
    const p=point(x,ground+h*.48,z);
    const c=luge?0x294c81:slalom?0xc3b6df:0xf5fcff;
    const yaw=range(-.51,.51);
    for(const a of [yaw,yaw+1.571]){
      place(foliage,p,[h*.55,h,1],c,[0,a,0],spruces);
    }
    if(obstacle){
      // The trunk and its warning band are the solid part of each spruce.
      place(tube,point(x,.82,z),[.54,2.7,.54],wood);
      for(const y of [.42,.89]){
        place(tube,point(x,y,z),[.632,.25,.632],signal,[0,0,0],glow);
      }
      place(tube,point(x,.66,z),[.63,.23,.63],snow);
    }
  }
  for(let d=-30;d<goal+95;d+=sled?1.25:2.8)for(const sign of [-1,1]){
    const x=sign*range(luge?6:jump?12:9,28);
    const z=d+range(-1,1);
    if(sled || luge || (jump?d<96||d>223:(sign>0||Math.cos(.061*d)<-.2))) {
      tree(x,z,range(5,13));
    }
  }
  if(sled) {
    const boulder=new T.IcosahedronGeometry(.5,1);
    const rock=new T.MeshLambertMaterial({map:map("rock")});
    for(let z=0;z<goal;z+=5){
      const x=(rnd()<.5?-1:1)*range(8.4,12), scale=range(1,3);
      place(boulder,point(x,sideHeight(x,z)-.25,z),[scale,scale*1.1,scale*1.6],snow,[0,z,.45],rock);
    }
    for(const line of track.trees){
      for(const x of line.trunks)tree(x,line.z,range(4.8,6.4),true);
      for(const sign of [-1,1]){
        const x=line.x+sign*1.34;
        solid(x,.56,line.z,.052,1.23,.052,black);
        solid(x,.96,line.z,.136,.42,.14,0xffcd29,0,true);
      }
    }
  }

  const signMaterial=new Map();
  function sign(p,text,w,h,background="#151e31",ink="#ffffff",facing=0){
    const key=text+background+ink;
    if(!signMaterial.has(key)){
      const label=document.createElement("canvas");label.width=512;label.height=192;
      const ctx=label.getContext("2d");
      ctx.fillStyle=background;ctx.fillRect(0,0,512,192);
      ctx.fillStyle=ink;ctx.font="italic 900 133px Arial, sans-serif";
      ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(text,254,106,458);
      const texture=new T.CanvasTexture(label);texture.encoding=T.sRGBEncoding;
      signMaterial.set(key,new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
    }
    const m=mesh(new T.PlaneGeometry(w,h),signMaterial.get(key));
    m.position.copy(p);m.rotation.y=facing;
  }
  if(slalom) {
    track.gates.forEach(({x,z,r},i)=>{
      const color=i%2?0x0945ee:0xf20d3e;
      for(const a of [-1,1]){
        const side=x+a*r;
        for(const u of [0,.96]){
          const pole=side+a*u;
          place(tube,point(pole,.93,z),[.071,1.92,.071],color);
          place(tube,point(pole,.47,z),[.084,.18,.084],snow);
        }
        const p=side+a*.48;
        solid(p,1.39,z,.96,.61,.044,color);
        solid(p,1.22,z-.031,.96,.058,.016,snow);
        solid(p,1.32,z-.031,.96,.025,.016,snow);
        for(const k of [-1,0,1])solid(p+k*.14,1.545,z-.036,.08,.201,.02,snow,-.285);
        bar(point(side,0,z-.1),point(side+.42*a,0,z-1.6),.2,.027,color);
      }
    });
    for(let z=26;z<goal-8;z+=14){
      const s=Math.sin(z*.06)>.1?-1:1;
      place(tube,point(9*s,1.25,z),[.082,2.95,.082],black);
      if(z%28===12) {
        const color=s>0?0xf20d3e:0x1145ee;
        solid(8.85*s,2.14,z,.91,1.74,.047,color,-.08*s);
        for(const y of [2,2.25,2.5])solid(8.85*s,y,z-.05,.82,.1,.02,snow,.326*s);
      }
    }
  }
  if(luge){
    for(let z=-12;z<goal+36;z+=2.5) for(const a of [-1,1]){
      const p=(x,y,d)=>point(x*a,y,d);
      const light=Math.floor(z/17)%2===0?0x8beaff:0x9662ff;
      for(const [x,y,w,h,color] of [[3.7,3.37,.5,.57,black],[3.52,3.03,.22,.116,light],[3.36,2.73,.19,.154,light],[2.25,1,.1,.081,0xa5bffe]]) {
        const elev=x===2.25?track.banking(x)+.025:y;
        bar(p(x,elev,z),p(x,elev,z+2.5),w,h,color,color===black?paint:glow);
      }
      if((z+12)%25===0) {
        place(tube,p(4.08,4.64,z),[.131,4.91,.131],black);
        bar(p(4.08,6.98,z),p(2.12,6.26,z),.19,.19,black);
        bar(p(3.6,6.68,z),p(2.12,6.16,z),.27,.24,0xd3faff,glow);
        for(const h of [6.26,6.8,7.32])bar(p(4.3,h,z),p(4.3,h,z+25),.053,.058,0x548cb2);
      }
    }
    track.gates.forEach(({x,z,r,limit},i)=>{
      const color=limit?0xff852c:cyan;
      const cap=track.banking(Math.abs(x)+r)+2.4;
      for(const a of [-1,1]) {
        const pos=x+a*r;
        const y=track.banking(pos);
        solid(pos,(cap+y)/2,z,.146,cap-y,.21,black);
        solid(pos,(cap+y)/2,z-.12,.099,cap-y,.066,color,0,true);
        for(let k=1;k<6;k++){
          const d=z-k*2.23;
          bar(point(pos,y+.03,d),point(pos,y+.03,d+1.15),.093,.042,color,glow);
        }
      }
      solid(x,cap,z,2*r+.21,.24,.22,color,0,true);
      sign(point(x,cap+.353,z-.17),limit?Math.round(3.6*limit)+" km/h":String(i+1).padStart(2,"0"),
        limit?2.32:1.32,.62,limit?"#ff8a35":"#5af8df","#102437");
      if(limit) for(let d=0;d<4;d++){
        const q=z-31+d*1.92;
        bar(point(-2.1,track.banking(2.1)+.03,q),point(-2.1,track.banking(2.1)+.03,q+1),.14,.052,signal,glow);
        bar(point(2.1,track.banking(2.1)+.03,q),point(2.1,track.banking(2.1)+.03,q+1),.14,.052,signal,glow);
      }
    });
  }
  if(jump) {
    for(let z=-10;z<track.lip;z+=1) {
      const next=z+1;
      const signalZone=z>94;
      for(const a of [-1,1]){
        for(const [x,y,w,h,c] of [[2.66,.42,.23,.97,0x172857],[2.5,.93,.14,.13,signalZone?lime:0x6dccff],
          [.198,.013,.142,.031,0x769cc5],[2.47,.13,.12,.15,0xc0d7f3]]) {
          bar(point(x*a,y,z),point(x*a,y,next),w,h,c,c===lime?glow:paint);
        }
        if(z%4===0)solid(2.36*a,.65,z,.21,.53,.18,signalZone?lime:snow,0,true);
      }
    }
    for(const z of [96,100,104]) {
      for(const q of [-1,1]){
        const x=q*1.41;
        bar(point(x-.45*q,.031,z),point(x+.45*q,.031,z-.42),.142,.059,lime,glow);
      }
    }
    for(let d=30;d<=120;d+=5) {
      const z=track.lip+d;
      const color=d===100?0xff3d1e:d===90?0x334bed:0x104879;
      const width=d%10===0?6.9:1.76;
      for(const a of [-1,1]){
        bar(point((7-width)*a,.018,z),point(7*a,.018,z),.13,.025,color,glow);
        if(d%10===0)sign(point(a*6.55,.52,z),String(d),1.86,.84,d===100?"#ec3d27":"#17245b");
      }
    }
    const spectator=new T.SphereGeometry(.5,10,6);
    for(const a of [-1,1]){
      for(let z=track.lip+4;z<goal+36;z+=4) {
        bar(point(a*7.26,.58,z),point(a*7.26,.58,z+4),.18,1.18,z%8===1?0x1554c4:0xececfb);
        if(z%16===13){
          place(tube,point(a*9,5.5,z),[.17,15,.17],0x53617a);
          solid(a*9,12.9,z,3.26,1.58,.37,black);
          for(const row of [12.56,13.25])for(const col of [-1,0,1])solid(a*9+col,row,z-.21,.81,.51,.1,snow,0,true);
        }
        if(z>155){
          for(let row=0;row<6;row++) {
            const x=a*(8.5+row*1.28),h=row*.77;
            bar(point(x,h,z),point(x,h,z+4),1.37,1.4,0x475580);
            for(let k=0;k<4;k++){
              const d=z+k;
              const coat=[0x123c83,0xffc554,0xe23f2a,0x31ad97,0x174880,0xffefee][Math.floor(rnd()*6)];
              const t=h+range(.96,1.18);
              place(spectator,point(x,t,d),[.48,.88,.48],coat);
              place(spectator,point(x,t+.53,d),[.31,.32,.31],rnd()<.5?black:snow);
            }
          }
        }
      }
    }
  }
  if(!luge&&!jump) {
    for(const a of [-1,1]){
      for(let z=-6;z<goal+6;z+=4){
        const x=(sled?6.94:7.65)*a;
        if(sled){
          solid(x,.52,z,.107,1.37,.107,black);
          solid(x,1.06,z,.145,.269,.141,signal);
        } else {
          const y=sideHeight(x,z);
          solid(x,.68+y,z,.071,1.58,.077,0x842044);
          for(let h=0;h<5;h++){
            const alt=.286+h*.218;
            bar(point(x,alt+y,z),point(x,alt+sideHeight(x,z+4),z+4),.034,.054,0xf5371f);
          }
        }
      }
    }
  }
  if(sled){
    const lodge=point(0,0,goal+17);
    const build=(x,y,z,scale,color,a=0,lit=false)=>place(box,lodge.clone().add(vec(x,y,z)),scale,color,[0,0,a],lit?glow:paint);
    build(0,2,0,[11,5.1,6.2],wood);
    for(let j=0;j<32;j++) {
      const w=11.06-Math.max(0,j-19)*.824;
      build(0,j*.232+.12,3.1,[w,.202,.18],j%2?0x905131:0x663022);
    }
    for(const a of [-1,1]){
      build(3*a,6,0,[7.26,.36,7.7],black,-a*.49);
      build(3*a,6.27,0,[7.52,.33,7.91],snow,-a*.49);
      build(3.48*a,2.42,3.24,[2.31,1.99,.24],black);
      for(const u of [-1,1])for(const b of [-1,1])build(3.48*a+u*.51,2.42+b*.44,3.39,[.91,.81,.08],0xffcb72,0,true);
    }
    build(0,1.64,3.28,[2.08,3.28,.32],black);
    build(0,1.58,3.49,[1.76,3.01,.24],0xbf3715);
    build(3.77,6.49,1.1,[.73,3.75,.85],wood);
    build(3.77,8.36,1.1,[1.03,.21,1],snow);
    sign(lodge.clone().add(vec(0,4.58,3.44)),"LODGE",4.1,1.3,"#ffe2ae","#562617");
  }
  if(!jump) {
    const width=luge?3.8:7.2, cap=luge?5.3:5.54;
    for(const a of [-1,1])solid(a*width,cap/2,goal,.65,cap,.55,black);
    solid(0,cap,goal,width*2+.68,.93,.55,black);
    for(let i=0;i<24;i++)for(let j=0;j<2;j++)if((i+j)%2===0)
      solid(width*((i+.5)/12-1),cap-.218+.44*j,goal-.284,width/12,.44,.042,snow,0,true);
    sign(point(0,cap,goal-.35),"FINISH",3.6,1.23);
  }
  const scenery=[];
  const pixels={value:new T.Vector2()};
  for(const material of [trackMat,paint,glow,spruces,...signMaterial.values()]){
    const prepare=material.onBeforeCompile;
    material.customProgramCacheKey=()=>"mountain-"+material.id;
    material.onBeforeCompile=function(shader,renderer){
      prepare.call(this,shader,renderer);
      Object.assign(shader.uniforms,uniforms,{pixels});
      shader.fragmentShader=panoramaShader+"\nuniform vec2 pixels;\n"+shader.fragmentShader.replace("#include <fog_fragment>",`
        #include <fog_fragment>
        float blend=smoothstep(${sled?"46.,99.":"86.,158."},vFogDepth);
        if(blend>0.) {
          vec3 sky=landscape(gl_FragCoord.xy/pixels);
          gl_FragColor=mix(gl_FragColor,linearToOutputTexel(vec4(sky,1.)),blend);
        }`);
    };
  }
  for(const {geo,material,items,min,max} of batches.values()){
    const group=new T.InstancedMesh(geo,material,items.length);
    group.frustumCulled=false;
    group.castShadow=material!==glow;
    group.receiveShadow=material===paint;
    items.forEach(([tr,c],i)=>{group.setMatrixAt(i,tr);group.setColorAt(i,c);});
    scene.add(group);
    scenery.push({group,min,max});
  }
  batches.clear();

  const player=new T.Group(),athlete=makeSkater(sport);
  player.add(athlete.body);scene.add(player);
  if(sled||luge){
    const lacquer=new Map();
    function part(x,y,z,w,h,d,c,rotation=0,geo=box) {
      if(!lacquer.has(c))lacquer.set(c,new T.MeshPhongMaterial({color:tint(c),shininess:72}));
      const m=mesh(geo,lacquer.get(c),player);
      m.scale.set(w,h,d);m.position.set(x,y,z);m.rotation.x=rotation;m.castShadow=true;
    }
    if(sled){
      for(let k=0;k<7;k++)part((k-3)*.081,.278,-.094,.071,.047,1.29,k%2?0xbb6732:0x874424);
      for(const z of [-.54,.34])part(0,.204,z,.671,.095,.113,wood);
      for(const a of [-1,1]){
        part(a*.286,.066,-.043,.093,.089,1.52,signal);
        part(a*.286,.018,-.04,.091,.024,1.55,black);
        part(a*.286,.189,-.919,.094,.093,.392,signal,.75);
        part(a*.286,.313,-1.033,.098,.084,.187,signal,1.39);
        part(a*.287,.369,-.697,.054,.057,.77,wood);
        part(a*.298,.461,-.45,.052,.229,.06,signal,-.3);
      }
      part(0,.526,-.396,.706,.075,.076,black);
      part(0,.362,-1.048,.63,.072,.076,signal);
    }else{
      part(0,.192,0,.594,.246,1.8,0x183878,0,ball);
      for(const a of [-1,1]){
        part(a*.221,.045,0,.062,.082,1.73,black);
        part(a*.221,.192,-.899,.065,.078,.409,cyan,.86);
        part(a*.268,.215,0,.132,.141,1.39,0x15365e,0,ball);
        part(a*.275,.217,0,.145,.061,1.28,cyan,0,ball);
      }
      part(0,.178,.793,.397,.11,.252,0x0c1f3c,0,ball);
      part(0,.18,.903,.278,.04,.039,0xf12e19);
    }
  }
  const spray=new Float32Array(216*3);
  const flakes=new T.BufferGeometry();
  flakes.setAttribute("position",new T.BufferAttribute(spray,3));
  const iceMist=new T.Points(flakes,new T.PointsMaterial({size:luge?.046:.064,color:luge?0x78eeff:0xffffff,
    opacity:.79,transparent:true,depthWrite:false}));
  iceMist.frustumCulled=false;scene.add(iceMist);
  function dust(s){
    iceMist.visible=!reduced&&s.mode==="running"&&s.y<.1;
    if(!iceMist.visible)return;
    const k=Math.abs(s.lean)+(s.brake||0)+(s.slide||0);
    const density=jump?.3:luge?.15+.6*k:.53+.63*k;
    for(let i=0;i<spray.length;i+=3) {
      const cycle=(i*.835444+s.elapsed*2.1)%1;
      const side=(i%2?-1:1);
      const z=s.z-.5-cycle*(2+(i%7)*.12);
      const x=s.x-s.vx*cycle*.11+side*(.24+cycle*(i%11)*.091*density);
      spray[i]=center(z)+x;
      spray[i+1]=level(z)+.03+(luge?track.banking(x):0)+Math.sin(cycle*Math.PI)*((i%13)*.047)*density;
      spray[i+2]=-z;
    }
    flakes.attributes.position.needsUpdate=true;
  }
  const snowField=new Float32Array(430*3);
  for(let i=0;i<snowField.length;i++)snowField[i]=rnd();
  const cloud=new T.BufferGeometry();
  const drifting=new Float32Array(snowField.length);
  cloud.setAttribute("position",new T.BufferAttribute(drifting,3));
  const snowFall=new T.Points(cloud,new T.PointsMaterial({size:.043,color:0xf5faff,opacity:.72,transparent:true,depthWrite:false}));
  snowFall.frustumCulled=false;snowFall.visible=sled&&!reduced;scene.add(snowFall);
  function blizzard(s,t){
    if(!snowFall.visible)return;
    const wind=2.5+.87*Math.cos(t*.71);
    for(let i=0;i<drifting.length;i+=3){
      const z=s.z+((snowField[i+2]*85-s.z%32+32)%32)-4;
      drifting[i]=center(z)+((snowField[i]*19+t*wind)%19)-9.5;
      drifting[i+1]=level(z)+((snowField[i+1]*10-t%10+10)%10)-.5;
      drifting[i+2]=-z;
    }
    cloud.attributes.position.needsUpdate=true;
  }
  let portrait=false;
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt(1800000/(w*h))));
    renderer.setSize(w,h,false);
    renderer.getDrawingBufferSize(pixels.value);
    camera.aspect=w/h;
    portrait=camera.aspect<.96;
    uniforms.aspect.value=clamp(camera.aspect*.49,.29,1.09);
    camera.updateProjectionMatrix();
  }
  function render(s,time,endTime){
    const idle=s.mode==="menu",done=s.mode==="cleared",failed=s.mode==="failed";
    const z=s.z, bank=luge?track.banking(s.x):0, heading=yaw(z), slope=grade(z);
    const air=jump?clamp(s.y/3,0,1):0;
    const pos=point(s.x,s.y+bank,z);
    const tilt=luge?Math.atan(s.x*.24+.108*s.x*Math.abs(s.x)):0;
    const finish=clamp(2.25*endTime,0,1);
    player.position.copy(pos);
    player.rotation.set(slope+air*.15,heading-(sled?.35:.112)*s.lean,tilt,"YXZ");
    if(failed&&!reduced){
      player.rotateZ(finish*(s.x>0?-1:1)*.77);
      player.position.y+=.14*finish;
    }
    athlete.pose(s,time);
    rider.value.set(s.x,z,s.y);
    const follow=portrait?5.8:luge?4.1:4.82;
    let eye=point(s.x*.88,(portrait?2.86:luge?1.47:2.06)+s.y*.82+bank*.47,z-follow);
    let look=point(s.x*.68,.7+s.y*.82+bank*.37,z+(luge?2.2:2.94));
    camera.fov=(portrait?71:luge?62:54)+(reduced?0:Math.min(4,(s.speed-12)*.43));
    if(jump&&s.phase==="flight") {
      // The camera swings out far enough to show ski pitch and the landing slope.
      const reveal=Math.sin(Math.PI*s.air/s.duration);
      eye.x+=reveal*(portrait?1.35:4.8)*(s.round===2?-1:1);
      eye.y+=.88*reveal;
      look.y+=1.1*reveal;
      eye.z+=.7*reveal;
    }
    if(idle){
      const orbit=reduced?0:Math.sin(time*.25)*.208;
      const angle=luge?1.19:sled?2.41:jump?1.95:1.37;
      const d=(portrait?3.7:3.19)*(luge?.76:1);
      eye=pos.clone().add(vec(-angle+orbit,luge?1.56:sled?1.42:1.7,d));
      look=pos.clone().add(vec(portrait?0:luge?-.71:-.97,luge?.405:sled?.69:.85,-.41));
      camera.fov=portrait?58:43;
    }else if(done&&!reduced){
      eye.x-=.84*finish;
      look.x-=portrait?0:1.05*finish;
    }
    camera.position.copy(eye);
    camera.lookAt(look);
    if(!reduced&&!idle)camera.rotateZ(-s.lean*(luge?.053:.027)+tilt*.091);
    camera.updateProjectionMatrix();
    uniforms.offset.value=(slalom?-.11:0)-heading*.37;
    uniforms.height.value=(luge?.48:.477)+(idle?-.047:0)+(jump?.023:0);
    lamp.target.position.copy(pos).add(vec(0,-1.5,-6));
    lamp.position.copy(lamp.target.position).add(vec(-26,slalom?18:34,luge?2:4));
    for(const {group,min,max} of scenery)group.visible=max>z-18&&min<z+(sled?110:luge?135:183);
    dust(s);blizzard(s,time);
    renderer.render(scene,camera);
  }
  return {resize,render,loaded:Promise.all(waiting)};
}

function flatSlope(canvas,track){
  let ctx=canvas.getContext("2d");
  if(!ctx){
    const layer=document.createElement("canvas");
    layer.style.pointerEvents="none";canvas.after(layer);
    ctx=layer.getContext("2d");
  }
  const panorama=new Image();panorama.src=snowMaps.sky;
  let w,h;
  function resize(){
    const ratio=Math.min(devicePixelRatio,2);
    w=canvas.clientWidth;h=canvas.clientHeight;
    ctx.canvas.width=w*ratio;ctx.canvas.height=h*ratio;
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  function render(s,time){
    const edge=track.edge;
    const span=track.sport==="jump"?7:edge+.6;
    const unit=Math.min(h*.113,w*.55/span);
    const scale=z=>1/(1+Math.max(-3,z-s.z)*.122);
    const x=(u,z)=>w*.5+unit*(u-s.x*.42)*scale(z);
    const y=z=>h*(.31+.475*scale(z));
    ctx.fillStyle="#b7cce4";ctx.fillRect(0,0,w,h);
    if(panorama.naturalWidth)ctx.drawImage(panorama,0,0,w,.41*h);
    ctx.fillStyle=track.sport==="luge"?"#5692ce":"#eef6ff";
    ctx.beginPath();
    for(const side of [-1,1]){
      const ds=side===-1?[-4,76]:[76,-4];
      for(const d of ds)ctx.lineTo(x(side*span,s.z+d),y(s.z+d));
    }
    ctx.fill();
    for(let j=Math.ceil((s.z+60)/4)*4;j>s.z-5;j-=4)for(const a of [-1,1]){
      const k=unit*scale(j);
      ctx.fillStyle="#ec4938";ctx.fillRect(x(a*span,j),y(j),.1*k,-1.28*k);
    }
    for(const g of track.trees||track.gates||[]){
      if(g.z<s.z-2||g.z>s.z+62)continue;
      const k=unit*scale(g.z);
      const place=y(g.z);
      if(g.trunks){
        for(const u of g.trunks){
          const p=x(u,g.z);
          ctx.fillStyle="#183443";ctx.beginPath();
          ctx.moveTo(p-.65*k,place);ctx.lineTo(p,place-3*k);ctx.lineTo(p+.65*k,place);ctx.fill();
        }
      }else for(const a of [-1,1]){
        const p=x(g.x+g.r*a,g.z);
        ctx.fillStyle="#071726";ctx.fillRect(p,place,k*.083,-2*k);
        ctx.fillStyle=g.limit?"#f06a0b":"#194da7";ctx.fillRect(p,place-1.99*k,.71*k*a,.7*k);
      }
    }
    const p=x(s.x,s.z),base=y(s.z)-Math.min(s.y,.9)*unit;
    ctx.save();ctx.translate(p,base);ctx.scale(unit,unit);ctx.rotate(-s.lean*.31);
    ctx.fillStyle="#102643";
    ctx.fillRect(-.32,-.47,.64,.47);
    ctx.fillStyle="#f75826";ctx.fillRect(-.31,-1.18,.62,.81);
    ctx.beginPath();ctx.arc(0,-1.35,.217,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  return {resize,render,loaded:panorama.decode()};
}
