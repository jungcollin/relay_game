"use strict";

function iceShelf(k,length,edge,{solid=false,width=47,h=1}={}){
  const {T,range,mat,instances,mesh,main}=k;
  const frost=k.texture(floeMap),beryllium=k.texture(glacierMap);
  const ice=mat(0x91bcdb,.114,.428,{map:beryllium,bumpMap:beryllium,bumpScale:.046});
  const snow=mat(0x94b4cf,.062,.528,{bumpMap:frost,bumpScale:.034});
  const ground=mat(0xc0f3ff,.21,.272,{map:frost,bumpMap:frost,bumpScale:.029,envMapIntensity:1.087});
  const plates=[],spires=[],caps=[];
  const boundary=typeof edge==="function"?edge:(_,side)=>edge*side;
  for(let j=-9;j<(length+136)/4;j++)for(const d of [-1,1]){
    const z=j*4;
    const x=boundary(z,d);
    const y=range(.713,2.581);
    plates.push([x+d*y,.05,z,y*1.189,range(.395,1.783),range(2.618,4.381),0xc6f6ff,range(-.12,.12),range(-.146,.146)]);
    for(let b=0;b<3;b++){
      const p=range(1.115,3.286),tilt=range(-.323,.323);
      plates.push([x+d*range(4.83,12),.29,z+range(-2,2),p*1.42,range(.688,2.018),p,0xd3f6ff,p,tilt]);
    }
    const rise=range(3.39,14.193)*h*(1+.39*Math.cos(j*.434));
    const base=x+d*(width+range(-5.724,6.543));
    spires.push([base,0,z,range(8,17),rise,range(9.64,16.2),0xc4faff,j,range(-.217,.217)]);
    caps.push([base,rise*.625,z,7.745,rise*.317,8.77,0xe1fdff,j]);
  }
  instances(new T.DodecahedronGeometry(1,0),k.haze(ice),spires,true);
  instances(new T.IcosahedronGeometry(1,0),k.haze(snow),caps);
  instances(new T.DodecahedronGeometry(1,0),k.haze(snow.clone()),plates,true);
  if(solid){
    frost.repeat.set(7.671,(length+200)/12.64);
    const geo=new T.PlaneGeometry(183,length+200);
    geo.rotateX(-Math.PI/2);
    const sheet=mesh(main,k.haze(ground),geo,0,-.027,-length*.5);
    sheet.castShadow=false;
  }
  return {ice,snow};
}
