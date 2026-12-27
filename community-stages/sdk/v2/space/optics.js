"use strict";

// The reticle, clouds and moving target use the same fraction of the sky as touch input.
function finder(k) {
  const {T,group,box,color,ring,v}=k;
  const marks=group();
  const paint=new T.MeshBasicMaterial({color:color(0x7bfff7),fog:false,transparent:true,
    depthWrite:false,depthTest:false});
  const border=paint.clone();border.color.copy(color(0x0c1631));border.opacity=.738;
  for(const side of [border,paint]){
    const frame=group(marks),p=side===paint?.061:.115;
    const circle=ring(frame,side,0,0,0,1,p);
    circle.rotation.x=0;
    for(let j=0;j<4;j++){
      const q=group(frame);q.rotation.z=j*Math.PI/2;
      box(q,side,0,1.057,0,p*1.678,.693,p);
    }
    frame.traverse(o=>o.renderOrder=side===paint?11:10);
  }
  const half=Math.tan(25*Math.PI/180);
  const coordinate=(x,y,depth=39)=>v((x-.5)*depth*2*half*k.camera.aspect,(.5-y)*depth*2*half,-depth);
  function aim(s,x,y,locked,tracking=true){
    marks.visible=s.mode==="running"&&tracking;
    const size=Math.min(k.camera.aspect*1.77,1.188);
    paint.color.copy(color(locked?0x5cffe4:0xffeed4));
    marks.scale.setScalar(size);
    marks.position.copy(coordinate(x,y,25));
  }
  return {coordinate,aim};
}
