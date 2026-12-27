"use strict";

function buildGlider(k,engine=false) {
  const {T,main,group,mat,oval,box,path,rod,m,ring,mesh,color}=k;
  const vehicle=group(main);
  const wing=group(vehicle,0,.46,0);
  const carbon=mat(0x17222c,.28,.461),lacquer=mat(0xf4450a,.14,.28),sole=mat(0x141421);
  const fabrics=engine?[0x144584,0x0b898d,0x38dab8,0xc9fe6e,0xfcffc0,0x172339]:
    [0xff4b16,0xff8614,0xffbc18,0xffe27e,0xfffcfa,0x183a42];
  const skin=new T.MeshStandardMaterial({vertexColors:true,roughness:.713,side:T.DoubleSide});
  function xyz(u,p,d){
    const scallop=.055*Math.sin(10*u*Math.PI)**2;
    const x=d*3.41*u;
    const z=-1.82+2.726*u+p*(2.651-1.985*u+scallop);
    const camber=.235*Math.sin(p*Math.PI)*(.82-.44*u);
    return [x,.013+.27*u*u+camber+scallop*.45-.228*p*p,z];
  }
  for(const d of [-1,1]){
    const vs=[],cs=[],ix=[];
    for(let j=0;j<30;j++)for(let n=0;n<12;n++){
      const a=j/30,b=n/12,q=(j+1)/30,r=(n+1)/12;
      const face=[[a,b],[a,r],[q,b],[q,r]];
      const base=vs.length/3;
      let stripe=n===0?5:j<2?4:j<9?0:j<16?1:j<22?2:j<27?3:4;
      if(n>=9)stripe=j<23?4:5;
      if(n===11||j===28)stripe=0;
      if(j===29)stripe=5;
      for(const [u,p] of face){
        vs.push(...xyz(u,p,d));
        const tint=color(fabrics[stripe]).multiplyScalar(.9+p*.1+.05*Math.sin(u*60));
        cs.push(tint.r,tint.g,tint.b);
      }
      if(d>0)ix.push(base,base+1,base+2,base+2,base+1,base+3);
      else ix.push(base,base+2,base+1,base+2,base+3,base+1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(vs,3));
    g.setAttribute("color",new T.Float32BufferAttribute(cs,3));g.setIndex(ix);g.computeVertexNormals();
    mesh(wing,skin,g);
    path(wing,carbon,Array.from({length:11},(_,n)=>xyz(n/10,0,d)),.027);
    for(let j=1;j<=10;j++){
      path(wing,j===10?carbon:m.cream,Array.from({length:7},(_,n)=>xyz(j*.1,n/6,d)),j===10?.021:.008,5);
    }
    rod(wing,m.steel,[0,.15,-.44],[d*.677,-1.19,-.676],.039);
    rod(wing,carbon,[0,.16,-.41],xyz(.681,0,d),.035);
    rod(wing,m.iron,[0,.94,-.126],xyz(.762,0,d),.009);
    rod(wing,m.iron,[d*.677,-1.19,-.676],xyz(.762,0,d),.011);
    rod(wing,m.iron,[d*.677,-1.19,-.676],[0,.039,-1.784],.011);
    rod(wing,m.iron,[d*.677,-1.19,-.676],[0,-.168,1.305],.011);
    oval(wing,d===1?mat(0x27ffd0,.1,.21,{emissive:0x17bb93}):lacquer,d*3.412,.237,.966,.046,.041,.089);
  }
  rod(wing,carbon,[0,-.127,-1.8],[0,-.127,1.31],.046);
  rod(wing,m.steel,[0,-.084,-.12],[0,.947,-.126],.027);
  rod(wing,m.steel,[-.685,-1.19,-.676],[.685,-1.19,-.676],.044);
  const harness=group(wing,0,-.761,.067);
  const blue=mat(0x0b354e,.064,.61);
  oval(harness,blue,0,-.023,.291,.268,.212,1.01);
  oval(harness,carbon,0,.012,.466,.244,.189,.848);
  oval(harness,lacquer,0,-.044,-.345,.291,.209,.403);
  oval(harness,m.cream,0,.054,-.66,.185,.187,.178);
  oval(harness,lacquer,0,.121,-.692,.202,.211,.208);
  oval(harness,carbon,0,.094,-.776,.207,.135,.17);
  for(const sign of [-1,1]){
    const p=[sign*.21,-.011,-.466],e=[sign*.39,-.218,-.436],f=[sign*.374,-.414,-.72];
    rod(harness,lacquer,p,e,.086);oval(harness,lacquer,...p,.118,.097,.114);
    rod(harness,blue,e,f,.079);
    oval(harness,blue,...e,.081);
    oval(harness,carbon,...f,.078,.078,.099);
    path(harness,m.cream,[[sign*.159,.107,-.245],[sign*.224,.091,.092],[sign*.199,.071,.759],[sign*.117,0,1.198]],.021);
    rod(harness,carbon,[sign*.17,.057,.22],[0,.791,-.161],.028);
    rod(harness,carbon,[sign*.18,.053,-.315],[0,.791,-.161],.028);
    oval(harness,sole,sign*.084,-.041,1.287,.091,.093,.127);
  }
  const rotor=group(harness,0,0,1.511);
  rotor.visible=engine;
  if(engine){
    ring(harness,carbon,0,0,1.479,.579,.043).rotation.x=0;
    for(const sign of [-1,1]){
      rod(harness,m.steel,[sign*.15,0,.391],[sign*.49,.27,1.475],.027);
      box(harness,m.brass,sign*.301,0,.512,.219,.206,.53,.042);
      const blade=oval(rotor,m.cream,0,sign*.246,0,.076,.296,.024);
      blade.rotation.y=.24;
    }
    oval(rotor,carbon,0,0,0,.094,.094,.183);
  }
  return {vehicle,wing,harness,rotor,pose(s,t){
    const bank=s.roll||0;
    vehicle.rotation.order="YXZ";
    vehicle.rotation.set(Math.atan2(s.vy||0,17)*.67,-Math.atan2(s.vx||0,28),bank,"YXZ");
    harness.rotation.z=-bank*.57;
    harness.position.x=-bank*.143;
    harness.position.y=-.76+.016*Math.sin(k.reduced?0:t*2.3);
    rotor.rotation.z=k.reduced?0:t*32;
  }};
}
