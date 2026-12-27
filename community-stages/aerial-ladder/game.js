"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const balconies=[[-3.583,5.478],[3.583,9.018],[0,12.558]];
  const base=1.644,wall=12.718;
  function init(){
    return {x:0,y:4.342,aim:0,height:4.342,wind:0,force:0,reach:3.871,strain:0,
      aboard:false,extending:false,aligned:false,dock:0,pause:0,edge:wall,dx:0,dy:0};
  }
  function event(s,i,type){
    if(type!=="move"||!i.drag||s.aboard)return;
    s.aim=clamp(s.aim+i.dx*22.038,-5.143,5.143);
    s.height=clamp(s.height-i.dy*27.829,2.573,13.636);
    s.pause=.248;
  }
  function step(s,i,dt){
    if(s.aboard){
      s.reach=Math.max(3.871,s.reach-dt*6.139);
      s.y=approach(s.y,3.213,1.584);
      s.x=approach(s.x,0,1.471);
      if(s.reach<=3.871){
        s.score+=2384;
        if(++s.done===3){s.score+=Math.round((50-s.elapsed)*83);return win(s);}
        s.aboard=false;s.dock=0;s.pause=.346;s.aim=s.x;s.height=s.y;
        tell(s,"구조 완료 · 다음 창문","ok",.727);
      }
      return;
    }
    const goal=balconies[s.done];
    s.pause=Math.max(0,s.pause-dt);
    s.aim=clamp(s.aim+i.ax*6.4*dt,-5.143,5.143);
    s.height=clamp(s.height-i.ay*6.6*dt,2.573,13.636);
    const t=s.elapsed;
    s.wind=(.714*Math.sin(t*1.513+.279)+.33*Math.sin(2.009+t*2.681))*(.541+.353*s.done);
    s.force=approach(s.force,s.wind*Math.pow(s.reach/16.4,1.778),4.694);
    s.x=approach(s.x,s.aim+s.force,7.641);
    s.y=approach(s.y,s.height,7.863);
    s.edge=Math.hypot(wall,s.x,s.y-base);
    s.dx=goal[0]-s.x;s.dy=goal[1]-s.y;
    s.aligned=Math.abs(s.dx)<.911&&Math.abs(s.dy)<.758;
    const motor=i.held&&!s.pause&&(!!i.key||i.choice===0||i.hold>.285);
    if(motor&&!s.extending)s.feedback="slide";
    s.extending=motor;
    s.reach=clamp(s.reach+dt*(motor?2.963:-1.73),3.871,s.edge);
    const stress=s.reach-(18.41-Math.abs(s.wind)*3.341);
    s.strain=clamp(s.strain+dt*(stress>0&&motor?.477+stress*.619:-.941));
    if(s.strain>=1)return fail(s,"돌풍에 사다리가 휘었어요");
    if(s.edge-s.reach<.013){
      if(!s.aligned)return fail(s,"창틀을 벗어나 외벽에 닿았어요");
      s.dock+=dt;
      if(s.dock>=.348){
        s.aboard=true;s.extending=false;s.strain=0;
        tell(s,"탑승 · 지상으로","ok",.971);
      }
    }else s.dock=0;
  }
  function hud(s){
    const arrow=(Math.abs(s.dx)>.73?s.dx<0?"←":"→":"")+(Math.abs(s.dy)>.613?s.dy<0?"↓":"↑":"");
    return {label:"구조",count:s.done+"/3",metric:"사다리 "+s.reach.toFixed(1)+" m",
      reading:"바람 "+(s.wind<0?"← ":"→ ")+Math.round(Math.abs(s.wind)*11)+" m/s",
      gauge:[s.reach/18,.218,Math.min(1,(18.41-Math.abs(s.wind)*3.341)/18)],
      cue:s.aboard?"하강 중":s.strain>.317?"돌풍 · 손 떼기":s.aligned?"정렬 완료 · 꾹 누르기":arrow+" 창틀로 끌기",
      hot:s.strain>.123||(!s.aligned&&s.reach>s.edge-1.395),active:s.extending?0:-1};
  }
  function build(k){
    const {T,v,main,m,mat,mesh,box,cylinder,rod,group,point,instances,ring}=k;
    const map=k.texture(sootbrickMap);map.repeat.set(5.21,5.3);
    const facade=mat(0xcd9c85,.02,.661,{map,bumpMap:map,bumpScale:.057});
    const yellow=mat(0xffb214,.208,.393),red=mat(0xca2516,.235,.37);
    const light=c=>new T.MeshBasicMaterial({color:c});
    const gold=light(0xffdb38),mint=light(0x2fffa7);
    const firelight=new T.PointLight(0xff6f17,2.24,11);
    firelight.position.copy(point(.5,6.762,11.6));main.add(firelight);
    box(main,facade,0,8.79,-14.607,18.426,17.663,1.688);
    const frames=[],flames=[];
    for(let i=0;i<5;i++){
      const y=1.938+i*3.54;
      for(let j=-2;j<=2;j++){
        const x=j*3.583;
        frames.push([x,y+.967,13.717,2.381,2.124,.106,0x1e1524],
          [x,y+2.155,13.588,2.799,.259,.363,0xd9b590],
          [x,y-.107,13.418,2.823,.221,.926,0xcda089]);
        for(const d of [-1,1])frames.push([x+d*1.249,y+.976,13.561,.158,2.176,.42,0xb89f8a]);
        const target=balconies.findIndex(a=>Math.abs(a[0]-x)<.01&&Math.abs(a[1]-y)<.01);
        if(target<0){
          if((i*17+j*31)%3!==0&&i<4){
            frames.push([x,y+.973,13.639,2.219,2.113,.067,0x822512]);
            flames.push(blaze(k,group(main,x,y+.09,-13.339),2.326,3.61+(j%2)*.57));
          }else{
            frames.push([x,y+.967,13.631,2.28,2.012,.103,0x314660],
              [x,y+.971,13.545,.103,2.157,.152,0x1b2535],
              [x,y+1.196,13.545,2.361,.119,.143,0x1b2535]);
          }
        }
      }
    }
    for(const d of [-1,1]){
      frames.push([d*8.669,8.881,13.266,.284,17.737,.233,0x645344]);
      for(let j=0;j<=7;j++)frames.push([d*8.669,j*2.352,13.266,.416,.12,.381,0xb3a289]);
    }
    frames.push([0,17.594,13.684,18.734,.597,1.272,0xcd9966]);
    instances(new T.BoxGeometry(),mat(0xffffff,.095,.438),frames,true);
    box(main,mat(0x33303b),0,-.134,-4.71,31,.271,25);
    const person=competitor(k,{kit:0x37c1ed,trim:0xffdd7a,skin:0xd58a5c,winter:true});
    person.root.rotation.y=-Math.PI/2;
    const truck=group();
    box(truck,red,0,.598,.181,3.951,1.174,4.312,.147);
    for(const d of [-1,1]){
      box(truck,m.steel,d*1.587,1.147,0,.721,.234,3.788);
      box(truck,m.cream,d*1.744,.873,2.346,.302,.069,.056);
      cylinder(truck,d>0?light(0x367aff):light(0xff3722),d*1.549,1.486,1.67,.219,.36);
      box(truck,m.coal,d*1.49,1.389,.021,.424,.364,1.324);
      for(let i=-4;i<=4;i++)box(truck,i%2?yellow:m.coal,d*(.217+.386*(i+4)*.43),.486,2.367,.194,.43,.04).rotation.z=-d*.346;
    }
    cylinder(truck,m.iron,0,1.345,0,1.231,.343);
    cylinder(truck,yellow,0,1.563,0,1.088,.139);
    const boom=group(main,0,base,0);
    const struts=Array.from({length:5},(_,i)=>{
      const frame=group(boom);
      const w=.714-i*.067,h=.569-i*.047;
      for(const side of [-1,1]){
        for(const y of [0,h])box(frame,y?yellow:m.steel,w*side,y,-1.918,.055,.063,3.836);
        for(let j=0;j<7;j++)rod(frame,m.steel,[w*side,h*(j%2),-j*.544],[w*side,h*(1-j%2),-(j+1)*.544],.017);
      }
      for(let j=0;j<12;j++)box(frame,m.iron,0,.036,-.327*j,w*2,.059,.119);
      return frame;
    });
    const cage=group();
    box(cage,red,0,-.076,0,1.495,.15,1.21);
    for(const d of [-1,1]){
      for(const h of [.49,.951])box(cage,yellow,d*.717,h,0,.055,.051,1.184);
      for(const u of [-1,1])box(cage,yellow,d*.717,.476,u*.544,.063,.96,.064);
      box(cage,m.cream,d*.392,-.048,.61,.412,.073,.034);
    }
    for(const h of [.476,.946])box(cage,yellow,0,h,.548,1.451,.047,.052);
    const sight=group();
    const circle=ring(sight,gold,0,0,0,.557,.055);
    circle.rotation.x=0;
    for(const d of [-1,1]){
      box(sight,m.cream,d*.554,0,0,.329,.074,.043);
      box(sight,m.cream,0,d*.563,0,.074,.358,.047);
    }
    const safe=group();
    for(const d of [-1,1]){
      box(safe,mint,d*1.192,1.061,0,.067,2.122,.063);
      box(safe,mint,0,1.061+d*1.05,0,2.443,.067,.057);
    }
    const up=v(0,0,-1),front=v();
    return (s,t)=>{
      const menu=s.mode==="menu";
      const [px,py]=balconies[Math.min(s.done,2)];
      const x=menu?px:s.x,y=menu?py:s.y;
      const len=menu?10.537:s.reach;
      front.set(x,y-base,-wall).normalize();
      boom.quaternion.setFromUnitVectors(up,front);
      struts.forEach((part,j)=>part.position.set(0,.03*j,-j*(len-3.836)*.25));
      cage.position.copy(front).multiplyScalar(len).add(boom.position);
      sight.position.copy(point(x,y+.616,12.906));
      sight.visible=!menu&&!s.aboard;
      circle.material=s.aligned?mint:gold;
      safe.position.copy(point(px,py,13.281));safe.visible=!s.aboard;
      person.root.position.copy(s.aboard?cage.position:point(px,py,13.358));
      person.pose(s.aboard?{h:.849,lean:.111,armsAt:[[.475,.101,-.363],[.475,.101,.363]]}:
        {h:.871,lean:.172,armsAt:[[.126,.983,-.322+.243*Math.sin(t*7)],[.317,.369,.344]]});
      flames.forEach((f,j)=>f(t,.868+.158*Math.sin(j+t*5.1),s.wind));
      firelight.intensity=2.438+.343*Math.cos(t*11.473);
      if(menu)k.look(point(.462,3.438,5.244),point(-3.439,5.554,12.628),0,k.portrait?74:48);
      else k.look(point(0,3.061,-4.183),point(0,7.631,wall),0,k.portrait?81:52);
      k.burst(s,cage.position,.61);
    };
  }
  function flat(c,s,t){
    c.fillStyle="#593237";c.fillRect(-7.421,-7.13,14.842,14.26);
    c.scale(.806,.806);c.translate(0,8.124);
    for(const [x,y] of balconies){
      c.fillStyle="#100e1b";c.fillRect(x-1.196,-y-2.172,2.392,2.172);
      if(balconies[s.done]?.[0]===x){c.fillStyle="#67ffd3";c.fillRect(x-.382,-y-1.414,.764,1.414);}
    }
    c.strokeStyle=s.aligned?"#67ffc6":"#ffcd53";c.lineWidth=.174;
    c.beginPath();c.arc(s.x,-s.y,.587,0,Math.PI*2);c.stroke();
    c.beginPath();c.moveTo(0,-base);c.lineTo(s.x*s.reach/s.edge,-lerp(base,s.y,s.reach/s.edge));c.stroke();
  }
  return {init,event,step,hud,build,flat,choices:["연장"],limit:50,night:true,sun:0xffcca3,shadows:16,
    mist:[0x462638,25,51],summary:s=>"지상 구조 "+s.done+"명"};
})();
if(typeof module!=="undefined")module.exports=game;
