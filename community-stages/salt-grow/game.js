"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const beds=[-2.517,0,2.517];
  const reach=.911;
  const pick=s=>beds.findIndex(x=>Math.abs(s.x-x)<reach);
  function init(){return {x:-2.91,angle:0,wet:[0,0,0],size:[0,0,0],exact:0,drop:null,hit:0};}
  function event(s,i,type){
    if(type!=="down"||s.drop||s.cooldown)return;
    const n=pick(s);
    s.drop={x:s.x,n,age:0,wet:n<0||s.wet[n]>0};
    s.feedback="slide";
  }
  function step(s,i,dt){
    s.angle+=dt*(.926+.038*s.done+.105*Math.sin(s.elapsed*1.437));
    s.x=-2.91*Math.cos(s.angle);
    for(let n=0;n<3;n++)s.wet[n]=Math.max(0,s.wet[n]-dt);
    const d=s.drop;
    if(!d)return;
    const n=d.n;
    d.age+=dt;
    if(d.age<fall(s,n))return;
    s.drop=null;s.hit=d.x;s.cooldown=.135;
    if(d.wet||s.size[n]===4){
      s.miss++;
      tell(s,(n<0?"빗나감":"과습")+" "+s.miss+"/3","miss",.726);
      if(s.miss>=3)fail(s,n<0?"염수를 다 썼어요":"결정이 녹았어요");
      return;
    }
    s.size[n]++;s.done++;s.wet[n]=3.498+.25*n+.248*s.size[n];
    const exact=Math.abs(d.x-beds[n])<.309;
    if(exact)s.exact++;
    s.score+=exact?418:267;
    tell(s,exact?"중앙 적중 +418":"성장 +267","hit",.491);
    if(s.done===12){s.score+=Math.round((34-s.elapsed)*48);win(s);}
  }
  const fall=(s,n)=>Math.sqrt((4.104-(n<0?0:.753+.529*s.size[n]))/25);
  function hud(s){
    const n=pick(s),bad=n<0||s.wet[n]>0||s.size[n]===4;
    return {label:"결정",count:s.done+" / 12",metric:"손실 "+s.miss+"/3",hot:bad,
      gauge:[.5+s.x/7.23,...(n<0?[]:[.5+(beds[n]-reach)/7.23,.5+(beds[n]+reach)/7.23])],
      reading:s.size.join(" · "),cue:s.drop?"염수 낙하":n<0?"결정 위에서 탭":s.size[n]===4?"다른 결정으로":s.wet[n]>0?"건조 중 · 기다려요":"지금 탭 · "+(n+1)+"번"};
  }
  function build(k){
    const {T,v,main,group,box,cylinder,lathe,mat,metal,m,ring,oval,path}=k;
    const nickel=metal(0xc7dfe8),ink=mat(0x173754,.376,.18);
    const lights=[0x48ffac,0xff8833,0x8fdfff,0xffe389].map(color=>new T.MeshBasicMaterial({color}));
    const brine=mat(0x8ceaff,.22,.064,{emissive:k.color(0x429dbc)});
    box(main,ink,0,-.359,0,8.323,1.061,2.731,.175);
    box(main,nickel,0,.114,0,8.406,.174,2.725,.078);
    k.contact(main,0,-.899,0,11.74,4.86,.776);
    for(const d of [-1,1]){
      cylinder(main,nickel,d*3.805,2.902,-.635,.089,5.751);
      cylinder(main,m.brass,d*3.805,.728,-.635,.189,1.133);
      box(main,ink,d*3.805,5.615,-.485,.483,.684,.894,.081);
    }
    for(const y of [5.514,5.859])k.rod(main,nickel,[-3.83,y,-.473],[3.83,y,-.473],.085);
    const pipe=group(main);
    box(pipe,m.iron,0,5.681,-.182,.979,.796,1.097,.089);
    cylinder(pipe,m.brass,0,5.494,0,.281,.836);
    lathe(pipe,brine,0,0,0,[[.041,4.104],[.067,4.384],[.209,4.679],[.209,5.283]]);
    ring(pipe,nickel,0,4.747,0,.21,.047);
    const bead=oval(pipe,brine,0,4.104,0,.111,.176,.111);
    const line=cylinder(pipe,lights[2],0,2.279,-.141,.017,3.319);
    path(pipe,m.brass,[[-.485,5.732,0],[-.512,5.056,0],[-.289,4.918,0]],.049);
    const drop=oval(main,brine,0,0,0,.141,.223,.141);
    const gemstones=[0x21d5e9,0xbb80ff,0xff848c];
    const beds3d=beds.map((x,n)=>{
      const mount=group(main,x,.185,0);
      cylinder(mount,ink,0,.137,0,1.084,.291,1.146,64);
      cylinder(mount,m.steel,0,.243,0,.966,.129);
      const rim=ring(mount,lights[0],0,.316,0,.989,.062);
      const stone=group(mount,0,.212,0);
      const gem=mat(gemstones[n],.267,.084,{emissive:k.color(gemstones[n]),emissiveIntensity:.31});
      const frost=mat(0xc6ffff,.371,.13);
      for(let j=0;j<21;j++){
        const a=j*2.399,height=j/21;
        const r=j===20?0:.781*Math.sqrt(1-height);
        const g=box(stone,j%6===0?frost:gem,r*Math.sin(a),.217+height*1.849,r*Math.cos(a),
          .524,.539,.524,.032);
        g.rotation.set(.176+.307*Math.cos(a),a,.541*Math.sin(a));
      }
      const water=box(main,lights[2],x,-.654,1.383,1.972,.147,.067);
      const read=meter(k,main,x,-.239,1.386,1.408,.517);
      return {rim,stone,water,read};
    });
    return (s,t)=>{
      const idle=s.mode==="menu";
      const x=idle?Math.cos(k.reduced?1.53:t*.69)*2.27:s.x;
      k.look(v(idle?-3.18:0,idle?4.341:3.751,Math.max(10.283,9.378/k.camera.aspect)),v(0,2.369,0));
      pipe.position.x=x;
      const n=pick({x});
      bead.visible=!s.drop;
      line.visible=!idle&&!s.drop;
      drop.visible=!!s.drop;
      if(s.drop)drop.position.set(s.drop.x,4.104-25*s.drop.age**2,0);
      beds3d.forEach(({rim,stone,water,read},j)=>{
        const size=idle?[3,4,2][j]:s.size[j],wet=idle?0:s.wet[j];
        const b=.421+size*.131;
        stone.scale.set(b,.157+.23*size,b);
        stone.rotation.y=j*.87+(k.reduced?0:t*.219);
        rim.material=lights[size===4?3:wet?1:0];
        water.scale.x=1.972*wet/5.013;
        water.position.x=beds[j]-.986+water.scale.x/2;
        read(size===4?"✓":size+" / 4");
      });
      line.material=n<0?lights[1]:beds3d[n].rim.material;
      k.burst(s,v(s.hit,1.127+(s.size[pick({x:s.hit})]||0)*.513,0),.425);
    };
  }
  function flat(c,s){
    beds.forEach((x,n)=>{
      c.fillStyle=s.size[n]===4?"#ffcd66":s.wet[n]?"#f65b33":"#67ffaa";
      c.fillRect(x-.93,2,1.86,.218);
      c.fillStyle=["#6affff","#db99ff","#ff8888"][n];c.fillRect(x-.641,2,1.282,-.39-s.size[n]*.775);
      c.fillStyle="#7cbaff";c.fillRect(x-.93,2.323,.367*s.wet[n],.193);
    });
    c.fillStyle="#edfeda";c.fillRect(s.x-.141,-3,.282,.822);
    if(s.drop)c.fillRect(s.drop.x-.124,-2.18+25*s.drop.age**2,.248,.279);
  }
  return {init,step,event,hud,pick,build,flat,limit:34,shadows:8,night:true,
    summary:s=>"중앙 적중 "+s.exact+"회 · 손실 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
