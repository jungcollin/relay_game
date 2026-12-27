"use strict";

function waterworks(k){
  const {T,m,mat,group,box,rod,cylinder}=k;
  const rock=k.texture(graniteMap);
  const concrete=mat(0xd4d3ca,.036,.772,{bumpMap:rock,bumpScale:.063,map:rock});
  const safety=mat(0xff9e18,.134,.346);
  const vermilion=mat(0xb93618,.327,.388,{bumpMap:m.iron.bumpMap,bumpScale:.013});
  const enamel=mat(0x19576b,.236,.318,{bumpMap:m.iron.bumpMap,bumpScale:.017});
  const stop=new T.MeshBasicMaterial({color:0xff3612}),go=new T.MeshBasicMaterial({color:0x3dffc1});
  const c=document.createElement("canvas");
  c.width=c.height=128;
  const g=c.getContext("2d");
  g.fillStyle="#141e27";g.fillRect(0,0,128,128);
  g.fillStyle="#ffad1a";g.transform(1,0,-.5,1,0,0);
  for(let j=0;j<4;j++)g.fillRect(64*j,0,31,128);
  const stripes=new T.CanvasTexture(c);
  stripes.encoding=T.sRGBEncoding;stripes.wrapS=T.RepeatWrapping;stripes.repeat.set(4,1);
  const hazard=mat(0xffffff,.104,.539,{map:stripes});
  function rail(parent,x,y,z,length,scale=1){
    const a=group(parent,x,y,z);
    const n=Math.ceil(length/(1.854*scale));
    for(let j=0;j<=n;j++)cylinder(a,safety,(j/n-.5)*length,.437*scale,0,.037*scale,.926*scale,.037*scale,8);
    for (const h of [.42,.91])rod(a,safety,[-length/2,h*scale,0],[length/2,h*scale,0],.041*scale);
    return a;
  }
  function ladder(parent,x,y,z,h){
    const a=group(parent,x,y,z);
    for(const d of [-1,1])cylinder(a,safety,d*.323,h*.5,0,.044,h);
    for(let j=.18;j<h;j+=.386)box(a,m.steel,0,j,0,.643,.059,.073);
    return a;
  }
  return {concrete,safety,vermilion,enamel,stop,go,hazard,rail,ladder};
}


function torrent(k){
  const t={value:0};
  const water=k.mat(0x3c8e9f,.115,.289,{side:k.T.DoubleSide});
  water.onBeforeCompile=shader=>{
    shader.uniforms.jetTime=t;
    shader.uniforms.suds={value:k.m.leather.bumpMap};
    shader.vertexShader="varying vec2 vf;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvf=uv;");
    shader.fragmentShader="varying vec2 vf;uniform sampler2D suds;uniform float jetTime;\n"+
      shader.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 v=vec2(vf.x*.51,vf.y*.186+jetTime*.247);
        float curl=texture2D(suds,v*.27).r;
        v.x+=.046*curl+.017*sin(19.*v.x-jetTime*3.)*(1.-vf.y);
        float whirl=(texture2D(suds,v).r-.522)*5.+(texture2D(suds,v*vec2(.48,.238)).r-.509)*6.;
        float w=1.-vf.y;
        float air=smoothstep(.04,.98,.213+whirl+.6*w*w+.43*pow(abs(vf.x-.5)*2.,3.));
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.98,1.),air);
      `);
  };
  return {water,update:time=>{t.value=k.reduced?0:time;}};
}
