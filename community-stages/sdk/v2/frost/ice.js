"use strict";

// Rough fracture planes share the same outline as the snow cap.
function icePans(k,ice,snow){
  const {T,group,range,mesh}=k;
  function sheet(parent,mat,outline,levels){
    const g=new T.BufferGeometry();
    const xyz=[],uv=[],faces=[],n=outline.length;
    for(const [level,[y,r]] of levels.entries()){
      for(const [j,[x,z]] of outline.entries()){
        xyz.push(r*x,y,r*z);
        uv.push(x*.5+.5,(z+y)*.5+.5);
        if(!level)continue;
        const a=(level-1)*n+j,b=(level-1)*n+(j+1)%n;
        faces.push(a,a+n,b,b,a+n,b+n);
      }
    }
    const top=n*(levels.length-1);
    for(let j=1;j<n-1;j++)faces.push(top,top+j+1,top+j);
    g.setIndex(faces);g.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
    mesh(parent,mat,g);
  }
  return (x,y,z,r=1,d=r,h=1.347)=>{
    const node=group(k.main,x,y,-z);
    const poly=Array.from({length:13},(_,j)=>{
      const a=(j+range(-.164,.128))*Math.PI*2/13;
      const m=range(.973,1.104);
      return [Math.cos(a)*r*m,Math.sin(a)*d*m];
    });
    sheet(node,ice,poly,[[-h,.91],[-.36,1.054],[-.086,1]]);
    sheet(node,snow,poly,[[-.179,1.017],[-.038,.99],[0,.945]]);
    return node;
  };
}

function spindrift(k,n=421){
  const {T,range}=k;
  const cloud=new T.BufferGeometry();
  const p=new T.BufferAttribute(new Float32Array(3*n),3);
  for(let j=0;j<n;j++)p.setXYZ(j,range(0,42),range(0,21),range(-28,17));
  const base=p.array.slice();cloud.setAttribute("position",p);
  const flakes=new T.Points(cloud,new T.PointsMaterial({color:0xfaffff,size:.048,transparent:true,opacity:.741,depthWrite:false}));
  k.main.add(flakes);flakes.frustumCulled=false;
  return (t,x,y,z,wind=1.674)=>{
    flakes.visible=!k.reduced;
    if(!flakes.visible)return;
    flakes.position.set(x,y,-z);
    for(let j=0;j<n;j++){
      const a=j*3,dx=wind*t*(1+.317*Math.sin(j));
      p.setXYZ(j,((base[a]+dx)%42+42)%42-21,16-((base[a+1]+t*(1.364+.218*Math.cos(j)))%21),base[a+2]+.491*Math.sin(1.374*t+j));
    }
    p.needsUpdate=true;
  };
}


function iceFractures(k,parent,n,radius=1.22,size=2.361,tint=0x102d54){
  const {T,range}=k;
  const cuts=[];
  for(let j=0;j<n;j++){
    const a=j*2.399;
    let x=radius*Math.cos(a),z=radius*Math.sin(a);
    for(let l=0;l<11;l++){
      const angle=a+range(-.851,.851),length=range(.039,.151)*size;
      const u=x+Math.cos(angle)*length,v=z+Math.sin(angle)*length;
      cuts.push(x,0,z,u,0,v);
      if(l%4===1)cuts.push(u,0,v,u+Math.cos(angle+.843)*length*.692,0,v+Math.sin(angle+.843)*length*.692);
      x=u;z=v;
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(new Float32Array(cuts),3));
  const marks=new T.LineSegments(g,new T.LineBasicMaterial({color:tint}));
  parent.add(marks);
  return u=>g.setDrawRange(0,2*Math.floor(cuts.length/6*u));
}
