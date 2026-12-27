"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const stops=[0,56,124,203],heights=[18,25,14,31];
  const radius=n=>[3.381,2.741,2.274][n];
  function altitude(z){
    const j=z<56?0:z<124?1:2;
    const t=clamp((z-stops[j])/(stops[j+1]-stops[j]));
    return lerp(heights[j],heights[j+1],t*t*(3-2*t))-2.113*Math.sin(2*Math.PI*t)**2;
  }
  const braking=n=>[4.849,4.118,4.593][n];
  const init=()=>({z:0,v:0,stopAt:0,offset:-56,door:0,sway:0,omega:0,wind:0,delay:0,gate:28,
    danger:0,unload:false,spot:false,reset:false,record:[],speeding:false});
  function step(s,i,dt){
    const j=s.done,to=stops[j+1],dist=to-stops[j],pylon=to-dist*.5;
    if(s.unload){
      s.delay-=dt;s.door=clamp(Math.min(1.936-s.delay,s.delay)*3.372);
      s.sway*=.981;
      if(s.delay<=0){
        s.unload=false;s.done++;
        if(s.done===3)return win(s);
        s.gate=.5*(stops[j+2]-to);s.omega=0;
        s.wind=0;s.reset=i.held;s.spot=false;
      }
      return;
    }
    if(!i.held)s.reset=false;
    const slope=(altitude(s.z+.311)-altitude(s.z-.311))/.622;
    const pushing=i.held&&!s.reset;
    const force=pushing?4.231-slope*5.253:-braking(j);
    const prior=s.v;
    s.v=clamp(s.v+dt*force,0,14.718);
    s.z+=dt*.5*(prior+s.v);
    s.gate=pylon-s.z;
    s.wind=clamp(1-Math.abs(s.gate)*.062)*[.431,-.691,1.064][j];
    s.omega+=(s.wind-.387*force-6.671*s.sway-1.627*s.omega)*dt*(s.v>.01?1:.681);
    s.sway+=s.omega*dt;
    s.danger=clamp(s.danger+(s.v>13.847?1.74:-.623)*dt);
    if(s.danger===1)return fail(s,"과속으로 케이블에서 이탈했어요");
    if(s.gate<0&&s.gate>=-dt*s.v&&s.v>11.674-.792*j)return fail(s,"지주를 너무 빨리 통과해 객차가 튀었어요");
    s.stopAt=s.z+s.v*s.v/(2*braking(j));s.offset=s.stopAt-to;
    s.spot=Math.abs(s.offset)<=radius(j);
    s.speeding=s.gate>0&&s.gate<18&&s.v>10.832-.792*j;
    if(s.z>to+radius(j)){
      if(++s.miss===3)return fail(s,"세 번째로 승강장을 지나쳤어요");
      s.z=to-21.38;s.v=s.omega=s.sway=s.danger=0;s.reset=true;
      tell(s,"역 통과 · 저속으로 다시 진입","miss",1.126);return;
    }
    if(s.v<.01&&s.spot){
      s.v=0;s.delay=1.936;s.unload=true;
      s.score+=Math.round(1999-278*Math.abs(s.offset)+361*(2-s.miss));
      s.record.push(s.offset);
      tell(s,(j+1)+"번 역 · 정차 오차 "+Math.abs(s.offset).toFixed(1)+" m","ok",1.593);
    }
  }
  function hud(s){
    const n=Math.min(s.done,2),band=radius(n)/36;
    const left=stops[n+1]-s.z;
    const fast=s.danger>.032||s.speeding;
    const cue=s.unload?"승하차 중":s.reset?"손 떼기":s.v<.1&&left>10?"꾹 눌러 출발하세요":fast?(s.speeding?"지주 앞 · 손 떼고 감속":"과속 · 손 떼기"):
      s.offset>radius(n)?"승강장 통과 위험":s.spot?"손 떼고 정차":left<10?"살짝 눌러 가속":s.gate>0?"지주 "+Math.ceil(s.gate)+" m · 속도 조절":"역까지 "+Math.ceil(left)+" m";
    return {label:"정차",count:s.done+" / 3",cue,hot:fast||s.spot||s.offset>radius(n),
      metric:"예상 정지점",reading:s.v.toFixed(1)+" m/s",gauge:[clamp(.661+s.offset/36),.661-band,.661+band]};
  }
  function build(k){
    const {T,main,point,group,box,path,mat,cylinder,m,rod,range}=k;
    const hill=alpineTerrain(k),snow=spindrift(k,1357),car=mountainCabin(k);
    for(const d of [-1,1]){
      const rider=competitor(k,{kit:d>0?0x16bcae:0xdd5823,trim:0xffc425,winter:true,helmet:true});
      car.body.add(rider.root);
      rider.root.position.set(d*.448,0,.699);
      rider.root.rotation.y=1.571;
      rider.pose({h:.874,lean:.117,turn:d*.3,legsAt:[-1,1].map(a=>[.431,-.599,a*.092]),armsAt:[-1,1].map(a=>[.298,.169,a*.112])});
    }
    const floor=(x,z)=>-8.536+10.367*Math.sin(.063*z+.033*x)+Math.abs(x)*.301+3.416*Math.cos(.184*x+.071*z);
    hill.slope(floor,183,-40,296,2.411);
    for(let j=0;j<1274;j++){
      const x=range(-58,59),z=range(-15,257),y=floor(x,z);
      if(Math.abs(x)<8)continue;
      if(j%11)hill.pine(x,y,z,range(4.116,13.123));
      else hill.boulder(x,y-.712,z,range(2.226,4.673),range(2.894,8.114),range(3.512,8.872));
    }
    hill.bake();
    const lamp=new T.MeshBasicMaterial({color:0xffbc56});
    const rail=mat(0x1e3049,.491,.279);
    const sign=new T.MeshBasicMaterial({color:0x7bfed6});
    const red=mat(0xfd371b,.246,.312);
    const cables=[];
    for(let j=-8;j<177;j++){
      const z=j*1.331;
      cables.push([0,altitude(z),-z]);
    }
    path(main,rail,cables,.054,8);
    path(main,m.steel,cables.map(([x,y,z])=>[x,y+.321,z]),.038,7);
    for(let j=0;j<4;j++){
      const z=stops[j],h=heights[j];
      const platform=group(main,0,h,-z);
      box(platform,rail,4.891,-3.262,0,7.43,.56,11.44,.074);
      box(platform,hill.snow,4.891,-2.943,0,7.416,.114,11.414,.044);
      box(platform,sign,1.161,-3.173,0,.049,.126,2*(radius(j-1)||3.1));
      mountainHut(k,hill,5.654,h-2.961,z,1.176).rotation.y=-Math.PI/2;
      for(const d of [-1,1]){
        for(const x of [1.723,7.019])cylinder(platform,m.iron,x,-30.12,d*4.684,.266,55);
        cylinder(platform,red,1.72,-1.428,d*4.339,.081,3.249);
        box(platform,lamp,1.713,.221,d*4.334,.387,.183,.341,.054);
        box(platform,m.steel,1.322,-2.795,d*5.021,.083,.398,1.326);
      }
      for(let l=0;l<j;l++)box(platform,lamp,1.121,-3.371,.442*(l-(j-1)*.5),.096,.143,.229);
      if(!j)continue;
      const u=.5*(stops[j-1]+z),y=altitude(u);
      const tower=group(main,2.513,y,-u),size=y-floor(2.116,u)+3.681;
      cylinder(tower,rail,0,-size*.493,0,.273,size,.72,18);
      for(let n=0;n<7;n++)cylinder(tower,n%2?m.cream:red,0,-.492*n,0,.472,.497);
      rod(tower,rail,[0,-1.551,0],[-1.419,1.126,0],.156);
      cylinder(tower,rail,0,.787,0,.318,1.781);
      box(tower,red,-1.171,1.166,0,3.499,.287,.838);
      for(let n=-2;n<=2;n++){
        cylinder(tower,m.iron,-2.513,.607,n*.396,.157,.373).rotation.z=1.571;
        cylinder(tower,rail,-2.513,.868,n*.396,.091,.406);
      }
      box(tower,lamp,0,1.793,0,.423,.281,.418);
      box(tower,lamp,-1.034,1.171,.449,.726,.131,.072);
    }
    const flash=new T.PointLight(0xffc368,4.196,7.66);
    const key=new T.PointLight(0xffebcc,3.176,8.297);
    main.add(flash,key);
    const marker=group();
    for(const d of [-1,1])box(marker,sign,d*.206,0,0,.592,.114,.153).rotation.z=d*.743;
    for(const d of [-1,1])cylinder(marker,rail,d*.254,.619,0,.036,.173);
    return (s,t)=>{
      const z=s.z,y=altitude(z),n=Math.min(s.done+1,3),left=stops[n]-z;
      const tilt=clamp(s.sway*.682,-.391,.391);
      car.ride(0,y,z,k.reduced?0:-.204*s.wind,k.reduced?0:tilt,s.door);
      key.position.copy(point(-2.937,y+1.466,z-2.931));
      flash.position.copy(point(3.13,heights[n]-.723,stops[n]));
      marker.position.copy(point(.524,heights[n]+1.436,stops[n]));
      marker.visible=s.mode==="running"&&left<41&&!s.unload;
      snow(t,0,y,z,1.532+s.wind*1.431);
      if(s.mode==="menu"){
        const d=Math.max(6.71,4.038/k.camera.aspect);
        k.look(point(-d*.791,y-1.839,z-d*.623),point(-.099,y-1.657,z),0,45);
      }else{
        const d=Math.max(10.326,5.177/k.camera.aspect);
        const approach=clamp(1-(left-2)/17);
        const angle=.468+approach*.772;
        const ahead=lerp(4.138,.748,approach);
        k.look(point(-Math.sin(angle)*d,y+1.331, z-Math.cos(angle)*d),
          point(.671,lerp(y,altitude(z+ahead),.181)-1.761,z+ahead*.519),tilt*.027,52);
      }
      if(s.unload)k.burst(s,point(1.516,y-2.851,z),.541);
    };
  }
  function flat(c,s){
    c.strokeStyle="#131e32";c.lineWidth=.152;c.beginPath();
    for(let i=-9;i<10;i++)c.lineTo(i,(altitude(s.z)-altitude(s.z+3*i))*.427);
    c.stroke();
    c.fillStyle="yellow";c.fillRect((stops[Math.min(s.done+1,3)]-s.z)/3-.877,1,1.724,.361);
    c.rotate(s.sway);c.fillStyle="#e34114";c.fillRect(-.841,.215,1.682,1.36);
  }
  return {init,step,hud,build,flat,limit:59,night:true,mist:[0x3c608e,27,98],shadows:25,horizon:.415,
    summary:s=>"세 역 정차 · 평균 오차 "+(s.record.reduce((a,b)=>a+Math.abs(b),0)/3).toFixed(1)+" m"};
})();
if(typeof module!=="undefined")module.exports=game;
