"use strict";

// A physical label that changes only when its displayed value does.
function meter(k,parent,x,y,z,w,h,ink="#c8ffe5",paper="#10333c"){
  const canvas=document.createElement("canvas");
  canvas.width=384;canvas.height=Math.round(384*h/w);
  const ctx=canvas.getContext("2d"),tex=new k.T.CanvasTexture(canvas);
  tex.encoding=k.T.sRGBEncoding;
  const text=k.mesh(parent,new k.T.MeshBasicMaterial({map:tex}),new k.T.PlaneGeometry(w,h),x,y,z);
  text.receiveShadow=text.castShadow=false;
  let last;
  return value=>{
    if(value===last)return;
    last=value;
    ctx.fillStyle=paper;ctx.fillRect(0,0,384,canvas.height);
    ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.fillStyle=ink;ctx.font="bold "+Math.floor(canvas.height*.727)+"px system-ui";
    ctx.fillText(value,192,canvas.height*.493,353);
    tex.needsUpdate=true;
  };
}
