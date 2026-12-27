"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const brews=["물안개","산딸기","햇살"];
  const colors=[0x24f9df,0xff427c,0xffab16];
  const formulas=[[[0,54]],[[1,76]],[[2,33],[0,74]],[[0,42],[1,83]],[[1,27],[0,53],[2,79]]];
  function init(seed=Math.floor(Math.random()*41)){
    const orders=formulas.map((order,n)=>order.map(([base,amount],j)=>({
      base:(base+seed)%3,goal:amount+((seed*7+n*17+j*11)%9)-4
    })));
    return {volume:0,held:0,flow:0,rest:0,level:0,layers:[],orders,perfect:0,ready:false};
  }
  const recipe=s=>s.orders[Math.min(4,s.done)];
  const layer=s=>recipe(s)[s.layers.length]||recipe(s).at(-1);
  const tolerance=s=>5.755-.461*s.done;
  function event(s,i,type){
    if(s.cooldown||s.rest||s.ready)return;
    if(type==="down"){s.ready=true;s.feedback="switch";}
  }
  function step(s,i,dt){
    if(s.cooldown)return;
    const {base,goal}=layer(s);
    if(s.ready&&i.held){
      s.held+=dt;
      const max=[26.7,21.02,17.3][base]*(1+.049*s.done);
      s.flow=approach(s.flow,max*(.477+.513*clamp(s.held/2.24)),5.761);
      s.volume=clamp(s.volume+s.flow*dt,0,100);
      s.level=approach(s.level,s.volume,4.437);
      if(s.volume<100)return;
    }
    if(s.ready){s.ready=false;s.rest=.536;s.flow=0;}
    if(!s.rest)return;
    s.rest=Math.max(0,s.rest-dt);
    s.level=approach(s.level,s.volume,6.117);
    if(s.rest)return;
    const error=Math.abs(s.volume-goal);
    if(error<=tolerance(s)){
      const perfect=error<1.792;
      s.layers.push({base,top:s.volume});
      if(perfect)s.perfect++;
      s.score+=perfect?641:346;
      if(s.layers.length<recipe(s).length){
        s.level=s.volume;s.held=0;s.cooldown=.497;
        tell(s,perfect?"정밀 배합 · 다음 층":"다음 층","ok",.65);
        return;
      }
      s.done++;s.score+=251;
      tell(s,"주문 완성 "+s.done+"/5","hit",.813);
      if(s.done===5){s.score+=Math.round((48-s.elapsed)*31);return win(s);}
    }else{
      s.miss++;
      tell(s,(s.volume>goal?"너무 많아요":"양이 부족해요")+" "+s.miss+"/3","miss",.811);
      if(s.miss===3)return fail(s,"세 병의 배합이 틀렸어요");
    }
    s.cooldown=.883;s.layers=[];s.level=s.volume=s.held=0;
  }
  function hud(s){
    const {base,goal}=layer(s),range=tolerance(s);
    return {label:"주문",count:s.done+" / 5",metric:brews[base]+"　실패 "+s.miss+"/3",
      reading:Math.round(s.volume)+" / "+goal+" mL",
      gauge:[s.volume*.01,(goal-range)*.01,(goal+range)*.01],hot:s.volume>goal+range,
      cue:s.rest?"가라앉는 중":!s.ready?brews[base]+" · 꾹 눌러 붓기":s.volume<goal-range?"초록 띠까지 유지":"지금 떼세요"};
  }
  function build(k){
    const {T,v,main,group,m,mat,metal,cylinder,lathe,ring,path,oval,box,mesh}=k;
    const gold=metal(0xf8b44a,.245),velvet=mat(0x351836,.175,.476);
    const glass=mat(0xc6edff,.47,.045,{transparent:true,opacity:.231,side:T.DoubleSide,depthWrite:false});
    const gleam=new T.MeshBasicMaterial({color:0xfff3ce});
    const bright=new T.MeshBasicMaterial({color:0x6eff89});
    const brews3d=colors.map(tint=>mat(tint,.257,.093,{emissive:k.color(tint),emissiveIntensity:.972}));
    const table=group(main,0,-.67,0);
    cylinder(table,m.walnut,0,.247,0,2.452,.434,2.572,72);
    ring(table,gold,0,.353,0,2.506,.045);
    cylinder(table,velvet,0,.499,0,2.452,.165);
    ring(table,gold,0,.558,0,2.386,.054);
    k.contact(main,0,-.644,0,8.752,6.875,.728);
    cylinder(main,m.bronze,0,2.624,-1.713,.119,5.682);
    cylinder(main,gold,0,.184,-1.712,.264,.65,.473);
    const still=group(main,0,4.276,0);
    cylinder(still,gold,0,.175,0,.174,.344,.069);
    cylinder(still,velvet,0,.442,0,.351,.302,.298);
    ring(still,gold,0,.559,0,.354,.042);
    const orb=brews3d.map((liquid,j)=>{
      const x=(j-1)*2.162,y=j===1?1.962:1.462;
      const support=group(still,x,y,-.454);
      path(still,gold,[[0,.481,0],[x*.851,.448,-.321],[x,.643,-.449],[x,y-.48,-.454]],.077);
      path(still,m.bronze,[[0,1.18,-1.711],[x*.66,.957,-1.096],[x,y,-.809]],.06);
      oval(support,glass,0,0,0,.894,.924,.894);
      const fluid=oval(support,liquid,0,-.053,0,.802,.813,.802);
      const band=ring(support,gold,0,0,0,.931,.044);
      band.rotation.set(1.571,.107,0);
      ring(support,gold,0,-.617,0,.642,.083);
      cylinder(support,gold,0,.851,0,.197,.194,.261);
      mesh(support,liquid,new T.OctahedronGeometry(.196),0,1.093,0);
      oval(support,gleam,-.471,.389,.608,.086,.135,.071);
      return {band,fluid};
    });
    const flask=group(main,0,-.071,0);
    lathe(flask,glass,0,0,0,[[0,.004],[.947,.006],[1.062,.129],[1.075,2.738],[1.047,2.857],
      [.424,3.349],[.42,3.67],[.494,3.761],[.513,3.829]],72);
    for(let d of [-1,1]){
      path(flask,gleam,[[d*.887,.212,.598],[d*.878,2.584,.608],[d*.729,2.921,.679]],d>0?.014:.027);
      ring(flask,gold,0,d<0?.139:3.709,0,d<0?1.063:.475,.062);
    }
    const contents=brews3d.map(liquid=>cylinder(flask,liquid,0,0,0,1.026,1,1.026,64));
    const target=ring(flask,bright,0,0,0,1.106,.046);
    const height=u=>.172+u*.02588;
    for(let j=0;j<=20;j++)box(flask,gleam,-.357,height(j*5),1.024,j%2?.117:.251,.024,.031);
    const plaque=group(main);
    const counter=meter(k,plaque,0,-.194,2.496,2.341,.531,"#ffe0a7","#39132d");
    const stream=cylinder(main,brews3d[0],0,0,0,.081,1);
    const froth=Array.from({length:27},()=>oval(main,gleam,0,0,0,k.range(.016,.051)));
    const flight=group(main,0,0,0);
    for(let j=0;j<5;j++){
      const a=j*Math.PI/2.5;
      mesh(flight,gold,new T.OctahedronGeometry(.151),Math.cos(a)*1.423,0,Math.sin(a)*1.423);
    }
    const glow=new T.PointLight(0xffbe66,.627,7.31);
    glow.position.set(-.243,3.749,1.762);main.add(glow);
    const sample=[{base:1,top:32},{base:2,top:54}];
    return (s,t)=>{
      const idle=s.mode==="menu",layers=idle?sample:s.layers;
      k.look(v(idle?-2.672:.981,4.813,Math.max(11.986,7.389/k.camera.aspect)),v(0,3.278,0),0,51);
      const {base,goal}=idle?{base:0,goal:84}:layer(s);
      const level=idle?78:s.level,active=idle||s.flow>.021||s.rest>.283;
      const top=height(level);
      let lo=0;
      contents.forEach((fluid,j)=>{
        const layer=layers[j],hi=layer?layer.top:level;
        fluid.visible=hi>lo;
        fluid.material=brews3d[layer?layer.base:base];
        fluid.position.y=height((lo+hi)*.5);
        fluid.scale.y=Math.max(.001,height(hi)-height(lo));
        lo=hi;
      });
      const now=k.reduced?0:t;
      stream.material=brews3d[base];stream.visible=active;
      const end=s.rest?3.972*(s.rest-.283)/.253:4.298;
      const length=Math.max(0,Math.min(end-top+.124,s.held**2*53.91));
      stream.position.y=end-length*.5;
      stream.scale.set(.91+.092*Math.sin(now*28),length,.94);
      flight.position.y=target.position.y=height(goal);
      flight.rotation.y=now*.784;
      plaque.visible=idle||k.portrait;
      counter(goal+" mL");
      orb.forEach(({band,fluid},j)=>{
        band.material=j===base?gleam:gold;
        fluid.material.emissiveIntensity=j===base?1.328:.491;
        fluid.scale.y=.744+.027*Math.sin(2.747*now+j);
      });
      froth.forEach((bead,j)=>{
        const a=j*2.391,q=(now*1.972+j*.43)%1;
        bead.visible=active&&s.held>.244;
        bead.position.set(.624*q*Math.sin(a),top+1.681*q*(1-q),.624*q*Math.cos(a));
      });
      glow.color.copy(stream.material.emissive);
      k.burst(s,v(0,top,0),.493);
    };
  }
  function flat(c,s){
    c.fillStyle="#160c25";c.fillRect(-1.875,-3.45,3.75,6.9);
    let lo=0;
    for(const {base,top} of [...s.layers,{...layer(s),top:s.level}]){
      c.fillStyle="#"+colors[base].toString(16);c.fillRect(-1.687,3.4-.068*lo,3.374,.068*(lo-top));lo=top;
    }
    c.fillStyle="#baff91";c.fillRect(-2.079,3.4-.068*layer(s).goal,4.158,.157);
  }
  return {init,event,step,hud,build,flat,layer,limit:48,night:true,shadows:9,
    summary:s=>"정밀 배합 "+s.perfect+"회 · 실패 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
