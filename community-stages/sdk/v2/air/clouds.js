"use strict";

function cloudBank(k,items) {
  const {T}=k;
  const material=new T.MeshBasicMaterial({map:k.texture(cumulusMap),transparent:true,depthWrite:false,
    opacity:.964,side:T.DoubleSide});
  items.sort((a,b)=>b[2]-a[2]);
  const layer=k.instances(new T.PlaneGeometry(1,1),material,items);
  layer.castShadow=false;
  return layer;
}

function skybanks(k,distance,y=-8) {
  const items=[];
  for(let j=0;j<distance*.316+32;j++){
    const side=k.random()>.5?1:-1;
    const x=side*k.range(18,112),z=k.range(-18,distance+84);
    const w=k.range(15,63);
    items.push([x,y+k.range(-9,3),z,w,w*k.range(.391,.735),1,k.random()>.6?0xfbe5df:0xffffff]);
  }
  return cloudBank(k,items);
}
