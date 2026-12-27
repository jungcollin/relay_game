"use strict";

function firefighter(k){
  const {cylinder,box,group,m,mat}=k;
  const fire=competitor(k,{helmet:true,kit:0xe45a21,shorts:0x28384a,trim:0xf8e353,
    build:1.051,winter:true,skin:0xa96c48});
  const pack=group(fire.pivot,-.311,.284,0);
  const safety=mat(0xffce21,.296,.385);
  for(const d of [-1,1]){
    cylinder(pack,safety,0,0,.093*d,.084,.416);
    for(const h of [-.117,.117])cylinder(pack,m.coal,0,h,d*.093,.091,.053);
    cylinder(pack,m.steel,0,.223,d*.093,.053,.047);
  }
  box(pack,m.iron,-.084,.019,0,.027,.072,.324);
  const pose=fire.pose;
  fire.pose=opts=>{
    pose(opts);
    const lean=opts.lean||0;
    pack.position.set(-.316*Math.cos(lean)+.299*Math.sin(lean),.316*Math.sin(lean)+.299*Math.cos(lean),0);
    pack.rotation.z=-lean;
  };
  return fire;
}

function ceilingSmoke(k,length,half,top){
  const {T,range,main,mat}=k;
  const n=Math.ceil(length*half*1.21);
  const billows=Array.from({length:n},()=>[range(-half,half),range(-4,length),range(.41,1.096),range(0,6.28)]);
  const fog=mat(0x615b62,0,1,{transparent:true,opacity:.47,depthWrite:false});
  const cloud=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),fog,n);
  cloud.frustumCulled=false;main.add(cloud);
  const pose=new T.Object3D();
  return (t,heat)=>{
    billows.forEach(([x,z,r,a],j)=>{
      pose.position.set(x+.287*Math.cos(t*.486+a),top-.12+Math.sin(t*.736+a)*.134-heat*.551,-z);
      pose.rotation.set(.041*Math.sin(a),t*.102+a,.098*Math.cos(a+t));
      pose.scale.set(1.038*r,(.476+.479*heat)*r,1.631*r);
      pose.updateMatrix();cloud.setMatrixAt(j,pose.matrix);
    });
    cloud.instanceMatrix.needsUpdate=true;
  };
}
