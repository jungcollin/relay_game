"use strict";

// The swimmer's back is +Y, gaze along -Z.
function freeDiver(k,tint=0xffab13,tanks=true){
  const {T,main,m,group,mat,oval,box,cylinder,rod,path}=k;
  const suit=mat(0x0a2237,.056,.481,{bumpMap:m.leather.bumpMap,bumpScale:.018});
  const rubber=mat(0x172635,.067,.376),stripe=mat(tint,.118,.329);
  const glass=mat(0x17678a,.561,.169,{envMapIntensity:2.274});
  const body=group();
  oval(body,suit,0,0,.018,.27,.196,.55);
  oval(body,suit,0,.018,-.613,.216,.223,.253);
  box(body,rubber,0,-.095,-.768,.398,.207,.194,.07);
  for(const d of [-1,1]){
    oval(body,glass,.099*d,-.104,-.856,.087,.082,.039);
    oval(body,stripe,.206*d,.091,-.106,.088,.107,.372);
    rod(body,rubber,[d*.187,.132,.323],[d*.187,-.153,.249],.05);
  }
  if(tanks){
    cylinder(body,m.steel,0,.268,-.038,.13,.692).rotation.x=-Math.PI/2;
    for(const d of [-1,1]){
      oval(body,stripe,0,.268,-.038+d*.33,.133,.132,.106);
      cylinder(body,rubber,0,.268,-.038+d*.187,.14,.076).rotation.x=-Math.PI/2;
    }
    path(body,rubber,[[0,.317,-.414],[.371,.269,-.438],[.327,-.146,-.588],[.121,-.211,-.728]],.026);
  }
  const limbs=[-1,1].map(d=>{
    const shoulder=group(body,d*.214,-.017,-.284);
    rod(shoulder,suit,[0,0,0],[d*.282,-.133,-.177],.092);
    oval(shoulder,stripe,d*.114,-.054,-.065,.116,.088,.119);
    const elbow=group(shoulder,d*.282,-.133,-.177);
    rod(elbow,rubber,[0,0,0],[d*.104,-.057,-.309],.076);
    oval(elbow,stripe,d*.107,-.064,-.366,.079,.051,.128);
    const thigh=group(body,d*.123,0,.369);
    rod(thigh,suit,[0,0,0],[d*.052,-.021,.446],.115);
    const knee=group(thigh,d*.052,-.021,.446);
    oval(knee,stripe,0,.001,.003,.109,.107,.102);
    rod(knee,suit,[0,0,.017],[0,0,.463],.089);
    const fin=group(knee,0,0,.413);
    box(fin,stripe,0,.021,.32,.256,.056,.614,.026);
    oval(fin,rubber,0,.038,.058,.107,.106,.182);
    for(const sign of [-1,1])rod(fin,rubber,[sign*.095,.052,.062],[sign*.131,.081,.596],.014);
    return {shoulder,elbow,thigh,knee,fin,d};
  });
  function swim(t,speed=1,reach=0){
    for(const {d,thigh,knee,fin,elbow,shoulder} of limbs){
      const phase=d*Math.sin(t*5.624);
      const kick=d*Math.cos(t*5.624);
      thigh.rotation.x=phase*.356*speed-.113;
      knee.rotation.x=-.325-kick*.362*speed;
      fin.rotation.x=.452+phase*.377;
      shoulder.rotation.y=d*(.336*reach-.34-.287*Math.sin(t*2.31)*speed);
      elbow.rotation.x=-.171+.131*Math.sin(t*3.774);
      elbow.rotation.y=d*(.439*reach+.133);
    }
  }
  return {body,swim};
}
