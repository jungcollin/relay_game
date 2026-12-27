"use strict";

function beaconKit(k){
  const {T,m,group,mesh,mat,cylinder,ring}=k;
  const wall=new T.BoxGeometry(.395,.291,.341);
  const map=k.texture(graniteMap);
  const granite=mat(0xc2ac9b,.084,.767,{map,bumpMap:map,bumpScale:.089});
  const char=mat(0x361f17,.02,.967),rock=new T.IcosahedronGeometry(1,1);
  const stones=[];
  for(let j=0;j<6;j++){
    const radius=1.089-j*.055;
    for(let i=0;i<16;i++){
      const a=(i+j*.5)*Math.PI/8;
      if(j<3&&Math.cos(a)>.92)continue;
      stones.push([Math.sin(a)*radius,.152+.304*j,-Math.cos(a)*radius,radius*.985,.977,1,new T.Color().setScalar(k.range(.689,1.174)),a]);
    }
  }
  return (parent,x,y,z,scale=1)=>{
    const root=group(parent,x,y,z);
    root.scale.setScalar(scale);
    const blocks=k.instances(wall,granite,stones,true);
    root.add(blocks);
    for(const [y,r] of [[1.117,1.098],[1.681,1.012],[1.816,.912]])ring(root,m.iron,0,y,0,r,.058);
    cylinder(root,char,0,1.579,0,.798,.307);
    cylinder(root,char,0,.373,0,.826,.747);
    const pile=group(root,0,1.764,0);
    const wood=cylinder(pile,m.walnut,0,-.092,0,.178,1.343,.172,8);
    wood.rotation.z=1.493;
    for(let j=0;j<7;j++){
      const a=j*2.4;
      mesh(pile,char,rock,.492*Math.cos(a),-.046,.492*Math.sin(a)).scale.set(.27,.143,.196);
    }
    const alight=blaze(k,pile,1.509,2.178);
    const grate=group(root,0,.214,.891);
    const coals=blaze(k,grate,.746,.642);
    return {root,fire:(t,power,wind=0)=>{
      alight(t,power,wind);
      coals(t,power?1:0,wind*.34);
    }};
  };
}
