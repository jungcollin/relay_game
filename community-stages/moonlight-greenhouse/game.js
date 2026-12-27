"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const mirrors=[[-2.43,3.122],[1.563,2.799],[-2.43,-1.365],[1.563,-1.365],[-.333,.815],[4.251,.134]];
  const buds=[[-5.174,.008],[-4.728,-4.139],[-.578,-4.223],[4.943,-3.912],[4.771,3.768]];
  const source=[-5.317,3.122];
  function init(){
    const s={angles:[.416,-.71,.318,-.192,-.493,.916],selected:0,turns:0,bloom:[0,0,0,0,0],last:-1,grip:-1};
    s.beam=trace(s);return s;
  }
  function trace(s){
    const out=[];
    let [x,y]=source,angle=0;
    for(let n=0;n<10;n++){
      const dx=Math.cos(angle),dy=Math.sin(angle);
      let t=Math.min((6.361-Math.sign(dx)*x)/Math.abs(dx||1e-9),(5.193-Math.sign(dy)*y)/Math.abs(dy||1e-9)),hit=-1;
      mirrors.forEach(([mx,my],j)=>{
        const a=s.angles[j],u=Math.cos(a),v=Math.sin(a),denom=dx*v-dy*u;
        if(Math.abs(denom)<1e-7)return;
        const d=((mx-x)*v-(my-y)*u)/denom;
        if(d<.001||d>=t)return;
        const h=((mx-x)*dy-(my-y)*dx)/denom;
        if(Math.abs(h)<1.097){hit=j;t=d;}
      });
      const ex=x+dx*t,ey=y+dy*t;
      out.push({x,y,ex,ey,angle,hit});
      if(hit<0)break;
      x=ex;y=ey;angle=2*s.angles[hit]-angle;
    }
    return out;
  }
  function event(s,i,type){
    if(type==="key"){
      if(i.ay)s.selected=(s.selected+6+i.ay)%6;
      return;
    }
    const [x,y]=i.hit||[(i.x-.5)*14.09,(.5-i.y)*30.497];
    if(type==="down"){
      s.grip=-1;
      if(i.choice>=0){s.selected=i.choice;return;}
      if(i.key){s.grip=s.selected;return;}
      let nearest=1.443;
      mirrors.forEach(([mx,my],j)=>{
        const d=Math.hypot(mx-x,my-y);
        if(d<nearest){nearest=d;s.selected=s.grip=j;}
      });
      return;
    }
    if(s.grip<0)return;
    const j=s.grip;
    if(type==="move"&&i.drag){
      const [mx,my]=mirrors[j],segment=s.beam.find(seg=>seg.hit===j);
      const a=Math.atan2(y-my,x-mx);
      s.angles[j]=segment?(a+segment.angle)*.5:a;
    }else if(type==="up"){
      s.turns++;s.grip=-1;
      if(!i.drag)s.angles[j]+=Math.PI/12;
      s.feedback="switch";
    }
    s.beam=trace(s);
  }
  function touches(seg,x,y){
    const ax=seg.ex-seg.x,ay=seg.ey-seg.y;
    const t=clamp(((x-seg.x)*ax+(y-seg.y)*ay)/(ax*ax+ay*ay));
    return Math.hypot(seg.x+t*ax-x,seg.y+t*ay-y)<.647;
  }
  function step(s,i,dt){
    if(i.ax){s.angles[s.selected]-=i.ax*dt*.874;s.beam=trace(s);}
    for(let j=0;j<buds.length;j++){
      if(s.bloom[j]===1)continue;
      const lit=s.beam.some(seg=>touches(seg,...buds[j]));
      s.bloom[j]=clamp(s.bloom[j]+(lit?1.244:-.586)*dt);
      if(s.bloom[j]===1){
        s.done++;s.last=j;s.score+=1057+79*s.beam.length;
        tell(s,"꽃이 피었어요 · "+s.done+" / 5","ok",.522);
        if(s.done===5){s.score+=Math.round((90-s.elapsed)*42);return win(s);}
      }
    }
  }
  function hud(s){
    const focus=Math.max(0,...s.bloom.filter(v=>v<1));
    return {label:"개화",count:s.done+" / 5",metric:s.selected+1+"번 거울 · 반사 "+s.beam.filter(x=>x.hit>=0).length+"회",
      reading:Math.round(focus*100)+"%",gauge:[focus],cue:focus?"꽃봉오리에 잠시 고정":"거울에서 꽃 쪽으로 끌기"};
  }
  function build(k){
    const {main,m,T,v,group,box,metal,oval,mat}=k;
    const brass=metal(0xffcc6d),enamel=mat(0x123e43,.318,.189),cyan=new T.MeshBasicMaterial({color:0xacf8ff});
    const halo=lanternLight(k);
    const back=mat(0x031d2c,.084,.42,{transparent:true,opacity:.96});
    box(main,back,0,0,-.581,12.963,10.637,.174,.072);
    for(const d of [-1,1]){
      box(main,brass,d*6.462,0,-.152,.19,10.857,.156,.047);
      box(main,brass,0,d*5.328,-.152,12.834,.199,.156,.047);
      box(main,m.walnut,d*5.891,-6.889,-.249,.416,3.137,.416,.087);
      for(const y of [-5.289,5.289]){
        dialPlate(k,main,d*6.427,y,.043,.254,.201,brass,8);
        dialPlate(k,main,d*6.427,y,.151,.124,.051,enamel,6);
      }
    }
    const light=group(main,...source,0);
    const emitter=halo(light,0x8cdeff,3.675);
    emitter.position.z=.436;
    oval(light,cyan,0,0,.006,.644);
    bezel(k,light,0,0,.026,.745,.055,brass);
    const active=new T.MeshBasicMaterial({color:0xfaba4e}),silver=metal(0x7dc3d5,.114);
    const prisms=mirrors.map(([x,y],j)=>{
      const base=group(main,x,y,0),rotor=group(base);
      dialPlate(k,base,0,0,-.193,.883,.143,enamel);
      const rim=bezel(k,base,0,0,-.096,.846,.034,brass);
      box(rotor,brass,0,0,.014,2.259,.387,.393,.073);
      const glass=box(rotor,silver,0,0,.205,2.223,.241,.052,.024);
      for(const d of [-1,1])oval(rotor,m.bronze,d*1.086,0,.159,.131);
      inscription(k,base,0,0,.399,.321,""+(j+1),"#fffce3","#0c2236");
      return {rim,rotor,glass};
    });
    const flowers=buds.map(([x,y],j)=>{
      const hue=[0xff7792,0xffae34,0xb78dfa,0x85ceff,0xff6ad2][j];
      const flower=fieldBloom(k,hue,!!(j%2));
      flower.body.position.set(x,y,.112);
      const aura=halo(flower.body,hue,2.237);
      bezel(k,main,x,y,-.044,.752,.051,brass);
      return {...flower,aura};
    });
    const rays=Array.from({length:10},()=>lightRay(k,0x90f7ff,.041));
    let width,height;
    function draw(s,t){
      const idle=s.mode==="menu";
      height=Math.max(16.915,14.09/k.camera.aspect);width=height*k.camera.aspect;
      k.look(v(idle?2.837:0,idle?1.696:0,height/1.06342),v());
      prisms.forEach(({rotor,rim,glass},j)=>{
        rotor.rotation.z=s.angles[j];rim.material=s.selected===j?active:brass;
        glass.material=s.beam.some(seg=>seg.hit===j)?cyan:silver;
      });
      flowers.forEach(({body,corolla,aura},j)=>{
        const f=idle?.87:s.bloom[j];
        body.scale.setScalar(.728+.297*f);
        corolla.scale.setScalar(.716+.391*f);
        if(!k.reduced)corolla.rotation.z=.18*Math.sin(t+j)+.721*f;
        aura.material.opacity=.139+f*.782;
      });
      rays.forEach((beam,j)=>{
        const b=s.beam[j];
        if(!b)beam(null,null,0);
        else beam(v(b.x,b.y,.293),v(b.ex,b.ey,.293));
      });
      if(s.last>=0)k.burst(s,flowers[s.last].body.position,.288);
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*14.09/width,.5+(y-.5)*30.497/height];
    draw.pick=(x,y)=>[(x-.5)*width,(.5-y)*height];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*14.09,(.5-y)*30.497];
  function flat(c,s){
    for(const b of s.beam){
      c.strokeStyle="#ace7ff";c.lineWidth=.132;c.beginPath();c.moveTo(b.x,-b.y);c.lineTo(b.ex,-b.ey);c.stroke();
    }
    mirrors.forEach(([x,y],j)=>{
      c.save();c.translate(x,-y);c.rotate(-s.angles[j]);c.fillStyle=s.selected===j?"#ffc15b":"#b6dbf4";
      c.fillRect(-1.09,-.144,2.18,.288);c.restore();
    });
    buds.forEach(([x,y],j)=>{
      c.fillStyle=s.bloom[j]===1?"#fff581":"#c865c3";c.beginPath();c.arc(x,-y,.55+.18*s.bloom[j],0,6.284);c.fill();
    });
  }
  return {init,step,event,hud,build,flat,mirrors,buds,limit:90,shadows:9,night:true,pickFlat:(x,y)=>[x,y],
    hotkeys:{Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5},
    summary:s=>"개화 "+s.done+"송이 · 마지막 반사 "+s.beam.filter(q=>q.hit>=0).length+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
