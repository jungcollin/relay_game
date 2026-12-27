"use strict";

// Surface decoration is evaluated on the clay, so glaze and cracks turn with the vessel.
function porcelain(k,parent,kind) {
  const {m,mat,vase,ring,group,color}=k;
  const obj=group(parent);
  const profiles=[
    [[.46,0],[.46,.083],[.51,.103],[.636,.192],[.805,.342],[.929,.557],[.978,.78],[.994,.967],[.97,1.19],[.88,1.43],[.756,1.57],[.57,1.738],[.36,1.85],[.334,1.915],[.34,2.026],[.369,2.05]],
    [[.31,0],[.32,.08],[.367,.145],[.448,.357],[.622,.725],[.708,1.074],[.701,1.225],[.662,1.309],[.563,1.435],[.34,1.522],[.182,1.65],[.173,1.739],[.24,1.781],[.231,1.814]],
    [[.386,0],[.397,.11],[.48,.201],[.554,.365],[.555,.55],[.498,.702],[.318,.967],[.225,1.14],[.209,1.348],[.246,1.65],[.392,1.841],[.391,1.896]]
  ];
  const profile=profiles[kind],height=profile.at(-1)[1];
  const glaze=mat(kind?0x719f90:0x132f64,.106,.222,{envMapIntensity:1.68});
  const coverage={value:new Float32Array(12).fill(1)},fissures={value:0};
  const heat={value:0};
  glaze.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{coverage,fissures,fire:heat});
    shader.vertexShader="varying vec3 pos;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\npos=position;");
    shader.fragmentShader=`varying vec3 pos;
      uniform float coverage[12];
      uniform float fissures;
      uniform float fire;
      vec2 seed(vec2 p){
        return fract(sin(vec2(dot(p,vec2(81.4,34.2)),dot(p,vec2(244.76,84.25))))*17641.672);
      }
      float edge(vec2 p) {
        vec2 base=floor(p);
        vec2 f=p-base,dist=vec2(9.);
        for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
          vec2 cell=vec2(float(x),float(y));
          vec2 delta=cell+.15+.7*seed(cell+base)-f;
          float d=dot(delta,delta);
          dist=vec2(min(dist.x,d),min(dist.y,max(dist.x,d)));
        }
        return 1.-smoothstep(.01,.048,dist.y-dist.x);
      }
      `+shader.fragmentShader.replace("#include <emissivemap_fragment>",`
        #include <emissivemap_fragment>
        float theta=atan(pos.x,pos.z);
        float u=fract(theta/6.2831853+.5);
        float y=pos.y/${height.toFixed(4)};
        float grain=sin(theta*13.+3.*sin(y*7.))+cos(y*47.)+sin(theta*38.);
        float band=abs(y-.48);
        float rim=smoothstep(.973,.982,y)+1.-smoothstep(.041,.048,y);
        float ink=1.-smoothstep(.009,.015,abs(band-.232));
        ink+=1.-smoothstep(.002,.005,abs(band-.209));
        float inside=1.-smoothstep(.147,.173,band);
        float x=fract(u*12.)-.5;
        vec2 petal=vec2(x,(y-.48)*2.86);
        float l=length(petal);
        float a=atan(petal.x,petal.y);
        float flower=abs(l-(.267+.076*cos(a*6.+y*4.)));
        float design=inside*(1.-smoothstep(.013,.031,flower)+1.-smoothstep(.086,.097,l));
        design+=smoothstep(.262,.299,band)*(1.-smoothstep(.014,.033,abs(band-.345-.062*cos(theta*18.))));
        vec3 clay=diffuseColor.rgb*(1.+grain*.039);
        float surface=0.;
        for(int j=0;j<12;j++)surface+=step(float(j),u*12.)*(1.-step(float(j+1),u*12.))*coverage[j];
        float liquid=smoothstep(.957,1.035,y+surface*1.18+.072*grain*(1.-surface));
        vec2 uvClay=vec2(u*36.,y*19.)+.027*grain;
        float cracks=fissures>0.?edge(uvClay):0.;
        vec3 pigment=${kind?"vec3(.012,.043,.036)":"vec3(.95,.843,.6)"};
        clay=mix(clay,pigment,min(1.,design)*.921);
        clay=mix(clay,vec3(.736,.416,.116),min(1.,ink+rim)*.856);
        clay*=1.-.63*cracks*smoothstep(.0,.15,fissures-y*.88);
        diffuseColor.rgb=mix(vec3(.345,.146,.077)*(1.+.056*grain),clay,liquid);
        roughnessFactor=mix(.81,.183,liquid);
        totalEmissiveRadiance+=vec3(.83,.149,.03)*fire*fire*(1.+.085*grain);
      `);
  };
  vase(obj,glaze,0,0,0,profile,.042);
  ring(obj,m.brass,0,height,0,profile.at(-1)[0],.016);
  ring(obj,m.bronze,0,.048,0,profile[0][0],.022);
  return {obj,coverage:coverage.value,fissures,heat};
}
