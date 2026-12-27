"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const pads=Array.from({length:9},(_,j)=>[(j%3-1)*3.27,(1-Math.floor(j/3))*3.27]);
  function forecast(s){
    s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;
    const pool=pads.map((_,i)=>i).filter(j=>!s.rods.some(r=>r.j===j));
    const next=()=>pool.splice(Math.floor(s.seed/4294967296*pool.length),1)[0];
    const dual=s.wave>=3&&s.done!==5&&s.miss<2;
    s.target=[next()];
    if(dual)s.target.push(next());
    s.time=s.wave===0?3.549:Math.max(2.267,3.464-.241*s.wave)+(dual?.342:0);
    s.warning=dual?1.714:Math.max(1.179,1.762-.132*s.wave);
    s.wave++;
  }
  function init(seed=Math.floor(Math.random()*4294967296)){
    const s={seed,rods:[],target:[],wave:0,flash:0,place:0,hover:4,last:[],chain:0,relays:0};
    forecast(s);return s;
  }
  function event(s,i,type){
    if(type==="key"){
      const col=clamp(s.hover%3+i.ax,0,2),row=clamp(Math.floor(s.hover/3)+i.ay,0,2);
      s.hover=col+3*row;return;
    }
    if(type!=="down"||s.cooldown)return;
    const j=i.choice>=0?i.choice:i.key?s.hover:i.hit??(Math.floor(i.x*3)+Math.floor(i.y*3)*3);
    if(j<0||j>=9||s.rods.some(r=>r.j===j))return;
    s.hover=j;s.cooldown=.247;s.feedback="hit";s.place++;
    if(s.rods.length===3){s.rods.shift();s.relays++;}
    s.rods.push({j,raise:0});
  }
  const ready=(s,j)=>s.rods.some(r=>r.j===j&&r.raise>=.991);
  function step(s,i,dt){
    for(const r of s.rods)r.raise=clamp(r.raise+dt*3.743);
    s.flash=Math.max(0,s.flash-dt*1.947);
    const prior=s.time;s.time-=dt;
    if(s.time<=s.warning&&prior>s.warning)s.feedback="horn";
    if(s.time<=0){
      s.last=s.target.map(j=>({j,ok:ready(s,j)}));
      s.flash=1;
      let missed=false;
      for(const {ok} of s.last){
        if(ok){s.done++;s.chain++;s.score+=1142+92*s.chain;}
        else {s.miss++;s.chain=0;missed=true;}
      }
      if(s.miss>=3)return fail(s,"세 번째 낙뢰를 놓쳤어요");
      if(s.done>=6){s.score+=Math.max(0,1782-s.place*95);return win(s);}
      tell(s,missed?"놓침 "+s.miss+"/3":"전하 수집 ×"+s.chain,missed?"miss":"ok",.621);
      forecast(s);
    }
  }
  function hud(s){
    const shown=s.time<s.warning;
    const targets=s.target.map(j=>j+1).join(" · ");
    return {label:"낙뢰",count:s.done+"/6",metric:"설치 "+s.rods.length+"/3",reading:"놓침 "+s.miss+"/3",
      gauge:[clamp(s.time/s.warning),.158,1],hot:shown&&s.time<.719&&!s.target.every(j=>ready(s,j)),
      cue:shown?targets+"번 · "+(s.target.every(j=>ready(s,j))?"준비 완료":"원을 눌러 설치"):"경고 원이 뜨면 누르세요"};
  }
  function build(k){
    const {T,main,mat,group,point,v,mesh,m,ring,cylinder,box,range}=k;
    const map=k.texture(graniteMap);map.repeat.set(3.43,2.81);
    const granite=mat(0x89949b,.143,.528,{map,bumpMap:map,bumpScale:.066});
    const iron=k.metal(0x31425a,.243),copper=k.metal(0xea8a31);
    const lit=c=>new T.MeshBasicMaterial({color:c});
    const gold=lit(0xffbc12),blue=lit(0x37e9ff),white=lit(0xecf4ff);
    cylinder(main,granite,0,-14.17,0,6.175,28.2,12.68,13);
    for(let i=0;i<29;i++){
      const a=i*2*Math.PI/29,r=range(5.683,6.316),h=range(.083,1.451);
      const p=cylinder(main,granite,r*Math.cos(a),-9.643-h,r*Math.sin(a),.921,19.405,2.921,6);
      p.rotation.y=a;
    }
    const markers=pads.map(([x,z],j)=>{
      const cell=group(main,x,0,-z);
      cylinder(cell,iron,0,.037,0,1.269,.193,1.368,10);
      const rail=ring(cell,copper,0,.149,0,1.109,.071);
      cylinder(cell,copper,0,.129,0,.774,.119,.789,12);
      const ctx=document.createElement("canvas");
      ctx.width=ctx.height=128;
      const c=ctx.getContext("2d");
      c.fillStyle="#102639";c.fillRect(0,0,128,128);
      c.fillStyle="#ecf8ff";c.font="900 90px system-ui";c.textAlign="center";c.textBaseline="middle";c.fillText(String(j+1),64,65);
      const field=new T.CanvasTexture(ctx);field.encoding=T.sRGBEncoding;
      const stamp=mesh(cell,new T.MeshBasicMaterial({map:field}),new T.CircleGeometry(.734,32),0,.201,0);
      stamp.rotation.x=-Math.PI/2;
      for(let n=0;n<8;n++)cylinder(cell,m.steel,.922*Math.sin(n*.785),.157,.922*Math.cos(n*.785),.079,.091,.079,6);
      const rod=group(cell,0,.208,0);
      cylinder(rod,iron,0,.146,0,.434,.344,.572,10);
      cylinder(rod,m.steel,0,1.434,0,.058,1.831,.119);
      cylinder(rod,copper,0,2.344,0,.008,.621,.081);
      for(let i=0;i<5;i++)cylinder(rod,i%2?blue:copper,0,.421+i*.119,0,.261,.084,.282,16);
      for(const d of [-1,1]){
        const prong=group(rod,0,1.43,0);prong.rotation.z=d*.396;
        cylinder(prong,copper,0,.351,0,.028,.725,.077,8);
      }
      const warning=ring(cell,gold,0,.327,0,1,.084);
      const beacon=group(cell,0,1.943,0);
      for(const d of [-1,1])box(beacon,gold,d*.193,0,0,.143,.674,.128).rotation.z=-d*.732;
      return {rail,rod,warning,beacon};
    });
    const cursor=ring(main,white,0,.218,0,1.374,.031);
    const bolts=Array.from({length:2},()=>[bolt(k,.089,26),bolt(k,.047,17)]);
    const flash=new T.PointLight(0x83efff,2,9.52);main.add(flash);
    const rain=new T.BufferGeometry();
    const coords=new Float32Array(1422);
    rain.setAttribute("position",new T.BufferAttribute(coords,3));
    const shafts=new T.LineSegments(rain,new T.LineBasicMaterial({color:0xbed9fc,transparent:true,opacity:.296,depthWrite:false}));
    main.add(shafts);shafts.frustumCulled=false;shafts.visible=!k.reduced;
    const ray=new T.Raycaster(),plane=new T.Plane(v(0,1,0),-.176),hit=v();
    function draw(s,t){
      const menu=s.mode==="menu";
      markers.forEach(({rail,rod,warning,beacon},j)=>{
        const placed=s.rods.find(r=>r.j===j);
        const on=menu?j===4:placed;
        const active=!menu&&s.time<=s.warning&&s.target.includes(j);
        rod.visible=!!on;rod.scale.y=menu?1:placed?.raise||.002;
        rail.material=active&&!ready(s,j)?gold:on?blue:copper;
        warning.visible=active;warning.scale.setScalar(.284+s.time/s.warning*1.361);
        beacon.visible=active&&!placed;
        beacon.position.y=1.311+.161*Math.sin(t*8.172);
      });
      const [x,z]=pads[s.hover];cursor.position.copy(point(x,.219,z));
      cursor.visible=!menu;
      const power=menu?.837:s.flash;
      const strikes=menu?[{j:4,ok:true}]:s.last;
      bolts.forEach(([bolt,fork],j)=>{
        const strike=strikes[j],p=strike?power:0;
        const [x,z]=pads[strike?.j||0];
        const dest=point(x,strike?.ok?2.821:.15,z);
        const top=point(x-1.871,12.784,z+.737);
        bolt(top,dest,t,p);
        fork(point(x-.915,7.534,z+.348),point(x-3.016,5.041,z+.346),t,p);
        if(strike){flash.position.copy(dest);k.burst(s,dest,.471);}
      });
      flash.intensity=k.reduced?1:power*6.1;
      for(let n=0;n<coords.length;n+=6){
        const h=10.187-(n*.557+t*9.11)%11.417;
        const x=8.711*Math.sin(n*4.391)+h*.151;
        coords[n]=x;coords[n+1]=h;coords[n+2]=7.377*Math.cos(n*.731);
        coords[n+3]=x-.075;coords[n+4]=h-.492;coords[n+5]=coords[n+2];
      }
      rain.attributes.position.needsUpdate=true;
      if(menu)k.look(v(2.573,2.632,4.48),v(0,1.758,0),0,k.portrait?71:48);
      else if(k.portrait)k.look(v(0,12.7,10.48),v(),0,81);
      else k.look(v(0,10.853,9.128),v(),0,61);
    }
    draw.cursor=(x,y)=>{
      const [u,w]=pads[Math.floor(x*3)+Math.floor(y*3)*3];return k.screen(k.v(u,.176,-w));
    };
    draw.pick=(x,y)=>{
      ray.setFromCamera(new T.Vector2(2*x-1,1-2*y),k.camera);
      if(!ray.ray.intersectPlane(plane,hit))return -1;
      return pads.findIndex(([u,w])=>Math.hypot(u-hit.x,w+hit.z)<1.605);
    };
    return draw;
  }
  flat.cursor=(x,y)=>pads[Math.floor(x*3)+Math.floor(y*3)*3];
  function flat(c,s){
    pads.forEach(([x,z],j)=>{
      c.fillStyle=ready(s,j)?"#16aedc":s.target.includes(j)&&s.time<s.warning?"#f3971d":"#132335";
      c.beginPath();c.arc(x,-z,1.252,0,Math.PI*2);c.fill();
      if(s.hover===j){c.lineWidth=.091;c.strokeStyle="white";c.stroke();}
      c.font="bold 1.24px system-ui";c.fillStyle="#fff";c.textAlign="center";c.fillText(j+1,x,-z+.44);
    });
  }
  const pickFlat=(x,z)=>pads.findIndex(([a,b])=>Math.hypot(x-a,z-b)<1.59);
  return {init,event,step,hud,build,flat,pickFlat,night:true,limit:34,shadows:12,mist:[0x243357,17,32],
    hotkeys:Object.fromEntries(pads.map((_,j)=>["Digit"+(j+1),j])),
    summary:s=>"낙뢰 "+s.done+"회 · 막대 이동 "+s.relays+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
