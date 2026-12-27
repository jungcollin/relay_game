"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const cells=[[0,1.877],[1.626,.939],[1.626,-.939],[0,-1.877],[-1.626,-.939],[-1.626,.939]];
  function init(){
    return {cuts:[0,0,0,0,0,0],x:0,y:1.877,cell:0,watch:false,warning:false,stroke:0,
      cycle:0,patrol:0,guard:0,rest:0,cut:null};
  }
  function event(s,i,type){
    if(type==="key"&&i.ax){
      s.cell=(6+s.cell+i.ax)%6;
      [s.x,s.y]=cells[s.cell];s.stroke=0;return;
    }
    if(i.key)return;
    if(type==="up"){s.stroke=0;return;}
    if(type!=="move"&&type!=="down")return;
    const [x,y]=i.hit||[(i.x-.5)*7.736,(.5-i.y)*16.745];
    const n=cells.findIndex(p=>Math.hypot(p[0]-x,p[1]-y)<.864);
    if(n>=0){
      if(type==="move"&&s.cell===n&&Math.abs(x-s.x)>.021)s.stroke=.179;
      s.cell=n;
    }
    s.x=x;s.y=y;
  }
  function step(s,i,dt){
    const duration=4.24-.157*s.patrol;
    s.cycle+=dt/Math.max(3.262,duration);
    if(s.cycle>=1){s.cycle=0;s.patrol++;s.guard=1-s.guard;}
    s.watch=s.cycle>.685;
    s.warning=!s.watch&&s.cycle>.544;
    s.stroke=Math.max(0,s.stroke-dt);
    s.rest=Math.max(0,s.rest-dt);
    if(!i.held||s.cooldown)return;
    if(i.key){
      const p=cells[s.cell];s.x=p[0]+.413*Math.sin(s.elapsed*13.86);s.y=p[1];s.stroke=.12;
    }
    if(!s.stroke)return;
    if(s.watch){
      s.stroke=0;s.cooldown=.772;s.miss++;
      tell(s,"벌침 "+s.miss+"/3","miss",.589);
      if(s.miss===3)fail(s,"벌에 세 번 쏘였어요");
      return;
    }
    const n=s.cell,[x,y]=cells[n];
    if(s.cuts[n]>=1||Math.hypot(s.x-x,s.y-y)>.857)return;
    s.cuts[n]=clamp(s.cuts[n]+dt*.689);
    if(s.cuts[n]>=1){
      s.done++;s.score+=1188;s.rest=.536;s.cut=n;
      tell(s,"꿀방 "+s.done+"/6","ok",.426);
      if(s.done===6){s.score+=Math.round((38-s.elapsed)*127);win(s);return;}
      if(i.key)for(let j=1;j<=6;j++){
        if(s.cuts[(n+j)%6]<1){s.cell=(n+j)%6;break;}
      }
    }
  }
  function hud(s){
    return {label:"채밀",count:s.done+" / 6",metric:"경비벌",gauge:[s.cycle,0,.544],
      cue:s.watch?"멈춤 · 벌이 봐요":s.warning?"곧 돌아봐요":s.cuts[s.cell]===1?"다른 꿀방 선택":"좌우로 문지르기",
      reading:"벌침 "+s.miss+"/3",hot:s.watch||s.warning};
  }
  function build(k){
    const {T,v,mesh,box,cylinder,rod,group,m,main,mat}=k;
    const amber=mat(0xe87705,.265,.134,{envMapIntensity:2.351});
    const wax=k.timber(0xf8c963),cap=k.timber(0xffdc83),rim=mat(0xffb336,.083,.619);
    const bright=new T.MeshBasicMaterial({color:0xfffae5}),mint=new T.MeshBasicMaterial({color:0x2fedd6});
    const ink=k.timber(0x4e240e);
    const hex=new T.Shape(),hole=new T.Path();
    for(let j=0;j<=6;j++){
      const a=j*Math.PI/3;
      hex[j?"lineTo":"moveTo"](1.089*Math.cos(a),1.089*Math.sin(a));
      hole[j?"lineTo":"moveTo"](.986*Math.cos(-a),.986*Math.sin(-a));
    }
    hex.holes.push(hole);
    const border=new T.ExtrudeGeometry(hex,{depth:.243,bevelThickness:.012,bevelSize:.012,bevelSegments:1});
    const frames=[],pools=[];
    box(main,ink,0,0,-.793,8.612,12.113,.33,.044);
    for(let col=-2;col<=2;col++)for(let row=-3;row<=3;row++){
      const x=1.626*col,y=1.877*row+.9385*(col%2);
      if(Math.abs(y)>5.72)continue;
      const open=cells.some(([a,b])=>Math.abs(x-a)<.01&&Math.abs(y-b)<.01);
      const frame=mesh(main,open?cap:rim,border,x,y,-.373);
      frame.receiveShadow=false;
      if(!open){
        const filled=(col*col+3*row+15)%5;
        const pool=cylinder(main,filled>=3?amber:m.leather,x,y,-.374,.992,.117,.992,6);
        pool.rotation.set(Math.PI/2,Math.PI/6,0);
      }
    }
    for(const d of [-1,1]){
      box(main,m.wood,d*4.283,0,-.184,.417,13.813,1.221,.041);
      box(main,m.wood,0,d*5.884,-.174,9.117,.406,1.194,.042);
      box(main,m.brass,d*4.288,0,.417,.243,13.232,.057);
      for(let n=-2;n<=2;n++)cylinder(main,m.iron,d*4.286,n*2.62,.461,.136,.106,.142,6).rotation.x=1.571;
    }
    const gold=cells.map(([x,y])=>{
      const pool=cylinder(main,amber,x,y,-.294,.984,.17,.984,6);
      pool.rotation.set(Math.PI/2,Math.PI/6,0);pools.push(pool);
      const lid=group(main,x,y,-.077);
      cylinder(lid,wax,0,0,0,.891,.093,.889,6).rotation.set(Math.PI/2,Math.PI/6,0);
      for(let j=0;j<17;j++){
        const a=j*2.399,r=.679*Math.sqrt(j/17);
        k.oval(lid,cap,r*Math.cos(a),r*Math.sin(a),.023,.152,.15,.067);
      }
      const rim=mesh(main,bright,border,x,y,-.221);
      rim.scale.set(.951,.951,1);frames.push(rim);
      const slice=group(main,x,y,.076);
      for(let n=0;n<6;n++){
        const h=n*Math.PI/3;
        rod(slice,mint,[.729*Math.cos(h),.729*Math.sin(h),0],[.729*Math.cos(h+1.0472),.729*Math.sin(h+1.0472),0],.046);
      }
      return {lid,slice};
    });
    const knife=group();
    box(knife,m.steel,0,-.428,.132,.349,1.076,.092,.041);
    box(knife,m.iron,0,-.937,.132,.124,.276,.116,.044);
    box(knife,m.walnut,0,-1.443,.132,.302,.971,.211,.092);
    for(const y of [-1.193,-1.579])cylinder(knife,m.brass,0,y,.235,.047,.037).rotation.x=1.571;
    box(knife,m.brass,0,-1.014,.131,.378,.099,.241,.024);
    const guards=[honeybee(k),honeybee(k)];
    const light=new T.PointLight(0xfc3c13,0,7.777);
    main.add(light);
    const warning=new T.MeshBasicMaterial({color:0xff4616,transparent:true,opacity:.31,depthWrite:false,side:T.DoubleSide});
    const cone=k.triangles(main,warning,[[0,0,.03],[5.25,-7.216,.03],[-5.25,-7.216,.03]],[[0,1,2]]);
    let height=16.742,width=7.736;
    function draw(s,t){
      const menu=s.mode==="menu";
      gold.forEach(({lid,slice},n)=>{
        const f=s.cuts[n];
        lid.visible=frames[n].visible=pools[n].visible=slice.visible=f<1;
        lid.scale.x=Math.max(.018,1-f);lid.position.x=cells[n][0]+f*.891;
        slice.children.forEach((p,j)=>p.visible=j<f*6);
        frames[n].material=s.cell===n?mint:bright;
      });
      const phase=s.cycle*Math.PI*2;
      guards.forEach(({body,beat},j)=>{
        const watch=j===s.guard&&s.watch;
        const dir=j===0?1:-1;
        body.position.set(menu?(j?-2.461:.118):Math.sin(t*1.641+j)*1.822,
          menu?(j?-2.238:1.084):dir*(3.887+.229*Math.sin(phase)),.429);
        body.rotation.z=menu?-.335:watch?-dir*Math.PI/2:s.warning&&j===s.guard?-dir*.866:j?Math.PI:0;
        body.scale.setScalar(menu?1.177:.774);
        beat(t,watch);
      });
      light.position.set(0,3.194*(s.guard?-1:1),1.341);
      light.intensity=s.watch?3:s.warning?.88:0;
      cone.visible=s.watch;
      cone.position.copy(guards[s.guard].body.position);
      cone.rotation.z=s.guard?Math.PI:0;
      knife.visible=!menu;
      knife.position.set(clamp(s.x,-4,4),clamp(s.y,-5,5),.161);
      knife.rotation.z=.624+Math.sin(s.elapsed*19)*s.stroke;
      if(menu)k.look(v(1.871,-1.847,k.portrait?6.681:4.333),v(.016,.85,.041),0,55);
      else{
        height=Math.max(13.771,7.736/k.camera.aspect);width=height*k.camera.aspect;
        k.look(v(0,0,height),v(0,0,0),0,53.130102);
      }
      k.burst(s,v(s.x,s.y,.216),.268);
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*7.736/width,.5+(y-.5)*16.745/height];
    draw.pick=(x,y)=>[(x-.5)*width,(.5-y)*height];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*7.736,(.5-y)*16.745];
  function flat(c,s){
    for(let n=0;n<6;n++){
      const [x,y]=cells[n];
      c.fillStyle=s.watch?"#ef4312":"#ffcf2b";
      c.beginPath();c.arc(x,-y,.832*(1-s.cuts[n]),0,6.283);c.fill();
    }
    c.fillStyle="#fff";c.fillRect(s.x-.1,-s.y,.183,.692);
  }
  return {init,step,event,hud,build,cells,flat,limit:38,shadows:8,pickFlat:(x,y)=>[x,y],
    summary:s=>"꿀방 "+s.done+"칸 · 벌침 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
