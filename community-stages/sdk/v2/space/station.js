"use strict";

function stationParts(k){
  const {group,box,mat,rod,m,ring,cylinder,T,color}=k;
  const cells=mat(0x123679,.35,.323,{emissive:color(0x0b1a37)});
  const seam=mat(0xa7adc2,.53,.33);
  const pallor=mat(0xbac6ce,.361,.446);
  const amber=new T.MeshBasicMaterial({color:color(0xffc448)});
  const green=new T.MeshBasicMaterial({color:color(0x41ffcf)});
  const danger=new T.MeshBasicMaterial({color:color(0xff3618)});
  function panel(parent,x,y,z,w,h){
    const frame=group(parent,x,y,z);
    box(frame,seam,0,0,0,w+.071,h+.071,.14);
    box(frame,cells,0,0,0,w,h,.174);
    for(let n=1;n<6;n++)box(frame,seam,w*(n/6-.5),0,0,.022,h,.18);
    for(let n=1;n<4;n++)box(frame,seam,0,h*(n/4-.5),0,w,.027,.18);
    return frame;
  }
  function truss(parent,x,y,z,w,h,units){
    const rail=group(parent,x,y,z);
    for(const side of [-1,1]){
      box(rail,m.steel,0,side*h*.5,0,w,.121,.197);
      box(rail,m.iron,0,0,side*.118,w,.086,.074);
    }
    for(let n=0;n<units;n++){
      const u=w*(n/units-.5),v=w*((n+1)/units-.5);
      rod(rail,pallor,[u,-h/2,0],[v,h/2,0],.046);
      rod(rail,pallor,[u,h/2,0],[v,-h/2,0],.046);
    }
    return rail;
  }
  function habitat(parent,x,y,z,r,h){
    const pod=group(parent,x,y,z);
    cylinder(pod,pallor,0,0,0,r,h,r,24);
    for(const side of [-1,1]){
      cylinder(pod,m.steel,0,side*h*.38,0,1.025*r,h*.061);
      cylinder(pod,m.iron,0,side*h*.495,0,1.031*r,h*.11);
      ring(pod,amber,0,side*h*.462,0,1.033*r,.042);
    }
    for(let n=0;n<8;n++){
      const support=group(pod);support.rotation.y=n*Math.PI/4;
      box(support,seam,0,0,r,.083,h*.73,.086);
      box(support,m.iron,0,.167,r+.055,.23,.342,.062);
    }
    return pod;
  }
  return {panel,truss,habitat,pallor,amber,green,danger,cells,seam};
}
