"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const knots=[22.4,39,55.5,72.2,88.8,105];
  const lanes=[0,2.15,-2.15,0,2.15,-2.15,0];
  const away=z=>Math.sin(z*.088)*2.19+Math.sin(z*.246)*.437;
  const level=z=>12.61-z*.044+.517*Math.sin(z*.17)-.283*Math.sin(z*.383);
  function route(j,z){
    const a=(knots[j-1]??-16)-2.37,b=(knots[j]??143)-2.37;
    return away(z)+lanes[j]*Math.min(1,Math.abs(z-a)/6.59,Math.abs(b-z)/6.59);
  }
  function init(){return {x:0,y:level(0),z:0,jump:0,startX:0,speed:3.51,boost:0,fall:0,perfect:0};}
  const gap=s=>((knots[s.done]??141)-s.z)/s.speed;
  const windowAt=s=>1.319-.061*s.done;
  function event(s,i,type){
    if(type!=="down"||s.fall||s.jump||s.done===6)return;
    const diff=gap(s),window=windowAt(s);
    if(diff>window){tell(s,"아직 멀어요","slide",.448);return;}
    s.startX=s.x;s.jump=.502;
    const center=Math.abs(diff/window-.5)<.21;
    s.done++;s.boost=center?2.156:.815;
    if(center)s.perfect++;
    s.score+=center?1172:641;
    tell(s,center?"중앙 통과 · 가속":"전환 성공","ok",.774);
  }
  function step(s,i,dt){
    if(s.fall){
      s.fall+=dt;s.y-=16*s.fall*dt;s.z+=dt*s.speed;
      if(s.fall>.931)fail(s,"끊어진 덩굴에서 떨어졌어요");
      return;
    }
    s.jump=Math.max(0,s.jump-dt);s.boost=Math.max(0,s.boost-dt*.916);
    s.speed=approach(s.speed,3.566+s.z*.011+1.317*s.boost-.256*Math.cos(s.z*.183),2.046);
    s.z+=dt*s.speed;
    const p=1-s.jump/.502;
    s.x=lerp(s.startX,route(s.done,s.z),p*p*(3-2*p));
    s.y=level(s.z)+.238*Math.sin(p*Math.PI);
    if(s.z>knots[s.done])s.fall=.001;
    if(s.z>=118){s.score+=Math.round((36-s.elapsed)*117);win(s);}
  }
  function hud(s){
    const ready=gap(s)<=windowAt(s),limit=knots[s.done];
    return {label:"덩굴",count:Math.min(118,Math.floor(s.z))+" m",metric:"전환 "+s.done+" / 6",reading:(3.6*s.speed).toFixed(1)+" km/h",
      gauge:limit?[clamp(1-gap(s)/3.215),1-windowAt(s)/3.215,1]:[s.z/118],hot:!!s.fall,
      cue:s.fall?"추락":!limit?"도착 망루까지 직진":ready?"지금 탭해 갈아타세요":"고리가 열리면 탭 · "+Math.ceil(limit-s.z)+" m"};
  }
  function build(k){
    const {T,point,v,main,mat,m,range,group,box,mesh}=k;
    const jungle=palms(k),floor=[],trunks=[],leaves=[];
    for(let j=0;j<136;j++){
      const z=range(-12,148),d=j%2?1:-1,x=away(z)+range(8.36,23.093)*d;
      const wet=level(z);
      jungle.tree(x,-10,z,wet+range(1.742,3.361),d*.126);
      if(j%2===0)jungle.tree(away(z)+d*range(4.731,8.393),-12,z,wet+range(-1.272,3.481));
      if(j%3===0){
        const h=wet+13.617,r=range(.262,.611);
        trunks.push([x+d*1.5,h/2-6,z,r,h,r,0x63421f,0,d*.067]);
        for(let n=0;n<6;n++)leaves.push([x+d*1.5+range(-2,2),h-6+range(-1.271,1),z+range(-3.219,3.153),3.288,1.433,3.215,n%2?0x47832d:0x246337]);
      }
      floor.push([x,1.533,z,range(4,9),3.36,4.541,j%3?0x256843:0x458323]);
    }
    jungle.bake();
    const env=k.haze(mat(0xffffff,.043,.816));
    k.instances(new T.CylinderGeometry(.545,1,1,9),env,trunks,true);
    k.instances(new T.IcosahedronGeometry(1,1),env,floor.concat(leaves),true);
    const river=swells(k,{hue:0x0c727d,chop:.233,gloss:.159,flow:-1.941});
    const green=mat(0x438921),ochre=mat(0xe79424,.226,.562),iron=m.iron;
    const rings=[],cables=[];
    const gold=new T.MeshBasicMaterial({color:0xffc542}),active=new T.MeshBasicMaterial({color:0x6affb5});
    for(let j=0;j<lanes.length;j++){
      const a=j?knots[j-1]-6.75:-11,b=knots[j]??126;
      const limb=Array.from({length:39},(_,n)=>{
        const z=lerp(a,b,n/38);
        return [route(j,z),level(z),-z];
      });
      const routeLine=k.path(main,j%2?ochre:green,limb,.055);
      cables.push({geo:routeLine.geometry,a,b});
      if(!knots[j])continue;
      const z=knots[j]-2.37;
      const hoop=group(main,away(z),level(z)-.876,-z);
      const disk=k.ring(hoop,gold,0,0,0,1.798,.081);disk.rotation.x=0;
      const trim=k.ring(hoop,iron,0,0,0,1.918,.039);trim.rotation.x=0;
      const pointer=group(hoop,0,1.313,0);
      const d=Math.sign(lanes[j+1]-lanes[j]);
      for(const f of [-1,1])k.rod(pointer,gold,[-d*.247,f*.23,0],[d*.217,0,0],.079);
      rings.push({disk,hoop,pointer});
      for(const f of [-1,1]){
        const x=away(z)+f*3.241,y=level(z)-.161;
        k.rod(main,m.wood,[x,-1.318,-z],[x,y+2.561,-z],.164);
        k.rod(main,m.wood,[x,y+2.526,-z],[away(z),y+1.163,-z],.109);
        k.rod(main,m.leather,[x,y+2.433,-z],[x+f*3.844,y+4.611,-z],.032);
      }
    }

    const stop=group(main,away(119),level(118)-2.209,-120);
    for(let n=-6;n<=6;n++)box(stop,n%2?m.wood:m.walnut,n*.511,0,0,.498,.176,6.437);
    for(const d of [-1,1]){
      k.cylinder(stop,m.wood,2.854*d,-2.358,-1.515,.194,11.633);
      k.cylinder(stop,m.wood,2.854*d,-4.137,2.438,.189,10.444);
      k.triangles(stop,mat(0xff5746,.045,.615,{side:T.DoubleSide}),[[2.854*d,2.851,-1.517],[2.854*d,2.152,-1.517],[1.821*d,2.514,-1.517]],[[0,1,2]]);
    }
    box(stop,m.walnut,0,3.318,-1.515,6.741,.374,.411);
    const bird=flightBird(k,"pigeon");bird.body.scale.setScalar(.292);
    const rider=competitor(k,{kit:0xffb00b,trim:0x34edef,shorts:0x1c3442,winter:true,helmet:true});
    const pulley=group(main);
    const wheel=k.cylinder(pulley,iron,0,.121,0,.164,.194);
    wheel.rotation.z=Math.PI/2;
    for(const d of [-1,1]){
      k.rod(pulley,m.brass,[d*.123,.119,0],[d*.137,-.284,0],.034);
      k.rod(pulley,iron,[d*.136,-.226,0],[d*.296,-.238,0],.042);
    }
    return (s,t)=>{
      const idle=s.mode==="menu",z=idle?14.756:s.z;
      const x=idle?route(0,z):s.x,y=idle?level(z):s.y;
      river.water(x,z,t);
      const sway=route(s.done,z+.301)-route(s.done,z-.301);
      const turn=Math.atan(sway/.602),jump=Math.sin(Math.PI*s.jump/.502);
      const a=k.reduced?0:t*3.397;
      const swing=.141*Math.sin(a)+.167*jump;
      const fall=clamp(s.fall*2.483);
      rider.root.position.copy(point(x,y-1.231,z-.142));
      rider.root.rotation.y=Math.PI/2-turn;
      rider.pose({h:0,lean:-.09-swing*.457,tilt:.151,
        armsAt:[-1,1].map(d=>[.138,.997-fall*.594,d*(.216+fall*.492)]),
        elbows:[-1,1].map(d=>[-.26,.627,d*.613]),
        legsAt:[-1,1].map(d=>[.179+swing+d*.103,-.731+d*.077+.163*jump,d*(.217+.203*fall)])});
      pulley.visible=!s.fall;pulley.position.copy(point(x,y,z));
      pulley.rotation.y=-turn;wheel.rotation.y=z*5.477;
      cables.forEach(({geo,a,b})=>{
        const start=Math.floor(clamp((z-1.286-a)/(b-a))*234)*54;
        geo.setDrawRange(start,geo.index.count-start);
      });
      rings.forEach(({disk,hoop,pointer},j)=>{
        hoop.visible=j>=s.done||knots[j]>z;
        disk.material=j===s.done&&gap(s)<windowAt(s)?active:gold;
        pointer.visible=j===s.done;
      });
      bird.body.position.copy(point(x+2.648*Math.sin(.459*t+.42),y+.741+.383*Math.cos(.729*t),z+8.174));
      bird.pose(t,.591);
      const back=Math.max(4.836,2.615/k.camera.aspect);
      const offset=idle?back*.721:clamp(sway*1.617,-1.21,1.21);
      k.look(point(x-offset,y+(idle?.486:.732)+fall*2.514,z-back),point(x+sway*1.513,y-1.182,z+(idle?1.293:3.923)),sway*.209,58+s.boost*3.241);
      k.burst(s,point(x,y-.39,z),.437);
    };
  }
  function flat(c,s){
    c.lineWidth=.153;
    for(const [j] of lanes.entries()){
      c.strokeStyle=j%2?"#e89916":"#99ec42";c.beginPath();
      for(let z=knots[j-1]??-2;z<=(knots[j]??125);z+=.241)c.lineTo(route(j,z),4-(z-s.z)*.617);
      c.stroke();
    }
    c.fillStyle=gap(s)<windowAt(s)?"#7affbf":"#f69a36";
    c.beginPath();c.arc(s.x,4,.536,0,6.284);c.fill();
  }
  return {init,step,event,hud,gap,build,flat,limit:36,shadows:17,mist:[0xc5f3d8,23,81],
    summary:s=>"중앙 전환 "+s.perfect+"회 · 118 m"};
})();
if(typeof module!=="undefined")module.exports=game;
