"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const sealAt=[.438,.313,.181];
  function init(){
    return {leaks:[0,0,0],seals:[false,false,false],water:.692,next:1.351,spin:0,heat:0,lock:0,
      pumping:false,patch:0,events:0,boil:0};
  }
  function event(s,i,type){
    if(type!=="up"||i.hold>.28||i.drag||i.key==="Space")return;
    const hit=i.choice>=0?i.choice:i.hit??clamp(Math.floor(i.x*3),0,2)+(i.y>.527?3:0);
    if(hit<0||hit>5)return;
    if(hit<3){
      if(!s.leaks[hit])return;
      s.score+=s.leaks[hit]<1?681:422;s.leaks[hit]=0;s.patch++;
      tell(s,"벽 수리","ok",.42);
      return;
    }
    const j=hit-3;
    if(s.seals[j])return;
    if(s.water>sealAt[j])return tell(s,"수위를 더 낮추세요","slide",.581);
    s.seals[j]=true;s.score+=1516;s.done++;
    tell(s,"배수구 봉인","hit",.527);
  }
  function step(s,i,dt){
    s.next-=dt;
    if(s.next<=0){
      const j=[0,2,1,0,1,2,1,0,2][s.events%9];
      if(!s.leaks[j]){
        s.leaks[j]=dt;s.feedback="switch";
      }
      s.events++;s.next=Math.max(1.896,3.474-s.elapsed*.052);
    }
    let rate=.012-.003*s.done;
    for(let j=0;j<3;j++)if(s.leaks[j]){
      s.leaks[j]+=dt;
      if(s.leaks[j]>=1.113)rate+=.056;
    }
    s.lock=Math.max(0,s.lock-dt);
    s.pumping=i.held&&i.hold>.179&&i.choice<0&&!s.lock;
    s.heat=clamp(s.heat+dt*(s.pumping?.203:-.296));
    if(s.heat>=1){
      s.lock=2.638;s.pumping=false;s.boil++;
      tell(s,"과열 · 자동 정지","miss",.639);
    }
    if(s.pumping){rate-=.073;s.spin+=dt*8.362;}
    s.water=clamp(s.water+rate*dt,.051,.941);
    if(s.water>=.94)return fail(s,"공사장이 물에 잠겼어요");
    if(s.done>=3&&s.water<=.1){
      s.score+=Math.round(41*(48-s.elapsed));win(s);
    }
  }
  function hud(s){
    const j=s.leaks.findIndex(a=>a>0),open=s.seals.findIndex((ok,n)=>!ok&&s.water<=sealAt[n]);
    const cue=j>=0?["왼쪽","가운데","오른쪽"][j]+" 벽 탭":open>=0?"바닥 "+(open+1)+"번 탭":s.lock?"펌프 냉각 중":
      s.heat>.813?"과열 전 손 떼기":s.pumping?"배수 중":"꾹 눌러 배수";
    return {label:"배수구",count:s.done+" / 3",metric:"수위 "+Math.round(s.water*100)+"%",
      reading:"열 "+Math.round(100*s.heat)+"%",hot:open>=0||j>=0,gauge:[s.heat,0,.817],cue};
  }
  function build(k){
    const {main,v,box,cylinder,ring,mat,m,oval,group,rod,path,T,range}=k;
    const {concrete,safety,vermilion,enamel,stop,go,hazard,rail,ladder}=waterworks(k);
    const scum=mat(0x186a74,.177,.175,{opacity:.581,transparent:true,depthWrite:false,bumpMap:m.iron.bumpMap.clone(),bumpScale:.043});
    scum.bumpMap.needsUpdate=true;
    const pit=box(main,scum,0,3,-.073,9.991,.1,8.461);
    box(main,concrete,0,-.285,0,11.071,.571,8.946);
    for(let j=0;j<16;j++)box(main,j%3?enamel:m.iron,(j-7.5)*.655,3.372,-4.342,.686,6.87,.267+j%2*.34);
    for(const d of [-1,1]){
      box(main,concrete,d*5.592,3.156,0,1.272,7.131,9.525);
      box(main,hazard,d*5.581,6.761,0,9.491,.102,1.183).rotation.y=1.571;
      rail(main,d*5.681,6.812,0,9.452).rotation.y=1.571;
      for(const y of [1.175,5.923]){
        box(main,m.bronze,d*4.918,y,.089,.271,.369,8.457);
        rod(main,m.iron,[d*4.776,y,-1.775],[d*2.422,y,-3.868],.151);
      }
      for(let j=0;j<4;j++)box(main,m.iron,d*4.982,2.919,-3.525+j*2.331,.236,6.327,.264);
      ladder(main,d*4.591,.983,2.657,5.982).rotation.y=1.571;
    }
    for(const y of [1.175,5.923])box(main,m.bronze,0,y,-3.953,10.469,.313,.263);
    box(main,hazard,0,6.626,-4.036,10.277,.266,.438);
    rail(main,0,6.753,-4.078,10.658);
    const ports=[-1,0,1].map(d=>{
      const wall=group(main,3.297*d,4.631,-3.657+.104*d*d);
      const damp=oval(wall,m.coal,0,0,-.197,1.08,.961,.395);
      const alert=ring(wall,safety,0,0,.215,.765,.109);alert.rotation.x=0;
      const jet=Array.from({length:19},()=>oval(wall,m.cream,0,0,0,.067,.083,.159));
      const pipe=group(main,d*2.739,0,d?.328:1.162);
      cylinder(pipe,m.iron,0,.105,0,.918,.266);
      cylinder(pipe,vermilion,0,.261,0,.719,.151);
      k.bolts(pipe,.804,.246,9,m.steel);
      const lamp=ring(pipe,go,0,.349,0,.547,.088);
      const cap=group(pipe,0,.327,0);
      box(cap,m.brass,0,.04,0,.693,.153,.112);
      cylinder(cap,m.brass,0,.043,0,.136,.18,.136,6);
      return {wall,damp,alert,jet,pipe,lamp,cap};
    });
    const glass=mat(0x2a6e83,.14,.285,{transparent:true,opacity:.137,depthWrite:false});
    box(main,glass,0,3.191,4.228,9.893,6.33,.137);
    box(main,hazard,0,.178,4.385,10.312,.297,.221);
    for(const x of [-4.62,4.62])box(main,m.iron,x,3.118,4.282,.174,6.396,.198);
    const pump=group(main,0,.1,3.576);
    const motor=cylinder(pump,vermilion,0,.536,0,.734,1.716);
    motor.rotation.z=Math.PI*.5;
    for(let j=0;j<6;j++)ring(pump,m.iron,-.725+.295*j,.536,0,.72,.068).rotation.set(0,Math.PI/2,0);
    const dial=group(pump,-1.032,.52,0);
    ring(dial,safety,0,0,0,.622,.071).rotation.set(0,Math.PI/2,0);
    for(let a=0;a<4;a++)box(dial,safety,0,0,0,.091,1.17,.105).rotation.x=a*.785;
    box(pump,m.iron,0,-.09,0,2.808,.232,1.366,.067);
    for(const d of [-1,1])cylinder(pump,safety,d*1.383,-.109,0,.213,1.451).rotation.x=1.571;
    path(pump,enamel,[[.7,.531,0],[2.809,.619,0],[3.897,.635,0],[4.109,.863,0],[4.109,2.66,0]],.211);
    path(main,enamel,[[4.109,2.419,3.576],[4.109,6.876,3.576],[4.297,7.912,3.576],[5.123,8.345,3.576],[6.731,8.251,3.576]],.258);
    cylinder(main,m.brass,4.109,2.447,3.576,.332,.196);
    cylinder(main,m.brass,4.109,6.647,3.576,.332,.231);
    path(pump,m.coal,[[-.214,.327,-.319],[-1.759,.151,-1.582],[-2.01,.151,-3.483],[-1.153,.128,-5.436]],.167);
    const beads=Array.from({length:42},()=>ring(main,m.cream,range(-1.756,-.563),0,range(-2.911,-1.188),range(.044,.189),.012));
    let state;
    function draw(s,t){
      state=s;
      const menu=s.mode==="menu",water=menu?2.481:5.972*s.water;
      pit.position.y=water;
      scum.bumpMap.offset.set(t*.044,t*.127);
      scum.opacity=menu?.525:.132+s.water*.777;
      pump.position.y=Math.max(.244,water-.315);
      dial.rotation.x=s.spin;
      motor.material=s.lock?m.coal:s.pumping?safety:vermilion;
      beads.forEach((p,j)=>{
        p.position.y=water+.072;p.visible=menu||s.pumping;
        p.scale.setScalar(.759+.521*Math.cos(8.558*t+j));
      });
      ports.forEach(({wall,damp,alert,jet,lamp,cap},j)=>{
        const age=menu?[2.5,0,1.528][j]:s.leaks[j];
        wall.visible=age>0;
        const h=clamp(age*1.783,.516,1.169);
        damp.scale.set(h,.841*h,.215);
        alert.material=age>1.113?stop:safety;
        alert.scale.setScalar(1+.109*Math.sin(6.64*t));
        jet.forEach((p,n)=>{
          const u=(t*1.372+n*.0614)%1;
          p.position.set(.269*u*Math.sin(n*5.17),u*(.826-u*5.698),.123+u*3.266);
          p.rotation.x=Math.atan(u*3.213);
          p.visible=age>1.113&&p.position.y+4.63>water;
        });
        const available=s.water<=sealAt[j];
        lamp.material=s.seals[j]?enamel:available?go:m.iron;
        lamp.position.y=available&&!s.seals[j]?Math.max(.389,water+.162):.369;
        cap.rotation.y=s.seals[j]?Math.PI/2:0;
        cap.children[0].material=s.seals[j]?go:m.brass;
      });
      const r=menu?Math.max(10.315,9.924/k.camera.aspect):Math.max(14.241,12.81/k.camera.aspect);
      if(menu)k.look(v(-.213*r,2.914+r*.464,.641*r),v(.517,3.373,-.819),0,49);
      else k.look(v(0,2.914+r*.654,r*.757),v(0,2.914,0),0,49);
    }
    draw.cursor=(x,y,s)=>{
      const j=clamp(Math.floor(x*3),0,2),p=ports[j];
      if(y<.527&&s.leaks[j])return k.screen(p.wall.getWorldPosition(v()));
      if(y>.527&&s.water<=sealAt[j])return k.screen(p.lamp.getWorldPosition(v()));
      return [x,y];
    };
    draw.pick=(x,y)=>{
      let best=-1,dist=Infinity;
      for(let j=0;j<6;j++){
        const p=ports[j%3];
        if(j<3?!state.leaks[j]:state.seals[j-3]||state.water>sealAt[j-3])continue;
        const ndc=(j<3?p.wall:p.lamp).getWorldPosition(v()).project(k.camera);
        const d=Math.hypot((x-(ndc.x+1)*.5)*k.camera.aspect,y-(1-ndc.y)*.5);
        if(d<dist){best=j;dist=d;}
      }
      return dist<.213?best:-1;
    };
    return draw;
  }
  function flat(c,s){
    c.fillStyle="#26779e";c.fillRect(-7,5-10*s.water,14,10*s.water);
    for(let j=0;j<3;j++){
      c.fillStyle=s.leaks[j]?"#fc6821":"#425161";c.fillRect(-5.113+j*4,-2.513,2.226,1.572);
      c.fillStyle=s.seals[j]?"#194645":"#54ffe8";c.fillRect(-5.113+j*4,1.346,2.226,1.572);
    }
  }
  return {init,prepare:"화면을 꾹 눌러 물을 빼세요",event,step,hud,build,flat,limit:48,shadows:12,
    hotkeys:{Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5},
    summary:s=>"수위 "+Math.round(100*s.water)+"% · 수리 "+s.patch+"회 · 과열 "+s.boil+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
