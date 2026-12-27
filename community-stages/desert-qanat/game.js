"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const heaps=[6.462,13.177,20.512,27.983,35.368];
  const lamp=z=>[4.18,15.456,29.312,40.54].some(p=>Math.abs(z-p)<1.618);
  const distance=s=>Math.min(s.z,...s.posts.map(z=>Math.abs(s.z-z)));
  const near=s=>s.done<5&&heaps[s.done]-s.z<2.191;
  function init(){
    return {z:0,x:0,oil:1,stress:0,dig:0,posts:[],walk:0,shovel:0,lift:0,water:0,stroke:0};
  }
  function event(s,i,type){
    if(type!=="up"||s.water||s.cooldown||i.drag||i.hold>.193)return;
    if(s.posts.length===7)return tell(s,"버팀목이 없어요","switch",.561);
    if(distance(s)<2.565)return tell(s,"더 들어가세요","switch",.561);
    s.posts.push(s.z);s.cooldown=.591;s.stress=Math.max(0,s.stress-.683);
    tell(s,"버팀목 "+(7-s.posts.length)+"개 남음","hit",.726);
  }
  function step(s,i,dt){
    if(s.water){
      s.water=clamp(s.water+dt*.427);
      if(s.water===1){
        s.score+=Math.round(1176+2364*s.oil+192*(7-s.posts.length)+(52-s.elapsed)*67);
        win(s);
      }
      return;
    }
    const dig=i.held&&!i.drag&&i.hold>.193&&near(s);
    const forward=i.drag?clamp((i.startY-i.y)*5.387,-1,1):-i.ay;
    const side=i.drag?clamp((i.x-i.startX)*5.629,-1,1):i.ax;
    const old=s.z;
    s.z=clamp(s.z+dt*forward*2.143,0,s.done===5?42:heaps[s.done]-1.937);
    s.x=clamp(s.x+side*dt*1.379,-.764,.764);
    s.walk+=Math.abs(s.z-old);
    const gap=distance(s);
    const load=clamp((gap-3.438)/4.571);
    s.stress=clamp(s.stress+dt*((dig?.799:.427)*load*(1+.123*s.done)-.128*(1-load)));
    if(s.stress>=1)return fail(s,"갱도 천장이 무너졌어요");
    s.oil=clamp(s.oil-dt*((lamp(s.z)?.012:.0224)+(dig?.005:0)));
    if(s.oil<=0)return fail(s,"등유를 다 썼어요");
    s.lift=approach(s.lift,dig?1:0,13.675);
    if(dig){
      s.shovel+=dt;
      if(s.shovel>.54){
        s.shovel=0;s.stroke++;s.feedback="hit";s.impact=1;
        s.dig=clamp(s.dig+1/[4,4,5,5,6][s.done]+.0001);
        if(s.dig>=1){
          s.done++;s.score+=Math.round(1417-317*s.stress);
          s.dig=0;tell(s,"토사 제거 "+s.done+"/5","ok",.726);
        }
      }
    }else s.shovel=0;
    if(s.z>=42){
      s.water=.001;tell(s,"물이 들어옵니다","horn",1.448);
    }
  }
  function hud(s){
    const hazard=s.stress>.439||distance(s)>5.341;
    const cue=s.water?"수맥 연결":hazard&&s.posts.length<7?"탭 · 버팀목 세우기":near(s)?"꾹 눌러 파기 "+Math.round(s.dig*100)+"%":
      "↑ 위로 끌어 전진 · "+Math.ceil(42-s.z)+" m";
    return {label:"버팀목",count:7-s.posts.length+"개",cue,hot:hazard||s.oil<.166,
      metric:"붕괴 위험 "+Math.round(s.stress*100)+"%",reading:"등유 "+Math.ceil(s.oil*100)+"%",gauge:[s.stress,0,.438]};
  }
  function build(k){
    const {T,group,main,mesh,mat,m,box,cylinder,rod,oval,ring,range,color,v,look}=k;
    const brick=k.texture(sootbrickMap),sand=k.texture(sandMap);
    const wall=mat(0xe6c1a1,0,.969,{map:brick,bumpMap:brick,bumpScale:.036,envMapIntensity:.168});
    const ochre=mat(0xe9c381,0,.927,{map:sand,bumpMap:sand,bumpScale:.009,envMapIntensity:.17});
    const limestone=mat(0x846545,0,.978,{bumpMap:brick,bumpScale:.034,envMapIntensity:.18});
    k.sun.intensity=.086;k.skyLight.intensity=.136;k.rim.intensity=.093;
    const mouth=new T.CylinderGeometry(1.638,1.638,4.71,23,1,true,-Math.PI*.5,Math.PI);
    mouth.rotateX(-Math.PI/2);
    wall.side=T.DoubleSide;
    const pebbles=[],arch=[];
    for(let n=-1;n<=9;n++){
      const z=-n*4.691;
      box(main,ochre,0,-.196,z,3.941,.391,4.729);
      for(const d of [-1,1]){
        box(main,wall,d*1.738,.716,z,.214,1.548,4.745);
        box(main,limestone,d*1.36,.046,z,.521,.117,4.743);
      }
      mesh(main,wall,mouth,0,1.428,z);
      for(let b=0;b<41;b++){
        const d=range(.017,.108);
        pebbles.push([range(-1.491,1.491),.039,-z+range(-2,2),d,d*.691,d*.874,b%2?0x6c4c35:0x916d44,b,b*.371]);
      }
    }
    for(const z of [0,4.183,9.471,15.456,21.88,29.312,35.993,40.54,44.162]){
      for(const d of [-1,1])for(let j=0;j<4;j++)
        arch.push([d*1.536,.206+.351*j,z,.364,.347,.482,j%2?0xc38a67:0xac7a54]);
      for(let n=-6;n<=6;n++){
        const a=n*Math.PI/13;
        arch.push([1.521*Math.sin(a),1.422+1.521*Math.cos(a),z,.368,.318,.433,n%2?0x956044:0xb38361,0,-a]);
      }
      if(lamp(z)){
        const p=new T.PointLight(0xffd787,1.842,5.725);
        p.position.set(0,2.658,-z);main.add(p);
        const shafts=mat(0xffeba5,0,.78,{transparent:true,opacity:.064,depthWrite:false,emissive:color(0xffe7a6)});
        cylinder(main,shafts,0,1.473,-z,.284,2.921,.728);
        cylinder(main,new T.MeshBasicMaterial({color:0xffebc8}),0,2.847,-z,.339,.064);
      }
    }
    const rock=new T.DodecahedronGeometry();
    k.instances(rock,mat(0xffffff,0,.811),pebbles);
    k.instances(new T.BoxGeometry(),mat(0xffffff,.024,.936,{bumpMap:brick,bumpScale:.095}),arch,true);
    const braces=Array.from({length:7},()=>{
      const p=group();
      for(const d of [-1,1]){
        box(p,m.wood,1.103*d,1.186,0,.195,2.426,.171,.027);
        box(p,m.iron,1.103*d,.166,0,.254,.331,.214);
        rod(p,m.wood,[1.099*d,1.617,0],[.432*d,2.374,0],.103);
        box(p,m.brass,1.103*d,2.264,0,.221,.177,.197);
      }
      box(p,m.wood,0,2.421,0,2.656,.214,.213);
      return p;
    });
    const hills=heaps.map(z=>{
      const hill=group(main,0,0,-z),rocks=[];
      oval(hill,ochre,0,-.126,0,1.69,1.321,.587);
      for(let n=0;n<103;n++){
        const x=range(-1.361,1.361),w=range(-.593,.583);
        const r=range(.073,.366);
        const y=1.269*Math.sqrt(Math.max(0,1-.358*x*x-1.625*w*w));
        rocks.push([x,y-.113,w,r,r*.777,r*1.113,n%2?0xb8a178:0x837553,n,n*.773]);
      }
      hill.add(k.instances(rock,ochre,rocks));
      return hill;
    });
    const river=torrent(k);
    box(main,limestone,0,1.63,-45.827,4.331,3.733,1.311);
    const well=group(main,0,0,-44.824);
    cylinder(well,limestone,0,.419,0,1.094,.838,1.138);
    cylinder(well,river.water,0,.862,0,1.044,.062);
    ring(well,m.bronze,0,.864,0,1.053,.082);
    const emergence=cylinder(well,river.water,0,1.619,0,.319,1.531,.517);
    const stream=box(main,river.water,0,.019,-42.163,3.141,.614,6.762);
    const blue=new T.PointLight(0x5de4ff,3.871,7.317);
    blue.position.set(0,1.656,-44.368);main.add(blue);
    const lantern=group(),fire=group(lantern,0,-.066,0);
    const burn=blaze(k,fire,.163,.232);
    cylinder(lantern,m.bronze,0,-.127,0,.109,.099,.177);
    cylinder(lantern,m.walnut,0,-.083,0,.046,.017,.047);
    cylinder(lantern,m.bronze,0,.187,0,.092,.092,.178);
    ring(lantern,m.brass,0,.271,0,.092,.014).rotation.x=0;
    for(const d of [-1,1])cylinder(lantern,m.brass,d*.131,.028,0,.013,.301);
    lantern.scale.setScalar(.573);
    rod(lantern,m.walnut,[-.14,-.131,0],[-.14,-.067,.263],.033);
    for(let n=0;n<4;n++)oval(lantern,m.leather,-.138,-.111+n*.047,.263,.077,.031,.096);
    oval(lantern,m.leather,-.188,-.06,.21,.109,.118,.118);
    rod(lantern,m.enamel,[-.178,-.075,.276],[-.413,-.271,.809],.127);
    const light=new T.PointLight(0xffa02f,4.718,7.481);
    lantern.add(light);
    const spade=group(),wood=k.timber(0x975127);
    cylinder(spade,wood,0,0,0,.041,1.318);
    cylinder(spade,m.iron,0,.611,0,.071,.241);
    box(spade,m.steel,0,.857,0,.414,.453,.048,.017);
    for(const d of [-1,1]){
      box(spade,m.steel,d*.199,.862,.027,.046,.457,.084,.013);
      oval(spade,m.leather,0,.097+d*.034,.024,.089,.063,.079);
    }
    const sleeve=cylinder(main,m.enamel,0,0,0,.085,1,.108,12);
    const bottom=v(),grip=v();
    oval(spade,m.leather,.013,.083,.056,.084,.091,.079);
    for(let n=0;n<4;n++)oval(spade,m.leather,-.042,.032+n*.033,.017,.068,.022,.057);
    const grit=Array.from({length:28},()=>mesh(main,ochre,new T.IcosahedronGeometry(range(.019,.106))));
    return (s,t,i,ending)=>{
      const idle=s.mode==="menu",z=idle?2.173:s.z;
      const pace=k.reduced?0:Math.sin(s.walk*4.72)*.042;
      const down=s.mode==="failed"?clamp(ending*1.655):0;
      const swing=s.lift*Math.sin(s.shovel/.54*Math.PI);
      const lanternX=k.portrait?-.162:-.459;
      const eye=1.393+pace-down*.911-.163*swing;
      const dx=s.x;
      look(v(dx,eye,-z),v(dx*.814,1.182,-z-3.636),.182*down,67);
      lantern.position.set(dx+lanternX+.023*Math.sin(t*2.911),eye-.226+pace,-z-.837);
      lantern.rotation.z=pace-.051*Math.sin(t*2.816);
      burn(t,.808+.18*s.oil,pace);
      light.intensity=(3.481+s.oil*1.391)*(1-.866*down)+.048*Math.sin(14*t);
      spade.scale.setScalar(.837);
      spade.position.set(dx+(k.portrait?.339:.703)-swing*.148,eye-.397+pace*.761,-z-.751-.314*swing);
      spade.rotation.set(-1.189-swing*.916,.089,.135+.223*swing,"YXZ");
      spade.updateWorldMatrix(true,false);
      spade.localToWorld(grip.set(0,.043,.056));
      bottom.set(dx+(k.portrait?.267:.646),eye-.673,-z-.173);
      sleeve.position.copy(bottom).lerp(grip,.5);
      sleeve.scale.y=bottom.distanceTo(grip);
      sleeve.quaternion.setFromUnitVectors(v(0,1,0),grip.sub(bottom).normalize());
      for(const [n,p] of braces.entries()){
        p.visible=n<s.posts.length||idle&&n===0;
        p.position.z=idle?-4.017:-(s.posts[n]||0)-.781;
      }
      for(const [n,p] of hills.entries()){
        p.visible=n>=s.done;
        p.scale.y=n===s.done?1-.919*s.dig:1;
      }
      for(const [n,p] of grit.entries()){
        const f=(t*1.291+n*.217)%1;
        p.visible=!k.reduced&&(s.stress*26>n||down>0);
        p.position.set(dx+1.347*Math.sin(n),2.684*(1-f*f),-z-.87+n*-.145);
        p.rotation.z=5.143*f;
      }
      river.update(t);
      emergence.scale.y=.011+s.water;emergence.position.y=.872+.758*s.water;
      stream.visible=s.water>0;
      stream.position.y=-.384+.624*s.water;
      k.burst(s,v(dx,.854,-z-1.762),.331);
    };
  }
  function flat(c,s){
    c.fillStyle="#72462d";c.fillRect(-2.71,-7,5.42,14);
    c.fillStyle="#c69057";
    for(const z of s.posts)c.fillRect(-2.67,2.52-(z-s.z)*.67,5.344,.23);
    for(const z of heaps.slice(s.done))c.fillRect(-1.85,2.52-(z-s.z)*.67,3.7,.472);
    c.fillStyle="#ffd431";c.fillRect(s.x-.23,2.227,.46,.457);
  }
  return {init,step,event,hud,near,distance,build,flat,limit:52,night:true,shadows:9,mist:[0x21150e,3.113,14],
    summary:s=>"토사 5곳 · 버팀목 "+s.posts.length+"개 · 등유 "+Math.ceil(s.oil*100)+"% 남음"};
})();
if(typeof module!=="undefined")module.exports=game;
