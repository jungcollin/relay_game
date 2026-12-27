"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const ridges=[[0,26,1],[-5.439,62,2],[5.532,102,1],[-4.863,139,2]];
  const destination=[1.353,172];
  const target=s=>ridges[s.done]||destination;
  const init=()=>({x:0,z:0,heading:0,speed:0,turn:0,phaseName:"ahead",back:0,
    trapped:0,cracks:0,hitAt:-1,thrust:0,turns:0});
  function event(s,i,type){
    if(type!=="up"||i.drag||i.hold>.245||s.phaseName==="astern")return;
    s.phaseName="astern";s.back=2.423;s.trapped=0;s.turns++;s.feedback="switch";
  }
  function step(s,i,dt){
    const astern=s.phaseName==="astern";
    if(s.phaseName==="stuck"){
      s.thrust=0;s.speed=0;
      s.trapped+=dt;
      if(s.trapped>4.72)fail(s,"빙맥에 갇혔어요");
      return;
    }
    const steering=i.held&&!i.key?clamp((i.x-i.startX)*5.38,-1,1):i.ax;
    s.turn=approach(s.turn,astern?0:steering,6.16);
    s.heading=approach(s.heading,.486*s.turn,astern?3.999:1.843);
    s.thrust=approach(s.thrust,astern?-1:i.held&&i.hold>.17?1:0,6.04);
    s.speed=approach(s.speed,(s.thrust<0?5.136:7.275)*s.thrust,astern?2.144:1.054);
    if(astern&&(s.back-=dt)<=0){
      s.phaseName="ahead";s.feedback="slide";
    }
    s.x+=Math.sin(s.heading)*s.speed*dt;
    s.z=Math.max(-8,s.z+Math.cos(s.heading)*s.speed*dt);
    if(Math.abs(s.x)>11.491)return fail(s,"선체가 빙벽에 닿았어요");
    const [x,z,count]=target(s);
    if(s.z<z||s.speed<=0)return;
    const offset=Math.abs(s.x-x);
    if(s.done===4){
      if(offset<3.744){s.score+=2251;win(s);}
      else fail(s,"마지막 부표를 지나쳤어요");
      return;
    }
    if(offset>3.117)return fail(s,"빙맥의 가장자리에 부딪혔어요");
    const impact=s.speed*Math.cos(s.heading);
    s.z=z;s.hitAt=s.elapsed;s.hitX=s.x;s.hitZ=z;
    if(impact>5.249){
      s.cracks++;s.score+=Math.round(1167+101*impact-163*offset);
    }
    if(s.cracks>=count){
      s.cracks=0;s.done++;s.speed*=.544;
      tell(s,"빙맥 돌파","ok",.833);
    }else{
      s.phaseName="stuck";s.speed=0;s.trapped=0;
      tell(s,impact<=5.249?"속력 부족":"금이 갔어요","hit",.756);
    }
  }
  function hud(s){
    const [x,z,thick]=target(s);
    const base={label:"빙맥",count:s.done+" / 4"};
    if(s.phaseName==="stuck")return {...base,hot:true,cue:"손을 떼고 탭으로 후진",
      metric:"빙맥에 갇힘",reading:(4.72-s.trapped).toFixed(1)+"초",gauge:[1-s.trapped/4.72]};
    if(s.phaseName==="astern")return {...base,cue:"후진 중 · 가속 준비",metric:"후진 거리",
      reading:(z-s.z).toFixed(1)+" m",gauge:[1-s.back/2.423]};
    const dir=x-s.x-s.heading*4.129;
    return {...base,cue:Math.abs(dir)>1.861?(dir<0?"왼쪽으로 끌기":"오른쪽으로 끌기"):
      s.done===4?"주황 부표로 전진":s.cracks?"다시 돌진":s.speed<5.26?"길게 눌러 가속":"노란 표식으로 직진",
      metric:thick===2&&!s.cracks?"두꺼운 빙맥":Math.max(0,Math.ceil(z-s.z))+" m 앞",reading:Math.max(0,s.speed).toFixed(1)+" m/s",
      gauge:[s.speed/7.275,.73,1]};
  }
  function build(k){
    const {m,v,mat,T,box,group,cylinder,oval,range}=k;
    const sea=swells(k,{chop:.292,hue:0x075074,gloss:.202,pace:.619,foam:1.361});
    const {ice,snow}=iceShelf(k,172,14.86,{width:32,h:1.259});
    const hull=buildHull(k,[[-6.32,1.371,-.471,1.712],[-5.63,2.039,-1.261,1.78],[-2.468,2.304,-1.577,1.83],
      [1.633,2.321,-1.574,1.987],[4.239,1.966,-1.223,2.583],[5.48,1.362,-.846,2.875],[6.615,.237,-.176,3.018]],
      {color:0xde3516,keel:0x222335,accent:0xffc320,deck:m.iron,rim:m.cream,beam:.048});
    const scarlet=mat(0xfb4224),rubber=mat(0x11141d,.134,.512),yellow=mat(0xffb71c);
    const radar=wheelhouse(k,hull,0,2.506,.392,3.682);
    box(hull,m.cream,0,2.137,.392,4.04,.95,3.847,.056);
    for(const d of [-1,1]){
      railing(k,hull,[[d*1.294,1.727,6.163],[d*1.863,1.771,5.38],[d*2.217,1.82,3.168],
        [d*2.269,1.857,.367],[d*2.175,2.011,-1.782],[d*1.911,2.508,-4.217],
        [d*1.308,2.876,-5.541],[d*.206,3.018,-6.567]],.711);
      cylinder(hull,scarlet,d*1.273,3.241,3.298,.451,2.821);
      cylinder(hull,rubber,d*1.273,4.675,3.298,.482,.376);
      cylinder(hull,yellow,d*1.273,4.169,3.298,.458,.259);
      box(hull,scarlet,d*1.739,2.663,.318,.832,.689,2.631);
      for(let j=0;j<5;j++){
        cylinder(hull,m.coal,2.287*d,1.217,-1.823+j*1.04,.159,.096).rotation.z=Math.PI/2;
        k.ring(hull,m.steel,2.337*d,1.217,-1.823+j*1.04,.162,.023).rotation.z=Math.PI/2;
      }
      for(let j=0;j<3;j++)k.ring(hull,rubber,d*2.304,.936,j*2-1,.361,.109).rotation.z=1.571;
    }
    for(const d of [-1,1]){
      const reels=winch(k,hull,d*.934,1.846,5.073,yellow);
      reels.rotation.x=1.271;
    }
    winch(k,hull,0,2.497,-3.789,yellow);
    for(let j=0;j<4;j++)box(hull,j%2?yellow:rubber,0,2.951,-5.16-j*.207,1.819-.363*j,.093,.201);
    const flag=group(hull,0,3.091,-6.417);
    cylinder(flag,m.cream,0,.441,0,.029,.938);
    box(flag,scarlet,.357,.769,0,.727,.325,.026);
    const barriers=ridges.map(([x,z,layers],index)=>{
      const body=group(k.main,x,0,-z);
      const chunks=[];
      for(const d of [-1,1]){
        for(let n=0;n<13;n++){
          const b=group(body,d*(5.471+n*1.582),0,0);
          const g=new T.DodecahedronGeometry(1,0);
          const f=k.mesh(b,n%2?ice:snow,g);
          f.scale.set(2.581,range(.83,2.596),range(1.736,3.471));
          f.rotation.set(range(-.4,.4),n,range(-.6,.6));
        }
        const gate=group(body,d*3.279);
        cylinder(gate,m.iron,0,1.863,0,.079,4.72);
        for(let h=0;h<4;h++)cylinder(gate,yellow,0,h+.627,0,.146,.611);
        for(const t of [-1,1]){
          const bar=box(gate,yellow,d*.578,3.957+t*.327,0,1.426,.357,.297,.061);
          bar.rotation.z=t*d*.546;
        }
      }
      for(let layer=0;layer<layers;layer++){
        const row=group(body,0,0,-layer*1.593);
        for(let n=0;n<16;n++){
          const fx=(n%8-3.5)*.937;
          const obj=k.mesh(row,n%3?ice:snow,new T.DodecahedronGeometry(1,0),fx,.21,Math.floor(n/8)*.599);
          obj.scale.set(.859,range(.664,1.42),1.076);
          obj.rotation.y=n*2.398;
          chunks.push({obj,fx,layer,u:range(.637,1.579)});
        }
      }
      return {body,index,layers,chunks};
    });
    const destinationBuoy=markerBuoy(k,0xff5013);
    destinationBuoy.scale.setScalar(3);
    cylinder(destinationBuoy,m.cream,0,1,0,.053,1.4);
    box(destinationBuoy,scarlet,.463,1.351,0,.968,.519,.062);
    const debris=[];
    for(let n=0;n<183;n++){
      const x=range(7.7,15)*(n%2?-1:1);
      debris.push([x,-.073,range(-16,183),range(.389,1.84),range(.276,.739),range(.367,2.556),0xafffff,n*.423]);
    }
    k.instances(new T.DodecahedronGeometry(1,0),snow,debris);
    const wake=sprayEmitter(k,232);
    return(s,t)=>{
      const menu=s.mode==="menu";
      const a=menu?-.113:s.heading,z=s.z-6.52;
      const x=s.x-6.52*Math.sin(a);
      sea.water(x,z,t,s.speed,a,2.13,16,-1.768);
      sea.float(hull,x,z,a,.027,4.969,1.811);
      const hit=s.hitAt<0?0:clamp(1-(s.elapsed-s.hitAt)*1.311);
      hull.rotation.x+=.13*hit;
      if(!k.reduced)radar.rotation.y=t*2.472;
      wake(t,s.x,.237,s.z-1.916,1.331,s.speed,menu?0:Math.min(1.963,s.speed*.168+hit*1.4));
      sea.float(destinationBuoy,...destination);
      for(const {body,index,layers,chunks} of barriers){
        body.visible=!(s.done>index&&s.z-ridges[index][1]>4.419);
        for(const {obj,fx,u,layer} of chunks){
          if(!body.visible)break;
          const split=index<s.done||index===s.done&&s.cracks>layer;
          const recent=split&&s.hitAt>=0&&((index===s.done-1&&layer===layers-1&&s.cracks===0)||
            (index===s.done&&s.cracks===1));
          const age=!split?0:recent?clamp((s.elapsed-s.hitAt)*1.038):1;
          obj.visible=age<1;
          if(split){
            obj.position.x=fx+Math.sign(fx)*age*(2.716+u);
            obj.position.y=.184+u*(7.461*age-9.071*age*age);
            obj.rotation.x=age*4.992*u;
          }
        }
      }
      if(menu){
        const from=Math.max(18.511,14.891/k.camera.aspect);
        k.look(v(x+.611*from,3.264+.28*from,6.539-.817*from),v(x,3.639,5.719),0,49);
      }else{
        const p=k.portrait,height=p?21.148:16.514,back=p?27.71:23.441;
        const from=k.point(s.x*.847+3.716,height,s.z-back),to=k.point(s.x*.714,2.714,s.z+1.421);
        k.look(from,to,-.09*s.heading,59);
        const [x,z]=target(s);
        k.guide(k.point(x,1.265,z),k.point(s.x,1.101,s.z));
        if(s.hitAt>0)k.burst(s,k.point(s.hitX,.614,s.hitZ),1.441);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#205676";c.fillRect(-15,-14,30,28);c.scale(.344,.344);
    for(const [x,z] of ridges){
      if(z<s.z-.1)continue;
      c.fillStyle="#bce9ff";c.fillRect(-14,4+s.z-z,28,1.883);
      c.fillStyle="#f8bc16";c.fillRect(x-3.12,4+s.z-z,6.24,1.889);
    }
    c.translate(s.x,4);c.rotate(s.heading);
    c.fillStyle="#dd301a";c.fillRect(-2.27,0,4.54,11.93);
    c.fillStyle="#fff";c.fillRect(-1.871,3.771,3.742,3.186);
  }
  return {init,event,step,hud,build,flat,target,limit:79,shadows:28,horizon:.594,
    summary:s=>"빙맥 네 곳 돌파 · 후진 "+s.turns+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
