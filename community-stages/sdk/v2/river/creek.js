"use strict";

function creek(k,{width=7,length=36,pace=-.873,chop=.137,hue=0x067987}={}){
  const {T,instances,mat,range}=k;
  const water=swells(k,{chop,hue,pace:1.137,flow:pace,gloss:.204});
  const rocks=[],soil=[],spruce=[],moss=[],rushes=[];
  const stone=k.haze(mat(0x97a19c,.049,.648,{map:k.texture(graniteMap)}));
  const soilMat=k.haze(mat(0x5e8946,.013,.817,{bumpMap:k.m.wood.bumpMap,bumpScale:.02}));
  const extent=length+54;
  for(const d of [-1,1]){
    for(let n=0;n<extent*3;n++){
      const z=range(-27,extent);
      const edge=width+.691*Math.sin(.664*z)+.381*Math.cos(.377*z);
      const x=(edge+range(.122,2.013))*d,y=range(-.164,.303),r=range(.143,1.162);
      rocks.push([x,y,z,r,r*.872,r*1.311,n%5?0xdfdcbb:0xb09d86,r]);
      moss.push([x+.066*d,y+.591*r,z,.813*r,.416*r,r,0xcade81,r]);
      if(n%4)for(let j=0;j<3;j++){
        const size=range(.367,1.279);
        rushes.push([x-d*range(.093,.673),.432*size,z+j*.128,.061,size,.091,j%2?0xa3ba5a:0x4b862d,range(-.66,.31),range(-.581,.593)]);
      }
    }
    for(let j=0;j<(extent+28)/2;j++){
      const z=2*j-27;
      soil.push([d*(width+9.713),-.671,z,10.18,range(1.696,3.136),5.617,0xf2ffce,.11*Math.cos(z)]);
      for(let n=0;n<3;n++){
        const x=d*(width+range(2.436,15.614));
        const h=range(3.814,14.817);
        for(const a of [0,1.571])spruce.push([x,.451*h+.741,z+range(-1,1),.649*h,h,1,n%2?0xb3c88a:0xbacfce,n*.37+a]);
      }
    }
  }
  instances(new T.DodecahedronGeometry(1,0),stone,rocks,true);
  instances(new T.IcosahedronGeometry(1,1),soilMat,soil);
  instances(new T.DodecahedronGeometry(1,0),soilMat,moss,true);
  instances(new T.ConeGeometry(1,1,4),k.haze(mat(0xffffff)),rushes);
  const tree=new T.MeshBasicMaterial({map:k.texture(pineMap),alphaTest:.409,side:T.DoubleSide});
  instances(new T.PlaneGeometry(1,1),k.haze(tree),spruce,true);
  return water;
}
