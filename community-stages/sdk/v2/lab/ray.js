"use strict";

function lightRay(k,tint,radius=.019){
  const {T,v,group,cylinder}=k;
  const arm=group(),up=v(0,1,0),axis=v();
  const core=new T.MeshBasicMaterial({color:tint,transparent:true,depthWrite:false});
  const glow=new T.MeshBasicMaterial({color:tint,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  cylinder(arm,core,0,0,0,radius,1,radius,8);
  cylinder(arm,glow,0,0,0,radius*3.68,1,radius*3.68,8);
  return (a,b,intensity=1)=>{
    arm.visible=intensity>.015;
    if(!arm.visible)return;
    arm.position.copy(a).lerp(b,.5);arm.scale.y=axis.subVectors(b,a).length();
    arm.quaternion.setFromUnitVectors(up,axis.normalize());
    core.opacity=intensity;glow.opacity=intensity*.182;
  };
}

function prism(k,base,r,h){
  const {T,m,group,mesh,mat,cylinder}=k;
  const rotor=group(base);
  const crystal=mat(0xa8dfff,.592,.096,{transparent:true,opacity:.504,depthWrite:false,side:T.DoubleSide});
  const shape=new T.CylinderGeometry(r,r,h,3);
  mesh(rotor,crystal,shape);
  const frame=new T.LineSegments(new T.EdgesGeometry(shape),new T.LineBasicMaterial({color:0xc8efff}));
  rotor.add(frame);
  cylinder(rotor,m.brass,0,-h*.51,0,r*1.033,.091,r*1.033,3);
  return rotor;
}
