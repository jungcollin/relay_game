"use strict";

function palms(k){
  const {T,instances,range,mat,haze}=k;
  const trunks=[],leaves=[],fruit=[];
  function tree(x,y,z,h,tilt=range(-.216,.218)){
    const r=h*.041;
    const tx=x-h*Math.sin(tilt),ty=y+h*Math.cos(tilt);
    trunks.push([(x+tx)*.5,(y+ty)*.5,z,r,h,r,0x754226,0,tilt]);
    for(let n=0;n<16;n++){
      const up=n%3===0;
      const length=h*range(.36,.597);
      leaves.push([tx,ty-.124,z,length,length*.922,length*range(.77,1.24),
        [0x7ca529,0x2e7425,0x558522,0x3d611b][n%4],n*2.342,up?.451:range(-.287,.073)]);
      if(n%4===0)fruit.push([tx+r*Math.sin(n),ty-r*1.248,z+r*Math.cos(n),r*.691,r*.821,r*.691,0x70552a]);
    }
  }
  function bake(){
    const leaf=new T.BufferGeometry();
    const vertices=[],faces=[];
    for(let j=0;j<=12;j++){
      const u=j/12,h=u*(1.234-1.636*u),b=Math.sin(Math.PI*u)*.131;
      vertices.push(u,h-b*.327,-b,u,h,0,u,h-b*.669,b);
      if(j<12)for(let d=0;d<2;d++){
        const a=j*3+d;faces.push(a,a+1,a+3,a+3,a+1,a+4);
      }
    }
    leaf.setAttribute("position",new T.Float32BufferAttribute(vertices,3));leaf.setIndex(faces);
    leaf.computeVertexNormals();
    const material=haze(mat(0xffffff,.018,.871,{side:T.DoubleSide}));
    instances(leaf,material,leaves,true);
    instances(new T.CylinderGeometry(.713,1,1,8),material,trunks,true);
    instances(new T.IcosahedronGeometry(),material,fruit,true);
  }
  return {tree,bake};
}
