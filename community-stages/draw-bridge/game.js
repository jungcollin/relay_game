"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  function init(){
    return {leaf:0,weight:0,rate:0,stress:0,age:0,locked:false,x:-9,z:-15,ships:0,carts:0,alarm:false,peak:0};
  }
  function event(s,i,type){
    if(type==="up"&&i.hold<.224&&!i.drag&&s.leaf<.101&&s.ships>s.carts){
      s.locked=true;s.leaf=0;s.rate=0;s.feedback="hit";
    }
  }
  function step(s,i,dt){
    const n=s.carts;
    s.age+=dt;
    const up=i.held&&i.hold>.129;
    const old=s.leaf;
    const rate=up?.614+.068*n:s.weight>s.leaf&&s.stress>.798?-.371:-.613;
    s.rate=approach(s.rate,s.locked?0:rate,12.651);
    s.leaf=clamp(s.leaf+s.rate*dt);
    if(!s.leaf||s.leaf===1)s.rate=0;
    s.weight=approach(s.weight,s.leaf,3.31-.461*n);
    s.stress=Math.abs(s.weight-s.leaf)/(.336-.011*n);
    s.peak=Math.max(s.peak,s.stress);
    if(s.stress>=1&&s.leaf>old)return fail(s,"무게추가 뒤처져 다리가 꺾였어요");
    const eta=3.841-.216*n;
    s.z=(s.age-eta)*5.554;
    if(!s.alarm&&eta-s.age<=1.4){
      s.alarm=true;s.feedback="horn";
    }
    if(s.z>=-4.289&&s.z<=4.349&&s.leaf<.735)return fail(s,"선박이 다리에 부딪혔어요");
    if(s.z>4.349&&s.ships===s.carts){
      s.ships++;s.done++;s.score+=1093;s.feedback="ok";
    }
    const start=7.822-.224*n;
    s.x=-8.012+Math.max(0,s.age-start)*5.219;
    if(s.age>=start&&!s.locked)return fail(s,"마차가 오기 전에 다리를 잠그지 못했어요");
    if(s.x>6.726){
      s.carts++;s.done++;
      if(s.carts<4){s.x=-8.012;s.age=0;s.z=-20.2;s.locked=s.alarm=false;}
      tell(s,"마차 통과","ok",.618);
      s.score+=1291;
      if(s.carts>=4)return win(s);
    }
  }
  function hud(s){
    const boat=s.carts===s.ships;
    const cue=s.locked?"마차 통과 중":!boat?s.leaf>.08?"손 떼고 하강":"탭 · 다리 잠그기":
      s.leaf>.919?"높이 유지":s.stress>.668&&s.rate>0?"잠깐 손 떼기":s.alarm?"기적 · 더 올리기":"꾹 눌러 올리기";
    return {label:"통행",count:s.done+" / 8",metric:"배 "+s.ships+"/4 · 마차 "+s.carts+"/4",
      reading:"무게추 차이 "+Math.round(100*s.stress)+"%",cue,hot:s.locked||boat&&s.leaf>.751,gauge:[clamp(s.stress),0,.742]};
  }
  function build(k){
    const {main,T,m,v,mat,group,box,oval,ring,cylinder,rod,range}=k;
    const {concrete,enamel,vermilion,hazard,rail,go,stop}=waterworks(k);
    const water=swells(k,{hue:0x156873,chop:.161,flow:-.513,gloss:.156});
    const {boat,radar}=packetBoat(k,0x175087,1);
    const horse=harnessHorse(k),cart=farmCart(k);
    cart.body.rotation.y=-1.571;
    const hinge=-4.166,h=2.113;
    concrete.map.repeat.set(6,8);

    const road=mat(0x867d71,.034,.806,{bumpMap:m.iron.bumpMap,bumpScale:.058});
    const steel=mat(0x265257,.311,.327);
    const lever=group(main,hinge,h,0);
    const counter=group(main,hinge,h+3.212,0),weights=[],poles=[],signal=[];
    box(lever,m.walnut,-hinge,-.182,0,-2*hinge,.337,3.249);
    for(let j=0;j<32;j++)box(lever,j%3?m.wood:m.leather,.139+.26*j,.049,0,.249,.107,3.06);
    for(const d of [-1,1]){
      const walk=group(main,-hinge*d,h,0);
      box(walk,concrete,13.936*d,-1.945,0,27.885,3.828,111);
      for(let j=0;j<15;j++)box(walk,m.walnut,.132*d,0,1.94*(j-7),.394,.172,1.872);
      box(walk,road,13.936*d,0,0,27.876,.144,3.374);
      for(const e of [-1,1]){
        rail(walk,d*6.384,.09,1.841*e,12.619,.797);
        for(let j=0;j<5;j++){
          const z=(2.97+3.127*j)*e;
          cylinder(walk,m.iron,.717*d,.324,z,.178,.653);
          cylinder(walk,m.brass,.717*d,.621,z,.257,.169);
          ring(walk,m.coal,-d*.044,-1.391,z,.389,.136).rotation.set(0,1.571,0);
        }
      }
      const lamp=oval(walk,stop,-.077*d,1.518,1.376,.189,.221,.189);
      signal.push(lamp);cylinder(walk,m.iron,d*-.076,.749,1.379,.076,1.43);
      batchRigid(walk,{moving:[lamp]});
      const z=d*1.776;
      box(lever,steel,-hinge,-.149,z,8.377,.547,.215);
      box(lever,hazard,7.368,-.154,z*1.065,1.676,.468,.044);
      rail(lever,-hinge,.083,1.496*d,8.293,.8);
      box(main,enamel,hinge,h+1.738,z,.431,4.362,.413);
      box(main,m.iron,hinge,h+3.162,z,.642,.652,.513);
      cylinder(main,m.brass,hinge,h+3.199,z*1.143,.204,.221).rotation.x=1.571;
      rod(main,steel,[hinge-1.483,h,z],[hinge,h+2.832,z],.081);
      box(counter,steel,.456,0,z,4.517,.239,.256);
      const weight=group(counter,-1.376,0,z);
      weights.push(weight);
      box(weight,vermilion,0,-.324,0,1.439,1.152,.671,.065);
      box(weight,hazard,0,-.326,.384,1.381,.331,.073);
      poles.push(cylinder(main,m.steel,0,0,0,.052,1,.052,8));
      rod(cart.body,m.wood,[.613*d,.642,-.097],[.613*d,.954,-2.911],.049);
      rod(cart.body,m.leather,[.613*d,.954,-2.846],[.301*d,1.221,-2.897],.038);
    }
    box(main,m.brass,hinge,h+3.24,0,.229,.271,3.56);
    wharfRow(k,h,-10.636,5,8.319);
    wharfRow(k,h,-10.636,5,-25.991);
    const distant=group(main,0,0,-28.19);
    box(distant,concrete,0,.361,-6.852,76,4.248,4.199);
    box(distant,steel,0,5.813,0,16.658,.648,3.263);
    rail(distant,0,6.136,1.54,16.658);
    for(const d of [-1,1]){
      box(distant,concrete,d*5.25,3.327,0,1.648,5.32,3.736);
      rod(distant,steel,[d*5.25,2.112,0],[d*.539,5.747,0],.226);
      for(let j=0;j<5;j++){
        const x=d*(8.548+4.779*j),b=range(6,14);
        box(distant,m.walnut,x,h+b*.5,0,4.638,b,5.941);
        box(distant,m.ruby,x,h+b,0,4.77,.369,6.031);
        for(let a=0;a<4;a++)box(distant,m.brass,x,h+1.147+1.587*a,3.046,3.05,.484,.111);
      }
    }
    batchRigid(lever);
    batchRigid(distant);
    const roof=group(main,8.744,h,4.739);
    box(roof,m.cream,0,1.154,0,2.24,2.434,2.317);
    box(roof,enamel,0,1.727,0,2.354,.836,2.418);
    box(roof,m.ruby,0,2.536,0,2.791,.279,2.733);
    return (s,t)=>{
      const menu=s.mode==="menu";
      const z=menu?1.189:s.z;
      const lift=menu?.641:s.leaf,heavy=menu?.567:s.weight;
      lever.rotation.z=lift*1.289;
      counter.rotation.z=heavy*1.289;
      poles.forEach((p,j)=>{
        const start=v(2.692,0,j?1.776:-1.776);
        const end=start.clone();
        lever.updateWorldMatrix(true,false);counter.updateWorldMatrix(true,false);
        lever.localToWorld(start);counter.localToWorld(end);
        p.position.lerpVectors(start,end,.5);
        p.scale.y=start.distanceTo(end);
        p.quaternion.setFromUnitVectors(v(0,1,0),end.sub(start).normalize());
        weights[j].rotation.z=-counter.rotation.z;
        signal[j].material=s.locked?go:stop;
      });
      water.water(0,0,t);
      boat.visible=z<29;
      water.float(boat,0,-z,Math.PI,-.005,1.771,.764);
      radar.rotation.y=2.426*t;
      const reach=menu?-7.618:s.x;
      cart.body.position.set(reach,h+.081,0);cart.roll(reach+8.012);
      horse.body.position.set(reach+2.233,h+.084,0);
      horse.trot(t,reach+8.012);
      const r=menu?Math.max(14.831,10.483/k.camera.aspect):Math.max(17.463,16.131/k.camera.aspect);
      if(menu)k.look(v(.386*r,4.195+.194*r,.841*r),v(-1.482,4.422,0),0,44);
      else{
        const ahead=k.reduced?0:clamp(s.carts===s.ships?s.age/3:1-s.age/7.91);
        const look=s.locked&&!k.reduced?clamp(s.x*.133,-.98,.84):-.894;
        k.look(v(.309*r,4.964+r*(.324+.042*ahead),.818*r),v(look,4.983,-.482),0,50);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#f7b457";c.save();c.translate(-3,2);c.rotate(-1.228*s.leaf);c.fillRect(0,0,6,.314);c.restore();
    c.fillStyle="#a5e6ff";c.fillRect(-.721,s.z*.61,1.443,1.938);
    c.fillStyle=s.locked?"#71ffcf":"#fe533a";c.fillRect(s.x*.748,1.048,1.427,.911);
  }
  return {init,prepare:"꾹 눌러 배가 지날 높이까지 올리세요",event,step,hud,build,flat,limit:52,shadows:24,mist:[0x9ac1cd,49,91],
    summary:s=>"배 "+s.ships+"척 · 마차 "+s.carts+"대"};
})();
if(typeof module!=="undefined")module.exports=game;
