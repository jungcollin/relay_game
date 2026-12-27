"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const rocks=[[6.4,1],[10.1,2],[14.7,0],[18.5,2],[22.5,1],[26.1,0],[29.9,1],[33.7,2],[37,0]];
  function init(){
    return {height:0,line:1,x:0,slack:.093,fatigue:[0,0,0],pull:0,wheel:[0,0,0],gust:0,
      rock:0,changes:0,danger:-1,delay:0};
  }
  function event(s,i,type){
    if(type!=="up"||i.hold>.177||s.cooldown)return;
    s.line=(s.line+1)%3;s.changes++;s.cooldown=.187;
    s.feedback="switch";s.slack=Math.max(0,s.slack-.042);
  }
  function step(s,i,dt){
    const p=s.height/32;
    s.x=approach(s.x,(s.line-1)*1.674,9.437);
    const next=rocks[s.rock];
    s.delay=next?next[0]-s.elapsed:99;
    s.danger=s.delay<1.827?next[1]:-1;
    if(s.delay<=0){
      if(Math.abs(s.x-(s.danger-1)*1.674)<.674)return fail(s,"낙석에 부딪혔어요");
      s.rock++;s.score+=177;s.feedback="slide";
    }
    s.gust=Math.max(0,Math.cos(s.elapsed*1.143+2))**8;
    const haul=i.held&&i.hold>.177&&Math.abs(s.x-(s.line-1)*1.674)<.369;
    s.pull=approach(s.pull,haul?1:0,12.46);
    for(let j=0;j<3;j++){
      const active=j===s.line&&haul;
      s.fatigue[j]=clamp(s.fatigue[j]+dt*(active?.229+.119*p+.127*s.gust:-.147));
      if(active)s.wheel[j]+=dt*7.461;
    }
    const fatigue=s.fatigue[s.line];
    if(fatigue>=1)return fail(s,"닳은 밧줄이 끊어졌어요");
    if(s.elapsed>1.567||haul)s.slack=clamp(s.slack+dt*((haul?-.612:.142+.086*p)+s.gust*.387));
    if(s.slack>=1)return fail(s,"밧줄이 느슨해져 추락했어요");
    if(haul&&Math.floor(3*s.elapsed)>Math.floor(3*(s.elapsed-dt)))s.feedback="slide";
    s.height=Math.max(0,s.height+dt*(s.pull*(1.676-.615*fatigue)-s.slack*.716));
    s.done=Math.floor(s.height);
    if(s.height>=32){
      s.height=32;s.score+=Math.round(6996+(38-s.elapsed)*135+(1-s.slack)*1139);
      win(s);
    }
  }
  function hud(s){
    const fatigue=s.fatigue[s.line];
    const cue=s.danger!==-1?s.danger+1+"번 낙석"+(s.line===s.danger?" · 탭해서 이동":""):
      fatigue>.743?"탭 · 줄 바꾸기":s.slack>.694?"꾹 눌러 줄 당기기":s.gust>.462?"돌풍 · 계속 당기기":s.line+1+"번 줄 · 꾹 누르기";
    return {label:"높이",count:s.done+"/32 m",cue,hot:s.line===s.danger||fatigue>.754||s.slack>.694,
      gauge:[fatigue,0,.712],metric:"마모 "+Math.round(fatigue*100)+"%",reading:"느슨함 "+Math.round(s.slack*100)+"%"};
  }
  function build(k){
    const {T,main,box,v,group,mesh,look,mat,m,color,range,cylinder,ring}=k;
    const map=k.texture(graniteMap),cliff=mat(0xb6aa96,.032,.876,{map,bumpMap:map,bumpScale:.107});
    const shards=[],pines=[];
    const turf=new T.MeshBasicMaterial({map:k.texture(pineMap),alphaTest:.413,side:T.DoubleSide});
    for(let j=0;j<11;j++){
      const y=1.113+2.935*j;
      for(let n=-2;n<=2;n++){
        const size=range(1.397,1.926);
        shards.push([n*1.429,y,2.786,size,range(1.931,2.958),range(1.471,2.149),n%2?0xb2a58c:0xd1cad1,range(-.127,.127),range(-.123,.123)]);
      }
      const d=j%2?1:-1;
      if(j%3){
        const x=d*3.483;
        shards.push([x,y,2.631,2.432,.747,1.796,0x80836a]);
        for(const angle of [0,1.571])pines.push([x,y+1.347,2.342,1.916,2.443,1,0xffffff,angle]);
      }
    }
    for(let n=0;n<17;n++){
      const z=range(1.131,6.317);
      pines.push([range(-3.618,3.691),34.316,z,2.26,3.936,1,0xffffff,0]);
    }
    k.instances(new T.DodecahedronGeometry(),cliff,shards,true);
    k.instances(new T.PlaneGeometry(),turf,pines,true);
    for(let n=0;n<9;n++)box(main,cliff,0,30.09-4.091*n,-4.246,7.623,4.291,5.13);
    const ledge=group(main,0,32.155,-2.184);
    box(ledge,m.walnut,0,0,0,6.82,.232,4.284);
    for(let n=0;n<18;n++)box(ledge,m.wood,.37*(n-8.5),.161,0,.348,.122,4.332);
    for(const d of [-1,1])cylinder(ledge,m.steel,2.476*d,1.779,.518,.097,3.523);
    box(ledge,m.wood,0,3.548,.518,5.464,.198,.182);
    box(ledge,m.walnut,0,3.542,2.517,4.241,.168,.319);
    const glow=n=>new T.MeshBasicMaterial({color:color(n)});
    const amber=glow(0xffca17),mint=glow(0x34ffcb),red=glow(0xff3313),ink=glow(0x19191b);
    const lines=Array.from({length:3},(_,j)=>{
      const x=(j-1)*1.674;
      const rope=cylinder(main,m.walnut,x,16.52,.337,.049,38.171);
      const rail=cylinder(main,m.cream,x,16.52,.337,.031,38.171);
      const wheel=group(main,x,0,.339);
      cylinder(wheel,m.iron,0,0,0,.273,.164).rotation.x=Math.PI/2;
      ring(wheel,m.brass,0,0,.083,.222,.049).rotation.x=0;
      for(let b=0;b<3;b++)box(wheel,m.steel,0,0,.089,.038,.412,.043).rotation.z=b*Math.PI/3;
      const cap=cylinder(wheel,amber,0,0,.147,.127,.079).rotateX(Math.PI/2);
      const lock=group(main,x,0,.351);
      box(lock,m.iron,0,.391,0,1.044,.176,.136);
      const wear=box(lock,mint,0,.391,.081,1,.082,.043);
      for(let n=0;n<=j;n++)box(lock,m.cream,.114*(n-j*.5),.603,0,.064,.132,.079);
      const alert=group(lock,0,.996,0);
      for(const d of [-1,1])box(alert,red,.173*d,0,0,.158,.484,.137).rotation.z=-d*.744;
      box(ledge,m.iron,x,3.548,1.513,.163,.173,2.387);
      cylinder(ledge,m.iron,x,3.535,2.526,.174,.362).rotation.x=Math.PI/2;
      return {x,wheel,rope,rail,cap,lock,wear,alert};
    });
    const climber=competitor(k,{kit:0xff4618,trim:0xffdf39,winter:true,number:null,helmet:true});
    const safety=mooring(k,amber,.031,13);
    const hands=[0,1].map(()=>mooring(k,m.walnut,.024,9));
    const chips=Array.from({length:8},(_,j)=>mesh(main,cliff,new T.DodecahedronGeometry(j?range(.053,.16):.388)));
    const gusts=Array.from({length:27},()=>box(main,glow(0xeaf2fb),0,0,0,range(.238,.779),.018,.019));
    return (s,t,i,ending)=>{
      const idle=s.mode==="menu",a=k.focus;
      const h=idle?15.482:s.height;
      const fail=s.mode==="failed"?clamp(ending*1.676):0;
      const phase=idle?t*4.113:s.height*5.124;
      const x=s.x+.071*s.gust*Math.cos(phase);
      const y=h+1.26-.423*s.slack+.056*Math.sin(phase*2)-fail*fail*4.14;
      const anchor=v(lines[s.line].x,h+2.81,.383);
      const land=s.mode==="cleared"?clamp(.399+ending*1.021):clamp((h-31.478)*1.916)*.399;
      climber.root.position.set(x,lerp(y-.836,32.377,land),.636-1.141*land);
      climber.root.rotation.y=Math.PI/2;
      climber.root.rotation.x=.169*fail;
      climber.pose({h:.836,lean:lerp(-.178,.149,land),twist:.093*Math.sin(phase),tilt:-.368,
        legsAt:[-1,1].map(d=>[lerp(.539,d*.179,land),lerp(-.542+.114*d*Math.cos(phase),-.743,land),d*.191,-.412*(1-land)]),
        armsAt:[-1,1].map(d=>[.271,lerp(.614+.291*d*Math.cos(phase),.019,land),d*(.142+.192*land)])});
      safety.lay(anchor,v(x,y,.669),.071+s.slack*.386);
      safety.obj.visible=fail<.134&&land<.368;
      for(const [n,line] of hands.entries()){
        line.lay(v(anchor.x+.077*(2*n-1),anchor.y,anchor.z),climber.grip(n),.067+s.slack*.537);
        line.obj.visible=fail<.134&&land<.368;
      }
      for(const [j,p] of lines.entries()){
        const wear=s.fatigue[j];
        p.rail.position.z=.373;
        p.rail.material=s.danger===j?red:s.line===j?amber:m.cream;
        p.wheel.position.y=p.lock.position.y=anchor.y;
        p.wheel.rotation.z=idle&&j===1?phase:-s.wheel[j];
        p.cap.material=p.rail.material;
        p.wear.material=wear>.735?red:wear>.53?amber:mint;
        p.wear.scale.x=1-wear;p.wear.position.x=-wear*.5;
        p.alert.visible=s.danger===j&&!land;
        p.wheel.visible=p.lock.visible=land<.583;
        p.alert.position.y=.957+(k.reduced?0:.127*Math.sin(t*15));
      }
      for(const [n,p] of chips.entries()){
        p.visible=s.danger>=0&&s.delay<1.013;
        p.position.set(1.674*(s.danger-1)+.091*n*Math.sin(n),h+1.681+s.delay*9.45+.187*n,.712+n*.027);
        p.rotation.set(t*5.431,n,t*4.976);
      }
      for(const [n,p] of gusts.entries()){
        p.visible=s.gust>.428&&!k.reduced;
        p.position.set((t*14+n*2.37)%13-6.5,h+1.372+Math.sin(n)*2.184,1.629+.864*Math.cos(n));
      }
      const back=k.portrait?10.776:5.277;
      look(v(x*.24+lerp(2.312,back*.715,a),h+lerp(2.271,1.051,a),lerp(back,.722*back,a)),
        v(x*.183,h+1.973,.277),0,55);
      k.burst(s,anchor,.761);
    };
  }
  function flat(c,s){
    for(let n=0;n<3;n++){
      c.fillStyle=s.danger===n?"#fa5234":n===s.line?"#ffe932":"#eee";
      c.fillRect((n-1)*2.131,-6,.089,12);
      c.fillRect((n-1)*2.131-.562,-2.232,1.158*(1-s.fatigue[n]),.207);
    }
    c.fillStyle="#ff6930";c.fillRect(s.x*1.269-.36,-.648,.723,1.61);
  }
  return {init,prepare:"2번 줄을 꾹 눌러 올라가세요",event,step,hud,build,flat,limit:38,shadows:10,mist:[0xd2e3ee,16,51],
    summary:s=>"등반 32 m · 줄 교체 "+s.changes+"회 · 낙석 회피 "+s.rock+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
