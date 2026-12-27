"use strict";

function lantern(k) {
  const {T,group,m,mat,path,rod,ring,cylinder,oval}=k;
  const lamp=group(k.main);
  const brass=mat(0xf3ac46,.76,.247,{envMapIntensity:2.464});
  const light=new T.MeshBasicMaterial({color:0xffef9b});
  const glass=mat(0xffae35,.214,.169,{transparent:true,opacity:.287,emissive:0x922d07,depthWrite:false});
  const flame=group(lamp);
  oval(flame,light,0,-.119,0,.137,.393,.137).rotation.z=-.162;
  oval(flame,new T.MeshBasicMaterial({color:0xffaf28}),-.019,-.164,0,.213,.312,.207);
  cylinder(lamp,glass,0,0,0,.42,1.094,.419,8);
  for(const d of [-1,1]){
    cylinder(lamp,m.bronze,0,d*.614,0,.48,.138,.489,8);
    ring(lamp,brass,0,d*.543,0,.463,.043);
    ring(lamp,brass,0,d*.693,0,.431,.041);
  }
  for(let j=0;j<8;j++){
    const a=j*Math.PI/4,x=.433*Math.cos(a),z=.433*Math.sin(a);
    rod(lamp,brass,[x,-.63,z],[x,.627,z],.034);
    oval(lamp,light,x,.636,z,.048);
  }
  cylinder(lamp,m.iron,0,.806,0,.186,.269,.472,8);
  cylinder(lamp,brass,0,.991,0,.122,.118,.18);
  ring(lamp,brass,0,1.193,0,.174,.036).rotation.x=0;
  oval(lamp,brass,0,-.743,0,.262,.183,.261);
  const glow=new T.PointLight(0xff9a27,2.14,8.7,1.461);
  lamp.add(glow);
  for(const d of [-1,1])path(lamp,m.iron,[[0,.663,0],[d*.527,.741,0],[d*.627,.174,0],[d*.571,-.52,0],[0,-.637,0]],.034);
  return {lamp,flame,glow};
}
