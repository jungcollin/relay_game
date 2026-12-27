"use strict";

function geyser(k,parent,steam=false){
  const {T,group,range,color}=k;
  const rig=group(parent);
  const drops=Array.from({length:113},(_,n)=>[range(0,1),range(.131,1),range(.467,1),n*2.4]);
  const batch=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({
    color:0xffffff,transparent:steam,depthWrite:!steam,opacity:steam?.54:1
  }),drops.length);
  batch.frustumCulled=false;rig.add(batch);
  const pose=new T.Object3D();
  drops.forEach(([,r],j)=>batch.setColorAt(j,color(steam?(r>.6?0xc9f5fc:0xffffff):
    (r>.684?0xff3e07:r>.396?0xff9813:0xfff58e))));
  return (t,power)=>{
    rig.visible=power>.001;
    if(!rig.visible)return;
    drops.forEach(([phase,r,q,a],j)=>{
      const f=(phase+1.469*t*q)%1;
      const h=steam?f:4*f*(1-f);
      const radius=r*(steam?.267+.548*f:.162+.791*f);
      const size=steam?.147+f*.164:.049+.139*(1-r);
      pose.position.set(Math.cos(a)*radius,q*power*h,Math.sin(a)*radius);
      pose.scale.set(size,size*(1+Math.abs(f-.5)*power),size);
      pose.rotation.set(.367*Math.sin(a),a,-.317*Math.cos(a));pose.updateMatrix();
      batch.setMatrixAt(j,pose.matrix);
    });
    batch.instanceMatrix.needsUpdate=true;
  };
}
