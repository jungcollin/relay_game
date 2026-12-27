"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const threshold=.3;
  function begin(s){
    s.phaseName="signal";s.age=-.569;s.index=0;s.signal="";s.answer="";
    s.lit=false;s.pressed=false;s.length=0;
    for(let j=0;j<3+s.done;j++){
      s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
      s.signal+=s.seed>.5*4294967296?"━":"●";
    }
    if(!s.signal.includes("━"))s.signal="━"+s.signal.slice(1);
    if(!s.signal.includes("●"))s.signal=s.signal.slice(0,-1)+"●";
  }
  function init(seed=Math.floor(Math.random()*4294967296)){
    const s={done:0,seed};begin(s);return s;
  }
  function event(s,i,type){
    if(s.phaseName!=="reply")return;
    if(type==="down"){s.pressed=true;s.length=0;s.feedback="switch";}
    if(type!=="up"||!s.pressed)return;
    s.pressed=false;s.lit=false;
    s.length=i.hold;
    s.answer+=i.hold+1e-8>=threshold?"━":"●";
    s.age=0;
    if(s.answer.length!==s.signal.length)return;
    s.phaseName="judge";
    if(s.answer===s.signal){
      s.score+=385*s.answer.length;s.done++;
      tell(s,"일치 · "+s.done+" / 5","ok",.892);
      if(s.done===5)win(s);
    }else{
      s.miss++;tell(s,"순서가 달라요","miss",.942);
      if(s.miss===3)fail(s,"신호가 세 번 어긋났어요");
    }
  }
  function step(s,i,dt){
    s.age+=dt;
    if(s.phaseName==="judge"){
      if(s.age>=1.035)begin(s);
      return;
    }
    if(s.phaseName==="reply"){
      if(!i.held)s.pressed=false;
      s.lit=s.pressed;
      if(s.pressed)s.length=i.hold;
      return;
    }
    const length=s.signal[s.index]==="━"?.807:.269;
    const on=s.age>=0&&s.age<length;
    if(on&&!s.lit)s.feedback="switch";
    s.lit=on;
    if(s.age>=length+.324){
      s.age=0;s.index++;
      if(s.index===s.signal.length){
        s.phaseName="reply";s.feedback="ok";
      }
    }
  }
  function hud(s){
    const watch=s.phaseName==="signal",reply=s.phaseName==="reply";
    const cue=watch?"기억하기 · "+(s.index+1)+" / "+s.signal.length:
      reply?"탭은 점 · 꾹 누르면 선　"+(s.answer.length+1)+" / "+s.signal.length:"수신 확인";
    const code=watch?s.lit?s.age>=threshold?"━":"●":"":s.answer;
    return {label:"답신 성공",count:s.done+" / 5",cue,hot:reply,
      gauge:reply?[clamp(s.length/.772),threshold/.772,1]:[1-s.miss/3],
      metric:watch?"등대 신호 "+code:reply?(s.pressed?(s.length>=threshold?"선 ━":"점 ●"):s.answer||"점 · 선"):s.answer,
      reading:"오류 "+s.miss+" / 3"};
  }
  function build(k){
    const {T,main,v,m,mesh,mat,box,group,cylinder,oval,ring,range,rod}=k;
    const sea=swells(k,{hue:0x16364e,chop:.214,pace:.571,gloss:.249});
    const red=mat(0xb52714,.044,.662,{bumpMap:m.leather.bumpMap,bumpScale:.036});
    const white=mat(0xf8ebd4,.027,.732,{bumpMap:m.leather.bumpMap,bumpScale:.053});
    const charcoal=mat(0x132232,.258,.289);
    const reef=[],grass=[];
    for(let j=0;j<109;j++){
      const a=range(0,6.284),r=range(.628,8.421);
      const x=r*Math.cos(a),z=r*Math.sin(a)*.766;
      const y=2.975-r*.394+range(-.473,.421);
      const h=range(.618,2.126);
      reef.push([x,y-h*.716,z,h*1.312,h*1.05,h*1.41,[0x536472,0x514955,0x394256][j%3],j,.23]);
      if(j%4)grass.push([x,y+h*.191,z,h*1.062,.182,h*1.298,j%2?0x627147:0x5e7454,j,.12]);
    }
    k.instances(new T.DodecahedronGeometry(1,0),mat(0xfffff4,.093,.784),reef,true);
    k.instances(new T.DodecahedronGeometry(1,0),mat(0xffffee),grass);
    oval(main,mat(0x303c42,.087,.768,{bumpMap:m.leather.bumpMap,bumpScale:.143}),0,-.651,0,7.05,3.087,5.054);
    const tower=group(main,0,2.624,0);
    for(let j=0;j<6;j++){
      const w=1.491-j*.095;
      cylinder(tower,j===2||j===5?red:white,0,j*1.079+.536,0,w-.095,1.084,w,30);
      if(j===0||j===5)cylinder(tower,charcoal,0,j*1.076,0,w+.052,.113);
      const a=.84*Math.sin(j*1.781);
      const ledge=group(tower,0,j*1.074+.466,0);
      ledge.rotation.y=a;
      if(j===0){
        box(ledge,charcoal,0,.132,w,.683,1.471,.124,.051);
        box(ledge,red,0,.114,w+.066,.526,1.323,.074);
        oval(ledge,m.brass,.152,.116,w+.117,.035);
      }else{
        box(ledge,charcoal,0,0,w,.328,.504,.098,.046);
        box(ledge,m.brass,0,0,w+.06,.241,.381,.044);
        box(ledge,m.iron,0,0,w+.091,.033,.429,.048);
      }
    }
    const room=group(tower,0,6.515,0);
    cylinder(room,charcoal,0,0,0,1.603,.238,1.237);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6,x=Math.sin(a),z=Math.cos(a);
      cylinder(room,m.iron,x*1.43,.421,z*1.43,.028,.746);
      if(j%2)cylinder(room,charcoal,x*.833,.938,z*.833,.061,1.873);
    }
    for(const y of [.457,.812])ring(room,charcoal,0,y,0,1.43,.038);
    cylinder(room,red,0,1.846,0,1.154,.18);
    cylinder(room,red,0,2.314,0,.188,.871,1.259);
    cylinder(room,m.iron,0,3.067,0,.035,1.134);
    oval(room,m.brass,0,2.774,0,.186);
    const lens=new T.MeshBasicMaterial({color:0x31516b});
    oval(room,lens,0,.941,0,.671,.843,.671);
    for(let j=-4;j<=4;j++)ring(room,m.brass,0,.935+j*.151,0,.689,.017);
    const glow=new T.PointLight(0xffb749,1.1,10.62);room.add(glow);glow.position.set(0,1,.263);
    const c=document.createElement("canvas");c.width=c.height=256;
    const g=c.getContext("2d");
    const ray=g.createRadialGradient(128,128,0,128,128,128);
    for(const [p,a] of [[0,1],[.14,.974],[.27,.651],[.591,.177],[1,0]])
      ray.addColorStop(p,"rgba(255,204,99,"+a+")");
    g.fillStyle=ray;g.fillRect(0,0,256,256);
    const bloom=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthWrite:false,
      blending:T.AdditiveBlending,transparent:true}));
    room.add(bloom);bloom.position.set(0,.967,1.071);bloom.scale.set(5.812,5.812,1);
    const light=group(room,0,.942,0);
    const beam=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
      vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 st;void main(){
        float strength=pow(st.y,1.82)*.149;
        gl_FragColor=vec4(1.,.821,.493,strength);
      }`});
    const cone=mesh(light,beam,new T.CylinderGeometry(.461,4.82,32,24,1,true),0,0,16);
    cone.rotation.x=-Math.PI/2;
    const cottage=group(main,-2.676,2.079,.373);
    box(cottage,white,0,.784,0,2.776,1.857,2.045);
    const windows=new T.MeshBasicMaterial({color:0xf7ad57});
    for(const d of [-1,1]){
      const roof=box(cottage,red,0,1.984,d*.621,3.115,.191,1.591);roof.rotation.x=d*.516;
      box(cottage,charcoal,d*.714,.781,1.036,.713,.863,.076);
      box(cottage,windows,d*.714,.781,1.089,.51,.647,.05);
      box(cottage,m.iron,d*.714,.781,1.134,.081,.661,.05);
    }
    cylinder(cottage,m.iron,-.875,2.341,-.238,.148,1.763);
    const fence=group(main,2.036,2.372,1.346);
    railing(k,fence,[[-.877,.105,0],[0,0,0],[1.014,-.462,0],[2.164,-.513,0]],.584);
    const pier=group(main,0,0,11.419);
    for(let j=-4;j<=4;j++)box(pier,j%3?m.wood:m.walnut,j*.328,.712,0,.317,.19,4.617);
    for(const d of [-1,1])for(let j=-1;j<=1;j++)cylinder(pier,m.walnut,1.382*d,.357,j*2.121,.112,1.873);
    const sender=group(pier,0,1.26,-1.417);
    cylinder(sender,m.brass,0,0,0,.357,.922);
    cylinder(sender,charcoal,0,.464,0,.546,.136);
    const reply=new T.MeshBasicMaterial({color:0x23415d});
    cylinder(sender,reply,0,.92,0,.363,.861);
    for(let j=0;j<6;j++)cylinder(sender,m.iron,Math.sin(j*1.047)*.427,.94,Math.cos(j*1.047)*.427,.022,1.049);
    cylinder(sender,m.brass,0,1.456,0,.139,.326,.547);
    const beacon=bloom.clone();beacon.scale.set(3.927,3.927,1);
    sender.add(beacon);beacon.position.set(0,.913,.512);
    return (s,t)=>{
      const menu=s.mode==="menu",watch=s.phaseName==="signal";
      const incoming=menu||watch&&s.lit;
      const outgoing=!watch&&s.lit;
      sea.water(0,-6,t);
      bloom.visible=cone.visible=incoming;beacon.visible=outgoing;
      pier.position.set(k.portrait?0:6.376,0,k.portrait?11.419:6.811);
      light.rotation.y=menu?1.718+.162*Math.sin(t):-.954;
      lens.color.set(incoming?0xfff8d4:0x163253);
      reply.color.set(outgoing?0x5df8e7:0x193653);
      glow.intensity=incoming?3.169:.019;
      const dist=Math.max(menu?20.19:18.283,(menu?13.039:11.421)/k.camera.aspect);
      k.look(v(menu?dist*.673:dist*.106,6.114+(k.reduced?0:.157*Math.sin(t*.719)),dist*(menu?.712:1)),v(-.193,6.153,0),0,49);
      k.burst(s,v(0,10.183,.791),.711);
    };
  }
  function flat(c,s){
    c.fillStyle="#122036";c.fillRect(-14,-9,28,18);
    for(let j=0;j<5;j++){
      c.fillStyle=j%2?"#ba3411":"#ffedca";c.fillRect(-1.284+.083*j,3-j*1.426,2.568-.166*j,1.426);
    }
    c.fillStyle=s.lit||s.mode==="menu"?"#ffda64":"#46556d";c.beginPath();c.arc(0,-4,1.416,0,Math.PI*2);c.fill();
  }
  return {init,step,event,hud,build,flat,limit:112,shadows:14,night:true,mist:[0xa7c2d6,24,92],horizon:.625,
    summary:s=>"다섯 단계 수신 · 오류 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
