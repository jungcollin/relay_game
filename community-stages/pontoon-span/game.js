"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  function init(){
    return {x:-2.536,z:-.383,vx:0,vz:0,fromX:0,fromZ:0,tx:0,tz:0,work:0,
      crossing:0,wear:0,surge:0,cart:-1.343,speed:0,pins:[],focus:0};
  }
  function fit(s){
    return Math.hypot(s.x,s.z)<.725-.074*s.done&&Math.hypot(s.vx,s.vz)<1.179-.069*s.done;
  }
  function event(s,i,type){
    if(s.work||s.done===4)return;
    if(type==="down"){s.fromX=s.tx=s.x;s.fromZ=s.tz=s.z;}
    if(type==="move"){
      s.tx=s.fromX+(i.x-i.startX)*8.71;
      s.tz=s.fromZ-(i.y-i.startY)*12.42;
    }
    if(type!=="up"||i.drag)return;
    if(!fit(s)){
      s.miss++;
      if(s.miss>=3)return fail(s,"헛친 핀이 모두 휘었어요");
      s.vx+=1.147;
      tell(s,"핀 헛침 "+s.miss+"/3","miss",.653);return;
    }
    const strength=1-Math.hypot(s.x,s.z);
    s.pins.push(strength);
    s.score+=Math.round(826+strength*539);
    s.done++;s.work=1.009;
    tell(s,"고정 · 발판 펴기","hit",.656);
  }
  function step(s,i,dt){
    if(s.work){
      s.work=Math.max(0,s.work-dt);
      s.x=approach(s.x,0,15);s.z=approach(s.z,0,15);
      if(s.work===0&&s.done<4){
        s.x=[0,2.193,-2.66,-2.529][s.done];
        s.z=[0,.899,-.856,1.051][s.done];
        s.vx=s.vz=0;
      }
      return;
    }
    if(s.done===4){
      s.crossing+=dt;
      s.surge=clamp(.32-.648*Math.cos(1.824*s.crossing));
      s.speed=approach(s.speed,i.held?2.793:.037,i.held?3.01:8.327);
      s.cart+=dt*s.speed;
      const pin=s.pins[clamp(Math.floor(s.cart/3),0,3)];
      s.wear=clamp(s.wear+dt*(s.surge>.515&&s.speed>.659?(1.429-pin*.488)*s.speed/2.795:-.267));
      if(s.wear>=1)return fail(s,"급류에 연결 핀이 빠졌어요");
      if(s.cart>=13.633){
        s.score+=Math.round((50-s.elapsed)*72+1232*(1-s.wear));win(s);
      }
      return;
    }
    s.focus=approach(s.focus,s.done,3.428);
    const t=s.elapsed;
    const flow=.483+.259*s.done+(.23+.098*s.done)*Math.sin(t*2.598);
    const tow=i.held&&i.drag;
    const dx=tow?clamp((s.tx-s.x)*5,-4.447,4.447):i.ax*3.21;
    const dz=tow?clamp((s.tz-s.z)*5,-3.177,3.177):-i.ay*2.71;
    s.vx=approach(s.vx,dx+flow*(tow?.126:.741),tow?10.99:6.943);
    s.vz=approach(s.vz,dz+.163*Math.cos(t*2.931),8.441);
    s.x+=dt*s.vx;s.z=clamp(s.z+s.vz*dt,-1.11,1.442);
    if(Math.abs(s.x)>5.71)fail(s,"부함이 떠내려갔어요");
  }
  function hud(s){
    if(s.work)return {label:"부함",count:s.done+" / 4",cue:"발판 펴기",metric:"고정",reading:"핀 "+s.done+"개",gauge:[clamp(1-s.work)]};
    if(s.done===4){
      const danger=s.surge>.373;
      return {label:"짐수레",count:Math.floor(clamp((s.cart+1.343)/14.976)*100)+"%",cue:danger?"급류 · 손 떼기":"꾹 눌러 밀기",hot:!danger,
        metric:"핀 손상 "+Math.round(100*s.wear)+"%",reading:"물살 "+Math.round(100*s.surge)+"%",gauge:[s.surge,0,.474]};
    }
    const ready=fit(s);
    return {label:"부함",count:s.done+" / 4",cue:ready?"놓고 탭 · 고정":Math.hypot(s.x,s.z)<.56?"잠깐 멈추기":
      Math.abs(s.x)>.372?s.x>0?"← 왼쪽으로 끌기":"오른쪽으로 끌기 →":s.z>0?"↓ 아래로":"↑ 위로",
      metric:"간격 "+Math.hypot(s.x,s.z).toFixed(1)+" m",reading:"헛침 "+s.miss+"/3",hot:ready,
      gauge:[clamp(Math.hypot(s.vx,s.vz)/4.77),0,(1.179-.069*s.done)/4.77]};
  }
  function build(k){
    const {main,v,range,m,box,ring,group,mat,oval,cylinder,T}=k;
    const river=swells(k,{hue:0x0c6068,flow:-.218,chop:.153,gloss:.203});
    const wagon=farmCart(k,0xaa2818);
    const mint=mat(0x55ffd6,.141,.423,{emissive:0x1b9b86});
    const orange=mat(0xf46916,.242,.338),pine=k.timber(0xc8844e);
    const iron=mat(0x315063,.32,.389);
    const pasture=k.texture(pastureMap),sand=k.texture(sandMap);
    pasture.repeat.set(8,4);sand.repeat.set(1,7);
    const bank=k.haze(mat(0xbed87d,.023,.828,{map:pasture,bumpMap:pasture,bumpScale:.062}));
    const rocks=k.haze(mat(0xaaa99e,.061,.728,{map:k.texture(graniteMap)}));
    const path=k.haze(mat(0x947755,.04,.817,{map:sand,bumpMap:sand,bumpScale:.056}));
    const ground=.685;
    const pebbles=[],reeds=[],trees=[];
    for(const d of [-1,1]){
      const end=d===1?0:-12;
      box(main,bank,0,-.94,end+d*14,62,3.169,27.812);
      box(main,path,0,.649,end+d*14,3.19,.065,28);
      for(let j=0;j<6;j++)box(main,pine,0,.646,end+d*(j*.32+.159),3.272,.088,.307);
      for(let j=0;j<78;j++)box(main,m.wood,(j-38.5)*.48,-.249,end+d*.166,.452,1.717,.459);
      for(const e of [-1,1]){
        const x=e*1.93;
        cylinder(main,m.walnut,x,.441,end+d*.369,.197,2.597,.214,10);
        cylinder(main,m.cream,x,1.417,end+d*.369,.213,.19);
        cylinder(main,orange,x,1.714,end+d*.369,.221,.221);
        for(let j=0;j<123;j++){
          const a=e*range(2.439,19),r=range(.124,.943);
          pebbles.push([a,range(.132,.732),-end-d*range(-.89,4.58),r*1.335,r*.823,r,0xccbfa4,j]);
        }
        for(let j=0;j<42;j++){
          const h=range(3.91,12.41);
          trees.push([e*range(3.849,21),h*.478+.443,-end-d*range(d>0?12.6:4.1,22),h*.673,h,1,j%2?0xbed295:0x90a381,range(-.67,.67)]);
        }
        for(let j=0;j<743;j++)reeds.push([e*range(1.971,19),.908,-end-d*range(.351,8.52),.053,range(.63,1.615),.047,j%2?0xafbe63:0x586739,j,range(-.478,.584)]);
      }
    }
    k.instances(new T.IcosahedronGeometry(1,1),rocks,pebbles,true);
    k.instances(new T.ConeGeometry(1,1,4),k.haze(mat(0xffffff,.014,.712)),reeds);
    const tree=new T.MeshBasicMaterial({map:k.texture(pineMap),alphaTest:.452,side:T.DoubleSide});
    k.instances(new T.PlaneGeometry(1,1),k.haze(tree),trees,true);
    const sections=Array.from({length:4},(_,j)=>{
      const pontoon=group(),deck=group(pontoon,0,.532,0);
      const guide=group(main,0,.646,-1.5-3*j);
      const mark=ring(guide,orange,0,.022,0,1.444,.056);
      for(const d of [-1,1]){
        const f=cylinder(pontoon,iron,0,.033,d*.745,.421,3.427);
        f.rotation.z=Math.PI/2;
        for(const e of [-1,1]){
          oval(pontoon,orange,e*1.657,.033,d*.745,.389,.411,.411);
          ring(pontoon,m.steel,e*1.469,.033,d*.745,.419,.046).rotation.set(0,Math.PI/2,0);
        }
        box(pontoon,m.steel,.926*d,.409,0,.263,.134,2.522);
        box(deck,m.walnut,1.162*d,0,0,.132,.212,2.982);
        box(guide,m.cream,d*1.685,.012,0,.069,.049,2.944);
        cylinder(deck,m.brass,d*1.306,.19,.995,.131,.399,.131,8);
      }
      for(let a=0;a<8;a++)box(deck,a%2?pine:m.wood,0,.086,(a-3.5)*.369,2.879,.136,.343);
      const cross=group(pontoon,0,.569,0);
      for(let a=0;a<2;a++)box(cross,m.cream,0,0,0,.569,.062,.086).rotation.y=a*1.571;
      return {pontoon,deck,mark,guide,cross};
    });
    const foam=mat(0xb8eae5,.1,.345,{transparent:true,opacity:.581,depthWrite:false});
    const trail=Array.from({length:44},()=>[oval(main,foam,0,0,0,.42,.026,.049),range(.19,11.79),range(0,1)]);
    return (s,t)=>{
      const menu=s.mode==="menu";
      const u=menu?1:clamp(s.crossing*(k.reduced?100:.873)),z=menu?2.27:s.cart;
      const focus=lerp(1.5+3*s.focus,z+1.585,u);
      river.water(0,focus,t);
      const cartX=menu?0:.219*s.surge*Math.sin(7.146*t);
      wagon.body.position.set(cartX,ground+.017*Math.sin(6*z),-z);
      wagon.body.rotation.z=-cartX*.262;
      wagon.roll(z);
      sections.forEach(({pontoon,deck,mark,guide,cross},j)=>{
        const active=j===s.done&&!menu&&!s.work;
        const ready=j<s.done||menu;
        pontoon.visible=active||ready;
        guide.visible=cross.visible=active;
        mark.material=fit(s)?mint:orange;
        deck.visible=ready;
        const a=1.5+j*3;
        const raising=j===s.done-1&&s.work>0;
        const sky=active||raising;
        river.float(pontoon,sky?s.x:0,a+(sky?s.z:0),active?.033*s.vx:0,0,1.111,1.153);
        if(ready){
          pontoon.position.y*=.346;
          pontoon.rotation.z*=.36;
          pontoon.rotation.x*=.362;
        }
        deck.scale.z=raising?clamp(1-s.work,.042,1):1;
      });
      trail.forEach(([p,d,shift],j)=>{
        const x=33*((t*(.067+.003*(j%8))+shift)%1)-16;
        p.position.set(x,river.height(x,d)+.023,-d);
        p.scale.x=(.156+.056*(j%6))*(1+s.surge*1.842);
      });
      if(menu)k.look(v(4.716,4.782,5.473),v(-.062,1.178,-2.653),0,46);
      else{
        const r=Math.max(10.243,8.43/k.camera.aspect);
        const x=s.done<4&&!s.work?clamp(s.x*.373,-1.886,1.886):0;
        k.look(v(x+u*r*.244,lerp(.842,.395,u)*r,.66*r-focus),v(x,.282,-focus),0,49);
      }
      k.burst(s,v(0,.751,-focus),.38);
    };
  }
  function flat(c,s){
    c.fillStyle="#75462b";c.fillRect(-1.763,5.8-2.94*s.done,3.526,3*s.done);
    if(s.done<4){
      c.strokeStyle=fit(s)?"#1effc1":"#ff9233";
      c.strokeRect(-1.77,2.846-2.94*s.done,3.54,2.94);
      c.fillStyle="white";c.fillRect(s.x-1.434,3.459-s.z-2.94*s.done,2.868,1.877);
    }
    c.fillStyle="orange";c.fillRect(-.7,5-s.cart*.861,1.4,1.5);
  }
  return {init,event,step,hud,build,flat,limit:50,shadows:20,mist:[0xcfe5dd,18,43],
    summary:s=>"부함 "+s.done+"개 · 핀 헛침 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
