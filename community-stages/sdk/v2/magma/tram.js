"use strict";

// The car's local +X is forward. The wheel flanges sit 0.47 m either side of center.
function tram(k,tint=0xed6521){
  const {main,group,mat,box,cylinder,rod,ring,m}=k;
  const base=group(main),body=group(base);
  const enamel=mat(tint,.29,.341),brass=k.metal(0xf29d41,.363);
  const light=new k.T.MeshBasicMaterial({color:0xffd358});
  const wheels=[];
  box(body,m.iron,0,.491,0,1.772,.134,1.135);
  for(const d of [-1,1]){
    rod(base,m.iron,[d*.612,.236,-.619],[d*.612,.236,.619],.076);
    for(const e of [-1,1]){
      const wheel=group(base,d*.612,.238,e*.473);
      cylinder(wheel,m.iron,0,0,0,.241,.163,.237,20).rotation.x=1.571;
      cylinder(wheel,m.steel,0,0,0,.183,.171,.186,18).rotation.x=1.571;
      cylinder(wheel,m.iron,0,0,0,.122,.189,.135,6).rotation.x=1.571;
      box(wheel,brass,0,0,e*.101,.041,.22,.036);
      wheels.push(wheel);
      box(body,m.iron,e*.884,.884,d*.603,.116,.725,.072).rotation.z=-e*.289;
      for(let n=0;n<3;n++)cylinder(body,brass,e*(.824+n*.056),.686+n*.207,d*.642,.042,.036,.043,8).rotation.x=1.571;
    }
    box(body,enamel,0,.881,d*.561,1.869,.693,.063);
    box(body,m.iron,0,1.263,d*.558,2.083,.096,.139);
    box(body,m.brass,0,.603,d*.606,1.778,.087,.066);
    box(body,enamel,d*.881,.887,0,.083,.761,1.178).rotation.z=-d*.289;
    box(body,m.iron,d*1.008,1.249,0,.163,.125,1.191);
    for(let n=-1;n<=1;n++)box(body,m.iron,n*.324,.926,d*.601,.171,.492,.033).rotation.z=-.483;
  }
  cylinder(body,m.iron,1.026,.978,0,.183,.227).rotation.z=1.571;
  cylinder(body,light,1.148,.978,0,.129,.05).rotation.z=1.571;
  ring(body,brass,1.157,.978,0,.143,.024).rotation.set(0,1.571,0);
  box(body,m.leather,-.297,.72,0,.65,.327,.834);
  const worker=competitor(k,{kit:0xfab324,trim:0xffedd2,shorts:0x083c5b,helmet:true,skin:0x9a5730,winter:true});
  body.add(worker.root);
  worker.root.position.set(-.296,.564,0);
  const stick=group(body,.422,.618,0);
  rod(stick,m.iron,[0,0,0],[0,.731,0],.039);
  rod(stick,m.ruby,[0,.739,-.316],[0,.739,.316],.046);
  function run(dist,lever=0,duck=0){
    const pull=.179+.467*lever;
    stick.rotation.z=pull;
    const x=.718-.739*Math.sin(pull),y=.054+.739*Math.cos(pull);
    worker.pose({h:.441,lean:.236+.411*duck,legsAt:[[.474,-.339,-.157],[.511,-.327,.19]],
      armsAt:[-1,1].map(d=>[x,y-.441,d*.229])});
    body.position.y=.011*Math.cos(dist*6.418);
    wheels.forEach(w=>w.rotation.z=-dist/.239);
  }
  return {base,body,run};
}

function oreShards(k,clusters){
  const {T,instances,range,mat}=k;
  const points=[];
  const crystal=k.haze(mat(0xbdecff,.28,.227,{emissive:k.color(0x016683),emissiveIntensity:.633,
    flatShading:true,envMapIntensity:2.07}));
  clusters.forEach(([x,y,z,r])=>{
    for(let j=-3;j<=3;j++){
      const h=range(.542,1.587)*r;
      points.push([x+j*r*.226,y+h*.377,z+Math.sin(j)*r*.474,r*.233,h,r*.231,
        j%3?0x44caff:0xcfecff,range(-.361,.362),-j*.227]);
    }
  });
  const g=new T.LatheGeometry([[.711,-.517],[1,-.44],[.891,.329],[0,.553]].map(([x,y])=>new T.Vector2(x,y)),6);
  return instances(g,crystal,points,true);
}
