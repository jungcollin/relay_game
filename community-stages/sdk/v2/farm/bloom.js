"use strict";

function fieldBloom(k,hue,star=false,small=false){
  const {body,part}=athleteRig();
  const grains=[];
  const corolla=part(({pad,seam})=>{
    const petals=star?11:7;
    for(let n=0;n<petals;n++){
      const a=2*Math.PI*n/petals,x=Math.cos(a),y=Math.sin(a);
      pad(hue,.476*x,.476*y,.046,.425,star?.17:.257,.105,a);
      pad(hue,.364*x,.364*y,.13,.248,.111,.091,a);
      seam(0xffdfcd,[[.171*x,.171*y,.155],[.429*x,.429*y,.217],[.657*x,.657*y,.144]],.012);
    }
    pad(0xc97913,0,0,.177,.347,.347,.183);
    for(let n=0;n<37;n++){
      const a=n*2.4,r=Math.sqrt(n/37);
      const tint=n%3?0xffca20:0xffeb82,x=.316*r*Math.cos(a),y=.316*r*Math.sin(a),z=.371-.116*r*r;
      if(small)grains.push([x,y,-z,.052,.048,.043,tint]);
      else pad(tint,x,y,z,.052,.048,.043);
    }
  });
  if(small)corolla.add(k.instances(new k.T.SphereGeometry(1,8,6),k.mat(0xffffff),grains,true));
  part(({pad})=>{
    for(let n=0;n<5;n++){
      const a=n*1.669;
      pad(n%2?0x529531:0x3c722c,.691*Math.cos(a),.687*Math.sin(a),-.148,.546,.222,.076,a);
    }
  });
  k.main.add(body);
  return {body,corolla};
}
