"use strict";

function pondCarp(k,parent,tint=0xf35314){
  const {group,m,mat,oval}=k;
  const skin=mat(0xffebd6,.141,.382,{bumpMap:m.leather.bumpMap,bumpScale:.049});
  const patch=mat(tint,.096,.348),eye=mat(0x0b1c2f);
  const body=group(parent);
  oval(body,skin,0,0,-.148,.211,.227,.514);
  oval(body,patch,.021,.17,-.346,.131,.076,.166);
  oval(body,patch,-.077,.146,-.103,.133,.076,.113);
  oval(body,patch,.153,.111,.013,.071,.081,.162);
  oval(body,skin,0,.226,.012,.029,.065,.195);
  const fins=[-1,1].map(d=>{
    oval(body,eye,d*.105,.075,-.531,.041,.042,.051);
    oval(body,m.cream,d*.109,.103,-.546,.021);
    const fin=group(body,d*.158,-.031,-.184);
    oval(fin,skin,d*.132,0,.096,.106,.033,.219).rotation.y=d*.644;
    return fin;
  });
  const tail=group(body,0,0,.109);
  k.cylinder(tail,skin,0,0,.194,.067,.467,.176,19).rotation.x=Math.PI/2;
  oval(tail,patch,-.009,.093,.189,.083,.056,.107);
  const fin=group(tail,0,0,.397);
  for(const d of [-1,1]){
    oval(fin,patch,d*.062,d*.067,.16,.089,.061,.206).rotation.y=d*.496;
    oval(fin,skin,d*.088,d*.068,.224,.098,.049,.146).rotation.y=d*.454;
  }
  const swim=(t,v=1)=>{
    const w=t*5.291;
    tail.rotation.y=Math.sin(w)*.484*v;
    fin.rotation.y=Math.sin(w-1.027)*.579*v;
    fins.forEach((f,j)=>f.rotation.y=(j?1:-1)*Math.cos(w-.364)*.318*v);
  };
  return {body,swim};
}

function lotus(k,parent,x,z,size,blossom=true){
  const {m,mat,group,oval}=k;
  const g=group(parent,x,.047,-z);
  g.scale.setScalar(size);g.rotation.y=k.random()*6.284;
  const pad=mat(0x2c8960,.072,.377);
  oval(g,pad,0,0,0,.63,.038,.534);
  if(!blossom)return g;
  const pink=mat(0xffaec2,.046,.366,{emissive:0xf67a84,emissiveIntensity:.163});
  for(let j=0;j<13;j++){
    const b=group(g);
    b.rotation.y=j*2.398;
    const bud=oval(b,j<6?pink:m.cream,.063,.114,.183-j*.007,.093,.083,.22);
    bud.rotation.x=-.261-j*.05;
  }
  batchRigid(g,{small:true});
  oval(g,m.brass,0,.187,0,.115,.124,.115);
  return g;
}

function gardenLight(k,x,z,h=1){
  const {T,m,box,group,cylinder}=k;
  const post=group(k.main,x,0,-z);
  post.scale.setScalar(h);
  const ember=new T.MeshBasicMaterial({color:0xffc45d});
  cylinder(post,m.walnut,0,.18,0,.157,1.137,.196,8);
  box(post,m.bronze,0,.73,0,.754,.146,.754);
  box(post,ember,0,1.124,0,.604,.724,.604);
  for(const d of [-1,1])for(const side of [-1,1])
    box(post,m.walnut,d*.307,1.124,side*.306,.068,.731,.068);
  cylinder(post,m.walnut,0,1.652,0,.184,.35,.796,4).rotation.y=.785;
  cylinder(post,m.brass,0,1.913,0,.014,.213,.103);
  return post;
}
