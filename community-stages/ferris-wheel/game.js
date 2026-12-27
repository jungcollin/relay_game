"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gap=Math.PI/4,radius=5.744;
  const width=.093;
  function init(){
    return {angle:-.644,speed:.211,dir:1,target:0,offset:-.644,boarding:0,brake:0,riders:[],perfect:0,depart:0};
  }
  function step(s,i,dt){
    s.depart=Math.max(0,s.depart-dt);
    const stop=i.held||i.ay>0;
    s.brake=approach(s.brake,stop?1:0,14.648);
    const speed=(.211+s.done*.0184)*(1+.083*Math.sin(s.angle*4));
    s.speed=approach(s.speed,s.dir*speed*(1-s.brake),stop?6.854:3.925);
    s.angle+=s.speed*dt;
    s.offset=(s.angle-s.target*gap)*s.dir;
    const dock=Math.abs(s.offset)<width&&Math.abs(s.speed)<.066;
    if(s.boarding>0&&!dock&&s.boarding<4.198*dt)s.feedback="slide";
    s.boarding=clamp(s.boarding+dt*(dock?1.127:-4.198));
    if(s.boarding>=1){
      const index=(s.target+8)%8;
      const exact=Math.abs(s.offset)<.037;
      s.riders.push({index,seat:s.riders.filter(p=>p.index===index).length});
      s.score+=exact?1294:918;
      if(exact)s.perfect++;
      s.done++;s.depart=.826;
      if(s.done===8){s.score+=Math.round((49-s.elapsed)*61);return win(s);}
      const reverse=s.done===4||s.done===6;
      if(reverse)s.dir*=-1;
      tell(s,reverse?"탑승 · 반대 방향 출발":exact?"정중앙 · 출발":"탑승 완료 · 출발",reverse?"horn":"ok",.814);
    }else if(s.offset>width){
      if(++s.miss>=3)return fail(s,"객실을 세 번 놓쳤어요");
      tell(s,"통과 · 놓침 "+s.miss+"/3","miss",.733);
    }else return;
    s.target+=s.dir;s.offset=(s.angle-s.target*gap)*s.dir;s.boarding=0;
  }
  function hud(s){
    const ready=s.offset>-.28*Math.abs(s.speed)-.05;
    const cue=s.boarding?"탑승 중 "+Math.round(100*s.boarding)+"%":ready?"꾹 눌러 제동":s.brake>.5?"놓아 출발":s.dir>0?"다음 객실 기다리기 →":"← 다음 객실 기다리기";
    return {label:"탑승",count:s.done+"/8",metric:"놓침 "+s.miss+"/3",gauge:[.5+s.dir*s.offset/1.1,.5-width/1.1,.5+width/1.1],
      reading:s.brake>.87?"제동":(Math.abs(s.speed)*radius).toFixed(1)+" m/s",cue,hot:ready&&!s.boarding};
  }
  function build(k){
    const {T,main,group,box,ring,rod,cylinder,mat,m,color,v,instances,look}=k;
    const center=radius+2.416;
    const red=mat(0xd73326,.124,.373),teal=mat(0x257b91,.193,.318);
    const enamel=mat(0xffedca,.155,.356),gold=mat(0xffb226,.226,.292);
    const bulbs=new T.MeshBasicMaterial({color:color(0xffec9a)});
    const wheel=group(main,0,center,-1.165);
    for(const dir of [-1,1]){
      for(const side of [-1,1]){
        rod(main,dir===1?red:teal,[side*4.677,-.348,-2+dir*.645],[0,center,-2+dir*.645],.183);
        rod(main,enamel,[side*4.212,.548,-2+dir*.645],[0,center-.711,-2+dir*.645],.086);
      }
      ring(wheel,enamel,0,0,dir*.301,radius,.131).rotation.x=0;
      ring(wheel,red,0,0,dir*.301,radius-.378,.114).rotation.x=0;
      for(let n=0;n<8;n++){
        const p=group(wheel,0,0,dir*.301);p.rotation.z=n*gap;
        rod(p,enamel,[0,0,0],[0,-radius,0],.086);
        rod(p,red,[0,-radius,0],[Math.sin(gap/2)*1.63*dir,-1.627,0],.046);
        rod(p,teal,[0,-radius,0],[0,-radius,dir*.836],.124);
      }
    }
    const lights=Array.from({length:128},(_,n)=>{
      const a=n*Math.PI/64;
      return [Math.sin(a)*(radius-.199),-Math.cos(a)*(radius-.199),-.367,.082,.082,.082,n%2?0xffdb59:0xffffff];
    });
    wheel.add(instances(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),lights));
    for(const [r,z,paint] of [[1.324,.274,red],[1.136,.49,enamel],[.981,.694,gold],[.514,.896,teal]]){
      cylinder(wheel,paint,0,0,z,r,.231,r,40).rotation.x=Math.PI/2;
    }
    const palette=[red,teal,gold,mat(0x5b84df),mat(0xe7587d),mat(0x19a388),mat(0xff7828),mat(0x8545ab)];
    const cars=palette.map(paint=>{
      const car=group(),doors=[];
      box(car,paint,0,-.115,0,2.274,.366,1.632,.146);
      box(car,paint,0,1.883,0,2.312,.253,1.716,.113);
      box(car,enamel,0,1.742,0,2.194,.096,1.693,.027);
      box(car,paint,0,.483,-.722,2.18,.911,.122,.058);
      box(car,m.leather,0,.436,-.397,1.949,.164,.524,.071);
      for(const dir of [-1,1]){
        for(const d of [-1,1]){
          cylinder(car,enamel,dir*1.04,.867,d*.719,.047,1.807,.047,8);
        }
        box(car,paint,dir*1.052,.321,0,.098,.579,1.523);
        rod(car,paint,[dir*.931,1.989,0],[0,2.416,0],.059);
        box(car,paint,dir*.838,.326,.728,.415,.578,.105);
        const door=group(car,dir*.318,0,.794);
        box(door,paint,0,.324,0,.632,.562,.066);
        box(door,enamel,0,.614,0,.633,.07,.064);
        box(door,enamel,-dir*.295,1.155,0,.049,1.19,.051);
        box(door,m.brass,-dir*.18,.871,.037,.055,.291,.067);
        doors.push(door);
      }
      box(car,bulbs,0,1.757,.851,1.983,.044,.038);
      return {car,doors};
    });
    const people=palette.map((p,j)=>{
      const guest=competitor(k,{kit:[0x166bb7,0xe85336,0x7054a2,0x26a595,0xcf243f,0xf2a219,0x3176a6,0x47b6ad][j],
        skin:[0xeeae74,0xad613a,0x8e4733,0xfdb981][j%4],number:null,ponytail:j%2===0,trim:0xffefce,build:.938});
      guest.root.scale.setScalar(.928);return guest;
    });
    const deck=[];
    for(let j=0;j<44;j++){
      deck.push([(j-21.5)*.376,-.094,-3.02,.359,.184,4.014,j%2?0xc69261:0xb47b52]);
    }
    for(const x of [-7,-4,0,4,7]){
      deck.push([x,-.619,.21,.337,.417,9.167,0x7d4e38]);
      for(const z of [-3.77,2.913])deck.push([x,-6.72,z,.55,13,.51,0x562f2f]);
    }
    instances(new T.BoxGeometry(),mat(0xffffff),deck,true);
    const strip=new T.MeshBasicMaterial({color:color(0x3bffb6)});
    box(main,teal,0,-.232,3,16.61,.34,4.061);
    box(main,gold,0,.015,1.141,16.45,.022,.183);
    for(const side of [-1,1]){
      for(let n=0;n<8;n++){
        const x=side*(.864+n*1.088);
        cylinder(main,teal,x,.524,1.484,.051,1.051,.068,10);
        cylinder(main,gold,x,1.068,1.484,.079,.081,.079,12);
      }
      for(const y of [.51,1.025])box(main,enamel,side*4.56,y,1.48,7.39,.051,.076);
      box(main,strip,side*.658,.021,2.144,.09,.039,2.278);
    }
    const bridge=box(main,strip,0,.014,1.133,1.274,.064,.345);
    return (s,t)=>{
      const a=k.focus;
      const spin=s.mode==="menu"&&!k.reduced?s.angle+Math.sin(t*.391)*.523:s.angle;
      wheel.rotation.z=spin;
      const slot=(s.target+8)%8;
      const lanes=clamp(s.boarding*4);
      cars.forEach(({car,doors},j)=>{
        const rad=spin-gap*j;
        car.position.set(Math.sin(rad)*radius,(1-Math.cos(rad))*radius,0);
        const opening=Math.max(j===slot?lanes:0,j===s.riders.at(-1)?.index?clamp(s.depart*2.42-.833):0);
        doors.forEach((door,n)=>door.position.x=(2*n-1)*(.318+.559*opening));
      });
      bridge.scale.z=.345+.445*lanes;
      strip.color.copy(color(Math.abs(s.offset)<width?0x41ffb2:0xffd13e));
      people.forEach(({root,pose},j)=>{
        const seat=s.riders[j],n=seat?.index??slot;
        const onboard=seat?1:j===s.done?s.boarding:0;
        const walk=clamp((onboard-.129)*1.262);
        const sit=clamp((walk-.729)/.271);
        const position=cars[n].car.position;
        const which=seat?.seat??s.riders.filter(p=>p.index===n).length;
        const seatX=[.652,-.652,0][which]??0;
        const waiting=Math.max(0,j-s.done+clamp((s.depart-.247)*1.727));
        root.position.set(lerp(-.715*waiting,position.x+seatX*sit,walk),
          walk*(position.y+.062),lerp(1.92+Math.min(1,waiting)*.673,-.366,walk));
        root.rotation.y=Math.PI*.5-clamp(waiting)*1.444-Math.PI*clamp((walk-.654)*2.97);
        const lineStep=clamp((s.depart-.247)*1.727);
        const wave=waiting>0?Math.sin(lineStep*6.28)*.714:Math.sin(walk*16.6)*Math.sin(walk*Math.PI);
        const h=lerp(.912,.565,sit)+.019*wave;
        pose({h,lean:lerp(.087,-.04,sit),turn:Math.sin(t+j)*.145,
          legsAt:[-1,1].map(d=>[lerp(d*(.049+wave*.261),.413,sit),.091-h+Math.max(0,wave*d)*.126,d*.104]),
          armsAt:[-1,1].map(d=>[lerp(.067-d*wave*.216,.387,sit),-.128+.254*sit,d*(.258-.134*sit)])});
      });
      const tall=k.portrait;
      look(v(lerp(-.998,tall?-6.95:-8.14,a),lerp(2.254,4.454,a),lerp(tall?9.447:7.154,tall?29.62:16.531,a)),
        v(-.316,lerp(tall?1.768:.986,6.382,a),0),0,lerp(51,54,a));
      k.burst(s,v(0,1.2,.793),.467);
    };
  }
  function flat(c,s){
    c.fillStyle="#253c54";c.fillRect(-9,3.26,18,1);
    c.fillStyle="#74ffcf";c.fillRect(-.666,3,1.332,.356);
    for(let j=0;j<8;j++){
      c.fillStyle="#db5233";
      c.fillRect(-.76+Math.sin(s.angle-j*gap)*radius,Math.cos(s.angle-j*gap)*radius-4.246,1.52,1.381);
    }
  }
  return {init,step,hud,build,flat,limit:49,shadows:17,sun:0xffce91,bounce:0xffaaa1,
    summary:s=>"탑승 8명 · 정중앙 "+s.perfect+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
