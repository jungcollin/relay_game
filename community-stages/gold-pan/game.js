"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  function init(){
    return {x:0,force:0,slide:0,dir:0,anchor:0,age:0,sediment:1,load:3,batch:0,kept:3,
      hold:0,streak:0,best:0,pour:0,depart:-1,toss:0,side:0,shakes:0};
  }
  function band(s){
    const fine=s.sediment<.467;
    const start=(fine?.386:.271)+.027*Math.min(3,s.batch);
    return [start,start+.356-.028*Math.min(3,s.batch)];
  }
  function shake(s,d){
    if(s.pour)return;
    const [lo,hi]=band(s);
    const fast=s.dir&&s.age<lo;
    const good=s.dir===-d&&s.age>=lo&&s.age<=hi;
    s.force=d*6.255;s.shakes++;
    if(fast||s.dir===d&&s.age<hi){
      s.streak=0;s.kept--;s.miss++;s.toss=1;s.depart=s.kept;s.side=d;
      if(s.miss>=5)return fail(s,"금을 다섯 알 흘렸어요");
      tell(s,"금 유실 · 천천히","miss",.387);
    }else if(good){
      s.streak++;s.best=Math.max(s.best,s.streak);
      s.sediment=clamp(s.sediment-(.079+Math.min(4,s.streak)*.005));
      s.score+=Math.round(166-Math.abs(s.age-(lo+hi)*.5)*342);
      s.feedback="slide";s.hold=1;
    }else if(s.dir){
      s.streak=0;tell(s,"박자 다시 맞추기","switch",.289);
    }
    s.age=0;s.dir=d;
    if(s.sediment<=0||s.kept===0){
      s.done+=s.kept;s.score+=s.kept*513;
      s.pour=1.173;
      if(s.done>=10)return win(s);
      tell(s,s.kept?"채취 "+s.kept+"알":"다음 팬","ok",.81);
    }
  }
  function event(s,i,type){
    if(type==="down")s.anchor=i.x;
    if(type==="key"&&i.ax)shake(s,i.ax);
    if(type==="move"&&Math.abs(i.x-s.anchor)>.122){
      const sign=Math.sign(i.x-s.anchor);
      s.anchor=i.x;
      if(sign!==s.dir||s.age>.98)shake(s,sign);
    }
  }
  function step(s,i,dt){
    s.toss=clamp(s.toss-dt*1.727);s.hold=clamp(s.hold-dt*2.564);
    s.force+=dt*(-47.326*s.x-9.116*s.force);
    s.x+=dt*s.force;
    s.slide=approach(s.slide,-s.x*.866,8.111);
    if(s.pour){
      s.pour=Math.max(0,s.pour-dt);
      if(!s.pour){
        s.batch++;s.sediment=1;
        s.kept=s.load=[3,4,3,5][s.batch%4];s.dir=0;s.streak=0;
      }
    }else s.age+=dt;
  }
  function hud(s){
    const [lo,hi]=band(s),ready=s.dir&&s.age>=lo&&s.age<=hi;
    const cue=s.pour?"새 자갈 받기":!s.dir?"옆으로 밀기":ready?s.dir<0?"오른쪽으로 밀기 →":"← 왼쪽으로 밀기":
      s.age>hi?"다시 옆으로":"모래 "+Math.ceil(s.sediment*100)+"%";
    return {label:"사금",count:s.done+" / 10",metric:"남은 금 "+s.kept+"알",reading:"유실 "+s.miss+"/5",
      cue,hot:!!ready,gauge:[s.dir?clamp(s.age):0,lo,hi]};
  }
  function build(k){
    const {T,v,m,mat,group,mesh,main,oval,cylinder,box,ring,range,lathe}=k;
    const river=swells(k,{hue:0x155153,chop:.129,opacity:.713,flow:-1.716,pace:.796});
    const pan=group(),dirt=group(pan);
    const rock=k.texture(graniteMap),fine=k.texture(sandMap);
    const stone=mat(0x8d9391,.087,.61,{map:rock,bumpMap:rock,bumpScale:.063});
    const shoal=[],bank=[];
    for(let j=0;j<621;j++){
      const r=range(.113,.723);
      shoal.push([range(-6,6),-.684,range(-12,12),r*1.33,r*.718,r*1.437,j%3?0xdcb389:0xa1bcb9,j]);
    }
    k.instances(new T.IcosahedronGeometry(1,1),stone,shoal);
    box(main,stone,0,-1.423,-1,64,1.163,50);
    for(let j=0;j<219;j++){
      const d=j%2?1:-1,r=range(.09,.73);
      bank.push([d*range(3.471,10),range(-.327,.087),range(-9,7),r,r*.63,r*1.281,0xdbbd9a,j]);
    }
    k.instances(new T.DodecahedronGeometry(1,0),stone,bank,true);
    const cobalt=mat(0x263947,.529,.318,{bumpMap:m.iron.bumpMap,bumpScale:.01});
    const ore=mat(0xffc21f,.722,.184,{emissive:0xaf5007,emissiveIntensity:.401,bumpMap:rock,bumpScale:.053});
    const powder=mat(0xd5b184,.085,.587,{map:fine,bumpMap:fine,bumpScale:.029});
    const wash=mat(0x338689,.183,.144,{transparent:true,opacity:.259,depthWrite:false,bumpMap:m.leather.bumpMap,bumpScale:.031});
    lathe(pan,cobalt,0,0,0,[[0,.024],[1.461,.024],[1.633,.096],[1.842,.296],[2.256,.81],[2.254,.884],[2.183,.877],[1.742,.317],[1.476,.166],[0,.166]],88);
    ring(pan,m.steel,0,.859,0,2.226,.061);
    for(let j=0;j<6;j++)ring(pan,cobalt,0,.334+.084*j,0,1.721+.068*j,.067);
    const sleeves=[];
    const hide=k.timber(0xaa5e22),cuff=mat(0x193034,.05,.714,{bumpMap:m.leather.bumpMap,bumpScale:.019});
    for(const d of [-1,1]){
      const glove=group(pan,d*2.471,.736,.027);
      oval(glove,hide,d*.284,.014,.103,.378,.271,.484);
      for(let j=0;j<4;j++){
        const pad=group(glove,0,.014,j*.179-.326);
        const r=j===3?.893:1;
        oval(pad,hide,d*.085,.189,0,.291*r,.113,.097);
        oval(pad,hide,-d*.108,.119,0,.125,.13*r,.089);
        oval(pad,m.leather,d*.132,.284,0,.12,.042,.094);
      }
      oval(glove,hide,d*.164,.093,.369,.291,.173,.228).rotation.y=d*.56;
      oval(glove,hide,d*.041,.151,.321,.175,.138,.129);
      k.rod(glove,hide,[.411*d,.071,.332],[.544*d,.016,.654],.307);
      const sleeve=cylinder(main,cuff,0,0,0,.37,1,.586,24);
      sleeves.push({sleeve,glove,d});
      k.rod(glove,m.leather,[.433*d,.049,.492],[.482*d,.021,.698],.408);
      box(pan,m.bronze,d*2.267,.757,0,.211,.217,1.236,.058);
      cylinder(pan,m.walnut,2.43*d,.784,0,.148,1.368).rotation.x=1.571;
      for(const a of [-1,1])ring(pan,m.brass,2.432*d,.786,.547*a,.143,.039).rotation.x=0;
    }
    const pool=cylinder(pan,wash,0,.439,0,1.842,.021,1.849,67);
    oval(dirt,powder,0,.108,0,1.547,.456,1.527);
    const pebbleData=[];
    for(let j=0;j<614;j++){
      const a=range(0,6.283),r=Math.sqrt(k.random())*1.481;
      const h=.456*Math.sqrt(1-(r/1.548)**2)+.108;
      const size=range(.012,.061);
      pebbleData.push([Math.cos(a)*r,h,Math.sin(a)*r,size,size*.936,size*1.254,j%3?0xeac9a6:0x92786a,j]);
    }
    const gravel=k.instances(new T.DodecahedronGeometry(1,0),stone,pebbleData);
    dirt.add(gravel);
    const shine=new T.MeshBasicMaterial({color:0xfff6a8});
    const gold=Array.from({length:5},(_,n)=>{
      const piece=group(pan);
      const nugget=mesh(piece,ore,new T.DodecahedronGeometry(.167,1));
      nugget.scale.set(range(1.11,1.43),.618,.926);
      for(let j=0;j<7;j++)mesh(piece,ore,new T.IcosahedronGeometry(range(.042,.111),0),range(-.152,.153),range(-.024,.067),range(-.089,.087));
      const glint=group(piece,0,.147,.042);
      for(const d of [-1,1])oval(glint,shine,0,0,0,.013,.028,.187).rotation.y=d*.785;
      const a=n*2.481,r=.312+.185*n;
      return {piece,glint,x:Math.cos(a)*r,z:Math.sin(a)*r};
    });
    const spray=Array.from({length:43},()=>oval(pan,powder,0,0,0,.031,.032,.029));
    return (s,t)=>{
      const menu=s.mode==="menu",portion=menu?.296:s.sediment;
      river.water(0,0,t);
      pan.position.set(s.x,.986+.284*Math.sin(s.pour/1.173*Math.PI),0);
      pan.rotation.set(menu?.231:.136+.072*s.hold+.036*Math.cos(t*1.032),menu?-.191:0,
        -.342*s.x+.033*s.force-.436*Math.sin(s.pour/1.173*Math.PI));
      for(const {sleeve,glove,d} of sleeves){
        const elbow=v(d*4.68,2.476,12.594);
        glove.updateWorldMatrix(true,false);
        const wrist=glove.localToWorld(v(.47*d,.029,.587));
        sleeve.position.lerpVectors(elbow,wrist,.5);
        sleeve.scale.y=wrist.distanceTo(elbow);
        sleeve.quaternion.setFromUnitVectors(v(0,1,0),wrist.sub(elbow).normalize());
      }
      pool.rotation.z=-pan.rotation.z*.162;
      pool.position.y=.432+.219*portion;
      dirt.scale.y=.123+.877*portion;
      dirt.position.x=s.slide*.473;
      dirt.rotation.y=.064*s.x;
      dirt.visible=portion>.039;
      gold.forEach(({piece,glint,x,z},j)=>{
        const lost=!menu&&j===s.depart&&s.toss>0,u=lost?1-s.toss:0;
        piece.visible=menu||j<s.kept||lost;
        const shift=menu?0:s.slide*.464;
        piece.position.set(x+shift+s.side*4.633*u,.249+.04*Math.sin(j*4.71)+u*(5.518-6.213*u),z);
        piece.rotation.y=j*3.442+s.slide;
        glint.scale.setScalar(Math.max(0,Math.cos(t*3.351+j*5.14))**4);
      });
      spray.forEach((p,j)=>{
        const u=1-s.hold;
        p.visible=!k.reduced&&s.hold>0;
        p.position.set(-s.dir*(1.687+u*(.975+.771*Math.sin(j*2.376))),.562+u*(3.652-4.073*u),.876*Math.sin(j*4.427));
      });
      if(menu){
        const r=Math.max(5.831,4.531/k.camera.aspect);
        k.look(v(-r*.41,1.213+r*.439,r*.64),v(0,1.398,.01),0,41);
      }else{
        const r=Math.max(9.119,7.973/k.camera.aspect);
        k.look(v(.058,r*.699+1.381,r*.716),v(.032,1.356,0),.013*s.force,46);
      }
      k.burst(s,v(s.x,1.481,0),.39);
    };
  }
  function flat(c,s){
    c.translate(s.x,0);
    c.beginPath();c.ellipse(0,0,6.42,3.713,0,0,7);c.fillStyle="#1b313c";c.fill();
    c.beginPath();c.ellipse(s.slide,0,5.637*s.sediment,3.313*s.sediment,0,0,7);c.fillStyle="#d5934d";c.fill();
    for(let j=0;j<s.kept;j++){c.fillStyle="gold";c.fillRect(-2+j,-.51,.531,.57);}
  }
  return {init,step,event,hud,build,flat,limit:46,shadows:7,mist:[0xe9c68f,14,42],
    summary:s=>"금 "+s.done+"알 · 유실 "+s.miss+"알 · 연속 "+s.best+"번"};
})();
if(typeof module!=="undefined")module.exports=game;
