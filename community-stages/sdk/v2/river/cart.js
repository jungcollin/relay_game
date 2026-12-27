"use strict";

function cartWheel(k,parent,x,y,z,r=.437){
  const {group,box,ring,cylinder,m}=k;
  const p=group(parent,x,y,z);
  p.scale.setScalar(r);
  ring(p,m.iron,0,0,0,.927,.073).rotation.set(0,Math.PI/2,0);
  ring(p,m.walnut,0,0,0,.795,.132).rotation.set(0,Math.PI/2,0);
  cylinder(p,m.brass,0,0,0,.221,.479,.239,10).rotation.z=Math.PI/2;
  for(let j=0;j<5;j++)box(p,m.wood,0,0,0,.155,1.557,.091).rotation.x=j*Math.PI/5;
  return p;
}

function farmCart(k,tint=0x257868,loads=3){
  const {group,box,oval,cylinder,ring,m}=k;
  const body=group(),wheels=[];
  const paint=k.timber(tint),bag=k.timber(0xe4b96f);
  box(body,m.walnut,0,.665,0,1.382,.178,2.043);
  for(const d of [-1,1]){
    cylinder(body,m.iron,0,.436,d*.645,.097,1.821).rotation.z=Math.PI*.5;
    for(const e of [-1,1]){
      wheels.push(cartWheel(k,body,.813*d,.437,e*.645));
      box(body,m.wood,d*.643,.993,e*.946,.117,.843,.141);
    }
    for(let j=0;j<3;j++){
      box(body,paint,d*.647,.811+j*.215,0,.092,.197,1.866);
      box(body,paint,0,.811+j*.215,d*.991,1.267,.197,.089);
    }
  }
  for(let n=0;n<loads;n++){
    const sack=group(body,n>1?0:n?.318:-.318,n>1?1.569:1.174,n>1?.206:-.129);
    sack.rotation.x=n>1?-1.392:-.513;
    sack.rotation.z=n%2?-.178:.164;
    oval(sack,bag,0,0,0,.347,.669,.462);
    ring(sack,m.leather,0,.633,0,.124,.034);
    cylinder(sack,bag,0,.723,0,.189,.156,.091,12);
  }
  k.contact(body,0,.031,0,2.827,3.724);
  return {body,roll:distance=>wheels.forEach(p=>p.rotation.x=-distance/.437)};
}
