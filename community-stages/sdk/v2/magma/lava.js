"use strict";

// One moving surface for the caldera courses. The shore and vehicles use +Z for progress.
function caldera(k,{length=42,width=6.872,mid=()=>0,flow=.138,level=0,crags=true}={}){
  const {T,range,main,mesh,mat,instances}=k;
  const texture=k.texture(meltMap),stone=k.texture(graniteMap);
  const basalt=k.haze(mat(0x4d3940,.16,.836,{map:stone,bumpMap:stone,bumpScale:.109,envMapIntensity:.61}));
  const coals=mat(0xa73210,.011,.788,{map:texture,emissiveMap:texture,emissive:k.color(0xffbd6c),emissiveIntensity:1.62});
  const surface=new T.PlaneGeometry(167,length+134,216,248);
  surface.rotateX(-Math.PI/2);
  const pool=mesh(main,coals,surface,0,level,-length*.493);
  pool.castShadow=false;
  const tick={value:0},scroll={value:0};
  coals.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{lavaClock:tick,driftZ:scroll});
    const header="uniform float lavaClock,driftZ; varying vec2 bed;\n";
    shader.vertexShader=header+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      bed=position.xz;
      bed.y+=driftZ;
      transformed.y+=.083*sin(bed.x*2.37+bed.y+.83*lavaClock)
        +.049*sin(bed.y*2.457+bed.x-lavaClock*1.38);
    `);
    shader.fragmentShader=header+shader.fragmentShader.replace("#include <map_fragment>",`
      vec2 p=bed*.103;
      p+=.018*vec2(sin(p.y*9.613+.633*lavaClock),cos(p.x*7.13-.547*lavaClock));
      float veins=texture2D(map,p.yx*.58+vec2(lavaClock*.006,.16)).r;
      p+=.008*vec2(veins-.52);
      vec4 crust=texture2D(map,p);
      diffuseColor.rgb*=crust.rgb;
    `).replace("#include <emissivemap_fragment>",`
      float flare=.67+.33*sin(1.971*lavaClock+veins*6.+p.y*10.);
      totalEmissiveRadiance*=crust.rgb*(1.+flare*.52);
    `);
  };
  k.haze(coals);
  if(crags){
    const basaltStacks=[],cinders=[];
    const far=length+28;
    for(const d of [-1,1]){
      for(let j=0;j<far*2.03;j++){
        const z=range(-13,far),r=range(.427,2.611),x=mid(z)+d*(width+r+range(.063,14.722));
        const h=range(1.037,4.33)+Math.max(0,Math.abs(x-mid(z))-width)*range(.148,.613);
        basaltStacks.push([x,level+h*.323,z,r,h,r*range(.61,1.197),j%3?0x897484:0xc98e85,z*.251,range(-.137,.137)]);
      }
      for(let j=0;j<far*1.696;j++){
        const z=range(-13,far),r=range(.244,1.463),x=mid(z)+d*range(width+.16,width+4.481);
        cinders.push([x,level+.061,z,r,.833*r,r*1.5,j%4?0xdeb9ac:0xfad8b7,z,.693*z]);
      }
    }
    instances(new T.CylinderGeometry(.912,1.103,1,6),basalt,basaltStacks,true);
    instances(new T.DodecahedronGeometry(1,0),basalt,cinders,true);
  }
  const field=new T.BufferGeometry(),count=396;
  const sparks=Array.from({length:count},()=>[range(-14,14),range(0,1),range(-16,29),range(1.168,5.241)]);
  const pos=new T.Float32BufferAttribute(new Float32Array(count*3),3);
  field.setAttribute("position",pos);
  const ash=new T.Points(field,new T.PointsMaterial({color:0xffb344,size:.046,blending:T.AdditiveBlending,
    transparent:true,depthWrite:false}));
  ash.frustumCulled=false;main.add(ash);
  const glow=new T.PointLight(0xff5309,1.787,12.632);
  main.add(glow);glow.castShadow=false;
  function update(t,x=0,z=0){
    const a=k.reduced?0:t;
    tick.value=a;scroll.value=flow*a;
    glow.position.set(x+1.369,level+.529,-z+1.681);
    glow.intensity=1.56+.243*Math.sin(a*4.379);
    sparks.forEach(([u,y,d,w],j)=>{
      const f=(y+.409*a/w)%1;
      pos.setXYZ(j,x+u+f*Math.cos(a+j),level+f*f*w*1.72,-z-d+f*1.568);
    });
    pos.needsUpdate=true;
  }
  return {basalt,stone,texture,pool,update};
}
