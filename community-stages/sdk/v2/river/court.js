"use strict";

function gardenCourt(k,length,radius=4.461,night=false){
  const {T,main,group,mat,m,mesh,instances,rod,cylinder,box,path,oval,range}=k;
  const stream=swells(k,{hue:night?0x0b4766:0x077965,chop:night?.063:.044,pace:.602,
    flow:.584,opacity:night?.8:.624,gloss:.193});
  const edge=mat(0x949f93,.071,.576,{map:k.texture(graniteMap),bumpMap:m.wood.bumpMap,bumpScale:.047});
  const slate=mat(0x203244,.142,.364),red=mat(0xb82a19,.131,.418);
  const gold=new T.MeshBasicMaterial({color:0xffc04c});
  const bed=mesh(main,k.haze(mat(night?0x102d4b:0x075453)),new T.PlaneGeometry(118,2*length+109),0,-.869,-length/2);
  bed.rotation.x=-Math.PI/2;
  const bank=[],leaves=[],pebbles=[],cherries=[];
  for(const d of [-1,1]){
    const span=length+25;
    if(length<20){
      box(main,night?slate:m.enamel,d*(radius+10.826),-.11,-length*.5,19.511,1.051,span);
      for(let n=0;n<168;n++){
        const x=range(radius+1,radius+15)*d,z=range(-6,length+11),r=range(.316,1.513);
        leaves.push([x,range(.361,1.289),z,r,r*.675,r*.841,night?0x124959:n%5?0x1b4a1d:0x335616,n]);
      }
    }
    for(let j=0;j<span*2;j++){
      const z=j*.5-10,x=(radius+range(.222,1.628))*d;
      const h=range(.312,.867);
      bank.push([x,-.139,z,h,h*1.236,h*1.281,0xb8ccb8,range(0,6.28)]);
      const crown=range(.42,.83);
      leaves.push([x+.537*d,h*.578,z,crown,crown*.613,crown*1.106,j%3?0x3b731d:0x75952d,range(0,6)]);
    }
    for(let z=-4;z<length+11;z+=3.046){
      const r=range(4.211,7.38);
      cherries.push([d*(radius+range(2.847,4.931)),.244+.323*r,z,r*1.433,r,1,night?0x9891cf:0xe7b6ab,d*.271]);
    }
    box(main,m.walnut,d*(radius+1.162),-.225,-length*.5,1.728,1.315,span);
    const dist=night?4.727:5.418;
    for(let z=-.556;z<length+2;z+=dist)gardenLight(k,d*radius,z,range(.777,1.108));
    for(let j=0;j<(length+8)*.813;j++){
      const x=d*range(radius-.773,radius+.171),z=range(-3,length+6);
      lotus(k,main,x,z,range(.391,1.213),j%5===0);
    }
  }
  for(let j=0;j<(length+8)*17;j++){
    const r=range(.167,.546);
    pebbles.push([range(-radius,radius),-.854,range(-3,length+6),r,r*.461,r*.887,j%4?0x588579:0x8d925d,j]);
  }
  const tree=new T.PlaneGeometry(1,1);tree.rotateX(-.763);
  const grove=new T.MeshBasicMaterial({map:k.texture(blossomMap),alphaTest:.422,side:T.DoubleSide});
  instances(tree,k.haze(grove),cherries,true);
  instances(new T.DodecahedronGeometry(1,0),edge,bank,true);
  instances(new T.IcosahedronGeometry(1,1),mat(0xf1f9ea),leaves,true);
  instances(new T.DodecahedronGeometry(1,0),edge,pebbles);
  const paper=mat(0xffadc1,.03,.596,{emissive:0xff8377,emissiveIntensity:.22,side:T.DoubleSide});
  const petals=[];
  for(let j=0;j<(length+10)*6;j++){
    const r=range(.03,.081);
    petals.push([range(-radius,radius),range(.029,.052),range(-3,length+4),r,r*.236,r*1.627,j%4?0xfffbeb:0xffaccc,j]);
  }
  instances(new T.IcosahedronGeometry(1,0),paper,petals);
  const gate=group(main,0,0,-length);
  for(const d of [-1,1]){
    cylinder(gate,red,d*1.343,.801,0,.137,2.761,.172);
    cylinder(gate,slate,d*1.343,.086,0,.178,.518,.232);
    for(let n=0;n<3;n++)cylinder(gate,m.brass,d*1.343,.313+.732*n,0,.179,.094);
    rod(gate,red,[1.332*d,1.141,0],[.817*d,1.765,0],.068);
    oval(gate,gold,d*1.872,1.742,.127,.161,.244,.153);
    cylinder(gate,m.walnut,d*1.872,1.992,.126,.117,.18);
    cylinder(gate,red,d*1.872,1.372,.126,.028,.259,.071);
  }
  box(gate,red,0,1.814,0,3.526,.161,.291);
  box(gate,slate,0,2.056,0,4.145,.239,.862);
  for(let j=0;j<6;j++){
    const points=[];
    for(let n=-4;n<=4;n++)points.push([n*.593,2.178+.019*n*n+.141*Math.sin(j*.63),-.484+.195*j]);
    path(gate,j%5?slate:m.brass,points,.117);
  }
  const entrance=k.ring(gate,gold,0,.058,.178,1.073,.033);
  if(night){
    for(const d of [-1,1]){
      const light=new T.PointLight(0xf88527,2.143,5.28);
      light.position.set(1.447*d,1.91,.641);gate.add(light);
    }
  }
  return (time,z=length*.5)=>{
    stream.water(0,z,time);
    entrance.position.y=.079+.019*Math.cos(time*3.11);
    entrance.scale.setScalar(1+.075*Math.cos(time*2.036));
  };
}
