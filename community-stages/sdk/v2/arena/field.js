"use strict";

function banners(k,parent,label,x,y,z,w,h,background="#172749",ink="#dcff44"){
  const canvas=document.createElement("canvas");canvas.width=448;canvas.height=132;
  const g=canvas.getContext("2d");
  g.fillStyle=background;g.fillRect(0,0,448,132);
  g.font="italic 1000 104px Arial,sans-serif";g.textAlign="center";g.fillStyle=ink;
  g.fillText(label,217,105,407);
  const tex=new k.T.CanvasTexture(canvas);tex.encoding=k.T.sRGBEncoding;tex.anisotropy=4;
  const plate=k.mesh(parent,new k.T.MeshBasicMaterial({map:tex,side:k.T.DoubleSide}),
    new k.T.PlaneGeometry(w,h),x,y,z);
  return plate;
}

function stadium(k,layout="runway"){
  const {T,main,group,mat,box,cylinder,ring,mesh,color,v,instances}=k;
  const field=group(main);
  const lane=mat(0xbc4038,.008,.899),white=mat(0xfffaf1),blue=mat(0x153980),teal=mat(0x04b0b0);
  const grass=mat(0x498835,.022,.84);
  grass.onBeforeCompile=shader=>{
    shader.vertexShader="varying vec3 turf;\n"+shader.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\n turf=(modelMatrix*vec4(position,1.)).xyz;");
    shader.fragmentShader="varying vec3 turf;\n"+shader.fragmentShader.replace("#include <color_fragment>",
      "#include <color_fragment>\n diffuseColor.rgb*=.832+.149*step(.5,fract(turf.x*.076))+.159*fract(sin(dot(turf.xz,vec2(17.7,13.2)))*3421.);");
  };
  box(field,grass,12,-.14,0,206,.221,160);
  box(field,lane,24,-.087,-30,182,.146,7.4);
  for(let j=0;j<7;j++)box(field,white,23,-.009,-27.1-j,180,.012,.057);
  const map=k.texture(workshopMap);
  const crowd=mesh(field,new T.MeshBasicMaterial({map,side:T.DoubleSide,fog:false}),
    new T.PlaneGeometry(154,86),0,23.1,-58);
  crowd.castShadow=crowd.receiveShadow=false;
  k.sun.intensity=1.044;k.sun.color.copy(color(0xfff8ef));k.rim.intensity=.774;
  k.skyLight.intensity=.591;
  const flags=[],posts=[];
  for(let x=-45;x<=90;x+=6){
    const sign=group(field,x,0,layout==="circle"?-26.13:-8.97);
    const stripe=x%4===1;
    box(sign,stripe?blue:teal,0,.358,0,5.976,.741,.268);
    for(let j=-3;j<4;j++)box(sign,white,-1.793+j*.18,.36,.142,.069,.384,.036).rotation.z=-.36;
    banners(k,sign,x%4===3?"RELAY":"ATHLETICS",.583,.391,.142,2.328,.596,
      stripe?"#224897":"#009b9c","#ffffff");
    if(x%4!==1)continue;
    cylinder(sign,white,-2,.956,-.52,.031,2.799);
    const pole=group(sign,-2,2.263,-.517);
    for(let j=0;j<9;j++){
      const strip=box(pole,j>=7?teal:blue,.077+j*.143,-.279,0,.161,.586,.014);
      flags.push([strip,j,x]);
    }
    posts.push([x,-.005,7.566,.108,.017,2.296,0xffffff]);
  }
  if(layout==="runway"||layout==="pit"){
    const end=layout==="pit"?12:0;
    box(field,lane,(end-47)*.5,-.063,0,end+47,.121,2.795);
    for(const d of [-1,1])box(field,white,(end-47)*.5,.002,d*1.199,end+47,.012,.057);
    for(let j=-39;j<end;j++){
      for(const d of [-1,1])posts.push([j,.005,d*1.313,.042,.02,j%5===0?.156:.081,0xffdfd2]);
      if(j%5===0){
        const board=banners(k,field,String(Math.abs(j)),j,.188,-1.67,.596,.344);
        board.rotation.x=-.231;
      }
    }
    box(field,white,-.093,.009,0,.186,.02,2.743);
  }else{
    cylinder(field,mat(0xa3b7b7),0,-.026,0,1.23,.071,1.23,64);
    ring(field,white,0,.018,0,1.222,.036);
    for(const d of [-1,1])box(field,white,0,0,d*1.391,.067,.029,.461);
  }
  if(layout!=="pit"){
    for(const d of [-1,1])box(field,white,37.2,-.021,d*13.489,79,.031,.068).rotation.y=-d*.316;
    for(let j=5;j<=80;j+=5){
      const r=j,c=.325;
      const segment=ring(field,white,0,-.021,0,r,.028,c*2);
      segment.rotation.order="YXZ";segment.rotation.y=c;
      if(j%10===0)banners(k,field,j+" m",j,.326,-3.35,.968,.413);
    }
  }
  instances(new T.BoxGeometry(),new T.MeshLambertMaterial(),posts);
  const line=new T.MeshBasicMaterial({color:color(0xe7ff34)});
  const mark=group(field);
  box(mark,line,0,0,0,.106,.026,2.598);
  for(const d of [-1,1]){
    for(let j=0;j<3;j++)box(mark,line,-.15-j*.231,.018,d*1.032,.11,.023,.3).rotation.y=d*.587;
    cylinder(mark,line,0,.139,d*1.269,.018,.27,.081);
  }
  const stop=(x,show=true)=>{mark.position.set(x,.026,0);mark.visible=show;};
  stop(0,false);
  function look(from,to,roll=0,fov=49){
    k.look(from,to,roll,fov);
    const dir=to.clone().sub(from).setY(0).normalize();
    crowd.position.copy(to).addScaledVector(dir,58);
    crowd.position.y=23.1;
    crowd.rotation.y=Math.atan2(-dir.x,-dir.z);
  }
  function update(t){
    if(!k.reduced)for(const [strip,n,x] of flags){
      strip.position.z=n*.017*Math.sin(t*4.785-n*.841+x);
      strip.rotation.y=n*.058*Math.cos(t*4.785-n*.841+x);
    }
  }
  return {field,look,stop,update};
}
