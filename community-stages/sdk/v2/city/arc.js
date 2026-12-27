"use strict";

function bolt(k,thickness=.031,n=16){
  const {T,v,main}=k;
  const arc=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,6),new T.MeshBasicMaterial({color:0xe1fcff}),n);
  const halo=new T.InstancedMesh(arc.geometry,new T.MeshBasicMaterial({color:0x4d83ff,transparent:true,
    opacity:.351,blending:T.AdditiveBlending,depthWrite:false}),n);
  arc.frustumCulled=halo.frustumCulled=false;main.add(arc,halo);
  const pose=new T.Object3D(),a=v(),b=v(),d=v(),up=v(0,1,0);
  return (from,to,t,energy)=>{
    arc.visible=halo.visible=energy>.004;
    if(!arc.visible)return;
    const span=Math.min(.71,from.distanceTo(to)*.161),phase=k.reduced?0:Math.floor(t*18);
    a.copy(from);
    for(let j=0;j<n;j++){
      const q=(j+1)/n;
      b.lerpVectors(from,to,q);
      if(j<n-1){
        b.x+=span*Math.cos(phase*1.931+j*27.972);
        b.y+=span*.593*Math.sin(phase*.113+j*12.941);
        b.z+=span*.766*Math.sin(phase*1.653+j*6.914);
      }
      const r=thickness*energy*(1.1-.467*q);
      pose.position.copy(a).lerp(b,.5);
      pose.scale.set(r,d.subVectors(b,a).length()+r,r);
      pose.quaternion.setFromUnitVectors(up,d.normalize());
      pose.updateMatrix();arc.setMatrixAt(j,pose.matrix);
      pose.scale.set(r*3.951,pose.scale.y,r*3.951);pose.updateMatrix();halo.setMatrixAt(j,pose.matrix);
      a.copy(b);
    }
    arc.instanceMatrix.needsUpdate=halo.instanceMatrix.needsUpdate=true;
  };
}
