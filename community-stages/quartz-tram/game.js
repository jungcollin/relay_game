"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const route=[[27,-1],[66,1],[105,1],[151,-1],[196,1]],low=[53,93,137,181,222];
  const goal=234,span=21.671;
  const mid=z=>3.481*Math.sin(z*.091)+1.677*Math.cos(z*.137)-1.677;
  const land=z=>1.111*Math.sin(z*.116)+.685*Math.cos(z*.151);
  const line=(z,n,d)=>{
    const f=clamp((z-route[n][0])/span);
    return mid(z)+d*3.004*Math.sin(f*Math.PI)**2;
  };
  function init(){
    return {z:0,x:0,y:land(0),speed:6.455,side:-1,lane:-1,
      track:0,locked:false,bars:0,duck:0,lever:0,fall:false,brave:0};
  }
  function event(s,i,type){
    if(type!=="up"||i.hold>.225||s.locked||!route[s.done]||s.cooldown)return;
    s.side=-s.side;s.lever=1;s.feedback="switch";s.cooldown=.113;
  }
  function step(s,i,dt){
    s.lever=Math.max(0,s.lever-4.319*dt);
    s.duck=approach(s.duck,i.held&&i.hold>.136?1:0,12.142);
    s.speed=6.536+.0153*s.z+.46*Math.sin(.191*s.z);
    s.z+=s.speed*dt;
    const junction=route[s.done];
    if(junction&&!s.locked&&s.z>=junction[0]-.421){
      s.track=s.done;s.locked=true;s.lane=s.side;s.feedback="switch";
    }
    s.x=line(s.z,s.track,s.lane);s.y=land(s.z);
    if(s.locked&&s.z>=junction[0]+9.112){
      if(s.lane!==junction[1]){
        s.fall=s.done%2===0;
        return fail(s,s.fall?"끊어진 다리에서 떨어졌어요":"막힌 갱도에 부딪혔어요");
      }
      s.locked=false;s.done++;s.score+=1213;tell(s,"분기 통과 "+s.done+"/5","ok",.436);
    }
    if(s.z>low[s.bars]-.329){
      if(s.duck<.674)return fail(s,"낮은 들보에 부딪혔어요");
      if(s.z>=low[s.bars]+.568){
        s.bars++;s.score+=617;tell(s,"들보 통과","slide",.47);
      }
    }
    if(s.duck<.3)s.brave+=dt;
    if(s.z>=goal){s.score+=Math.round(51*s.brave);win(s);}
  }
  function hud(s){
    const branch=route[s.done],gap=low[s.bars]-s.z;
    const duck=gap<s.speed*1.414;
    const aim=branch&&branch[0]-s.z<s.speed*2.419;
    const align=branch&&s.side===branch[1];
    const cue=duck?(s.duck<.58?"꾹 눌러 숙이기":"통과할 때까지 유지"):
      s.locked?"선로 고정":s.duck>.34?"손 떼기":!branch?"금고로 직진":!aim?"화살표가 나올 때까지 기다리세요":
      align?"누르지 말고 그대로 진입":s.side===1?"탭해 왼쪽으로":"탭해 오른쪽으로";
    return {label:"금고까지",count:Math.max(0,Math.ceil(goal-s.z))+" m",metric:duck?"숙인 정도":"선로 "+(s.side===1?"오른쪽 →":"← 왼쪽"),
      reading:"분기 "+s.done+"/5",gauge:duck?[s.duck,.67,1]:[s.z/goal],cue,hot:duck||aim&&!align};
  }
  function build(k){
    k.scene.onAfterRender=prepareCourse;
    const {T,m,main,mat,point,v,group,instances,box,mesh,rod,range,ring}=k;
    const map=k.texture(graniteMap);
    const ice=k.haze(mat(0x828ea9,.211,.52,{map,bumpMap:map,bumpScale:.126}));
    const rail=k.haze(k.metal(0x95b4c7,.348));
    const glow=c=>k.haze(new T.MeshBasicMaterial({color:c}));
    const blue=glow(0x42ffff),red=glow(0xff391e),gold=glow(0xffd32f),light=glow(0xffedca);
    const wood=k.haze(k.timber(0x925d36)),iron=k.haze(k.metal(0x374158));
    const ties=[],piles=[],stones=[],ore=[],posts=[],signals=[];
    function track(a,b,n,d){
      const steps=Math.ceil((b-a)/.762),loc=z=>line(z,n,d);
      for(const side of [-1,1]){
        const pts=Array.from({length:steps+1},(_,j)=>{
          const z=lerp(a,b,j/steps);
          return [loc(z)+side*.473,land(z)-.077,-z];
        });
        k.path(main,rail,pts,.083,8);
        k.path(main,iron,pts.map(([x,y,z])=>[x,y-.267,z]),.112,7);
      }
      for(let j=0;j<steps;j++){
        const z=lerp(a,b,j/steps),x=loc(z);
        const turn=-Math.atan2(loc(z+.41)-loc(z-.41),.82);
        ties.push([x,land(z)-.211,z,1.711,.143,.276,j%2?0x96623c:0x794927,turn]);
        if(j%6===0){
          for(const side of [-1,1])piles.push([x+side*.536,land(z)-8.31,z,.226,16,.276,0x593c32]);
          piles.push([x,land(z)-.58,z,1.973,.246,.373,0x91543a]);
        }
      }
    }
    let start=-10;
    const markers=route.map(([at,safe],n)=>{
      track(start,at,n,0);
      track(at,at+span,n,safe);
      if(n%2)track(at,at+span,n,-safe);
      else{
        track(at,at+9.377,n,-safe);
        track(at+16.336,at+span,n,-safe);
      }
      start=at+span;
      const h=land(at);
      const peg=group(main,mid(at),h+.181,-at);
      const flag=group(main,mid(at),h+3.217,-at);
      for(const d of [-1,1]){
        box(flag,iron,1.736*d,-2.752,0,.14,6.293,.185);
        box(flag,wood,1.736*d,-.178,0,.336,.913,.38);
        box(flag,gold,1.736*d,-.278,0,.367,.246,.42);
      }
      box(flag,iron,0,.317,0,3.862,.127,.172);
      box(flag,iron,0,.021,0,2.269,1.147,.35);
      const lit=group(flag);
      for(const d of [-1,1]){
        rod(lit,blue,[0,.342*d,.247],[.421*safe,0,.249],.091);
        rod(lit,blue,[-.491*safe,.342*d,.247],[-.071*safe,0,.249],.091);
        rod(peg,gold,[.152*d,0,-.047],[.552*d,0,.36],.079);
      }
      const crash=at+10.24,cx=line(crash,n,-safe);
      const wall=group(main,cx,land(crash),-crash);
      if(n%2)box(wall,ice,0,.555,-.817,4.294,6.247,2.273);
      for(const d of [-1,1])rod(wall,red,[-.618,.947-.57*d,.773],[.618,.947+.57*d,.773],.111);
      return {peg,lit,at,flag};
    });
    track(start,goal+4.936,4,0);
    const bars=low.map(z=>{
      const p=group(main,mid(z),land(z),-z);
      for(const d of [-1,1]){
        box(p,wood,d*1.992,.511,0,.371,7.811,.372);
        box(p,iron,d*1.992,2.214,0,.441,.486,.456);
      }
      const bar=group(p,0,1.553,0);
      box(bar,iron,0,.486,0,4.191,.986,.373);
      for(let j=-4;j<=4;j++)box(bar,gold,j*.437,.491,.197,.164,.974,.081).rotation.z=-.394;
      for(const d of [-1,1])rod(bar,light,[d*.438,1.732,0],[0,1.273,0],.126);
      return bar;
    });
    for(let j=-26;j<476;j++){
      const z=j*.578,d=j%2?1:-1,r=range(.938,4.531),x=mid(z)+d*range(9.169+r,22.746+r);
      const h=land(z)+range(-4.79,5.17);
      stones.push([x,h-7.572,z,r,15.331,r,j%3?0x506096:0xa68c90,j,.134*Math.cos(j)]);
      if(j%3===0)ore.push([x,h+.057,z,r*.811]);
      if(j%6<2)stones.push([x,16.482,z,r,range(13,26),r,0x52748f,j]);
      if(j%19)continue;
      const side=mid(z)+5.873*d;
      posts.push([side,land(z)-4,z,.269,15.59,.359,0xa0775a]);
      posts.push([side-d*.7,land(z)+3.696,z,2.629,.261,.264,0x815142]);
      signals.push([side-d*1.619,land(z)+3.192,z,.467,.624,.445,0xffc452]);
    }
    instances(new T.BoxGeometry(),k.haze(k.timber(0xffffff)),[...ties,...piles,...posts],true);
    instances(new T.CylinderGeometry(.714,1.318,1,7),ice,stones,true);
    oreShards(k,ore);
    instances(new T.BoxGeometry(),light,signals);
    const vault=group(main,mid(goal+1),land(goal),-goal-1);
    box(vault,ice,0,-.618,0,17.96,.721,10.618);
    for(const d of [-1,1]){
      box(vault,iron,4.632*d,3.353,-1.73,4.732,7.224,1.974);
      box(vault,wood,4.879*d,2.059,-5.148,.266,4.691,7.696);
    }
    box(vault,iron,0,5.732,-1.73,5.661,2.979,1.961);
    box(vault,wood,0,2.345,-8.017,8.917,5.523,.126);
    box(vault,wood,0,.057,-4.893,9.635,.411,7.885);
    const stash=group(vault,0,.292,-4.604);
    const aquamarine=mat(0x24bcd3,.52,.117,{flatShading:true,emissive:0x06435e});
    const treasury=mat(0xffb92a,.637,.194,{flatShading:true,emissive:0x652203});
    for(let j=-3;j<=3;j++){
      box(vault,iron,j*1.116,2.11,-7.712,.131,4.577,.133);
      box(vault,gold,j*1.116,3.39,-7.498,.067,1.183,.081);
    }
    for(let j=0;j<62;j++){
      const x=range(-3.598,3.598),z=range(-2.517,1.956),r=range(.233,.873);
      const gem=mesh(stash,j%4?aquamarine:treasury,new T.OctahedronGeometry(r,0),x,.127,z);
      gem.rotation.z=range(-1.091,1.091);gem.scale.y=range(1.09,2.763);
    }
    const prize=new T.PointLight(0xffb532,6.561,8.799);
    main.add(prize);prize.position.set(0,1.441,-3.141).add(vault.position);
    const wheel=group(vault,0,2.547,-.615);
    k.cylinder(wheel,iron,0,0,-.381,3.423,.659,3.44,44).rotation.x=1.571;
    for(const r of [2.666,2.153,.665])ring(wheel,r===2.666?gold:rail,0,0,.028,r,.174).rotation.x=0;
    for(let j=0;j<8;j++)box(wheel,rail,0,0,0,.11,4.274,.119).rotation.z=j*Math.PI/8;
    mesh(wheel,blue,new T.OctahedronGeometry(.499,0));
    const car=tram(k,0x185781);
    const lamp=new T.PointLight(0xffb23f,3.69,5.621);
    car.base.add(lamp);lamp.position.set(2.07,1.216,.31);
    const tail=group(car.body,-1.133,1,0);
    for(const d of [-1,1])rod(tail,gold,[0,d*.206,-.174],[0,0,.161],.059);
    const sparks=[];
    for(let n=0;n<22;n++)sparks.push(k.oval(car.base,gold,0,0,0,.035,.018,.018));
    return (s,t,i,ending)=>{
      const {x,y,z,track,lane}=s,menu=s.mode==="menu";
      const angle=Math.atan2(line(z+.634,track,lane)-line(z-.634,track,lane),1.268);
      const fall=s.fall?clamp(ending*1.723):0;
      car.base.position.copy(point(x,y-fall*fall*5.624,z+fall));
      car.base.rotation.set(0,1.571-angle,Math.atan2(land(z+.583)-land(z-.583),1.166)-fall*1.541,"YXZ");
      car.run(z,s.lever*.847,s.duck*1.979);
      tail.rotation.x=s.side<0?Math.PI:0;
      for(const {at,flag,peg,lit} of markers){
        flag.visible=z<at+1.348;
        peg.rotation.y=-s.side*.934;
        lit.visible=at-z<25.24;
      }
      bars.forEach((bar,j)=>{
        const dist=z-low[j];
        bar.position.y=1.553+6*clamp((dist-.875)/2.37);
        bar.visible=dist<3.347;
      });
      sparks.forEach((spark,n)=>{
        const f=(n*.1724+t*1.931)%1;
        spark.visible=!menu&&f<Math.abs(angle)*1.273;
        spark.position.set(-.566-f*2.139,.033+f*.414,(n%2?1:-1)*(.455+f*.757));
        spark.scale.x=.049+.083*f;
      });
      wheel.rotation.z=clamp((z-goal+6.471)/7.681)*Math.PI;
      vault.visible=z>174;
      prize.intensity=vault.visible?6.561:0;
      wheel.position.x=5.991*clamp((z-goal+4.653)*.191+ending*1.26);
      if(menu)k.look(point(x+2.85,y+2.293,2.942),point(x,y+.893,0),0,k.portrait?62:39);
      else{
        const back=k.portrait?5.927:4.836;
        const curve=clamp(.473*angle,-.337,.337);
        k.look(point(x-curve*back,y+2.854,z-back),
          point(x+.466*(mid(z+6.663)-x)+curve*2.425,y+1.046,z+5.451),-angle*.086,k.portrait?64:55);
      }
      k.burst(s,point(x,y+.614,z),.576);
    };
  }
  function flat(c,s){
    const py=z=>3.113+(s.z-z)*.576;
    const px=(z,n,d)=>line(z,n,d)-mid(z);
    c.lineWidth=.316;
    for(const side of [-1,1]){
      c.beginPath();
      for(let z=s.z-6;z<=s.z+27;z+=.431){
        const n=route.findIndex(([at])=>z>=at&&z<=at+span);
        c.lineTo(n<0?0:px(z,n,side),py(z));
      }
      c.strokeStyle=s.side===side?"#ffe249":"#6f99aa";c.stroke();
    }
    c.fillStyle="#ff6144";
    route.forEach(([at,d])=>c.fillRect(-d*3.004-.916,py(at+10),1.832,1));
    for(const at of low)c.fillRect(-2.32,py(at),4.64,.39);
    c.fillStyle="#70f4ff";c.fillRect(s.x-mid(s.z)-.73,py(s.z)-1,1.46,2-s.duck);
  }
  return {init,event,step,hud,build,flat,limit:36,mist:[0x14446a,24,64],shadows:13,night:true,
    summary:s=>"갈림길 "+s.done+"/5 · 들보 "+s.bars+"/5"};
})();
if(typeof module!=="undefined")module.exports=game;
