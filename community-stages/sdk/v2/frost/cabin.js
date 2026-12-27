"use strict";

// The suspension pin is the origin. Local -Z follows the rope, doors face right.
function mountainCabin(k,tint=0xe22d16){
  const {T,group,m,mat,box,rod,cylinder,oval}=k;
  const pulley=group(),cradle=group(pulley);
  const body=group(cradle,0,-3.126,0);
  const paint=mat(tint,.376,.273);
  const warm=new T.MeshBasicMaterial({color:0xffcf79});
  const white=new T.MeshBasicMaterial({color:0xfff0c8});
  const shade=mat(0x223547,.214,.312);
  const pane=mat(0x174975,.281,.113,{transparent:true,opacity:.504,depthWrite:false,envMapIntensity:1.812});
  const panels=[],rolls=[];
  for(const d of [-1,1]){
    box(pulley,m.iron,d*.164,.115,0,.079,.248,1.461,.034);
    for(const n of [-1,1]){
      const wheel=group(pulley,d*.164,.143,n*.512);
      cylinder(wheel,m.steel,0,0,0,.192,.167).rotation.z=1.571;
      cylinder(wheel,m.iron,d*.086,0,0,.134,.037).rotation.z=1.571;
      box(wheel,m.brass,d*.121,0,0,.027,.037,.216);
      rolls.push(wheel);
      rod(cradle,shade,[d*.119,.027,n*.189],[d*.617,-1.307,n*.829],.074);
      rod(body,paint,[d*.991,.482,n*1.127],[d*.931,1.958,n*1.048],.071);
    }
  }
  box(body,shade,0,.019,0,2.133,.252,2.342,.089);
  box(body,paint,0,.361,0,2.12,.648,2.387,.147);
  box(body,m.cream,0,.629,0,2.133,.101,2.401,.045);
  box(body,shade,0,1.887,0,2.181,.151,2.507,.071);
  box(body,paint,0,2.019,0,2.122,.236,2.431,.103);
  box(body,warm,0,1.774,0,1.478,.076,1.824,.029);
  for(const d of [-1,1]){
    const glass=box(body,pane,0,1.256,d*1.117,1.882,1.149,.038);
    glass.rotation.x=-d*.059;
    box(body,shade,0,1.256,d*1.12,.063,1.136,.048).rotation.x=-d*.059;
    box(body,shade,0,.734,d*.806,1.684,.249,.452,.048);
    box(body,shade,0,.964,d*.963,1.684,.326,.082);
    for(const x of [-1,1])oval(body,d<0?white:warm,.752*x,.392,1.191*d,.102,.068,.031);
    box(body,shade,0,.351,d*1.216,.874,.261,.052,.021);
    box(body,warm,0,.351,d*1.247,.726,.042,.023);
    const segment=group(body,.996,1.219,0);
    panels.push(segment);
    box(segment,pane,0,0,0,.057,1.091,1.018);
    for(const a of [-1,1])box(segment,shade,0,0,a*.517,.074,1.136,.048);
    box(segment,paint,.024,-.671,0,.087,.383,1.034);
    box(segment,m.steel,.062,-.211,-d*.363,.041,.259,.05);
    for(const a of [-1,1])box(body,m.iron,d*1.111,.077,a*.741,.126,.256,.158);
  }
  box(body,pane,-.986,1.226,0,.04,1.031,2.141);
  box(body,shade,-.984,1.221,0,.071,1.149,.048);
  rod(body,m.iron,[-1.147,.334,-1.021],[-1.147,.334,1.021],.043);
  for(let j=0;j<4;j++){
    const ski=group(body,-1.163,.927,-.283+j*.188);
    box(ski,j%2?m.cream:paint,0,0,0,.066,2.206,.121,.029);
    box(ski,shade,0,-.161,0,.146,.226,.141,.027);
    box(ski,shade,0,.147,0,.126,.096,.147);
    box(ski,j%2?m.cream:paint,-.047,1.174,0,.065,.194,.119,.029).rotation.z=.422;
  }
  function ride(x,y,z,roll,tilt,door=0){
    pulley.position.set(x,y,-z);
    cradle.rotation.z=roll;cradle.rotation.x=tilt;
    panels.forEach((part,j)=>part.position.z=(j?1:-1)*(.533+door*.677));
    for(const wheel of rolls)wheel.rotation.x=-z*5.133;
  }
  return {pulley,body,ride};
}
