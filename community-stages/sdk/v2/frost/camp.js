"use strict";

function expeditionCamp(k,ground=0){
  const {m,group,box,mat,cylinder,oval,rod}=k;
  const rescue=mat(0xf24b13,.097,.494,{bumpMap:m.leather.bumpMap,bumpScale:.018});
  const blue=mat(0x0f4866,.183,.417);
  function crate(x,z,rotation=0,size=1,tint=blue){
    const base=group(k.main,x,ground,-z);
    base.rotation.y=rotation;base.scale.setScalar(size);
    box(base,tint,0,.319,0,1.216,.636,.832,.082);
    box(base,m.iron,0,.479,0,1.243,.105,.862,.035);
    for(const d of [-1,1]){
      box(base,m.iron,d*.413,.312,0,.108,.681,.875,.028);
      box(base,m.brass,d*.413,.413,.432,.135,.183,.043,.019);
    }
    box(base,m.cream,0,.646,-.016,.537,.022,.362);
    for(const w of [0,1])box(base,rescue,0,.659,-.016,w?.291:.083,.012,w?.081:.274);
    return base;
  }
  function flag(x,z,h=2.148){
    const b=group(k.main,x,ground,-z);
    cylinder(b,m.iron,0,h*.5,0,.036,h,.044);
    oval(b,m.brass,0,h,0,.069);
    box(b,rescue,.331,h-.281,0,.683,.409,.034);
    for(const d of [-1,1])box(b,m.cream,.331+d*.146,h-.284,0,.063,.412,.039);
    return b;
  }
  function light(x,z){
    const b=group(k.main,x,ground,-z);
    for(const a of [0,2.094,4.188])rod(b,m.iron,[.58*Math.cos(a),0,.58*Math.sin(a)],[0,1.114,0],.038);
    cylinder(b,m.brass,0,1.557,0,.066,1.291);
    box(b,blue,0,2.212,0,.871,.524,.394,.061);
    box(b,new k.T.MeshBasicMaterial({color:0xfff3c6}),0,2.218,.208,.738,.381,.037);
    const lamp=new k.T.PointLight(0xffc864,2.346,4.714);
    b.add(lamp);lamp.position.set(0,2.122,.389);
    return b;
  }
  return {crate,flag,light,rescue,blue};
}
