"use strict";

// The noise is evaluated in local coordinates so latitude bands and cloud vortices turn with the sphere.
function planet(k,parent,r,style="sea",rings=false) {
  const {T,mesh,group,color}=k;
  const colours={
    sea:[0x10214c,0x338fc1,0xb4edec,0x5bceff],
    rust:[0x451823,0xda6537,0xffe9bf,0xff8c66],
    plum:[0x211256,0x9762dd,0xffc9fd,0xed82f8],
    dune:[0x69301a,0xe6ac6d,0xfff0c6,0xffb264],
    moon:[0x292c38,0x8a8791,0xebe2d5,0xe2e8f6]
  };
  const [night,mid,day,air]=colours[style].map(color);
  const tilt=group(parent),world=group(tilt);
  const material=new T.ShaderMaterial({
    uniforms:{night:{value:night},mid:{value:mid},day:{value:day},air:{value:air},
      bands:{value:style==="dune"||style==="plum"?1:0}},
    vertexShader:`
      varying vec3 local, N, ray;
      void main(){
        local=normal;N=mat3(modelMatrix)*normal;
        ray=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 local, N, ray;
      uniform vec3 night,mid,day,air;
      uniform float bands;
      float pulse(vec3 p){
        p=fract(p*.1031);
        p+=dot(p,p.yzx+21.73);
        return fract((p.x+p.y)*p.z);
      }
      float noise3(vec3 t){
        vec3 p=floor(t),d=fract(t);
        d=d*d*(3.-2.*d);
        vec3 x=vec3(1.,0.,0.),y=x.yxz,z=x.yzx;
        return mix(mix(mix(pulse(p),pulse(p+x),d.x),mix(pulse(p+y),pulse(p+y+x),d.x),d.y),
          mix(mix(pulse(p+z),pulse(p+x+z),d.x),mix(pulse(p+y+z),pulse(p+1.),d.x),d.y),d.z);
      }
      void main(){
        vec3 p=normalize(local),n=normalize(N);
        vec3 light=normalize(vec3(-.89,.521,.28));
        float incidence=dot(n,light);
        float phase=noise3(p*8.)*.6+noise3(p*26.)*.3+noise3(p*94.)*.1;
        float latitude=(p.y+phase*.048)*113.;
        float clouds=noise3(p*8.+phase*2.)*.58+noise3(p*19.+phase*5.)*.24+
          noise3(p*46.+phase*7.)*.13+noise3(p*187.)*.05;
        float g=mix(phase,.53+.15*sin(latitude*.31)+.084*cos(latitude)+.063*sin(latitude*4.2),bands);
        vec3 hue=mix(night,mid,smoothstep(.36,.69,g));
        hue=mix(hue,day,smoothstep(.49,.74,clouds)*.86);
        float edge=1.-max(0.,dot(n,normalize(ray)));
        hue=hue*(.012+1.28*max(0.,incidence))+night*.039;
        hue+=air*(pow(edge,3.)*.44+pow(edge,11.)*1.5)*smoothstep(-.68,.61,incidence);
        gl_FragColor=vec4(hue,1.);
        #include <encodings_fragment>
      }`
  });
  const ball=mesh(world,material,new T.SphereGeometry(r,92,64));
  ball.castShadow=ball.receiveShadow=false;
  if(rings){
    const trim=new T.ShaderMaterial({
      uniforms:{tint:{value:day},radius:{value:r}},
      vertexShader:`varying vec3 p;void main(){
        p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader:`varying vec3 p;uniform vec3 tint;uniform float radius;
        void main(){
          float r=length(p.xy)/radius;
          float dust=.5+.16*cos(228.*r)+.15*sin(124.*r)+.175*cos(43.*r);
          float lane=smoothstep(.031,.045,abs(r-1.82))*smoothstep(.004,.013,abs(r-1.59));
          float shade=smoothstep(.81,1.,length(vec2(p.y,min(0.,p.x)))/radius);
          gl_FragColor=vec4(tint*(.082+.8*shade),lane*dust*(1.-smoothstep(1.91,2.27,r))*smoothstep(1.19,1.24,r));
          #include <encodings_fragment>
        }`,
      transparent:true,side:T.DoubleSide,depthWrite:false
    });
    const orbit=mesh(tilt,trim,new T.RingGeometry(r*1.2,r*2.27,152));
    orbit.rotation.x=-Math.PI/2;
  }
  return {tilt,world};
}

function starGlow(k){
  const dim=128,data=new Uint8Array(dim*dim*4);
  for(let j=0;j<data.length;j+=4){
    const u=((j/4)%dim)/64-1,v=Math.floor(j/(dim*4))/64-1;
    const r=Math.hypot(u,v);
    data[j]=data[j+1]=data[j+2]=255;
    data[j+3]=255*Math.min(1,Math.max(0,Math.exp(-r*4.7)-.009+.82*Math.exp(-r*r*44)));
  }
  const map=new k.T.DataTexture(data,dim,dim);map.magFilter=k.T.LinearFilter;map.needsUpdate=true;
  return (parent,hex,size,opacity=1)=>{
    const sprite=new k.T.Sprite(new k.T.SpriteMaterial({map,color:k.color(hex),
      blending:k.T.AdditiveBlending,transparent:true,opacity,depthWrite:false,fog:false}));
    parent.add(sprite);sprite.scale.setScalar(size);return sprite;
  };
}

function stardust(k,count=1200,span=58) {
  const {T,range,scene}=k,groups=[];
  for(let n=0;n<2;n++){
    const vertices=new Float32Array(count*3);
    for(let j=0;j<vertices.length;j+=3){
      const a=range(0,Math.PI*2),r=range(11,span);
      vertices[j]=Math.sin(a)*r;vertices[j+1]=Math.cos(a)*r;vertices[j+2]=range(-180,0);
    }
    const g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(vertices,3));
    const stars=new T.Points(g,new T.PointsMaterial({color:n?0xf6d1a7:0x96d3ff,
      size:n?.089:.132,transparent:true,opacity:.756,depthWrite:false,blending:T.AdditiveBlending}));
    scene.add(stars);groups.push(stars);
  }
  return z=>groups.forEach((o,j)=>{o.position.z=-180*j-360*Math.floor((z+151-180*j)/360);});
}
