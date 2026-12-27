"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const lanes=12;
  function init(seed=Math.floor(Math.random()*4294967296)){
    return {seed,level:.44,wall:[3,3,2,2,3,2,2,3,3,2,3,3],leaks:[],next:3.167,selected:5,repeat:0,
      crest:0,hitAt:19.34,bag:0,lift:0,last:0,weak:2,plugs:0};
  }
  function lane(x){return clamp(Math.floor((x-.05)*lanes/.9),0,11);}
  function event(s,i,type){
    if(type==="key"&&i.ax){s.selected=clamp(s.selected+i.ax,0,11);s.repeat=.329;}
    if(!i.key&&(type==="down"||type==="move"))s.selected=i.hit??lane(i.x);
    if(type!=="up"||i.drag||i.hold>.258)return;
    const leak=s.leaks.find(a=>a.j===s.selected)||s.leaks.find(a=>Math.abs(a.j-s.selected)<=1);
    if(!leak)return;
    if(--leak.need){
      tell(s,"한 번 더","hit",.27);return;
    }
    s.plugs++;s.score+=471;
    s.leaks=s.leaks.filter(p=>p!==leak);
    tell(s,"누수 차단","ok",.476);
  }
  function step(s,i,dt){
    if(i.ax&&(s.repeat-=dt)<=0){
      s.selected=clamp(s.selected+i.ax,0,11);s.repeat=.118;
    }
    s.lift=clamp(s.lift-dt*4.814);
    const j=s.selected,building=(i.held&&!i.key&&(i.drag||i.hold>.214))||i.ay<0;
    if(building&&!s.cooldown&&s.wall[j]<9){
      s.last=j;s.wall[j]++;s.lift=1;
      s.cooldown=.298;s.bag++;s.feedback="hit";
      s.score+=53;
    }
    const time=s.elapsed,progress=Math.min(1,time/41.2);
    s.level=.44+3.149*progress*progress*(3-2*progress)+.294*clamp((time-29)/5)*Math.max(0,Math.sin(time*1.605));
    if(time>=s.hitAt&&time<39.3){
      const foot=(Math.floor(s.hitAt)*7+s.plugs)%10;
      for(let n=foot;n<=foot+2;n++)s.wall[n]=Math.max(2,s.wall[n]-1);
      s.hitAt+=4.649;
      tell(s,"파도 · "+(foot+1)+"~"+(foot+3)+"번 침하","horn",.842);
    }
    s.weak=s.wall.indexOf(Math.min(...s.wall));
    s.next-=dt;
    if(s.next<=0&&s.leaks.length<3){
      s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;
      let target=s.seed%5===0?s.weak:Math.floor(s.seed/4294967296*12);
      while(s.leaks.some(a=>a.j===target))target=(target+5)%12;
      s.leaks.push({j:target,age:0,need:time>29?2:1});
      s.next=3.918-time*.051;s.feedback="horn";
    }
    for(const a of s.leaks){
      a.age+=dt;
      if(a.age>4.358)return fail(s,"물이 새던 둑이 무너졌어요");
    }
    const free=s.wall[s.weak]*.521-s.level;
    s.crest=clamp(s.crest+(free<0?.741:-.418)*dt);
    if(s.crest>=1)return fail(s,"가장 낮은 곳으로 물이 넘쳤어요");
    s.done=Math.floor(time);
    if(time>=43){
      s.score+=Math.round(2910-1328*s.crest);win(s);
    }
  }
  function hud(s){
    const free=s.wall[s.weak]*.521-s.level;
    const cue=s.leaks.length?s.leaks[0].j+1+"번 누수 · "+s.leaks[0].need+"번 탭":
      free<=.373?s.weak+1+"번 꾹 눌러 막기":s.elapsed>40?"마지막 파도":s.wall[s.weak]<8?s.weak+1+"번을 꾹 눌러 포대 쌓기":"다음 파도 대비";
    return {label:"강 수위",count:s.level.toFixed(1)+" m",hot:s.leaks.length===0&&free>.373,cue,
      metric:"최저 "+(s.wall[s.weak]*.521).toFixed(1)+" m",reading:"누수 "+s.plugs+"곳 차단",
      gauge:[s.level/5,0,s.wall[s.weak]*.521/5]};
  }
  function build(k){
    const {T,v,main,range,group,mesh,box,mat,ring,oval,cylinder,m}=k;
    const river=squall(k);
    const sea=river.ocean.material;
    const compile=sea.onBeforeCompile;
    sea.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer);
      shader.fragmentShader=shader.fragmentShader.replace("#include <clipping_planes_fragment>","if(wavePoint.z>-.21)discard;");
    };
    const rough=k.texture(graniteMap),sand=k.texture(sandMap);
    sand.repeat.set(7,5);
    const cart=farmCart(k,0x276977);
    cart.body.position.set(-2.131,0,8.681);
    cart.body.rotation.y=.956;
    cart.body.scale.setScalar(1.687);
    const wall=k.haze(mat(0xaba18f,.03,.794,{map:rough,bumpMap:rough,bumpScale:.051}));
    const earth=k.haze(mat(0x766e65,.069,.638,{map:sand,bumpMap:sand,bumpScale:.15}));
    box(main,earth,0,-.512,16.847,72,1.017,34.82);
    for(const d of [-1,1]){
      box(main,wall,d*16.321,1.846,.076,17.311,4.653,1.976);
      for(let j=0;j<6;j++){
        const x=d*(8.239+2.851*j);
        const house=group(main,x,0,3.85+4.715*(j%2));
        const h=range(1.302,2.163);
        box(house,m.cream,0,h*.5,0,2.051,h,2.342);
        for(const l of [-1,1]){
          box(house,j%2?m.ruby:m.iron,l*.61,h+.277,0,1.495,.174,2.73).rotation.z=-l*.519;
          box(house,m.brass,l*.49,1.011,1.172,.483,.469,.063);
        }
      }
      for(let j=0;j<7;j++){
        const x=d*(4.146+(j%2)*1.69),z=3.121+Math.floor(j/2)*1.276;
        box(main,m.wood,x,.521,z,1.481,1.031,1.063);
        for(const e of [-1,1])box(main,m.iron,x+.482*e,.538,z,.091,1.074,1.094);
      }
    }
    const amber=new T.MeshBasicMaterial({color:0xffad24}),warning=new T.MeshBasicMaterial({color:0xff3c0b});
    const ice=new T.MeshBasicMaterial({color:0x6befff});
    const weave=document.createElement("canvas");
    weave.width=weave.height=256;
    const ctx=weave.getContext("2d");
    ctx.fillStyle="#cebb97";ctx.fillRect(0,0,256,256);
    for(let j=0;j<128;j++){
      ctx.fillStyle=j%2?"#d3c7a5":"#bca376";
      ctx.fillRect(j*2,0,1,256);ctx.fillRect(0,j*2,256,1);
    }
    ctx.fillStyle="#876447";ctx.fillRect(0,117,256,4);ctx.fillRect(0,133,256,4);
    const burlap=new T.CanvasTexture(weave);
    burlap.encoding=T.sRGBEncoding;
    const fabric=mat(0xffffff,.053,.781,{map:burlap,bumpMap:burlap,bumpScale:.014});
    const cloth=new T.SphereGeometry(1,19,14);
    const a=cloth.attributes.position;
    for(let j=0;j<a.count;j++){
      const x=a.getX(j),y=a.getY(j),z=a.getZ(j);
      const pinch=1-.571*Math.max(0,(Math.abs(x)-.785)*4.632);
      const curve=t=>Math.sign(t)*Math.pow(Math.abs(t),.511);
      a.setXYZ(j,curve(x)*.711,.287*curve(y)*pinch,.539*curve(z)*pinch);
    }
    cloth.computeVertexNormals();
    const lanes3D=Array.from({length:lanes},(_,j)=>{
      const x=(j-5.5)*1.314;
      const row=group(main,x,0,0);
      const piles=Array.from({length:9},(_,h)=>{
        const sack=mesh(row,fabric.clone(),cloth,range(-.062,.062),.271+h*.521,range(-.067,.067));
        sack.material.color.copy(k.color([0xaf8a64,0xd9bd8a,0xbc9d69,0xe5c799][(j+3*h)%4]));
        sack.rotation.set(range(-.071,.083),range(-.167,.151),range(-.105,.105));return sack;
      });
      const warningPin=group(row,0,0,.251);
      cylinder(warningPin,amber,0,0,0,.243,.399,.014,4);
      const target=ring(row,ice,0,.028,1.018,.458,.067);
      const leak=group(row,0,0,.698);
      const pulse=ring(leak,warning,0,0,.168,.626,.094);
      pulse.rotation.x=.046;
      oval(leak,m.iron,0,0,-.111,.421,.392,.182);
      const drops=Array.from({length:11},()=>oval(leak,ice,0,0,0,.048,.054,.131));
      return {piles,target,warningPin,leak,pulse,drops};
    });
    for(let n=0;n<18;n++){
      const x=range(1.329,3.141),z=range(4.494,8.278);
      mesh(main,lanes3D[n%12].piles[0].material,cloth,x,.232+(n>12?.347:0),z).rotation.y=range(-.8,.8);
    }
    const posts=[];
    for(const d of [-1,1]){
      const x=d*7.939;
      cylinder(main,m.iron,x,2.755,0,.118,5.598);
      for(let j=0;j<9;j++)cylinder(main,j%2?m.ruby:m.cream,x,.282+j*.534,0,.144,.527);
      posts.push(oval(main,amber,x,5.571,0,.223,.279,.223));
    }
    const draw=(s,t)=>{
      const menu=s.mode==="menu";
      river.storm(t,0,1,0);
      river.ocean.position.y=menu?1.814:s.level;
      posts.forEach(p=>p.material=s.crest>0?warning:amber);
      lanes3D.forEach(({piles,target,warningPin,leak,pulse,drops},j)=>{
        const count=menu?3+(j*7%3):s.wall[j];
        const patch=s.leaks.find(b=>b.j===j);
        piles.forEach((p,n)=>{
          p.visible=n<count;
          p.position.y=.271+n*.521+(!menu&&s.last===j&&count-1===n?2.462*s.lift*s.lift:0);
        });
        warningPin.visible=!menu&&count===s.wall[s.weak]&&count<8;
        warningPin.position.y=.49+.521*count+.081*Math.sin(4.264*t);
        target.visible=j===s.selected&&!menu;
        leak.visible=!!patch||menu&&j===4;
        if(leak.visible){
          leak.position.y=Math.min(count*.363,.418+(menu?1:s.level*.49));
          const size=menu?1.136:1+(patch.need-1)*.251;
          pulse.scale.setScalar(size*(1+.049*Math.cos(t*6.57)));
          pulse.material=patch?.age<.53?amber:warning;
          drops.forEach((p,n)=>{
            const u=((t*1.564+n*.327)%1);
            p.position.set(u*.271*Math.sin(n*1.542),u*(.874-u*2.315),u*1.62);
            p.rotation.x=u*1.471;
          });
        }
      });
      const r=17.52/(2*k.camera.aspect*Math.tan(.433));
      if(menu)k.look(v(-5.801,5.629,9.203),v(-1.323,1.573,.291),0,47);
      else k.look(v(0,2.129+r*.344,r*.939),v(0,2.129,0),0,49.62);
    };
    draw.cursor=(x,y,s)=>{
      const j=lane(x),leak=s.leaks.some(a=>a.j===j);
      return k.screen(v((j-5.5)*1.314,leak?Math.min(s.wall[j]*.363,.418+s.level*.49):s.wall[j]*.521,leak?.698:0));
    };
    return draw;
  }
  function flat(c,s){
    c.fillStyle="#417dbe";c.fillRect(-9,3-s.level*1.256,18,s.level*1.256);
    s.wall.forEach((n,j)=>{
      c.fillStyle=s.leaks.some(a=>a.j===j)?"#ff3613":j===s.selected?"#7bfff6":"#e4ba69";
      c.fillRect((j-6)*1.25,3-n*.642,1.223,n*.642);
    });
  }
  return {init,step,event,hud,build,flat,limit:44,mist:[0x718092,38,84],shadows:19,
    summary:s=>"포대 "+s.bag+"개 · 누수 "+s.plugs+"곳 차단"};
})();
if(typeof module!=="undefined")module.exports=game;
