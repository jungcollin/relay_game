"use strict";

function skyJewels(k) {
  const {T,main,group,mat,m,mesh,ring,rod,box,oval,color,v}=k;
  const flare=starGlow(k);
  const gold=new T.MeshBasicMaterial({color:color(0xffd46b)}),ice=new T.MeshBasicMaterial({color:color(0x6bfaf3)});
  const pearl=new T.MeshBasicMaterial({color:color(0xfff7f1)});
  const shade=mat(0x372a74,.68,.175);
  const frost=mat(0x7089c7,.43,.186,{emissive:color(0x46509a)});
  function gem(parent=main){
    const star=group(parent);
    const shell=mesh(star,frost,new T.OctahedronGeometry(.492,0));
    const core=mesh(star,pearl,new T.OctahedronGeometry(.357,0));
    core.position.z=.231;
    const rays=[0,1,2,3].map(j=>{
      const beam=mesh(star,pearl,new T.OctahedronGeometry(1));beam.scale.set(.052,j%2?.53:.794,.041);
      beam.rotation.z=j*Math.PI*.25;return beam;
    });
    const halo=flare(star,0xffac43,3.272);
    halo.position.z=.186;
    const dial=ring(star,gold,0,0,-.056,.9,.037,5.24);dial.rotation.x=0;
    return {star,light(t,status){
      shell.rotation.set(t*.61,t*.79,.396);
      core.rotation.y=t*.891;
      core.material=status===1?gold:status===2?ice:pearl;
      halo.material.color.copy(status===1?gold.color:status===2?ice.color:frost.color);
      halo.material.opacity=status===1?1.3:status===2?.837:.643;
      dial.visible=status===1;
      dial.rotation.z=t*1.674;
      dial.scale.setScalar(1+.103*Math.sin(t*4));
      for(const beam of rays)beam.visible=status>0;
      star.scale.setScalar(status===1?1.03:status===2?.841:.741);
    }};
  }
  function sphere(){
    const base=group(main),ball=group(base,0,.37,0);
    k.pedestal(base,0,0,1.642,m.enamel).position.y=-2.356;
    k.lathe(base,m.brass,0,-2.11,0,[[.99,0],[1.06,.06],[.78,.133],[.24,.231],[.297,.326],[.247,.51],[.211,.985]]);
    const axis=group(ball);axis.rotation.z=-.371;
    rod(axis,m.brass,[0,-2.222,0],[0,2.29,0],.066);
    for(const d of [-1,1]){
      oval(axis,m.brass,0,d*2.128,0,.178,.249,.178);
      ring(axis,m.bronze,0,d*1.977,0,.229,.036);
    }
    const face=ring(ball,m.brass,0,0,0,2.045,.092);face.rotation.x=0;
    const engine=group(axis);
    const centre=mesh(engine,shade,new T.IcosahedronGeometry(.774,2));
    const horizon=group(ball);horizon.rotation.z=.116;horizon.rotation.x=.121;
    for(const h of [-.07,.07])ring(horizon,m.brass,0,h,0,2.149,.046);
    for(let j=0;j<48;j++){
      const scale=group(horizon);scale.rotation.y=j*Math.PI/24;
      box(scale,j%4?m.bronze:m.cream,0,0,2.152,.046,j%4?.128:.24,.036);
    }
    for(let j=0;j<4;j++){
      const band=group(engine);band.rotation.set(.64*j,.81*j,-.428*j);
      ring(band,j===3?ice:m.brass,0,0,0,1.18+.236*j,j===3?.021:.051);
      oval(band,j===3?ice:m.cream,1.18+.236*j,0,0,.119);
    }
    return {base,turn(t){engine.rotation.y=.321*t;centre.rotation.z=t*.311;}};
  }
  function line(parent,material=gold,r=.029){
    const bar=k.cylinder(parent,material,0,0,0,r,1,r,7);
    const up=v(0,1,0);
    return (a,b)=>{
      bar.visible=!!b;
      if(!b)return;
      bar.position.copy(a).lerp(b,.5);bar.scale.y=a.distanceTo(b);
      bar.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());
    };
  }
  return {gem,flare,gold,ice,pearl,shade,sphere,line};
}
