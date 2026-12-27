"use strict";

// One mesh includes the stipe and wavy leaves of an entire kelp plant.
function kelpGarden(k){
  const {T,range,mat}=k;
  const time={value:0};
  const green=mat(0xffffff,.019,.517,{vertexColors:true,side:T.DoubleSide});
  green.onBeforeCompile=shader=>{
    shader.uniforms.wave=time;
    shader.vertexShader="uniform float wave;\n"+shader.vertexShader.replace("#include <begin_vertex>",`
      #include <begin_vertex>
      float u=position.y;
      float a=modelMatrix[3][0]*.74+modelMatrix[3][2]*.41+wave+u*5.72;
      transformed.x+=sin(a)*.133*u;
      transformed.z+=cos(1.337*a+position.x)*.26*u;
    `);
  };
  function blade(hue){
    const verts=[],faces=[],colors=[];
    function vertex(x,y,z,c){
      verts.push(x,y,z);c.toArray(colors,colors.length);
    }
    const stalk=k.color(0x939732);
    for(let j=0;j<=20;j++){
      const u=j/20;
      for(let d=0;d<5;d++){
        const a=d*Math.PI*.4,r=.039-.014*u;
        vertex(Math.cos(a)*r,u,Math.sin(a)*r,stalk);
        if(j){
          const i=(j-1)*5+d,b=(j-1)*5+(d+1)%5;
          faces.push(i,b,b+5,i,b+5,i+5);
        }
      }
    }
    for(let i=0;i<17;i++){
      const h=.036+i*.052,a=(i%2)*Math.PI+range(-.796,.793);
      const w=range(.47,1.086),length=range(.146,.269),base=verts.length/3;
      const color=k.color(hue).multiplyScalar(range(.636,1.354));
      for(let j=0;j<=8;j++){
        const t=j/8;
        for(let n=0;n<3;n++){
          const d=n-1,x=t*w;
          const y=h+t*length-.046*t*t+.009*Math.sin(t*16+i)*d;
          const z=(.172*d+.043*Math.sin(t*7+i))*Math.pow(Math.sin(t*Math.PI),.671);
          const ripple=.09*t*Math.sin(t*8+a);
          vertex(Math.cos(a)*x-Math.sin(a)*z,y+(n===1?.014:0),Math.sin(a)*x+Math.cos(a)*z+ripple,
            n===1?color:color.clone().multiplyScalar(1.39));
          if(j&&n){
            const id=base+j*3+n;faces.push(id-4,id-1,id,id-4,id,id-3);
          }
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(verts,3));
    g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    g.setIndex(faces);g.computeVertexNormals();return g;
  }
  const plants=[0x287833,0x78b42e,0x537d22,0xc1a324].map(blade);
  function plant(parent,x,y,z,h,w=1,kind=0){
    const b=k.mesh(parent,green,plants[kind%4],x,y,z);
    b.scale.set(w,h,w);b.castShadow=false;
    return b;
  }
  return {plant,wave:t=>time.value=k.reduced?0:t*1.079};
}
