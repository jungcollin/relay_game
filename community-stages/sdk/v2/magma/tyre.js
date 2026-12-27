"use strict";

// Wheel axle along X. Keep the rim separate so the front pair can also steer.
function tyre(k,parent,r=.326,tread=true){
  const {part,body}=athleteRig();
  part(({pad,box})=>{
    for(let n=0;n<24;n++){
      const a=n*Math.PI/12,x=Math.sin(a),y=Math.cos(a);
      box(0x211e24,.854*x,.854*y,0,tread?.274:.253,tread?.291:.283,.637,-a);
      pad(0x28252b,.649*x,.649*y,0,.157,.244,.326,-a);
      if(n%4===0)box(0x9b9a93,.298*x,.298*y,0,.143,.467,.552,-a);
    }
    pad(0x272c32,0,0,0,.446,.446,.247);
    pad(0xd77a19,0,0,0,.247,.247,.323);
    if(tread)for(let n=0;n<12;n++){
      const a=n*Math.PI/6;
      box(0x423c3a,.996*Math.sin(a),.996*Math.cos(a),0,.126,.064,.663,-a);
    }
  });
  body.rotation.y=Math.PI/2;
  body.scale.setScalar(r);parent.add(body);
  return body;
}
