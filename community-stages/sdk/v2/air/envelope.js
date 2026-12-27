"use strict";

function balloonSkin(k,parent,panels,palette) {
  const {T,color,mesh}=k;
  const pts=[],ix=[],cs=[];
  for(let j=0;j<panels*6;j++)for(let n=0;n<48;n++){
    const stripe=palette[Math.floor(j/6)%palette.length];
    const tint=color(n<5||n>43||n===10||n===38?0xe5ae50:n===9||n===37?0x271d29:stripe);
    const index=pts.length/3;
    for(const [u,v] of [[j,n],[j+1,n],[j,n+1],[j+1,n+1]]){
      const a=u/(panels*6)*Math.PI*2,theta=v/48*Math.PI;
      const lobe=Math.sin(u/6*Math.PI)**2;
      const r=Math.sin(theta)*(1+lobe*.022);
      pts.push(Math.cos(a)*r,Math.cos(theta),Math.sin(a)*r);
      const noise=(.92+lobe*.073)*(1-.051*(n%2));
      cs.push(tint.r*noise,tint.g*noise,tint.b*noise);
    }
    ix.push(index,index+1,index+2,index+2,index+1,index+3);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute("position",new T.Float32BufferAttribute(pts,3));
  geo.setAttribute("color",new T.Float32BufferAttribute(cs,3));geo.setIndex(ix);geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.591,metalness:.194});
  const hull=mesh(parent,mat,geo);
  for(let j=0;j<panels;j++){
    const a=j/panels*Math.PI*2;
    k.path(hull,k.m.brass,Array.from({length:19},(_,n)=>{
      const b=n/18*Math.PI,r=Math.sin(b)*1.003;
      return [Math.cos(a)*r,Math.cos(b),Math.sin(a)*r];
    }),.0057,5);
  }
  return hull;
}
