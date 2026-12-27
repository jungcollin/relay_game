"use strict";

// Distances increase along the course. Each boat samples the same swell that displaces the surface.
function swells(k,{hue=0x076480,chop=.18,pace=1,flow=0,opacity=1,foam=1,gloss=.213}={}){
  const {T,v,mat,mesh}=k;
  const t={value:0},u={value:0},trail={value:new T.Vector4(0,0,0,0)};
  const props={value:new T.Vector3(1,0,0)};
  function height(x,z){
    const a=t.value,d=-z+u.value;
    return chop*(.495*Math.sin(x*1.191+d*.763+a*1.724)+.299*Math.sin(d*1.484-x*.753-a*1.489)+
      .206*Math.sin(d*3.187+x*.304+a*2.713));
  }
  const geo=new T.PlaneGeometry(2,2,160,160);
  geo.rotateX(-Math.PI/2);
  const p=geo.attributes.position;
  const drift=r=>r*(19+r*r*(57+158*r*r));
  for(let j=0;j<p.count;j++)p.setXYZ(j,drift(p.getX(j)),0,drift(p.getZ(j)));
  const sea=mat(hue,.207,gloss,{side:T.DoubleSide,transparent:opacity<1,opacity,envMapIntensity:1.47,depthWrite:opacity===1});
  const base=k.m.leather.bumpMap;
  const ocean=mesh(k.main,sea,geo);
  ocean.castShadow=false;ocean.receiveShadow=true;ocean.frustumCulled=false;
  const uniforms={waveTime:t,current:u,trail,props,noiseField:{value:base},chop:{value:chop},froth:{value:foam}};
  const header=`
    varying vec3 wavePoint;
    uniform float waveTime, current, chop, froth;
    uniform vec4 trail;
    uniform vec3 props;
    vec3 phaseAt(vec2 p){
      p.y+=current;
      return vec3(p.x*1.191+p.y*.763+waveTime*1.724,
                  p.y*1.484-p.x*.753-waveTime*1.489,
                  p.y*3.187+p.x*.304+waveTime*2.713);
    }
  `;
  sea.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader=header+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      vec3 at=(modelMatrix*vec4(transformed,1.)).xyz;
      float H=chop*dot(sin(phaseAt(at.xz)),vec3(.495,.299,.206));
      transformed.y+=H;wavePoint=at+vec3(0.,H,0.);
    `);
    shader.fragmentShader=header+"uniform sampler2D noiseField;\n"+shader.fragmentShader.replace("#include <normal_fragment_maps>",`
      #include <normal_fragment_maps>
      vec2 xz=wavePoint.xz;
      vec3 w=chop*vec3(.495,.299,.206)*cos(phaseAt(xz));
      vec2 uv=xz+vec2(0.,current);
      float a=texture2D(noiseField,uv*vec2(.037,.102)+waveTime*vec2(.021,.049)).r-.515;
      float b=texture2D(noiseField,uv*vec2(.063,.093)+waveTime*vec2(.017,-.069)).r-.515;
      vec2 slope=vec2(dot(w,vec3(1.191,-.753,.304)),dot(w,vec3(.763,1.484,3.187)));
      vec2 drift=xz-trail.xy;
      vec2 tail=vec2(dot(drift,props.xy),dot(drift,vec2(-props.y,props.x)));
      float age=max(0.,tail.y);
      float trough=abs(tail.x)-trail.z-age*.251+(a+b)*.873;
      float ribbon=(1.-smoothstep(.04,.112+age*.094,abs(trough)))*(1.-smoothstep(1.,max(1.01,trail.w),age));
      float plume=(1.-smoothstep(.02,.95+trail.z,abs(tail.x)))*(1.-smoothstep(0.,trail.w*.73+.01,age));
      float foam=froth*props.z*max(ribbon,plume*.62)*smoothstep(-.28,.41,tail.y);
      float damp=1.-smoothstep(16.,80.,length(vViewPosition));
      slope+=vec2(a,b)*(.641+foam*2.17)*damp;
      normal=normalize(mat3(viewMatrix)*normalize(vec3(-slope.x,1.,-slope.y)));
      if(!gl_FrontFacing)normal=-normal;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.777,.98,1.),min(.84,foam*(.65+5.91*abs(a-b))));
    `);
  };
  k.haze(sea);
  function water(x,z,time,speed=0,angle=0,width=.483,length=9,stern=0){
    t.value=(k.reduced?0:time)*pace;u.value=t.value*flow;
    ocean.position.set(x,0,-z);
    trail.value.set(x-Math.sin(angle)*stern,-z+Math.cos(angle)*stern,width,length);
    props.value.set(Math.cos(angle),Math.sin(angle),Math.min(1,Math.abs(speed)/3.21));
  }
  function float(node,x,z,a=0,offset=0,span=1.75,beam=.719){
    const dx=Math.sin(a),dz=Math.cos(a);
    const bow=height(x+span*dx,z+span*dz),back=height(x-span*dx,z-span*dz);
    const left=height(x-beam*dz,z+beam*dx),right=height(x+beam*dz,z-beam*dx);
    node.position.set(x,.25*(bow+back+left+right)+offset,-z);
    node.rotation.set(Math.atan2(bow-back,span*2),-a,Math.atan2(right-left,beam*2),"YXZ");
  }
  return {water,height,float,ocean};
}

function markerBuoy(k,tint=0xff4521,small=false){
  const b=k.group(),paint=k.mat(tint,.137,.33);
  k.oval(b,paint,0,.021,0,.36,.297,.36);
  k.ring(b,k.m.ruby,0,0,0,.337,.034);
  k.cylinder(b,k.m.cream,0,.31,0,.191,.164,.239);
  k.cylinder(b,paint,0,.453,0,.123,.18,.193);
  k.ring(b,k.m.steel,0,.574,0,.071,.017).rotation.x=0;
  k.contact(b,0,.034,0,1.214,1.214,.34);
  if(small)b.scale.setScalar(.675);
  return b;
}


function mooring(k,ma,thickness,count=28){
  const {v,T}=k;
  const path=new T.CatmullRomCurve3([v(0,0,0),v(0,0,-4)]);
  const obj=k.mesh(k.main,ma,new T.TubeGeometry(path,count,thickness,7,false));
  const points=obj.geometry.attributes.position;
  const p=v(),r=v(),axis=v(),across=v(),up=v(),prior=v();
  const pathAt=(a,b,t,drop)=>r.lerpVectors(a,b,t).sub(up.set(0,t*(1-t)*drop*4,0));
  const lay=(a,b,drop)=>{
    prior.copy(a);
    for(let j=0;j<=count;j++){
      p.copy(pathAt(a,b,j/count,drop));
      axis.subVectors(pathAt(a,b,(j+1)/count,drop),prior).normalize();
      across.copy(axis).cross(up.set(1,0,0)).normalize();
      up.copy(across).cross(axis).normalize();
      for(let n=0;n<8;n++){
        const angle=n*Math.PI*2/7;
        const q=r.copy(p).addScaledVector(across,Math.cos(angle)*thickness).addScaledVector(up,Math.sin(angle)*thickness);
        points.setXYZ(j*8+n,q.x,q.y,q.z);
      }
      prior.copy(p);
    }
    points.needsUpdate=true;obj.geometry.computeVertexNormals();
  };
  obj.frustumCulled=false;
  return {obj,lay};
}
