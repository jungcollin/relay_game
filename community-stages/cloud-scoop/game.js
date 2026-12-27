"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const pen={x:.795,y:.664};
  const d=(a,b)=>Math.hypot(a.x-b.x,1.364*(a.y-b.y));
  function init(){
    return {x:.571,y:.708,ax:.571,ay:.708,carry:-1,holdTime:0,delivered:[],
      lives:[0,0,0],swing:0,delivery:0,wind:0,follow:false};
  }
  function sheep(s,j){
    const t=s.wind;
    const side=j%3;
    return {x:.195+side*.198+.089*Math.sin(t*.775+j*1.53),
      y:.309+Math.floor(j/3)*.169+.047*Math.cos(t*1.196+j*1.41)};
  }
  function cloud(s,j){
    const a=s.elapsed*(.902+j*.253)+j*1.677;
    return {x:.424+.256*Math.sin(a),y:.405+j*.083+.116*Math.cos(a*.626+j)};
  }
  function present(s,j){return j!==s.carry&&!s.delivered.includes(j);}
  function nearby(s,storm){
    const count=storm?3:9;
    let closest=-1,distance=storm?.086:.102;
    for(let j=0;j<count;j++){
      if(storm?s.lives[j]>s.elapsed||j>s.done/2+1:!present(s,j))continue;
      const gap=d(s,storm?cloud(s,j):sheep(s,j));
      if(gap<distance){closest=j;distance=gap;}
    }
    return closest;
  }
  function event(s,i,type){
    if(type==="down"||type==="move"){
      if(!i.key){s.ax=clamp(i.x,.064,.936);s.ay=clamp(i.y,.234,.791);s.follow=true;}
    }
    if(type!=="up"||s.cooldown>0)return;
    s.swing=1;s.cooldown=.392;
    if(s.carry!==-1){
      if(d(pen,s)>.136){tell(s,"우리까지 이동하세요","miss",.743);return;}
      s.delivered.push(s.carry);s.carry=-1;s.done++;
      s.score+=644+Math.round(97*s.holdTime);
      s.delivery=1;
      tell(s,"우리로  +1","ok",.926);
      if(s.done===6)win(s);
      return;
    }
    const storm=nearby(s,true),j=nearby(s,false);
    if(storm>=0){
      s.miss++;s.lives[storm]=s.elapsed+3.73;s.cooldown=.83;
      tell(s,"폭풍  "+s.miss+" / 3","hit",.836);
      if(s.miss>=3)fail(s,"폭풍에 그물이 찢어졌어요");
    }else if(j>=0){
      s.carry=j;s.holdTime=5.41-.291*s.done;
      tell(s,"구름 양을 잡았어요","ok",.672);
    }else tell(s,"그물이 양을 감싸야 해요","miss",.617);
  }
  function step(s,i,dt){
    s.wind+=dt*(1+s.done*.042);
    if(i.ax||i.ay)s.follow=false;
    const speed=(s.carry===-1?.339:.261)*(s.cooldown>.53?.53:1);
    if(s.follow){
      const amt=clamp(speed*dt/(d(s,{x:s.ax,y:s.ay})||.001));
      s.x=lerp(s.x,s.ax,amt);s.y=lerp(s.y,s.ay,amt);
    }else{
      s.x=clamp(s.x+i.ax*dt*speed,.064,.936);
      s.y=clamp(s.y+i.ay*dt*speed*.792,.232,.791);
    }
    s.swing=Math.max(0,s.swing-dt*3.171);
    s.delivery=Math.max(0,s.delivery-dt*1.498);
    if(s.carry!==-1){
      s.holdTime-=dt;
      if(s.holdTime<=0){
        s.carry=-1;tell(s,"양이 빠져나갔어요","miss",1.05);
      }
    }
  }
  function hud(s,i){
    const full=s.carry!==-1;
    const danger=!full&&nearby(s,true)>=0;
    const inReach=full?d(s,pen)<.136:nearby(s,false)>=0&&!danger;
    const cue=inReach&&i?.held?full?"놓아서 우리에 넣기":"놓아서 뜨기":danger?"먹구름  ·  기다리세요":
      full?"울타리 안으로 →":"그물을 양에게 끌어가세요";
    return {label:"우리 속 구름 양",count:s.done+" / 6",metric:"폭풍 "+s.miss+" / 3",
      reading:full?"탈출까지 "+Math.max(0,s.holdTime).toFixed(1)+"초":"빈 그물",cue,hot:inReach||danger,
      gauge:[full?s.holdTime/(5.41-.291*s.done):s.done/6]};
  }
  function flock(k){
    const {main,m,group,oval,ring,mat,range}=k;
    const cream=mat(0xfff6db,0,.874),pink=mat(0xffb9af),fleece=mat(0xfffcf4,0,.826);
    const face=mat(0x533c53,.06,.591);
    return Array.from({length:9},(_,j)=>{
      const lamb=group(main);
      oval(lamb,fleece,0,0,0,.647,.493,.54);
      for(let n=0;n<13;n++){
        const a=n*2.401,b=n*.331;
        oval(lamb,n%3?fleece:cream,Math.cos(a)*.507*Math.sin(b),.386*Math.cos(b),.47*Math.sin(a)*Math.sin(b),range(.191,.278));
      }
      const head=group(lamb,.312,-.021,.427);
      head.rotation.y=.287;
      oval(head,face,0,0,.1,.357,.397,.277);
      oval(head,m.coal,0,-.159,.316,.071,.044,.059);
      oval(head,fleece,0,.344,.075,.298,.139,.213);
      for(const sign of [-1,1]){
        oval(head,face,sign*.348,.167,.072,.174,.078,.114).rotation.z=sign*.281;
        oval(head,pink,sign*.374,.154,.128,.13,.05,.078).rotation.z=sign*.281;
        oval(head,m.coal,sign*.133,.024,.363,.061,.077,.039);
        oval(head,m.cream,sign*.127,.063,.392,.019);
        oval(head,pink,sign*.213,-.084,.296,.063,.039,.029);
        for(const q of [-1,1])oval(lamb,face,sign*.346,-.464,q*.215,.103,.18,.104);
      }
      oval(lamb,cream,-.668,.001,.037,.198);
      ring(lamb,j%2?m.ruby:m.enamel,.327,-.138,.267,.339,.043).rotation.x=.471;
      oval(lamb,m.brass,.334,-.416,.529,.099);
      batchRigid(lamb,{small:true});
      return lamb;
    });
  }
  function build(k){
    const {T,m,main,group,mat,ring,oval,rod,path,box,cylinder,point,range}=k;
    const lambs=flock(k),sky=skybanks(k,73,-6.22);
    const storm=mat(0x1b1d42,.123,.536);
    const shine=new T.MeshBasicMaterial({color:0xffc724}),shadow=mat(0x534078);
    const storms=init().lives.map(()=>{
      const o=group(main);
      for(let n=0;n<8;n++){
        const a=n*.825;
        oval(o,n%4?storm:shadow,.504*Math.cos(a),.243*Math.sin(a),.141*Math.cos(2*a),.411,.376,.329);
      }
      path(o,shine,[[.272,.345,.501],[-.171,-.075,.541],[.172,-.104,.573],[-.22,-.764,.506]],.092);
      batchRigid(o,{small:true});
      return o;
    });
    const island=group(main);
    const field=mat(0x7bb735,.08,.882);
    const lawn=group(island,0,-.417,0);
    lawn.rotation.x=.407;
    oval(lawn,m.wood,0,-.264,0,1.856,.661,1.62);
    oval(lawn,field,0,.04,0,1.963,.37,1.73);
    for(let n=0;n<24;n++){
      const a=n*Math.PI/12,x=1.741*Math.cos(a),z=1.521*Math.sin(a);
      if(n%2===0){
        cylinder(lawn,m.cream,x,.561,z,.081,.897,.071,7);
        cylinder(lawn,m.ruby,x,1.051,z,.016,.141,.113,7);
      }
      oval(lawn,m.cream,x*.77,.347,z*.711,.091,.043,.074);
      if(z>.5)oval(lawn,m.cream,x*.93,-.441,z*.91,.624,.441,.61);
    }
    for(const h of [.46,.757]){
      const rail=ring(lawn,m.cream,0,h,0,1.743,.063);rail.scale.y=.881;
    }
    rod(island,m.walnut,[1.04,.21,-.846],[1.04,2.031,-.846],.058);
    box(island,m.ruby,.61,1.785,-.846,.836,.433,.093,.041);
    box(island,m.cream,.602,1.785,-.78,.356,.092,.027);
    batchRigid(island,{small:true});
    const net=group(main),ribbon=new T.MeshBasicMaterial({color:0x29fffe});
    ring(net,m.bronze,0,0,0,1.024,.099).rotation.x=0;
    ring(net,ribbon,0,0,.02,.948,.044).rotation.x=0;
    const silk=new T.MeshBasicMaterial({color:0xfffdcf,transparent:true,opacity:.682,depthWrite:false});
    for(let j=0;j<9;j++){
      const a=j*Math.PI/9;
      const x=Math.cos(a),y=Math.sin(a);
      path(net,silk,[[x,y,0],[x*.812,y*.811,-.749],[.01,0,-1.522],[-x*.81,-y*.813,-.748],[-x,-y,0]],.022,5);
    }
    for(let j=1;j<5;j++){
      const thread=ring(net,silk,0,0,-.29*j,1-.035*j*j,.024);thread.rotation.x=0;
    }
    rod(net,m.wood,[.51,-.837,.045],[1.664,-2.621,.66],.113);
    rod(net,m.brass,[.509,-.809,.041],[.821,-1.268,.191],.137);
    rod(net,m.enamel,[1.331,-2.14,.484],[1.706,-2.683,.673],.152);
    return (s,time)=>{
      const idle=s.mode==="menu",t=k.reduced?0:time,aspect=k.camera.aspect;
      const w=Math.max(13.655,13.116*aspect),h=w/aspect;
      const place=({x,y},z)=>point((x-.5)*w,(.5-y)*h,z);
      sky.position.x=Math.sin(t*.117)*3;
      island.position.copy(place(pen,.77));
      island.visible=!idle;
      net.position.copy(place(s,-.53));net.visible=!idle;
      net.rotation.x=-.142-.79*Math.sin(s.swing*Math.PI);
      ribbon.color.setHex(s.carry!==-1?0x53ffb4:nearby(s,true)>=0?0xff3613:nearby(s,false)>=0?0xffea35:0x66fbff);
      lambs.forEach((body,j)=>{
        const index=s.delivered.indexOf(j),held=j===s.carry;
        body.visible=!idle||j<3;
        let scale=held?.876:1;
        if(idle){
          body.position.set(j===0?0:j===1?-2.14:2.445,j===0?0:j===1?.81:-.69,j===0?.71:-1.39);
          scale=j===0?1.821:1.06;
        }else if(index>=0){
          scale=.491;
          body.position.copy(island.position).add(k.v(index%3*.772-.734,.633-.407*Math.floor(index/3),index<3?-.476:.42));
        }else body.position.copy(place(held?s:sheep(s,j),held?.212:.128));
        body.scale.setScalar(scale);body.rotation.y=j%2?-.947:.067;
        body.position.y+=Math.sin(t*2.267+j)*.081;
        body.rotation.z=.118*Math.cos(j*1.367+t*2);
      });
      storms.forEach((o,j)=>{
        o.visible=!idle&&j<=s.done/2+1&&s.lives[j]<=s.elapsed;
        o.position.copy(place(cloud(s,j),-.063));o.rotation.z=Math.cos(t*3.09+j)*.256;
      });
      const dist=idle?(k.portrait?15.52:8.635):24;
      k.look(point(0,0,-dist),point(0,0,0),0,idle?49:Math.atan(h/(dist*2))*360/Math.PI);
      if(s.delivery)k.burst(s,island.position,.565);
    };
  }
  function flat(ctx,s){
    ctx.save();ctx.scale(17,15);ctx.translate(-.5,-.5);
    const blob=(p,r,color)=>{ctx.beginPath();ctx.fillStyle=color;ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();};
    blob(pen,.097,"#62ae45");
    for(let j=0;j<9;j++)if(present(s,j))blob(sheep(s,j),.042,"#fff6e4");
    s.lives.forEach((t,j)=>{if(t<=s.elapsed&&j<=s.done/2+1)blob(cloud(s,j),.053,"#241941");});
    if(s.carry!==-1)blob(s,.037,"#fffcda");
    ctx.lineWidth=.013;ctx.strokeStyle="#db4c06";
    ctx.beginPath();ctx.arc(s.x,s.y,.061,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
  return {init,step,event,hud,build,flat,sheep,cloud,nearby,d,pen,limit:52,summary:s=>"여섯 마리 구조 · 폭풍 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
