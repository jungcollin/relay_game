"use strict";

const game = (() => {
  const {clamp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const rates=[.45,.68,.42,.56,.72,.37,.54,.69];
  const speed=s=>rates[Math.min(s.done,7)];
  const green=s=>Math.abs(s.rate-speed(s))<=.10001;
  const ready=s=>green(s)&&s.turn>=.837;
  function init(){return {rate:.85,turn:0,perfect:0,stamp:0};}
  function setSpeed(s,value){
    s.rate=clamp(value);
  }
  function miss(s,text){
    s.miss++;s.cooldown=.48;s.turn=0;
    tell(s,text+" · 실수 "+s.miss+"/3","miss",1.16);
    if(s.miss>=3)fail(s,text+" · 실수 3회");
  }
  function event(s,i,type){
    if(type==="move"&&i.drag)setSpeed(s,s.rate-i.dy*2.243);
    const tap=i.choice<0&&!i.key?type==="up"&&!i.drag&&i.hold<.36:type==="down";
    if(s.cooldown||!tap)return;
    if(!green(s))return tell(s,"먼저 아래 눈금의 초록 칸을 누르세요","switch");
    if(!ready(s)){
      if(!s.done&&!s.miss)return tell(s,"버튼에 ‘지금 고정’이 뜰 때까지 기다리세요","switch");
      return miss(s,"너무 일찍 눌렀어요");
    }
    const exact=Math.abs(s.turn-1)<.04&&Math.abs(s.rate-speed(s))<.037;
    s.done++;s.score+=exact?652:381;
    if(exact)s.perfect++;
    s.stamp=.271;s.turn=0;s.cooldown=.276;
    tell(s,exact?"정확해요!  +652":"한 바퀴 완성  +381","hit",.78);
    if(s.done===8){s.score+=Math.round((36-s.elapsed)*38);win(s);}
  }
  function step(s,i,dt){
    s.stamp=Math.max(0,s.stamp-dt);
    if(i.ay||i.ax)setSpeed(s,s.rate+(i.ax-i.ay)*.583*dt);
    if(s.cooldown||!green(s))return;
    const old=s.turn;
    s.turn+=dt*(.274+.334*s.rate)*(s.done===0?.78:1);
    if(old<.837&&ready(s)){s.feedback="switch";s.noticeTime=0;}
    if(s.turn>1.139)miss(s,"고정할 때를 놓쳤어요");
  }
  function hud(s){
    const band=speed(s),ok=green(s),press=ready(s);
    const goal=Math.round(band*100),progress=Math.floor(100*s.turn/.837);
    return {label:"완성 · 실수 "+s.miss+"/3",count:s.done+" / 8",metric:"① 속도 맞추기　목표 "+goal,
      reading:"현재 "+Math.round(s.rate*100),gauge:[s.rate,band-.1,band+.1],
      hot:press,active:press?0:-1,choices:[s.stamp?"고정 완료":press?"② 지금 고정":ok?"감는 중 "+progress+"%":"② 고정 대기"],
      cue:press?"지금 고정 버튼을 누르세요!":ok?"자동으로 감는 중 · 기다리세요":
        s.done?"다음 초록 칸을 누르세요":"아래 눈금의 초록 칸을 누르세요"};
  }
  function build(k){
    const {T,v,m,main,mat,metal,box,group,mesh,ring,cylinder,oval}=k;
    const amber=new T.MeshBasicMaterial({color:0xffbc53}),mint=new T.MeshBasicMaterial({color:0x34ffbf});
    const copper=metal(0xeb793c,.222),iron=mat(0x213945,.417,.281);
    const axle=group();
    function bearing(p,x,y,z,r,len,material){
      const node=cylinder(p,material,x,y,z,r,len,r,56);
      node.rotation.z=Math.PI/2;
      return node;
    }
    box(main,iron,0,-1.726,0,8.876,.662,3.447,.176);
    box(main,m.iron,0,-2.587,0,9.28,1.139,3.85,.109);
    box(main,m.bronze,0,-2.204,0,9.413,.074,3.909);
    for(const d of [-1,1]){
      box(main,iron,d*3.847,-4.833,.067,.971,3.528,2.618,.162);
      box(main,m.iron,d*3.847,-6.458,.074,1.35,.415,3.321,.091);
      for(let j=0;j<6;j++)box(main,m.steel,d*(1.081+j*.523),-2.656,1.952,.329,.116,.041);
    }
    k.contact(main,0,-6.654,0,12.51,8.537);
    for(const d of [-1,1]){
      box(main,m.brass,0,-1.384,d*1.438,8.516,.091,.118);
      box(main,iron,d*3.526,-.236,0,1.423,2.937,2.474,.291);
      bearing(main,3.118*d,0,0,1.304,.624,m.steel);
      bearing(axle,2.729*d,0,0,1.201,.416,m.iron);
      bearing(axle,2.469*d,0,0,1.299,.154,m.brass);
      for(let n=0;n<10;n++){
        const a=n*Math.PI/5;
        bearing(axle,2.339*d,1.118*Math.sin(a),1.118*Math.cos(a),.069,.124,m.bronze);
      }
      for(let n=0;n<7;n++)box(main,m.coal,3.543*d,.715-n*.217,1.245,.674,.076,.036);
      cylinder(main,m.steel,d*3.674,1.229,-.662,.134,3.952);
    }
    bearing(axle,0,0,0,.725,4.771,iron);
    for(let j=0;j<9;j++)bearing(axle,-2.181+j*.546,0,0,.731,.019,m.steel);
    const tau=Math.PI*2;
    const turns=8,segments=turns*56;
    const xPos=n=>-2.18+n*.545;
    const profile=Array.from({length:segments+1},(_,n)=>{
      const f=n/56;return v(xPos(f),.879*Math.cos(tau*f),.879*Math.sin(tau*f));
    });
    const wire=mesh(axle,copper,new T.TubeGeometry(new T.CatmullRomCurve3(profile),segments,.157,12,false));
    const shuttle=group();
    bearing(main,0,2.647,-.644,.143,7.527,m.steel);
    box(shuttle,m.bronze,0,2.677,-.651,.842,.703,.744,.093);
    box(shuttle,m.brass,0,2.621,-.287,.649,.384,.394,.058);
    box(shuttle,iron,0,1.955,0,.574,.988,.563,.073);
    const clampHead=box(shuttle,m.steel,0,1.347,0,.442,.371,.46,.043);
    bearing(shuttle,0,1.609,-2.177,.724,.917,copper);
    for(const d of [-1,1])bearing(shuttle,d*.462,1.609,-2.177,.796,.085,m.iron);
    box(shuttle,iron,0,2.487,-1.408,.364,.259,1.691,.096);
    box(shuttle,iron,0,2.337,-2.198,.131,.674,.236);
    k.path(shuttle,copper,[[0,.879,-2.17],[0,.879,-1.081],[0,.879,.02]],.157);
    const signal=dialPlate(k,shuttle,0,2.01,.299,.164,.093,amber);
    const dial=group(main,0,-1.623,1.929);
    box(dial,iron,0,0,-.118,4.841,1.603,.471,.167);
    dialPlate(k,dial,-1.284,0,.123,.638,.096,m.coal);
    bezel(k,dial,-1.284,0,.179,.638,.047,m.brass);
    const range=bezel(k,dial,-1.284,0,.201,.539,.062,mint,tau*.302);
    range.rotation.z=Math.PI/2-tau*.139;
    const pointer=group(dial,-1.284,0,.235);
    box(pointer,m.cream,0,.225,0,.062,.589,.052);
    const print=meter(k,dial,.662,0,.133,2.651,.834);
    return (s,t)=>{
      const idle=s.mode==="menu";
      const f=idle?3.722+(k.reduced?0:.711*Math.sin(t*.884)):s.done+Math.min(s.turn,1);
      axle.rotation.x=-tau*f;
      wire.geometry.setDrawRange(0,Math.floor(f*56)*12*6);
      shuttle.position.x=xPos(f);
      clampHead.position.y=1.321-.254*Math.sin(Math.PI*s.stamp/.271);
      pointer.rotation.z=-tau*s.turn;
      signal.material=ready(s)?mint:amber;
      print(idle?"대기":s.stamp?"완료":ready(s)?"고정!":green(s)?"감는 중":"대기");
      const h=Math.max(9.739,10.619/k.camera.aspect);
      k.look(v(idle?-3.643:1.522,2.643,h*.919),v(0,.141,0));
      k.burst(s,v(shuttle.position.x,.796,.643),.442);
    };
  }
  function flat(c,s){
    c.fillStyle="#1d2f40";c.fillRect(-7,-1.25,14,2.5);
    c.fillStyle="#ec844d";for(let j=0;j<s.done;j++)c.fillRect(-6.8+j*1.713,-1.55,1.117,3.1);
    c.fillStyle=ready(s)?"#5fffb8":"#fabb56";c.fillRect(-6.8+s.done*1.713,-2.882,1.215,.741);
    c.fillRect(-6.8,2.6,13.6*clamp(s.turn),.317);
  }
  return {init,event,step,hud,build,flat,speed,setSpeed,choices:["② 고정"],limit:36,shadows:9,summary:s=>"완성 "+s.done+"바퀴 · 정밀 "+s.perfect+"회 · 실수 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
