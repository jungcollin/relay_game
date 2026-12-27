"use strict";

function alpineGuide(k,coat=0xe4451a){
  const {main,m,group,cylinder,ring,box,mat}=k;
  const guide=competitor(k,{kit:coat,trim:0xffdb54,helmet:true,winter:true,shorts:0x132a40});
  const pole=group(),red=mat(0xff4b0e),carbon=mat(0x101522);
  cylinder(pole,m.steel,0,-.139,0,.019,2.737);
  for(let j=-6;j<6;j++){
    cylinder(pole,j%3?carbon:red,0,j*.219+.032,0,.023,.11);
  }
  cylinder(pole,red,0,.993,0,.047,.278);
  ring(pole,m.iron,0,1.139,0,.042,.016);
  const meter=group();
  box(meter,carbon,0,.038,0,.122,.196,.082,.022);
  box(meter,red,0,.038,.046,.098,.174,.031,.014);
  box(meter,new k.T.MeshBasicMaterial({color:0x4fffca}),0,.081,.063,.081,.043,.009);
  const footprints=Array.from({length:52},()=>k.contact(main,0,0,0,.352,.475,.403));
  let dist=0,index=0;
  return function walk(s,ground,yaw,probe,stumble=0){
    const speed=Stage.clamp(Math.hypot(s.vx,s.vz)*.81);
    const phase=s.walk*4.912,h=.874+.021*Math.cos(phase*2)*speed-.312*probe;
    const root=guide.root;
    root.position.copy(k.point(s.x,ground,s.z));root.rotation.y=Math.PI/2-yaw;
    const legsAt=[-1,1].map(d=>[d*(.118+Math.sin(phase)*.217*speed),.092-h+.193*Math.max(0,d*Math.cos(phase))*speed,d*.136]);
    guide.pose({h,lean:.196+probe*.449+stumble*.212,turn:stumble*.314,legsAt,armsAt:[
      [.46,.296+.083*Math.sin(phase)*speed,-.279],[.441+probe*.115,.347-.32*probe,.263]]});
    meter.position.copy(guide.grip(0));meter.rotation.set(-.576,-yaw,.18,"YXZ");
    pole.visible=!s.probe||s.probe<.027;
    pole.position.copy(guide.grip(1));pole.position.y+=.291-.684*probe;
    pole.rotation.set((.32+.116*Math.sin(phase)*speed)*(1-probe),-yaw,.101*(1-probe),"YXZ");
    if(s.walk<dist){dist=0;index=0;for(const item of footprints)item.visible=false;}
    if(s.walk-dist>.538){
      dist=s.walk;
      const item=footprints[index%footprints.length];item.visible=true;
      item.position.copy(guide.ankle(index++%2));item.position.y=ground+.013;
      item.rotation.z=-yaw;
    }else if(!s.walk)for(const item of footprints)item.visible=false;
    return root.position;
  };
}
