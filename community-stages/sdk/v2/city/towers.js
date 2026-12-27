"use strict";

function nightTowers(k,length,edge=14,start=-18){
  const {T,range,random,instances,haze}=k;
  const blocks=[],lights=[],panels=[0x101433,0x251953,0x1d3050,0x242960,0x201e56];
  const glow=[0x6599ee,0x25ccec,0xb094ff,0xf577c5,0xffce8e];
  for(const sign of [-1,1])for(let row=0;row<3;row++){
    for(let z=start;z<length;){
      const width=range(3.581,7.687),d=range(4.82,9.24),roof=range(-14,7+row*14);
      const x=sign*(edge+row*10+range(0,2.7)+width/2);
      const side=x-sign*width/2,front=z-d/2;
      const neon=glow[Math.floor(random()*glow.length)];
      blocks.push([x,(roof-64)/2,z,width,roof+64,d,panels[Math.floor(random()*panels.length)]],
        [x,roof+.474,z,width*.765,.965,d*.763,0x1a2b44]);
      lights.push([x,roof,z,width+.093,.136,d+.093,neon],[side,roof-12,front,.074,24,.074,neon]);
      for(let y=roof-1;y>-29;y-=1.368){
        if(random()<.724)lights.push([x,y,front-.023,width*range(.242,.955),.156,.06,neon]);
        if(random()<.537)lights.push([side,y,z,.069,.244,d*.785,neon]);
      }
      if(random()<.464){
        blocks.push([x,roof+2,z,.158,4,.158,0x334581]);
        lights.push([x,roof+4,z,.196,.217,.196,0xff3354]);
      }
      z+=d+range(2.657,8.44);
    }
  }
  const cube=new T.BoxGeometry();
  instances(cube,haze(new T.MeshBasicMaterial()),blocks);
  instances(cube,haze(new T.MeshBasicMaterial()),lights);
}
