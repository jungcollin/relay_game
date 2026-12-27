"use strict";

function alpineTerrain(k){
  const {T,mat,main,instances,mesh,range}=k;
  const rocky=k.texture(graniteMap),snowy=k.texture(driftMap);
  const snow=k.haze(mat(0xb0bacc,.037,.682,{map:snowy,bumpMap:snowy,bumpScale:.058,envMapIntensity:.572}));
  const stone=k.haze(mat(0x9ba19f,.037,.864,{map:rocky,bumpMap:rocky,bumpScale:.113}));
  const trees=[],caps=[],rocks=[];
  function pine(x,y,z,h){
    const a=range(-.421,.432);
    for(let j=0;j<2;j++)trees.push([x,y+h*.438,z,.713*h,h,1,0xadc6d1,a+Math.PI/2*j]);
  }
  function boulder(x,y,z,r,h=r,d=r,ice=true){
    const theta=range(-.201,.296);
    rocks.push([x,y,z,r,h,d,0xced9e0,theta,theta*.453]);
    if(ice)caps.push([x,y+h*.713,z,r*.847,h*.344,d*.819,0xffffff,theta,theta*.487]);
  }
  function bake(){
    instances(new T.DodecahedronGeometry(1,0),stone,rocks,true);
    instances(new T.DodecahedronGeometry(1,0),snow,caps,true);
    if(trees.length){
      const fir=k.haze(new T.MeshBasicMaterial({map:k.texture(pineMap),alphaTest:.417,side:T.DoubleSide}));
      instances(new T.PlaneGeometry(1,1),fir,trees,true);
    }
  }
  function slope(floor,width,start,end,scale=1.316){
    const geo=new T.PlaneGeometry(width,end-start,Math.ceil(width/scale),Math.ceil((end-start)/scale));
    geo.rotateX(-Math.PI/2);
    const p=geo.attributes.position,uv=geo.attributes.uv;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),z=(end+start)*.5-p.getZ(j);
      p.setXYZ(j,x,floor(x,z),-z);
      uv.setXY(j,x/13.842,z/13.842);
    }
    geo.computeVertexNormals();
    return mesh(main,snow,geo);
  }
  return {pine,boulder,slope,bake,snow,stone};
}
