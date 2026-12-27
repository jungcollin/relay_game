"use strict";

// The nose points along +X, the back towards +Z.
function honeybee(k){
  const {T,body,part,shell}=athleteRig();
  const black=0x301f1d,fuzz=0x784226,honey=0xffaf18;
  part(({pad,seam})=>{
    pad(black,-.27,0,0,.48,.333,.295);
    pad(black,-.689,0,-.044,.122,.073,.073);
    pad(honey,-.26,0,0,.121,.349,.311);
    pad(honey,-.521,0,-.016,.098,.281,.261);
    pad(fuzz,.141,0,0,.297,.334,.344);
    pad(honey,.171,0,.155,.24,.331,.234);
    pad(black,.48,0,.029,.269,.328,.309);
    pad(honey,.471,0,.26,.179,.184,.091);
    for(let n=0;n<56;n++){
      const a=n*2.399,r=Math.sqrt(n/56);
      pad(n%3?honey:0xe38c1e,.12+r*.243*Math.cos(a),.305*r*Math.sin(a),.421-.172*r*r,.053,.049,.049);
    }
    for(const d of [-1,1]){
      seam(black,[[.602,.076*d,.207],[.781,.157*d,.316],[.907,.261*d,.337]],.021);
      pad(fuzz,.905,.261*d,.337,.039,.034,.034);
      for(let n=0;n<3;n++){
        const x=.28-.214*n;
        seam(black,[[x,.19*d,-.044],[x-.027,.333*d,-.14],[x+.22*(1-n),(.412+n*.031)*d,-.28],[x+.213*(1-n),.399*d,-.446]],.023);
      }
      pad(0xf78b06,-.226,d*.438,-.224,.117,.077,.096);
    }
  });
  part(({pad})=>{
    for(const d of [-1,1]){
      pad(0x131d29,.557,d*.211,.154,.171,.13,.15);
      pad(0x86acc6,.603,d*.251,.274,.072,.056,.017);
      pad(0xfffdf9,.663,d*.226,.267,.036,.037,.016);
    }
  },shell);
  const cell=new T.MeshStandardMaterial({color:0xe8fcff,transparent:true,opacity:.627,
    roughness:.235,vertexColors:false,depthWrite:false,side:T.DoubleSide});
  const wings=[-1,1].map(d=>{
    const half=part(({pad,seam})=>{
      pad(0xfffdf9,-.209,.522*d,0,.184,.559,.029,.416*d);
      pad(0xfffdf9,-.419,.319*d,0,.161,.422,.021,.927*d);
      for(let j=0;j<3;j++)seam(0xfffdf9,[[0,0,0],[-.168,.412*d,.027],[-.531+j*.111,(.814+j*.071)*d,.019]],.013);
    },cell);
    half.position.set(.103,.128*d,.169);half.castShadow=false;return half;
  });
  k.main.add(body);
  function beat(t,rest=false){
    wings.forEach((w,n)=>{
      const d=n?1:-1;
      w.rotation.x=d*(rest?.071:.419+(k.reduced?0:.831*Math.sin(t*54)));
      w.rotation.z=d*(rest?.88:.09+.076*Math.sin(t*26));
    });
  }
  return {body,beat};
}
