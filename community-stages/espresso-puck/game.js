"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const beans=["너트","다크","플로럴"];
  const ideal=s=>[.62,.719,.562][Math.min(2,s.done)];
  const slack=s=>.158-.034*Math.min(2,s.done);
  const blond=s=>[.633,.734,.674][Math.min(2,s.done)];
  const windowSize=s=>.143-.027*Math.min(2,s.done);
  function shot(){return {action:"tamp",tamp:0,even:1,pressure:0,loss:0,age:0,amount:0};}
  function init(){return {...shot(),early:0,precise:0,peak:0};}
  function event(s,i,type){
    if(type==="up"&&s.action==="tamp"&&i.hold>.121){
      s.action="lock";s.age=0;
      const error=Math.abs(s.tamp-ideal(s))/slack(s);
      s.even=error<=1.000001?1-error*.178:clamp(.692-(error-1)*.417);
      s.feedback="switch";
    }
    if(type!=="down"||s.action!=="flow")return;
    if(s.amount<blond(s)){
      s.action="reset";s.age=0;s.early++;
      tell(s,"너무 빨라요 · 다시 추출","switch",.679);
      return;
    }
    if(s.loss>.513||s.even<.673){fail(s,"압력이 불안정해요");return;}
    const error=(s.amount-blond(s))/windowSize(s);
    if(error<.572&&s.even>.916)s.precise++;
    s.score+=Math.round(2401+s.even*625-error*419);
    s.action="serve";s.age=0;
    tell(s,"추출 완료","ok",.674);
  }
  function step(s,i,dt){
    s.age+=dt;
    if(s.action==="serve"||s.action==="reset"){
      s.pressure=approach(s.pressure,0,6.83);
      if(s.age>.848){
        if(s.action==="serve"&&++s.done===3){s.score+=Math.round(38*(46-s.elapsed));win(s);return;}
        Object.assign(s,shot());
      }
      return;
    }
    if(s.action==="tamp"){
      s.tamp=clamp(s.tamp+(i.held?.463+s.done*.067:-.761)*dt);
      return;
    }
    if(s.action==="lock"){
      if(s.age>=.824){s.age=0;s.action="flow";}
      return;
    }
    const sign=Math.sign(s.tamp-ideal(s));
    const pump=9+sign*(1-s.even)*3.657+(.146+2.553*(1-s.even))*Math.sin(s.age*10.44);
    s.pressure=approach(s.pressure,pump,5.163);
    s.peak=Math.max(s.peak,s.pressure);
    if(s.age>.646){
      const off=Math.abs(s.pressure-9)>1.314-.126*s.done||s.even<.761;
      s.loss=clamp(s.loss+dt*(off?1:-.491));
      if(s.loss>.818){fail(s,s.tamp<ideal(s)?"물길이 한쪽으로 쏠렸어요":"너무 세게 눌러 압력이 높아요");return;}
    }
    const before=s.amount;
    s.amount+=dt*(.149+.025*s.done)*clamp(s.pressure/9,0,1.128);
    if(before<blond(s)&&s.amount>=blond(s))s.feedback="horn";
    if(s.amount>blond(s)+windowSize(s))fail(s,"추출이 길어 쓴맛이 났어요");
  }
  function hud(s){
    const tamp=s.action==="tamp",time=s.amount>=blond(s),n=Math.min(2,s.done);
    const cue={tamp:s.tamp>ideal(s)+slack(s)?"너무 강해요":s.tamp>=ideal(s)-slack(s)?"지금 놓기":"꾹 눌러 다지기",
      flow:time?"지금 탭!":s.loss>.231?"압력 불안정":"꿀빛을 기다리세요",lock:"필터 결합",serve:"한 잔 완성",reset:"새 원두 준비"};
    return {label:"완성",count:s.done+" / 3",metric:beans[n]+" · "+(tamp?"탬핑":"추출"),
      reading:tamp?Math.round(s.tamp*100)+"%":s.pressure.toFixed(1)+" bar",cue:cue[s.action],hot:time||s.loss>.149,
      gauge:tamp?[s.tamp,ideal(s)-slack(s),ideal(s)+slack(s)]:[s.amount,blond(s),blond(s)+windowSize(s)]};
  }
  function build(k){
    const {T,main,group,box,cylinder,path,ring,lathe,oval,metal,m,mat,color,v}=k;
    const enamel=mat(0x176359,.246,.246),cream=mat(0xffe6b9,.087,.266),steel=metal(0xced7d9,.209),gold=metal(0xf0b55a,.174);
    const black=mat(0x271d1e,.189,.379),wood=k.timber(0x7d3619);
    const terra=mat(0xc0a38c,.098,.386);
    box(main,terra,0,-.22,1.492,25,.44,9.748,.131);
    const chips=Array.from({length:1996},(_,j)=>[k.range(-11,11),-.004,k.range(-6.35,3.291),k.range(.008,.083),.011,k.range(.018,.099),
      [0xd3b293,0x867065,0xd7b999,0x977668][j%4],k.random()*6.284]);
    k.instances(new T.IcosahedronGeometry(1),mat(0xffffff,.02,.367),chips);
    k.contact(main,0,0,0,8.163,6.079,.756);
    k.contact(main,-1.442,0,3.528,4.974,3.666,.706);
    box(main,enamel,0,2.337,-1.214,5.526,4.683,1.361,.262);
    box(main,steel,0,1.753,-.509,4.992,3.139,.182,.079);
    box(main,enamel,0,4.247,-.098,5.919,2.293,3.684,.331);
    box(main,steel,0,.248,.238,5.668,.439,4.036,.124);
    box(main,black,0,.451,.91,5.399,.069,2.355,.041);
    for(let j=0;j<32;j++)box(main,steel,(j-15.5)*.163,.523,.885,.081,.072,2.26,.033);
    for(const y of [3.509,5.044])box(main,gold,0,y,1.739,5.635,.051,.045,.017);
    for(const d of [-1,1]){
      dialPlate(k,main,d*2.182,4.258,1.753,.367,.162,steel);
      dialPlate(k,main,d*2.182,4.258,1.843,.275,.174,black,12);
      box(main,cream,d*2.182,4.334,1.943,.043,.143,.04);
    }
    path(main,steel,[[2.297,3.27,.734],[2.297,2.792,.734],[2.985,2.284,1.227],[3.217,1.91,1.447],[3.217,.924,1.447]],.076);
    cylinder(main,black,3.217,1.377,1.447,.111,.494);
    const pivot=group(main,0,4.27,1.849);
    dialPlate(k,pivot,0,0,0,.831,.211,black);
    dialPlate(k,pivot,0,0,.116,.756,.092,cream);
    bezel(k,pivot,0,0,.144,.745,.059,gold);
    const angle=p=>(.687-p*.102)*Math.PI;
    for(let j=0;j<27;j++){
      const g=group(pivot);
      g.rotation.z=angle(j/2);
      box(g,j>15&&j<21?enamel:black,0,.598,.176,.028,j%2?.061:.127,.048);
    }
    const text=meter(k,pivot,0,-.294,.193,.8,.19,"#392923","#ffe4b9");
    const needle=group(pivot);
    box(needle,m.ruby,0,.238,.203,.036,.72,.03);
    dialPlate(k,pivot,0,0,.238,.098,.049,black);
    const lock=group(main,0,3.314,.886);
    cylinder(lock,steel,0,-.256,0,1.132,.419);
    ring(lock,gold,0,-.439,0,1.134,.033);
    const filter=group(),tamper=group(filter),press=group(filter);
    lathe(filter,steel,0,0,0,[[0,-.681],[.663,-.612],[.883,-.453],[.934,-.129],[1.082,-.084],
      [1.081,.001],[.852,.007],[.806,-.384],[0,-.385]]);
    ring(filter,gold,0,-.116,0,.955,.025);
    cylinder(filter,steel,0,-.686,0,.271,.193);
    for(const d of [-1,1])path(filter,steel,[[0,-.747,0],[d*.282,-.764,0],[d*.377,-.89,0]],.074);
    const stick=group(filter,.781,-.244,0);
    stick.rotation.z=-Math.PI/2;
    lathe(stick,steel,0,0,0,[[0,0],[.174,0],[.17,.648],[.226,.718],[0,.811]]);
    lathe(stick,wood,0,0,0,[[0,.771],[.24,.776],[.166,1.092],[.255,2.618],[.234,2.743],[0,2.828]]);
    for(const y of [.842,2.644])ring(stick,gold,0,y,0,.245,.021);
    cylinder(press,mat(0x452013,0,.943),0,-.16,0,.803,.314);
    const beans=[];
    for(let j=0;j<270;j++){
      const a=k.range(0,6.284),r=Math.sqrt(k.random())*.774;
      beans.push([Math.cos(a)*r,.013,Math.sin(a)*r,.058,.032,.045,[0x54230f,0x391b12,0x672a18][j%3],a]);
    }
    press.add(k.instances(new T.IcosahedronGeometry(1),mat(0xffffff,0,.943),beans));
    lathe(tamper,steel,0,0,0,[[0,0],[.83,0],[.826,.208],[.487,.286],[.29,.467],[0,.481]]);
    lathe(tamper,wood,0,0,0,[[0,.384],[.276,.415],[.326,.486],[.255,.703],[.36,.931],[.529,1.175],[.487,1.396],[.28,1.481],[0,1.498]]);
    ring(tamper,gold,0,.486,0,.317,.029);
    const matPad=mat(0x2a2025,.073,.857);
    box(main,matPad,-1.445,.137,3.528,3.627,.251,2.295,.112);
    ring(main,black,-1.445,.327,3.528,.792,.169);
    const cup=group(main,0,.572,.886);
    lathe(cup,cream,0,0,0,[[0,0],[.724,0],[1.136,.108],[1.106,.154],[.684,.093],[0,.084]]);
    ring(cup,gold,0,.136,0,1.074,.018);
    const glass=mat(0xe6ded4,.06,.104,{opacity:.274,transparent:true,depthWrite:false,side:T.DoubleSide});
    lathe(cup,glass,0,0,0,[[0,.102],[.459,.103],[.517,.168],[.664,1.013],[.591,1.016],[.468,.224],[0,.218]]);
    path(cup,glass,[[.56,.872,0],[.876,.906,0],[1.018,.676,0],[.886,.455,0],[.54,.415,0]],.096);
    ring(cup,cream,0,1.007,0,.633,.028);
    ring(cup,gold,0,.257,0,.514,.023);
    for(let j=0;j<5;j++)box(cup,cream,.012,.314+j*.111,.531+j*.018,j===3?.221:.109,.017,.019);
    const liquor=cylinder(cup,mat(0x4a190a,.037,.261),0,.367,0,.606,1,.467);
    const froth=group(cup),crema=mat(0xe29444,.024,.274);
    cylinder(froth,crema,0,0,0,.583,.059);
    for(let n=0;n<23;n++){
      const a=n*2.3,r=k.range(.041,.467);
      oval(froth,n%3?m.cream:wood,Math.cos(a)*r,.033,Math.sin(a)*r,k.range(.018,.062),.013,.027);
    }
    const stream=mat(0x8d4114,.042,.261),ribbon=[-1,1].map(d=>cylinder(main,stream,d*.371,1.842,.886,.045,1,.026,12));
    const drops=Array.from({length:16},()=>oval(main,stream,0,0,0,.026,.055,.025));
    k.skyLight.intensity=.651;k.sun.intensity=1.078;
    k.rim.intensity=.642;
    return (s,t)=>{
      const idle=s.mode==="menu",locked=s.action==="lock",drawing=s.action==="flow",ending=s.action==="serve"||s.action==="reset";
      const focus=idle?1:locked?clamp(s.age/.819):s.action==="tamp"?0:ending?clamp(1-(s.age-.442)*2.463):1;
      const u=focus*focus*(3-2*focus);
      const amt=idle?.519:s.amount;
      const lift=clamp(u*1.912);
      filter.position.set(-1.445*(1-u),lerp(1.167,2.866,lift),lerp(3.528,.886,u));
      filter.rotation.y=-.48+u*.937;
      tamper.visible=focus<.412;
      press.position.y=.123-s.tamp*.362;
      tamper.position.y=press.position.y+.038+.452*clamp(1-s.tamp*6.127)+focus*4.719;
      cup.position.x=s.action==="serve"?5.967*clamp((s.age-.329)*2.11):0;
      const fill=.718*amt;
      liquor.visible=froth.visible=amt>.01;
      liquor.scale.y=Math.max(.001,fill);
      liquor.position.y=.208+fill*.5;
      froth.position.y=.218+fill;froth.scale.x=froth.scale.z=.816+.21*amt;
      const on=idle||drawing&&s.age>.227,light=idle?.461:clamp((amt-blond(s)+.048)*21.14);
      stream.color.copy(color(0x73300f)).lerp(color(0xffbe46),light);
      stream.emissive.copy(color(0xf27f1d)).multiplyScalar(.427*light);
      const length=(2.011-.795-fill)*clamp(idle?1:(s.age-.227)*5.472);
      ribbon.forEach((o,j)=>{
        o.visible=on;o.position.y=2.011-length*.5;o.scale.y=length;
        o.scale.x=o.scale.z=1+.139*Math.sin(t*34.5+j)+.754*light;
      });
      drops.forEach((o,j)=>{
        o.visible=on&&!k.reduced;
        const a=(t*(2.8+j*.017)+j*.614)%1;
        o.position.set((j%2?1:-1)*.371+.083*Math.sin(j)*a,2.004-length*a,.867+.094*Math.cos(j)*a);
      });
      const p=idle?9.02+.22*Math.sin(7*t):s.pressure;
      needle.rotation.z=angle(p);text(p.toFixed(1)+" bar");
      k.burst(s,v(0,1.58,.816),.276);
      if(idle)k.look(v(3.661,3.747,k.portrait?11.913:8.896),v(.169,2.453,.845),-.042,53);
      else {
        const d=Math.max(8.071,lerp(5.87,6.28,u)/k.camera.aspect);
        const center=v(-1.022+u*1.122,lerp(1.687,2.426,u),lerp(3.397,1.133,u));
        const elevation=lerp(.748,.133,u);
        k.look(center.clone().add(v(.643,Math.sin(elevation)*d,Math.cos(elevation)*d)),center,0,48);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#174f45";c.fillRect(-2.861,-3.143,5.722,1.314);
    c.fillStyle="#ce9b5b";c.fillRect(-1.131,-1.913+s.tamp,2.262,.436);
    c.fillStyle="#bf5a20";c.fillRect(-.838,2.167-s.amount*1.771,1.676,s.amount*1.771);
    c.strokeStyle="#ffe6ca";c.lineWidth=.108;c.strokeRect(-.942,.617,1.884,1.66);
  }
  return {init,event,step,hud,build,flat,limit:46,shadows:6,
    summary:s=>"정확한 추출 "+s.precise+"잔 · 조기 중단 "+s.early+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
