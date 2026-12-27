"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const target=n=>[.448,.518,.387,.482][Math.min(n,3)];
  const band=s=>.142-.016*s.done;
  const delta=s=>s.water-target(s.done);
  const ready=s=>s.load===5&&s.packed>=1&&Math.abs(delta(s))<=band(s);
  function init(){
    return {load:0,water:0,packed:0,hit:0,side:0,lift:0,pressure:0,damage:0,dust:0,
      scoops:0,quality:0};
  }
  function event(s,i,type){
    if(s.lift)return;
    if(type==="down"&&i.choice>=0){
      if(s.cooldown)return;
      s.side=i.choice===0?-1:1;
      s.cooldown=.417;s.scoops++;
      const wet=s.side<0?.109:.973;
      if(s.load<5){
        s.water=(s.water*s.load+wet)/(s.load+1);
        s.load++;
      }else{
        s.packed=Math.max(0,s.packed-.148);
        s.water=lerp(s.water,wet,.245);
      }
      s.dust=0;
      s.feedback="slide";
    }
    if(type==="up"&&i.choice===-1&&i.startY-i.y>.109||type==="key"&&i.ay<0){
      if(s.cooldown)return;
      if(s.load<5||s.packed<1)return tell(s,"흙을 채우고 다지세요","switch",.556);
      if(!ready(s))return fail(s,delta(s)>0?"젖은 벽이 무너졌어요":"마른 벽에 금이 갔어요");
      const q=1-Math.abs(delta(s))/band(s);
      s.lift=1.289;s.done++;s.quality+=q;s.score+=Math.round(1689+631*q);
      tell(s,"탈형 "+s.done+"/4","ok",.978);
    }
  }
  function step(s,i,dt){
    if(s.lift){
      s.lift=Math.max(0,s.lift-dt);
      if(s.lift)return;
      if(s.done===4){s.score+=Math.round((50-s.elapsed)*77);return win(s);}
      s.load=s.water=s.packed=s.pressure=s.hit=s.damage=s.dust=0;
      return;
    }
    if(!s.load)return;
    const dry=(.016+.005*s.done)*(1+.476*Math.sin(s.elapsed*1.193));
    s.water=clamp(s.water-dt*dry);
    s.dust=Math.max(0,s.dust-dt);
    if(s.load===5){
      const ram=i.held&&!i.drag&&i.choice===-1&&i.hold>.187&&!s.cooldown;
      s.pressure=ram?s.pressure+dt:0;
      if(s.pressure>=.435){
        s.pressure=0;s.hit++;
        if(s.packed>=1||Math.abs(delta(s))>band(s)+.237)s.damage+=.297;
        s.packed=clamp(s.packed+.134-.042*Math.abs(delta(s))-.006*s.done);
        s.water=clamp(s.water-.006);
        s.feedback="hit";s.impact=1;s.dust=.284;
      }
      if(s.water<.154||s.water>.84)s.damage+=dt*.289;
      else s.damage=Math.max(0,s.damage-dt*.086);
      if(s.damage>=1)return fail(s,s.water>.69?"진흙이 흘러내렸어요":s.water<.228?"마른 흙이 부서졌어요":"지나친 다짐으로 갈라졌어요");
    }
  }
  function hud(s){
    const range=band(s),mid=target(s.done);
    const cue=s.lift?"거푸집 올리는 중":s.load<5?"아래 흙을 눌러 넣기 "+s.load+"/5":delta(s)>range+.116?"수분 과다 · 말리거나 마른 흙":delta(s)<-range?"건조 · 진흙 추가":s.packed<1?"꾹 눌러 다지기":ready(s)?"↑ 위로 밀어 틀 빼기":"놓고 조금 더 말리기";
    return {label:"성벽",count:s.done+"/4",metric:"수분 "+Math.round(100*s.water)+"%",
      reading:"다짐 "+Math.round(s.packed*100)+"%",gauge:[s.water,mid-range,mid+range],cue,hot:s.damage>.389};
  }
  function build(k){
    const {T,main,group,mesh,box,cylinder,rod,v,look,m,mat,range,color}=k;
    const stone=masonry(k),loam=stone(0xdda56d);
    const ground=stone(0xd9bd86);
    ground.map.repeat.set(4,4);
    box(main,k.haze(ground),0,-.222,-4,44,.408,31);
    const rocks=[];
    for(let n=0;n<158;n++){
      const x=range(-9,9),z=range(-4.7,12.8);
      if(Math.abs(x)<2.86&&Math.abs(z)<1.97)continue;
      const r=range(.033,.22);
      rocks.push([x,.016,z,r,r*.789,r*1.154,n%3?0xc88d64:0x82634f,range(0,4)]);
    }
    k.instances(new T.DodecahedronGeometry(),mat(0xffffff),rocks,true);
    const forms=group(),frame=group(forms),staples=[];
    box(main,m.walnut,0,.173,0,5.638,.33,2.279,.051);
    for(const d of [-1,1]){
      for(let j=0;j<5;j++){
        box(main,stone(j%2?0xcaa77b:0xecc69a),d*(5.558+(j%2)*.22),.316+j*.631,-2.125,5.337,.616,2.073,.034);
      }
      for(const x of [-2.352,-1.454,1.454,2.352]){
        box(frame,m.walnut,x,.515,d*1.11,.15,1.194,.174,.017);
        for(const y of [.181,.843])staples.push([x,y,-d*1.204,.108,.103,.054]);
      }
      for(let j=0;j<3;j++){
        box(frame,m.wood,0,.149+j*.309,d*.963,5.46,.298,.14,.017);
        box(frame,m.wood,d*2.603,.149+j*.309,0,.136,.298,1.913,.016);
      }
      box(forms,m.walnut,d*2.356,2.013,-.889,.241,4.16,.235);
      rod(forms,m.wood,[d*2.33,3.112,-.892],[d*1.532,3.929,-.892],.095);
      for(const x of [-2.158,2.158])box(frame,m.bronze,x,.934,0,.106,.115,2.376);
    }
    frame.add(k.instances(new T.BoxGeometry(),m.brass,staples));
    box(forms,m.wood,0,4.011,-.884,6.859,.237,.264,.024);
    for(const d of [-1,1]){
      box(forms,m.wood,d*3.076,4.011,-.215,.201,.238,1.356);
      cylinder(forms,m.iron,d*3.076,3.161,-.064,.028,1.849);
    }
    const tamp=group(forms);
    box(tamp,m.iron,0,.097,0,1.417,.197,1.366,.048);
    box(tamp,m.wood,0,.322,0,1.25,.383,1.213,.039);
    for(const d of [-1,1])box(tamp,m.brass,d*.425,.339,0,.112,.409,1.24,.012);
    cylinder(tamp,m.walnut,0,.939,0,.127,.997);
    cylinder(tamp,m.steel,0,1.399,0,.172,.196);
    const yoke=group(forms);
    box(yoke,m.walnut,0,3.172,-.448,.584,.175,1.357,.044);
    box(yoke,m.bronze,0,3.714,-.887,.237,1.109,.193);
    cylinder(yoke,m.brass,0,3.141,0,.228,.349);
    const cable=cylinder(yoke,m.iron,0,0,0,.068,1);
    const crust=[0xbe7242,0xffcd92,0xca9260,0xf9b171,0xd47e3e].map(stone);
    const courses=Array.from({length:4},(_,j)=>{
      const p=group(main,0,.341+j*.695,0);
      for(let n=0;n<5;n++)box(p,crust[(n+j)%5],0,.0695+n*.139,0,5.026,.146,1.78,.023);
      return p;
    });
    const pour=[-1,1].map(d=>{
      const p=group(forms,d*3.077,1.75,-.064);
      cylinder(p,m.wood,0,0,0,.536,.794,.39,14);
      for(let b=0;b<2;b++)cylinder(p,m.iron,0,-.259+.54*b,0,.425+b*.105,.068,.412+b*.105,14);
      cylinder(p,d<0?crust[1]:crust[0],0,.39,0,.503,.048);
      const hinge=group(forms,d*3.077,1.75,-.064);
      k.ring(hinge,m.walnut,0,0,0,.55,.038,Math.PI).rotation.x=0;
      cylinder(hinge,m.brass,0,0,0,.053,1.157).rotation.z=Math.PI/2;
      return p;
    });
    const powder=Array.from({length:23},(_,n)=>mesh(forms,n%2?crust[3]:crust[0],new T.IcosahedronGeometry(range(.039,.122))));
    const lamp=Array.from({length:10},(_,n)=>box(frame,m.iron,(n-4.5)*.266,.478,1.059,.211,.169,.108));
    const mint=new T.MeshBasicMaterial({color:color(0x49ff9f)});
    const top=box(main,loam,0,0,0,5.042,.99,1.772,.041);
    const dry=color(0xffcb88),wet=color(0x8f4327);
    return (s,t,i,ending)=>{
      const a=k.focus,idle=s.mode==="menu",lift=s.lift?clamp(1-s.lift/1.289):0;
      const current=idle?3:s.done-(s.lift?1:0);
      const base=.341+.695*current;
      const collapse=s.mode==="failed"?clamp(ending*1.6):0;
      for(const [j,c] of courses.entries())c.visible=j<current;
      const pack=idle?.526:s.packed;
      const fill=idle?1:s.load/5;
      const height=fill*(.963-.268*pack)*(1-.688*collapse);
      top.visible=height>.01;top.position.y=base+.5*height;
      top.scale.y=height/.99;
      top.scale.z=1+collapse*.672;
      loam.color.copy(dry).lerp(wet,idle?.578:s.water);
      forms.position.y=base+.695*clamp((lift-.301)*1.528);
      frame.position.y=.489*Math.sin(lift*Math.PI);
      for(const [j,b] of lamp.entries())b.material=j+.54<=10*pack?mint:m.iron;
      const strike=clamp(s.dust/.284);
      const shoulder=idle?.553:Math.min(1-strike,clamp((.435-s.pressure)/.108));
      tamp.position.y=height+.042+.786*shoulder+lift*.237;
      tamp.position.x=idle?-.839:1.53*Math.sin((s.hit-strike)*Math.PI*.5);
      yoke.position.x=tamp.position.x;
      cable.position.y=(3.118+tamp.position.y+1.447)/2;
      cable.scale.y=Math.abs(3.118-tamp.position.y-1.447);
      const tip=s.cooldown/.417;
      for(const [n,bucket] of pour.entries()){
        const d=2*n-1;
        const tilt=idle?(n?.173:.85):s.side===d?Math.sin(Math.PI*tip):0;
        bucket.rotation.z=d*tilt*1.833;
      }
      for(const [n,p] of powder.entries()){
        const r=1-tip;
        p.visible=tip>.003&&!k.reduced;
        p.position.set(s.side*(2.86-2.646*r)+.321*Math.sin(13*n),1.836+.238*Math.sin(6.207*n)-r*r*(1.924-height),.535*Math.sin(n));
        p.rotation.z=n+t*3;
      }
      const dist=k.portrait?14.793:6.301;
      look(v(lerp(.934,5.817,a),base+lerp(dist*.488,3.732,a),lerp(dist,dist*.942,a)),
        v(0,base+lerp(1.428,.859,a),0),0,54);
      k.burst(s,v(tamp.position.x,base+height+.034,.524),.741);
    };
  }
  function flat(c,s){
    c.fillStyle="#7b4031";c.fillRect(-3,3.6,6,.39);
    for(let j=0;j<=s.done;j++){
      c.fillStyle=j<s.done?j%2?"#f39746":"#e7ac68":"#bd7141";
      c.fillRect(-2.6,3.6-j,5.2,j<s.done?-.986:-s.load*(.264-.064*s.packed));
    }
    c.fillStyle="white";
    c.fillRect(-.76,1.486-s.done-.513*Math.sin(s.pressure*7.223),1.52,.41);
  }
  return {init,event,step,hud,build,flat,limit:50,shadows:11,mist:[0xe8c9aa,12,31],choices:["마른 흙","진흙"],
    summary:s=>"성벽 4켜 · 배합 "+Math.round(s.quality*25)+"점 · "+s.scoops+"삽"};
})();
if(typeof module!=="undefined")module.exports=game;
