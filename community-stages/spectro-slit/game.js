"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const filters=[[404,.106,.433,0xc499ff],[436,.263,.259,0x5588ff],[492,.401,.591,0x58edff],
    [546,.586,.342,0x74ff78],[577,.731,.715,0xffe056],[623,.897,.516,0xff5947]];
  const seq=[2,0,4,3,1,5];
  const index=s=>seq[Math.min(5,s.done)];
  const offset=t=>.029*Math.sin(1.578*t)+.011*Math.cos(2.136*t);
  const target=s=>filters[index(s)][1]+offset(s.elapsed);
  const width=s=>filters[index(s)][2]+.039*Math.sin(s.elapsed*.953);
  const ready=s=>Math.abs(target(s)-s.lens)<.054&&Math.abs(width(s)-s.slit)<.101&&s.focus>.749;
  function init(){return {lens:.64,slit:.488,focus:0,lamp:1,dim:0};}
  function event(s,i,type){
    if(s.cooldown)return;
    if(type==="move"&&i.drag){
      s.lens=clamp(s.lens+1.765*i.dx);s.slit=clamp(s.slit+2.836*i.dy);
    }
    if(type==="up"&&!i.drag){
      if(ready(s)){
        const exact=Math.abs(s.lens-target(s))<.016&&Math.abs(width(s)-s.slit)<.029;
        tell(s,filters[index(s)][0]+" nm · 기록 완료","hit",.663);
        s.done++;s.score+=exact?779:530;s.cooldown=.587;s.focus=0;
        if(s.done===6){s.score+=Math.round(s.lamp*1213);win(s);}
      }else{
        s.lamp-=.086;s.miss++;s.cooldown=.324;
        tell(s,Math.abs(s.lens-target(s))>.055?"목표선이 어긋났어요":"초점이 맞지 않아요","miss",.569);
      }
    }
  }
  function step(s,i,dt){
    s.lens=clamp(s.lens+dt*i.ax*.342);
    s.slit=clamp(s.slit+dt*i.ay*.495);
    const path=Math.abs(s.lens-target(s)),gap=Math.abs(s.slit-width(s));
    const aligned=path<.054&&gap<.101;
    s.focus=approach(s.focus,aligned?1:0,2.176);
    s.dim=Math.max(0,s.dim+dt*(s.slit<.093||s.slit>.918?1:-1.391));
    s.lamp=clamp(s.lamp-dt*(.02146+Math.max(0,s.slit-.739)*.047));
    if(s.lamp<=0)fail(s,"램프가 꺼졌어요");
    else if(s.dim>1.78)fail(s,"슬릿이 한계에 닿아 초점을 잃었어요");
  }
  function hud(s){
    return {label:"기록",count:s.done+" / 6",metric:filters[index(s)][0]+" nm · 슬릿",reading:"램프 "+Math.ceil(s.lamp*100)+"%",
      gauge:[s.slit,width(s)-.101,width(s)+.101],active:[ready(s)],hot:s.dim>.24||s.lamp<.21,
      cue:s.dim>0?"슬릿을 중앙으로":s.lens<target(s)-.054?"프리즘을 오른쪽으로 끌기 →":s.lens>target(s)+.054?"← 프리즘을 왼쪽으로 끌기":
        s.slit>width(s)+.101?"↑ 슬릿 좁히기":s.slit<width(s)-.101?"↓ 슬릿 넓히기":ready(s)?"지금 탭해 기록하세요":"초점 맞추는 중"};
  }
  function build(k){
    const {T,m,main,v,group,box,mat,oval,cylinder,ring}=k;
    const plate=group(main,0,0,-.284);
    const metal=k.metal(0xbda77f,.31);
    const chalk=new T.MeshBasicMaterial({color:0xf9fdff}),mint=new T.MeshBasicMaterial({color:0x51ffc3});
    const black=new T.MeshBasicMaterial({color:0x040814});
    k.contact(main,0,-1.282,0,14.9,9.27,.741);
    box(plate,m.iron,0,-1.047,0,9.486,.469,5.211,.164);
    box(plate,m.enamel,0,-.803,0,9.346,.127,5.063,.057);
    for(const d of [-1,1]){
      box(plate,metal,0,-.689,1.153+d*.577,9.034,.094,.125);
      box(plate,m.iron,d*3.685,.968,-1.926,.253,3.139,.264);
    }
    const chart=group(main,0,2.034,-1.941);
    chart.rotation.x=-.196;
    box(chart,m.iron,0,0,-.287,9.478,2.97,.512,.139);
    box(chart,metal,0,0,-.016,9.263,2.83,.116,.043);
    box(chart,black,0,0,.034,9.053,2.628,.058);
    for(let j=0;j<=48;j++){
      box(chart,j%4?m.steel:chalk,8.343*(j/48-.5),.818,.088,.017,j%4?.101:.224,.018);
    }
    const live=meter(k,chart,0,1.123,.12,2.31,.338);
    const source=v(.316,.261,.917);
    const beams=filters.map(([name,,,tint])=>{
      const color=new T.MeshBasicMaterial({color:tint});
      const bar=box(chart,color,0,-.003,.111,.094,1.361,.041);
      const label=group(chart,0,-.948,.092);
      meter(k,label,0,0,.05,.984,.447,"#"+tint.toString(16).padStart(6,"0"),"#050a15")(name);
      const tick=box(label,mint,0,-.261,.063,.783,.077,.043);
      const ray=lightRay(k,tint,.023);
      return {bar,label,tick,ray};
    });
    const focus=group(chart);
    const brackets=[-1,1].map(d=>box(focus,chalk,d*.391,-.015,.15,.053,1.661,.073));
    box(focus,chalk,0,-.017,.191,.033,1.689,.055);
    const needle=box(chart,mint,0,.003,.153,.689,.049,.051);
    const glass=group();
    glass.position.copy(source);
    const rotor=prism(k,glass,.941,1.547);
    cylinder(main,m.brass,source.x,-.609,source.z,1.012,.201);
    ring(main,m.iron,source.x,-.489,source.z,.87,.087);
    ring(main,m.brass,source.x,-.458,source.z,1.144,.033);
    const bulb=group(main,-3.69,.261,.917);
    box(bulb,m.iron,0,-.379,0,1.144,1.12,1.25,.113);
    oval(bulb,chalk,0,.173,0,.485);
    cylinder(bulb,metal,0,.628,0,.421,.135);
    const slit=[-1,1].map(d=>{
      const jaw=group(main,-1.617,.261,.917);
      box(jaw,m.iron,0,0,0,.266,1.681,.757,.084);
      box(jaw,m.brass,0,.071,-d*.337,.284,1.499,.086,.029);
      return jaw;
    });
    const ray=lightRay(k,0xffffe9,.037);
    const light=new T.PointLight(0xffb13a,1.613,4);
    light.position.set(-3.028,.949,.646);main.add(light);
    const base=group(main,2.936,-.206,.887);base.rotation.x=-.553;
    box(base,m.iron,0,0,0,2.864,1.213,.591,.123);
    const display=meter(k,base,0,0,.306,2.432,.747);
    return (s,t)=>{
      const idle=s.mode==="menu",j=index(s);
      const h=Math.max(10.24,11.896/k.camera.aspect);
      k.look(v(idle?1.166:0,h*.486,h*.813),v(0,.56,0));
      const clock=idle&&!k.reduced?t:s.elapsed;
      rotor.rotation.y=.36+2.783*s.lens+(idle?.234*Math.sin(clock):0);
      light.intensity=s.lamp*1.841;
      slit.forEach((jaw,n)=>jaw.position.z=.917+(n?1:-1)*(.382+.663*s.slit));
      const toX=x=>8.343*(x-.5);
      focus.position.x=toX(s.lens);
      brackets.forEach((b,n)=>b.position.x=(n?1:-1)*(.071+.482*s.slit));
      needle.position.x=toX(target(s));
      live("λ  "+filters[j][0]+" nm");
      display("초점  "+Math.round(100*s.focus)+"%");
      const intensity=clamp(s.lamp+.189);
      ray(v(-3.69,.261,.917),source,intensity);
      chart.updateWorldMatrix(true,false);
      beams.forEach(({bar,label,tick,ray},n)=>{
        const x=toX(filters[n][1]+offset(s.elapsed));
        bar.position.x=label.position.x=x;
        bar.scale.x=.054+(n===j?1-s.focus:.169)*.191;
        tick.visible=seq.indexOf(n)<s.done;
        ray(source,chart.localToWorld(v(x,-.478,.122)),intensity*(n===j||idle?1:.594));
      });
      k.burst(s,source,.862);
    };
  }
  function flat(c,s){
    c.fillStyle="#101728";c.fillRect(-8,-3,16,6);
    filters.forEach((f,n)=>{
      c.fillStyle="#"+f[3].toString(16).padStart(6,"0");c.fillRect((f[1]+offset(s.elapsed)-.5)*15,-2,.233,4);
      if(n===index(s))c.fillRect((target(s)-.5)*15-.581,-3,1.162,.524);
    });
    c.fillStyle="white";c.fillRect((s.lens-.5)*15,-3.66,.111,7.32);
  }
  return {init,event,step,hud,build,flat,target,width,ready,choices:["기록"],limit:48,night:true,shadows:9,
    summary:s=>"기록 "+s.done+"개 · 오차 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
