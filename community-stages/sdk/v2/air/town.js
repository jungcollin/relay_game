"use strict";

// Houses are placed by their centre, ground elevation, distance, width, wall height, depth and yaw.
function village(k,houses,night=false) {
  const {T,haze,range,instances}=k;
  const plaster=[],ridges=[],shingles=[],wood=[],glass=[],trim=[];
  houses.forEach(([x,ground,z,w,h,d,a=0],index)=>{
    const accent=[0x364d48,0x6e2622,0x254150,0x403639,0x26565c][index%5];
    const wall=[0xf1e4be,0xe3bd99,0xe7d6b3,0xddb487,0xc7c2b9][index%5];
    const c=Math.cos(a),s=Math.sin(a),r=Math.min(w,d)*.373;
    function block(list,u,y,v,bw,bh,bd,color){
      list.push([x+u*c+v*s,ground+y,z+u*s-v*c,bw,bh,bd,color,a]);
    }
    block(plaster,0,h*.5-.863,0,w,h+1.726,d,wall);
    block(ridges,0,h,0,w,r,d,wall);
    block(shingles,0,h-.06,0,w+.37,r+.16,d+.46,k.color(0xffffff).multiplyScalar(range(.659,1.086)));
    block(wood,0,h-.093,0,w+.24,.157,d+.184,0x5e3820);
    block(wood,0,h+r+.057,0,w+.379,.114,.154,0x743d2c);
    block(plaster,w*.258,h+r-.278,-d*.16,.421,1.41,.468,0x9f6f54);
    block(wood,w*.258,h+r+.438,-d*.16,.551,.157,.594,0x723b28);
    const pane=night&&index%4!==0?0xffc36c:0x23323a;
    const levels=Math.min(3,Math.max(1,Math.floor(h/2.083)));
    const ph=h/levels,pw=Math.min(.657,w*.154);
    for(let n=0;n<levels;n++){
      const y=ph*(n+.552);
      for(const sign of [-1,1]){
        const u=sign*w*.291,v=d*.5;
        block(glass,u,y,v+.027,pw,ph*.44,.066,pane);
        for(const side of [-1,1])
          block(wood,u+side*pw*.747,y,v+.05,pw*.396,ph*.517,.092,accent);
        block(trim,u,y-ph*.247,v+.112,pw*1.27,.092,.228,0xf0d7b6);
        block(glass,sign*(w*.5+.026),y,d*.103,.071,ph*.4,pw,pane);
        if(night)block(glass,u,y,-v-.049,pw,ph*.45,.069,pane);
        if(w>4.5)block(trim,u,y,v+.084,.043,ph*.44,.036,0xeed5b5);
      }
    }
    block(wood,0,ph*.345,d*.5+.029,pw*1.37,ph*.829,.112,0x583827);
    block(wood,0,ph*.777,d*.5+.218,pw*1.811,.137,.644,accent);
  });
  const material=new T.MeshLambertMaterial({side:T.DoubleSide});
  if(night)material.color.copy(k.color(0x8a95c6));
  const box=new T.BoxGeometry();
  instances(box,haze(material),plaster,true);
  instances(box,material,wood,true);
  instances(box,material,trim);
  instances(box,night?haze(new T.MeshBasicMaterial()):material,glass);
  const walls=new T.BufferGeometry();
  walls.setAttribute("position",new T.Float32BufferAttribute([
    -.5,0,-.5,-.5,1,0,-.5,0,.5, .5,0,.5,.5,1,0,.5,0,-.5
  ],3));
  walls.computeVertexNormals();
  instances(walls,material,ridges);
  const top=new T.BufferGeometry(),p=[],uv=[];
  for(const side of [-1,1]){
    for(const [x,y] of [[-1,0],[1,0],[-1,1],[1,0],[1,1],[-1,1]]){
      p.push(x*side*.5,y,side*.5*(1-y));uv.push((x+1)/2,y);
    }
  }
  top.setAttribute("position",new T.Float32BufferAttribute(p,3));
  top.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
  top.computeVertexNormals();
  instances(top,haze(new T.MeshLambertMaterial({map:k.texture(terracottaMap),side:T.DoubleSide})),shingles,true);
}
