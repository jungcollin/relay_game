"use strict";

function mountainHut(k,terrain,x,y,z,size=1){
  const {group,box,cylinder,rod,m,mat}=k;
  const wall=mat(0xab3524,.09,.643),screen=new k.T.MeshBasicMaterial({color:0xffd363});
  const house=group(k.main,x,y,-z);house.scale.setScalar(size);
  box(house,m.walnut,0,.059,0,5.735,.382,4.721);
  for(let j=0;j<12;j++)box(house,wall,0,.336+j*.227,0,5.131,.219,4.121,.033);
  box(house,m.walnut,0,1.061,2.149,1.15,2.132,.126);
  box(house,screen,0,1.509,2.221,.794,.818,.054);
  for(const d of [-1,1]){
    const roof=group(house,d*1.457,3.416,0);roof.rotation.z=-d*.456;
    box(roof,m.iron,0,0,0,3.42,.217,4.938,.026);
    box(roof,terrain.snow,0,.196,.041,3.49,.261,5.043,.086);
    box(house,m.cream,2.461*d,1.526,2.119,.121,2.636,.181);
    const pane=group(house,d*1.758,1.762,2.162);
    box(pane,m.walnut,0,0,0,1.097,1.165,.224);
    box(pane,screen,0,0,.111,.963,1.029,.099);
    box(pane,m.walnut,0,0,.181,.074,1.013,.097);
    box(pane,m.walnut,0,0,.181,.958,.062,.097);
    rod(house,m.cream,[0,4.033,2.495],[d*2.956,2.624,2.495],.066);
  }
  for(let j=0;j<7;j++)box(house,m.walnut,0,2.983+j*.161,0,4.85-j*.663,.168,4.14);
  cylinder(house,m.iron,-1.879,3.85,-1.071,.241,1.873);
  cylinder(house,m.steel,-1.879,4.804,-1.071,.367,.136);
  return house;
}
