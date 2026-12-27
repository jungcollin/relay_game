"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  function init(){
    return {air:.714,outer:false,inner:false,left:0,right:0,crew:0,
      jam:false,scrap:0,cleared:0,pump:0,impeller:0,busy:0};
  }
  function hatch(s,outside){
    if(s.busy>0)return;
    const name=outside?"outer":"inner";
    if(s[name]){
      if(s.crew>.001&&s.crew<.999||s.crew>1.001&&s.crew<1.999){
        tell(s,"통과할 때까지 기다리세요","switch",.662);return;
      }
      s[name]=false;
    }else{
      if(outside?s.inner||s.right>.17:s.outer||s.left>.17){fail(s,"두 해치가 동시에 열렸어요");return;}
      if(outside?s.air>.145:s.air<.86){fail(s,"압력 차로 해치가 파손됐어요");return;}
      s[name]=true;
    }
    s.feedback="switch";
  }
  function remove(s){
    s.jam=false;s.scrap=0;s.cleared++;s.score+=152;
    tell(s,"잔해 제거","ok",.686);
  }
  function event(s,i,type){
    if(s.busy>0)return;
    if(type==="key"&&i.ax&&s.jam){remove(s);return;}
    if(i.choice<0&&type==="move"&&s.jam){
      s.scrap=clamp((i.x-i.startX)*4.69,-1,1);
      if(Math.abs(s.scrap)>.879)remove(s);
      return;
    }
    if(type!=="down")return;
    if(i.choice===0||i.choice===2)hatch(s,i.choice===0);
  }
  function step(s,i,dt){
    if(s.busy>0){
      s.busy-=dt;
      if(s.busy<=0){s.crew=0;s.inner=false;}
    }
    s.left=approach(s.left,+s.outer,6.61);s.right=approach(s.right,+s.inner,6.61);
    const out=s.crew<1,closed=s.left<.107&&s.right<.107&&!s.outer&&!s.inner;
    const pump=i.held&&(i.choice===1||i.key==="Space"&&i.choice<0);
    s.pump=approach(s.pump,closed&&pump&&!s.jam?1:0,8.37);
    if(closed){
      if(s.jam&&!i.held)s.scrap=approach(s.scrap,0,6);
      s.impeller+=dt*19*s.pump;
      s.air=clamp(s.air+(out?-1:1)*s.pump*dt*(.387-.019*s.done));
      if(!s.jam&&((s.done===0&&!out&&s.cleared===0&&s.air>.37)||
        (s.done===1&&out&&s.cleared===1&&s.air<.66)||
        (s.done===2&&s.cleared===2&&out&&s.air<.428)||(s.done===2&&s.cleared===3&&!out&&s.air>.57))){
        s.jam=true;s.pump=0;s.feedback="switch";
      }
    }else{
      if(s.left>.269)s.air=approach(s.air,0,5.14);
      if(s.right>.269)s.air=approach(s.air,1,5.14);
    }
    if(s.outer&&s.left>.814&&s.crew<1){
      s.crew=Math.min(1,s.crew+dt/1.866);
      if(s.crew===1){s.feedback="switch";}
    }
    if(s.inner&&s.right>.814&&s.crew>=1&&s.crew<2){
      s.crew=Math.min(2,s.crew+dt/1.721);
      if(s.crew===2){
        s.done++;s.busy=1.263;
        s.score+=Math.round(745+187*s.air);
        tell(s,"구조 완료  "+s.done+" / 3","ok",1.179);
        if(s.done===3)win(s);
      }
    }
  }
  function hud(s){
    const out=s.crew<1,ready=out?s.air<=.145:s.air>=.86;
    let cue;
    if(s.busy)cue="";
    else if(s.jam)cue="빨간 잔해를 옆으로 끄세요";
    else if(s.outer)cue=out?"승무원 진입 중":"‘외부 닫기’를 누르세요";
    else if(s.inner)cue=out?"‘내부 닫기’를 누르세요":"승무원 이동 중";
    else if(Math.max(s.left,s.right)>.107)cue="해치 밀폐 중";
    else if(!ready)cue=out?"펌프를 꾹 눌러 압력 낮추기":"펌프를 꾹 눌러 압력 높이기";
    else cue=out?"‘외부 열기’를 누르세요":"‘내부 열기’를 누르세요";
    return {label:"구조",count:s.done+" / 3",metric:"기압",reading:Math.round(s.air*100)+" kPa",
      gauge:out?[s.air,0,.145]:[s.air,.86,1],cue,hot:s.jam,
      active:[s.outer,s.pump>.22,s.inner],choices:[s.outer?"외부 닫기":"외부 열기","펌프",s.inner?"내부 닫기":"내부 열기"]};
  }
  function build(k){
    const {T,main,group,mesh,m,mat,box,oval,cylinder,rod,ring,v}=k;
    const {amber,green,pallor,danger,cells}=stationParts(k);
    const blue=mat(0x244565,.371,.434),black=mat(0x0e151e,.336,.635);
    const lamp=new T.MeshBasicMaterial({color:k.color(0xf1ffff)});
    const flare=starGlow(k);
    const crew=spaceSuit(k),lock=group(main);
    const doors=[];
    for(const side of [-1,1]){
      const bay=group(lock,side*3.426,0,-.038);
      const sleeve=mesh(bay,blue,new T.CylinderGeometry(2.278,2.178,2.642,48,1,true),0,0,-1.29);
      sleeve.rotation.x=Math.PI/2;blue.side=T.DoubleSide;
      for(let n=0;n<3;n++)ring(bay,n===2?lamp:m.steel,0,0,-n*1.178,2.293,.108).rotation.x=0;
      if(side>0){
        box(bay,blue,0,0,-4.087,5.51,5.56,.22);
        for(const d of [-1,1]){
          box(bay,green,1.184*d,0,-3.9,.096,2.73,.123);
          box(bay,pallor,0,d*1.61,-3.887,2.886,.216,.197);
        }
      }
      const halo=ring(bay,amber,0,0,.173,2.438,.074);halo.rotation.x=0;
      ring(bay,m.iron,0,0,0,2.588,.091).rotation.x=0;
      for(let n=0;n<12;n++){
        const plate=group(bay);plate.rotation.z=n*Math.PI/6;
        box(plate,pallor,0,2.662,0,.663,.297,.484,.058);
        for(const d of [-1,1])oval(plate,black,d*.183,2.674,.244,.048);
      }
      const door=group(bay);
      const wheel=group(door,0,0,.617);
      const face=cylinder(door,m.steel,0,0,.222,2.236,.283);face.rotation.x=Math.PI/2;
      cylinder(door,pallor,0,0,.378,1.998,.129,1.998,12).rotation.x=Math.PI/2;
      ring(door,blue,0,0,.449,1.846,.056).rotation.x=0;
      const hub=ring(wheel,side===1?cells:m.ruby,0,0,.069,1,.096);hub.rotation.x=0;
      for(let n=0;n<6;n++){
        const q=group(wheel);q.rotation.z=n*Math.PI/3;
        box(q,m.steel,0,.539,.042,.136,.856,.091);
        box(q,m.iron,0,1.073,0,.21,.297,.218,.022);
        box(q,side<0?m.ruby:cells,0,1.471,-.151,.221,.352,.091);
      }
      cylinder(wheel,black,0,0,.098,.343,.242,.304,8).rotation.x=Math.PI/2;
      batchRigid(wheel);
      doors.push({door,wheel,halo,side});
      for(const d of [-1,1]){
        box(lock,m.iron,side*3.713,d*3.407,-.779,6.23,1.197,1.437);
        box(lock,blue,side*3.544,d*3.979,-1.91,6.7,1.787,1.352);
        for(let j=0;j<7;j++){
          const x=side*(1.291+.817*j);
          box(lock,pallor,x,d*3.498,.007,.717,.89,.211,.053);
          for(let r=0;r<3;r++)box(lock,black,x,d*(3.367+.17*r),.121,.421,.061,.033);
        }
        rod(lock,m.steel,[side*.421,3.409,-.671],[side*7.314,3.409,-.671],.177);
      }
      box(lock,blue,side*6.861,0,1.239,1.077,8.119,1.434);
      box(lock,black,side*6.73,0,1.983,.461,7.329,.116,.056);
      for(let n=0;n<5;n++)box(lock,lamp,side*6.727,(n-2)*1.429,2.068,.129,1.081,.034);
      box(lock,m.iron,side*7.41,0,0,.681,16,3.381);
    }
    for(const d of [-1,1]){
      box(lock,black,0,4.547*d,-.25,16.44,1.041,2.51);
      box(lock,pallor,0,d*5.221,-.877,16.217,.471,2.6);
      for(let n=-3;n<=3;n++){
        box(lock,blue,n*2.107,4.53*d,.991,1.976,.893,.146,.068);
        box(lock,lamp,n*2.107,4.513*d,1.073,1.552,.093,.027);
      }
      const tube=group(lock,d*.594,-.338,-1.351);
      cylinder(tube,m.steel,0,0,0,.171,7.49);
      for(let j=0;j<5;j++)ring(tube,amber,0,-3+j*1.553,0,.201,.043);
      const casing=group(lock,d*8.89,0,1.989);
      box(casing,m.iron,0,0,-.311,4.674,8.881,1.26,.151);
      box(casing,blue,d*.34,0,.301,3.62,8.45,.47,.146);
      for(let j=-1;j<=1;j++){
        box(casing,m.steel,d*.331,j*2.58,.563,3.051,2.213,.152,.082);
        box(casing,black,d*.331,j*2.58,.651,2.53,1.714,.069,.063);
        for(let n=-2;n<=2;n++)
          box(casing,blue,d*.331,j*2.58+.266*n,.741,2.409,.162,.152);
      }
      rod(casing,m.steel,[0,-6,-1],[0,6,-1],.39);
      const bar=group(lock,0,d*2.96,.435);
      box(bar,black,0,0,0,12.338,.155,.289);
      box(bar,lamp,0,0,.167,11.857,.037,.05);
    }
    box(lock,blue,0,0,-1.077,1.241,8.11,.821);
    batchRigid(lock,{moving:doors.flatMap(({door,halo})=>[door,halo]),small:true});
    const manometer=group(lock,0,2.847,.568);
    cylinder(manometer,black,0,0,0,1.182,.281).rotation.x=Math.PI/2;
    ring(manometer,m.steel,0,0,0,1.193,.116).rotation.x=0;
    for(let j=-8;j<=8;j++){
      const q=group(manometer);q.rotation.z=j*.263;
      box(q,Math.abs(j)>5?green:pallor,0,.911,.164,.046,j%4===0?.315:.141,.022);
    }
    const needle=group(manometer,0,0,.211);
    box(needle,amber,0,.446,0,.083,.893,.051);
    oval(needle,m.iron,0,0,.067,.176);
    const rotor=group(lock,0,-2.706,.823);
    cylinder(rotor,black,0,0,0,1.438,.278).rotation.x=Math.PI/2;
    ring(rotor,m.steel,0,0,0,1.438,.124).rotation.x=0;
    const fan=group(rotor,0,0,.26);
    for(let j=0;j<9;j++){
      const blade=group(fan);blade.rotation.z=j*.698;
      box(blade,m.steel,0,.817,0,.391,.872,.076,.036).rotation.y=.561;
    }
    const light=ring(rotor,green,0,0,.25,1.337,.058);light.rotation.x=0;
    const shard=group(rotor,0,0,.85);
    for(let j=0;j<3;j++)box(shard,j===1?danger:m.ruby,j*.687-.687,0,0,.654,.611,.457,.074).rotation.z=j*.47;
    ring(shard,danger,0,0,0,1.322,.061).rotation.x=0;
    flare(shard,0xff3033,5.13,.94).position.z=.786;
    const beam=new T.PointLight(0xb5ddff,1.863,7);main.add(beam);beam.position.set(.33,1.51,4.908);
    const rescue=new T.PointLight(0xffbd72,1.74,6.334);main.add(rescue);
    k.sun.intensity=1.06;k.skyLight.intensity=.485;
    return(s,time)=>{
      const t=k.reduced?0:time,menu=s.mode==="menu";

      doors.forEach(({door,wheel,halo,side})=>{
        const u=side<0?s.left:s.right;
        door.position.set(u*side*4.582,0,u*.816);
        wheel.rotation.z=side*u*2.641;
        halo.material=side<0?s.air<=.145?green:amber:s.air>=.86?green:amber;
      });
      lock.position.set(0,0,menu?-4.37:0);
      rotor.position.y=menu?-3.71:-2.706;
      needle.rotation.z=2.103-4.206*s.air;fan.rotation.z=s.impeller;
      light.material=s.jam?danger:s.pump>.12?green:amber;
      shard.visible=s.jam;shard.position.x=s.scrap*3.351;shard.rotation.z=.309+.113*Math.sin(t*6);
      const p=s.crew,f=Math.sin(p*Math.PI*.5);
      crew.root.visible=menu||p<1.939;
      crew.root.scale.setScalar(menu?1.132:.876);
      crew.root.position.set(menu?0:3.421*(p-1),.147*Math.sin(t*1.622),menu?2.277:-2.783+5.226*Math.min(1,1.741*f));
      crew.root.rotation.set(menu?-.174:.062,menu?-.48:Math.sin(Math.PI*(p-.662))*.484,
        menu?-.258:.16*Math.sin(t*.86),"YXZ");
      rescue.position.copy(crew.root.position).add(v(-1.4,1.728,1.616));
      rescue.intensity=crew.root.visible?1.74:0;
      crew.pose(t,.27,Math.sin(3.142*p)**2);
      if(menu)k.look(v(.528,.633,k.portrait?14.137:9.685),v(0,0,2.181),0,41);
      else{
        const d=Math.max(14.476,16.483/k.camera.aspect);
        k.look(v(0,0,d),v(),0,48);
        if(s.busy)k.burst(s,v(3.44,0,.82),1.142);
      }
    };
  }
  function flat(c,s){
    for(const d of [-1,1]){
      c.lineWidth=.29;c.strokeStyle=d<0?"#f99552":"#52f4ff";
      c.beginPath();c.arc(d*4,0,2.53,0,7);c.stroke();
      c.fillStyle="#999";c.fillRect(d*(4+(d<0?s.left:s.right)*5)-2,-2,4,4);
    }
    if(s.jam){c.fillStyle="#ff371c";c.fillRect(-1+s.scrap*4,3,2,.86);}
    c.fillStyle="#fff";c.fillRect((s.crew-1)*4-.5,-1.3,1,2.6);
  }
  return {init,step,event,hud,build,flat,choices:["외부 열기","펌프","내부 열기"],limit:48,
    hotkeys:{KeyQ:0,KeyE:2},night:true,summary:s=>"승무원 세 명 구조 · 잔해 "+s.cleared+"개 제거"};
})();
if(typeof module!=="undefined")module.exports=game;
