"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const names=["헤드","하트","테일"];
  const band=s=>[.367+s.volume*.247,.627+s.volume*.177];
  const stream=s=>s.volume<.213?0:s.volume<.747?1:2;
  function init(){
    return {heat:.259,temp:.144,volume:0,cut:0,position:0,fill:[0,0,0],mix:0,burn:0,hearts:0,flow:0};
  }
  function event(s,i,type){
    if(type==="move")s.heat=clamp(.5+(.5-i.y)*1.58);
    if(type==="down"&&(i.choice>=0||i.hit!=null)){
      s.cut=i.choice>=0?i.choice:i.hit;tell(s,names[s.cut]+" 병","switch",.51);
    }
  }
  function step(s,i,dt){
    s.heat=clamp(s.heat-i.ay*.434*dt);
    s.position=approach(s.position,s.cut,8.12);
    const residual=(.023+.054*s.volume)*Math.sin(s.elapsed*.677);
    s.temp=approach(s.temp,s.heat+residual,1.62);
    const b=band(s),ready=inside(s.temp,b);
    s.burn=clamp(s.burn+dt*(s.temp>b[1]+.086?.426:-.19));
    if(s.burn===1){fail(s,"내용물이 눌어붙었어요");return;}
    const fresh=stream(s);
    s.flow=ready?1:clamp(1-Math.abs(s.temp-(b[0]+b[1])/2)*4);
    const amount=s.flow*dt*(.021+.008*(s.temp-b[0]));
    s.volume=clamp(s.volume+amount);s.fill[s.cut]+=amount;
    if(s.cut===1&&fresh===1)s.hearts+=amount;
    if(s.cut!==fresh)s.mix+=amount;
    s.done=stream(s);
    s.score=Math.round((s.volume-s.mix)*1365+s.hearts*1900);
    if(s.mix>.066){fail(s,"다른 구간이 섞였어요");return;}
    if(s.done!==fresh)tell(s,names[s.done]+" 시작","ok",1.38);
    if(s.volume>=1){
      if(s.hearts<.461)fail(s,"하트가 부족해요");
      else {s.done=3;win(s);}
    }
  }
  function hud(s){
    const j=stream(s),b=band(s);
    const left=([.213,.747,1][j]-s.volume)/.022;
    const now=names[j]+"  ·  "+Math.floor(s.volume*100)+"%";
    return {label:"증류",count:now,metric:"화력",gauge:[s.temp,...b],active:s.cut,
      reading:"혼입 "+Math.floor(s.mix/.066*100)+"%  ·  과열 "+Math.floor(s.burn*100)+"%",
      cue:s.cut!==j?names[j]+" 병을 누르세요":s.temp<b[0]?"위로 끌어 불을 키우세요":s.temp>b[1]?"아래로 끌어 불을 줄이세요":
        j!==2&&left<2.65?"곧 "+names[j+1]+"로 바뀝니다":names[j]+" 받는 중",hot:s.cut!==j||s.burn>.39};
  }
  function build(k){
    const {T,main,group,mat,metal,cylinder,box,oval,ring,path,m}=k;
    box(main,m.walnut,0,.091,0,4.21,.19,1.791,.061);
    k.contact(main,0,0,0,5.29,2.781);
    const copper=metal(0xc8733a,.242);
    const pot=group(main,-1.033,.181,-.147);
    cylinder(pot,m.iron,0,.114,0,.742,.218,.815);
    ring(pot,m.brass,0,.209,0,.714,.034);
    const flame=mat(0xf28713);
    const jets=Array.from({length:12},(_,n)=>oval(pot,flame,(n-5.5)*.097,.299,.445,.038,.084,.046));
    k.lathe(pot,copper,0,.239,0,[[0,0],[.51,0],[.717,.144],[.826,.354],[.841,.651],[.813,.873],[.696,1.04],[.46,1.184],[.317,1.357],[.22,1.678],[.213,2.113],[.135,2.226],[0,2.249]]);
    for(const [y,r] of [[.451,.753],[.969,.849],[1.384,.54],[1.965,.223],[2.282,.217]]){
      ring(pot,m.brass,0,y,0,r,.033);
    }
    for(const side of [-1,1])ring(pot,m.bronze,.821*side,.927,0,.126,.04).rotation.x=0;
    cylinder(pot,m.brass,0,1,.839,.239,.107).rotation.x=Math.PI/2;
    cylinder(pot,m.cream,0,1,.902,.201,.047).rotation.x=Math.PI/2;
    const needle=group(pot,0,1,.94);
    box(needle,m.ruby,0,.076,0,.028,.184,.02);
    oval(needle,m.coal,0,0,0,.046);
    path(main,copper,[[-1.029,2.496,-.157],[-.956,2.73,-.132],[-.463,2.74,-.101],[.839,2.644,-.093],[1.079,2.49,-.006],[1.076,2.328,.034]],.093);
    const condenser=group(main,1.075,1.967,.096);
    cylinder(condenser,m.enamel,0,0,0,.377,.769);
    for(let n=0;n<8;n++)ring(condenser,n%7?copper:m.brass,0,.093*n-.334,0,.394,.046);
    cylinder(condenser,copper,0,-.496,0,.224,.281,.092);
    for(const side of [-1,1])cylinder(condenser,m.iron,.399*side,-.844,-.454,.073,1.867);
    const pour=group(main,1.075,1.355,.097);
    const arm=cylinder(pour,m.brass,0,0,.291,.052,.656);arm.rotation.x=Math.PI/2;
    cylinder(pour,m.bronze,0,-.058,.619,.071,.184,.057);
    const liquid=mat(0xeaa94f,.139,.146,{transparent:true,opacity:.856});
    const drip=cylinder(main,liquid,0,1.162,.661,.017,.341);
    const bottles=names.map((n,j)=>{
      const bottle=k.target(group(main,.49+j*.574,.187,.51),j);
      const glass=mat([0x3d7767,0xd3944e,0x476079][j],.27,.139,{transparent:true,opacity:.53,side:T.DoubleSide,depthWrite:false});
      k.vase(bottle,glass,0,0,0,[[.198,0],[.227,.059],[.223,.537],[.209,.614],[.116,.674],[.093,.785],[.107,.842]],.018);
      ring(bottle,m.brass,0,.852,0,.102,.018);
      const liquidLevel=cylinder(bottle,liquid,0,.061,0,.191,.083);
      ring(bottle,m.brass,0,.171,0,.228,.018);
      const seal=cylinder(bottle,m.cream,0,.333,.217,.11,.044,.11,8);
      seal.rotation.x=Math.PI/2;
      for(let l=0;l<=j;l++)box(bottle,m.bronze,(l-.5*j)*.047,.334,.245,.021,.098,.017,.006);
      const active=ring(bottle,m.brass,0,.063,0,.262,.023);
      return {liquidLevel,active};
    });
    return (s,t)=>{
      const idle=s.mode==="menu",v=idle?.607:s.temp;
      needle.rotation.z=1.79-3.64*v;
      k.heat(flame,v);
      jets.forEach((jet,n)=>jet.scale.y=.04+v*(.13+(k.reduced?0:.061*Math.sin(t*18+n))));
      const x=.49+.574*(idle?1:s.position);
      const length=Math.hypot(x-1.075,.454);
      pour.rotation.y=Math.atan2(x-1.075,.454);
      arm.position.z=.5*length;arm.scale.y=length/.656;
      pour.children[1].position.z=length;
      drip.visible=!idle&&s.flow>.2&&Math.abs(s.cut-s.position)<.09;
      drip.scale.x=drip.scale.z=.84+.174*Math.cos(t*26);
      drip.position.set(x,1.126,.555);
      bottles.forEach(({liquidLevel,active},n)=>{
        const h=idle?.39:.006+.526*clamp(s.fill[n]/[.25,.57,.29][n]);
        liquidLevel.scale.y=h/.083;liquidLevel.position.y=.051+h*.5;
        active.visible=idle?n===1:s.cut===n;
      });
    };
  }
  function flat(ctx,s){
    ctx.fillStyle="#bb603a";ctx.beginPath();ctx.arc(-1,.13,.81,0,Math.PI*2);ctx.fill();
    for(let j=0;j<3;j++){
      ctx.strokeStyle=s.cut===j?"#ffe993":"#ccc";ctx.lineWidth=.044;
      ctx.strokeRect(.17+.59*j,-.62,.49,1.54);
      ctx.fillStyle="#cb7b25";ctx.fillRect(.17+.59*j,.921,.49,-2.52*s.fill[j]);
    }
  }
  return {init,step,event,hud,build,flat,choices:names,width:5.04,angle:.165,aim:1.37,limit:68,
    summary:s=>"하트 수집 "+Math.floor(s.hearts/.534*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
