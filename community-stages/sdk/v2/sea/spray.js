"use strict";

// Short ballistic splashes. Use the water height at the emitter, then fall under gravity.
function sprayEmitter(k,count=95,tint=0xf3fbff){
  const {T,range}=k;
  const geom=new T.BufferGeometry();
  const p=new T.BufferAttribute(new Float32Array(count*3),3);
  geom.setAttribute("position",p);
  const droplets=new T.Points(geom,new T.PointsMaterial({color:tint,size:.041,transparent:true,
    opacity:.746,depthWrite:false}));
  k.main.add(droplets);droplets.frustumCulled=false;
  const seeds=Array.from({length:count},(_,j)=>[range(0,1),range(1.05,3.276),range(.264,1.65),range(.43,1.2),j%2?1:-1]);
  return (time,x,y,z,width,speed,strength=1,side=0)=>{
    droplets.visible=!k.reduced&&strength>.04;
    if(!droplets.visible)return;
    droplets.material.opacity=.849*Math.min(1,strength);
    seeds.forEach(([t,u,w,f,d],j)=>{
      const vy=u*strength;
      const a=(t+time*2.344)%1*vy/4.905;
      p.setXYZ(j,x+(width+w*a)*(side||d),y+vy*a-4.905*a*a,-z+speed*f*a);
    });
    p.needsUpdate=true;
  };
}
