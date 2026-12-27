"use strict";

function lacquerTable(k){
  const {main,box,m,mat,ring,contact}=k;
  const vermilion=mat(0xbb2516,.088,.25),ink=mat(0x281613,.16,.25);
  box(main,ink,0,-.341,.5,13,.62,6,.12);
  box(main,vermilion,0,-.246,.5,13.04,.078,6.022,.031);
  box(main,m.brass,0,-.183,.5,13.04,.029,6.035,.014);
  box(main,k.timber(0x79402a),0,-.058,.5,12.812,.116,5.86,.038);
  for(const r of [1.254,1.301])ring(main,m.brass,0,.001,0,r,.014);
  contact(main,0,.007,0,3.412,2.357,.829);
  return {vermilion,ink};
}
