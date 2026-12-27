"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const recipes=[[1,2,1],[2,2,1],[2,3,1],[2,3,2]];
  const names=["코크스","광석","석회석","출선"];
  const band=s=>[.406+s.done*.032,.727-s.done*.023];
  const quota=s=>recipes[Math.min(3,s.done)].map((n,j)=>n-s.load[j]);
  function init(){return {heat:.54,air:.36,load:[0,0,0],skip:-1,ride:0,smelt:0,pour:0,danger:0};}
  function event(s,i,type){
    if(type==="move"&&i.choice===-1)s.air=clamp(.5+(.5-i.y)*1.61);
    if(type!=="down"||s.cooldown||s.skip>=0)return;
    const n=i.choice;
    if(n<0||n===3)return;
    if(quota(s)[n]<=0){tell(s,names[n]+" 충분","switch",.68);return;}
    s.skip=n;s.ride=0;tell(s,names[n]+" 운반","switch",.63);
  }
  function step(s,i,dt){
    if(s.cooldown){
      s.pour=clamp(s.pour+dt);return;
    }
    if(s.done===4){win(s);return;}
    s.pour=0;
    s.air=clamp(s.air-i.ay*dt*.62);
    const drift=(s.air-.5)*.261+.014*(s.load[0]-s.load[1])-.006*s.done;
    s.heat=clamp(s.heat+drift*dt);
    if(s.skip>=0){
      const old=s.ride;s.ride=clamp(s.ride+dt*.702);
      if(old<.62&&s.ride>=.62){
        s.load[s.skip]++;
        s.heat=clamp(s.heat+[.137,-.093,-.032][s.skip]);
        tell(s,names[s.skip]+" 투입","hit",.57);s.score+=70;
      }
      if(s.ride>=1)s.skip=-1;
    }
    s.danger=clamp(s.danger+dt*(s.heat<.195||s.heat>.903?.54:-.33));
    if(s.danger>=1){fail(s,s.heat>.5?"내화벽이 녹았어요":"쇳물이 식었어요");return;}
    const full=quota(s).every(n=>!n);
    const good=inside(s.heat,band(s));
    if(full&&good)s.smelt=clamp(s.smelt+dt*(i.held&&i.choice===3?.566:-.293));
    else s.smelt=clamp(s.smelt-dt*.343);
    if(s.smelt===1){
      s.done++;s.score+=567;s.smelt=0;s.load.fill(0);
      s.cooldown=1.67;s.heat=.509;
      tell(s,"선철 "+s.done+"차 출선","ok",1.57);
    }
  }
  function hud(s){
    const q=quota(s),b=band(s),good=inside(s.heat,b),full=q.every(n=>!n);
    return {label:"선철 출선",count:s.done+" / 4",metric:"노의 열기",gauge:[s.heat,...b],
      reading:"송풍 "+Math.round(s.air*100)+"% · 출선 "+Math.floor(s.smelt*100)+"%",
      choices:[...q.map((n,j)=>names[j]+" "+n),names[3]],active:s.skip<0?-1:s.skip,
      cue:s.cooldown?"":!good?s.heat<b[0]?"위로 끌어 송풍을 올리세요":"아래로 끌어 송풍을 줄이세요":
        full?"출선을 길게 누르세요":s.skip>=0?"운반 중":"숫자가 남은 재료를 누르세요",hot:full||!good};
  }
  function build(k){
    const {main,T,group,box,cylinder,ring,oval,path,mat,m}=k;
    box(main,m.iron,0,.126,0,4.321,.252,1.953,.076);
    k.contact(main,0,0,0,5.6,2.74);
    const stack=group(main,.524,.228,-.159);
    const body=mat(0x464344,.44,.45),hot=mat(0xee6229);
    k.lathe(stack,body,0,0,0,[[0,0],[.632,0],[.632,.46],[.834,.902],[.78,1.31],[.506,2.16],[.388,2.288],[.388,2.54],[.296,2.51],[.315,2.12],[0,2.12]]);
    cylinder(stack,hot,0,2.48,0,.335,.039);
    for(const [y,r] of [[.106,.632],[.452,.639],[.911,.847],[1.204,.81],[1.826,.62],[2.162,.499],[2.452,.41]])
      ring(stack,m.bronze,0,y,0,r,.052);
    for(let j=0;j<16;j++){
      const p=group(stack);p.rotation.y=j*Math.PI/8;
      box(p,j%2?m.iron:m.steel,0,.838,.826,.107,.534,.052,.023);
      oval(p,m.brass,0,.934,.869,.044);
      box(p,hot,0,.698,.861,.049,.133,.022);
      const tube=box(p,m.iron,0,1.561,.703,.067,.97,.091,.025);
      tube.rotation.x=-.31;
    }
    const skip=group(main),ore=group(skip);
    const bins=[m.coal,mat(0xb55421),m.cream];
    for(let j=0;j<14;j++){
      const lump=k.mesh(ore,bins[0],new T.DodecahedronGeometry(.079+k.random()*.054),k.random()*.396-.189,.132+k.random()*.13,k.random()*.313-.156);
    }
    box(skip,m.iron,0,0,0,.678,.079,.555);
    for(const sign of [-1,1]){
      box(skip,m.bronze,.284*sign,.171,0,.061,.347,.552,.017);
      box(skip,m.bronze,0,.179,sign*.239,.622,.345,.057,.019);
      path(main,m.steel,[[-1.881,.292,-.323+.152*sign],[-1.563,1.878,-.323+.152*sign],[-1.317,2.941,-.323+.152*sign],[.376,2.966,-.323+.152*sign]],.046);
    }
    const fan=group(main,1.684,.796,.372);
    path(main,m.bronze,[[1.732,.9,.318],[1.833,1.57,.186],[1.337,1.628,0],[1.182,1.51,0]],.143);
    ring(fan,m.iron,0,0,0,.421,.061).rotation.x=0;
    for(let n=0;n<6;n++){
      const blade=group(fan);blade.rotation.z=Math.PI*n/3;
      box(blade,m.steel,0,.23,0,.112,.349,.063,.024).rotation.y=.43;
    }
    cylinder(fan,m.brass,0,0,0,.107,.198).rotation.x=Math.PI/2;
    const pipe=cylinder(stack,m.iron,0,.35,.712,.157,.379,.159);
    pipe.rotation.x=Math.PI/2;
    const channel=cylinder(main,hot,.524,.472,.765,.063,.276,.054);
    const pans=Array.from({length:4},(_,j)=>{
      const x=-1.144+.602*j;
      const mould=cylinder(main,m.iron,x,.297,.765,.223,.134,.208,10);
      const iron=cylinder(main,hot,x,.371,.765,.193,.044,.19,10);
      return {mould,iron};
    });
    const hopper=group(main);
    for(let n=0;n<9;n++)k.mesh(hopper,bins[1],new T.DodecahedronGeometry(.066),k.random()*.24-.124,k.random()*.44,k.random()*.227-.108);
    return (s,t)=>{
      const idle=s.mode==="menu";
      const u=idle?.287:s.skip<0?0:s.ride;
      const q=clamp(Math.min(u/.508,(1-u)/.324));
      skip.position.set(-1.724+.452*clamp(q*1.8)+1.356*clamp((q-.55)/.45),.453+2.526*clamp(q/.63),-.234);
      skip.rotation.z=-1.32*clamp((u-.496)*13)*clamp((.743-u)*12);
      ore.visible=idle||s.skip>=0&&u<.648;
      ore.children.forEach(o=>o.material=bins[idle?1:Math.max(s.skip,0)]);
      hopper.visible=u>=.574&&u<.786;hopper.position.set(.5,2.935-(u-.58)*4,-.111);
      k.heat(hot,idle?.83:s.heat+.191);
      fan.rotation.z=k.reduced?0:t*(s.air*8+.43);
      channel.visible=!!s.cooldown&&s.pour<.72;
      const next=clamp(s.done-(s.cooldown?clamp((1.03-s.pour)*3.3):0),0,3);
      pans.forEach(({mould,iron},j)=>{
        iron.visible=j<s.done;
        iron.scale.y=j===s.done-1&&s.cooldown?.3+s.pour*1.17:1;
        iron.position.x=mould.position.x=.524+(j-next)*.466;
      });
      if(!s.cooldown)k.scatter(s.impact,.536,2.758,-.122,.574);
    };
  }
  function flat(ctx,s){
    ctx.fillStyle="#34393c";ctx.fillRect(-.7,-1.16,1.4,2.29);
    ctx.fillStyle="#ff8f22";ctx.fillRect(-.57,1-s.heat*2,1.14,s.heat*2);
    ctx.fillStyle="#c58f57";ctx.fillRect(-1.31,.8-s.ride*2,.53,.41);
  }
  return {init,event,step,hud,build,flat,choices:names,width:5.12,angle:.237,aim:1.536,limit:77,
    summary:s=>"선철 네 차 출선 · 22회 장입"};
})();
if(typeof module!=="undefined")module.exports=game;
