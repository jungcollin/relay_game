"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const marks=[[-3.79,11.724],[3.957,25.454],[-2.857,42.564]];
  function init(){
    return {x:0,z:0,vx:0,vz:0,dist:12.326,tension:0,line:0,speed:0,wash:0,wave:0,
      ropes:[],paying:false,angle:0};
  }
  function step(s,i,dt){
    const [x,z]=marks[s.done];
    const a=i.held&&i.drag?(i.x-i.startX)*5.356:i.ax;
    const b=i.held&&i.drag?(i.startY-i.y)*5.356:-i.ay;
    const r=Math.max(1,Math.hypot(a,b));
    const down=i.held&&!i.drag&&i.hold>.162;
    s.wave=.5+.5*Math.sin(s.elapsed*1.751+s.z*.176);
    const onset=s.wave>.806;
    const flow=Math.cos(.81*s.elapsed+s.z*.138)*.746;
    s.vx=approach(s.vx,3.38*a/r+flow,3.112);
    s.vz=approach(s.vz,3.38*b/r+.413*s.wave-.088,3.619);
    s.speed=Math.hypot(s.vx,s.vz);
    s.angle=approach(s.angle,Math.atan2(s.vx,Math.max(1.69,s.vz)),2.472);
    s.x+=s.vx*dt;s.z+=s.vz*dt;
    s.dist=Math.hypot(x-s.x,z-s.z);
    s.paying=down&&(s.dist<1.828||s.line>0);
    s.wash=clamp(s.wash+dt*(Math.abs(s.x)>8.482||s.z<-3.943||s.z>49.196?.334:onset&&s.speed>3.426?.061:-.013));
    if(s.wash>=1)return fail(s,"너울에 보트가 침수됐어요");
    if(s.paying){
      s.line=clamp(s.line+dt*.216);
      s.tension=clamp(s.tension+dt*(.074+.313*s.wave**4+.364*Math.max(0,s.dist-.719)));
    }else{
      s.tension=clamp(s.tension-dt*.571);
      s.line=clamp(s.line-dt*(s.dist>2.147?.34:.052));
    }
    if(s.tension>=1)return fail(s,"너울에 줄이 끊겼어요");
    if(s.line>=1&&s.dist<1.971){
      s.ropes.push({x:s.x,z:s.z});
      s.done++;s.line=s.tension=0;s.paying=false;
      s.score+=Math.round(2870-447*s.dist-618*s.wash);
      tell(s,"부표 고정 · "+s.done+" / 3");
      if(s.done===marks.length)win(s);
      else s.dist=Math.hypot(s.x-marks[s.done][0],s.z-marks[s.done][1]);
    }
  }
  function hud(s){
    const cue=s.wash>.25?"배에 물이 차요 · 중앙으로":s.tension>.782?"손을 떼 장력 낮추기":
      s.paying?"줄 내리는 중 · "+Math.floor(s.line*100)+"%":s.dist<1.828?"손을 뗐다 꾹 눌러 줄 내리기":
      s.line?"다시 원 안으로":"다음 고리로 끌어 이동하세요";
    return {count:s.done+" / 3",label:"침선 부표",cue,hot:s.tension>.782||s.dist<1.828||s.wash>.25,
      metric:"줄 장력 "+Math.round(s.tension*100)+"%",reading:"침수 "+Math.round(s.wash*100)+"%",gauge:[s.tension,0,.719]};
  }
  function build(k){
    const {T,main,group,oval,ring,cylinder,mat,m,point,v,box,rod}=k;
    const sea=swells(k,{hue:0x036179,chop:.386,opacity:.534,gloss:.353});
    const bone=mat(0x537366,.418,.813,{bumpMap:m.wood.bumpMap,bumpScale:.165});
    const rust=mat(0x815133,.632,.844,{bumpMap:m.leather.bumpMap,bumpScale:.191});
    const sand=mat(0x326766,.021,.79,{bumpMap:m.wood.bumpMap,bumpScale:.21});
    box(main,sand,0,-9.669,-26,370,1,382);
    const pieces=[];
    for(let j=0;j<216;j++){
      const x=k.range(-26,26);
      pieces.push([x,-8.619,k.range(-22,77),k.range(.4,2.743),k.range(.6,3.049),k.range(.68,2.34),j%3?0x328574:0x9b886a,j]);
    }
    k.instances(new T.IcosahedronGeometry(1,1),mat(0xa9d4d1),pieces,true);
    const wreck=buildHull(k,[[-21.55,3.599,-2.921,1.857],[-17.06,4.788,-3.893,1.941],
      [12.51,4.754,-3.949,2.27],[17.69,3.853,-2.82,2.641],[23.71,.187,-1.12,3.37]],
      {color:0x763f1d,accent:0x808867,deck:bone,keel:0x393028,rim:rust,beam:.18});
    wreck.position.set(0,-7.68,-26.357);wreck.rotation.z=.152;
    for(let n=0;n<6;n++){
      const hatch=group(wreck,0,2.327,-13.68+5.436*n);
      box(hatch,m.coal,0,.013,0,5.136,.238,4.138);
      for(const d of [-1,1]){
        box(hatch,rust,d*2.67,.051,0,.257,.44,4.392);
        box(hatch,rust,0,.051,d*2.188,5.511,.441,.218);
        if(n%2)rod(hatch,bone,[d*4.22,0,0],[d*3.652,3.39,1.054],.124);
      }
      for(let l=-2;l<=2;l++)if((n+l)%3)box(hatch,bone,l*1.051,.183,0,.911,.16,4.211);
    }
    box(wreck,bone,0,3.77,12.726,6.545,2.873,4.719);
    cylinder(wreck,rust,0,5.537,13.621,.785,2.472,.941);
    const gold=new T.MeshBasicMaterial({color:0xffdf54});
    const mint=new T.MeshBasicMaterial({color:0x59ffcc});
    const red=new T.MeshBasicMaterial({color:0xff4c25});
    const marks3D=marks.map(([x,z])=>{
      const sign=group(main,x,0,-z);
      ring(sign,gold,0,0,0,1.828,.072);
      for(let j=0;j<8;j++)oval(sign,gold,Math.cos(j*.7854)*1.828,0,Math.sin(j*.7854)*1.828,.128);
      const buoy=markerBuoy(k,0xff3412);buoy.scale.setScalar(1.49);
      const anchor=point(x,-3.527,z);
      ring(main,m.brass,x,anchor.y,-z,.42,.097).rotation.x=0;
      cylinder(main,rust,x,-4.673,-z,.184,1.697);
      return {sign,buoy,anchor,cable:mooring(k,m.cream,.033,11)};
    });
    const skiff=buildHull(k,[[-2.277,.791,-.416,.561],[-1.373,.887,-.537,.607],
      [1.087,.852,-.394,.597],[1.792,.53,-.111,.74],[2.071,.263,-.071,.763]],
      {color:0xeca41e,accent:0x134363,open:true,deck:m.cream,rim:m.iron,beam:.107});
    const tube=mat(0x12456b,.028,.64),yellow=mat(0xffb81a,.11,.524);
    for(const d of [-1,1]){
      k.path(skiff,tube,[[d*.833,.482,2.224],[d*.91,.483,.672],[d*.857,.52,-1.203],[d*.513,.659,-1.683],[0,.662,-2.023]],.211);
      for(let j=0;j<3;j++)cylinder(skiff,yellow,d*.892,.48,1.814-j*1.321,.226,.232).rotation.x=Math.PI/2;
      railing(k,skiff,[[d*.827,.723,.683],[d*.762,.731,-.992],[d*.427,.846,-1.691]],.318);
    }
    const crank=winch(k,skiff,0,.274,-.879,yellow);
    box(skiff,m.iron,0,.559,2.324,.58,.77,.521,.113);
    box(skiff,yellow,0,.875,2.323,.609,.351,.573,.088);
    box(skiff,m.cream,0,.517,.663,1.323,.173,.689,.042);
    const basket=group(skiff,0,.727,.707);
    for(let i=0;i<3;i++)ring(basket,i===1?m.cream:yellow,0,.129*i,0,.383,.091);
    const drops=sprayEmitter(k,127);
    const track=ring(main,mint,0,0,0,1.818,.088);track.material=mint;
    return (s,t)=>{
      const menu=s.mode==="menu",x=menu?-2.773:s.x,z=menu?9.368:s.z;
      sea.water(x,z,t,s.speed,s.angle,.846,7.221,1.717);
      sea.float(skiff,x,z,s.angle,.025,1.564,.741);
      skiff.rotation.z-=s.vx*.037;
      drops(t,x,.066,z-2.14,.251,s.speed,s.speed*.374);
      crank.rotation.x=-s.line*26;
      track.visible=false;
      skiff.updateWorldMatrix(true,false);
      const tip=skiff.localToWorld(v(.777,.856,-.793));
      for(const [j,{sign,buoy,anchor,cable}] of marks3D.entries()){
        const [ax,az]=marks[j];
        const placed=s.ropes[j],active=s.done===j,wet=active&&s.line>0;
        sign.visible=active;
        sign.position.y=.511+.047*Math.cos(t*3);
        buoy.visible=!!placed||wet;
        cable.obj.visible=buoy.visible;
        if(placed){
          sea.float(buoy,placed.x,placed.z,0,.118,.257,.257);
          cable.lay(buoy.position,anchor,.128);
        }
        if(wet){
          buoy.position.copy(tip);
          cable.lay(tip,tip.clone().lerp(anchor,s.line),.481*(1-s.tension));
          track.visible=true;track.position.set(ax,.586,-az);
          track.scale.setScalar(Math.max(.036,1-s.line));
          track.material=s.tension>.756?red:mint;
        }
      }
      const range=Math.max(menu?8.3:12.839,(menu?6.211:11.576)/k.camera.aspect);
      const cam=menu?point(x+.719*range,range*.563,z-range*.486):
        point(x-.096*s.vx,range*.812,z-range*.493);
      k.look(cam,point(x,0,z+(menu?0:2.632)),0,52);
      if(!menu&&s.done<3)k.guide(marks3D[s.done].sign.position,skiff.position);
      k.burst(s,point(x,.526,z),.747);
    };
  }
  function flat(c,s){
    c.fillStyle="#16576a";c.fillRect(-14,-12,28,24);
    c.translate(0,3.41);c.scale(.883,.883);
    for(const [j,[x,z]] of marks.entries()){
      c.strokeStyle=j<s.done?"#45ff98":"#ffd234";c.lineWidth=.114;c.beginPath();
      c.arc(x-s.x,s.z-z,1.828,0,Math.PI*2);c.stroke();
    }
    c.rotate(s.angle);c.fillStyle="#eee";c.fillRect(-.84,-2,1.68,4.2);
    c.fillStyle="#ff7c32";c.fillRect(-.61,1-3*s.line,1.22,3*s.line);
  }
  return {init,step,hud,build,flat,marks,limit:74,mist:[0x85c9d3,34,114],
    summary:s=>"3개 고정 · 침수 "+Math.round(s.wash*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
