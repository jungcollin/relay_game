"use strict";

// Ground, polyp colonies and the drifting flecks in the current.
function reefBasin(k,field,{green=false,distance=24,start=-17,width=62}={}){
  const {T,mesh,range,mat,haze}=k;
  const reef=courseSections(k);
  const instances=distance>k.scene.fog.far?reef.add:k.instances;
  const clock={value:0};
  function dapple(material){
    material.onBeforeCompile=shader=>{
      shader.uniforms.sunTime=clock;
      shader.fragmentShader="uniform float sunTime;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec3 world=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
        vec2 q=(world.xz+world.y*vec2(-.16,.42))*1.54;
        vec2 a=sin(q+sin(q.yx*1.374+sunTime)+.537*cos(q.yx*2.64-sunTime));
        float shimmer=1.-smoothstep(.073,.339,abs(a.x+a.y-.27));
        diffuseColor.rgb*=vec3(.45,.82,.871)+shimmer*vec3(.22,.394,.397);
      `);
    };
    return haze(material);
  }
  const length=distance-start+34;
  const geometry=new T.PlaneGeometry(width,length,62,Math.ceil(length*.93));
  geometry.rotateX(-Math.PI/2);
  const p=geometry.attributes.position;
  for(let j=0;j<p.count;j++){
    const x=p.getX(j),z=start+length/2-p.getZ(j);
    p.setXYZ(j,x,field(x,z),-z);
  }
  geometry.computeVertexNormals();
  const sand=mat(green?0xbacd8b:0xffe7a3,.034,.744,{bumpMap:k.m.wood.bumpMap,bumpScale:.093});
  mesh(k.main,dapple(sand),geometry).castShadow=false;
  const limestone=[],sponges=[],fan=[],clumps=[],polyps=[];
  const palette=green?[0x488537,0x76893a,0x5e8a2e,0xa5c146]:[0xe14d2d,0xe67453,0xee789c,0xe79733,0x9556ae,0xf7bc53];
  for(let j=0;j<length*3.9;j++){
    const z=range(start,distance+29);
    const x=(field.mid?.(z)||0)+(j%2?1:-1)*range(7.763,23.885);
    const y=field(x,z);
    const r=range(.294,3.821);
    const tint=palette[Math.floor(range(0,palette.length))];
    limestone.push([x,y+r*.157,z,r,r*range(.378,1.488),r*.877,green?0x638277:0x467697,j,range(-.58,.49)]);
    if(j%2===0){
      const n=range(.373,1.261);
      for(let m=0;m<4;m++){
        const h=(1-.173*m)*n;
        clumps.push([x+.171*m,y+r+.267*m,z,h,.166*h,h*1.36,tint,j+.67*m,-.098*m]);
      }
    }else{
      const drift=range(-.616,.419);
      for(let m=-2;m<=2;m++){
        const theta=m*.437+drift;
        const h=range(.719,2.223);
        fan.push([x+.37*m,y+r*.314+h/2,z,.112,h,.14,tint,0,-theta]);
        polyps.push([x+.37*m+Math.sin(theta)*h*.5,y+r*.314+h*.5*(1+Math.cos(theta)),z,.13,.184,.127,tint]);
      }
    }
  }
  for(let j=0;j<length*6;j++){
    const z=range(start,distance+19),x=range(-13,13)+(field.mid?.(z)||0),r=range(.047,.327);
    sponges.push([x,field(x,z)+r*.26,z,1.576*r,r,1.114*r,j%3?0xb49675:0xf7a247,j]);
  }
  instances(new T.DodecahedronGeometry(1,0),dapple(mat(0xcbe7dd,.052,.742)),limestone,true);
  instances(new T.IcosahedronGeometry(1,0),haze(mat(0xd6dfd7)),sponges);
  instances(new T.IcosahedronGeometry(1,1),dapple(mat(0xfffddb)),clumps,true);
  instances(new T.CylinderGeometry(.792,1.624,1,6),haze(mat(0xffebef)),fan);
  instances(new T.IcosahedronGeometry(1,0),haze(mat(0xffe2ae)),polyps);
  const geo=new T.BufferGeometry();
  const points=new T.BufferAttribute(new Float32Array(531*3),3);
  for(let j=0;j<points.count;j++)points.setXYZ(j,range(-18,18),range(-11,12),range(0,54));
  const original=points.array.slice();
  geo.setAttribute("position",points);
  const flecks=new T.Points(geo,new T.PointsMaterial({size:.051,color:0xbdfff9,depthWrite:false,transparent:true,opacity:.529}));
  flecks.frustumCulled=false;k.main.add(flecks);
  const light=new T.PointLight(green?0xbbffe8:0x9eeeff,.896,20.383);
  k.main.add(light);
  k.sun.intensity=1.032;
  k.skyLight.color.set(green?0xbaffc9:0xb1ffff);
  k.skyLight.groundColor.set(green?0x225e4d:0x0b5781);
  return (t,x,y,z)=>{
    reef.show(z);
    light.position.set(x+1.732,y+3.161,-z);
    clock.value=k.reduced?0:t;
    flecks.visible=!k.reduced;
    if(!flecks.visible)return;
    for(let j=0;j<points.count;j++){
      const i=j*3;
      points.setXYZ(j,original[i]+.234*Math.sin(t+j),original[i+1]+.397*Math.sin(t*.776+j),
        9-z-(original[i+2]+5400-z)%54);
    }
    points.needsUpdate=true;
  };
}

function bubbles(k,n=57){
  const {T,range}=k;
  const geo=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(n*3),3);
  const data=Array.from({length:n},()=>[range(0,1),range(-1,1),range(.67,1.37)]);
  geo.setAttribute("position",p);
  const c=document.createElement("canvas");c.width=c.height=48;
  const brush=c.getContext("2d");
  brush.strokeStyle="#e3ffff";brush.lineWidth=3;
  brush.beginPath();brush.arc(24,24,21,0,2*Math.PI);brush.stroke();
  brush.fillStyle="#fff";brush.beginPath();brush.arc(16,14,6,0,2*Math.PI);brush.fill();
  const points=new T.Points(geo,new T.PointsMaterial({map:new T.CanvasTexture(c),size:.081,color:0xc0ffff,transparent:true,
    depthWrite:false,opacity:.676,blending:T.AdditiveBlending}));
  points.frustumCulled=false;k.main.add(points);
  return (x,y,z,t,speed=2)=>{
    points.visible=!k.reduced;
    data.forEach(([start,dx,r],j)=>{
      const age=(t*r*.613+start)%1;
      p.setXYZ(j,x+dx*(.105+age*.45),y+age*age*r*2.944,-z+speed*age*r);
    });
    p.needsUpdate=true;
  };
}

function waterline(k,sea,length=53,z=.387){
  const {T}=k;
  const edge=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(128*6),3);
  const faces=[];
  for(let j=0;j<127;j++){
    const a=j*2;faces.push(a,a+1,a+2,a+1,a+2,a+3);
  }
  edge.setIndex(faces);edge.setAttribute("position",p);
  const rim=k.mesh(k.main,new T.MeshBasicMaterial({color:0xbafff8,opacity:.84,transparent:true,depthWrite:false,side:T.DoubleSide}),edge);
  rim.renderOrder=2;rim.frustumCulled=false;
  return x=>{
    for(let j=0;j<128;j++){
      const u=x+length*(j/127-.5),h=sea.height(u,-z);
      p.setXYZ(j*2,u,h+.011,z);p.setXYZ(j*2+1,u,h-.044,z);
    }
    p.needsUpdate=true;
  };
}
