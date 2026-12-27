"use strict";

function packetBoat(k,tint=0xb51e0f,load=0){
  const {m,box,group,cylinder,ring,mat}=k;
  const boat=buildHull(k,[[-2.67,.627,-.433,.61],[-2.436,.784,-.493,.542],[-1.994,.874,-.537,.441],
    [1.71,.869,-.531,.441],[2.444,.631,-.484,.571],[2.839,.094,-.258,.674]],
    {color:tint,accent:0xffc04e,deck:m.walnut,flat:.677,rim:m.iron});
  const radar=wheelhouse(k,boat,0,.451,1.717,1.254);
  const lashing=mat(load%2?0xc74318:0x12658b,.181,.47);
  for(let j=0;j<2;j++){
    const z=.217-j*1.576;
    const cargo=group(boat,0,.437,z);
    box(cargo,lashing,0,.374,0,1.446,.762,1.527);
    for(let n=0;n<8;n++)box(cargo,lashing,0,.402,-.675+n*.189,1.524,.791,.063);
    for(const d of [-1,1])box(cargo,m.brass,0,.414,d*.461,1.552,.822,.042);
  }
  for(const d of [-1,1]){
    cylinder(boat,m.iron,d*.49,.727,-2.222,.097,.352);
    for(let j=0;j<3;j++)ring(boat,m.coal,d*.879,.273,-1.643+1.591*j,.22,.091).rotation.set(0,Math.PI/2,0);
  }
  return {boat,radar};
}

function wharfRow(k,y,z,length,start=0){
  const {main,group,box,mat,m,range,T}=k;
  const facade=[0xb75536,0xb0835f,0x71332a,0xb5a588,0x663833].map(h=>k.haze(mat(h,.025,.754,{bumpMap:m.wood.bumpMap,bumpScale:.027})));
  const roof=k.haze(k.timber(0x503229)),trim=k.haze(mat(0xded8bb));
  const glass=k.haze(mat(0x204050,.316,.153,{envMapIntensity:2.167}));
  const walls=[],sills=[];
  for(let j=0;j<length;j++){
    const x=start+j*4.423,w=range(3.837,4.364),n=Math.floor(range(2,5)),h=2.216*n+1.442;
    const b=group(main,x,y,z);
    box(b,facade[j%5],0,h*.5,0,w,h,4.112);
    for(const d of [-1,1]){
      box(b,roof,d*w*.241,h+.738,0,w*.71,.284,4.541).rotation.z=-d*.632;
      box(b,trim,w*.459*d,h*.5,2.076,.123,h,.122);
    }
    k.triangles(b,facade[j%5],[[-w*.485,h,2.054],[w*.485,h,2.054],[0,h+1.641,2.054]],[[0,1,2]]);
    box(b,trim,0,h-.066,2.088,w,.217,.163);
    box(b,m.walnut,0,.956,2.054,1.514,1.922,.117);
    for(let row=0;row<n;row++)for(let col=-1;col<=1;col++){
      const px=x+col*1.241,py=y+2.851+2.034*row;
      walls.push([px,py,-z-2.056,.756,1.299,.163]);
      sills.push([px,py-.717,-z-2.184,.958,.157,.327],[px,py+.361,-z-2.151,.791,.068,.067]);
    }
  }
  k.instances(new T.BoxGeometry(),glass,walls,true);
  k.instances(new T.BoxGeometry(),trim,sills,true);
}
