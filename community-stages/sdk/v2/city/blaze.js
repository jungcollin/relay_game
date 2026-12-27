"use strict";

// Wind and the moving hot core use the same clock. A second flame at right angles
// keeps the fire visible when a window or crate is seen from the side.
function blaze(k,parent,width,height){
  const {T,mesh,group}=k;
  const base=group(parent);
  const flame=new T.ShaderMaterial({
    uniforms:{clock:{value:0},wind:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`varying vec2 st;
    void main(){
      st=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:`uniform float clock,wind;varying vec2 st;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.54531);}
    float noise2d(vec2 p){
      vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      float y=st.y,x=st.x-.5-y*wind*.15;
      vec2 uv=vec2(x*6.5,y*4.-clock*2.251);
      float flow=noise2d(uv)+.43*noise2d(uv*2.21+clock)+.21*noise2d(uv*4.2);
      float fuel=1.252-y*1.411-2.5*abs(x+.071*y*sin(y*12.-clock*3.2))+(flow-.871)*.967;
      float mask=smoothstep(0.,.087,st.x)*(1.-smoothstep(.914,1.,st.x));
      float core=smoothstep(.061,1.16,fuel);
      vec3 c=mix(vec3(.551,.039,.009),vec3(1.,.412,.021),min(core*3.47,1.));
      c=mix(c,vec3(1.,.876,.108),smoothstep(.29,.683,core));
      c=mix(c,vec3(1.,1.,.877),smoothstep(.657,1.,core));
      float a=smoothstep(-.119,.232,fuel)*mask*(1.-smoothstep(.847,.999,y))*smoothstep(0.,.066,y);
      gl_FragColor=vec4(c,a);
    }`
  });
  const geo=new T.PlaneGeometry(width,height);
  mesh(base,flame,geo,0,height*.46,0);
  const cross=mesh(base,flame,geo,0,height*.46,0);
  cross.rotation.y=Math.PI/2;cross.scale.x=.731;
  const pos=new Float32Array(87);
  const sparks=new T.BufferGeometry();
  sparks.setAttribute("position",new T.BufferAttribute(pos,3));
  const points=new T.Points(sparks,new T.PointsMaterial({color:0xffab2b,size:.041,transparent:true,depthWrite:false}));
  points.frustumCulled=false;base.add(points);
  const seed=k.range(0,11);
  return (t,power=1,wind=0)=>{
    base.visible=power>.008;
    if(!base.visible)return;
    flame.uniforms.clock.value=t+seed;flame.uniforms.wind.value=wind;
    base.scale.set(Math.sqrt(power),power,Math.sqrt(power));
    points.visible=!k.reduced;
    for(let n=0;n<29;n++){
      const q=(n*.618+t*(.743+.123*Math.cos(n)))%1;
      pos[n*3]=width*(Math.sin(n*2.27+q*1.159)*.273+wind*q*q*.436);
      pos[n*3+1]=(q+.041)*height;
      pos[n*3+2]=width*Math.cos(n*2.41)*.159;
    }
    sparks.attributes.position.needsUpdate=true;
  };
}
