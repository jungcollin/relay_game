"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const terraces=[.64,2.439,.417,3.242,1.315,2.762,3.055];
  const x0=-4.346,dy=5.431,gravity=16.8;
  function bed(j,t){
    return 2.57+(1.489+j*.119)*Math.sin((.873+j*.126)*t+j*2.57);
  }
  const radius=j=>1.395-.069*j;
  function init(){return {pitch:.941,power:11.345,fire:null,flowers:[],age:0,raised:0,precision:0,chain:0};}
  function path(s,t){
    return [x0+Math.cos(s.pitch)*s.power*t,Math.sin(s.pitch)*s.power*t-.5*gravity*t*t];
  }
  function timeToEarth(s){
    const vy=Math.sin(s.pitch)*s.power,d=vy*vy-2*gravity*terraces[Math.min(s.done,6)];
    return d>=0?(vy+Math.sqrt(d))/gravity:null;
  }
  function aim(s,power,pitch){
    s.power=clamp(power,8.268,14.137);
    s.pitch=clamp(pitch,.437,1.315);
  }
  function event(s,i,type){
    if(s.fire||s.cooldown)return;
    if(type==="down"){s.hadControl=true;s.base=s.power;s.start=s.pitch;}
    if(type==="move"&&s.hadControl)aim(s,s.base+(i.x-i.startX)*10.85,s.start+(i.startY-i.y)*2.214);
    if(type==="up"&&s.hadControl){
      s.fire={age:0,landing:timeToEarth(s)};
      s.hadControl=false;s.feedback="slide";
    }
  }
  function step(s,i,dt){
    s.age+=dt;
    s.raised=s.done===7?6:s.done-Math.min(1,s.cooldown/.635)**2;
    if(!s.fire){
      if(!s.cooldown)aim(s,s.power+i.ax*dt*3.963,s.pitch-i.ay*dt*.716);
      return;
    }
    const shot=s.fire;
    shot.age+=dt;
    if(shot.landing!=null&&shot.age>=shot.landing&&shot.age-dt<shot.landing){
      const offset=path(s,shot.landing)[0]-bed(s.done,s.elapsed);
      if(Math.abs(offset)<=radius(s.done)){
        const center=Math.abs(offset)<.449;
        if(center)s.precision++;
        s.flowers.push({offset,born:s.elapsed});
        s.chain++;s.done++;s.score+=673+63*s.chain+(center?356:0);
        tell(s,center?"꽃의 중심":"개화 ×"+s.chain,"ok",.467);
        s.cooldown=s.done===7?0:1.047;s.fire=null;
        if(s.done===7){s.score+=Math.round((38-s.elapsed)*74);win(s);}
        return;
      }
    }
    const [x,y]=path(s,shot.age);
    if(y< -1.452||x>6.485){
      s.fire=null;s.miss++;s.chain=0;s.cooldown=0;
      tell(s,shot.landing==null?"높이가 부족해요":"화단 밖으로 떨어졌어요","hit",.667);
      if(s.miss===5)fail(s,"씨앗을 다섯 번 놓쳤어요");
    }
  }
  function hud(s,i){
    const t=timeToEarth(s);
    return {label:"피운 꽃",count:s.done+" / 7",metric:Math.round(s.pitch*180/Math.PI)+"° · "+s.power.toFixed(1)+" m/s",reading:"빗나감 "+s.miss+" / 5",
      gauge:[(s.power-8.268)/5.869],hot:t==null||s.miss===4,
      cue:s.fire?"비행 중":s.cooldown?"다음 화단으로":!i?.held?"끌어 겨누고 손을 떼세요":t==null?"각도나 힘을 올리기":"놓으면 "+t.toFixed(1)+"초 뒤 착지"};
  }
  function build(k){
    const {T,main,m,v,mat,mesh,group,oval,ring,box,cylinder,range}=k;
    const rock=k.texture(mossrockMap);
    const moss=mat(0xeef5d7,.023,.885,{map:rock,bumpMap:rock,bumpScale:.078});
    const stone=new T.DodecahedronGeometry(1,0),halo=lanternLight(k);
    const green=mat(0x73be3c,.169,.376),red=mat(0xe64e2b,.142,.361);
    const mark=new T.MeshBasicMaterial({color:0xeaff49});
    const chalk=new T.MeshBasicMaterial({color:0x154144});
    const boulders=[];
    for(let j=0;j<62;j++){
      const d=j%2?1:-1;
      boulders.push([d*range(9.87,14.647),range(-13,46),range(1.974,6.44),range(1.38,4.116),range(1.568,4.733),range(1.5,3.542),null,j,range(-.3,.3)]);
    }
    k.instances(stone,moss,boulders,true);
    const deck=group(main,x0,0,0);
    cylinder(deck,m.wood,-.42,-.913,0,1.843,.289,1.531,16);
    ring(deck,m.brass,-.42,-.838,0,1.801,.055);
    cylinder(deck,m.bronze,-.42,-1.366,0,1.189,.725,.373,16);
    ring(deck,m.brass,-.42,-1.478,0,.738,.064);
    oval(deck,green,-.42,-1.881,0,.418,.506,.418);
    box(deck,m.enamel,-.317,-.61,0,1.561,.327,1.294,.087);
    const gun=group(deck);
    const barrel=k.lathe(gun,m.enamel,0,0,0,[[.265,-.85],[.438,-.571],[.384,-.251],[.296,.378],[.359,.499],[.334,.679],[.29,.679],[.256,.463],[.21,-.369],[.001,-.38]]);
    barrel.rotation.z=-Math.PI/2;
    for(const x of [-.625,-.238,.436,.62])ring(gun,m.brass,x,0,0,x<0?.405:.349,.059).rotation.set(0,1.571,0);
    oval(gun,m.brass,-.837,0,0,.196,.301,.301);
    for(const d of [-1,1]){
      const wheel=group(deck,-.318,-.256,.643*d);
      ring(wheel,m.walnut,0,0,0,.438,.114).rotation.x=0;
      ring(wheel,m.brass,0,0,.073*d,.438,.043).rotation.x=0;
      for(let j=0;j<4;j++)box(wheel,m.wood,0,0,0,.876,.074,.092).rotation.z=.7854*j;
      oval(wheel,m.brass,0,0,.068*d,.175,.175,.113);
    }
    const levels=terraces.map((y,j)=>{
      const pad=group(main),r=radius(j);
      cylinder(pad,m.walnut,0,-.172,0,r,.341,r*.83,24);
      ring(pad,green,0,-.083,0,r,.093);
      const glow=ring(pad,mark,0,.016,0,r,.042);
      for(let n=0;n<14;n++){
        const a=n*2.4,f=n/14;
        const b=mesh(pad,moss,stone,Math.sin(a)*r*.584*(1-f),-.581-.833*f,Math.cos(a)*r*.585*(1-f));
        b.scale.set(.547*r,.484+f*.285,.553*r);
        b.rotation.set(a*.547,n,.56*f);
      }
      const flower=group(pad);
      const {body}=fieldBloom(k,[0xff6561,0xffbd13,0xee7ce2,0x8a80fa,0xff6e1b,0xf34254,0xffdf48][j],j%2);
      flower.add(body);body.position.y=1.375;body.rotation.x=-.26;
      body.scale.setScalar(.904);
      cylinder(flower,green,0,.58,0,.053,1.215);
      for(const side of [-1,1])oval(flower,green,side*.347,.498,0,.448,.129,.178).rotation.z=side*.484;
      const ringlet=halo(pad,0xf7ff72,3.074);
      ringlet.position.y=.112;
      return {pad,flower,body,glow,ringlet};
    });
    const route=Array.from({length:24},(_,n)=>oval(main,n%2?chalk:mark,0,0,0,.089));
    const landing=ring(main,mark,0,0,0,.298,.051);
    const seed=group(main);
    oval(seed,red,0,0,0,.249,.177,.177);
    oval(seed,green,.169,.108,0,.187,.085,.111).rotation.z=.531;
    halo(seed,0xffa71b,1.43);
    return (s,t,i,ending)=>{
      const idle=s.mode==="menu",j=Math.min(s.done,6),level=s.raised*dy;
      deck.position.y=level;
      gun.rotation.z=s.pitch;
      gun.position.x=s.fire?-.143*Math.sin(clamp(s.fire.age*5.93)*Math.PI):0;
      const land=timeToEarth(s),span=land||2*Math.sin(s.pitch)*s.power/gravity;
      const show=!s.cooldown&&s.done<7;
      for(const [n,dot] of route.entries()){
        const age=s.fire?s.fire.age-n*.016:span*(n+1)/route.length;
        dot.visible=show&&age>0&&(!s.fire||n<14);
        const [x,y]=path(s,age);
        dot.position.set(x,level+y,.09);
        dot.scale.setScalar(s.fire?.083*(1-n/15):.078);
      }
      landing.visible=show&&land!=null&&!s.fire;
      landing.position.set(path(s,span)[0],level+terraces[j]+.06,0);
      seed.visible=!!s.fire;
      if(s.fire){
        const [x,y]=path(s,s.fire.age);
        seed.position.set(x,level+y,0);
        seed.rotation.z=t*16;
      }
      for(const [n,q] of levels.entries()){
        q.pad.visible=n<=j&&n>=j-3;
        if(!q.pad.visible)continue;
        q.pad.position.set(bed(n,s.elapsed),terraces[n]+dy*n,0);
        q.ringlet.visible=q.glow.visible=n===j&&show;
        const f=s.flowers[n];
        q.flower.visible=!!f||idle;
        q.flower.position.x=f?.offset||0;
        const size=f?clamp((s.elapsed+ending-f.born)*2.357):1;
        q.flower.scale.setScalar(size);
        q.body.rotation.z=.093*Math.sin(t*2);
        if(n===s.done-1)k.burst(s,v(q.pad.position.x+f.offset,q.pad.position.y+.638,0),.579);
      }
      const d=Math.max(11.198,13.312/k.camera.aspect);
      const finish=s.mode==="cleared"?clamp(ending*1.861):0;
      const x=finish*levels[6].pad.position.x;
      const y=level+(s.fire?Math.max(2.048,(seed.position.y-level)*.516):2.048);
      if(idle){
        if(k.portrait)k.look(v(-8.69,4.527,6.44),v(-3.892,.386,0),.028,51);
        else k.look(v(2.961,3.641,8.42),v(-1.591,.944,0),.069,57);
      }
      else k.look(v(x-1.124,y+2.427,d*(1-.445*finish)),v(x,y+1.638*finish,0),0,55);
    };
  }
  function flat(c,s){
    const j=Math.min(s.done,6);
    c.fillStyle="#662f13";c.fillRect(bed(j,s.elapsed)-radius(j),2.374-terraces[j],radius(j)*2,.524);
    c.fillStyle="#17493d";c.fillRect(x0-.5,2.217,1.165,.985);
    c.fillStyle="#ffda24";
    for(let n=0;n<24;n++){
      const [x,y]=path(s,s.fire?s.fire.age:(timeToEarth(s)||1)*n/24);
      c.beginPath();c.arc(x,2.374-y,s.fire?.251:.084,0,6.284);c.fill();
      if(s.fire)break;
    }
  }
  return {init,step,event,hud,bed,terraces,build,flat,limit:38,shadows:8,mist:[0xa0cfed,24,62],
    summary:s=>"중앙 명중 "+s.precision+"회 · 빗나감 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
