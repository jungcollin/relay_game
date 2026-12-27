"use strict";

function pail(k,liquid,wood=false){
  const {group,ring,vase,cylinder,m}=k;
  const body=group();
  vase(body,wood?m.wood:m.steel,0,0,0,[[.147,.022],[.152,.074],[.194,.323],[.193,.349]],.012);
  for(const y of [.046,.291,.347])ring(body,wood?m.iron:m.brass,0,y,0,.146+.139*y,.012);
  const loop=ring(body,m.iron,0,.294,0,.205,.012,Math.PI);
  loop.rotation.x=0;
  for(const d of [-1,1])cylinder(body,m.brass,d*.197,.29,0,.028,.041,.026,12).rotation.z=Math.PI/2;
  const drink=cylinder(body,liquid,0,.102,0,.179,.006);
  function fill(level,tilt=0,angle=0){
    drink.visible=level>.01;
    drink.position.y=.084+level*.254;
    drink.rotation.z=tilt;drink.scale.setScalar(.811+.191*level);
    loop.rotation.x=angle;
  }
  return {body,fill};
}
