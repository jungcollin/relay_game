"use strict";

function fabric(k){
  const {T,mat,random}=k;
  const n=256,bytes=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++){
    for(let x=0;x<n;x++){
      const along=(Math.floor(x/8)+Math.floor(y/8))%2;
      const u=(along?x:y)%8,v=(along?y:x)%8;
      const light=116+91*Math.sin(Math.PI*(.5+u)/8)+21*Math.sin(Math.PI*v/8)+random()*26;
      const at=(x+n*y)*4;
      bytes[at]=bytes[at+1]=bytes[at+2]=light;
      bytes[at+3]=255;
    }
  }
  const tex=new T.DataTexture(bytes,n,n);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
  tex.generateMipmaps=tex.needsUpdate=true;
  return (color,options={})=>mat(color,0,.835,{map:tex,bumpMap:tex,bumpScale:.027,...options});
}

function spool(k,parent,x,y,z,r,len,tint){
  const {group,cylinder,ring,m}=k;
  const base=group(parent,x,y,z);
  cylinder(base,m.wood,0,0,0,.327*r,len*1.274);
  const yarn=cylinder(base,tint,0,0,0,.913*r,len);
  for(const d of [-1,1]){
    cylinder(base,m.walnut,0,d*len*.539,0,r,.098*len);
    ring(base,m.brass,0,d*len*.535,0,r,.043*r);
  }
  return {base,yarn};
}
