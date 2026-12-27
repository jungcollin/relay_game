"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const offsets=[[-.276,.198,-.264,.157,-.179],[.237,-.173,.295,-.251,.208],[-.242,.218,-.181,-.267,.213]];
  const goal=(j,n)=>.446+(2-Math.abs(n-2))*(.121+.024*j)+(n-2)*[0,-.029,.027][j];
  const tol=s=>.067-.009*s.done;
  const delta=(s,n)=>s.heights[n]-goal(Math.min(s.done,2),n);
  function section(j){
    return {heights:offsets[j].map((d,n)=>d+goal(j,n)),index:2,pour:0,puddle:0,pools:[],pouring:false,move:0};
  }
  function init(){return {...section(0),exact:0,attempts:0};}
  function adjust(s,amt){
    const n=s.index,h=s.heights,prev=h[n];
    h[n]=clamp(prev+amt,.073,1.224);
    for(const j of [n-1,n+1])if(j>=0&&j<h.length)h[j]=clamp(h[j]+(prev-h[n])*(.074+s.done*.037),.073,1.224);
    if(Math.abs(h[n]-prev)>.001){
      s.pools[n]=0;
      if(Math.abs(delta(s,n))<=tol(s)&&Math.abs(h[n]-prev-delta(s,n))>tol(s))s.feedback="switch";
    }
  }
  function event(s,i,type){
    const locked=s.move||s.pouring||s.cooldown;
    if(type==="down"||locked)i.grabY=i.y;
    if(locked)return;
    if(type==="down"&&!i.key)s.index=i.hit??clamp(Math.round(2+(i.x-.5)*6.43),0,4);
    if(type==="key")s.index=clamp(s.index+i.ax,0,4);
    if(type==="move"&&i.drag){
      adjust(s,(i.grabY-i.y)*2.637);
      i.grabY=i.y;
    }
  }
  function step(s,i,dt){
    if(s.move){
      s.move=Math.max(0,s.move-dt);
      if(!s.move){
        if(s.done===3){s.score+=Math.round((48-s.elapsed)*52);return win(s);}
        Object.assign(s,section(s.done));
      }
      return;
    }
    if(s.puddle&&!s.pouring){
      s.puddle=Math.max(0,s.puddle-dt);
      if(!s.puddle)return fail(s,"물이 고여 길이 패였어요");
    }
    if(!s.pouring){
      if(s.cooldown)return;
      if(i.ay)adjust(s,-i.ay*dt*.458);
      if(i.held&&!i.drag&&i.hold>.546&&i.hold<.557){
        s.pouring=true;s.pour=0;s.attempts++;s.feedback="slide";
      }
      return;
    }
    s.pour=clamp(s.pour+dt/1.938);
    if(s.pour<1)return;
    s.pouring=false;
    const bias=s.heights.map((h,n)=>delta(s,n));
    const worst=Math.max(...bias.map(Math.abs));
    s.pools=bias.map(d=>d<-tol(s)?-d:0);
    if(worst<=tol(s)){
      s.score+=Math.round(3164-807*worst/tol(s));
      if(worst<tol(s)*.57)s.exact++;
      s.done++;s.move=s.done===3?3.518:1.776;
      tell(s,"배수 통과 "+s.done+"/3","hit",1.44);
    }else if(Math.max(...bias)>.264)return fail(s,"포석이 들떠 빠졌어요");
    else if(s.puddle)return fail(s,"고인 물이 바닥을 파냈어요");
    else{
      s.miss++;s.puddle=12;s.cooldown=.495;
      s.index=bias.findIndex(d=>Math.abs(d)===worst);
      tell(s,"돌 높이를 고치세요","miss",1);
    }
  }
  function hud(s){
    const d=delta(s,s.index),t=tol(s),matched=s.heights.filter((_,n)=>Math.abs(delta(s,n))<=t).length;
    const cue=s.move?"마차 통과":s.pouring?"물길 확인 중":matched===5?"꾹 눌러 물 붓기":
      Math.abs(d)<=t?"다른 돌 선택":d>0?"↓ 돌을 아래로 끌기":"↑ 돌을 위로 끌기";
    return {label:"포장",count:s.done+"/3",cue,hot:!!s.puddle&&!s.pouring,
      metric:s.puddle?"고인 물 "+Math.ceil(s.puddle)+"초":"높이 "+matched+"/5",
      reading:s.pouring?"배수 시험":s.index+1+"번　"+(d>0?"+":"")+Math.round(d*100)+" cm",
      gauge:s.pouring?[s.pour]:[.5+d*1.48,.5-t*1.48,.5+t*1.48]};
  }
  function build(k){
    const {T,main,group,box,mat,look,m,v,color,range}=k;
    const stone=masonry(k),tiles=[0xb1afa4,0x9eafc4,0xbebcbf,0x9a9ea7,0xbeb5a6].map(stone);
    const shops=[],kerbs=[],blocks=[],shades=[],planks=[];
    const cube=new T.BoxGeometry();
    const width=.954,pace=1.638;
    box(main,k.haze(mat(0x73492a)),0,-.829,-11,19,.534,34);
    for(const d of [-1,1]){
      box(main,tiles[3],d*4.592,-.238,-11,3.46,1.165,33);
      for(let j=-2;j<26;j++){
        kerbs.push([d*2.798,.096,j*1.167,.357,.829,1.152,j%2?0xddd2b7:0x958976]);
        for(let n=0;n<5;n++)planks.push([d*2.497,.176,j*1.167+.229*n,.28,.056,.067]);
      }
      for(let j=0;j<6;j++){
        const z=j*5.334+1.562;
        shops.push([d*7.431,.326,z,4.956,range(3.854,7.651),4.202,-d*1.571]);
        if(j%2===0)continue;
        for(let n=-5;n<=5;n++)shades.push([d*4.546,2.937,z+n*.321,1.934,.089,.324,n%2?0xfff3d5:j===1?0xb72217:0x117268,0,d*.389]);
        for(const h of [-1,1])planks.push([d*3.755,1.483,z+h*1.618,.079,2.477,.085]);
      }
    }
    shops.push([-2.977,.323,19.267,4.594,6.71,5.831,.327],[3.615,.312,21.643,5.889,8.628,4.918,-.288]);
    village(k,shops);
    const tower=group(main,0,0,-17.339);
    box(tower,tiles[1],0,5.219,0,2.718,10.427,2.731,.051);
    box(tower,m.wood,0,10.458,0,3.261,.283,3.177);
    k.cylinder(tower,m.ruby,0,12.179,0,.074,3.242,2.467,4).rotation.y=Math.PI*.25;
    k.cylinder(tower,m.cream,0,8.172,1.413,.986,.166).rotation.x=Math.PI/2;
    k.ring(tower,m.brass,0,8.172,1.529,.948,.082).rotation.x=0;
    box(tower,m.iron,.232,8.271,1.54,.677,.124,.081).rotation.z=.481;
    box(tower,m.iron,-.141,8.478,1.557,.122,.841,.078).rotation.z=.393;
    k.instances(cube,k.haze(mat(0xffffff)),kerbs,true);
    k.instances(cube,k.haze(mat(0xffffff)),shades,true);
    k.instances(cube,k.haze(m.iron),planks);
    for(let j=6;j<39;j++)for(let n=0;n<5;n++){
      const h=goal(2,n)+range(-.033,.013);
      blocks.push([(n-2)*width,h-.674,j*.801-.323,.939,1.339,.788,tiles[(j+n)%5].color]);
    }
    k.instances(cube,k.haze(stone(0xffffff)),blocks,true);
    const runout=[];
    for(let j=0;j<9;j++)for(let n=0;n<5;n++)
      runout.push([(n-2)*width,goal(0,n)-.664,-1.221-.81*j,.932,1.335,.794,tiles[(j+n)%5].color]);
    const road=k.instances(cube,stone(0xffffff),runout);
    const wagon=group(),horse=harnessHorse(k),cart=farmCart(k,0xa83c19,3);
    wagon.add(cart.body,horse.body);
    horse.body.rotation.y=-Math.PI/2;
    horse.body.position.set(0,.093,2.431);
    for(const d of [-1,1])box(wagon,m.wood,d*.418,.883,1.773,.062,.075,2.467);
    wagon.scale.setScalar(.829);
    const lamp=c=>new T.MeshBasicMaterial({color:color(c)});
    const gold=lamp(0xffc842),good=lamp(0x68ffc5),red=lamp(0xff6234);
    const water=mat(0x159fef,.215,.096,{transparent:true,opacity:.827});
    const guide=group(),dots=[],bays=[],targets=[];
    const rows=Array.from({length:3},(_,j)=>Array.from({length:5},(_,n)=>{
      const p=group(main,(n-2)*width,0,-j*pace);
      for(let b=0;b<2;b++)box(p,tiles[(3*j+n+b)%5],0,-.619,b*.809-.407,.934,1.24,.799,.043);
      const led=box(p,good,0,-.086,.816,.652,.046,.031);
      const pool=k.oval(p,water,0,.01,0,.444,.073,.699);
      return {p,led,pool};
    }));
    for(let n=0;n<5;n++){
      const x=(n-2)*width;
      const rail=group(guide,x,0,.852);
      for(let j=-2;j<=2;j++)box(rail,gold,.179*j,0,0,.113,.036,.039);
      dots.push(rail);
      const rim=group(guide,x,0,0);
      for(const d of [-1,1]){
        box(rim,gold,d*.443,0,0,.032,.042,1.544);
        box(rim,gold,0,0,d*.776,.915,.042,.041);
      }
      bays.push(rim);targets.push(v(x,.489,0));
    }
    const bucket=pail(k,water,true);
    bucket.body.scale.setScalar(2.431);
    const jet=k.cylinder(guide,water,0,1.258,0,.071,1,.104);
    const foam=lamp(0x95eeff);
    const droplet=new T.IcosahedronGeometry(.052);
    const drops=Array.from({length:74},(_,n)=>k.mesh(guide,n%2?water:foam,droplet));
    function draw(s,t,i,ending){
      const idle=s.mode==="menu",a=k.focus;
      const current=s.done-(s.move||s.done===3?1:0);
      const advance=s.move?clamp(1-s.move/1.776):0;
      const row=current===2?current:current+advance*advance*(3-2*advance);
      const z=-row*pace;
      road.visible=s.done===3;
      guide.position.z=-pace*current;
      guide.visible=!s.move&&s.done<3;
      for(const [j,cells] of rows.entries()){
        for(const [n,{p,led,pool}] of cells.entries()){
          const work=j===current;
          p.visible=s.done===3||j>=current&&!(s.move&&current<2&&advance>.597&&work);
          p.position.y=idle?goal(j,n)+.132*Math.cos(3.141*n):work?s.heights[n]:goal(j,n)+offsets[j][n];
          if(s.mode==="failed"&&s.index===n&&work)p.position.y-=.784*clamp(ending*2);
          led.visible=work&&!s.move&&!idle;
          const gap=delta(s,n);
          led.material=Math.abs(gap)<=tol(s)?good:red;
          pool.visible=work&&((s.pouring&&s.pour>.413&&gap<-tol(s))||s.pools[n]>0)&&!s.move;
          if(!work)continue;
          dots[n].position.y=goal(j,n);
          bays[n].visible=n===s.index&&!s.pouring&&!idle;
          bays[n].position.y=p.position.y+.014;
          targets[n].set(p.position.x,p.position.y,p.position.z);
        }
      }
      const q=idle?.528:s.pour;
      const angle=idle?1:clamp(Math.sin(Math.PI*q)*1.478);
      bucket.body.visible=jet.visible=s.pouring||idle;
      bucket.body.position.set(1.289-.493*angle,1.839+(1-angle)*.983,guide.position.z+.127);
      bucket.body.rotation.z=angle*1.502;
      bucket.fill(1-q,-angle*.69);
      jet.scale.y=1.787-s.heights[2];jet.position.y=(1.787+s.heights[2])*.5;
      jet.visible=jet.visible&&angle>.913&&q<.839;
      for(const [n,drop] of drops.entries()){
        const u=(q*1.976+n*.317)%.997;
        drop.visible=(idle||s.pouring)&&q>.194+.176*u&&q<.805+.196*u;
        const d=n%2?1:-1,h=Math.min(2,Math.floor(2.886*u));
        const height=s.heights[2+d*h];
        drop.position.set(d*2.661*u,height+.097+.117*Math.sin(Math.PI*4*u)-clamp(u-.846)*2.1,.546*Math.sin(n));
      }
      const travel=s.done===3?9.138*clamp(1-s.move/3.518):0;
      wagon.position.set(.057,.612,-9.691+travel);
      horse.trot(t,travel);cart.roll(-travel);
      const back=k.portrait?10.963:4.394;
      const cross=s.done===3?clamp(1-s.move/2.977):0;
      look(v(lerp(1.796*cross,3.45,a),lerp(k.portrait?3.219:2.321,3.348,a)+cross*.731,z+lerp(back,back*.836,a)+cross*5.623),
        v(0,lerp(.853,1.139,a),z-.287+cross*3.132),0,54);
      k.burst(s,v(0,1.025,z),.667);
    }
    let from;
    draw.cursor=(x,y,s,i)=>{
      if(!i.held)from=k.screen(targets[clamp(Math.round(2+(x-.5)*6.43),0,4)]);
      return [from[0],from[1]+(i.held?y-i.startY:0)];
    };
    draw.pick=x=>{
      const dist=targets.map(p=>Math.abs(p.clone().project(k.camera).x-(2*x-1)));
      return dist.indexOf(Math.min(...dist));
    };
    return draw;
  }
  function flat(c,s){
    for(let n=0;n<5;n++){
      const x=(n-2)*1.391;
      c.fillStyle=n===s.index?"#c9c7a9":"#948882";
      c.fillRect(x-.674,2.42,1.342,-s.heights[n]*4);
      c.fillStyle="#ffcc33";c.fillRect(x-.641,2.42-goal(Math.min(2,s.done),n)*4,1.282,.094);
      if(s.pouring||s.pools[n]){c.fillStyle="#658eff";c.fillRect(x-.581,2.42-s.heights[n]*4,1.172,-.143);}
    }
  }
  return {init,event,step,hud,build,flat,goal,limit:48,shadows:11,mist:[0xead5b2,18,39],
    summary:s=>"배수 3구간 · 정밀 시공 "+s.exact+"곳 · 물 시험 "+s.attempts+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
