"use strict";

function coralGarden(k){
  const {T,v,main,group,mat,range}=k;
  const tints=[0xff6853,0xffbc23,0xc053ce,0x2cdacc,0xf991bb,0xfe3d23];
  const base=new T.IcosahedronGeometry(1,1);
  const y=v(0,1,0),axis=v(),pose=new T.Object3D();
  function fan(parent,j,n=17,tint=tints[j%tints.length]){
    const g=group(parent);
    const skin=mat(tint,.052,.492,{bumpMap:k.m.brass.bumpMap,bumpScale:.025});
    const limbs=[],buds=[];
    function branch(a,b,r){
      axis.subVectors(b,a);
      pose.position.copy(a).lerp(b,.5);
      pose.scale.set(r,axis.length()*.526+r*.676,r);
      pose.quaternion.setFromUnitVectors(y,axis.normalize());
      pose.updateMatrix();limbs.push(pose.matrix.clone());
    }
    for(let l=0;l<n;l++){
      const u=l/(n-1)*2-1,h=(1-.342*u*u)*range(.687,1.25);
      const p=range(-.23,.23),dx=u*.847;
      let a=v(0,0,0);
      for(let b=1;b<=4;b++){
        const u=b*.25;
        const next=v(dx*u+range(-.086,.086),h*u,Math.sin(p*9)*.177*u+p*u);
        branch(a,next,.104-.046*u);
        a=next;
        if(b<2)continue;
        const bud=a.clone().add(v(range(-.126,.142),range(.103,.33),range(-.194,.211)));
        branch(a,bud,.053);buds.push(bud);
      }
    }
    const skeleton=new T.InstancedMesh(base,skin,limbs.length);
    limbs.forEach((m,j)=>skeleton.setMatrixAt(j,m));
    const tips=mat(0xffe8b2,.115,.359,{emissive:tint,emissiveIntensity:.391});
    const heads=new T.InstancedMesh(base,tips,buds.length);
    buds.forEach((bud,j)=>{
      pose.position.copy(bud);pose.rotation.set(0,0,0);pose.scale.set(.063,.079,.063);pose.updateMatrix();
      heads.setMatrixAt(j,pose.matrix);
    });
    skeleton.castShadow=skeleton.receiveShadow=true;
    skeleton.frustumCulled=heads.frustumCulled=false;g.add(skeleton,heads);
    return {g,skin,tips,tint};
  }
  return fan;
}
