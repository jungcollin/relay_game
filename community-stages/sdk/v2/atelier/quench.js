"use strict";

function quenchBath(k) {
  const {T,main,group,box,cylinder,ring,mat,m}=k;
  const bath=group(main);
  box(bath,m.walnut,0,.073,0,3.91,.14,1.44,.034);
  for(const sign of [-1,1]){
    box(bath,m.wood,sign*1.87,.49,0,.11,.911,1.418,.024);
    for(let j=-3;j<=3;j++){
      box(bath,m.wood,j*.521,.502,sign*.652,.516,.88,.12,.013);
    }
    for(const y of [.228,.786]){
      box(bath,m.iron,0,y,sign*.725,3.902,.135,.073,.02);
      box(bath,m.iron,1.931*sign,y,0,.069,.136,1.5,.014);
      for(let j=-3;j<=3;j++)cylinder(bath,m.brass,j*.54,y,sign*.767,.033,.034,.03,6).rotation.x=Math.PI/2;
    }
    box(bath,m.bronze,0,.963,sign*.649,3.854,.069,.136,.018);
    box(bath,m.bronze,sign*1.876,.963,0,.105,.069,1.29,.018);
  }
  const water=mat(0x0c738f,.43,.108,{transparent:true,opacity:.81,envMapIntensity:2.17});
  const g=new T.PlaneGeometry(3.657,1.213,64,22);
  g.rotateX(-Math.PI/2);
  k.mesh(bath,water,g,0,.88,0);
  const p=g.attributes.position;
  const vapour=mat(0xd3f4ff,0,.25,{transparent:true,depthWrite:false});
  const steam=Array.from({length:36},()=>{
    const q=k.random();
    return {obj:k.oval(bath,vapour,0,0,0,.054),q,x:k.random()*2.4-1.2,z:k.random()*.68-.34};
  });
  const crest=mat(0x72e0fd,.17,.24,{transparent:true,opacity:.66});
  const waves=[0,1,2,3].map(n=>ring(bath,crest,0,.904,0,.4,.015));
  function update(time,power,spread=1){
    const t=k.reduced?0:time;
    const amount=Stage.clamp(power);
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),z=p.getZ(j);
      const r=Math.sqrt(z*z+.41*x*x);
      p.setY(j,.008*Math.sin(x*8+z*12-t*3)+amount*.046*Math.sin(r*19-t*9)/(1.15+r));
    }
    p.needsUpdate=true;g.computeVertexNormals();
    waves.forEach((o,j)=>{
      const u=(t*.75+j*.25)%1;
      o.visible=amount>.1;
      o.scale.set(u*3.8*spread,.061+u*1.19,1);
      o.position.y=.89+.014*Math.sin(u*12);
    });
    vapour.opacity=.13*amount;
    steam.forEach(({obj,q,x,z})=>{
      const u=(t*.79+q)%1;
      obj.visible=amount>.015;
      obj.position.set(x*spread+.19*Math.sin(q*23+u*4),.91+u*1.64,z);
      obj.scale.setScalar((.066+.153*u)*(1-u**4)*amount);
    });
  }
  update.group=bath;
  return update;
}
