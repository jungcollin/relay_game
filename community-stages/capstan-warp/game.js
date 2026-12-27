"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  function init(){
    return {angle:0,previous:0,slack:0,pull:0,tension:0,slip:0,stepBack:0,pace:0,block:0,spin:0,idle:0};
  }
  function band(s){
    const lo=.466+.031*s.done;
    return [lo,lo+.323-.012*s.done];
  }
  function event(s,i,type){
    const a=i.hit??Math.atan2((i.y-.5)*2.143,i.x-.5);
    if(type==="down")s.previous=a;
    if(type==="move"){
      const delta=a-s.previous;
      s.previous=a;
      const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
      if(Math.abs(angle)<1.041&&!s.block&&Math.hypot(i.y-.5,i.x-.5)>.064)s.slack+=angle;
    }
    if(type!=="up"||i.drag||s.block)return;
    if(inside(s.tension,band(s))){
      s.score+=Math.round(1485-1961*Math.abs(s.tension-band(s)[0]-.129));
      s.done++;s.block=.487;s.pull=0;s.slack=0;s.stepBack*=.31;
      if(s.done===6)return win(s);
      tell(s,"멈춤쇠 고정","hit",.37);
    }else if(s.pull>.07){
      s.stepBack+=.15;s.pull*=.609;s.miss++;
      tell(s,"톱니 미끄러짐","miss",.531);
    }
  }
  function step(s,i,dt){
    s.block=Math.max(0,s.block-dt);
    const amount=s.slack*Math.min(1,dt*14.381);
    s.slack-=amount;
    const delta=s.block?0:amount+dt*i.ax*2.223;
    s.pace=approach(s.pace,delta/dt,6.052);
    s.angle+=delta;
    s.pull=clamp(s.pull+delta*.115,0,1.231);
    s.spin+=Math.abs(delta);
    if(s.pace<.29)s.idle+=dt;else s.idle=0;
    if(s.idle>.821&&s.pull>.041&&!s.block){
      s.pull=Math.max(0,s.pull-.116*dt);
      s.stepBack+=dt*.173;
    }
    const wave=s.done*.018*Math.sin(s.elapsed*2.719);
    s.tension=clamp(s.pull*(1+wave)+.037*Math.max(0,s.pace-3));
    s.slip=clamp(s.slip+dt*(s.pace>4.214?1.633:-.441));
    s.stepBack=clamp(s.stepBack+dt*(s.pace<-.561?1.465:s.pace>.8?-.183:0));
    if(s.stepBack>=1)return fail(s,"선원이 발을 헛디뎠어요");
    if(s.slip>=1||s.tension>=.998)return fail(s,"밧줄이 캡스턴에서 빠졌어요");
  }
  function hud(s){
    const [lo,hi]=band(s),hot=inside(s.tension,[lo,hi]);
    const cue=s.block?"발판 옮기기":s.pace>4.017?"천천히":s.pace<-.38?"시계 방향 ↻":hot?"놓고 탭 · 고정":
      s.tension>hi?"손 떼고 기다리기":"시계 방향으로 돌리기 ↻";
    return {label:"닻줄",count:s.done+" / 6",metric:"장력 "+Math.round(s.tension*100)+"%",
      reading:"밀림 "+Math.round(100*s.stepBack)+"%",hot,cue,gauge:[s.tension,lo,hi]};
  }
  function build(k){
    const {main,T,m,mat,box,oval,cylinder,rod,group,ring,path,v,range}=k;
    const ocean=swells(k,{hue:0x0b4657,chop:.44,gloss:.186});
    const shoal=[],granite=k.texture(graniteMap);
    const stone=k.haze(mat(0x899090,.071,.615,{map:granite}));
    for(let j=0;j<131;j++){
      const r=range(.634,2.711);
      shoal.push([range(-22,-5.456),range(-1.14,.04),range(-16,32),r,.73*r,r*1.622,0xcca276,j]);
    }
    k.instances(new T.IcosahedronGeometry(1,1),stone,shoal,true);
    const hull=buildHull(k,[[-9.163,2.173,-.597,2.138],[-6.318,2.742,-1.22,1.763],[-3.799,3.181,-1.414,1.651],[3.617,3.22,-1.51,1.651],
      [6.581,2.791,-1.171,1.816],[8.529,1.536,-.667,2.366],[9.581,.052,-.417,2.869]],
      {color:0x49332b,deck:m.walnut,accent:0xf0c151,rim:m.wood,beam:.111});
    const deck=group(hull,0,1.688,0);
    const plank=k.timber(0x9b5c36),oak=k.timber(0x64371f);
    for(let j=0;j<18;j++)box(deck,j%4?plank:m.wood,(j-8.5)*.338,-.025,0,.33,.071,8.238);
    const rope=k.timber(0xc98e56);
    for(const d of [-1,1]){
      box(deck,oak,3.062*d,.373,0,.223,.768,8.524);
      for(let j=-5;j<=5;j++){
        const z=.825*j;
        box(deck,m.walnut,2.975*d,.366,z,.269,.911,.168);
        box(deck,m.brass,2.973*d,.823,z,.264,.073,.177);
      }
      railing(k,deck,[[3.076*d,.18,-3.911],[2.491*d,.292,-6.554],[1.47*d,.812,-8.316],[.053*d,1.136,-9.376]],.738,oak);
      cylinder(deck,oak,d*2.633,.541,-4.325,.169,.967);
      for(const x of [-1.172,1.172])box(deck,m.wood,x,.173,d*4.213,1.917,.348,.794);
    }
    const winch=group(deck,0,0,0);
    cylinder(deck,m.iron,0,.097,0,.831,.174,.858);
    k.lathe(winch,oak,0,0,0,[[.651,.128],[.667,.249],[.478,.323],[.381,.701],[.573,1.124],[.636,1.247],[.557,1.322],[0,1.322]]);
    for(let j=0;j<6;j++)ring(winch,rope,0,.384+j*.081,0,.431+.024*Math.abs(3-j),.055);
    for(const y of [.24,.976,1.245])ring(winch,m.brass,0,y,0,.618,.046);
    cylinder(winch,m.brass,0,1.349,0,.417,.081,.427,8);
    const lock=group(deck,.722,.224,0);
    box(lock,m.steel,0,.121,0,.314,.133,.176);
    cylinder(lock,m.ruby,.141,.244,0,.067,.327);
    const sailors=Array.from({length:6},(_,j)=>{
      const arm=group(winch);
      arm.rotation.y=j*Math.PI/3;
      rod(arm,plank,[.362,1.067,0],[2.327,1.067,0],.062);
      rod(arm,m.brass,[1.231,1.067,0],[1.365,1.067,0],.068);
      const npc=competitor(k,{kit:[0x165563,0xc93a14,0x12405b][j%3],trim:0xe6a531,
        skin:[0x975132,0xdb9969,0x683419,0xa86640][j%4],winter:true,helmet:true});
      arm.add(npc.root);npc.root.position.set(1.768,0,-.517);npc.root.rotation.y=-1.571;
      return npc;
    });
    path(deck,rope,[[.447,.337,0],[.47,.049,-.753],[.52,-.176,-1.233],[.52,-.171,-2.412],[.861,.086,-2.964],[1.981,.497,-3.41],[3.051,.919,-3.835]],.06);
    for(const [x,z] of [[.47,-.789],[.809,-2.905]]){
      cylinder(deck,m.iron,x,.025,z,.17,.027);
      ring(deck,m.brass,x,.034,z,.176,.029);
    }
    const paint=mat(0xf8ebc3,.014,.487);
    for(let j=0;j<8;j++){
      const chevron=group(deck);
      chevron.rotation.y=j*Math.PI*.25;
      for(const d of [-1,1])rod(chevron,paint,[2.588+.132*d,.026,-.146],[2.588,.026,.056],.026);
    }
    const warp=mooring(k,rope,.064),fairlead=group(deck,3.081,.939,-3.837);
    ring(fairlead,m.brass,0,0,0,.199,.073).rotation.set(0,1.571,0);
    const bow=group(deck,0,.288,-6.871);
    cylinder(bow,m.wood,0,3.842,0,.134,8.391,.218);
    for(const d of [-1,1]){
      rod(bow,rope,[0,7.276,0],[d*2.462,.085,.744],.043);
      rod(bow,rope,[0,6.893,0],[d*2.487,.131,1.893],.036);
    }
    function draw(s,t){
      const menu=s.mode==="menu";
      const x=1.694*(s.done+s.pull);
      ocean.water(x,0,t);
      ocean.float(hull,x,0,.071,.03,7.364,2.789);
      const yaw=menu?t*.527:s.angle*.367;
      winch.rotation.y=-yaw;
      lock.rotation.z=-.101-s.block*1.938;
      sailors.forEach((npc,j)=>{
        const step=menu?yaw*8.749+j*.112:s.spin*3.153+j*.109;
        const power=menu?1:clamp(Math.abs(s.pace)*.473);
        const h=.843+.041*Math.sin(2*step);
        npc.pose({h,lean:.184+.268*power,turn:.084*j-.183,legsAt:[-1,1].map(d=>{
          const shift=-Math.sin(step)*d,lift=Math.max(0,-Math.cos(step)*d);
          return [.274*shift,.095-h+.173*lift,d*.141,-lift*.394];
        }),armsAt:[-1,1].map(d=>[.518,1.067-h,d*.217])});
      });
      warp.lay(fairlead.getWorldPosition(v()),v(29,.221,-13.231),.721-s.tension*.496);
      const r=menu?Math.max(6.813,6.083/k.camera.aspect):Math.max(8.447,7.689/k.camera.aspect);
      if(menu)k.look(v(x-r*.384,2.37+.336*r,.714*r),v(x,2.705,.146),0,48);
      else k.look(v(x+.056*r,2.294+r*.807,r*.589),v(x,2.515,0),.009*Math.sin(t*1.23),46);
    }
    draw.cursor=(x,y)=>{
      const a=Math.atan2((y-.5)*2.143,x-.5),r=Math.min(1,k.camera.aspect)*.325;
      return [.5+Math.cos(a)*r/k.camera.aspect,.5+Math.sin(a)*r];
    };
    draw.pick=(x,y)=>Math.atan2(y-.5,(x-.5)*k.camera.aspect);
    return draw;
  }
  function flat(c,s){
    c.rotate(s.angle*.367);
    for(let j=0;j<6;j++){
      c.rotate(Math.PI/3);c.fillStyle="#efce81";c.fillRect(0,-.093,4.149,.186);
      c.fillStyle="#ec6131";c.beginPath();c.arc(3.074,-.701,.516,0,7);c.fill();
    }
  }
  return {init,step,event,hud,build,flat,limit:50,shadows:16,mist:[0xbccbcc,21,56],
    summary:s=>"고정 "+s.done+"회 · 미끄러짐 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
