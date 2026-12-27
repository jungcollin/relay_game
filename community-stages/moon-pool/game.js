"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const moon=(t,n)=>({x:1.573*Math.sin(t*.476+.91*n),z:1.648*Math.cos(.392*t-.813*n)});
  const dip=.372,tan=Math.tan(23*Math.PI/180),rise=Math.sqrt(1-dip*dip);
  const distance=aspect=>Math.max(14.652,12.65/aspect);
  function hit(x,y,aspect=390/844){
    const dz=(1-2*y)*tan;
    const scale=distance(aspect)/(rise-dip*dz);
    return {x:(2*x-1)*tan*aspect*scale*rise,z:dz*scale};
  }
  const init=()=>({mx:0,mz:1.648,x:-2.641,z:1.627,keys:false,wait:0,over:0,waves:[],tide:0,drop:0,lastX:0,lastZ:0,precision:0});
  function event(s,i,type){
    if(type!=="down"||s.cooldown||s.wait>.08)return;
    s.keys=!!i.key;
    const p=s.keys?s:(i.hit||hit(i.x,i.y));
    const u=Math.min(1,4.473/Math.max(.001,Math.hypot(p.x,p.z)));
    const x=p.x*u,z=p.z*u;
    if(Math.hypot(x-s.mx,z-s.mz)<.807){
      tell(s,"달 바깥쪽을 탭하세요","switch",.663);return;
    }
    s.waves.push({x,z,r:.09,speed:1.145+.097*s.done,age:0});
    s.drop++;s.feedback=475+57*(s.drop%2);s.cooldown=.242;
  }
  function step(s,i,dt){
    if(i.ax||i.ay){
      s.keys=true;
      const rate=5.672*dt/Math.max(1,Math.hypot(i.ax,i.ay));
      s.x=clamp(s.x+i.ax*rate,-4.411,4.411);
      s.z=clamp(s.z-i.ay*rate,-4.411,4.411);
      const m=Math.max(1,Math.hypot(s.x,s.z)/4.452);s.x/=m;s.z/=m;
    }
    s.wait=Math.max(0,s.wait-dt);
    const p=moon(s.elapsed,s.done);
    s.mx=approach(s.mx,p.x,5.761);s.mz=approach(s.mz,p.z,5.761);
    for(const a of s.waves){
      a.r+=a.speed*dt;a.age+=dt;
      a.dx=a.x-s.mx;a.dz=a.z-s.mz;
      a.d=Math.hypot(a.dx,a.dz);
      a.off=Math.abs(a.d-a.r);
    }
    s.waves=s.waves.filter(a=>a.age<4.673&&a.r<a.d+.827);
    s.over=clamp(s.over+dt*(s.waves.length>=4?1.781:-.289));
    if(s.over>=1)return fail(s,"물결이 많아 연못이 넘쳤어요");
    const radius=.546-.042*s.done;
    s.tide=s.waves.filter(a=>a.off<radius).length;
    for(let j=0;j<s.waves.length;j++){
      const a=s.waves[j];
      if(a.off>radius)continue;
      for(let n=0;n<j;n++){
        const b=s.waves[n];
        if(b.off>radius||a.dx*b.dx+a.dz*b.dz>-.154*a.d*b.d)continue;
        const quality=clamp(1-Math.abs((a.d-a.r)-(b.d-b.r))/(2*radius));
        s.done++;s.score+=Math.round(994+526*quality);s.precision+=quality;
        s.lastX=s.mx;s.lastZ=s.mz;s.wait=2.51;s.waves=[];s.tide=0;s.over=0;
        tell(s,"달빛 모음 · "+s.done+" / 4","ok",1.316);
        if(s.done===4)win(s);
        return;
      }
    }
  }
  function hud(s){
    const a=s.waves[0];
    const cue=s.wait>.08?"다음 달빛 기다리기":s.waves.length>=3?"물결이 사라질 때까지 기다리기":
      !a?"달빛 바깥을 탭하세요":s.waves.length>1?"두 물결이 만나는 중":Math.abs(a.dz)>Math.abs(a.dx)?a.dz>0?"달 아래를 탭하세요":"달 위를 탭하세요":a.dx>0?"← 달 왼쪽을 탭하세요":"달 오른쪽을 탭하세요 →";
    return {label:"달빛",count:s.done+" / 4",cue,hot:s.over>.08||!!s.tide,
      metric:"파문 "+s.waves.length+"개",reading:"범람 "+Math.round(s.over*100)+"%",gauge:[s.over,0,.52]};
  }
  function build(k){
    const {T,v,point,mat,main,m,mesh,ring,range,instances,cylinder}=k;
    const shore=mat(0x4c5b61,.121,.816,{bumpMap:m.wood.bumpMap,bumpScale:.088});
    const turf=mat(0x17554a,.094,.947);
    const stones=[],grass=[],banks=[];
    cylinder(main,turf,0,-.934,0,26,.824,26,72);
    cylinder(main,mat(0x183847),0,-.789,0,5.194,.841,5.237,78);
    for(let j=0;j<120;j++){
      const a=j*2.399,r=range(5.593,14.719),h=range(.382,1.629);
      const x=r*Math.cos(a),z=r*Math.sin(a);
      banks.push([x,-.637,z,1.946,h,1.592,0x8ab786,j]);
      for(let n=0;n<7;n++){
        grass.push([x+n*.17,h-.64,z,.069,range(.35,1.271),.094,n%3?0x509e68:0x97b36c,a,range(-.487,.43)]);
      }
    }
    for(let j=0;j<43;j++){
      const a=j*Math.PI*2/43,r=range(5.062,5.318),h=range(.264,.55);
      stones.push([Math.cos(a)*r,-.031,Math.sin(a)*r,.654,h,.697,j%3?0xcee3dc:0xabba8b,a,range(-.338,.331)]);
    }
    instances(new T.DodecahedronGeometry(1),shore,stones,true);
    instances(new T.IcosahedronGeometry(1,1),turf,banks);
    instances(new T.ConeGeometry(1,1,5),mat(0xc4f7aa),grass);
    const fish=[0xff3216,0xff9815,0x233143,0xd52218,0xffce44].map(c=>pondCarp(k,main,c));
    const lilies=Array.from({length:19},(_,n)=>{
      const a=(n%4)*1.691+.067*n,d=range(4.118,4.573);
      return lotus(k,main,Math.cos(a)*d,Math.sin(a)*d,range(.424,.949),n%3===1);
    });
    for(const d of [-1,1])for(const e of [-1,1]){
      const x=d*3.684,z=e*3.727;
      gardenLight(k,x,z,1.213);
      const lamp=new T.PointLight(0xff942a,2.293,4.321);
      main.add(lamp);lamp.position.set(x,1.233,-z);
    }
    const glow=new T.PointLight(0x92dafa,1.466,4.377);main.add(glow);
    const focus=new T.Vector3(),data=Array.from({length:7},()=>new T.Vector4());
    const surface=new T.ShaderMaterial({
      uniforms:{moment:{value:0},moon:{value:focus},fronts:{value:data},overflow:{value:0}},
      transparent:true,depthWrite:false,
      vertexShader:`varying vec2 p;
        void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 p;
        uniform float moment,overflow;
        uniform vec3 moon;
        uniform vec4 fronts[7];
        void main(){
          vec2 q=p;
          float f=sin(p.y*73.+.36*sin(p.x*13.)+moment*3.137);
          q.x+=.064*f+.042*sin(p.y*18.+p.x+moment*2.277);
          q.y+=.023*sin(p.x*5.71+moment);
          vec3 col=mix(vec3(.008,.041,.095),vec3(.021,.331,.336),clamp(.364+.162*f+.031*p.y,0.,1.));
          float alpha=.537;
          float d=length(q-moon.xy);
          float glow=exp(-d*d*1.678);
          float refl=(1.-smoothstep(.512,.6,d))*(.96+.041*f);
          vec3 light=vec3(.98,.943,.743);
          col+=refl*light*moon.z+vec3(.111,.354,.426)*glow;
          col+=vec3(.053,.114,.124)*exp(-abs(p.x-moon.x))*step(.32,f);
          alpha+=.38*refl;
          for(int j=0;j<7;j++){
            vec4 wave=fronts[j];
            float dr=abs(distance(p,wave.xy)-wave.z);
            float echo=abs(distance(p,wave.xy)-wave.z+.137);
            float a=(1.-smoothstep(.029,.087,dr))+.391*(1.-smoothstep(.01,.044,echo));
            col+=wave.w*a*mix(vec3(.32,.89,1.),vec3(1.,.51,.216),mod(float(j),2.));
            alpha+=a*wave.w*.463;
          }
          col+=vec3(.54,.049,.013)*overflow*pow(length(q)/4.7,4.);
          gl_FragColor=vec4(col,min(alpha,1.));
          #include <encodings_fragment>
        }`
    });
    const water=mesh(main,surface,new T.CircleGeometry(4.977,105));
    water.rotation.x=-Math.PI/2;water.castShadow=false;
    const cursor=ring(main,new T.MeshBasicMaterial({color:0xffb431}),0,.086,0,.214,.043);
    const specks=Array.from({length:117},()=>[range(-11,11),range(.493,3.942),range(-9,13),.023,.019,.023,0xffeb7f]);
    const sparks=instances(new T.IcosahedronGeometry(1),new T.MeshBasicMaterial({color:0xffec9e}),specks);
    const render=(s,t)=>{
      const menu=s.mode==="menu",x=menu?.657:s.mx,z=menu?.819:s.mz;
      fish.forEach(({body,swim},j)=>{
        const d=j%2?1:-1,a=d*(t*.27+j*1.833),r=1.275+j*.629;
        body.position.copy(point(r*Math.sin(a),-.207-.037*j,r*Math.cos(a)));
        body.scale.setScalar(.946);body.rotation.y=-a-d*Math.PI/2;
        swim(t+.73*j,.768);
      });
      lilies.forEach((b,j)=>b.rotation.z=.057*Math.cos(1.537*t+j));
      glow.position.set(x,1.119,-z);
      focus.set(x,z,s.wait>.167?.364:1);
      surface.uniforms.moment.value=t;surface.uniforms.overflow.value=s.over;
      data.forEach((b,j)=>{
        const a=s.waves[j];
        if(a)b.set(a.x,a.z,a.r,1);
        else if(menu&&j<2)b.set(j?-2.648:2.452,j?.982:-.31,.16+(t*.55+j*1.16)%4.386,.932);
        else if(s.wait&&j<3)b.set(s.lastX,s.lastZ,(2.51-s.wait)*2.32+.22*j,.57*s.wait/2.51);
        else b.set(0,0,0,0);
      });
      cursor.visible=s.keys&&!menu;cursor.position.set(s.x,.061,-s.z);
      sparks.rotation.y=k.reduced?0:.071*t;
      if(menu){
        const d=Math.max(9.248,6.831/k.camera.aspect);
        k.look(v(-d*.169,d*.517,d*.942),v(.121,.241,-.782),0,49);
      }else{
        const d=distance(k.camera.aspect);
        k.look(v(0,rise*d,dip*d),v(0,0,0),0,46);
      }
      k.burst(s,point(s.lastX,.283,s.lastZ),.714);
    };
    render.cursor=(x,y)=>{
      const p=hit(x,y);return k.screen(k.v(p.x,0,-p.z));
    };
    render.pick=(x,y)=>hit(x,y,k.camera.aspect);
    return render;
  }
  flat.cursor=(x,y)=>{const p=hit(x,y);return [p.x*1.614,p.z*1.614];};
  function flat(c,s){
    function circle(x,z,r,tint,solid=false){
      c.lineWidth=.079;c.fillStyle=c.strokeStyle=tint;c.beginPath();c.arc(x,-z,r,0,Math.PI*2);solid?c.fill():c.stroke();
    }
    c.scale(1.614,1.614);
    circle(0,0,4.7,"#074862",true);
    circle(s.mx,s.mz,.56,"#ffeca6",true);
    for(const a of s.waves)circle(a.x,a.z,a.r,"#69eeff");
    if(s.keys)circle(s.x,s.z,.234,"#fbba37");
  }
  return {init,event,step,hud,build,flat,hit,pickFlat:(x,y)=>({x:x/1.614,z:y/1.614}),limit:36,
    shadows:14,mist:[0x132d44,18,42],night:true,sparks:0xffed8b,
    summary:s=>"달빛 4번 · 물방울 "+s.drop+"번 · 일치도 "+Math.round(25*s.precision)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
