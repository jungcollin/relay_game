"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const mid=()=>0,goal=405;
  const floor=(x,z)=>.467*Math.sin(z*.071+x*.075)+.27*Math.sin(x*.314-z*.152)
    +clamp((Math.abs(x)-14)*.069)*(3.18+2.76*Math.cos(z*.162+x*.077));
  const positions=[-3.216,3.976,1.941,-4.433,4.184,-2.16,3.611,-3.421];
  const marks=positions.map((x,n)=>({x,z:39.63+n*47.61}));
  const lights=marks.flatMap(({x,z},n)=>{
    const before=marks[n-1]||{x:0,z:0};
    return [{x:(x+before.x)*.5+(n%2?1:-1)*1.667,z:(z+before.z)*.5,r:5.623},{x,z,r:6.774}];
  });
  const houses=[];
  for(let j=-2;j<38;j++){
    for(const d of [-1,1]){
      if((j+d*2)%4===0)continue;
      const x=d*(10.423+1.178*Math.cos(j*2.641+d)),z=12.24*j+d*2.87;
      houses.push([x,floor(x,z),z,5.214,4.184+Math.cos(j*.714),6.147,d*.164]);
    }
  }
  function next(s){
    const p=marks[s.index];if(!p)return;
    const x=p.x+.662*Math.sin(s.elapsed*1.974+s.index);
    return {x,y:floor(x,p.z)+.261,z:p.z};
  }
  function init(){
    return {x:0,y:4.14,z:0,roll:0,vx:0,vy:0,alt:4.14,aim:0,high:4.14,dive:0,reach:6.7,
      speed:7.536,index:0,noise:.064,safe:false,hit:-1,quiet:0};
  }
  function event(s,i,type){
    if(type==="move"&&i.drag){
      s.aim=clamp((i.x-.5)*18.2,-9.27,9.27);
      s.high=clamp(4+(.5-i.y)*8,2.784,6.31);
    }
    if(type==="up"&&!i.drag&&!s.dive){
      s.dive=1.643;s.feedback="switch";
    }
  }
  function step(s,i,dt){
    const p=next(s);
    s.aim=clamp(s.aim+i.ax*dt*7.671,-9.41,9.41);s.high=clamp(s.high-i.ay*dt*4.437,2.783,6.32);
    s.dive=Math.max(0,s.dive-dt);
    const grab=Math.sin(s.dive/1.643*Math.PI)**2;
    s.vx=approach(s.vx,clamp((s.aim-s.x)*3.48,-6.383,6.383),5.75);
    s.x+=s.vx*dt;s.roll=approach(s.roll,-s.vx*.076,4.71);
    s.speed=7.612+s.z*.0053+grab*2.85;s.z+=dt*s.speed;
    s.reach=(7.612+s.z*.0053+1.41)*.819;
    const before=s.y;
    s.alt=lerp(s.high,.748,grab);
    s.y=lerp(s.y,floor(s.x,s.z)+s.alt,.234);
    s.vy=approach(s.vy,(s.y-before)/dt,8.357);
    s.safe=lights.some(q=>Math.hypot(s.x-q.x,(s.z-q.z)*.857)<q.r);
    const rush=Math.abs(s.vx)*.0116;
    s.noise=clamp(s.noise+dt*(s.safe?-.274+rush:.161+grab*.489+Math.max(0,4-s.alt)*.073+rush));
    if(s.noise>=1)return fail(s,"날갯소리에 마을이 깼어요");
    if(houses.some(([x,y,z,w,h,d])=>Math.abs(x-s.x)<w*.5+1.379&&Math.abs(z-s.z)<d*.5+.657&&s.y<y+h+1.743))
      return fail(s,"지붕에 날개가 닿았어요");
    if(s.alt<1.453&&Math.hypot(p.x-s.x,(p.z-s.z)*.876)<1.519){
      s.hit=s.index++;s.done++;
      if(s.noise<.21)s.quiet++;
      s.score+=513+Math.round(241*(1-s.noise));
      tell(s,s.noise<.21?"조용한 사냥  +1":"포획  +1","ok");
      if(s.done===6)win(s);
    }else if(s.z>p.z+2.18){
      s.hit=-1;s.index++;s.miss++;
      if(s.miss===3)fail(s,"세 마리를 놓쳤어요");
      else tell(s,"놓침  "+s.miss+" / 3","miss");
    }
  }
  function hud(s){
    const p=next(s),soon=p&&Math.abs(p.z-s.z-s.reach)<1.83;
    const beam=lights.find(q=>q.z>s.z);
    const dx=(beam&&beam.z-s.z>2?beam.x:p?.x||0)-s.x;
    const cue=s.dive?"급강하":soon?"지금 탭해 낚아채세요":Math.abs(dx)>1.68?dx<0?"← 왼쪽 달빛으로 끌기":"오른쪽 달빛으로 끌기 →":s.safe?"소음 감소":"다음 달빛 속으로";
    return {label:"들쥐",count:s.done+" / 6",cue,hot:soon||s.noise>.732,gauge:[s.noise],
      metric:"소음 "+Math.floor(s.noise*100)+"%",reading:s.safe?"달빛":"그림자",choices:[s.dive?"비행 중":"급강하"]};
  }
  function build(k){
    const {T,main,m,group,point,oval,range,mat,ring,mesh}=k;
    const land=landscape(k,game,"moon");
    const owl=flightBird(k,"owl");
    village(k,houses,true);
    const shade=land.material.onBeforeCompile;
    land.material.onBeforeCompile=function(shader,renderer){
      shade.call(this,shader,renderer);
      shader.uniforms.shafts={value:lights.map(q=>k.v(q.x,q.z,q.r))};
      shader.fragmentShader="uniform vec3 shafts["+lights.length+"];\n"+shader.fragmentShader.replace("#include <output_fragment>",`
        for(int j=0;j<${lights.length};j++){
          vec3 q=shafts[j];
          float dist=length((p.xz-vec2(q.x,-q.y))*vec2(1.,.857))/q.z;
          outgoingLight+=vec3(.126,.29,.477)*(1.-smoothstep(.57,1.069,dist))*(.48+grass.g);
        }
        outgoingLight*=vec3(.326,.52,.784);
        #include <output_fragment>
      `);
    };
    const shaft=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending,
      vertexShader:"varying vec2 st; void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:`varying vec2 st;void main(){
        float band=.86+.121*sin(147.*st.x)+.16*sin(47.*st.x);
        gl_FragColor=vec4(.41,.676,.946,.152*band*pow(1.-st.y,1.763));
      }`});
    const columns=lights.map(q=>{
      const obj=group(main,q.x,floor(q.x,q.z)-.962,-q.z);
      const tube=mesh(obj,shaft,new T.CylinderGeometry(q.r*.42,q.r,26,42,1,true),0,13,0);
      tube.scale.z=1.171;tube.rotation.z=-.147;
      return obj;
    });
    const glint=new T.MeshBasicMaterial({color:0xffe0a3});
    const eyes=mat(0xe5c7b2),ears=mat(0xbd7282);
    const mice=marks.map(p=>{
      const mouse=group(main);
      oval(mouse,eyes,0,.064,0,.207,.186,.359);
      oval(mouse,eyes,0,.13,-.231,.163,.134,.234);
      for(const side of [-1,1]){
        oval(mouse,ears,side*.122,.251,-.231,.103,.114,.072);
        oval(mouse,m.coal,side*.113,.166,-.351,.039);
      }
      k.path(mouse,ears,[[0,.014,.281],[.03,.116,.506],[-.206,.207,.581],[-.179,.107,.864]],.022);
      return mouse;
    });
    const mark=ring(main,glint,0,0,0,1.647,.061);
    const arc=ring(main,glint,0,0,0,1.243,.037,Math.PI*1.622);
    const points=Array.from({length:523},()=>[range(-12,12),range(.3,5),range(0,goal),.039,.041,.037]);
    const bugs=k.instances(new T.OctahedronGeometry(),new T.MeshBasicMaterial({color:0xd0ef6e}),points);
    const shine=new T.PointLight(0xffefd4,2.182,6.367);
    main.add(shine);
    k.rim.color.copy(k.color(0x6a9fe9));k.rim.intensity=.73;
    k.sun.intensity=.32;k.skyLight.intensity=.271;
    return (s,time)=>{
      const menu=s.mode==="menu",t=k.reduced?0:time;
      const p=menu?{...s,x:0,y:12.131+.099*Math.sin(t*2),z:26.41,roll:.14}:s;
      const target=next(s);
      const dive=Math.sin(s.dive/1.643*Math.PI)**2;
      owl.body.position.copy(point(p.x,p.y,p.z));
      owl.body.rotation.set(Math.atan2(p.vy,p.speed)*.852,-p.vx*.063,p.roll,"YXZ");
      owl.pose(t,menu?.564:.189+dive*.237,.606*dive,dive);
      shine.position.set(p.x,p.y+.82,-p.z+(menu?-2.373:1.537));
      shine.intensity=menu?2.82:s.safe?2.322:1.397;
      columns.forEach((o,j)=>o.visible=!menu&&lights[j].z-p.z<85&&lights[j].z>p.z-13);
      bugs.position.y=Math.sin(t*1.482)*.354;bugs.position.x=Math.cos(t*.698)*.524;
      mice.forEach((o,j)=>{
        o.visible=j===s.index&&!menu;
        if(!o.visible)return;
        o.position.copy(point(target.x,target.y,target.z));
        o.rotation.y=Math.cos(s.elapsed*1.974+j)>0?-1.617:1.597;
      });
      mark.visible=arc.visible=!menu&&!!target;
      if(mark.visible){
        mark.position.copy(point(target.x,target.y,target.z));arc.position.copy(mark.position);
        arc.rotation.z=t*2.287;
        glint.color.setHex(Math.abs(target.z-s.z-s.reach)<1.83?0x91ff8a:0xfed572);
      }
      if(menu){
        const back=k.portrait?13.715:7.316;
        k.look(point(-.327*back,p.y+.069*back,p.z+.914*back),owl.body.position,0,45);
      }else{
        // Keep the ground ahead visible through the approach and the catch.
        const distance=Math.min(...marks.map(q=>Math.abs(q.z-s.z)));
        const proximity=clamp((23-distance)/15);
        const hunt=k.reduced?1:proximity*proximity*(3-2*proximity);
        const back=(k.portrait?16.31:8.683)*(1-.254*hunt);
        const eye=point(s.x*.736+back*.357*dive,p.y+back*(.493+.683*hunt+.12*Math.max(0,p.alt-4)),p.z-back);
        k.look(eye,point(s.x*.897,p.y*.858,p.z+(k.portrait?9.13-6.31*dive:4.021-2.21*dive)),s.roll*.063);
        if(target&&s.mode==="running"&&target.z>s.z+12.02)k.guide(point(target.x,target.y,target.z),owl.body.position);
      }
      if(s.hit>=0&&s.impact)k.burst(s,owl.body.position,.73);
    };
  }
  return {init,step,event,hud,build,lights,next,mid,goal,floor,night:true,sun:0x8ebdff,bounce:0x394a76,
    runway:(x,z)=>Math.abs(x)<17.739,choices:["급강하"],limit:53,horizon:.581,mist:[0x13224b,38,112],
    summary:s=>"들쥐 여섯 마리 · 조용한 사냥 "+s.quiet+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
