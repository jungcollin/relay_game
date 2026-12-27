"use strict";

function makeGlacier(canvas, reducedMotion) {
  const T = THREE, { goal, rifts, gates, gateRadius, clamp } = RiftRun;
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(54, 1, 0.08, 140);
  const reflected = camera.clone();
  const mirror = new T.WebGLRenderTarget(512, 320, { minFilter: T.LinearFilter });
  const skater = makeSkater();
  const racer = new T.Group();
  racer.add(skater.body);
  scene.add(racer);
  const v = (x,y,z) => new T.Vector3(x,y,z);
  const linear = n => new T.Color(n).convertSRGBToLinear();
  let seed = 268;
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 4294967296);
  const span = (min,max) => min + random()*(max-min);
  const center = d => 6.8*Math.sin(d/30) + 1.9*Math.sin(d/14) - 6*Math.sin(d/46);
  const heading = d => -Math.atan((center(d+1)-center(d-1))/2);
  const point = (x,y,d) => v(x+center(d),y,-d);
  const haze = 0xc6e3f3;
  scene.fog = new T.Fog(haze, 30, 126);
  const sun = new T.DirectionalLight(0xffdfb3, 2.05);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera,{ left:-14,right:14,top:15,bottom:-15,near:0.5,far:70 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1024,1024);
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.012;
  const skyLight = new T.HemisphereLight(0xdbedff,0x97b1da,0.67);
  const rim = new T.DirectionalLight(0xb5e9ff, 0.36);
  rim.position.set(0.4,0.23,-1);
  scene.add(sun, sun.target, skyLight, rim);
  const loader = new T.TextureLoader();
  const loading = [];
  function map(name) {
    let texture;
    loading.push(new Promise((resolve,reject) => {
      texture = loader.load(iceMaps[name], resolve, undefined, reject);
    }));
    texture.encoding = T.sRGBEncoding;
    texture.wrapS = texture.wrapT = T.MirroredRepeatWrapping;
    texture.anisotropy = Math.min(4,renderer.capabilities.getMaxAnisotropy());
    return texture;
  }
  const sky = map("alpine"), ice = map("ice"), cliff = map("cliffs");
  const spruce = map("spruce"), rock = map("rock");
  function mesh(geometry, material, parent = scene) {
    const m = new T.Mesh(geometry, material);
    parent.add(m);
    return m;
  }
  const skyUniforms = {
    panorama: { value: sky }, offset: { value: 0 }, scale: { value: 1 },
    pitch: { value: 0.7 }, flip: { value: 1 },
  };
  const horizon = `
    uniform sampler2D panorama;
    uniform float offset, scale, pitch, flip;
    vec3 horizon(vec2 screenUV) {
      float y = .5 + (screenUV.y-.5)*flip;
      float u = .5 + offset + (screenUV.x-.5)*scale;
      float h = .19 + (y-pitch)*2.1;
      vec3 col = texture2D(panorama,vec2(u,clamp(h,.148,.998))).rgb;
      return mix(vec3(.59,.76,.91),col,smoothstep(.16,.37,h));
    }
  `;
  const skyPlane = mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    depthTest:false, depthWrite:false, uniforms:skyUniforms,
    vertexShader:`
      varying vec2 screenUV;
      void main(){ screenUV = uv; gl_Position = vec4(position.xy,1.,1.); }
    `,
    fragmentShader:`
      ${horizon}
      varying vec2 screenUV;
      void main(){
        gl_FragColor = vec4(horizon(screenUV),1.);
        #include <encodings_fragment>
      }
    `,
  }));
  skyPlane.frustumCulled = false;
  skyPlane.renderOrder = -100;

  const iceUniforms = {
    reflection: { value:mirror.texture }, sheet: { value:ice },
    pixels: { value:new T.Vector2() }, rider: { value:new T.Vector3() },
  };
  const groundMat = new T.MeshPhongMaterial({ color:0xffffff, shininess:50 });
  groundMat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,iceUniforms);
    shader.vertexShader = "varying vec3 route;\n" + shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\nroute = vec3(uv.x, uv.y, position.x);"
    );
    shader.fragmentShader = `
      varying vec3 route;
      uniform sampler2D reflection, sheet;
      uniform vec2 pixels;
      uniform vec3 rider;
    ` + shader.fragmentShader.replace("#include <output_fragment>",`
      vec2 world = route.zy;
      vec3 pat = texture2D(sheet,world/11.).rgb;
      vec3 frost = texture2D(sheet,world.yx/5. + pat.r*.018).rgb;
      float dist = route.y-rider.y;
      vec2 st = gl_FragCoord.xy/pixels;
      vec2 ripple = (pat.rg-vec2(.15,.25))*.022 + (frost.rg-.17)*.013;
      vec3 reflected = texture2D(reflection,vec2(st.x,1.-st.y)+ripple).rgb;
      float rim = smoothstep(4.3,7.6,abs(route.x)+pat.r*2.);
      float frostiness = clamp(dot(frost,vec3(.53,.24,.16))-.09,0.,.65);
      float fresnel = clamp(.25 + .33*smoothstep(0.,21.,dist) - frostiness*.52,.12,.66);
      float shade = smoothstep(.07,.48,sin(world.y*.155+world.x*.17)+.55);
      vec3 base = mix(vec3(.026,.106,.177),vec3(.086,.21,.28),shade);
      base += pat*.57 + frostiness*.22;
      vec3 color = mix(base,reflected,fresnel);
      color += pow(max(0.,pat.b-.31),1.9)*.62;
      color = mix(color,vec3(.43,.52,.68)+frost*.11,rim);
      float contact = length((world-vec2(rider.x,rider.y))*vec2(1.16,.86));
      float ao = 1.-.43*(1.-smoothstep(0.,.82,contact))*(1.-min(1.,rider.z));
      outgoingLight = color * ao * (.28 + .53 * reflectedLight.directDiffuse + .25 * reflectedLight.indirectDiffuse);
      #include <output_fragment>
    `);
  };
  const below = new T.Group();
  scene.add(below);
  // Batch each material in 56 m sections so distant geometry can be culled.
  const sections = new Map();
  function grid(rows, cols, sample, material, parent = scene, reverse = false) {
    let section;
    for(let i=0;i<=rows;i++) for(let j=0;j<=cols;j++) {
      const [p,u,w,color] = sample(i/rows,j/cols,i,j);
      if (!section) {
        const key = material.id + "/" + Math.floor(-p.z/56);
        if (!sections.has(key)) sections.set(key,{vertices:[],uv:[],indices:[],colors:[],material,parent});
        section=sections.get(key);
      }
      const {vertices,uv,indices,colors} = section;
      vertices.push(p.x,p.y,p.z); uv.push(u,w);
      if(color) colors.push(color.r,color.g,color.b);
      if(i && j) {
        const a = vertices.length/3-1, b=a-cols-1;
        if(reverse) indices.push(b-1,a-1,b,b,a-1,a);
        else indices.push(b-1,b,a-1,b,a,a-1);
      }
    }
  }

  const cutMat = new T.MeshBasicMaterial({map:cliff,side:T.DoubleSide,vertexColors:true});
  const deepMat = new T.MeshBasicMaterial({color:0x032442});
  function sheet(from,to,x0,x1,y,mat) {
    grid(Math.ceil(to-from),1,(a,b)=>{
      const d = from + (to-from)*a, x=x0+(x1-x0)*b;
      return [point(x,y,d),x,d];
    },mat,below);
  }
  function fissure(x1,z1,x2,z2) {
    grid(4,Math.ceil(Math.hypot(x2-x1,z2-z1)*4),(a,b)=>{
      const d = z1+(z2-z1)*b;
      const p=point(x1+(x2-x1)*b,-a*4.5,d);
      if(a>0) {
        const roughness = Math.min(1, Math.min(b,1-b)*24);
        p.x+=span(-.18,.18)*roughness;
        p.z+=span(-.18,.18)*roughness;
      }
      return [p,b*2,a,linear(0xbdfbff).multiplyScalar(Math.exp(-a*6))];
    },cutMat,below);
  }
  let prev = -35;
  for(const r of rifts) {
    const {start,end,left,right} = r;
    sheet(prev,start,-7,7,0,groundMat);
    sheet(start,end,-7,left,0,groundMat);
    sheet(start,end,right,7,0,groundMat);
    sheet(start-3,end+3,-9,9,-3.95,deepMat);
    fissure(left,start,right,start); fissure(left,end,right,end);
    fissure(left,start,left,end); fissure(right,start,right,end);
    prev=end;
  }
  sheet(prev,goal+95,-7,7,0,groundMat);

  const snowMat = new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const glacierMat = new T.MeshLambertMaterial({map:cliff,vertexColors:true,side:T.DoubleSide});
  const granite = new T.MeshLambertMaterial({map:rock,side:T.DoubleSide});
  snowMat.onBeforeCompile = shader => {
    shader.uniforms.ice = { value:ice };
    shader.vertexShader = "varying vec3 pos;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>", "#include <begin_vertex>\npos=position;"
    );
    shader.fragmentShader = "varying vec3 pos; uniform sampler2D ice;\n"+shader.fragmentShader.replace(
      "#include <color_fragment>", `
        #include <color_fragment>
        vec3 detail=texture2D(ice,pos.xz/9.).rgb;
        float bankShadow=sin(pos.z*0.73+pos.x*.89)+.75*sin(pos.z*.27+pos.x*.4);
        diffuseColor.rgb*=.75+detail*.69+smoothstep(0.,.9,bankShadow)*.22;
      `
    );
  };
  function canyon(d) {
    return Math.max(0,1-((d-258)/113)**2);
  }
  for(const side of [-1,1]) {
    for(let start=-40;start<goal+80;start+=48) {
      grid(64,21,(a,b,i,j)=>{
        const d=start+48*a, x=6.05+b*18;
        const snow = 0.4*Math.sin(.37*d+side+13*b) + .3*Math.cos(.61*d-17*b);
        const color=linear(0xbbd2ef).multiplyScalar(0.68+snow*0.12+span(-.018,.018));
        const rise= b*(4.6+3.8*Math.cos(.13*d+side)+canyon(d)*6);
        const p=point(side*x, -.125+(1-Math.exp(-8*b))*(.67+snow+rise),d);
        return [p,b,a,color];
      },snowMat,scene,side<0);
    }
  }

  // Striated ice faces, set back differently on every bend.
  function serac(x,d,w,h,depth,rocky) {
    const drift=span(-.12,.12)*h, skew=span(-.14,.14);
    const shape=Array.from({length:17},()=>span(.76,1.08)), lip=[];
    shape[16]=shape[0];
    grid(8,16,(a,b,i,j)=>{
      const t=b*2*Math.PI;
      const crown=1-0.62*Math.pow(a,7);
      const radius=shape[j]*crown*(j%16 ? span(.96,1.04):1);
      const px=x+w*Math.sin(t)*radius+drift*a;
      const z=d+depth*Math.cos(t)*radius;
      const height= (h+1.62)*a*(1+Math.sin(t)*skew+Math.cos(t*3)*.039+(j%16 ? span(-.031,.031):0))-2.24;
      const c=linear(0x75c3eb).lerp(linear(0xebfbff),a).multiplyScalar(.61+.58*a);
      const p=point(px,height,z);
      if(a===1) lip.push(p);
      return [p,b*(w+depth)*.33,a*h/8,c];
    },rocky ? granite : glacierMat);
    grid(3,16,(a,b,i,j)=>{
      const p=lip[j].clone().lerp(point(x+drift,h-.4,d),a);
      p.y+=Math.sin(Math.PI*a)*.18;
      return [p,b,a,linear(0xbed7ec)];
    },snowMat);
  }
  for(let d=-24;d<goal+100;d+=6) {
    for(const side of [-1,1]) {
      const walls=canyon(d);
      const distance=span(16,24)-walls*3;
      const rocky = walls<.44 && random() < .79;
      serac(side*distance,d,span(3.2,6.3),span(4.6,12)+walls*8,span(4,8),rocky);
      if(random()<.52) serac(side*span(10,13),d+2,span(1,3.2),span(1.8,5.6),span(1.5,4.5),rocky);
    }
  }
  // Natural bridges mark the entrance and exit of the glacier canyon.
  for(const z of [180,306]) {
    grid(28,16,(a,b)=>{
      const t = b*Math.PI*2, x=24*a-12;
      const r=(2+1.8*Math.abs(x/12))*span(.84,1.15);
      const y=10-x*x*.069+Math.sin(t)*r;
      const d=z+4.6*Math.cos(t)*span(.92,1.07)+x*.28;
      return [point(x,y,d),a*2,b*2,linear(0xc2e6fe)];
    },glacierMat);
  }


  const statics = new Map();
  function model(geometry, position, scale, color, rot = [0,0,0]) {
    if (!statics.has(geometry)) statics.set(geometry,[]);
    const m = new T.Matrix4().compose(position,new T.Quaternion().setFromEuler(new T.Euler(...rot)),v(...scale));
    statics.get(geometry).push([m,linear(color)]);
  }
  const box = new T.BoxGeometry(), pole = new T.CylinderGeometry(.5,.5,1,9);
  const shard = new T.DodecahedronGeometry(.5,0);
  const pine = new T.PlaneGeometry(1,1);
  const boulder = new T.IcosahedronGeometry(.5,1);
  const forest = new T.MeshBasicMaterial({map:spruce,side:T.DoubleSide,alphaTest:.46});
  const orange=0xff5016, yellow=0xffb52e, black=0x112237, white=0xf5fbff;
  for(let d=-10;d<goal+75;d+=.75) {
    const side = random()>.5 ? 1:-1;
    const size = span(.2,2);
    model(boulder,point(side*span(6.8,10),.02,d),[size*1.25,size*.87,size*1.8],
      random()>.26 ? white:0xbbdbee,[random(),random(),span(-.35,.35)]);
    if(canyon(d) < 0.04 && (d<78 || d>126)) {
      const h=span(3.1,9.6), angle=span(-.4,.4);
      const p=point(side*span(8.8,16),h*.48,d);
      const color=random()<.5 ? 0xbbd5f4 : 0xffffff;
      for(const a of [angle,angle+Math.PI/2]) {
        model(pine,p,[h*.55,h,1],color,[0,a,0]);
      }
    }
  }
  for (let d=0;d<goal;d+=14) {
    for(const s of [-1,1]) {
      const x=s*6.05;
      model(pole,point(x,.78,d),[.05,1.66,.05],black);
      model(pole,point(x,1.54,d),[.068,.27,.068],orange);
      model(pole,point(x,1.33,d),[.067,.14,.067],white);
      if (d%42===0) model(box,point(x+s*.28,1.4,d),[.56,.32,.03],orange,[.06,.16,.08*s]);
    }
  }
  const colorBasic = color => new T.MeshBasicMaterial({color:linear(color),side:T.DoubleSide});
  const banner = colorBasic(0xffad13);
  const breeze = { value:0 };
  banner.onBeforeCompile = shader => {
    shader.uniforms.breeze=breeze;
    shader.vertexShader="uniform float breeze;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      transformed.z += uv.x * .104 * sin(8.*breeze + position.z - 7.*uv.x);
      transformed.y += uv.x * .05 * cos(6.*breeze + position.z - 6.*uv.x);
    `);
  };
  for(const [d,x] of gates) {
    for(const s of [-1,1]) {
      const u=x+s*gateRadius;
      model(pole,point(u,.92,d),[.045,1.86,.045],black);
      model(pole,point(u,.508,d),[.063,.62,.063],yellow);
      model(pole,point(u,1.75,d),[.075,.15,.075],yellow);
      grid(1,5,(a,b)=>{
        const p=point(u+s*b*.56,1.08+a*.6+.05*Math.sin(b*3.7),d);
        p.z+=Math.sin(b*3.7)*.115;
        return [p,b,a];
      },banner);
    }
    for(let i=0;i<3;i++) for(const s of [-1,1]) {
      model(box,point(x+s*.204,.021,d-1-i*1.02),[.52,.017,.157],yellow,[0,-s*.59,0]);
    }
  }
  for(const r of rifts) {
    const n=Math.ceil((r.right-r.left)*2);
    for(let i=0;i<n;i++) {
      const x=r.left+(r.right-r.left)*(i+.5)/n;
      model(box,point(x,.01,r.start-.14),[(r.right-r.left)/n,.02,.23],i%2?black:orange);
      for(const d of [r.start,r.end]){
        const p=point(x,span(-.18,-.02),d);
        model(shard,p,[span(.22,.85),span(.11,.34),span(.23,.68)],i%2?0xd8faff:0x7ce6ff,
          [random(),random(),random()]);
      }
    }
    if(r.gap) {
      for(const x of [-4,-2,0,2,4]) for(const s of [-1,1]) {
        model(box,point(x+s*.31,.02,r.start-4.1),[.79,.015,.25],orange,[0,-s*.58,0]);
        model(box,point(x+s*.31,.02,r.start-5.05),[.79,.015,.25],white,[0,-s*.58,0]);
      }
    } else {
      for(const [x,s] of [[r.left,-1],[r.right,1]]) {
        if(Math.abs(x)>5.9) continue;
        for(let d=r.start;d<r.end;d+=1.4) {
          model(shard,point(x,.08,d),[.42,.28,.82],0xc0f1ff,[0,random(),-.3]);
        }
        model(pole,point(x,.67,r.start-.4),[.055,1.36,.055],black);
        model(box,point(x,1.22,r.start-.4),[.652,.66,.058],orange,[0,0,.7854]);
        for(const a of [-1,1]) {
          model(box,point(x,1.22+.099*a,r.start-.46),[.32,.103,.03],black,[0,0,-s*a*.75]);
        }
      }
    }
  }
  // Finish truss and two alpine rescue cabins.
  for(const s of [-1,1]){
    for(const delta of [-.33,.33]) model(pole,point(s*5.81+delta,3,goal),[.19,6.2,.19],black);
    model(box,point(s*5.92,2.5,goal),[.92,5.2,.52],orange);
    for (let j=0;j<6;j++) {
      model(box,point(s*5.92,1.3+j*.52,goal-.29),[.9,.17,.03],white,[0,0,s*.34]);
    }
    const cabin=point(s*10.9,0,goal+18+s*4);
    function build(x,y,z,size,color,roll=0) {
      model(box,cabin.clone().add(v(x,y,z)),size,color,[0,0,roll]);
    }
    build(0,2.1,0,[6,4.8,7],0x573c35);
    for(let i=0;i<34;i++) {
      const w=6-Math.max(0,i-24)*.56;
      build(0,.25+i*.18,3.51,[w,.16,.1],i%2?0x9d5932:0x844225);
    }
    for(const a of [-1,1]) {
      build(a*1.7,5.22,0,[4.12,.26,8],black,-a*.53);
      build(a*1.69,5.48,0,[4.21,.28,8.1],white,-a*.53);
      build(a*1.8,2.85,3.62,[1.6,1.65,.2],black);
      for(const u of [-1,1])for(const w of [-1,1]){
        build(a*1.8+u*.36,2.85+w*.37,3.756,[.66,.68,.06],0xffbe60);
      }
      build(a*2.97,2.38,3.62,[.22,4.76,.17],0x422320);
    }
    build(0,1.59,3.58,[1.46,3.16,.2],black);
    build(0,1.65,3.7,[1.21,2.92,.16],0x842e10);
    build(0,2.52,3.82,[.98,.87,.05],0xffc97a);
    build(1.79,5.8,1.05,[.52,2.7,.56],0x573c35);
    build(1.79,7.16,1.05,[.71,.17,.7],white);
    for(let j=0;j<8;j++) {
      model(pole,point(s*5.93,.61,goal+j*2.5-14),[.08,1.3,.08],black);
      for(const h of [.49,.95])model(box,point(s*5.93,h,goal+j*2.5-14),[.06,.25,2.52],j%2?orange:white,[0,heading(goal+j*2.5-14),0]);
    }
  }
  model(box,point(0,5.6,goal),[12.45,1.08,.58],black);
  for(let i=0;i<24;i++) for(let j=0;j<2;j++) {
    model(box,point(i*.5-5.75,5.36+.5*j,goal-.301),[.5,.5,.05],(i+j)%2?white:black);
    model(box,point(i*.5-5.75,.016,goal-.5*j),[.51,.025,.52],(i+j)%2?black:white);
  }
  const painted = new T.MeshLambertMaterial();
  const targetSize = {value:new T.Vector2()};
  for(const material of [snowMat,glacierMat,granite,forest,painted,banner]) {
    const prepare = material.onBeforeCompile;
    material.customProgramCacheKey = () => "alpine-" + material.id;
    material.onBeforeCompile = function(shader, renderer) {
      prepare.call(this,shader,renderer);
      Object.assign(shader.uniforms,skyUniforms,{targetSize});
      shader.fragmentShader = horizon + "\nuniform vec2 targetSize;\n" +
        shader.fragmentShader.replace("#include <fog_fragment>", `
          #include <fog_fragment>
          if (vFogDepth > 65.) {
            vec3 skyline = horizon(gl_FragCoord.xy/targetSize);
            gl_FragColor = mix(gl_FragColor,linearToOutputTexel(vec4(skyline,1.)),smoothstep(65.,117.,vFogDepth));
          }
        `);
    };
  }
  for (const {vertices,uv,indices,colors,material,parent} of sections.values()) {
    const g = new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    if(colors.length) g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);
    g.computeVertexNormals();
    const piece = mesh(g,material,parent);
    piece.receiveShadow=material===groundMat || material===snowMat || material===granite;
    piece.castShadow=material===banner || material===granite || material===glacierMat;
  }
  sections.clear();
  for (const [geometry,items] of statics) {
    const material = geometry===pine ? forest : geometry===boulder ? granite : painted;
    const batch = new T.InstancedMesh(geometry,material,items.length);
    batch.castShadow=true;
    items.forEach(([matrix,color],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,color)});
    batch.frustumCulled = false;
    scene.add(batch);
  }
  statics.clear();

  // Break loose pieces from the far lip just before take-off. No extra hit boxes.
  const debris = new T.InstancedMesh(shard,painted,60);
  const chip = new T.Object3D();
  debris.frustumCulled=false;
  for(let i=0;i<debris.count;i++)debris.setColorAt(i,linear(i%2?0xc3eeff:0x77cdeb));
  scene.add(debris);
  function crumble(s) {
    const r=rifts[s.next];
    const time=r ? 1.22+(s.z-r.start)/s.speed : -1;
    debris.visible=!reducedMotion && !!r?.gap && time>0 && time<1.65;
    if (!debris.visible) return;
    for(let i=0;i<debris.count;i++) {
      const a = (i*137%61)/61;
      const t = Math.max(0,time-.37*Math.sin(a*14)-.38);
      const x=11.8*a-5.9, d=r.end-t*(.55+(i%9)*.16);
      chip.position.set(center(d)+x,-.13+t*(2.15+(i%7)*.21)-4.89*t*t,-d);
      chip.scale.set(.37+(i%5)*.075,.26+(i%3)*.102,.5);
      chip.rotation.set(t*(i%11),i*.51,t*(i%7));
      chip.updateMatrix();
      debris.setMatrixAt(i,chip.matrix);
    }
    debris.instanceMatrix.needsUpdate=true;
  }

  // The cut lines follow the two blades separately and stop during jumps.
  const trails = new T.Group();
  scene.add(trails);
  const traceCount = 62;
  const scratches = skater.boots.map(() => {
    const points = new Float32Array(traceCount * 6);
    const g = new T.BufferGeometry();
    g.setAttribute("position",new T.BufferAttribute(points,3));
    const line = new T.LineSegments(g,new T.LineBasicMaterial({color:0xf8ffff,transparent:true,opacity:.83}));
    line.frustumCulled=false;
    trails.add(line);
    return { points, line, last:null };
  });
  let lastTrace=0;
  const powder=new T.BufferGeometry();
  const flakes=new Float32Array(138*3);
  powder.setAttribute("position",new T.BufferAttribute(flakes,3));
  const spray = new T.Points(powder,new T.PointsMaterial({
    color:0xffffff, size:0.038, transparent:true, opacity:0.82, depthWrite:false,
  }));
  spray.frustumCulled=false;
  trails.add(spray);
  function drawTraces(s){
    if(s.z<=lastTrace) {
      if(s.z<lastTrace) for(const tr of scratches){tr.last=null;tr.points.fill(0);tr.line.geometry.attributes.position.needsUpdate=true;}
      lastTrace=s.z;return;
    }
    if(s.z-lastTrace<.14) return;
    const skip = s.z-lastTrace>1.4;
    lastTrace=s.z;
    skater.body.updateWorldMatrix(true,true);
    scratches.forEach(({points,line,last},i)=>{
      points.copyWithin(6,0,points.length-6);
      const p = skater.boots[i].localToWorld(v(0,-.163,.065));
      if(p.y>.047 || s.air) scratches[i].last=null;
      else {
        p.y=.019;
        p.toArray(points,0);
        (last && !skip ? last:p).toArray(points,3);
        scratches[i].last=p;
      }
      line.geometry.attributes.position.needsUpdate=true;
    });
    for(let i=flakes.length-1;i>=0;i-=3){
      if(i<18){
        const p=scratches[i%2].last;
        flakes[i-2]=p?p.x+span(-.045,.045):0;
        flakes[i-1]=p && !s.air ? span(.04,.24+s.land*1.1+Math.abs(s.vx)*.02):-9;
        flakes[i]=p?p.z:-2;
      } else {
        flakes[i-2]=flakes[i-8]+((i%5)-2)*.011;
        flakes[i-1]=flakes[i-7]+(.011-i*.00012);
        flakes[i]=flakes[i-6]+.012;
      }
    }
    powder.attributes.position.needsUpdate=true;
  }

  let width=1,height=1,portrait=false;
  function resize() {
    width=canvas.clientWidth; height=canvas.clientHeight;
    if(!width||!height)return;
    const dpr = Math.min(window.devicePixelRatio||1,2,Math.sqrt(1800000/(width*height)));
    renderer.setPixelRatio(dpr); renderer.setSize(width,height,false);
    renderer.getDrawingBufferSize(iceUniforms.pixels.value);
    camera.aspect = width/height;
    portrait = camera.aspect < .92;
    mirror.setSize(Math.ceil(canvas.width*.46),Math.ceil(canvas.height*.46));
  }
  resize();
  function render(s,t,ending) {
    const idle=s.mode==="menu", fail=s.mode==="failed";
    breeze.value=reducedMotion?0:t;
    crumble(s);
    const d=s.z, pos=point(s.x,s.y,d);
    const turn=heading(d), tilt=s.vx/8.4;
    const shake=reducedMotion ? 0 : Math.sin(s.land/.3*Math.PI);
    const end=fail ? clamp(ending*2,0,1):0;
    racer.position.copy(pos);
    racer.position.y -= end*end*2.5;
    racer.rotation.set(-end*.66,turn,end*.24);
    skater.pose(s,t);
    const look=point(s.x*.74,1.03+s.y*.33,d+2.4);
    const boost=reducedMotion ? 0:s.boost;
    const back=portrait?5.4:4.5;
    const eye=point(s.x*.89, (portrait?3.18:2.18)+s.y*.32-shake*.094,d-back);
    eye.x-=0.14*tilt;
    camera.fov=(portrait?72:53)+boost*1.1;
    if(idle) {
      const orbit=reducedMotion?0:Math.sin(t*.24)*.21;
      eye.set(-1.55+orbit,1.21,portrait?2.74:2.62);
      look.set(portrait?-.04:-.93,portrait?.91:.84,portrait?0:-.6);
      camera.fov=portrait?61:45;
    }
    if(s.mode==="cleared" && !reducedMotion){
      const ease=1-(1-clamp(ending/.65,0,1))**3;
      eye.add(v(-1.15*ease,-.48*ease,-.9*ease));
      look.x+=(s.x*.26-(portrait?0:1.32))*ease;
    }
    camera.position.copy(eye);
    camera.lookAt(look);
    if(!reducedMotion) camera.rotateZ(-tilt*.023);
    camera.updateProjectionMatrix();
    const pitch = (eye.y-look.y)/Math.hypot(eye.x-look.x,eye.z-look.z);
    skyUniforms.pitch.value=.5+pitch/(2*Math.tan(camera.fov*Math.PI/360));
    skyUniforms.offset.value=-turn*.32;
    skyUniforms.scale.value=clamp(camera.aspect*.48,.345,1.02);
    skyUniforms.flip.value=-1;
    const shade = canyon(d);
    sun.intensity = 1.07-shade*.66;
    sun.target.position.copy(pos).add(v(0,0,-7));
    sun.position.copy(sun.target.position).add(v(-25,23,-14));
    iceUniforms.rider.value.set(pos.x,d,s.y);
    trails.visible=false;
    below.visible=false;
    reflected.copy(camera);
    reflected.position.y=-eye.y;
    reflected.lookAt(look.x,-look.y,look.z);
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    targetSize.value.set(mirror.width,mirror.height);
    renderer.setRenderTarget(mirror);
    renderer.render(scene,reflected);
    renderer.setRenderTarget(null);
    targetSize.value.copy(iceUniforms.pixels.value);
    below.visible=true;
    trails.visible=!idle && !reducedMotion;
    skyUniforms.flip.value=1;
    if(trails.visible) drawTraces(s);
    renderer.render(scene,camera);
  }

  return { render, resize, loaded:Promise.all(loading) };
}
