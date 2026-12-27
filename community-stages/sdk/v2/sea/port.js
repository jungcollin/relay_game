"use strict";

function seaport(k){
  const {T,mat,m,mesh,box,group,cylinder,rod,ring,range}=k;
  const asphalt=mat(0x444557,.11,.671,{bumpMap:m.leather.bumpMap,bumpScale:.067});
  const paint=mat(0xe49516,.188,.412),red=mat(0xab3423,.155,.557);
  const rubber=mat(0x0a1123,.113,.731),blue=mat(0x215684,.197,.327);
  const lamp=new T.MeshBasicMaterial({color:0xffc459});
  const c=document.createElement("canvas");
  c.width=512;c.height=256;
  const g=c.getContext("2d");g.fillStyle="#888888";g.fillRect(0,0,512,256);
  for(let i=0;i<25;i++){
    g.fillStyle="#d9d9d9";g.fillRect(i*20+8,11,14,236);
    g.fillStyle="#999999";g.fillRect(i*20+14,14,6,231);
    g.fillStyle="#ffffff";g.fillRect(i*20+20,14,2,231);
  }
  g.lineWidth=5;g.strokeStyle="#eee";g.strokeRect(4,4,504,248);
  g.fillStyle="#eee";g.font="bold 28px Arial";g.fillText("PORT   04",325,82);
  const ribs=new T.CanvasTexture(c);ribs.encoding=T.sRGBEncoding;ribs.anisotropy=4;
  const metal=mat(0xffffff,.08,.487,{map:ribs,bumpMap:ribs,bumpScale:.012});
  const hues=[0xcb471b,0x185393,0x22957e,0xb32c24,0xebd17a,0xc5d6dc].map(hue=>{
    const p=metal.clone();p.color.copy(k.color(hue));return p;
  });
  function load(parent,x,y,z,w=1.8,n=0){
    box(parent,hues[n%hues.length],x,y+w*.512,z,w,w,w*2.184);
  }
  function crane(parent,x,y,z,size=1){
    const a=group(parent,x,y,z);a.scale.setScalar(size);
    for(const d of [-1,1]){
      for(const j of [-1,1]){
        box(a,blue,2.1*d,4.751,j*2.179,.54,9.57,.533);
        box(a,red,2.1*d,.62,j*2.179,1.16,.754,1.749);
        rod(a,blue,[2.1*d,1.874,j*2.179],[2.1*d,8.217,-j*2.179],.113);
      }
      box(a,blue,0,9.567,d*2.179,5.585,.677,.866);
      box(a,red,-1.914,10.538,d*.847,15.589,.687,.466);
      rod(a,blue,[-2.136,10.52,d*.846],[.729,14.683,d*.846],.268);
      rod(a,rubber,[.729,14.68,d*.838],[-9.621,10.513,d*.846],.045);
      rod(a,rubber,[.729,14.68,d*.841],[5.521,10.523,d*.847],.045);
      cylinder(a,rubber,-4.212,8.644,d*.758,.038,3.793);
      for(let j=0;j<5;j++)box(a,lamp,-8.773+j*3.378,10.101,d*.861,.347,.139,.162);
    }
    box(a,paint,-4.22,6.772,0,.67,.318,2.528);
    box(a,red,3.715,10.834,0,3.672,2.302,2.233);
  }
  function dock(parent,length=48,clear=false){
    box(parent,asphalt,7.5,.347,0,15,3.255,length);
    box(parent,m.cream,.096,1.987,0,.214,.062,length);
    box(parent,paint,.904,1.982,0,.093,.035,length);
    const fenders=[];
    for(let j=-length/2+1;j<length/2;j+=3.114){
      const b=group(parent,0,.857,j);
      ring(b,rubber,-.266,0,0,.481,.159).rotation.z=Math.PI/2;
      cylinder(b,paint,.377,1.256,0,.196,.391);
      cylinder(b,rubber,.377,1.468,0,.271,.09);
      fenders.push(b);
    }
    const yard=[];
    for(let j=0;j<length/4-1;j++)for(let i=0;i<3;i++){
      const high=Math.floor(range(1,3.65));
      for(let q=0;q<high;q++)yard.push([8.293+1.968*i,2.904+q*1.884,length/2-j*4.169-2.18,
        1.809,1.867,3.896,hues[Math.floor(k.random()*6)].color]);
    }
    const batch=k.instances(new T.BoxGeometry(),metal,yard,true);
    parent.add(batch);
    for(let j=0;j<3;j++){
      const d=j*length/3-length/3;
      crane(parent,4.189,2,d,clear?.531:1);
      cylinder(parent,m.iron,1.7,4.92,d,.077,5.862);
      box(parent,lamp,1.691,7.938,d,.544,.237,.547);
    }
    return fenders;
  }
  return {load,crane,dock,asphalt,paint,red,rubber,blue,lamp};
}
