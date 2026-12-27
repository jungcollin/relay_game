"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const strokes=[
    [[1.719,-2.153],[2.12,-2.004],[2.612,-1.698]],
    [[1.148,-.986],[1.594,-1.053],[2.245,-1.171],[2.214,-.403],[2.24,.612],[2.258,1.764],[2.117,2.001],[1.62,1.632]],
    [[.351,-.018],[.962,-.081],[1.533,-.21],[1.184,.671],[.402,1.38]],
    [[3.794,-1.027],[3.039,-.366],[2.412,-.028]],
    [[2.219,-.541],[2.699,.378],[3.15,.903],[3.641,1.242],[4.201,1.404]]
  ];
  function init(){return {x:-1.564,y:0,water:.324,pigment:.061,turns:0,crack:0,thin:0,angle:0,drops:0,
    writing:false,knot:0,lift:false,guide:0,drop:0};}
  const density=s=>s.pigment/(s.pigment+s.water);
  const ready=s=>s.pigment>.492&&inside(density(s),[.564,.751]);
  function dip(s){
    if(s.writing||s.drop>.275)return;
    s.water=clamp(s.water+.217);s.drops++;s.drop=.438;s.feedback="switch";
  }
  function grind(s,delta){
    const u=Math.abs(delta)/(2*Math.PI);
    s.turns+=u;
    s.pigment=clamp(s.pigment+u*.121);
    s.water=clamp(s.water-u*.104);
    if(s.water<.081)s.crack+=u*.901;
  }
  function finish(s){
    if(!ready(s))return;
    s.writing=true;s.x=strokes[0][0][0];s.y=strokes[0][0][1];
    s.score=1007+Math.round((.24-Math.abs(density(s)-.657))*1132);
    tell(s,"점도 맞음 · 종이에 쓰세요","ok",.766);
  }
  function mark(s,x,y){
    if(s.lift||s.cooldown)return;
    s.x=x;s.y=y;
    const path=strokes[s.done],[a,b]=path[s.knot];
    if(Math.hypot(x-a,y-b)>.537)return;
    s.knot++;s.feedback="slide";
    if(s.knot<path.length)return;
    s.lift=true;s.knot=0;s.done++;s.score+=556;
    if(s.done===5){s.score+=Math.round((46-s.elapsed)*49);return win(s);}
    tell(s,"한 획 완성 · 붓 떼기","ok",.489);
  }
  function event(s,i,type){
    const [x,y]=i.hit||[(i.x-.5)*11.225,(i.y-.5)*24.292];
    if(s.writing){
      if(type==="up")s.lift=false;
      else if((type==="down"||type==="move")&&!i.key)mark(s,x,y);
      return;
    }
    const a=Math.atan2(y,x+2.791);
    if(type==="up"){
      if(!i.drag)dip(s);
      finish(s);return;
    }
    if(type==="move"&&inside(Math.hypot(x+2.791,y),[.429,2.638])){
      const delta=a-s.angle;
      grind(s,clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-1.217,1.217));
    }
    s.angle=a;
  }
  function step(s,i,dt){
    s.drop=Math.max(0,s.drop-dt);
    if(s.writing){
      if(i.ay>0&&!s.lift){
        s.guide+=dt;
        if(s.guide>.256){
          const xy=strokes[s.done][s.knot];
          mark(s,...xy);s.guide=0;
        }
      }else if(!i.held&&!i.ay){s.lift=false;s.guide=0;}
      return;
    }
    if(i.ax){
      s.angle+=i.ax*dt*5.177;grind(s,dt*5.177);
    }else if(!i.held)finish(s);
    s.water=clamp(s.water-dt*.004);
    s.thin=clamp(s.thin+dt*(s.water>.913?1.327:-.526));
    s.crack=clamp(s.crack+dt*(s.water<.043?.314:-.089));
    if(s.thin===1)fail(s,"먹물이 너무 묽어졌어요");
    if(s.crack===1)fail(s,"마른 먹이 갈라졌어요");
  }
  function hud(s){
    const v=density(s);
    return {label:s.writing?"획":"먹갈기",count:s.writing?s.done+" / 5":s.turns.toFixed(1)+" 바퀴",
      metric:s.writing?"길 영 · 永":"먹의 농도",reading:s.writing?"다섯 획":"물 "+Math.round(s.water*100)+"%",
      gauge:s.writing?[s.done/5]:[v,.564,.751],hot:s.water<.104||s.thin>.514,
      cue:s.writing?s.lift?"붓을 떼세요":"종이의 점을 이으세요":ready(s)?"손을 떼어 쓰기":s.water<.16||v>.751?"탭해 물 보충":"벼루에서 원을 그리세요"};
  }
  function build(k){
    const {T,main,m,v,mat,metal,group,box,cylinder,oval}=k;
    const stone=mat(0x26303a,.206,.617,{bumpMap:m.iron.bumpMap,bumpScale:.05});
    const pool=mat(0x161f2d,.163,.154),gold=metal(0xc69448);
    const black=mat(0x12121c,.067,.88);
    const light=new T.MeshBasicMaterial({color:0xffb31c});
    const pale=new T.MeshBasicMaterial({color:0xe0ffe2});
    box(main,m.walnut,0,0,-.91,41,34,.861);
    box(main,mat(0x315456),.188,0,-.368,11.859,8.674,.081);
    for(const d of [-1,1])box(main,m.brass,0,4.054*d,-.279,11.842,.029,.021);
    const block=group(main,-2.791,0,0);
    box(block,stone,0,0,-.067,4.566,4.604,.58,.346);
    bezel(k,block,0,0,.246,2.046,.137,stone);
    bezel(k,block,0,0,.332,2.041,.035,gold);
    const ink=dialPlate(k,block,0,0,.274,1.937,.062,pool);
    const wake=bezel(k,block,0,0,.342,1.191,.021,m.steel,3.539);
    const stick=group(block);
    box(stick,black,0,0,.953,.487,.333,2.182,.074);
    for(let j=0;j<3;j++)box(stick,gold,0,-.174,.625+.516*j,.312,.056,.031);
    stick.rotation.set(-.694,.379,.126);
    const cup=group(main,-3.279,3.083,0);
    dialPlate(k,cup,0,0,.126,.669,.596,m.enamel);
    bezel(k,cup,0,0,.438,.663,.033,gold);
    dialPlate(k,cup,0,0,.443,.591,.032,mat(0x95cbd9,.059,.07));
    const drop=oval(main,pale,0,0,0,.096,.146,.096);
    const paper=mat(0xfbf0d1,.019,.96,{bumpMap:m.wood.bumpMap,bumpScale:.016});
    box(main,paper,2.333,0,-.174,4.923,6.386,.113);
    for(const d of [-1,1]){
      const roller=cylinder(main,m.wood,2.333,3.211*d,-.073,.119,5.498);
      roller.rotation.z=1.571;
      for(const end of [-1,1])oval(main,m.brass,2.333+2.697*end,3.212*d,-.073,.134);
    }
    const brush=group();
    cylinder(brush,black,0,.25,.082,.151,.506,.018);
    cylinder(brush,m.cream,0,.569,.082,.125,.161,.159);
    cylinder(brush,m.walnut,0,1.915,.084,.106,2.644,.108);
    for(let i=0;i<3;i++)cylinder(brush,gold,0,.74+.127*i,.084,.114,.039);
    const seal=box(main,m.ruby,4.062,-2.287,-.073,.384,.476,.032);
    box(seal,paper,0,0,.037,.065,.287,.012);
    const lightInk=mat(0xa58062,.056,.946);
    const scripts=strokes.map((path,n)=>path.map(([x,y],j)=>{
      const [px,py]=path[Math.max(0,j-1)];
      const w=.254+.132*Math.cos(1.171*j+n);
      const g=group(main,x,-y,-.049);
      oval(g,black,0,0,0,w/2,w*.554,.015);
      if(j>0){
        const r=.126+.053*Math.sin(n+1.213*j);
        const dx=x-px,dy=py-y;
        const end=.621*r;
        const seg=cylinder(g,black,-dx/2,-dy/2,0,j===path.length-1?end:r,Math.hypot(dx,dy)+.109,r*1.292,12);
        seg.rotation.z=-Math.atan2(dx,dy);
        seg.scale.z=.176;
      }
      return g;
    }));
    const cursor=bezel(k,main,0,0,.041,.292,.044,light);
    const aim=oval(main,light,0,0,.063,.113);
    let width,height;
    function draw(s,t){
      const idle=s.mode==="menu",age=k.reduced?0:t;
      height=Math.max(11.317,11.225/k.camera.aspect);width=height*k.camera.aspect;
      const z=height*.5/Math.tan(Math.PI/8);
      k.look(v(idle?-z*.221:0,idle?-z*.456:0,z),v(0,0,0),0,45);
      stick.position.set(1.224*Math.cos(s.angle),-1.224*Math.sin(s.angle),.392);
      wake.rotation.z=-s.angle;
      ink.material.color.copy(k.color(0x809b9b)).lerp(k.color(0x05040a),idle?1:clamp(density(s)*1.486));
      ink.scale.x=ink.scale.y=.547+.438*clamp(1.381*s.water);
      drop.visible=!!s.drop;
      drop.position.set(-2.883-s.drop,6.514*s.drop,.513);
      seal.visible=idle||s.done===5;
      brush.visible=s.done<5;
      if(!s.writing)brush.position.set(-4.115,-3.189,.039);
      else brush.position.set(clamp(s.x,-.15,4.882),-clamp(s.y,-3,3),.098);
      brush.rotation.set(.358,0,s.writing?-.727:-1.462);
      scripts.forEach((path,j)=>path.forEach((stroke,n)=>{
        const written=idle||s.done>j||s.done===j&&n<s.knot;
        stroke.visible=written||s.writing&&j===s.done;
        for(const part of stroke.children)part.material=written?black:lightInk;
      }));
      if(s.writing&&s.done<5){
        const [x,y]=strokes[s.done][s.knot];
        cursor.position.set(x,-y,.129);aim.position.set(x,-y,.112);
        cursor.material=s.lift?pale:light;
        cursor.scale.setScalar(1+.146*Math.sin(age*7));
      }
      cursor.visible=aim.visible=s.writing&&s.done<5;
      k.burst(s,brush.position,.237);
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*11.225/width,.5+(y-.5)*24.292/height];
    draw.pick=(x,y)=>[(x-.5)*width,(y-.5)*height];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*11.225,(.5-y)*24.292];
  function flat(c,s){
    c.fillStyle="#252834";c.beginPath();c.arc(-2.791,0,2.056,0,6.284);c.fill();
    c.fillStyle="#ffe6aa";c.fillRect(-.224,-2.877,5.04,5.75);
    c.fillStyle="#2b172b";c.lineWidth=.185;c.strokeStyle="#171723";
    strokes.forEach((path,j)=>{
      c.beginPath();
      path.forEach(([x,y],i)=>{if(j<s.done||j===s.done&&i<s.knot)c.lineTo(x,y);});
      c.stroke();
    });
    const p=s.writing&&s.done<5?strokes[s.done][s.knot]:[-2.791+1.244*Math.cos(s.angle),1.244*Math.sin(s.angle)];
    c.fillStyle="#ee9d11";c.beginPath();c.arc(...p,.268,0,6.283);c.fill();
  }
  return {init,step,hud,event,build,flat,ready,density,strokes,limit:46,pickFlat:(x,y)=>[x,-y],shadows:9,
    summary:s=>"먹갈기 "+s.turns.toFixed(1)+"바퀴 · 물 "+s.drops+"방울"};
})();
if(typeof module!=="undefined")module.exports=game;
