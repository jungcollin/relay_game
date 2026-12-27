"use strict";

// Side view of the shelf. The collision profile runs along X at z=0.
function seaBed(k,floor,length=64,start=-26,lane=0){
  const {T,mesh,instances,range,mat,haze}=k;
  const stone=mat(0x86b2a2,.031,.94,{bumpMap:k.m.wood.bumpMap,bumpScale:.046});
  const bed=mat(0xb5a877,.008,.817,{bumpMap:k.m.leather.bumpMap,bumpScale:.142});
  const tick={value:0};
  function refract(material){
    material.onBeforeCompile=shader=>{
      shader.uniforms.tide=tick;
      shader.fragmentShader="uniform float tide;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        vec2 p=(vec4(vViewPosition,0.)*viewMatrix).xz-cameraPosition.xz;
        vec2 j=p*3.21;
        float a=sin(j.x+tide*.63+sin(j.y*.543+tide))+.66*sin(j.y*1.63+j.x*.86+tide*.7);
        float b=cos(j.y-tide*.82+sin(j.x-.68*tide))-.84*sin(j.x-.83*j.y+tide*.51);
        float line=pow(.5+.5*cos(2.3*length(vec2(a,b))),9.);
        diffuseColor.rgb*=vec3(.33,.724,.94)+vec3(.63,1.26,1.48)*line;
      `);
    };
    return haze(material);
  }
  const across=Math.ceil((length-start)*3);
  const g=new T.PlaneGeometry(length-start,48,across,48);
  const p=g.attributes.position;
  for(let j=0;j<p.count;j++){
    const x=p.getX(j)+.5*(start+length),z=21+p.getY(j);
    const h=floor(x)+Math.min(1,Math.abs(z)*.394)*(.319*Math.sin(x*.673+z)+.208*Math.cos(x*1.76-z));
    p.setXYZ(j,x,h,-z);
  }
  g.computeVertexNormals();
  mesh(k.main,refract(bed),g).castShadow=false;
  const cliff=new T.PlaneGeometry(length-start,1,across,4);
  const lip=cliff.attributes.position;
  for(let n=0;n<lip.count;n++){
    const row=Math.floor(n/(across+1)),j=p.count-1-across+n%(across+1);
    const x=p.getX(j),y=p.getY(j);
    lip.setXYZ(n,x,y-[0,.343,1.431,3.792,28][row],3+Math.min(row,2)*(.188+.094*Math.sin(3*x)));
  }
  cliff.computeVertexNormals();
  mesh(k.main,mat(0x215765,.033,.874,{bumpMap:k.m.wood.bumpMap,bumpScale:.34}),cliff).castShadow=false;
  const pebbles=[],reefs=[],plants=[];
  for(let j=0;j<(length-start)*8;j++){
    const x=range(start,length),z=lane+range(-2.25,18);
    const r=range(.073,.39);
    pebbles.push([x,floor(x)-.095,z,r,.87*r,1.16*r,j%3?0xbda979:0x915a33,j,.19]);
    if(j%7===0){
      const a=range(.788,1.863),b=range(2.61,14.67);
      reefs.push([x,floor(x)-.298,lane+b,a,range(.45,1.65)*a,a*1.26,j%3?0x317280:0x37615c,j,.13*Math.sin(j)]);
      const w=j%4?0x45823e:0xad572d;
      for(let n=0;n<7;n++){
        const xx=x+range(-.591,.594),h=range(.253,1.993);
        plants.push([xx,floor(xx)+h*.38,lane+b*.62,.107,h,.149,w,range(-.81,.74),range(-.822,.931)]);
      }
    }
  }
  instances(new T.DodecahedronGeometry(1,0),stone,pebbles,true);
  instances(new T.IcosahedronGeometry(1,1),refract(mat(0xc2e8f4,.013,.721)),reefs,true);
  instances(new T.ConeGeometry(.817,1,5),haze(mat(0xe7ffd3)),plants);
  const drift=new T.BufferGeometry(),arr=new T.BufferAttribute(new Float32Array(381*3),3);
  for(let n=0;n<arr.count;n++)arr.setXYZ(n,range(-27,27),range(0,14),range(-12,5));
  drift.setAttribute("position",arr);
  const plankton=new T.Points(drift,new T.PointsMaterial({color:0xc1ffff,transparent:true,
    size:.032,opacity:.589,depthWrite:false,blending:T.AdditiveBlending}));
  k.main.add(plankton);
  const aa=arr.array.slice();
  return (x,y,t)=>{
    plankton.visible=!k.reduced;
    tick.value=k.reduced?0:t;
    if(!plankton.visible)return;
    for(let n=0;n<arr.count;n++){
      const j=n*3;
      arr.setXYZ(n,(aa[j]+54*12+27-x)%54+x-27,aa[j+1]+y-7+.228*Math.sin(t+aa[j+2]),aa[j+2]);
    }
    arr.needsUpdate=true;plankton.frustumCulled=false;
  };
}

// A single draw creates a school of fusiform fish, facing left.
function shoal(k,parent,quantity=11,tint=0xffac2e,width=1.569){
  const {T,range}=k,verts=[],faces=[],colors=[];
  const body=k.color(tint),stripe=k.color(0xfffabb),eye=k.color(0x071521);
  for(let n=0;n<quantity;n++){
    const base=verts.length/3;
    const x=range(-width,width),y=range(-.498,.494),z=range(-.73,.643),r=range(.789,1.361);
    for(const [i,j,d] of [[-.422,.026,0],[-.142,.182,0],[-.073,-.128,0],[-.118,0,.129],
      [-.127,0,-.134],[.31,.009,0],[.529,.161,.029],[.477,-.161,0],
      [-.307,.069,.108],[-.246,.022,.115],[-.246,.081,.116],[-.103,.149,0],[.114,.254,0],[.118,.063,0]]){
      verts.push(x+r*i,y+r*j,z+r*d);
      (verts.length/3-base===3?stripe:verts.length/3-base>=9&&verts.length/3-base<=11?eye:body).toArray(colors,colors.length);
    }
    for(const i of [0,1,3,0,3,2,3,1,5,3,5,2,0,4,1,0,2,4,1,4,5,4,2,5,5,6,7,8,9,10,11,12,13])faces.push(base+i);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(verts,3));
  g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  g.setIndex(faces);g.computeVertexNormals();
  return k.mesh(parent,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.371,metalness:.127}),g);
}
