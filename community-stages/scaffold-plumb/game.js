"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const rise=2.417;
  function init(){
    return {x:0,y:0,vx:0,walk:0,wind:0,lean:0,momentum:0,side:1,secured:[false,false],
      climb:0,slip:0,locks:0,bolt:0,fixAt:0,strain:0};
  }
  function event(s,i,type){
    if(s.bolt||s.climb||!(type==="up"&&!i.drag&&!i.key||type==="down"&&i.key))return;
    const slot=s.x<0?0:1;
    if(Math.abs(s.x)<1.427||s.secured[slot]){
      tell(s,s.secured.every(Boolean)?"중앙에서 ↑ 등반":"빈 고리로 이동","switch",.553);return;
    }
    s.bolt=.336;s.fixAt=slot;
    s.lean*=.62;s.momentum*=.37;
    s.secured[slot]=true;s.score+=Math.round(771-196*Math.abs(s.lean));
    s.locks++;tell(s,s.locks%2?"한쪽 고정":"양쪽 고정 · 사다리로","hit",.726);
  }
  function step(s,i,dt){
    const move=i.drag?clamp((i.x-i.startX)*6.116,-1,1):i.ax;
    const up=i.drag?i.startY-i.y>.072:i.ay<0;
    const t=s.elapsed;
    s.bolt=Math.max(0,s.bolt-dt);
    s.wind=(.457+.136*s.done)*(.526*Math.cos(1.951*t)+.864*Math.sin(1.294*t));
    const stable=s.secured.every(Boolean);
    const force=s.wind*.815+s.x*.342+s.vx*.053;
    const scale=stable?.116:s.secured.some(Boolean)?.58:1;
    s.momentum+=dt*((scale*force-s.lean)*6.27-s.momentum*(stable?5.716:2.788));
    s.lean+=dt*s.momentum;
    s.strain=clamp(s.strain+dt*(Math.abs(s.lean)>=1?1.746:-3.21));
    if(s.strain>=1)return fail(s,"비계가 한쪽으로 넘어졌어요");
    const ladder=Math.abs(s.x)<.391||s.climb>0;
    s.slip=clamp(s.slip+dt*(ladder&&up&&!stable?1.525:-3.171));
    if(s.slip>=1)return fail(s,"고정하지 않은 발판을 밟았어요");
    const climb=stable&&up&&ladder&&!s.bolt;
    if(s.climb||climb){
      s.x=approach(s.x,0,16);s.vx=0;
      if(climb)s.climb=clamp(s.climb+dt*.538);
      if(s.climb===1){
        s.done++;s.climb=0;s.score+=536;
        if(s.done===5){s.score+=Math.round((50-t)*71);s.y=rise*5;return win(s);}
        s.secured=[false,false];
        tell(s,s.done+"층 도착","ok",.631);
      }
    }else{
      s.vx=approach(s.vx,s.bolt?0:move*2.635,13.78);
      const pos=s.x;
      s.x=clamp(s.x+dt*s.vx,-1.696,1.696);s.walk+=Math.abs(s.x-pos);
      if(Math.abs(s.vx)>.447)s.side=Math.sign(s.vx);
    }
    s.y=rise*(s.done+s.climb);
  }
  function hud(s){
    const [l,r]=s.secured;
    const tie=Math.abs(s.x)>1.427&&!(s.x<0?l:r);
    const tilt=Math.abs(s.lean)>.736;
    const cue=s.slip?"등반 전 고정":s.climb?"↑ 계속 오르기":l&&r?(Math.abs(s.x)<.391?"↑ 등반":"중앙 사다리"):
      tie?"탭 · 고리 잠그기":tilt?(s.lean>0?"← 무게 이동":"무게 이동 →"):!r&&!l?"양쪽 고리를 향해 끌기":l?"오른쪽 고리 →":"← 왼쪽 고리";
    return {label:"높이",count:s.done+"/5층",cue,hot:tilt||!!s.slip,metric:"수직추",gauge:[.5+s.lean*.5,.262,.738],
      reading:(s.wind<0?"풍향 ← ":"풍향 → ")+Math.abs(s.wind*13).toFixed(1)+" m/s"};
  }
  function build(k){
    const {T,main,group,mat,m,box,rod,ring,cylinder,look,v,color}=k;
    const bricks=k.texture(sootbrickMap);bricks.repeat.set(2.843,5.658);
    const brick=mat(0xf3c298,.05,.786,{map:bricks,bumpMap:bricks,bumpScale:.078});
    const sill=mat(0xe0cca8,.059,.682),roof=mat(0x30476b,.138,.573),glass=mat(0x1c3f66,.527,.187);
    const paint=mat(0xff7d14,.187,.315),steel=mat(0x465979,.48,.366);
    const glow=h=>new T.MeshBasicMaterial({color:color(h)});
    const pending=glow(0xffca16),secure=glow(0x2fe49b);
    box(main,brick,0,4.232,-2.945,5.211,16.135,3.735);
    box(main,roof,0,rise*5+.31,-2.716,5.946,.335,4.474);
    box(main,m.wood,0,rise*5+.112,-2.716,5.647,.211,4.291);
    box(main,steel,0,-.31,-.721,6.85,.416,4.728);
    box(main,brick,0,-4.437,-1.601,6.494,7.999,4.876);
    for(let n=-1;n<=1;n++){
      const cx=n*1.912;
      box(main,sill,cx,-1.888,.86,1.426,2.014,.142);
      box(main,glass,cx,-1.91,.971,1.229,1.779,.072);
      box(main,sill,cx,-1.88,1.02,.064,1.772,.069);
      box(main,sill,cx,-1.531,1.02,1.277,.069,.072);
    }
    const tower=group(),floors=[];
    const worker=competitor(k,{kit:0xff9223,helmet:true,trim:0xffff9b,skin:0xba7949,shorts:0x263b5a,winter:true});
    tower.add(worker.root);
    for(let j=0;j<=5;j++){
      const level=group(tower,0,rise*j);
      for(const d of [-1,1]){
        box(level,m.wood,d*1.32,-.136,-.128,1.765,.14,1.193);
        box(level,steel,d*1.32,-.183,.489,1.785,.214,.09);
        for(let i=-4;i<=4;i++)box(level,i%2?paint:m.coal,d*1.32+i*.168,-.184,.547,.129,.152,.042).rotation.z=.297;
      }
      box(level,m.wood,0,-.131,.307,.902,.157,.481);
      if(j===5)break;
      const catches=[];
      for(const d of [-1,1]){
        const x=d*1.375;
        box(main,sill,x,rise*j+1.235,-1.087,1.342,1.876,.218);
        box(main,glass,x,rise*j+1.236,-.966,1.062,1.563,.036);
        box(main,sill,x,rise*j+1.236,-.93,.062,1.578,.064);
        box(main,sill,x,rise*j+1.47,-.931,1.115,.059,.069);
        box(main,sill,x,rise*j+.321,-.986,1.567,.148,.517);
        cylinder(level,steel,d*.368,rise/2,-.348,.053,rise,.053,8);
        for(const z of [-.796,.529]){
          cylinder(level,m.steel,d*2.157,rise/2,z,.086,rise,.086,10);
          cylinder(level,paint,d*2.157,.869,z,.109,.158,.109,10);
        }
        rod(level,m.iron,[d*2.157,.103,-.782],[d*2.157,rise,.549],.049);
        const lock=group(level,d*2.009,1.146,-.147);
        cylinder(lock,m.iron,0,0,0,.213,.372).rotation.x=Math.PI/2;
        const halo=ring(lock,pending,0,0,.221,.264,.065);halo.rotation.x=0;
        box(lock,paint,0,0,.221,.267,.086,.048);
        const tie=box(level,steel,d*2.011,1.148,-.699,.128,.122,.955);
        catches.push({lock,halo,tie});
      }
      for(let n=0;n<8;n++)rod(level,paint,[-.341,rise*n/8,-.348],[.341,rise*n/8,-.348],.044);
      floors.push({catches,level});
    }
    const plumb=group();
    rod(plumb,m.coal,[0,.011,0],[0,-1.005,0],.012);
    cylinder(plumb,m.brass,0,-1.073,0,.089,.174,.081,8);
    cylinder(plumb,paint,0,-1.209,0,.113,.142,.008,8);
    const ribbon=group();
    cylinder(ribbon,m.iron,0,0,0,.034,1.162);
    const flag=box(ribbon,paint,0,.466,0,.753,.244,.04);
    return (s,t,i,ending)=>{
      const a=k.focus,j=Math.min(4,s.done);
      const collapse=s.mode==="failed"&&s.strain>=1?Math.sign(s.lean)*clamp(ending*1.73)**2*.328:0;
      tower.rotation.z=-(s.lean*.117+collapse)/Math.max(1,s.y*.389);
      for(const [index,{catches}] of floors.entries()){
        const current=index===j;
        catches.forEach(({lock,halo,tie},n)=>{
          const closed=index<j||current&&s.secured[n];
          tie.visible=closed;lock.visible=closed||current;
          halo.material=closed?secure:pending;
          lock.rotation.z=closed?Math.PI/2:0;
          halo.scale.setScalar(closed?1:1+.113*Math.sin(5.611*t));
        });
      }
      const climb=!!s.climb;
      const p=climb?s.climb*8*Math.PI:s.walk*5.482;
      const stride=climb?1:clamp(Math.abs(s.vx)/2.356);
      const sx=Math.sin(p)*stride;
      const x=s.x;
      const y=s.y;
      worker.root.position.set(x,y-.058,climb?.027:.259);
      const turning=s.side===1?0:Math.PI;
      worker.root.rotation.y=climb?Math.PI/2:turning;
      if(climb){
        worker.pose({h:.83,lean:.14,legsAt:[-1,1].map(d=>[.237-.092*Math.cos(p)*d,-.618+d*sx*.175,d*.139]),
          armsAt:[-1,1].map(d=>[.379,.71-sx*d*.159,d*.207])});
      }else{
        const h=.905+.017*stride*Math.cos(p*2);
        const reach=s.bolt?Math.sin(Math.PI*s.bolt/.336):0;
        worker.pose({h,lean:.119+.1*stride,twist:.16*sx,
          legsAt:[-1,1].map(d=>[d*(.097+.245*sx),.073-h+Math.max(0,Math.cos(p)*d)*stride*.141,d*.112]),
          armsAt:[-1,1].map(d=>[lerp(.084-.277*d*sx,.386,reach),lerp(-.119+.158*stride,.294,reach),lerp(d*.252,-s.side*.358,reach)])});
      }
      const anchor=floors[j].level;
      anchor.updateWorldMatrix(true,false);
      plumb.position.copy(anchor.localToWorld(v(-2.347,2.233,.662)));
      plumb.rotation.z=-.07*s.lean;
      ribbon.position.copy(anchor.localToWorld(v(1.727,2.086,.565)));
      flag.position.x=Math.sign(s.wind)*.371;flag.rotation.z=.091*Math.sin(t*6);
      const center=tower.localToWorld(v(0,y+.848,0));
      const back=k.portrait?13.126:5.924;
      const from=v(lerp(x*.179+.571,6.694,a),y+lerp(.943,-.28,a),lerp(back,k.portrait?12.188:6.865,a));
      center.y+=.676+1.628*a;
      look(from,center,0,50);
      k.burst(s,anchor.localToWorld(v(s.fixAt?2.011:-2.011,1.141,.161)),.28);
    };
  }
  function flat(c,s){
    c.fillStyle="#122b41";c.fillRect(-4,-6,8,12);
    for(const d of [-1,1]){
      c.fillStyle=s.secured[d<0?0:1]?"#66efa6":"#ffdf64";c.fillRect(d*3.38-.33,-.331,.66,.662);
    }
    c.fillStyle="white";c.fillRect(s.x*1.836-.227,-s.climb*4,.454,1.68);
  }
  return {init,event,step,hud,build,flat,limit:50,shadows:11,summary:s=>"고리 "+s.locks+"개 · 5층 도착"};
})();
if(typeof module!=="undefined")module.exports=game;
