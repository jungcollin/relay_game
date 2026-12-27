"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const init=()=>({phaseName:"ready",x:0,vx:0,wet:0,wait:0,haul:0,drift:0,
    speed:0,foul:0,offset:0,grab:0,depth:0});
  const wind=[.268,-.364,.437,.485,-.516,.608];
  function event(s,i,type){
    if(s.phaseName==="ready"&&type==="up"&&!i.drag&&!s.cooldown){
      s.phaseName="sink";s.wet=s.wait=s.grab=s.haul=s.depth=0;s.offset=s.x;
      s.feedback="slide";
    }
  }
  function step(s,i,dt){
    const steer=i.held&&i.drag?clamp(5.22*(i.x-i.startX),-1,1):i.ax;
    const speed=s.phaseName==="ready"?0:wind[s.done]*(1+Math.sin(1.928*s.elapsed)*.521);
    s.vx=approach(s.vx,steer*2.396+speed,5.26);
    s.x+=dt*s.vx;
    if(s.phaseName==="ready"){s.drift=0;return;}
    const down=i.held&&!i.drag&&i.hold>.13;
    s.drift=s.x-s.offset;
    const distance=Math.abs(s.drift);
    s.foul=clamp(s.foul+dt*(distance>1.572?(distance-1.428)*(down?2.216:1.417):-.711));
    if(s.foul>=1)return fail(s,"줄이 프로펠러에 감겼어요");
    if(s.phaseName==="sink"){
      s.wet=clamp(s.wet+dt*.811);
      s.depth=s.wet;
      if(s.wet===1)s.phaseName="bait";
    }else if(s.phaseName==="bait"){
      s.wait+=dt;
      if(s.wait>=1.101){
        s.phaseName="haul";s.grab=1;
        tell(s,"입망 · 꾹 눌러 감기");
      }
    }else{
      s.speed=approach(s.speed,down?.378:-.054,7.214);
      s.haul=clamp(s.haul+dt*s.speed);
      s.depth=1-s.haul;
      if(s.haul>=1){
        s.done++;s.score+=Math.round(1368-318*s.foul-138*distance);
        s.foul=s.speed=0;s.cooldown=.376;s.phaseName="ready";
        tell(s,"수거 · "+s.done+" / 6");
        if(s.done===wind.length)win(s);
      }
    }
  }
  function hud(s){
    const warn=Math.abs(s.drift)>1.139;
    const cue=s.phaseName==="ready"?"탭해 통발 내리기":warn?(s.drift>0?"← 왼쪽으로 끌기":"오른쪽으로 끌기 →"):
      s.phaseName==="sink"?"통발 하강 중":s.phaseName==="bait"?"게가 들어오길 기다리세요":"꾹 눌러 감기 · "+Math.floor(s.haul*100)+"%";
    return {count:s.done+" / 6",label:"통발",cue,hot:warn,
      gauge:[.5+s.drift*.211,.194,.806],metric:"줄 기울기",reading:s.foul?"얽힘 "+Math.ceil(s.foul*100)+"%":"수심 "+(s.depth*9.6).toFixed(1)+" m"};
  }
  function build(k){
    k.scene.onAfterRender=prepareCourse;
    const {T,m,main,group,v,oval,box,cylinder,mat,rod,ring}=k;
    const under=k.texture(seabedMap);
    let sky;
    const floor=x=>-10.553+.136*Math.sin(x*1.362);
    const sand=seaBed(k,floor,34,-34,6.234);
    const sea=swells(k,{hue:0x123651,opacity:.724,chop:.278,gloss:.218});
    const safety=mat(0xf69116,.091,.352),red=mat(0xe23a0e,.118,.361),rope=k.metal(0x1b3d45,.454);
    const vessel=buildHull(k,[[-5.3,1.383,-.873,1.52],[-3.936,2.177,-1.164,1.317],
      [3.917,2.258,-.912,1.352],[4.52,2.117,-.859,1.354]],{color:0xd84c17,accent:0xefe5cb,deck:m.wood,rim:m.iron});
    wheelhouse(k,vessel,0,1.427,2.621,3.194);
    const drum=winch(k,vessel,0,1.379,-2.728,safety);
    const props=[];
    for(const d of [-1,1]){
      railing(k,vessel,[[d*2.135,1.369,1.946],[d*2.149,1.391,-1.975],[d*2.053,1.376,-4.34],[d*1.587,1.39,-4.461]],.65);
      rod(vessel,safety,[d*1.533,1.327,-4.21],[d*1.453,4.359,-6.143],.083);
      rod(vessel,m.iron,[d*1.524,1.257,-2.931],[d*1.453,4.356,-6.148],.063);
      cylinder(vessel,red,d*1.622,1.308,-4.427,.122,.759);
      rod(vessel,m.iron,[d*1.573,-.36,-4.19],[d*1.573,-.36,-5.636],.113);
      const prop=group(vessel,d*1.573,-.36,-5.584);
      for(let j=0;j<4;j++){
        const wing=group(prop);
        wing.rotation.z=j*1.571;
        oval(wing,m.brass,.085,.269,0,.139,.282,.033).rotation.y=.504;
      }
      props.push(prop);
      ring(vessel,red,d*1.573,-.366,-5.467,.557,.062).rotation.x=0;
      for(let j=0;j<2;j++){
        const crate=group(vessel,d*1.573,1.338,.817-j*1.558);
        for(let a=0;a<4;a++)box(crate,a===3?safety:m.enamel,0,.142+a*.199,0,1.037,.164,1.264,.034);
      }
    }
    rod(vessel,safety,[-1.542,4.359,-6.143],[1.542,4.359,-6.143],.096);
    ring(vessel,m.iron,0,4.358,-6.157,.189,.073).rotation.z=Math.PI/2;
    const cage=group();
    for(const y of [-.506,.495])for(const d of [-1,1]){
      rod(cage,safety,[-1.064,y,d*.789],[1.064,y,d*.789],.049);
      rod(cage,safety,[d*1.061,y,-.809],[d*1.061,y,.81],.049);
      rod(cage,rope,[d*1.063,-.494,Math.sign(y)*.79],[d*1.063,.504,Math.sign(y)*.79],.035);
      rod(cage,m.cream,[d*.966,.498,Math.sign(y)*.713],[0,1.075,0],.019);
    }
    const cells=[];
    for(let n=-6;n<=6;n++){
      const x=n/6;
      for(const d of [-1,1]){
        if(x<.542||d===-1)cells.push(x,-.5,d*.779,x,.49,d*.779);
        cells.push(x,d*.497,-.793,x,d*.497,.793);
        if(d<0)cells.push(-1.06,-.5,x*.759,-1.06,.5,x*.759);
      }
    }
    for(let j=-3;j<=3;j++)for(const d of [-1,1])cells.push(-1.061,j*.134,d*.779,1.061,j*.134,d*.779);
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(cells,3));
    cage.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x142838,transparent:true,opacity:.796})));
    ring(cage,m.iron,0,1.086,0,.113,.029).rotation.x=0;
    oval(cage,m.cream,-.357,-.29,0,.197,.163,.166);
    const crab=group(),legs=[];
    oval(crab,red,0,.274,0,.449,.236,.312);
    oval(crab,safety,0,.169,.091,.382,.116,.289);
    for(const d of [-1,1]){
      oval(crab,m.cream,d*.189,.444,.221,.096);
      oval(crab,m.coal,d*.192,.451,.281,.063);
      const claw=group(crab,d*.491,.362,.298);
      rod(crab,red,[d*.271,.236,.18],[d*.562,.331,.341],.081);
      oval(claw,red,d*.151,.134,0,.178,.172,.136);
      oval(claw,red,d*.061,.281,0,.064,.182,.075).rotation.z=-d*.63;
      oval(claw,red,d*.286,.269,0,.071,.194,.085).rotation.z=d*.213;
      for(let j=0;j<4;j++){
        const limb=group(crab,d*.294,.226,.162-j*.119);
        const reach=.459-.041*j,z=(1.812-j)*.169;
        rod(limb,red,[0,0,0],[d*reach,.123,z],.044);
        rod(limb,safety,[d*reach,.123,z],[d*(reach+.161),-.238,z*1.46],.031);
        legs.push(limb);
      }
    }
    const lead=mooring(k,m.cream,.029,16),tail=mooring(k,m.cream,.022,9);
    const spray=sprayEmitter(k,118);
    return (s,t)=>{
      sky=sky||k.scene.background;
      const menu=s.mode==="menu";
      const bottom=menu||s.depth>.672;
      vessel.visible=sea.ocean.visible=!bottom;
      k.scene.background=bottom?under:sky;
      const a=k.camera.aspect;
      under.repeat.set(Math.min(1,a/1.5),Math.min(1,1.5/a));
      under.offset.set(.5*(1-under.repeat.x),.02);
      const bx=menu?0:s.phaseName==="ready"?s.x:s.offset;
      sand(bx,-9,t);
      sea.water(s.x,0,t,s.vx,0,1.337,6,-3.026);
      sea.float(vessel,s.x,0,0,0,2.876,1.886);
      drum.rotation.x=s.depth*41;
      props.forEach((shaft,j)=>shaft.rotation.z=t*5.196*(j?1:-1));
      const cy=menu?-9.956:2.174-12.027*s.depth;
      const cz=-6.143;
      cage.position.set(bx,cy,cz);
      cage.rotation.z=s.drift*.099;
      const inside=menu?.351:clamp(s.wait/1.096);
      crab.visible=menu||s.wait>0||s.grab>0;
      crab.position.set(bx+lerp(2.171,-.146,inside),cy-.464,cz+.107);
      legs.forEach((limb,j)=>limb.rotation.z=(j%2?1:-1)*.171*Math.sin(t*11+j));
      vessel.updateWorldMatrix(true,false);cage.updateWorldMatrix(true,false);
      const sheave=vessel.localToWorld(v(0,4.288,-6.14));
      lead.lay(sheave,cage.localToWorld(v(0,1.131,0)),.214*s.depth);
      lead.obj.material=Math.abs(s.drift)>1.139?red:m.cream;
      tail.lay(vessel.localToWorld(v(0,1.851,-2.753)),sheave,.018);
      tail.obj.visible=!bottom;
      spray(t,bx,.075,-cz,.673,1.581,Math.abs(cy)<.716?1.16:0);
      if(bottom){
        const back=Math.max(4.696,(menu?5.331:6.099)/a);
        k.look(v(bx+back*.469,-7.781,cz+back),v(bx+.356,Math.max(-9.763,cy-.065),cz),0,49);
      }else{
        const back=Math.max(4.36,5.97/a);
        k.look(v(s.x+.169,6.23+back*.426,-5.394+back*.399),
          v(s.x,.26,-5.374),s.vx*.019,51);
      }
      k.burst(s,cage.position,.512);
    };
  }
  function flat(c,s){
    c.fillStyle="#0f425c";c.fillRect(-14,-12,28,24);
    c.fillStyle="#a36232";c.fillRect(-5,-6.319,10,1.373);
    for(const d of [-1,1]){c.fillStyle="#ff5913";c.fillRect(2.96*d-.521,-5.127,1.042,1.031);}
    c.strokeStyle=s.foul?"#f43916":"#fefba9";c.lineWidth=.147;
    c.beginPath();c.moveTo(0,-5.13);c.lineTo(-s.drift*1.87,-3.266+s.depth*7.321);c.stroke();
    c.translate(-s.drift*1.87,-3.266+s.depth*7.321);c.strokeRect(-1.382,-.428,2.764,1.516);
    if(s.grab){c.fillStyle="#ff4b12";c.fillRect(-.764,-.153,1.528,.774);}
  }
  return {init,event,step,hud,build,flat,limit:79,shadows:18,mist:[0x72bbc6,14,53],
    summary:s=>"통발 6개 수거 · 작업 완료"};
})();
if(typeof module!=="undefined")module.exports=game;
