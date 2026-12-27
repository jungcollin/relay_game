"use strict";

// The pitch circle is the contact radius. Model the dedendum and tooth tips on either side of it.
function cogwheel(k,parent,r,teeth,material=k.m.brass,height=.079) {
  const {T,mesh,group,cylinder,ring,m}=k;
  const body=group(parent),profile=new T.Shape();
  const rad=Math.PI*2/teeth,add=r*1.51/teeth;
  for(let n=0;n<teeth;n++)for(const [u,d] of [[0,-1],[.16,-1],[.38,1],[.62,1],[.84,-1]]){
    const a=rad*(n+u),radius=r+d*add;
    profile[n===0&&u===0?"moveTo":"lineTo"](radius*Math.cos(a),radius*Math.sin(a));
  }
  profile.closePath();
  const count=teeth>30?8:5;
  for(let j=0;j<count;j++){
    const p=new T.Path(),a=2*Math.PI*j/count+.097,b=2*Math.PI*(j+1)/count-.097;
    p.absarc(0,0,r*.265,a+.091,b-.091,false);
    p.absarc(0,0,r*.758,b,a,true);
    p.closePath();profile.holes.push(p);
  }
  const blank=new T.ExtrudeGeometry(profile,{depth:height,curveSegments:5,
    bevelSegments:1,bevelThickness:.004,bevelSize:.003});
  const wheel=mesh(body,material,blank,0,-height*.5,0);
  wheel.rotation.x=-Math.PI*.5;
  cylinder(body,material,0,0,0,r*.203,height+.067);
  cylinder(body,m.iron,0,.048,0,r*.111,height+.046,r*.111,8);
  ring(body,material,0,height*.5,0,r*.811,.009);
  return body;
}
