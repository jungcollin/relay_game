"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const places=[[-1.187,1.337],[1.187,1.337],[1.187,-1.019],[-1.187,-1.019]];
  const axes=[[1,0],[0,1],[-1,0],[0,-1]];
  const words=["오른쪽 →","위로 ↑","← 왼쪽","아래로 ↓"];
  const init=()=>({path:0,side:0,part:0,cracks:0,peak:0,drive:0,haul:0,sink:0,cut:0,
    pressure:false,reset:false,transition:0,turn:0});
  function step(s,i,dt){
    if(s.transition>0){s.transition=clamp(s.transition-dt);return;}
    if(s.side===4){
      if(!i.held)s.reset=false;
      const pulling=!s.reset&&i.held&&!i.drag;
      s.drive=approach(s.drive,pulling?1:0,6.136);
      s.haul=clamp(s.haul+dt*(.541*s.drive-.073));
      s.sink=clamp(s.sink+dt*((1-s.drive)*(.248+s.done*.038)-s.drive*.115));
      if(s.sink>=1)return fail(s,"물 위의 얼음이 가라앉았어요");
      if(s.haul>=1){
        s.done++;s.score+=Math.round(1414-s.cracks*719-s.sink*317);
        tell(s,"썰매 적재 · "+s.done+" / 4");
        if(s.done===4)return win(s);
        s.side=s.haul=s.sink=s.drive=0;
        s.path=[0,1,3,2][s.done];s.transition=.792;
        s.cracks*=.783;
      }
      return;
    }
    const [u,v]=axes[s.path];
    const x=i.held&&i.drag?(i.x-i.startX)*6.696:i.ax,y=i.held&&i.drag?(i.startY-i.y)*6.696:-i.ay;
    const speed=Math.hypot(x,y),align=(x*u+y*v)/Math.max(.001,speed);
    s.turn=clamp(s.turn-dt);
    s.pressure=!!(speed>.319&&align<.723&&!s.turn);
    if(s.pressure){
      s.cracks+=dt*(.626+.113*s.done);
      s.peak=Math.max(s.peak,s.cracks);
      if(s.cracks>=1)return fail(s,"날이 어긋나 발밑 빙판이 깨졌어요");
    }
    const force=speed>.121&&align>=.723?clamp(speed*align):0;
    s.drive=approach(s.drive,force,10.317);
    s.part+=dt*s.drive*(1.257-.039*s.done);
    s.cut+=dt*s.drive;
    if(s.part>=1){
      s.side++;s.part=0;s.turn=.446;s.drive=0;
      s.path=(s.path+1)%4;s.score+=165;
      s.feedback="switch";
      if(s.side===4){
        s.reset=i.held;tell(s,"얼음 분리 · 훅 준비");
      }
    }
  }
  function hud(s){
    const haul=s.side===4;
    const cue=s.transition?"다음 블록":haul?s.reset?"손 떼고 훅 걸기":"꾹 누르고 썰매로":s.pressure?"톱 방향을 바꾸세요":words[s.path]+" 끌어 톱질";
    return {cue,hot:haul||s.pressure,label:"썰매 적재",count:s.done+" / 4",metric:haul?"견인 "+Math.round(s.haul*100)+"%":
      "절단 "+s.side+" / 4",reading:haul?"침몰 "+Math.round(s.sink*100)+"%":"균열 "+Math.round(s.cracks*100)+"%",
      gauge:haul?[s.haul]:[(s.side+s.part)*.25]};
  }
  function build(k){
    const {T,main,v,point,group,box,oval,cylinder,mat,mesh,range,rod,ring,path,m}=k;
    const {ice,snow}=iceShelf(k,31,13.341,{width:17,h:.43});
    const sea=swells(k,{hue:0x1b6484,chop:.159});
    const wind=spindrift(k,154);
    const camp=expeditionCamp(k,.442);
    camp.crate(-4.539,.573,-.397,1.196,camp.rescue);
    camp.crate(-4.622,-.717,.281);
    camp.crate(4.614,-2.727,-.531,1.226);
    for(const d of [-1,1]){
      for(let j=0;j<4;j++)camp.flag(d*(3.969+.916*j),4.737+1.246*j,1.217);
      const plank=group(main,4.416*d,.524,4.476);
      plank.rotation.y=.386;
      for(let n=-1;n<=1;n++)box(plank,m.wood,n*.224,.036,0,.194,.173,2.679,.041);
      for(const n of [-1,1])box(plank,m.iron,0,.041,.883*n,.669,.231,.074);
      for(let n=0;n<32;n++){
        const x=range(3.485,8.719)*d,z=range(-5,8);
        oval(main,snow,x,.384,-z,range(.344,.834),range(.06,.198),range(.33,1.483));
      }
    }
    k.sun.intensity=.851;
    k.rim.intensity=.293;k.skyLight.intensity=.742;
    const saw=group();
    const grey=mat(0x437388,.526,.236),yellow=mat(0xff9617,.21,.346);
    const amber=new T.MeshBasicMaterial({color:0xff9908});
    const red=new T.MeshBasicMaterial({color:0xff2714});
    const dark=mat(0x052e46,.213,.572);
    const sled=group(main,0,.421,5.337);
    for(const d of [-1,1]){
      path(sled,m.walnut,[[d*1.663,.21,-1.377],[d*1.663,.049,-1.091],[d*1.663,.049,1.065],[d*1.663,.416,1.444]],.081);
      rod(sled,m.brass,[d*1.663,.14,1.168],[d*1.663,.754,1.227],.048);
    }
    for(let j=0;j<8;j++)box(sled,m.wood,0,.163,(j-3.5)*.311,4.537,.137,.293,.023);
    box(sled,m.walnut,0,.758,1.226,3.479,.088,.077);
    const reel=winch(k,sled,0,.271,1.376,yellow);
    const hook=group();
    path(hook,m.iron,[[-.314,.197,0],[0,.077,0],[.281,.327,0],[0,.556,0],[0,.836,0]],.076);
    ring(hook,m.brass,0,.898,0,.112,.034).rotation.x=0;
    const line=mooring(k,m.walnut,.038);
    for(const d of [-1,1]){
      box(main,ice,d*8.294,-.221,1.847,12,.914,16.789);
      box(main,snow,d*8.294,.343,1.847,12,.173,16.789);
      const base=group(main,d*3.231,.43,-2.26);
      cylinder(base,m.walnut,0,.51,0,.071,1.081);
      cylinder(base,m.bronze,0,1.147,0,.214,.153);
      cylinder(base,amber,0,1.431,0,.154,.492);
      cylinder(base,m.iron,0,1.732,0,.054,.147,.236);
    }
    box(main,ice,0,-.169,7.127,4.619,1.182,10);
    box(main,ice,0,-.169,-4.291,4.619,1.182,3.713);
    const stones=places.map(([x,z])=>{
      const b=group(main,x,.434,-z);
      box(b,ice,0,-.442,0,2.216,.863,2.216,.084);
      box(b,snow,0,-.026,0,2.201,.091,2.201,.034);
      const borders=axes.map(([u,w],j)=>{
        const edge=group(b,w*1.032,.039,u*1.032);
        edge.rotation.y=j*Math.PI/2;
        box(edge,dark,0,0,0,2.073,.031,.069);
        const trace=box(edge,amber,0,.016,0,2.073,.034,.107);
        return trace;
      });
      const scars=group(b,0,.029,0);
      const crack=iceFractures(k,scars,18,.143,.895);
      return {b,borders,crack};
    });
    const steel=mat(0xcde0ee,.692,.189);
    box(saw,steel,0,.361,0,1.366,.647,.061,.027);
    box(saw,grey,0,.711,0,1.376,.071,.091,.014);
    for(let j=0;j<14;j++)cylinder(saw,grey,(j-6.5)*.096,.012,0,.064,.193,.003,4);
    const handle=group(saw,-.718,.576,0);
    path(handle,yellow,[[-.011,.096,0],[-.476,.112,0],[-.582,.489,0],[-.433,.604,0],[.083,.601,0],[.244,.068,0]],.097);
    box(handle,m.leather,-.217,.594,0,.477,.206,.243,.083);
    box(handle,yellow,.136,-.078,0,.367,.376,.112,.054);
    for(const d of [-1,1])cylinder(handle,m.iron,.086+d*.083,-.071,0,.04,.129).rotation.x=Math.PI/2;
    const arrow=group();
    const arrowBody=box(arrow,amber,0,.134,0,.856,.109,.143,.04);
    const tip=cylinder(arrow,amber,.635,.132,0,.014,.477,.291,5);tip.rotation.z=-Math.PI/2;
    const flakes=Array.from({length:36},()=>oval(main,m.cream,0,0,0,.038,.054,.023));
    const shade=k.contact(main,0,.474,0,1.613,.562,.546);
    return (s,t)=>{
      const menu=s.mode==="menu";
      const n=Math.min(3,s.done);
      const [x,z]=places[n];
      const free=s.side===4;
      const [u,w]=axes[s.path];
      sea.water(0,0,t);
      wind(t,0,.31,0);
      stones.forEach(({b,borders,crack},j)=>{
        const [bx,bz]=places[j];
        const target=(j%2?1:-1)*1.116,draw=j===n&&free;
        const drag=j<s.done?1:draw?s.haul:0;
        const y=lerp(.434,1.519+Math.floor(j/2)*.931,drag);
        const bob=draw?Math.sin(s.elapsed*5.379)*.084-s.sink*.63:0;
        b.position.copy(point(lerp(bx,target,drag),y+bob+Math.sin(Math.PI*drag)*2.363,lerp(bz,-5.378,drag)));
        b.rotation.z=draw?.092*(1-drag)*Math.sin(3.121*t):0;
        b.rotation.y=draw?.471*Math.sin(3.151*drag):0;
        borders.forEach((trace,l)=>{
          trace.parent.visible=j===n&&!free;
          const pending=(l-[0,1,3,2][n]+4)%4;
          trace.visible=pending>=s.side;
          trace.material=l===s.path?s.pressure?red:amber:m.brass;
        });
        crack(j===n?s.cracks:0);
      });
      const cutX=x+w*1.032+u*(s.part*2-1),cutZ=z-u*1.032+w*(s.part*2-1);
      saw.visible=shade.visible=!free;
      const stroke=menu?.318:Math.sin(s.cut*15.314)*s.drive*.231;
      saw.position.copy(point(cutX+stroke*u,.442,cutZ+stroke*w));
      saw.rotation.set(0,s.path*Math.PI/2,.117+.084*s.drive*Math.sin(s.cut*15),"YXZ");
      shade.position.copy(saw.position);shade.position.y=.476;shade.rotation.z=saw.rotation.y;
      arrow.visible=!menu&&!free;arrow.position.copy(point(x,.591,z));arrow.rotation.y=s.path*Math.PI/2;
      arrowBody.material=tip.material=s.pressure?red:amber;
      arrow.scale.setScalar(.962+.119*Math.sin(6.238*t));
      reel.rotation.x=s.haul*17.763;
      hook.visible=line.obj.visible=free;
      hook.position.copy(stones[n].b.position);
      if(free)line.lay(v(0,1.243,6.811),hook.position.clone().add(v(0,.921,0)),s.drive>.43?.176:.652);
      flakes.forEach((bit,j)=>{
        const a=(s.cut*1.982+j*.382)%1;
        bit.visible=!free&&s.drive>.243&&!k.reduced;
        bit.position.set(saw.position.x+a*Math.sin(j)*.719,.469+2.639*a*(1-a),saw.position.z+a*Math.cos(j)*.718);
      });
      if(menu){
        const r=Math.max(3.701,2.894/k.camera.aspect);
        k.look(point(x+r*.522,1.316+r*.245,z-1-r*.76),point(x-.739,.971,z-.706),0,48);
      }else{
        const r=Math.max(8.331,5.466/k.camera.aspect);
        const q=free?Math.min(s.haul*2,1):s.transition/.792;
        k.look(point(.653*x,1.062+r*.796,-r*.622-2.446*q),point(x*.674,.42,z*.62-3.266*q),0,51);
      }
      k.burst(s,stones[n].b.position,.542);
    };
  }
  function flat(c,s){
    places.forEach(([x,z],j)=>{
      if(j<s.done)return;
      c.fillStyle=j===s.done?"#ddfcff":"#7fabcb";c.fillRect(x-1,-z-1,2,2);
      if(j===s.done){
        c.fillStyle="#152b46";c.font="bold 1px sans-serif";c.textAlign="center";
        c.fillText(s.side===4?"훅":"→↑←↓"[s.path],x,-z+.31);
      }
    });
  }
  return {init,step,hud,build,flat,limit:48,shadows:12,mist:[0x9ebdd9,14,52],
    summary:s=>"얼음 4덩이 · 최대 균열 "+Math.round(s.peak*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
