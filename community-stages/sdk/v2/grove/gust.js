"use strict";

function windLeaves(k,tint=0xffb458){
  const {T,range,main}=k;
  const leaf=new T.OctahedronGeometry(1);
  const n=k.reduced?11:87;
  const swarm=new T.InstancedMesh(leaf,k.mat(tint,.013,.574),n);
  const pose=new T.Object3D();
  const seeds=Array.from({length:n},()=>[range(0,1),range(.167,3.129),range(-2.16,9.649),range(.5,1.51)]);
  swarm.frustumCulled=false;main.add(swarm);
  return (t,x,y,z,strength)=>{
    swarm.visible=!!strength;
    if(!strength)return;
    swarm.position.set(x,y,-z);
    swarm.count=Math.ceil(n*Math.abs(strength));
    seeds.forEach(([phase,h,d,w],j)=>{
      const f=(phase+t*w*(k.reduced?.445:1.196))%1;
      if(j>=swarm.count)return;
      pose.scale.set(.118*w,.047*w,.014);
      pose.position.set((f-.5)*13*Math.sign(strength),h+.398*Math.sin(6*f+phase),-d);
      pose.rotation.set(11*f+j,w*3,.541*Math.sin(9*f+j));pose.updateMatrix();
      swarm.setMatrixAt(j,pose.matrix);
    });
    swarm.instanceMatrix.needsUpdate=true;
  };
}
