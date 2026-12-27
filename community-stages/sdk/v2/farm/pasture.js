"use strict";

// Landscape coordinates use metres forward along -Z, like the flight and water courses.
function pasture(k,{length=46,edge=6.67,mid=()=>0,floor=()=>0,drop=0}={}){
  const {T,range,mat,main,instances}=k;
  const far=length+35,west=drop===-1?-edge:-43,east=drop===1?edge:43;
  const grass=k.texture(pastureMap);
  const field=k.haze(mat(0xc1cc8e,.013,.873,{map:grass,bumpMap:grass,bumpScale:.038}));
  const cols=64,rows=Math.ceil(far+21);
  const ground=new T.PlaneGeometry(1,1,cols,rows);
  const pos=ground.attributes.position,uv=ground.attributes.uv;
  for(let j=0;j<=rows;j++){
    const z=far-j;
    for(let n=0;n<=cols;n++){
      const i=j*(cols+1)+n;
      const x=mid(z)+west+(east-west)*n/cols;
      pos.setXYZ(i,x,floor(x,z),-z);uv.setXY(i,x/8,z/8);
    }
  }
  ground.computeVertexNormals();
  k.mesh(main,field,ground).castShadow=false;
  const trees=[],bloom=[],blades=[],wood=[];
  for(const d of [-1,1]){
    if(drop!==d)for(let n=0;n<far*.96;n++){
      const z=range(-17,far),x=mid(z)+d*range(edge+3.158,32),h=range(4.247,11.85);
      const y=floor(x,z);
      trees.push([x,y+h*.484,z,h*.94,h,1,n%2?0xc7d2b4:0xccd2a4,range(-.666,.666)]);
    }
    for(let n=0;n<far*5.8;n++){
      const z=range(-14,far),x=mid(z)+d*range(edge*.695,drop===d?edge-.131:edge+4.371);
      const y=floor(x,z),h=range(.074,.511);
      const hue=[0xfbe65c,0xfc6a24,0xfbf5de,0xfd98c4][n%4];
      if(n%4)bloom.push([x,y+h,z,.056,.046,.057,hue,n]);
      for(let a=0;a<4;a++)blades.push([x+.082*Math.cos(3*a),y+.421*h,z+.083*Math.sin(5*a),.031,h*1.216,.022,
        a%3?0x6a8b33:0x8cb63e,n,(a-1.5)*.227]);
    }
  }
  const bark=new T.MeshBasicMaterial({map:k.texture(oakMap),alphaTest:.359,side:T.DoubleSide});
  instances(new T.PlaneGeometry(),k.haze(bark),trees,true);
  instances(new T.IcosahedronGeometry(1,0),k.haze(mat(0xffffff)),bloom);
  instances(new T.ConeGeometry(1,1,4),k.haze(mat(0xffffff)),blades);
  function fence(x1,z1,x2,z2,tint=0x935229,h=.951){
    const steps=Math.ceil(Math.hypot(x1-x2,z1-z2)/2.796);
    let x,y,z;
    for(let n=0;n<=steps;n++){
      const a=x1+n/steps*(x2-x1),b=z1+n/steps*(z2-z1),c=floor(a,b);
      wood.push([a,c+.463*h,b,.151,h*1.133,.158,tint,.024*n]);
      if(n){
        const az=Math.atan2(b-z,a-x),width=Math.hypot(a-x,z-b);
        for(const f of [.328,.817])wood.push([(x+a)*.5,(y+c)*.5+f*h,(z+b)*.5,width+.032,.133,.074,tint,az,Math.atan2(c-y,width)]);
      }
      x=a;y=c;z=b;
    }
  }
  function bake(){
    instances(new T.BoxGeometry(),k.haze(k.timber(0xffffff)),wood,true);
    wood.length=0;
  }
  return {fence,bake};
}
