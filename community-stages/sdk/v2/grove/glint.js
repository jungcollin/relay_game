"use strict";

function lanternLight(k){
  const canvas=document.createElement("canvas");canvas.width=canvas.height=96;
  const c=canvas.getContext("2d"),fade=c.createRadialGradient(48,48,0,48,48,48);
  fade.addColorStop(0,"#fff");fade.addColorStop(.216,"rgba(255,255,255,.511)");
  fade.addColorStop(.528,"rgba(255,255,255,.145)");fade.addColorStop(1,"rgba(255,255,255,0)");
  c.fillStyle=fade;c.fillRect(0,0,96,96);
  const {T}=k,map=new T.CanvasTexture(canvas);
  return (parent,hue,size)=>{
    const light=new T.Sprite(new T.SpriteMaterial({map,color:hue,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
    light.scale.set(size,size,1);parent.add(light);return light;
  };
}
