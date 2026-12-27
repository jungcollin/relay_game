"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const stations=[.91,2.496,1.167,3.181];
  function init(){
    return {levels:stations.slice(),gates:[1,0,0,0],back:true,trip:0,pump:0,tow:0,x:0,fill:.91,seep:0};
  }
  function target(s){return s.levels[Math.min(3,s.done+1)];}
  function gap(s){return target(s)-s.levels[s.done];}
  function tolerance(s){return .193-.018*s.done;}
  function event(s,i,type){
    if(type!=="down"||s.trip||s.cooldown)return;
    if(i.choice<2&&i.key!=="Space"&&i.key!=="Enter")return;
    s.feedback="switch";
    if(s.back){
      s.back=false;return;
    }
    if(Math.abs(gap(s))>tolerance(s)){
      s.miss++;s.cooldown=.781;s.seep=1;
      tell(s,"수위 차 · 문 잠김","miss",.692);return;
    }
    s.levels[s.done]=target(s);
    s.score+=Math.round(1259-121*Math.abs(s.pump));
    s.trip=.001;
    tell(s,"앞문 개방","horn",.593);
  }
  function step(s,i,dt){
    const j=s.done;
    const turn=i.held&&i.choice>=0&&i.choice<=1?i.choice*2-1:-i.ay;
    s.gates[j]=clamp(s.gates[j]+(s.back?1:-1)*dt*1.267);
    s.pump=approach(s.pump,s.back||s.trip||s.gates[j]>.327?0:turn,10.239);
    if(s.trip){
      s.tow=approach(s.tow,s.trip>1.1&&i.held&&(i.choice===2||i.key==="Space")?1:0,3.694);
      s.trip+=dt*(1+.764*s.tow);
      s.gates[j+1]=clamp(s.trip*.94);
      const u=clamp((s.trip-1.082)/3.749);
      s.x=8.37*(j+u*u*(3-2*u));
      if(u>=1){
        s.done++;s.tow=0;s.back=true;s.trip=0;
        if(s.done===3){
          s.score+=Math.max(0,Math.round(1934+(42-s.elapsed)*89-197*s.miss));return win(s);
        }
        tell(s,"입항 · 뒷문 닫기","ok",.543);
      }
    }else if(!s.back){
      s.seep=approach(s.seep,0,2.872);
      const speed=.814+j*.191;
      s.levels[j]+=dt*(s.pump*speed+Math.sign(gap(s))*.283*s.seep);
    }
    s.fill=approach(s.fill,s.levels[j],15.22);
    if(s.levels[j]>3.738)return fail(s,"운하에 물이 넘쳤어요");
    if(s.levels[j]<.391)return fail(s,"배가 바닥에 걸렸어요");
  }
  function hud(s){
    const delta=gap(s),u=tolerance(s),hot=Math.abs(delta)<=u;
    return {label:"갑문",count:s.done+" / 3",metric:s.levels[s.done].toFixed(2)+" m",reading:"목표 "+target(s).toFixed(2)+" m",
      cue:s.trip?s.trip<1.08?"문 여는 중":s.tow>.4?"배를 끄는 중":"‘예인’을 꾹 누르세요":s.back?"‘뒷문 닫기’를 누르세요":hot?"‘앞문 열기’를 누르세요":delta>0?"‘올림’을 꾹 누르세요":"‘내림’을 꾹 누르세요",hot:!s.trip&&!s.back&&hot,
      choices:["내림","올림",s.trip?"예인":s.back?"뒷문 닫기":"앞문 열기"],active:[s.pump<-.3,s.pump>.3,s.back||hot],gauge:[s.levels[s.done]/4,(target(s)-u)/4,(target(s)+u)/4]};
  }
  function build(k){
    const {main,v,mat,group,m,box,oval,range,cylinder,ring,T}=k;
    const {concrete,safety,vermilion,enamel,hazard,rail,ladder,go,stop}=waterworks(k);
    const {boat,radar}=packetBoat(k);
    boat.rotation.y=-1.571;
    const surface=mat(0x117888,.262,.133,{bumpMap:m.leather.bumpMap.clone(),bumpScale:.078});
    surface.bumpMap.needsUpdate=true;
    const deep=mat(0x084257,.154,.216,{transparent:true,opacity:.755});
    const cobbles=k.haze(concrete.clone());
    cobbles.map=cobbles.map.clone();
    cobbles.map.repeat.set(13,1);cobbles.map.needsUpdate=true;
    wharfRow(k,3.462,-11.28,12,-12.76);
    box(main,cobbles,12.4,1.478,-6.728,88,4.113,7.525);
    box(main,m.iron,12.4,-5.521,0,88,11.039,6.326);
    rail(main,12.4,3.629,-3.351,56,.762);
    for(let j=-7;j<=26;j++){
      const x=2.231*j;
      box(main,enamel,x,1.987,-2.918,.228,4.274,.236);
      cylinder(main,m.iron,x,3.989,-3.893,.14,.779);
      cylinder(main,m.brass,x,4.337,-3.893,.237,.146);
      if(j%4===0){
        cylinder(main,m.iron,x,5.483,-4.754,.074,3.951);
        oval(main,m.cream,x,7.514,-4.754,.264,.338,.264);
      }
    }
    box(main,cobbles,12.4,-.368,3.227,88,.81,.351);
    const water=[],locks=[];
    for(let j=-1;j<=4;j++){
      const x=8.37*j;
      const block=group(main,x,0,0);
      box(block,deep,0,.514,0,8.386,.968,5.854);
      box(block,surface,0,1,0,8.381,.041,5.904);
      if(j<0||j>3){
        block.scale.y=j<0?.91:3.181;continue;
      }
      water.push(block);
      const edge=x-4.185;
      const gate=group(main,edge,0,0);
      box(gate,vermilion,0,1.928,0,.335,4.183,5.791);
      box(gate,hazard,0,3.972,0,.459,.244,5.78);
      for(let a=0;a<3;a++)box(gate,m.iron,0,.461+1.386*a,0,.48,.117,5.835);
      for(const d of [-1,1]){
        box(main,concrete,edge,1.965,d*3.046,.645,4.913,.57);
        box(main,enamel,edge,4.384,d*3.046,.723,.342,.672);
      }
      const lamp=oval(main,go,edge,4.777,-3.043,.193,.293,.194);
      ladder(main,edge-1.229,.421,-2.716,3.854);
      locks.push({lamp,gate});
    }
    const wake=Array.from({length:41},(_,j)=>[oval(main,m.cream,0,.1,0,range(.067,.246),.026,.053),
      range(0,1),j%2?1:-1]);
    return (s,t)=>{
      const menu=s.mode==="menu",x=menu?7.719:s.x;
      const h=menu?stations[1]:s.fill;
      surface.bumpMap.offset.set(.038*t,.054*t);
      water.forEach((p,j)=>p.scale.y=s.levels[j]);
      locks.forEach(({lamp,gate},j)=>{
        const a=menu?(j===1?1:0):s.gates[j];
        gate.position.y=-a*4.493;
        gate.visible=a<.928;
        lamp.material=a>.934?go:stop;
      });
      boat.position.set(x,h+.034*Math.sin(t*3.543),.142*Math.sin(t*.677));
      boat.rotation.x=.027*Math.sin(t*1.873);
      radar.rotation.y=t*3.481;
      wake.forEach(([p,seed,side])=>{
        const d=(seed+t*.801)%1;
        p.visible=(menu||s.trip>1)&&!k.reduced;
        p.position.set(x+1.881-5.287*d,h+.046,boat.position.z+side*(.751+.392*d));
      });
      const r=Math.max(12.396,12.896/k.camera.aspect);
      if(menu){
        const a=Math.max(8.711,9.663/k.camera.aspect);
        k.look(v(x+.336*a,h+.361*a,.763*a),v(x,h+.866,0),0,44);
      }else k.look(v(x+.584-.132*r,h+1.017+.357*r,.86*r),v(x+.571,h+.324,0),0,51);
    };
  }
  function flat(c,s){
    for(let j=0;j<4;j++){
      c.fillStyle="#1b7f8e";c.fillRect((j-2)*4,4-2*s.levels[j],4,2*s.levels[j]);
      c.fillStyle="#f06a39";c.fillRect((j-2)*4,-3+7*s.gates[j],.21,7*(1-s.gates[j]));
    }
    c.fillStyle="#e0da9d";c.fillRect(-7.45+s.x*4/8.37,3-2*s.fill,2.889,1.168);
  }
  return {init,event,step,hud,build,flat,choices:["내림","올림","뒷문 닫기"],limit:42,shadows:18,
    mist:[0x9dcfe5,23,63],summary:s=>"갑문 "+s.done+"개 · 안전 잠금 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
