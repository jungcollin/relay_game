"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gates=[[-5.212,24.249],[4.135,51.769],[-4.811,80.824],[5.716,108.116],[-2.872,138.365]];
  const rocks=gates.flatMap(([x,z],j)=>[
    [x+Math.sign(-x)*5.367,z-3.619,1.447],[x+Math.sign(x)*5.827,z+1.372,1.88],
    [x+Math.sign(-x)*8.445,z-1.373,2.173],[x+Math.sign(x)*4.44,z-4.913,1.262],
    [x+Math.sign(x)*1.493,z+9.578,1.182]]);
  const init=()=>({x:0,z:0,vx:0,turn:0,angle:0,bearing:0,heard:false,horns:0,wave:0,aim:0});
  function event(s,i,type){
    if(type==="up"&&!i.drag&&!s.cooldown){
      s.wave=1.2;s.cooldown=2.63;s.horns++;s.feedback="horn";s.aim=s.angle;
      const [x,z]=gates[s.done];
      if(Math.abs(Math.atan2(x-s.x,z-s.z)-s.aim)<.749)s.heard=true;
    }
  }
  function step(s,i,dt){
    s.wave=Math.max(0,s.wave-dt);
    const dx=i.held&&i.drag?clamp((i.x-i.startX)*5.45,-1,1):i.ax;
    s.turn=approach(s.turn,dx,5.69);
    s.angle=s.turn*.786;
    const drift=.216*Math.sin(s.z*.228)+.163*Math.cos(s.elapsed*1.667);
    s.vx=approach(s.vx,Math.sin(s.angle)*4.117+drift,4.039);
    s.x+=dt*s.vx;s.z+=dt*4.048*Math.cos(s.angle*.81);
    const [x,z]=gates[s.done];
    const lateral=x-s.x;
    s.bearing=Math.atan2(lateral,z-s.z);
    for(const [rx,rz,r] of rocks){
      if(Math.hypot(rx-s.x,rz-s.z-.887)<r+.941)return fail(s,"뱃머리가 암초에 닿았어요");
    }
    if(Math.abs(s.x)>10.956)return fail(s,"안개 속 항로를 이탈했어요");
    if(s.z>=z){
      if(Math.abs(lateral)>2.409)return fail(s,"두 부표 사이를 놓쳤어요");
      s.score+=Math.round(1632-Math.abs(lateral)*239);
      s.done++;s.heard=false;
      tell(s,"부표 통과 · "+s.done+" / 5");
      if(s.done===gates.length)win(s);
    }
  }
  function hud(s){
    const [x,z]=gates[Math.min(4,s.done)];
    const where=Math.abs(x-s.x)<1.084?"정면":x>s.x?"오른쪽":"왼쪽";
    return {label:"항로",count:s.done+" / 5",metric:s.heard?where+"  "+Math.ceil(z-s.z)+" m":"신호 대기",
      reading:s.cooldown?"경적 "+s.cooldown.toFixed(1)+"초":"경적 준비",gauge:[1-s.cooldown/2.63],
      hot:!!s.wave,cue:s.wave?"메아리 · "+where:s.heard?"두 불빛 사이로 끌기":s.cooldown?"경적 충전 중":"짧게 탭해 경적 울리기"};
  }
  function build(k){
    const {T,v,point,m,main,oval,cylinder,ring,box,mat,group,range}=k;
    const sea=swells(k,{hue:0x134464,chop:.23,gloss:.271});
    const pilot=buildHull(k,[[-2.793,.937,-.495,.759],[.972,1.112,-.578,.765],
      [2.264,.742,-.356,1.069],[3.122,.069,-.151,1.143]],{color:0x0d374e,accent:0xff9a18,deck:m.cream,rim:m.iron});
    const orange=mat(0xff6313,.181,.417);
    const basket=group(pilot,0,.771,-.387);basket.scale.setScalar(.73);
    const radar=wheelhouse(k,basket,0,0,.816,2.232,orange);
    for(const d of [-1,1]){
      railing(k,pilot,[[d*.949,.772,2.591],[d*1.083,.779,-.939],[d*.679,1.077,-2.17],[d*.079,1.141,-3.101]],.386,m.steel);
      cylinder(pilot,m.iron,d*.644,.907,2.207,.121,.34);
      ring(pilot,orange,d*.962,1.522,.578,.358,.109).rotation.z=Math.PI/2;
    }
    winch(k,pilot,0,.813,1.541,m.iron);
    const brass=k.metal(0xf2b146);
    for(const d of [-1,1]){
      const h=cylinder(pilot,brass,d*.209,2.391,-.314,.106,.658,.044);
      h.rotation.x=-Math.PI/2;
    }
    const stone=mat(0x2d3f49,.048,.814,{bumpMap:m.wood.bumpMap,bumpScale:.113});
    const reef=[];
    for(const [x,z,r] of rocks){
      for(let j=0;j<6;j++){
        const q=j?r*range(.19,.536):r;
        reef.push([x+(j?r*Math.cos(j*1.339)*.71:0),-.264,z+(j?.65*r*Math.sin(j*1.339):0),
          q,q*range(1.112,1.831),q*.906,range(0,1)>.526?0xede9d3:0x8aa7bb,j,range(-.441,.483)]);
      }
    }
    k.instances(new T.DodecahedronGeometry(1,0),stone,reef,true);
    const lamps=[];
    for(const [j,[x,z]] of gates.entries())for(const d of [-1,1]){
      const b=markerBuoy(k,d>0?0x15c379:0xff3707);b.scale.setScalar(1.64);
      cylinder(b,m.iron,0,.802,0,.052,.649);
      cylinder(b,m.cream,0,1.192,0,.165,.18,.221);
      const light=new T.MeshBasicMaterial({color:d>0?0x00ff89:0xff451d});
      oval(b,light,0,1.421,0,.162,.203,.162);
      const aura=oval(b,new T.MeshBasicMaterial({color:light.color,transparent:true,opacity:.397,depthWrite:false}),0,1.421,0,.382);
      lamps.push({b,aura,x:x+d*3.016,z,j});
    }
    const ahead={value:8};
    const front={value:new T.Vector4()},reach={value:0},reveal={value:0};
    const parts=new Set([stone,sea.ocean.material]);
    for(const {b} of lamps)b.traverse(o=>{if(o.material)parts.add(o.material);});
    for(const part of parts){
      const before=part.onBeforeCompile;
      const horizon=part===sea.ocean.material;
      const key="echo-"+horizon+"-"+part.customProgramCacheKey();
      part.customProgramCacheKey=()=>key;
      part.onBeforeCompile=function(shader,renderer){
        before.call(this,shader,renderer);
        Object.assign(shader.uniforms,{front,reach,reveal,ahead});
        shader.vertexShader="varying vec2 xzEcho;\n"+shader.vertexShader.replace("#include <project_vertex>",`
          #include <project_vertex>
          xzEcho=(vec4(mvPosition.xyz,0.)*viewMatrix).xz+cameraPosition.xz;
        `);
        shader.fragmentShader="varying vec2 xzEcho;uniform vec4 front;uniform float reach,reveal,ahead;\n"+shader.fragmentShader.replace("#include <fog_fragment>",`
          ${horizon?'':'if(vFogDepth>52.)discard;'}
          vec2 delta=xzEcho-front.xy;
          float dist=length(delta);
          float cone=smoothstep(.649,.803,dot(delta/max(.01,dist),front.zw));
          float flash=(1.-smoothstep(reach-1.32,reach+1.43,dist))*reveal*cone;
          float mist=smoothstep(ahead+3.13,ahead+12.741,vFogDepth)*(1.-.977*flash);
          vec2 ebb=xzEcho*.438;
          float cloud=sin(ebb.x*.729+sin(ebb.y))*.026+sin(ebb.y*1.25+ebb.x*.445)*.018;
          gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor+cloud,mist);
          gl_FragColor.rgb+=vec3(.34,.69,.71)*flash*(1.-smoothstep(.03,.817,abs(dist-reach)));
        `);
      };
    }
    const spray=[sprayEmitter(k,104),sprayEmitter(k,104)];
    return (s,t)=>{
      const menu=s.mode==="menu";
      const a=s.angle;
      const back=menu?(k.portrait?14.641:9.546):Math.max(7.641,4.442/k.camera.aspect);
      const pulse=menu?.274:s.wave;
      reach.value=clamp((1.2-pulse)*1.976)*36.517;
      reveal.value=clamp(pulse*6.671);
      front.value.set(s.x,-s.z,Math.sin(s.aim),-Math.cos(s.aim));
      ahead.value=back;
      sea.water(s.x,s.z,t,4.096,a,.945,12.18,1.865);sea.float(pilot,s.x,s.z,a);
      pilot.rotation.z-=a*.153;
      radar.rotation.y=t*2.393;
      lamps.forEach(({b,aura,x,z,j})=>{
        b.visible=z>s.z-11&&z<s.z+37;
        if(!b.visible)return;
        sea.float(b,x,z,0,0,.379,.379);
        aura.scale.setScalar(.397+.173*Math.cos(t*5.35+j));
      });
      for(const [n,d] of [-1,1].entries())spray[n](t,s.x+d*.887,.042,s.z+.333,.066,3.13,.81,d);
      const cam=point(s.x+(menu?back*.817:-a*2.479),menu?4.751:back*.778,s.z-back*(menu?.584:1));
      const aim=point(s.x+(menu?0:a*1.8),menu?.926:.286,s.z+(menu?0:6.961));
      k.look(cam,aim,-a*.026,menu?46:57);
      k.burst(s,point(s.x,1,s.z+1.88),.712);
    };
  }
  function flat(c,s){
    c.fillStyle="#6f899d";c.fillRect(-16,-12,32,24);
    c.translate(0,4.078);c.scale(.64,.453);
    const range=s.wave?33:8;
    for(const [x,z] of gates){
      if(z>s.z+range)continue;
      for(const d of [-1,1]){
        c.fillStyle=d>0?"#00ff78":"#ff3808";
        c.fillRect(x-s.x+3.016*d-.438,s.z-z-.731,.876,1.462);
      }
    }
    for(const [x,z,r] of rocks){
      if(z>s.z+range)continue;
      c.fillStyle="#171c23";c.beginPath();c.arc(x-s.x,s.z-z,r,0,Math.PI*2);c.fill();
    }
    c.rotate(s.angle);c.fillStyle="#fff";c.fillRect(-.832,-2.783,1.664,5.18);
    c.fillStyle="#ff7322";c.fillRect(-.71,-1.118,1.42,2.236);
  }
  return {init,prepare:"짧게 눌러 경적으로 길을 찾으세요",event,step,hud,build,flat,gates,limit:51,mist:[0xabc5d3,46,137],shadows:22,
    summary:s=>"부표 5쌍 · 경적 "+s.horns+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
