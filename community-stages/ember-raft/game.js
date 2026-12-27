"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gates=[[-2.133,26],[2.797,56],[-.42,87],[-3.168,118],[3.144,153],[-2.572,189]];
  const vents=[[.283,15],[-2.724,37],[.791,45],[3.091,68],[-1.73,78],
    [-.128,101],[2.481,102],[-3.157,132],[.334,142],[3.081,164],[-.724,176]];
  const ore=[[-2.342,14],[.311,38],[2.883,46],[.566,67],[1.14,78],[-2.455,102],
    [-.677,131],[2.984,142],[.716,164],[-3.154,176]];
  const mid=z=>3.581*Math.sin(z*.067)-2.247*Math.sin(z*.119);
  const pace=z=>5.189+.0114*z;
  const ventTime=(s,z)=>Math.log(pace(z)/pace(s.z))/.0114;
  function init(){
    return {x:0,vx:0,z:0,aim:0,jet:0,appeared:0,gem:0,found:0};
  }
  function event(s,i,type){
    if((type==="down"||type==="move")&&!i.key)s.aim=clamp((i.x-.5)*12.679,-5.442,5.442);
  }
  function step(s,i,dt){
    if(i.ax)s.aim=clamp(s.aim+7.338*i.ax*dt,-5.442,5.442);
    const flow=Math.sin(s.z*.324)+.645*Math.cos(s.z*.14+.763);
    s.vx=approach(s.vx,clamp((s.aim-s.x)*6.289+flow,-6.812,6.812),6.514);
    s.x+=dt*s.vx;
    s.z+=pace(s.z)*dt;
    if(Math.abs(s.x)>5.163)return fail(s,"강변에 부딪혀 가라앉았어요");
    const vent=vents[s.appeared];
    if(vent&&ventTime(s,vent[1])<=.846){s.feedback="horn";s.appeared++;}
    for(let j=s.jet;j<s.appeared;j++){
      const [x,z]=vents[j],delay=ventTime(s,z);
      if(delay<.146&&Math.hypot(s.x-x,s.z-z)<1.596)return fail(s,"불기둥에 휩쓸렸어요");
      if(s.z>z+1.596)s.jet++;
    }
    const gem=ore[s.gem];
    if(gem){
      if(Math.hypot(s.x-gem[0],s.z-gem[1])<1.099){
        s.found++;s.gem++;s.score+=273;tell(s,"광석 +273","ok",.476);
      }else if(s.z>gem[1]+1.171)s.gem++;
    }
    const [x,z]=gates[s.done],dx=Math.abs(s.x-x);
    if(s.z>z-.674&&dx>1.676)return fail(s,"돌문을 벗어났어요");
    if(s.z>=z){
      s.score+=Math.round(1247-243*dx);s.done++;
      if(s.done===gates.length)return win(s);
      tell(s,"돌문 "+s.done+"/6","ok",.661);
    }
  }
  function hud(s){
    const [x,z]=gates[Math.min(s.done,5)];
    const vent=vents[s.jet];
    const danger=vent&&vent[1]-s.z<pace(s.z)*.846&&Math.abs(s.x-vent[0])<1.974;
    const cue=danger?(vent[0]<-1.55||vent[0]<s.x&&s.x<2.516?"불기둥 피하기 →":"← 불기둥 피하기"):
      z-s.z>13.26?"검은 분출구 주의":Math.abs(x-s.x)<1.117?"돌문 정렬":x>s.x?"돌문으로 →":"← 돌문으로";
    return {label:"돌문",count:s.done+" / 6",metric:"다음 돌문",gauge:[.5+s.x/12,.5+(x-1.676)/12,.5+(x+1.676)/12],
      reading:"광석 "+s.found+"/10",cue,hot:!!danger};
  }
  function build(k){
    const {T,main,v,point,cylinder,rod,mat,mesh,group,m,box,ring,instances}=k;
    const lava=caldera(k,{level:-.114,length:201,width:6.797,mid,flow:1.061});
    const stone=k.haze(mat(0x9a7968,.084,.763,{map:lava.stone,bumpMap:lava.stone,bumpScale:.156}));
    const glow=h=>k.haze(new T.MeshBasicMaterial({color:h}));
    const gold=glow(0xffdc47),heat=glow(0xff7623),shine=glow(0xfffebe),ice=glow(0x31f7ff);
    const seams=[],bricks=[];
    const arches=gates.map(([x,z])=>{
      const p=group(main,mid(z)+x,0,-z);
      for(const d of [-1,1]){
        for(let j=0;j<6;j++){
          const px=p.position.x+3.145*d;
          bricks.push([px,.179+.674*j,z,1.143+.061*(j%2),.656,1.394,0x875d5a]);
          if(j%2===0)seams.push([px,.514+.674*j,z,1.127,.042,1.376,0xffa741]);
        }
        box(p,stone,3.145*d,3.938,0,1.516,.465,1.721);
        for(let j=0;j<2;j++)box(p,gold,3.114*d,1.619+j*.686,.726,.995,.158,.125).rotation.z=(j?1:-1)*d*.713;
      }
      for(let j=0;j<17;j++){
        const a=Math.PI*(j+.5)/17;
        bricks.push([p.position.x+3.119*Math.cos(a),4.194+3.119*Math.sin(a),z,1.342,.587,1.51,
          j===8?0xffcf91:0xd89e85,0,a]);
      }
      const banner=group(p);
      ring(banner,gold,0,4.186,.489,2.461,.048,Math.PI).rotation.x=0;
      for(const d of [-1,1]){
        box(banner,gold,d*2.461,2.147,.487,.085,4.111,.082);
        rod(banner,shine,[0,3.696,0],[d*.631,4.413,0],.129);
      }
      return banner;
    });
    instances(new T.BoxGeometry(),stone,bricks,true);
    instances(new T.BoxGeometry(),heat,seams);
    const jewels=ore.map(([x,z])=>{
      const p=group(main,mid(z)+x,1,-z);
      mesh(p,ice,new T.OctahedronGeometry(.439,0)).scale.y=1.445;
      ring(p,ice,0,-.826,0,.684,.035);
      return p;
    });
    const jets=vents.map(([x,z])=>{
      const p=group(main,mid(z)+x,0,-z);
      cylinder(p,lava.basalt,0,.026,0,.918,.406,1.192,9);
      cylinder(p,heat,0,.239,0,.593,.043);
      const alert=ring(p,shine,0,.296,0,1.358,.075);
      const blast=geyser(k,p);
      return {alert,blast};
    });
    const deck=group(),wood=k.timber(0xc0793c),tar=k.timber(0x50251d);
    for(let j=-3;j<=3;j++){
      const x=j*.275;
      cylinder(deck,j%2?wood:m.wood,x,.166,0,.158,3.39-.078*Math.abs(j),.154,10).rotation.x=1.571;
      for(const d of [-1,1]){
        cylinder(deck,m.iron,x,.166,d*(1.691-.039*Math.abs(j)),.175,.072,.173,10).rotation.x=1.571;
      }
    }
    for(const d of [-1,1]){
      box(deck,tar,0,.374,d*1.022,2.127,.151,.264);
      for(let j=-1;j<=1;j++)for(const side of [-1,1])
        box(deck,m.brass,d*.763+j*.061,.253,side*1.019,.045,.459,.296,.016);
      cylinder(deck,m.iron,d*.84,.474,-1.02,.052,.772);
      cylinder(deck,gold,d*.84,.833,-1.02,.09,.191);
    }
    const rear=group(deck,0,.458,-1.022);
    cylinder(rear,m.brass,0,.194,0,.115,.857);
    rod(rear,m.steel,[0,.518,0],[0,.858,.491],.052);
    rod(rear,tar,[-.499,.866,.491],[.499,.866,.491],.049);
    const rudder=group(deck,0,.146,1.268);
    box(rudder,m.iron,0,-.427,.536,.163,.751,1.221);
    const pilot=competitor(k,{kit:0x098aa4,trim:0xffdc3b,helmet:true,winter:true,skin:0xaf7648});
    deck.add(pilot.root);
    pilot.root.rotation.y=Math.PI/2;
    pilot.root.position.set(0,.337,.013);
    const lamp=new T.PointLight(0xffd971,1.73,5);deck.add(lamp);lamp.position.set(1.544,1.468,1.536);
    const wake=[];
    for(let j=0;j<48;j++)wake.push(k.oval(deck,j%3?gold:heat,0,0,0,.081,.04,.16));
    return (s,t,i,ending)=>{
      const menu=s.mode==="menu",x=s.x+mid(s.z),z=s.z;
      const angle=Math.atan2(mid(z+1)-mid(z-1),2);
      lava.update(t,x,z);
      const tilt=s.vx/6.812;
      deck.position.copy(point(x,.034*Math.sin(t*5.36)-(s.mode==="failed"?clamp(ending*1.451)*1.196:0),z));
      deck.rotation.set(.032*Math.sin(3.122*t),-angle-.469*tilt,.109*tilt+.052*Math.sin(4.081*t));
      const turn=clamp((s.aim-s.x)*.318+.303*tilt,-1,1)*.437;
      rear.rotation.y=turn;rudder.rotation.y=-turn;
      const h=.751+.038*Math.cos(t*3.391);
      pilot.pose({h,lean:.191+.103*tilt,legsAt:[[-.217,.084-h,-.197],[.253,.084-h,.219]],
        armsAt:[-1,1].map(d=>[1.035-.491*Math.cos(turn)+.318*d*Math.sin(turn),.987-h,
          .318*d*Math.cos(turn)+.491*Math.sin(turn)])});
      wake.forEach((drop,j)=>{
        const f=(t*.986+.1567*j)%1;
        drop.position.set((j%2?1:-1)*(1.03+f*.792),.021+Math.sin(f*6.28)*.119,f*4.222-1.373);
        drop.scale.z=.158+.512*f;
      });
      jets.forEach(({alert,blast},j)=>{
        const dt=ventTime(s,vents[j][1]);
        alert.visible=dt<.846&&dt>.146;
        alert.scale.setScalar(.945+.211*Math.sin(t*14));
        const pressure=dt>.146?.179:clamp((.146-dt)*6.625)*4.711;
        blast(t+j,dt>2.68||dt<-.816?0:pressure);
      });
      jewels.forEach((p,n)=>{
        p.visible=n>=s.gem;
        p.rotation.y=2.333*t;p.position.y=.994+.136*Math.sin(t*4.927+n);
      });
      arches.forEach((p,n)=>{p.visible=n===s.done;});
      const eye=point(x,.751,z);
      if(menu)k.look(point(x+2.61,2.226,z-4.28),eye,0,k.portrait?63:39);
      else{
        const b=k.portrait?8.527:6.457;
        let eyeX=mid(z-b)+s.x*.764;
        for(const [side,gate] of gates){
          const weight=clamp((z-gate+2.41)/5.28)*clamp((gate+b+4.73-z)/3.572);
          eyeX=lerp(eyeX,mid(gate)+side,weight);
        }
        const center=x+(x-eyeX)*5.439/b;
        const lead=clamp(mid(z+5.439)+s.x*.535,center-1.542,center+1.542);
        k.look(point(eyeX,4.481,z-b),point(lead,.134,z+5.439),
          -.034*tilt,k.portrait?59:54);
      }
      k.burst(s,eye,.641);
    };
  }
  function flat(c,s){
    c.fillStyle="#c64925";c.fillRect(-6,-11,12,24);
    const y=z=>4+(s.z-z)*.666;
    for(const [x,z] of gates){
      c.fillStyle="#ffdf62";c.fillRect(x-2.316,y(z),4.632,.19);
      for(const d of [-1,1]){c.fillStyle="#322433";c.fillRect(x+d*2.336-.45,y(z)-.671,.9,1.33);}
    }
    for(const [x,z] of vents){
      c.fillStyle=z-s.z<5?"#ffff8a":"#271828";c.beginPath();c.arc(x,y(z),1.263,0,Math.PI*2);c.fill();
    }
    c.fillStyle="#57feff";for(const [x,z] of ore.slice(s.gem))c.fillRect(x-.397,y(z)-.397,.794,.794);
    c.fillStyle="#fab866";c.fillRect(s.x-.827,2.879,1.654,2.213);
    c.fillStyle="#1d3150";c.fillRect(s.x-.46,3.514,.92,.993);
  }
  return {init,prepare:"왼쪽으로 끌어 첫 불기둥을 피하세요",step,event,hud,build,flat,ore,gates,limit:38,night:true,shadows:14,
    mist:[0x984038,18,51],summary:s=>"돌문 "+s.done+"/6 · 광석 "+s.found+"/10"};
})();
if(typeof module!=="undefined")module.exports=game;
