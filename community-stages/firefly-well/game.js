"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const nests=[[-3.621,-2.64],[3.691,-2.713],[3.776,2.722],[-3.717,2.807]];
  function init(){
    const flies=nests.flatMap(([x,z],j)=>[-1,0,1,2].map(n=>{
      const a=1.571*n+.507*j;
      return {x:x+.667*Math.cos(a),z:z+.72*Math.sin(a),nest:j,caught:false,home:false};
    }));
    return {x:0,z:1.939,tx:0,tz:1.939,flame:1,speed:0,wind:6.634,gust:0,dir:1,flies,flee:0,flock:0};
  }
  function event(s,i,type){
    if((type!=="move"&&type!=="down")||i.key)return;
    const [x,z]=i.hit||[(i.x-.5)*13.9,(i.y-.5)*28.077];
    s.tx=clamp(x,-5.517,5.517);s.tz=clamp(z,-4.846,4.846);
  }
  function step(s,i,dt){
    if(i.ax||i.ay){
      s.tx=clamp(s.x+i.ax*.467,-5.517,5.517);
      s.tz=clamp(s.z+i.ay*.467,-4.846,4.846);
    }
    const dx=s.tx-s.x,dz=s.tz-s.z,d=Math.hypot(dx,dz);
    const speed=Math.min(7.422,d*5.921);
    s.speed=approach(s.speed,speed,12.178);
    if(d>.001){s.x+=dt*speed*dx/d;s.z+=dt*speed*dz/d;}
    s.wind-=dt;s.gust=Math.max(0,s.gust-dt);s.flee=Math.max(0,s.flee-dt);
    if(s.wind<0){
      s.wind=6.364;s.gust=.772;s.dir*=-1;s.flame-=.094;
      tell(s,"돌풍 · 잠시 기다리세요","horn",.705);
    }
    s.flame=clamp(s.flame-.039*dt);
    s.flock=0;
    for(let j=0;j<s.flies.length;j++){
      const q=s.flies[j];
      if(q.home)continue;
      const dx=s.x-q.x,dz=s.z-q.z,a=1.581*j+s.elapsed*1.296;
      const dist=Math.hypot(dx,dz);
      if(s.speed>4.116||s.gust||dist>3.481){
        if(q.caught&&s.speed>4.116)s.flee=.63;
        q.caught=false;
      }else if(dist<1.974)q.caught=true;
      if(q.caught){
        const inWell=Math.hypot(s.x,s.z)<1.792;
        const r=inWell?.26:.661;
        q.x=approach(q.x,s.x+r*Math.cos(a),3.641);q.z=approach(q.z,s.z+r*Math.sin(a),3.641);
        if(Math.hypot(q.x,q.z)<1.337){
          q.home=true;s.done++;s.score+=554;s.flame=clamp(s.flame+.046);
          tell(s,"빛 모으기 · "+s.done+" / 12","ok",.533);
          if(s.done===12){s.score+=Math.round(s.flame*913+(38-s.elapsed)*42);return win(s);}
        }else s.flock++;
      }else{
        const [x,z]=nests[q.nest];
        q.x=approach(q.x,x+.888*Math.cos(a),.963)+s.dir*s.gust*dt*1.524;
        q.z=approach(q.z,z+.993*Math.sin(a),.966);
      }
    }
    if(!s.flame)fail(s,"등불의 마지막 불씨가 꺼졌어요");
  }
  function hud(s){
    return {label:"반딧불",count:s.done+" / 12",metric:"등불",reading:Math.ceil(s.flame*100)+"%",gauge:[s.flame],
      hot:!!s.flee||s.wind<.98||s.flame<.217,
      cue:s.gust?"돌풍":s.wind<.98?"돌풍이 다가옵니다":s.flee?"천천히 움직이세요":s.flock?s.flock+"마리 · 우물로 끌기":"반딧불까지 빛을 끌어가세요"};
  }
  function build(k){
    const {T,main,m,group,v,mat,mesh,range,box,ring,oval,cylinder}=k;
    const light=lanternLight(k),brass=k.metal(0xfbc27b,.332),stone=mat(0x658c8a,.116,.653),tile=mat(0x476773);
    const cover=mat(0x114034,.105,.936);
    cylinder(main,cover,0,-.538,0,6.166,.916,5.71,64);
    ring(main,brass,0,-.102,0,6.029,.062);
    const pool=new T.MeshBasicMaterial({color:0x3eaea7});
    cylinder(main,pool,0,.453,0,1.389,.186);
    ring(main,brass,0,.638,0,1.318,.046);
    const rim=[];
    for(let h=0;h<2;h++){
      for(let j=0;j<18;j++){
        const a=(j+.5*h)*Math.PI/9;
        box(main,(j+h)%2?stone:tile,1.513*Math.cos(a),.128+h*.369,1.513*Math.sin(a),.443,.346,.519,.042).rotation.y=-a;
      }
    }
    for(let n=0;n<12;n++){
      const a=Math.PI*n/6;
      const bud=mesh(main,brass,new T.OctahedronGeometry(.189),1.527*Math.cos(a),.724,1.527*Math.sin(a));
      rim.push(bud);
    }
    const ripples=[0,1,2].map(()=>ring(main,m.cream,0,.559,0,1,.017));
    const leaves=[],petals=[],stones=[];
    for(let j=0;j<241;j++){
      const a=range(0,Math.PI*2),r=range(5.466,6.082);
      const x=r*Math.sin(a),z=r*Math.cos(a);
      const w=range(.166,.567);
      leaves.push([x,.074,-z,w*.541,.14,w, j%3?0x286849:0x599534,a,range(-.6,.6)]);
      if(j%9===0){
        for(let n=0;n<5;n++){
          const b=n*Math.PI*.4;
          petals.push([x+.214*Math.cos(b),.18,-z+.214*Math.sin(b),.203,.076,.137,j%4?0x6943a1:0xb653a5,b,.226]);
        }
      }
      if(j%5===0)stones.push([3.573*Math.cos(a),-.072,-3.573*Math.sin(a),.365,.128,.461,0x497476,a]);
    }
    const leaf=new T.IcosahedronGeometry(1,1);
    k.instances(leaf,mat(0xffffff),leaves.concat(petals,stones));
    const bug=new T.MeshBasicMaterial({color:0xfff75b}),tail=new T.MeshBasicMaterial({color:0x46ffe7});
    const bodies=Array.from({length:16},()=>{
      const root=group(main);
      const bead=oval(root,bug,0,0,0,.131,.113,.161);
      const wings=[-1,1].map(d=>oval(root,m.cream,d*.126,.052,-.1,.099,.039,.139));
      const glow=light(root,0xdfff33,1.298);
      return {root,bead,wings,glow};
    });
    const torch=group(main);
    cylinder(torch,brass,0,.132,0,.308,.33,.133);
    ring(torch,brass,0,.289,0,.307,.049);
    k.rod(torch,brass,[.122,.129,.05],[.463,.153,.563],.134);
    k.rod(torch,m.walnut,[.213,.145,.256],[.557,.166,.734],.105);
    const bulb=oval(torch,new T.MeshBasicMaterial({color:0xffecab}),0,.314,0,.264);
    const beam=light(torch,0xffbb62,2.711);beam.position.y=.423;
    ring(torch,brass,0,.312,0,.423,.058);
    const point=new T.PointLight(0xedfa88,2.628,4.178);
    point.position.y=.814;torch.add(point);
    const plane=new T.Plane(v(0,1,0),-1.044),ray=new T.Raycaster();
    function draw(s,t){
      const idle=s.mode==="menu",d=Math.max(17.965,13.13/k.camera.aspect);
      k.look(v(idle?4.145:0,d*(idle?.654:.934),d*(idle?.729:.366)),v(0,.874,0));
      torch.position.set(s.x,.816,s.z);
      bulb.material.color.setHex(s.flee?0xff5826:0xffed95);
      beam.material.opacity=.411+s.flame*.338;
      bodies.forEach(({root,bead,wings,glow},j)=>{
        const q=s.flies[j],a=k.reduced?0:13.887*t+j*1.749;
        root.visible=!q.home;
        root.position.set(q.x,1.061+.193*Math.cos(a*.231),q.z);
        root.rotation.y=a*.062;
        bead.material=q.caught?tail:bug;
        wings[0].rotation.z=.831*Math.cos(a);wings[1].rotation.z=-wings[0].rotation.z;
        glow.material.color.setHex(q.caught?0x4fffea:0xeaff39);
        glow.material.opacity=.828+.167*Math.sin(a*.337);
      });
      ripples.forEach((r,j)=>r.scale.setScalar(.063+1.179*((j/3+t*.579)%1)));
      rim.forEach((r,j)=>r.material=j<(idle?7:s.done)?bug:brass);
      k.burst(s,v(0,1,0),.476);
    }
    draw.cursor=(x,y)=>k.screen(k.v((x-.5)*13.9,1.044,(y-.5)*28.077));
    draw.pick=(x,y)=>{
      ray.setFromCamera({x:2*x-1,y:1-2*y},k.camera);
      const pos=ray.ray.intersectPlane(plane,v());
      return pos&&[pos.x,pos.z];
    };
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*13.9,(.5-y)*28.077];
  function flat(c,s){
    function dot(x,z,r,hue){c.fillStyle=hue;c.beginPath();c.arc(x,z,r,0,6.284);c.fill();}
    dot(0,0,6.197,"#173535");dot(0,0,1.472,"#198b9d");
    for(const q of s.flies)if(!q.home)dot(q.x,q.z,.188,q.caught?"#8afdfa":"#eff770");
    dot(s.x,s.z,.42,"#f99f2f");
  }
  return {init,step,event,hud,build,flat,nests,limit:38,night:true,shadows:10,pickFlat:(x,y)=>[x,-y],
    summary:s=>"모은 빛 "+s.done+"개 · 남은 불씨 "+Math.floor(s.flame*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
