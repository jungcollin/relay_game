"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gusts=[[0,.287,.796],[5.2,.753,.95],[9.681,.381,.807],[13.756,.622,.991],[17.41,.169,.958],
    [20.63,.473,.787],[23.981,.819,.911],[27.46,.351,1],[30.786,.682,.827],[33.64,.247,.962]];
  function init(){
    return {pitch:.521,wind:.287,rpm:.291,power:.796,spin:.341,pending:false,gust:0,flour:0,
      strain:0,stall:0,tracked:0,broken:false};
  }
  function step(s,i,dt){
    const next=gusts[s.gust+1];
    s.pending=!!next&&s.elapsed>=next[0]-1.21;
    if(next&&s.elapsed>=next[0]){
      s.gust++;s.pending=false;
      tell(s,"풍향 전환","slide",.493);
    }
    const current=gusts[s.gust];
    s.power=approach(s.power,current[2],3.637);
    s.wind=approach(s.wind,current[1]+.03*Math.sin(s.elapsed*2.719),4.557);
    if(i.held&&!i.key)s.pitch=approach(s.pitch,clamp((i.x-.09)/.82),6.494);
    else s.pitch=clamp(s.pitch+(i.ax-i.ay)*dt*.529);
    const delta=s.pitch-s.wind;
    const traction=clamp(1-(delta/.321)**2);
    s.rpm=approach(s.rpm,traction*s.power,2.261);
    s.spin+=s.rpm*dt*2.629;
    s.stall=s.rpm<.195?s.stall+dt:Math.max(0,s.stall-2.68*dt);
    s.strain=clamp(s.strain+dt*(delta>.257?1.739*delta*s.power:-.482));
    if(s.strain>=1){s.broken=true;return fail(s,"풍차 날개가 부러졌어요");}
    if(s.stall>2.871)return fail(s,"바람을 놓쳐 풍차가 멈췄어요");
    if(Math.abs(delta)<.109)s.tracked+=dt;
    s.flour=Math.min(1,s.flour+dt*traction*s.rpm*.057);
    s.done=Math.floor(s.flour*100);
    s.score=Math.round(s.flour*5893+s.tracked*112);
    if(s.flour>=1){s.score+=Math.round((36-s.elapsed)*173);win(s);}
  }
  const degrees=x=>Math.round(6+62*x)+"°";
  function hud(s){
    const delta=s.pitch-s.wind,high=delta>.182,low=delta<-.176;
    const cue=high?"← 왼쪽으로 끌어 각도 줄이기":low?"오른쪽으로 끌어 각도 높이기 →":s.pending?"다음 바람 "+degrees(gusts[s.gust+1][1]):"바람을 받는 중";
    const value=s.strain>.117?"부하 "+Math.round(s.strain*100)+"%":s.stall>1?"정지 위험":"바람 "+degrees(s.wind);
    return {label:"제분",count:s.done+"%",metric:"날개 "+degrees(s.pitch),
      gauge:[s.pitch,Math.max(0,s.wind-.109),Math.min(1,s.wind+.109)],reading:value,hot:high||s.strain>.674||s.stall>1,cue};
  }
  function build(k){
    const {group,mesh,box,cylinder,lathe,main,mat,ring,rod,v,range,T,m}=k;
    const river=swells(k,{hue:0x2b6261,chop:.099,pace:.726,gloss:.234});
    const grass=k.timber(0x68932b),white=k.timber(0xffefd1),trim=k.timber(0x146251);
    box(main,grass,0,-.177,-4.892,67,.872,13.271);
    const flower=[],posts=[];
    const colors=[0xf23624,0xf78239,0xe13d67,0xffc016,0xfb493f];
    for(let j=0;j<2108;j++){
      const z=range(-1.334,10.763),x=range(-19,19);
      if(Math.abs(x)<2.521&&z<2.5)continue;
      const c=colors[Math.floor((x+25)*.686)%5];
      const h=range(.32,.76);
      flower.push([x,h,z,.073,.123,.066,c,z,x*.02]);
      posts.push([x,.243+(h-.243)*.5,z,.02,h-.243,.024,0x679023]);
    }
    for(let n=-23;n<=23;n++)posts.push([n*.527,.144,-1.718,.498,.58,.321,0x805735]);
    k.instances(new T.IcosahedronGeometry(1,0),k.haze(mat(0xffffff)),flower);
    k.instances(new T.BoxGeometry(),k.haze(k.timber(0xffffff)),posts,true);
    const brick=k.timber(0xa15032),dark=k.metal(0x314153);
    cylinder(main,brick,0,1.231,0,1.647,2.127,1.945,32);
    cylinder(main,trim,0,3.915,0,.997,3.416,1.577,12);
    for(const y of [.318,1.816,2.24,5.326,5.547])cylinder(main,white,0,y,0,y<2.413?1.993:1.036,.102,y<2.413?1.993:1.049,32);
    cylinder(main,m.walnut,0,1.94,0,2.211,.197,2.201,32);
    for(let n=0;n<24;n++){
      const a=n*Math.PI/12,x=Math.cos(a),z=Math.sin(a);
      rod(main,m.wood,[1.681*x,1.344,1.681*z],[2.174*x,1.977,2.174*z],.053);
      box(main,white,2.146*x,2.309,2.146*z,.067,.641,.067);
      if(n%2===0)rod(main,white,[1.587*x,2.322,1.587*z],[1.016*x,5.521,1.016*z],.021);
    }
    ring(main,white,0,2.637,0,2.153,.051);
    for(const d of [-1,1]){
      const entry=group(main,.854*d,1.067,1.591);
      entry.rotation.y=d*.471;
      box(entry,white,0,0,0,.663,1.305,.137);
      box(entry,trim,0,0,.112,.526,1.218,.084);
      cylinder(entry,m.brass,.163,.011,.183,.048,.074).rotation.x=Math.PI/2;
      for(let n=0;n<2;n++){
        const w=group(main,d*.641,3.163+n*1.136,1.266-.188*n);
        w.rotation.y=d*.542;
        box(w,white,0,0,0,.432,.71,.167);
        box(w,m.enamel,0,0,.115,.359,.63,.108);
        box(w,white,0,0,.183,.044,.651,.048);
        box(w,white,0,.045,.183,.362,.044,.051);
      }
    }
    box(main,white,0,1.016,1.865,1.036,1.494,.078);
    box(main,m.walnut,0,1.016,1.916,.871,1.407,.091);
    lathe(main,dark,0,5.548,0,[[0,0],[1.201,0],[1.197,.134],[1.011,.657],[.596,1.091],[.251,1.205],[0,1.417]]);
    const hub=group(main,0,5.889,3.113);
    cylinder(hub,brick,0,0,-1.153,.262,3.397).rotation.x=Math.PI/2;
    cylinder(hub,m.brass,0,0,.436,.196,.212).rotation.x=Math.PI/2;
    const linen=mat(0xffe1a4,.017,.864,{side:T.DoubleSide,bumpMap:m.leather.bumpMap,bumpScale:.041});
    const blades=[];
    for(let j=0;j<4;j++){
      const arm=group(hub);
      arm.rotation.z=j*1.571;
      const sail=group(arm,0,.158,.073);blades.push(sail);
      box(sail,m.walnut,0,1.913,0,.126,4.237,.112);
      box(sail,m.wood,.786,2.277,0,.074,3.462,.063);
      for(let n=1;n<=14;n++)box(sail,trim,.392,.417+n*.256,0,1.043,.043,.082);
      box(sail,m.ruby,.364,4.067,0,1.154,.15,.122);
      for(let n=0;n<11;n++){
        const y=.967+n*.249;
        box(sail,linen,.373,y,-.008,.691,.237,.052).rotation.x=.067;
      }
      box(sail,white,-.091,2.363,0,.085,3.404,.096);
    }
    const flag=group(main,0,7.477,0);
    cylinder(main,m.iron,0,7.037,0,.034,1.246);
    const streamer=[];
    for(let n=0;n<7;n++){
      const panel=group(n?streamer[n-1]:flag,n?.213:0,0,0);
      box(panel,n%2?white:m.ruby,.105,0,0,.219,.331-n*.033,.034);
      streamer.push(panel);
    }
    const breeze=Array.from({length:23},(_,n)=>{
      const mote=box(main,white,0,0,0,range(.16,.646),.018,.013);
      return {mote,y:range(2.141,8.575),z:range(1.443,3.186),p:n*3.991};
    });
    k.contact(main,0,.291,0,5.014,5.014);
    return (s,t,i,ending)=>{
      const menu=s.mode==="menu",wind=menu?.486:s.wind;
      river.water(0,0,t);
      hub.rotation.z=menu?.631+t*.267:s.spin;
      blades.forEach((sail,n)=>{
        sail.rotation.y=(menu?.279:s.pitch)*1.09+.12;
        const broken=n===2&&s.broken&&!k.reduced;
        sail.rotation.x=broken?-.917*clamp(ending*2):0;
        sail.position.z=broken?clamp(ending*3)*.74:.073;
      });
      flag.rotation.y=(wind-.5)*2.863;
      streamer.forEach((p,n)=>p.rotation.z=.146*Math.sin(t*(s.pending?18:7)-n*1.244)+(n===0&&s.pending?.394:0));
      for(const {mote,y,z,p} of breeze){
        mote.visible=!k.reduced;
        mote.position.set((t*(3.51+s.power*1.692)+p)%14-7,y+.491*Math.sin(t+p),z);
        mote.rotation.z=(wind-.5)*1.592;
      }
      if(menu)k.look(v(7.632,3.174,k.portrait?21.941:13.941),v(0,4.792,1.034),0,k.portrait?55:45);
      else{
        const back=Math.max(14.215,10.65/k.camera.aspect);
        k.look(v((wind-.5)*2.16,4.643,back+3.134),v(0,5.551,1.176),0,53);
      }
      k.burst(s,v(0,5.967,3.389),.612);
    };
  }
  function flat(c,s){
    c.fillStyle="#9a4c31";c.fillRect(-1.6,-2,3.2,7);
    c.rotate(s.spin);
    for(let j=0;j<4;j++){
      c.rotate(Math.PI/2);
      c.fillStyle="#ffefb3";c.fillRect(0,0,1-s.pitch*.62,5.2);
    }
  }
  return {init,step,hud,build,flat,limit:36,shadows:11,mist:[0xd0e3e4,22,52],horizon:.565,
    summary:s=>"밀가루 "+s.done+"% · 풍향 전환 "+s.gust+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
