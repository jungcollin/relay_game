"use strict";

// The centre of the route gets the closest samples. Heights come from the simulation.
function landscape(k,game,style="green") {
  const {T,main,color,mat,mesh,random,range,instances}=k;
  const {floor,mid,goal}=game;
  const desert=style==="sand",nocturnal=style==="moon",snow=style==="snow";
  const {clamp}=Stage;
  const lo=color(desert?0xcd6032:snow?0x9dcbe0:nocturnal?0x28425c:0x426d2b);
  const hi=color(desert?0xffca79:snow?0xfff6ed:nocturnal?0x40777b:0xadd143);
  const cliff=color(desert?0x994b2e:nocturnal?0x353653:0x707072);
  const layer=new T.Color(),velvet=new T.Color();
  const cols=90,standard=1.46;
  const geom=new T.BufferGeometry(),points=[],tones=[],faces=[];
  for(let j=0;j*standard<goal+262;j++){
    const z=j*standard-51;
    const mx=mid(z);
    for(let n=-cols/2;n<=cols/2;n++){
      const dx=Math.sign(n)*(.811*Math.abs(n)+.143*Math.max(0,Math.abs(n)-14)**2);
      const x=mx+dx,y=floor(x,z);
      const steep=Math.hypot(y-floor(x+1,z),y-floor(x,z+1));
      const q=.47+.212*Math.sin(x*.128-z*.092)+.13*Math.sin(x*.26+z*.19)+.152*random();
      layer.copy(lo).lerp(hi,clamp(q));
      const shade=.86+.095*Math.cos(.072*x+.078*z)+.064*Math.sin(.127*z-.04*x);
      layer.lerp(cliff,clamp((steep-.289)*1.74)).multiplyScalar(shade);
      if(game.dye)game.dye(layer,x,y,z,dx,steep);
      const count=points.length/3;
      points.push(x,y,-z);
      tones.push(layer.r,layer.g,layer.b);
      if(j>0&&n>-cols/2){
        const a=count-cols-2;
        faces.push(a,a+1,count-1,a+1,count,count-1);
      }
    }
  }
  geom.setAttribute("position",new T.Float32BufferAttribute(points,3));
  geom.setAttribute("color",new T.Float32BufferAttribute(tones,3));
  geom.setIndex(faces);geom.computeVertexNormals();
  const stone=k.texture(graniteMap);
  const turf=k.texture(desert?sandMap:pastureMap);
  const surface=new T.MeshLambertMaterial({vertexColors:true});
  surface.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{turf:{value:turf},stone:{value:stone}});
    shader.vertexShader="varying vec3 p;varying vec3 nrm;\n"+shader.vertexShader.replace(
      "#include <begin_vertex>","#include <begin_vertex>\np=position;nrm=normal;");
    shader.fragmentShader="uniform sampler2D turf;uniform sampler2D stone;varying vec3 p;varying vec3 nrm;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
      #include <color_fragment>
      vec3 n=abs(normalize(nrm));
      vec2 grassUV=p.xz*.098;
      vec3 grass=texture2D(turf,grassUV).rgb;
      float moss=texture2D(turf,p.zx*.038).g;
      vec3 rock=mix(texture2D(stone,p.zy*.072).rgb,texture2D(stone,p.xy*.072).rgb,smoothstep(.22,.76,n.z));
      float edge=1.-smoothstep(.652,.854,n.y+.17*(moss-.32));
      ${desert?`
        vec3 dune=mix(grass,vec3(dot(grass,vec3(.31,.54,.15))),.232);
        vec3 field=dune*(.54+diffuseColor.rgb*.424+moss*.112);
        diffuseColor.rgb=mix(field,rock*vec3(.92,.58,.37),edge);
      `:`
        vec3 field=grass*(.39+diffuseColor.rgb*1.18+moss*.271);
        diffuseColor.rgb=mix(field,rock*vec3(.76,.82,.84),edge);
      `}
    `);
  };
  const land=mesh(main,k.haze(surface),geom);
  land.castShadow=false;
  const rocks=[],pines=[];
  for(let j=0;j<(goal+112)*(desert?1.51:3.4);j++){
    const z=range(-25,goal+142);
    const dx=(random()<.5?-1:1)*range(11.83,77.5);
    const x=mid(z)+dx,y=floor(x,z);
    if(game.runway&&game.runway(x,z))continue;
    const slope=Math.abs(y-floor(x+1,z));
    const a=range(-.25,.25);
    const r=range(.337,1.001);
    if(desert||slope>.92||random()<.11){
      const w=desert?range(.36,1.45):range(.47,2.56);
      const shade=desert?0xbf6935:0xc3c3bd;
      rocks.push([x,y-.36*w,z,w,w*range(.6,1.48),w*r,velvet.copy(color(shade)).multiplyScalar(range(.692,1.171)).clone(),r*6,a]);
      if(desert&&r>.965){
        const h=range(4.71,16.8);
        for(let p=0;p<4;p++)rocks.push([x+range(-1,1),y+h*p*.245,z+range(-1,1),h*(.56-p*.082),h*.31,h*(.45-p*.077),
          color(p%2?0xbd6434:0xd58145),a*2,a*.43]);
      }
    }else{
      const h=range(3.61,9.5);
      const tint=color(nocturnal?0x5c8eaf:0xd4e8d1).multiplyScalar(range(.51,1.08));
      for(let n=0;n<2;n++)pines.push([x,y+h*.406,z,h*.658,h,1,tint,r*.927+n*Math.PI*.5]);
    }
  }
  const rock=new T.MeshLambertMaterial({map:stone});
  instances(new T.DodecahedronGeometry(1,0),k.haze(rock),rocks,true);
  if(pines.length){
    const pine=new T.MeshBasicMaterial({map:k.texture(pineMap),alphaTest:.426,side:T.DoubleSide});
    instances(new T.PlaneGeometry(1,1),k.haze(pine),pines,true);
  }
  return land;
}

function streamBed(k,game,route,width,height,tint=0x126761) {
  const {T,main,mesh,mat}=k;
  const surface=mat(tint,.46,.356,{side:T.DoubleSide,envMapIntensity:.34});
  const points=[],indices=[],uv=[];
  for(let j=0;j<game.goal+207;j++){
    const z=j-25,mid=route(z);
    for(const d of [-1,1]){
      const bank=width(z)*(.97+.178*Math.sin(z*.459+d)+.092*Math.cos(z*1.36+d*2.7));
      points.push(mid+d*bank,height(z),-z);uv.push(d,j*.32);
    }
    if(j===0)continue;
    const b=j*2;indices.push(b-2,b-1,b,b,b-1,b+1);
  }
  const geometry=new T.BufferGeometry();
  geometry.setIndex(indices);
  geometry.setAttribute("position",new T.Float32BufferAttribute(points,3));
  geometry.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  geometry.computeVertexNormals();
  const time={value:0};
  surface.onBeforeCompile=shader=>{
    shader.uniforms.clock=time;
    shader.vertexShader="varying vec2 st;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nst=uv;");
    shader.fragmentShader=`
      varying vec2 st;
      uniform float clock;
      float hashWater(vec2 p){
        vec3 v=fract(p.xyx*vec3(.1214,.1473,.253));
        v+=dot(v,v.yzx+19.417);
        return fract((v.x+v.y)*v.z);
      }
      float turbulence(vec2 uv){
        vec2 p=floor(uv),f=fract(uv);f=f*f*(3.-2.*f);
        return mix(mix(hashWater(p),hashWater(p+vec2(1.,0.)),f.x),
          mix(hashWater(p+vec2(0.,1.)),hashWater(p+1.),f.x),f.y)*2.-1.;
      }
    `+shader.fragmentShader.replace("#include <normal_fragment_maps>",`
      #include <normal_fragment_maps>
      vec2 flow=vec2(st.x*8.,st.y*7.+clock*.898);
      float crossFlow=turbulence(flow+st*2.);
      float wavelet=turbulence(flow*2.27+crossFlow+clock*.23);
      float curl=turbulence(flow*5.639+vec2(wavelet,.66*crossFlow));
      float nearField=1.-smoothstep(16.,58.,vFogDepth);
      normal=normalize(normal+vec3(.113*wavelet,.137*curl,.094*crossFlow)*nearField);
    `).replace("#include <emissivemap_fragment>",`
      #include <emissivemap_fragment>
      float foam=smoothstep(.746,.989,abs(st.x)+.14*crossFlow+.07*wavelet);
      totalEmissiveRadiance+=vec3(.44,.57,.488)*(.563*foam+.881*smoothstep(1.29,2.76,curl+wavelet+crossFlow));
    `);
  };
  mesh(main,k.haze(surface),geometry).castShadow=false;
  return t=>{time.value=k.reduced?0:t;};
}
