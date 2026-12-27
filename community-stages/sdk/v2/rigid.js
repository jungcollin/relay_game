"use strict";

// Only bake unmodified model-kit primitives that move with the root.
function batchRigid(root,{moving=[],small=false}={}){
  const batches=new Map();
  function collect(node){
    if(!node.visible||moving.includes(node))return;
    if(!node.isMesh){
      node.children.forEach(collect);
      return;
    }
    if(node.isInstancedMesh||node.children.length||node.material.transparent||Array.isArray(node.material))return;
    const g=node.geometry;
    if(!["BoxGeometry","SphereGeometry","CylinderGeometry","TorusGeometry"].includes(g.type))return;
    const key=[node.material.id,g.type,JSON.stringify(g.parameters),node.castShadow,node.receiveShadow].join("/");
    if(!batches.has(key))batches.set(key,[]);
    batches.get(key).push(node);
  }
  collect(root);
  root.updateWorldMatrix(true,true);
  const local=root.matrixWorld.clone().invert(),pose=new THREE.Matrix4();
  for(const parts of batches.values()){
    if(parts.length<3)continue;
    const {geometry,material,castShadow,receiveShadow}=parts[0];
    const mesh=small&&geometry.type==="SphereGeometry"?new THREE.SphereGeometry(1,16,10):geometry;
    const batch=new THREE.InstancedMesh(mesh,material,parts.length);
    batch.castShadow=castShadow;
    batch.receiveShadow=receiveShadow;
    parts.forEach((part,i)=>{
      batch.setMatrixAt(i,pose.multiplyMatrices(local,part.matrixWorld));
      part.removeFromParent();
    });
    root.add(batch);
  }
}

// The camera trails the player. Keep a margin for shadows and the width of the course.
function courseSections(k){
  const sections=[];
  function add(geometry,material,items,shadows){
    const bins=new Map();
    for(const item of items){
      const start=24*Math.floor(item[2]/24);
      if(!bins.has(start))bins.set(start,[]);
      bins.get(start).push(item);
    }
    for(const [start,parts] of bins){
      sections.push({start,batch:k.instances(geometry,material,parts,shadows)});
    }
  }
  function show(z){
    for(const {start,batch} of sections)
      batch.visible=start+24>=z-32&&start<=z+k.scene.fog.far+16;
  }
  return {add,show};
}
