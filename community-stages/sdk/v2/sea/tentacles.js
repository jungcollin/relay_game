"use strict";

// Each ring lies in the normal plane of the arm. Keep the cups on its inner face.
function tentacle(k,parent,skin,lining,thickness,steps=23){
  const {T,v}=k;
  const sides=9;
  const geo=new T.CylinderGeometry(1,1,1,sides,steps,true);
  const tube=k.mesh(parent,skin,geo);tube.frustumCulled=false;
  const attr=geo.attributes.position;
  const cups=new T.InstancedMesh(new T.TorusGeometry(1,.315,5,10),lining,2*Math.floor(steps/2));
  cups.frustumCulled=false;parent.add(cups);
  const pose=new T.Object3D(),pos=v(),along=v(),across=v(),inside=v(),normal=v();
  const z=v(0,0,1);
  const path=Array.from({length:steps+1},()=>v());
  return (curve,axis)=>{
    let count=0;
    for(let j=0;j<=steps;j++)curve(path[j],j/steps);
    for(let j=0;j<=steps;j++){
      const r=thickness*(.083+.917*Math.pow(1-j/steps,.819));
      along.subVectors(path[Math.min(steps,j+1)],path[Math.max(0,j-1)]).normalize();
      across.crossVectors(axis,along).normalize();inside.crossVectors(along,across).normalize();
      for(let i=0;i<=sides;i++){
        const angle=i*6.2831853/sides;
        pos.copy(path[j]).addScaledVector(inside,Math.cos(angle)*r).addScaledVector(across,Math.sin(angle)*r);
        attr.setXYZ(j*(sides+1)+i,pos.x,pos.y,pos.z);
      }
      if(j<steps&&j%2)for(const d of [-1,1]){
        normal.copy(inside).addScaledVector(across,d*.419).normalize();
        pose.position.copy(path[j]).addScaledVector(normal,r);
        pose.quaternion.setFromUnitVectors(z,normal);
        pose.scale.setScalar(r*.243);pose.updateMatrix();
        cups.setMatrixAt(count++,pose.matrix);
      }
    }
    cups.instanceMatrix.needsUpdate=true;attr.needsUpdate=true;geo.computeVertexNormals();
  };
}
