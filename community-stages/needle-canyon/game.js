"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const depth=166;
  const hazards=[[-3.67,15],[2.571,31],[.187,48],[-3.31,64],[3.061,79],[-2.88,95],[1.911,109],[3.716,124],[-3.581,139],[.133,156]]
    .map(([x,d],j)=>({x,d,width:2.61-.063*j}));
  const next=s=>hazards[s.index];
  function init(){
    return {x:0,y:0,z:0,aim:0,vx:0,speed:5.8,cover:0,index:0,roll:0,
      shields:0,darts:0,rain:-1,wave:2.716,lock:0,kind:""};
  }
  function event(s,i,type){
    if(!i.key&&(type==="down"||type==="move"))s.aim=clamp((i.x-.5)*14.03,-5.693,5.693);
  }
  function hit(s,name){
    if(s.cooldown>0)return;
    s.miss++;s.cooldown=1.123;s.kind="hurt";
    if(s.miss>=3)fail(s,"세 번째 바늘에 찔렸어요");
    else tell(s,name+"  ·  "+s.miss+" / 3","hit",1.054);
  }
  function step(s,i,dt){
    if(i.ax)s.aim=clamp(s.aim+i.ax*dt*8.338,-5.714,5.714);
    s.cover=approach(s.cover,i.held&&i.hold>.134?1:.038,13.603);
    s.speed=approach(s.speed,5.951-3.379*s.cover,6.843);
    s.vx=approach(s.vx,clamp((s.aim-s.x)*4.293,-7.61,7.61),6.714);
    s.roll=approach(s.roll,-s.vx*.067,4.177);
    s.x+=s.vx*dt;s.y-=s.speed*dt;
    const p=next(s);
    if(p&&-s.y>=p.d){
      if(Math.abs(s.x-p.x)+.423+s.cover*.883>p.width)hit(s,"옆면 충돌");
      else{s.score+=346;s.done++;}
      s.index++;
    }
    if(s.mode!=="running")return;
    s.wave-=dt;
    if(s.wave<0&&-s.y<depth-5.12&&s.rain<0){
      s.rain=1.481;s.lock=s.x;
      s.wave=4.331-.627*(-s.y/depth)+.498*Math.sin(s.darts*2.64);
      s.darts++;
    }
    if(s.rain>0){
      s.rain-=dt;
      if(s.rain<=0){
        s.rain=-1;
        if(s.cover>.693){
          s.shields++;s.score+=213;s.kind="block";tell(s,"우산 방어  +213","ok",.628);
        }else if(Math.abs(s.x-s.lock)<3.41)hit(s,"바늘비");
        else{s.score+=133;s.kind="dodge";tell(s,"회피  +133","slide",.521);}
      }
    }
    if(s.mode==="running"&&-s.y>=depth){
      s.y=-depth;s.score+=Math.round(45*(52-s.elapsed)+360*(3-s.miss));win(s);
    }
  }
  function hud(s){
    const p=next(s),gap=p?p.d+s.y:88;
    const raining=s.rain>0;
    const tight=p&&Math.abs(p.x-s.x)>p.width-1.463;
    const cue=raining?s.cover>.693?"우산 유지":"바늘비  ·  길게 누르세요":
      gap<12&&tight?p.x>s.x?"오른쪽 틈으로 →":"← 왼쪽 틈으로":s.cover>.42?"손을 떼고 빠르게":"수정 사이로 하강";
    return {label:"남은 깊이",count:Math.max(0,Math.ceil(depth+s.y))+" m",metric:"피격 "+s.miss+" / 3",reading:"방어 "+s.shields+"회",
      gauge:[-s.y/depth],cue,hot:raining&&s.cover<.74||gap<5&&tight};
  }
  function jumper(k){
    const {T,main,m,mat,group,rod,cylinder,oval,ring,box,mesh}=k;
    const actor=group(main),coat=mat(0xf49418,.041,.493),boot=mat(0x442b38),teal=mat(0x157785,.052,.458);
    const legs=[];
    cylinder(actor,coat,0,0,0,.271,.664,.457);
    oval(actor,teal,0,-.016,.286,.337,.396,.211);
    box(actor,m.brass,0,.062,.491,.273,.083,.059);
    for(const d of [-1,1]){
      const leg=group(actor,d*.178,-.232);
      rod(leg,m.coal,[0,0,0],[0,-.411,-.13],.132);
      rod(leg,m.coal,[0,-.411,-.13],[0,-.734,.14],.115);
      oval(leg,boot,0,-.715,.094,.134,.167,.236);legs.push(leg);
      const hand=d>0?[.52,.731,.031]:[-.845,.084,-.18];
      rod(actor,coat,[d*.193,.214,0],hand,.114);
      oval(actor,boot,...hand,.13);
      rod(actor,m.leather,[d*.223,.309,.194],[d*.196,-.245,.31],.042);
    }
    oval(actor,coat,0,.653,0,.423,.449,.41);
    oval(actor,m.coal,0,.613,-.18,.367,.367,.346);
    for(const d of [-1,1])oval(actor,m.cream,d*.142,.656,-.481,.046,.082,.048);
    ring(actor,teal,0,.321,0,.331,.097);
    const umbrella=group(actor,.531,1.269,.023);
    rod(actor,m.steel,[.532,.294,.02],[.531,2.028,.02],.038);
    const crimson=mat(0xf72748,.16,.377,{side:T.DoubleSide}),orange=mat(0xff8d14,.093,.453,{side:T.DoubleSide});
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      const geo=new T.SphereGeometry(1.784,9,12,a,Math.PI/6,0,Math.PI*.478);
      const pos=geo.attributes.position;
      for(let n=0;n<pos.count;n++){
        const d=Math.sin(n%10/9*Math.PI);
        pos.setY(n,pos.getY(n)*.372+d*.111);
      }
      geo.computeVertexNormals();
      mesh(umbrella,j%3?crimson:j===6?k.m.cream:orange,geo);
      const spoke=[];
      for(let n=0;n<=8;n++){
        const theta=n/8*Math.PI*.477;
        spoke.push([-1.784*Math.sin(theta)*Math.cos(a),.677*Math.cos(theta),1.784*Math.sin(theta)*Math.sin(a)]);
      }
      k.path(umbrella,m.brass,spoke,.024);
    }
    oval(umbrella,m.brass,0,.739,0,.094,.169,.094);
    return {actor,umbrella,legs};
  }
  function build(k){
    const {T,m,group,point,main,instances,mat,rod,mesh,range,cylinder,ring}=k;
    const rider=jumper(k);
    const walls=[],ore=[],shards=[],trails=[];
    for(const d of [-1,1])for(let j=0;j<507;j++){
      const x=d*range(10,16),y=range(-185,26),z=range(-3.14,15);
      const w=range(1.334,3.622);
      walls.push([x,y,z,w,w*range(1.034,2.61),w*1.056,j%2?0x44698e:0x445078,range(-1.68,1.68),range(-.18,.18)]);
      if(j%5===1){
        for(let n=0;n<3;n++){
          const a=range(.194,.729);
          ore.push([x-d*2.082,y+n*.263,z+n*.391,a,a*5.713,a,n%2?0x9743ec:0x36aabd,n,d*range(.812,1.581)]);
        }
      }
    }
    const rock=mat(0x8c9ac4,.041,.727,{map:k.texture(graniteMap)});
    const ice=mat(0x9bf6ff,.323,.243,{emissive:0x193265,flatShading:true});
    instances(new T.DodecahedronGeometry(1,0),rock,walls,true);
    instances(new T.OctahedronGeometry(),ice,ore);
    for(const p of hazards){
      for(const d of [-1,1]){
        const tip=p.x+d*p.width;
        const width=Math.abs(tip-d*10.145);
        for(let n=-2;n<=2;n++){
          const w=width-Math.abs(n)*.646;
          shards.push([(10.145-w*.5)*d,-p.d,n*.541,.481,w,.445,n===0?0xffcace:0xd5569d,0,d*Math.PI/2]);
        }
      }
      for(let j=-1;j<=1;j++)trails.push([p.x+j*.451,-p.d+Math.abs(j)*.496,0,.137,.274,.144]);
    }
    const danger=mat(0xffffff,.191,.274,{emissive:0x771235,flatShading:true});
    instances(new T.ConeGeometry(1,1,6),danger,shards);
    const arrows=instances(new T.OctahedronGeometry(),new T.MeshBasicMaterial({color:0x74ffdd}),trails);
    const bright=mat(0x72e9fe,.342,.211,{emissive:0x238bd7});
    const rain=group(main);
    for(let n=-4;n<=4;n++){
      const needle=group(rain,n*.816,Math.abs(n)*.131,-.031*(n%3));
      cylinder(needle,bright,0,0,0,.16,1.694,.004,5);
      cylinder(needle,ice,0,.971,0,.036,.287,.16,5);
    }
    const beam=new T.PointLight(0xffae43,1.98,8);
    main.add(beam);
    const pool=mat(0x176683,.522,.174,{envMapIntensity:2.718});
    k.box(main,pool,0,-depth-1.86,0,77,1,131);
    cylinder(main,rock,0,-depth-1.51,0,7.37,1.17,7.58,22);
    const ripples=Array.from({length:10},(_,j)=>ring(main,ice,0,-depth-1.326,0,8+j*1.135,.026));
    for(let j=0;j<24;j++){
      const a=j*Math.PI/12;
      cylinder(main,m.brass,7*Math.sin(a),-depth-1.104,7*Math.cos(a),.143,.571,.141,6);
    }
    for(let j=0;j<3;j++)ring(main,bright,0,-depth-.896,0,1.76+j*2.215,.067);
    return (s,time)=>{
      const t=k.reduced?0:time,menu=s.mode==="menu",p=menu?{...s,y:Math.sin(t)*.143,cover:1,roll:.178}:s;
      const {actor,umbrella,legs}=rider;
      actor.position.copy(point(p.x,p.y,0));
      actor.rotation.set(-.044,menu?2.584:.639-.048*s.vx,p.roll*.692);
      umbrella.scale.set(.073+.927*p.cover,1,.073+.927*p.cover);
      legs.forEach((o,j)=>o.rotation.x=.29*Math.sin(t*5.61+j*Math.PI));
      beam.position.set(p.x,p.y+.283,2.767);
      rain.visible=s.rain>0;
      rain.position.set(s.lock,p.y+2.039+9.41*Math.max(0,s.rain)**1.636,0);
      arrows.position.y=.124*Math.cos(t*5.411);
      ripples.forEach((o,j)=>o.scale.setScalar(1+.057*Math.sin(t*2.173+j)));
      if(menu)k.look(point(0,1.024,-(k.portrait?12.571:5.374)),point(-.397,.613,0),0,51);
      else {
        const back=k.portrait?28.436:14.234;
        const end=clamp(1-(p.y+depth)/13.11);
        k.look(point(p.x*.338,p.y+back*(.409-.279*end),-back*(1-end*.36)),
          point(p.x*.419,p.y-(k.portrait?4.712:3.431)*(1-end),0),p.roll*.047);
      }
      if(s.impact)k.burst(s,actor.position,s.kind==="block"?1.093:.657);
    };
  }
  function flat(ctx,s){
    ctx.translate(s.x,-2.7);ctx.fillStyle="#ffb91f";ctx.beginPath();ctx.arc(0,0,.5,0,Math.PI*2);ctx.fill();
    if(s.cover>.57){ctx.fillStyle="#ff3458";ctx.beginPath();ctx.arc(0,-.79,1.472,Math.PI,0);ctx.fill();}
    if(s.rain>0){ctx.fillStyle="#23dfff";ctx.fillRect(s.lock-s.x-3,-1-s.rain*3,6,.37);}
    const p=next(s);if(!p)return;
    ctx.translate(-s.x,(p.d+s.y)*.417);
    ctx.fillStyle="#ff6893";ctx.fillRect(-8,0,8+p.x-p.width,.4);ctx.fillRect(p.x+p.width,0,8-p.x-p.width,.4);
  }
  return {init,prepare:"왼쪽으로 끌어 바늘 사이로 가세요",step,event,hud,build,flat,next,limit:52,night:true,sun:0xd6e7ff,sparks:0x83f6ff,mist:[0x20335a,31,64],
    summary:s=>"수정 틈 "+s.done+"개 통과 · 우산 방어 "+s.shields+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
