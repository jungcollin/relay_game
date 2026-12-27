"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const roosts=[[-4.164,-1.497],[0,-3.519],[4.164,-1.497]];
  function init(){
    const moths=roosts.flatMap(([x,y],n)=>[-1,0,1].map(d=>({x:x+d*.763,y:y+.501*(1-d*d),flock:n,
      homeX:x+d*.763,homeY:y+.501*(1-d*d),following:false,safe:false})));
    return {x:0,y:-.034,tx:0,ty:-.034,dim:false,wind:4.871,flame:1,heat:0,calls:0,moths};
  }
  function event(s,i,type){
    if(type==="up"&&!i.drag){
      s.dim=!s.dim;s.calls++;s.feedback="switch";return;
    }
    if(type!=="move"||!i.drag)return;
    const [x,y]=i.hit||[(i.x-.5)*13.567,(.5-i.y)*29.361];
    s.tx=clamp(x,-5.347,5.347);s.ty=clamp(y,-4.427,4.617);
  }
  function step(s,i,dt){
    if(i.ax||i.ay){
      s.tx=clamp(s.x+i.ax*1.073,-5.347,5.347);
      s.ty=clamp(s.y-i.ay*1.073,-4.427,4.617);
    }
    const dx=s.tx-s.x,dy=s.ty-s.y,k=dt*Math.min(8.817,4.717/Math.max(.003,Math.hypot(dx,dy)));
    s.x+=dx*k;s.y+=dy*k;
    s.flame=clamp(s.flame-dt*(s.dim?.023:.037));
    s.wind-=dt;
    if(s.wind<=0){
      if(!s.dim){s.flame=clamp(s.flame-.247);tell(s,"돌풍 · 불씨 약화","miss",.653);}
      else tell(s,"바람 차단","ok",.628);
      s.wind=5.317;
    }
    if(s.flame<=0)return fail(s,"나방을 부르던 불빛이 꺼졌어요");
    let near=false;
    s.moths.forEach((q,n)=>{
      if(q.safe)return;
      const dist=Math.hypot(q.x-s.x,q.y-s.y);
      if(!q.following&&!s.dim&&dist<1.727){q.following=true;s.feedback="slide";}
      const angle=s.elapsed*1.314+n*2.351;
      const inGate=s.dim&&Math.hypot(s.x,s.y-3.782)<1.549;
      const r=s.dim?1.179:.387;
      const x=q.following?inGate?0:s.x+r*Math.cos(angle):q.homeX+.211*Math.cos(angle);
      const y=q.following?inGate?3.782:s.y+r*Math.sin(angle):q.homeY+.257*Math.sin(1.539*angle);
      const speed=q.following?(s.dim?2.261:1.952):3.683;
      q.x=approach(q.x,x,speed);q.y=approach(q.y,y,speed);
      if(!s.dim&&dist<1.126)near=true;
      if(q.following&&inGate&&Math.hypot(q.x,q.y-3.782)<.997){
        q.safe=true;s.done++;s.score+=691;s.flame=clamp(s.flame+.058);
        tell(s,"통과 · "+s.done+" / 9","ok",.553);
      }
    });
    s.heat=clamp(s.heat+dt*(near?.871:-1.761));
    if(s.heat===1)fail(s,"나방이 밝은 불꽃에 데었어요");
    if(s.done===9){s.score+=Math.round(s.flame*1856+(38-s.elapsed)*46);win(s);}
  }
  function hud(s){
    const flock=s.moths.filter(m=>m.following&&!m.safe).length;
    return {label:"달의 문",count:s.done+" / 9",hot:s.heat>.186||s.wind<1&&!s.dim,
      metric:s.heat?"불꽃과 거리 · 위험도":s.dim?"가린 등불":"밝은 등불",
      reading:s.heat?Math.round(s.heat*100)+"%":"불씨 "+Math.ceil(s.flame*100)+"%",gauge:[s.heat||s.flame],
      cue:s.wind<1&&!s.dim?"돌풍 · 탭해 가리기":flock?s.dim?"문으로 · "+flock+"마리":"탭해 불 가리기":s.dim?"탭해 밝히기":"나방 곁으로 등불 끌기"};
  }
  function build(k){
    const {T,group,v,main,m,mat,mesh,oval,ring}=k;
    const halo=lanternLight(k),brass=k.metal(0xffd074),moon=new T.MeshBasicMaterial({color:0x9effff});
    const gate=group(main,0,3.782,-.643);
    for(const [r,w,color] of [[1.713,.112,brass],[1.544,.036,moon],[1.361,.076,m.bronze],[1.206,.035,brass]])
      ring(gate,color,0,0,0,r,w).rotation.x=0;
    const stars=[];
    for(let j=0;j<27;j++){
      const a=j*Math.PI*2/27;
      const mark=mesh(gate,j%3?brass:m.iron,new T.OctahedronGeometry(.157),1.554*Math.cos(a),1.554*Math.sin(a),.119);
      mark.rotation.z=a;mark.scale.x=1.294;
      if(j%3===0)stars.push(mark);
    }
    const portal=halo(gate,0x41fdfe,4.287);portal.material.opacity=.741;
    const lanternRig=lantern(k);const {lamp,flame,glow}=lanternRig;
    const amber=halo(lamp,0xffb346,4.261);amber.position.z=.483;
    const shade=k.cylinder(lamp,mat(0x173436,.761,.324),0,.521,0,.584,.981,.584,12);
    const plume=mat(0xede4b3),body=mat(0x372b20);
    const eye=new T.MeshBasicMaterial({color:0x213258});
    const crowd=Array.from({length:9},(_,j)=>{
      const root=group(main),wings=[];
      const tone=[0x91f8ff,0xf7bcff,0xffda65][Math.floor(j/3)];
      const hue=mat(tone,.038,.418,{emissive:k.color(tone),emissiveIntensity:.961});
      for(const d of [-1,1]){
        const wing=group(root);
        oval(wing,hue,d*.22,.134,0,.279,.149,.041).rotation.z=d*.43;
        oval(wing,hue,d*.162,-.113,0,.144,.196,.04).rotation.z=d*.556;
        oval(wing,eye,d*.284,.184,.042,.071,.069,.018);
        oval(wing,plume,d*.286,.196,.059,.031,.032,.01);
        k.rod(root,plume,[0,.133,0],[d*.142,.313,.016],.014);
        wings.push(wing);
      }
      oval(root,body,0,0,.03,.067,.25,.077);
      oval(root,plume,0,.116,.047,.097,.091,.081);
      const aura=halo(root,tone,1.384);
      return {root,wings,aura};
    });
    let width,height;
    function draw(s,t){
      const idle=s.mode==="menu";
      height=Math.max(15.697,13.567/k.camera.aspect);width=height*k.camera.aspect;
      k.look(v(idle?3.185:0,idle?2.379:0,height/1.06342),v());
      for(let j=0;j<9;j++)stars[j].material=j<s.done||idle?moon:m.bronze;
      if(!k.reduced)gate.rotation.z=.156*t;
      const wind=s.wind<1&&!k.reduced;
      lamp.position.set(s.x+(wind?Math.sin(t*36)*.091:0),s.y,.359);
      lamp.rotation.z=clamp(.082*(s.x-s.tx),-.336,.336);
      shade.position.y=s.dim?.017:.919;shade.scale.y=s.dim?.876:.079;
      amber.material.opacity=s.dim?.217:.668+s.heat*.28;
      amber.material.color.setHex(s.heat>.48?0xff3612:0xffbc45);
      flame.scale.y=s.dim?.321:1.146;glow.intensity=s.dim?1.453:5.351;
      crowd.forEach(({root,wings,aura},j)=>{
        const q=s.moths[j];
        root.visible=!q.safe;
        root.position.set(q.x,q.y,.197+.231*Math.cos(2.714*t+j));
        root.rotation.z=.311*Math.sin(t*3.633+j);
        aura.material.opacity=q.following?.768:.26;
        const a=k.reduced?.312:.542+.574*Math.sin(t*14.178+j*2.183);
        wings[0].rotation.y=a;wings[1].rotation.y=-a;
      });
      k.burst(s,gate.position,.489);
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*13.567/width,.5+(y-.5)*29.361/height];
    draw.pick=(x,y)=>[(x-.5)*width,(.5-y)*height];return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*13.567,(.5-y)*29.361];
  function flat(c,s){
    c.strokeStyle="#a3ffd8";c.lineWidth=.144;c.beginPath();c.arc(0,-3.782,1.52,0,6.284);c.stroke();
    for(const q of s.moths){
      if(q.safe)continue;
      c.fillStyle=q.following?"#69ffe1":"#ffdecf";c.fillRect(q.x-.214,-q.y-.08,.428,.16);
    }
    c.fillStyle=s.dim?"#b1885e":"#ffcf49";c.beginPath();c.arc(s.x,-s.y,.393,0,6.284);c.fill();
  }
  return {init,step,event,hud,build,flat,roosts,limit:38,shadows:10,night:true,pickFlat:(x,y)=>[x,y],
    summary:s=>"불 보호 "+Math.floor(s.flame*100)+"% · 밝기 전환 "+s.calls+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
