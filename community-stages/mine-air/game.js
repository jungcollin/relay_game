"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const fan=n=>4.2+8.2*n;
  const curtain=n=>8.355+8.2*n;
  const shelter=38.42;
  function init(){
    return {z:.381,steps:0,speed:0,gas:.377,exhaust:false,rotors:[0,0,0,0],
      opening:[0,0,0,0],stall:false,tripped:false,peak:0,toggles:0};
  }
  function action(s){
    if(s.done>=4)return "exit";
    if(s.z>curtain(s.done)-2.944)return "door";
    if(s.z>fan(s.done)-2.623&&s.z<fan(s.done)+1.073)return "fan";
    return "walk";
  }
  function event(s,i,type){
    if(type!=="up"||i.hold>.288||i.drag||s.cooldown)return;
    const act=action(s);
    s.cooldown=.233;
    if(act==="fan"){
      s.exhaust=!s.exhaust;s.stall=false;
      s.toggles++;
      tell(s,s.exhaust?"배기 가동":"방향 전환","switch",.517);
    }else if(act==="door"){
      if(s.gas>.395||!s.exhaust){
        tell(s,"잠금 · 배기 필요","miss",.642);return;
      }
      s.score+=Math.round(1647-473*s.gas);
      s.done++;s.exhaust=false;
      tell(s,"풍문 열림 "+s.done+"/4","ok",.608);
    }
  }
  function step(s,i,dt){
    const motion=i.held&&i.drag?clamp((i.startY-i.y)*5.157,-1,1):-i.ay;
    const pace=motion*1.844*(s.gas>.781?.711:1);
    s.speed=approach(s.speed,pace,9.564);
    const previous=s.z;
    const lo=s.done?curtain(s.done-1)-2.944:.38;
    const closed=s.done<4?curtain(s.done)-1.314:shelter;
    const barrier=s.opening[s.done-1]<.829?curtain(s.done-1)-1.161:closed;
    s.z=clamp(s.z+s.speed*dt,lo,barrier);
    s.steps+=Math.abs(s.z-previous);
    if(s.done===2&&!s.tripped&&s.z>=fan(2)-.749&&s.exhaust){
      s.tripped=s.stall=true;s.exhaust=false;
      tell(s,"팬 정지 · 재가동","miss",.656);
    }
    for(let j=0;j<4;j++){
      const on=s.done>j||s.done===j&&s.exhaust;
      const speed=s.stall&&j===s.done?0:on?9.321:-2.481;
      s.rotors[j]+=dt*speed;
      if(j<s.done){
        const old=s.opening[j];
        s.opening[j]=clamp(old+dt*1.471);
        if(old<.87&&s.opening[j]>=.87)s.gas+=.122;
      }
    }
    const vent=s.exhaust?.145+.018*s.done:s.done===4?.195:0;
    s.gas=clamp(s.gas+dt*(.063+.008*s.done+.017*Math.abs(motion)-vent),.047,1);
    s.peak=Math.max(s.gas,s.peak);
    if(s.gas>=1)return fail(s,"갱도에 가스가 가득 찼어요");
    if(s.z>=shelter){s.score+=Math.round(108*(52-s.elapsed)+1158*(1-s.peak));win(s);}
  }
  function hud(s){
    const act=action(s),near=act==="fan";
    const missed=!s.exhaust&&s.z>fan(s.done)+1.071;
    const cue=act==="exit"?"대피소로 전진":missed?"↓ 팬으로 돌아가기":s.stall?"탭해 재가동":
      near&&!s.exhaust?"탭해 바람 방향 바꾸기":act==="door"?s.gas>.395?"배기 중 · 잠시 정지":"탭해 문 열기":
      s.exhaust?"풍문까지 전진":"↑ 위로 끌어 팬까지 이동";
    return {label:"대피소까지",count:Math.ceil(shelter-s.z)+" m",metric:"가스 위험도 "+Math.round(s.gas*100),
      reading:"풍문 "+s.done+"/4",gauge:[s.gas,0,.395],cue,hot:missed||s.gas>.769||s.stall};
  }
  function build(k){
    const {main,T,m,v,box,ring,rod,group,mat,cylinder,instances,range,point}=k;
    const stone=k.texture(graniteMap);
    const shale=k.haze(mat(0x6b5a52,.094,.729,{map:stone,bumpMap:stone,bumpScale:.093}));
    const timber=k.haze(k.timber(0xffffff));
    const ink=k.haze(mat(0x232331,.247,.542));
    const orange=mat(0xd44909,.176,.474),mint=mat(0x2c898a,.153,.672);
    const lit=c=>k.haze(new T.MeshBasicMaterial({color:c}));
    const alarm=lit(0xff5a26),white=lit(0xffead4),safe=lit(0x51ffbf),bulb=lit(0xffbb54);
    const wood=[],rocks=[],ties=[],lamps=[];
    for(const d of [-1,1]){
      box(main,shale,2.92*d,1.729,-20,.884,5.146,51.14);
      for(let j=0;j<384;j++){
        const z=range(-3,43),r=range(.217,.854);
        rocks.push([d*2.722,range(-.617,4.243),z,r,.729,r,0x97817f,j,.616*Math.sin(j)]);
        rocks.push([d*range(.689,2.334),-.04,z,.114,.149,.196,0xbd967a,z,.3*j]);
      }
      box(main,ink,d*.519,.13,-19,.097,.117,47);
      rod(main,m.iron,[d*1.739,3.071,3],[d*1.739,3.071,-41],.114);
      rod(main,orange,[d*1.56,3.107,3],[d*1.56,3.107,-41],.046);
    }
    box(main,shale,0,3.844,-20,6.601,.72,58);
    box(main,shale,0,-.264,-20,6.601,.47,58);
    for(let n=-2;n<=21;n++){
      const z=.83+2.052*n;
      for(const d of [-1,1]){
        wood.push([d*2.161,1.595,z,.278,3.661,.304,0xaf724d,0,d*.047]);
        wood.push([d*1.711,2.758,z,1.207,.216,.228,0x884323,0,-.851*d]);
        ties.push([d*2.091,2.387,z,.333,.217,.333,0x392833]);
      }
      wood.push([0,3.293,z,4.581,.326,.363,0x995a32]);
      if(n%2){
        wood.push([0,3.035,z,.49,.16,.453,0x232222]);
        lamps.push([0,2.882,z,.361,.148,.327,0xffc35a]);
      }
      for(let j=0;j<3;j++)wood.push([0,.039,z+.684*j,1.556,.113,.217,0x874430]);
    }
    instances(new T.BoxGeometry(),timber,wood.concat(ties),true);
    instances(new T.DodecahedronGeometry(1,0),shale,rocks,true);
    instances(new T.BoxGeometry(),bulb,lamps);
    const units=Array.from({length:4},(_,j)=>{
      const d=j%2?-1:1;
      const p=group(main,d*1.269,1.351,-fan(j));
      p.rotation.y=-d*.34;
      cylinder(p,ink,0,0,-.183,.881,.523,.884,24).rotation.x=1.571;
      ring(p,m.steel,0,0,.128,.801,.086).rotation.x=0;
      const status=ring(p,alarm,0,0,.154,.899,.047);status.rotation.x=0;
      for(const e of [-1,1])box(p,m.iron,e*.48,-.839,0,.079,1.117,.172);
      const rotor=group(p,0,0,.162);
      for(let n=0;n<6;n++){
        const blade=group(rotor);blade.rotation.z=n*1.0472;
        box(blade,m.steel,0,.454,0,.333,.537,.044,.016).rotation.y=.473;
      }
      cylinder(p,orange,0,0,.267,.211,.192,.204,16).rotation.x=1.571;
      for(let n=1;n<=4;n++){
        ring(p,m.iron,0,0,.414,.191*n,.014).rotation.x=0;
        rod(p,m.iron,[.838*Math.sin(n*.784),.838*Math.cos(n*.784),.41],
          [-.838*Math.sin(n*.784),-.838*Math.cos(n*.784),.41],.018);
      }
      const symbol=group(p,0,1.213,.17);
      box(symbol,ink,0,0,0,1.047,.497,.166);
      const arrow=group(symbol,0,0,.117);
      for(const e of [-1,1])rod(arrow,white,[.197*e,-.12,0],[0,.136,0],.051);
      const frame=group(main,0,0,-curtain(j));
      const doors=[-1,1].map(e=>{
        const door=group(frame,e*1.029,1.651,0);
        box(door,mint,0,0,0,2.048,3.284,.173);
        for(let n=-3;n<=3;n++)box(door,ink,n*.284,0,.091,.014,3.194,.026);
        for(const h of [-1,1]){
          box(door,m.wood,0,h*1.462,.117,2.067,.206,.091);
          box(door,m.iron,h*.88,0,.117,.141,2.951,.086);
        }
        rod(door,m.brass,[-e*.739,-1.348,.147],[e*.781,1.363,.147],.061);
        box(door,ink,-e*.414,.035,.249,.883,.801,.116);
        for(const b of [-1,1])rod(door,white,[-e*.571,.035+.239*b,.323],[-e*.223,.035,.323],.061);
        return door;
      });
      const lamp=box(frame,alarm,0,2.867,.273,.843,.132,.237);
      const spill=new T.PointLight(0xffc568,1.75,5.821);main.add(spill);spill.position.set(0,2.69,-fan(j)+.883);
      return {status,rotor,arrow,doors,lamp};
    });
    const door=group(main,0,0,-shelter-1.899);
    box(door,mint,0,1.37,0,5.312,3.858,.431);
    box(door,safe,0,2.431,.226,.914,.917,.075);
    for(const d of [0,1])box(door,ink,0,2.431,.29,d?.202:.674,d?.674:.202,.064);
    const people=[-1,1].map(d=>{
      const miner=competitor(k,{kit:d>0?0xff621a:0xebba37,trim:0xf9e1a7,winter:true,helmet:true});
      miner.root.position.set(d*.658,.136,-shelter-.694);
      miner.root.rotation.y=-Math.PI/2-.243*d;
      return miner;
    });
    const rescue=new T.PointLight(0x82ffed,1.523,6.658);main.add(rescue);rescue.position.set(0,2.045,-shelter+.453);
    const head=new T.SpotLight(0xffe6af,6.362,10.532,.514,.66,1.237);
    const fill=new T.PointLight(0x65ff93,1.117,4.621);
    main.add(head,head.target,fill);
    const fog=new T.BufferGeometry();
    const dots=Array.from({length:291},()=>[range(-2,2),range(.186,2.842),range(0,1)]);
    const at=new T.Float32BufferAttribute(new Float32Array(dots.length*3),3);
    fog.setAttribute("position",at);
    const dust=new T.Points(fog,new T.PointsMaterial({size:.033,color:0x9dff91,transparent:true,depthWrite:false}));
    dust.frustumCulled=false;main.add(dust);
    let glance=0;
    return (s,t)=>{
      const menu=s.mode==="menu",z=s.z,walk=s.steps*4.246;
      const side=.059*Math.sin(walk);
      const active=action(s)==="fan"&&!s.exhaust;
      units.forEach(({status,rotor,arrow,doors,lamp},j)=>{
        rotor.rotation.z=menu?t*1.528:s.rotors[j];
        const on=s.done>j||s.done===j&&s.exhaust;
        status.material=on?safe:alarm;
        arrow.rotation.z=on?0:Math.PI;
        lamp.material=on&&(s.done>j||s.gas<=.395)?safe:alarm;
        doors.forEach((panel,n)=>{panel.position.x=(n?1:-1)*(1.029+1.624*s.opening[j]);});
      });
      people.forEach((person,n)=>person.pose({h:.894,armsAt:[[-.011,.068,-.321],[.211,.963,.337+Math.sin(t*6+n)*.201]]}));
      const look=active?(s.done%2?-1:1)*clamp((z+3.662-fan(s.done))*1.12):0;
      glance=menu?0:lerp(glance,look,k.reduced?1:clamp(k.dt*7.19));
      const pan=glance*1.218;
      head.intensity=z>shelter-3?2.131:6.362;
      head.position.copy(point(side,1.676,z-.74));
      head.target.position.copy(point(pan,1.218,z+4.85));
      fill.position.copy(point(.338,1.473,z+1.26));fill.intensity=.63+s.gas*1.32;
      dust.material.opacity=s.gas*.737;
      dots.forEach(([x,y,q],j)=>{
        const drift=(q+t*.138*(s.exhaust?-1:.384)+60)%1;
        at.setXYZ(j,x+.183*Math.sin(t+j),y+.241*Math.cos(x+t*2),-z-drift*8);
      });
      at.needsUpdate=true;
      if(menu)k.look(point(-.561,1.066,1.438),point(1.028,1.422,fan(0)),0,k.portrait?67:54);
      else{
        const focus=Math.abs(glance);
        const eye=Math.min(z-1.251,shelter-2.779);
        const from=lerp(eye,Math.min(eye,fan(s.done)-3.101),focus);
        k.look(point(side,1.574+.043*Math.sin(2*walk),from),
          point(pan,1.468,lerp(z+4.348,fan(s.done),focus)),-.013*Math.sin(walk),k.portrait?76:59);
      }
      k.burst(s,point(pan,1.665,z+1.722),.389);
    };
  }
  function flat(c,s){
    c.fillStyle="#5a432e";c.fillRect(-4,-13,8,26);
    for(let j=0;j<4;j++){
      const y=z=>3+s.z-z;
      c.fillStyle=j<s.done||j===s.done&&s.exhaust?"#46d9b4":"#ff6428";
      c.beginPath();c.arc(j%2?-2.616:2.616,y(fan(j)),1.164,0,Math.PI*2);c.fill();
      c.fillStyle="#f8df67";
      if(j>=s.done)c.fillRect(-4,y(curtain(j)),8,.361);
    }
    c.fillStyle="#f5fcff";c.fillRect(-.475,2.141,.95,1.738);
  }
  return {init,event,step,hud,build,flat,limit:52,night:true,shadows:9,mist:[0x2a362e,5,17],
    summary:s=>"풍문 "+s.done+"/4 · 팬 조작 "+s.toggles+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
