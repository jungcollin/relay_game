"use strict";

function barn(k,x,z,tint=0xb73d29){
  const {group,box,m,main,triangles}=k;
  const p=group(main,x,0,-z);
  const walls=k.haze(k.timber(tint)),beams=k.haze(k.timber(0xffebab)),roof=k.haze(k.metal(0x445556));
  box(p,walls,0,1.723,0,6.777,3.466,5.547);
  triangles(p,walls,[[-3.49,3.46,2.775],[3.49,3.46,2.775],[0,5.541,2.775]],[[0,1,2]]);
  for(let n=-8;n<=8;n++)box(p,walls,n*.388,1.743,2.784,.062,3.449,.061);
  for(const d of [-1,1]){
    box(p,roof,1.859*d,4.427,0,4.544,.224,6.166).rotation.z=-d*.56;
    box(p,beams,d*3.334,1.747,2.851,.161,3.563,.176);
    box(p,beams,d*1.837,4.448,3.067,4.596,.198,.131).rotation.z=-d*.56;
    box(p,beams,d*1.231,1.347,2.899,.153,2.728,.155);
    box(p,beams,d*2.337,1.671,2.897,1.418,1.479,.177);
    box(p,m.enamel,d*2.337,1.671,3.017,1.209,1.274,.1);
    box(p,beams,d*2.337,1.671,3.073,.083,1.287,.09);
    box(p,beams,d*2.337,1.671,3.073,1.217,.077,.09);
    box(p,m.wood,d*.57,1.345,2.863,1.113,2.643,.067);
    box(p,beams,d*.57,1.345,2.946,2.871,.117,.102).rotation.z=-d*1.167;
  }
  box(p,beams,0,3.389,2.898,6.714,.162,.149);
  box(p,beams,0,2.697,2.955,2.626,.13,.176);
  return p;
}
