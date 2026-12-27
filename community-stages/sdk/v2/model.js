"use strict";

// Geometry and materials shared by the WebGL stages. Local +Y is up.
function makeModelKit(T,main,reduced,seed=231) {
  const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const color=n=>new T.Color(n).convertSRGBToLinear();
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function noise(linear){
    const size=256, bytes=new Uint8Array(size*size*4);
    for(let y=0;y<size;y++){
      const grain=random()*26;
      for(let x=0;x<size;x++){
        const k=(y*size+x)*4;
        const value=linear ? 120+grain+random()*16+Math.sin(y*.9+Math.sin(x*.062)*1.1)*15 : 110+random()*44;
        bytes[k]=bytes[k+1]=bytes[k+2]=value;bytes[k+3]=255;
      }
    }
    const tex=new T.DataTexture(bytes,size,size);
    tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
    tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
  }
  const grain=noise(true),pits=noise(false);
  function mat(hex,metal=.04,rough=.56,params={}){
    return new T.MeshStandardMaterial({color:color(hex),metalness:metal,roughness:rough,envMapIntensity:1.38,...params});
  }
  const metal=(hex,rough=.35)=>mat(hex,.75,rough,{bumpMap:pits,bumpScale:.0065});
  const timber=(hex)=>mat(hex,.015,.68,{bumpMap:grain,bumpScale:.021});
  const m={iron:metal(0x485462),steel:metal(0x9dabb6,.26),brass:metal(0xd59d54,.29),
    bronze:metal(0xad6632),wood:timber(0x8d4c23),walnut:timber(0x492517),coal:mat(0x1c1d24,.19,.9),
    enamel:mat(0x244341,.17,.28),leather:mat(0x693421,.048,.72,{bumpMap:pits,bumpScale:.022}),
    cream:mat(0xf8ead0,.1,.4),ruby:mat(0x9a2012,.12,.37)};
  const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,32,22);
  function group(parent=main,x=0,y=0,z=0){
    const obj=new T.Group();obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function mesh(parent,mat,geometry,x=0,y=0,z=0) {
    const obj=new T.Mesh(geometry,mat);
    obj.castShadow=!mat.transparent;obj.receiveShadow=true;
    obj.position.set(x,y,z);parent.add(obj);return obj;
  }
  function box(parent,mat,x,y,z,w,h,d,r=0) {
    if(r) {
      const shape=new T.Shape();
      const a=w/2-r,b=h/2-r;
      shape.moveTo(-a,-b);shape.lineTo(a,-b);shape.lineTo(a,b);shape.lineTo(-a,b);shape.closePath();
      const geo=new T.ExtrudeGeometry(shape,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelSegments:3,bevelThickness:r,bevelSize:r});
      geo.center();
      return mesh(parent,mat,geo,x,y,z);
    }
    const obj=mesh(parent,mat,cube,x,y,z);obj.scale.set(w,h,d);
    return obj;
  }
  function oval(parent,material,x,y,z,w,h=w,d=w) {
    const obj=mesh(parent,material,sphere,x,y,z);
    obj.scale.set(w,h,d);return obj;
  }
  function cylinder(parent,material,x,y,z,r,h,bottom=r,n=36){
    return mesh(parent,material,new T.CylinderGeometry(r,bottom,h,n),x,y,z);
  }
  function ring(parent,material,x,y,z,r,t,arc=2*Math.PI) {
    const obj=mesh(parent,material,new T.TorusGeometry(r,t,10,56,arc),x,y,z);
    obj.rotation.x=Math.PI/2;
    return obj;
  }
  function path(parent,material,points,r,sides=9) {
    const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)));
    return mesh(parent,material,new T.TubeGeometry(curve,points.length*6,r,sides,false));
  }
  function lathe(parent,material,x,y,z,profile,segments=56) {
    const pts=profile.map(([r,y])=>new T.Vector2(r,y));
    return mesh(parent,material,new T.LatheGeometry(pts,segments),x,y,z);
  }
  function vase(parent,material,x,y,z,profile,thickness=.043) {
    const outline=profile.concat(profile.slice().reverse().map(([r,y])=>[Math.max(.001,r-thickness),Math.max(.08,y)]));
    return lathe(parent,material,x,y,z,[[.001,0],...outline,[.001,.09]]);
  }
  function bolts(parent,r,y,count=8,material=m.brass) {
    for(let k=0;k<count;k++){
      const a=2*Math.PI*k/count;
      cylinder(parent,material,Math.cos(a)*r,y,Math.sin(a)*r,.041,.048,.041,6);
    }
  }
  function pedestal(parent,x,z,r,material=m.walnut){
    const stand=group(parent,x,0,z);
    lathe(stand,material,0,0,0,[[0,0],[r,0],[r,.074],[r*.93,.13],[r*.88,.175],[r*.98,.21],[r*.98,.255],[0,.255]]);
    ring(stand,m.brass,0,.12,0,r*.948,.019);
    ring(stand,m.brass,0,.221,0,r*.98,.013);
    return stand;
  }
  const shadowTex=new Uint8Array(64*64*4);
  for(let i=0;i<4096;i++){
    const r=Math.hypot(i%64-32,Math.floor(i/64)-32)/32;
    shadowTex[i*4+3]=255*Math.max(0,1-r*r)**2;
  }
  const shadowMap=new T.DataTexture(shadowTex,64,64);shadowMap.magFilter=T.LinearFilter;shadowMap.needsUpdate=true;
  function contact(parent,x,y,z,w,d,opacity=.63){
    const obj=mesh(parent,new T.MeshBasicMaterial({map:shadowMap,transparent:true,opacity,depthWrite:false}),
      new T.PlaneGeometry(w,d),x,y+.004,z);
    obj.rotation.x=-Math.PI/2;obj.receiveShadow=false;return obj;
  }
  function heat(material,value){
    const k=Stage.clamp(value);
    material.color.copy(color(0x373842)).lerp(color(0xc13b0b),k);
    material.emissive.setRGB(1,.086+.43*k*k,.009+.17*k*k*k).multiplyScalar(k*k*1.48);
    material.roughness=.43+.32*k;
  }
  return {T,main,reduced,group,mesh,box,oval,cylinder,ring,path,lathe,vase,bolts,pedestal,
    contact,mat,metal,timber,m,color,v,heat,random};
}
