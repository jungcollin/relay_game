"use strict";

function street(k,size=64){
  const {T,mesh,mat,main,range,instances}=k;
  const map=k.texture(asphaltMap);
  map.repeat.setScalar(size/5.2);
  const street=mesh(main,mat(0xc9d5ed,.016,.776,{map,bumpMap:map,bumpScale:.017}),
    new T.PlaneGeometry(size,size));
  street.rotation.x=-Math.PI/2;street.castShadow=false;
  const blocks=[],paint=[],light=[],crowns=[];
  const line=(x,z,w,l,c=0xfff9e2,az=0)=>paint.push([x,.013,z,w,.018,l,c,az]);
  function tree(x,z,h=3.44){
    blocks.push([x,.293,z,1.116,.546,1.116,0xc8b39e],[x,h*.42,z,.188,h*.76,.187,0x533835]);
    for(let i=0;i<13;i++){
      const a=i*2.399,d=range(.157,.871);
      const b=range(.511,.914);
      crowns.push([x+Math.cos(a)*d,h+.934-d*1.43+range(-.291,.291),z+Math.sin(a)*d,b,b*1.057,b,
        [0x617f39,0x97b342,0x345f38,0x598a46][i%4],a,a*.3]);
    }
  }
  function lamp(x,z,d=1){
    blocks.push([x,1.892,z,.165,3.829,.155,0x233245],[x,.611,z,.294,1.078,.298,0x243550],
      [x+d*.512,3.853,z,1.178,.144,.165,0x283853],[x+d*1.086,3.686,z,.672,.169,.446,0x234254]);
    light.push([x+d*1.089,3.578,z,.587,.079,.377,0xffdb6d]);
  }
  function apartment(x,z,stories,c=0xd06043){
    const h=stories*2.9;
    blocks.push([x,h*.5,z,6.79,h,5.1,c],[x,h,z,7.096,.32,5.399,0xb5b3b8],
      [x+1.493,h+.456,z,1.65,.838,1.44,0x83796b]);
    const d=z>0?-1:1;
    for(let i=0;i<stories;i++){
      const y=1.297+i*2.901;
      for(let j=-1;j<=1;j++){
        const a=x+j*1.957;
        blocks.push([a,y,z+d*2.564,1.33,1.818,.081,0xe8cead],[a,y-.909,z+d*2.662,1.513,.117,.337,0xab9785]);
        for(const sign of [-1,1]){
          (k.random()<.28?light:blocks).push([a+sign*.311,y,z+2.626*d,.534,1.588,.032,
            k.random()<.36?0xf5be7a:0x26475e]);
        }
        blocks.push([x+3.41*(x>0?-1:1),y,z+j*1.527,.103,1.693,.934,0x29465c]);
      }
    }
  }
  function bake(){
    const g=new T.BoxGeometry();
    instances(g,mat(0xffffff,.188,.574),blocks,true);
    instances(g,mat(0xffffff,.021,.749),paint);
    instances(g,new T.MeshBasicMaterial(),light);
    instances(new T.IcosahedronGeometry(1,0),mat(0xffffff),crowns,true);
  }
  return {line,tree,lamp,apartment,blocks,bake};
}
