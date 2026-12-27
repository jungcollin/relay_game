"use strict";

function squall(k){
  const {T,v,range}=k;
  const sea=swells(k,{hue:0x102b42,gloss:.248,chop:.847,foam:1.112,pace:1.291});
  k.sun.intensity=.765;k.skyLight.intensity=.831;k.rim.intensity=.679;
  const streaks=new Float32Array(560*6);
  const geo=new T.BufferGeometry();
  const lines=new T.BufferAttribute(streaks,3);geo.setAttribute("position",lines);
  const seeds=Array.from({length:560},()=>[range(-12,13),range(0,16),range(-14,7),range(.7,1.32)]);
  const rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0xb8efff,transparent:true,depthWrite:false,opacity:.197}));
  rain.frustumCulled=false;k.main.add(rain);
  const rocks=Array.from({length:84},(_,n)=>[range(25,93)*(n%2?1:-1),-1,range(18,81),
    range(4,12),range(2,17),range(6,13),n%3?0x1b3342:0x162238,n]);
  const stone=new T.DodecahedronGeometry(1,0);
  k.instances(stone,k.haze(new T.MeshStandardMaterial()),rocks);
  function storm(t,x=0,z=0,v=2.671){
    sea.water(x,z,t,v,0,2.81,15.11,-1.234);
    rain.visible=!k.reduced;
    if(!rain.visible)return;
    rain.position.set(x,0,-z);
    seeds.forEach(([u,h,d,f],n)=>{
      const r=(h+t*12.3*f)%16,b=u+r*.181;
      lines.setXYZ(2*n,b,14-r,d);
      lines.setXYZ(2*n+1,b+.119*f,14-r-.532*f,d);
    });
    lines.needsUpdate=true;
    k.rim.intensity=.691+Math.pow(Math.max(0,Math.sin(t*.792)),58)*.861;
  }
  return {...sea,storm,cable:(...args)=>mooring(k,...args)};
}
