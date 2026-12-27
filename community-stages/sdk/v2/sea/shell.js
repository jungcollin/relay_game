"use strict";

function scallops(k,rows=26){
  const {T,m,mat,group,mesh}=k;
  const enamel=mat(0xe7be8b,.142,.408,{bumpMap:m.leather.bumpMap,bumpScale:.018,side:T.DoubleSide});
  const lining=mat(0xffddc1,.266,.191,{side:T.DoubleSide});
  const shell=new T.PlaneGeometry(1,1,48,rows),p=shell.attributes.position;
  for(let j=0;j<p.count;j++){
    const t=1-shell.attributes.uv.getY(j),a=(shell.attributes.uv.getX(j)-.5)*2.261;
    const h=Math.sin(Math.PI*t);
    const r=t*(1.613+.062*Math.cos(a*38)+.038*Math.cos(a*7));
    p.setXYZ(j,r*Math.sin(a)*.77,h*(.421+.041*Math.cos(a*38))*(1-a*a*.74),r*Math.cos(a));
  }
  shell.computeVertexNormals();
  const pearl=mat(0xfff6e4,.421,.165,{envMapIntensity:2.26});
  function create(parent,x,y,z,size=.34,angle=0,open=.09,gem=false){
    const b=group(parent,x,y,z);
    b.scale.setScalar(size);b.rotation.y=angle;
    const lower=mesh(b,enamel,shell,0,0,-.73);
    lower.scale.y=-1;
    const upper=mesh(b,open>.44?lining:enamel,shell,0,0,-.73);
    upper.rotation.x=-open;
    if(gem)k.oval(b,pearl,0,.122,.029,.419);
    return b;
  }
  return create;
}
