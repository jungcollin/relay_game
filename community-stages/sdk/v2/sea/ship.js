"use strict";

function wheelhouse(k,parent,x,y,z,width=2.5,paint=k.m.cream){
  const {T,box,group,mat,m,rod,cylinder,oval}=k;
  const house=group(parent,x,y,z);
  house.scale.setScalar(width/2.5);
  const glass=mat(0x10345c,.427,.165,{envMapIntensity:1.922});
  const top=mat(0x202d39,.381,.421);
  box(house,paint,0,.584,0,2.216,1.172,1.847,.039);
  box(house,glass,0,1.643,0,2.397,.974,1.978,.096);
  box(house,paint,0,2.178,0,2.604,.178,2.135,.042);
  box(house,top,0,2.291,0,2.531,.059,2.124);
  for(const d of [-1,1]){
    for(let n=-2;n<=2;n++)box(house,paint,n*.549,1.636,.986*d,.084,.937,.074);
    for(let n=-1;n<=1;n++)box(house,paint,1.187*d,1.674,n*.866,.089,1.076,.072);
    box(house,top,0,1.142,1.016*d,2.407,.091,.187);
    box(house,paint,d*.287,.64,d*.94,.721,1.017,.073);
    cylinder(house,m.steel,d*.294,.757,.993*d,.129,.066).rotation.x=Math.PI/2;
    cylinder(house,glass,d*.294,.757,1.032*d,.087,.055).rotation.x=Math.PI/2;
    const lamp=new T.MeshBasicMaterial({color:d>0?0x23ff85:0xff371d});
    oval(house,lamp,1.187*d,2.382,0,.092);
    rod(house,m.iron,[.906*d,2.268,.518],[.906*d,3.498,.518],.016);
  }
  cylinder(house,m.cream,0,2.364,-.569,.231,.219);
  cylinder(house,m.iron,0,3.397,.381,.048,2.496,.122);
  for(let a=0;a<3;a++){
    const y=2.888+a*.534,w=1.164-.334*a;
    box(house,paint,0,y,.381,w*2,.056,.082);
    rod(house,m.steel,[-w,y,.381],[0,y+.378,.381],.014);
    rod(house,m.steel,[w,y,.381],[0,y+.378,.381],.014);
  }
  const radar=group(house,0,4.588,.381);
  box(radar,m.cream,0,0,0,1.663,.104,.125,.034);
  return radar;
}

function railing(k,parent,points,top=.61,paint=k.m.cream){
  for(const [x,y,z] of points)k.rod(parent,paint,[x,y,z],[x,y+top,z],.024);
  for(const u of [.49,1])k.path(parent,paint,points.map(([x,y,z])=>[x,y+top*u,z]),u===1?.028:.019);
}

function winch(k,parent,x,y,z,paint=k.m.ruby){
  const b=k.group(parent,x,y,z);
  k.box(b,k.m.iron,0,.063,0,1.164,.137,.767);
  for(const d of [-1,1]){
    k.box(b,paint,d*.482,.247,0,.097,.421,.56,.036);
    k.cylinder(b,paint,d*.398,.443,0,.386,.107).rotation.z=Math.PI/2;
  }
  const roll=k.group(b,0,.443,0);
  k.cylinder(roll,k.m.walnut,0,0,0,.273,1.182).rotation.z=Math.PI/2;
  for(let n=-5;n<=5;n++)k.ring(roll,k.m.cream,n*.059,0,0,.296,.03).rotation.z=Math.PI/2;
  return roll;
}
