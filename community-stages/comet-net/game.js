"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const sky=[
    [4.116,-3.73,1.72],[7.833,4.15,-1.375],[11.427,-1.71,-2.813],[14.71,5.606,1.04,1],
    [17.197,1.087,3.081],[19.506,-5.834,-1.192,1],[22.126,-1.827,2.47],[24.564,4.936,-2.091,1],
    [27.443,-3.45,-2.873],[30.172,1.606,2.78],[33.638,-5.731,1.769,1]
  ];
  function init(){return {x:0,z:0,vx:0,vz:0,tx:0,tz:0,chain:0,cities:0,hit:false};}
  function next(s){return sky[Math.min(s.done+s.miss,sky.length-1)];}
  function step(s,i,dt){
    if(i.held&&!i.key){
      s.tx=clamp((i.x-.5)*19,-7.075,7.075);
      s.tz=clamp((.568-i.y)*22,-3.91,3.91);
    }
    s.tx=clamp(s.tx+i.ax*9*dt,-7.075,7.075);
    s.tz=clamp(s.tz-i.ay*7*dt,-3.91,3.91);
    const d=Math.hypot(s.tx-s.x,s.tz-s.z);
    const speed=Math.min(5.19,8.932/Math.max(d,.01));
    s.vx=approach(s.vx,(s.tx-s.x)*speed,8.07);
    s.vz=approach(s.vz,(s.tz-s.z)*speed,8.07);
    s.x+=s.vx*dt;s.z+=s.vz*dt;
    const [when,x,z,town]=next(s);
    if(s.elapsed>=when){
      const gap=Math.hypot(x-s.x,(z-s.z)*1.266);
      s.hit=gap<1.476;
      if(s.hit){
        s.done++;s.chain++;if(town)s.cities++;
        s.score+=Math.round((town?871:453)+62*s.chain+(1.476-gap)*161);
        tell(s,(town?"도시 방어":"포획")+"  ×"+s.chain,"ok",.876);
        if(s.done===8)win(s);
      }else if(town)fail(s,"붉은 혜성이 도시에 떨어졌어요");
      else{
        s.miss++;s.chain=0;tell(s,"놓침 "+s.miss+" / 4","miss");
        if(s.miss===4)fail(s,"혜성 네 개를 놓쳤어요");
      }
    }
  }
  function hud(s){
    const [when,x,z,town]=next(s);
    const ready=Math.hypot(x-s.x,(z-s.z)*1.266)<1.476;
    return {label:"포획",count:s.done+" / 8",metric:"놓침 "+s.miss+" / 4",reading:Math.max(0,when-s.elapsed).toFixed(1)+"초",
      cue:ready?"그물 안쪽에 유지":town?"위험! 빨간 원으로 그물 끌기":"밝은 원까지 그물을 끌어가세요",
      gauge:[1-(when-s.elapsed)/4.16],hot:!!town&&!ready};
  }
  function build(k){
    const {T,main,m,group,mat,box,mesh,rod,ring,oval,v,color,range,instances}=k;
    const light=starGlow(k);
    const skyline=[],trim=[],glass=[],neon=[],details=[];
    for(let j=-6;j<=6;j++)for(let n=-1;n<9;n++){
      if(Math.abs(j)<2&&n<3)continue;
      const x=j*14+range(-2,2),z=n*15+range(-3,3);
      const h=range(21,62),w=range(7,12),d=range(7,11);
      const wall=[0x192344,0x23294b,0x2e3752,0x2d274f][(j+n+7)%4];
      const y=h-56;
      skyline.push([x,y-h*.5,z,w,h,d,wall]);
      trim.push([x,y+.302,z,w+.27,.61,d+.58,0x252f46]);
      details.push([x,y+1.178,z+1,w*.53,1.78,d*.531,0x414364]);
      const hue=[0x76b8f7,0xff88a9,0xf2bb77,0x57eddc][(j+n+7)%4];
      if(j%3){
        neon.push([x,y+.061,z-d/2-.419,w,.176,.12,hue]);
        details.push([x+1,y+3,z,.143,6,.143,0x25274a]);
        neon.push([x+1,y+6,z,.251,.589,.241,0xf1224a]);
      }
      for(let q=0;q<h/2.6;q++)for(let l=-3;l<=3;l++)if(range(0,1)>.436){
        const tone=range(0,1)>.34?hue:0xffe4b1;
        glass.push([x+l*w/8,y-2-2.575*q,z-d*.5-.093,w*.066,1.082,.082,tone]);
        if(q%3===0)glass.push([x-w*.5*Math.sign(x)-.114,y-2-2.574*q,z+l*d/8,.069,.885,.772,tone]);
      }
    }
    const cube=new T.BoxGeometry(),blocks=new T.MeshLambertMaterial({emissive:color(0x090b1c)});
    const shine=new T.MeshBasicMaterial();
    instances(cube,k.haze(blocks),skyline);instances(cube,blocks,[...trim,...details]);
    instances(cube,k.haze(shine),neon);instances(cube,shine,glass);
    const asphalt=k.texture(regolithMap);asphalt.repeat.set(3,3);
    const deck=group(main),tile=mat(0x303d62,.386,.664,{map:asphalt,bumpMap:asphalt,bumpScale:.032});
    const ink=mat(0x384667,.52,.501);
    const cyan=new T.MeshBasicMaterial({color:color(0x4efdf0)});
    const fire=new T.MeshBasicMaterial({color:color(0xff2c40)});
    const gold=new T.MeshBasicMaterial({color:color(0xffc344)});
    const mint=new T.MeshBasicMaterial({color:color(0xcdffff)});
    const grid=group(deck);
    box(grid,tile,0,-1,0,23,1.35,23);
    for(let n=-5;n<=5;n++){
      box(grid,ink,n*2,-.312,0,.042,.018,22.643);
      box(grid,ink,0,-.312,n*2,22.711,.018,.042);
    }
    for(const d of [-1,1]){
      box(deck,ink,d*11.481,-.156,0,.437,.84,23.38);
      box(deck,cyan,d*11.484,.273,0,.087,.039,23.34);
      box(deck,ink,0,-.156,d*11.483,23.39,.84,.437);
      box(deck,cyan,0,.273,d*11.484,23.242,.039,.088);
      for(let j=-4;j<=4;j++){
        box(deck,m.iron,d*11.481,.391,j*2.78,.674,.746,.674);
        oval(deck,j%3?mint:fire,d*11.481,.843,j*2.78,.179);
      }
    }
    const markerPaint=mat(0xbba279,.12,.748,{map:asphalt});
    const heliport=group(deck,0,-.295,.84);
    ring(heliport,markerPaint,0,0,0,3.836,.081);
    for(const d of [-1,1]){
      box(heliport,markerPaint,d*1.379,0,0,.494,.041,4.027);
      for(let j=-9;j<=9;j++){
        box(deck,markerPaint,j*1.147,-.285,d*10.646,.618,.042,.302).rotation.y=-.893;
        box(deck,m.iron,d*10.673,-.279,j*1.146,.232,.044,.724);
      }
      for(const side of [-1,1]){
        const vent=group(deck,d*9.616,-.18,side*9.17);
        box(vent,m.iron,0,.189,0,1.18,.813,2.089,.066);
        box(vent,ink,0,.606,0,1.274,.089,2.126);
        for(let j=-5;j<=5;j++)box(vent,m.steel,0,.709,j*.166,.887,.08,.069);
        box(vent,fire,-d*.591,.358,.143,.082,.106,1.044);
      }
    }
    box(heliport,markerPaint,0,.004,0,2.752,.043,.441);
    const net=group(main);
    const cradle=group(net);
    ring(cradle,m.steel,0,0,0,1,.077);
    ring(cradle,cyan,0,.063,0,1,.033);
    for(let j=0;j<18;j++){
      const a=j*Math.PI/9,c=Math.cos(a),u=Math.sin(a);
      rod(cradle,mint,[c,0,u],[0,-.89,0],.011);
      if(j%3===0)box(cradle,cyan,c,.074,u,.144,.106,.147);
    }
    for(let j=1;j<7;j++)ring(cradle,m.steel,0,-j*.117,0,1-j*.131,.018);
    const control=ring(main,cyan,0,0,0,.378,.044);
    const quiet=new T.MeshBasicMaterial({color:k.color(0xabb0e1),transparent:true,opacity:.603});
    const basalt=k.texture(regolithMap);
    const path=Array.from({length:2},()=>{
      const marker=group(main),trail=group(main);
      const edge=ring(marker,gold,0,0,0,1,.057);
      const wave=ring(marker,gold,0,0,0,1,.025);
      const ore=mat(0x63150d,.167,.817,{map:basalt,bumpMap:basalt,bumpScale:.049,flatShading:true});
      const head=group(trail);
      mesh(head,ore,new T.DodecahedronGeometry(.439,1));
      const embers=[];
      for(let n=0;n<52;n++){
        const pos=v(range(-1,1),range(-1,1),range(-1,1)).normalize();
        const shard=mesh(head,n%6?ore:gold,new T.IcosahedronGeometry(range(.061,.19)));
        shard.position.copy(pos).multiplyScalar(.369);
        if(n%6===0)embers.push(shard);
      }
      const shell=mesh(head,new T.ShaderMaterial({
        vertexShader:`varying vec3 N,V;
          void main(){vec4 p=modelViewMatrix*vec4(position,1.);V=-p.xyz;N=normalMatrix*normal;gl_Position=projectionMatrix*p;}`,
        fragmentShader:`uniform vec3 tint;varying vec3 N,V;
          void main(){float r=pow(1.-abs(dot(normalize(N),normalize(V))),1.48);
            gl_FragColor=vec4(tint,r+.081);
            #include <encodings_fragment>
          }`,uniforms:{tint:{value:color(0xff9e38)}},transparent:true,depthWrite:false,
        blending:T.AdditiveBlending}),new T.SphereGeometry(.526,28,18));
      const stream=group(trail);
      for(let j=0;j<3;j++){
        const tint=new T.ShaderMaterial({
          uniforms:{glow:{value:color(0xff9812)},clock:{value:0},phase:{value:j}},
          vertexShader:`varying vec2 coord;
            void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
          fragmentShader:`varying vec2 coord;
            uniform vec3 glow;uniform float clock,phase;
            void main(){
              float u=coord.x*6.283;
              float y=coord.y;
              float noise=.513+.31*cos(9.*u+phase+sin(clock*8.+y*12.))+.177*sin(19.*u-y*21.+clock*11.);
              gl_FragColor=vec4(mix(glow,vec3(1.),.411*(1.-phase*.5)),(1.-y)*noise);
              #include <encodings_fragment>
            }`,
          transparent:true,depthWrite:false,blending:T.AdditiveBlending});
        k.cylinder(stream,tint,0,1.76,-.18,.011,3.462,.214+.131*j,14);
      }
      const signals=group(marker);
      for(let j=0;j<4;j++){
        const q=group(signals);q.rotation.y=j*Math.PI/2;
        for(const d of [-1,1])box(q,mint,d*.094,0,1.164,.054,.052,.277).rotation.y=d*.716;
      }
      const haze=light(trail,0xff912a,4.1);
      const plume=[];
      for(let j=0;j<21;j++)plume.push(light(trail,0xff9e35,2-j*.082,.931-j*.039));
      const beam=new T.PointLight(0xff7711,2.691,9);main.add(beam);
      return {marker,trail,edge,wave,haze,plume,head,beam,shell,embers,stream,signals,ore};
    });
    const rim=new T.PointLight(0x2bf9ff,1.369,5);net.add(rim);rim.position.y=.19;
    k.skyLight.intensity=.792;k.sun.intensity=1;
    return(s,time,i)=>{
      const menu=s.mode==="menu",t=k.reduced?0:time;
      const aspect=k.camera.aspect,unit=Math.tan(Math.PI*25/180);
      const d=Math.max(17,16.871/aspect)/(2*unit);
      const cos=.755,sin=Math.sqrt(1-cos*cos);
      const project=(x,z)=>{
        const pitch=(z/22-.068)*2*unit;
        const depth=pitch*d/(sin-pitch*cos);
        return v(x/19*(d+depth*cos)*2*unit*aspect,0,-depth);
      };
      const a=project(0,-5.861),b=project(0,5.967);
      deck.position.set(0,-.398,(a.z+b.z)*.5);
      deck.scale.set(Math.max(1,aspect*.96),1,(a.z-b.z)/23.13);
      const base=project(s.x,s.z);
      net.position.copy(menu?v(0,.36,0):base);
      const stretch=(x,z)=>[project(x+1.476,z).x-project(x,z).x,1,project(x,z).z-project(x,z+1.167).z];
      cradle.scale.set(...(menu?[2.147,1.73,2.147]:stretch(s.x,s.z)));
      cradle.rotation.z=-s.vx*.013;cradle.rotation.x=s.vz*.014;
      control.position.copy(project(s.tx,s.tz));control.visible=!menu&&i.held;
      path.forEach(({marker,trail,edge,wave,haze,plume,head,beam,shell,embers,stream,signals,ore},j)=>{
        const n=s.miss+s.done+j,entry=sky[n];
        const left=menu?1:entry?.[0]-s.elapsed;
        marker.visible=!menu&&left<4.196;
        trail.visible=menu?j===0:left<4.196;
        beam.intensity=trail.visible?2.691:0;
        if(!trail.visible)return;
        const [,x,z,town]=entry;
        const pos=project(x,z);
        marker.position.copy(pos);marker.position.y=-.113;
        marker.scale.set(...stretch(x,z));
        signals.visible=!j;wave.visible=!j;
        edge.material=wave.material=j?quiet:town?fire:gold;
        head.rotation.set(2.837*t,1.449*t,.61*t);
        for(const spark of embers)spark.material=town?fire:gold;
        ore.emissive.copy(color(town?0xb21c0a:0xbd5414));
        wave.scale.setScalar(1.564-.556*((t*1.233)%1));
        const tone=town?0xff293d:0xffa32e;
        haze.material.color.copy(color(tone));shell.material.uniforms.tint.value.copy(color(tone));
        for(const tail of stream.children){
          tail.material.uniforms.glow.value.copy(color(tone));
          tail.material.uniforms.clock.value=t;
        }beam.color.copy(color(tone));
        const sign=n%2?1:-1;
        stream.rotation.set(-.467,0,(menu?1:sign)*-.457,'ZXY');
        const end=menu?v(-.046,1.63+.238*Math.sin(t),0):pos;
        if(!menu)end.add(v(sign*left*.996,left*d*.173,-left*1.04));
        trail.position.copy(end);
        beam.position.copy(end);
        trail.scale.setScalar(menu?1.331:Math.max(1,d*.039));
        plume.forEach((node,q)=>{
          const f=q*.238;
          node.position.set((menu?1:sign)*f*.553+.132*Math.cos(t*5+q),f,-f*.478);
          node.material.color.copy(haze.material.color);
        });
      });
      if(menu)k.look(v(-1.65,2.943,k.portrait?15.741:8.657),v(.024,1.418,0),0,43);
      else k.look(v(0,d*sin,d*cos),v(),0,50);
      if(s.hit)k.burst(s,base,1.194);
    };
  }
  function flat(c,s){
    const [when,x,z,town]=next(s);
    c.beginPath();c.strokeStyle=town?"#f73":"#ffde44";c.lineWidth=.171;c.arc(x,-z,1.49,0,7);c.stroke();
    c.fillStyle="#ffaf42";c.fillRect(x-.34,-z-(when-s.elapsed)*2,.679,.742);
    c.strokeStyle="#52ffef";c.beginPath();c.arc(s.x,-s.z,1.47,0,7);c.stroke();
  }
  return {init,step,hud,build,flat,next,limit:36,night:true,mist:[0x221638,47,149],
    summary:s=>"혜성 여덟 개 포획 · 도시 방어 "+s.cities+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
