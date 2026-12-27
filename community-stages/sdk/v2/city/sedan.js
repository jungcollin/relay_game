"use strict";

// Compact coupe. The local nose is -Z, the origin sits midway between the two axles.
function coupe(k,tint,sport=false){
  const {T,group,main,mat,mesh,box}=k;
  const root=group(),body=group(root);
  const paint=mat(tint,.345,.242);
  const glass=mat(0x20374e,.562,.138);
  const black=0x101a2a,chrome=0xb0c8cf;
  function shell(material,rows){
    const vertices=[],faces=[];
    for(const [y,w,a,b,r] of rows){
      const i=vertices.length;
      for(const [x,z] of [[w-r,b],[-w+r,b],[-w,b-r],[-w,a+r],[-w+r,a],[w-r,a],[w,a+r],[w,b-r]]){
        vertices.push([x,y,z]);
      }
      if(i)for(let j=0;j<8;j++){
        const e=i+j,f=i+(j+1)%8;
        faces.push([e-8,e,f-8],[f-8,e,f]);
      }
    }
    const n=vertices.length-8;
    for(let j=1;j<=6;j++)faces.push([n,n+j+1,n+j],[0,j,j+1]);
    const g=new T.BufferGeometry().setFromPoints(vertices.map(a=>k.v(...a)));
    g.setIndex(faces.flat());
    const hard=g.toNonIndexed();hard.computeVertexNormals();mesh(body,material,hard);
  }
  shell(paint,[[.195,.847,-1.957,1.969,.16],[.33,.891,-2.04,2.046,.12],
    [.66,.904,-2.021,2.009,.119],[.773,.888,-1.848,1.964,.125],[.888,.859,-1.129,1.681,.124]]);
  shell(glass,[[.884,.847,-1.142,1.671,.131],[1.314,.736,-.418,1.201,.122]]);
  shell(paint,[[1.31,.745,-.442,1.217,.125],[1.369,.677,-.359,1.126,.152]]);
  const rig=athleteRig();
  body.add(rig.body);
  rig.part(({box,pad,seam})=>{
    box(black,0,.337,0,1.75,.161,4.102);
    box(black,0,.535,-2.033,.779,.193,.053);
    box(chrome,0,.645,-2.059,.772,.026,.032);
    box(0xf5ebdc,0,.45,2.058,.391,.137,.034);
    box(0xa9b0ac,0,.424,-2.072,.428,.111,.017);
    for(let j=-4;j<=4;j++)box(chrome,j*.071,.544,-2.064,.013,.132,.011);
    for(const d of [-1,1]){
      box(0x9eaab4,d*.63,.655,-2.02,.38,.18,.056);
      box(0xf7f4be,d*.63,.659,-2.056,.33,.118,.028);
      box(0xc41c15,d*.567,.66,2.014,.394,.142,.069);
      box(black,d*.887,.292,0,.061,.126,1.849);
      box(chrome,d*.912,.712,.532,.022,.036,.181);
      const frame=(z,h)=>seam(tint,[[d*.875,.856,z],[d*.805,1.091,(z+h)/2],[d*.719,1.339,h]],.043);
      frame(-1.04,-.331);frame(1.602,1.121);frame(.354,.354);
      seam(black,[[d*.832,.892,-.691],[d*.977,.954,-.712]],.034);
      pad(tint,d*.982,.973,-.715,.124,.057,.102);
      if(sport){
        box(black,d*.127,1.37,.388,.188,.011,1.387);
        seam(black,[[d*.127,.785,-1.832],[d*.127,.843,-1.451],[d*.127,.896,-1.126]],.066);
        box(black,d*.622,1.01,1.811,.056,.25,.157);
      }
    }
    if(sport)box(black,0,1.116,1.791,1.736,.062,.227);
  },rig.shell);
  const wheels=[];
  for(const d of [-1,1])for(const e of [-1,1]){
    const axle=group(root,d*.842,.341,e*1.247),roll=group(axle);
    if(!wheels.length)tyre(k,roll,.345,false);
    else roll.add(wheels[0].roll.children[0].clone());
    wheels.push({axle,roll,front:e<0});
  }
  const lamp=new T.MeshBasicMaterial({color:0xff3011});
  const brakes=group(body);
  for(const d of [-1,1])box(brakes,lamp,d*.55,.673,2.058,.352,.063,.024);
  box(brakes,lamp,0,.909,1.681,.494,.049,.058);
  function pose(x,z,angle,distance,steer=0,brake=false,lean=0){
    root.position.set(x,0,-z);root.rotation.y=-angle;
    for(const wheel of wheels){
      wheel.roll.rotation.x=-distance/.345;
      if(wheel.front)wheel.axle.rotation.y=-steer;
    }
    brakes.visible=brake;
    body.rotation.z=lean;
  }
  return {root,pose};
}
