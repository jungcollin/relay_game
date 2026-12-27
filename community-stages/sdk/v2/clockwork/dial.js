"use strict";

function dialPlate(k,parent,x,y,z,r,depth,material,n=80) {
  const blank=k.cylinder(parent,material,x,y,z,r,depth,r,n);
  blank.rotation.x=Math.PI/2;
  return blank;
}
function bezel(k,parent,x,y,z,r,width,material,arc) {
  const rim=k.ring(parent,material,x,y,z,r,width,arc);
  rim.rotation.x=0;
  return rim;
}
function inscription(k,parent,x,y,z,r,text,ink="#ffe9af",paper="#11262e"){
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=192;
  const ctx=canvas.getContext("2d");
  ctx.fillStyle=paper;ctx.fillRect(0,0,192,192);
  ctx.fillStyle=ink;ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.font="bold "+(text.length>=3?75:107)+"px Georgia,serif";
  ctx.fillText(text,96,99);
  const tex=new k.T.CanvasTexture(canvas);tex.encoding=k.T.sRGBEncoding;
  const label=k.mesh(parent,new k.T.MeshBasicMaterial({map:tex}),new k.T.CircleGeometry(r,36),x,y,z);
  label.castShadow=label.receiveShadow=false;
  return label;
}
function clockFace(k,root,r,mat){
  const {m,box}=k;
  dialPlate(k,root,0,0,-.372,r+.026,.53,m.bronze,120);
  dialPlate(k,root,0,0,-.163,r,.17,mat,120);
  bezel(k,root,0,0,-.061,r,.103,m.brass);
  bezel(k,root,0,0,-.038,r*.957,.022,m.bronze);
  bezel(k,root,0,0,-.056,r*.799,.035,m.brass);
  for(let j=0;j<60;j++){
    const angle=j*Math.PI/30,x=Math.sin(angle),y=Math.cos(angle);
    if(j%5){
      box(root,m.brass,r*.911*x,r*.911*y,-.036,.026,r*.051,.027).rotation.z=-angle;
    }else{
      const numeral=["XII","I","II","III","IV","V","VI","VII","VIII","IX","X","XI"][j/5];
      inscription(k,root,r*.878*x,r*.878*y,-.02,r*.071,numeral);
      bezel(k,root,r*.878*x,r*.878*y,-.021,r*.072,.014,m.brass);
    }
  }
}
