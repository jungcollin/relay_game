"use strict";

function relic(k,parent,type=1){
  const {m,group,box,cylinder,ring,path,lathe,vase}=k;
  const g=group(parent);
  if(type===0){
    vase(g,m.bronze,0,0,0,[[.163,0],[.076,.154],[.232,.333],[.273,.549],[.142,.66],[.118,.815],[.162,.841]]);
    ring(g,m.brass,0,.568,0,.265,.026);
    ring(g,m.brass,0,.842,0,.159,.027);
    for(const d of [-1,1])path(g,m.brass,[[d*.118,.764,0],[d*.284,.772,0],[d*.31,.63,0],[d*.252,.556,0]],.034);
  }else if(type===1){
    box(g,m.walnut,0,.233,0,.916,.469,.61,.036);
    const lid=group(g,0,.447,-.291);
    lathe(lid,m.wood,0,0,.289,[[0,-.454],[.286,-.454],[.286,.454],[0,.454]],24).rotation.z=Math.PI/2;
    for(const d of [-1,1]){
      box(g,m.brass,0,.248,d*.305,.927,.062,.023);
      box(g,m.brass,d*.332,.232,0,.086,.476,.633);
      cylinder(lid,m.brass,d*.332,0,.289,.31,.086).rotation.z=Math.PI/2;
    }
    box(g,m.brass,0,.456,.326,.182,.227,.049,.014);
    cylinder(g,m.iron,0,.468,.354,.043,.019).rotation.x=Math.PI/2;
    g.userData.lid=lid;
  }else{
    box(g,m.wood,0,.246,0,.723,.298,.4);
    lathe(g,m.iron,0,.431,0,[[0,-.672],[.203,-.571],[.193,-.27],[.154,.623],[.175,.662],[.163,.743],[.111,.743],[.106,.524],[0,.524]]).rotation.z=-1.303;
    for(const d of [-1,1])for(const e of [-1,1])
      cylinder(g,m.bronze,d*.257,.136,e*.227,.138,.066).rotation.x=Math.PI/2;
  }
  return g;
}
