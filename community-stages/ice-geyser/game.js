"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const route=[0,2.297,-.713,2.118,-2.328,1.391];
  const pad=(j,t)=>({x:route[j]+(j?.974*Math.sin(.937*t+j*2.13):0),z:j*10.673,y:1.16+.22*Math.sin(.841*t+j),
    r:j?2.066-.096*j:2.326});
  const init=()=>({x:0,y:1.16,z:0,vx:0,vy:0,vz:0,off:0,phaseName:"wait",age:0,until:2.714,
    timing:.427,charge:0,reset:false,turn:0,burst:0,air:0,goal:2.231,centered:0,boost:0,late:0});
  function event(s,i,type){
    if(s.phaseName!=="wait")return;
    if(s.reset){if(type==="up"||type==="cancel")s.reset=false;return;}
    if(type==="cancel")s.charge=0;
    if(type!=="up")return;
    if(!s.done&&!s.warned&&s.charge<.716){
      s.warned=true;
      return tell(s,"충전이 부족해요 · 신호가 올 때까지 꾹 누르세요","switch",1.6);
    }
    s.phaseName="launch";s.age=0;s.vy=3.361+3.011*s.charge;
    s.vz=5.169;s.vx=.04;s.feedback="switch";s.late=-s.until;
  }
  function step(s,i,dt){
    const j=s.done;
    s.age+=dt;s.until-=dt;
    s.burst=clamp(s.burst-dt*1.682);
    if(s.phaseName==="wait"){
      const p=pad(j,s.elapsed);
      s.x=p.x+s.off;s.y=p.y;s.z=p.z;
      s.charge=i.held&&!s.reset?clamp(i.hold*.91):0;
      if(s.until< -1.254)s.until+=5.361-.327*j;
      s.goal=pad(j+1,s.elapsed+2.161).x;
      return;
    }
    const dx=i.held?clamp((i.x-i.startX)*5.973,-1,1):i.ax;
    s.vx=approach(s.vx,dx*4.193+Math.sin(j+1.194*s.elapsed)*.493,5.881);
    s.x+=dt*s.vx;s.z+=s.vz*dt;
    s.turn=approach(s.turn,dx,5.391);
    if(s.phaseName==="launch"){
      s.vy-=8.744*dt;s.y+=dt*s.vy;
      if(s.age>=.558){
        if(s.late>s.timing&&s.late<1.148)return fail(s,"붉은 분출에 휘말렸어요");
        if(s.charge<.716||Math.abs(s.late)>s.timing){
          s.phaseName="fall";s.vz=3.184;
        }else{
          s.phaseName="boost";s.boost++;s.burst=1;
          s.vy=4.981+s.charge*.813;s.air=0;
          tell(s,"분출 포착 · 좌우 조절","hit",.478);
        }
      }
    }else if(s.phaseName==="fall"){
      s.vy-=10.118*dt;s.y+=dt*s.vy;
      if(s.y<-.319)return fail(s,s.charge<.716?"충전이 모자라 틈에 빠졌어요":"분출을 놓쳐 틈에 빠졌어요");
    }else{
      s.air+=dt;
      s.vy-=9.751*dt;s.y+=dt*s.vy;
      const p=pad(j+1,s.elapsed);
      if(s.vy<0&&s.y<=p.y){
        const error=Math.hypot(s.x-p.x,s.z-p.z);
        if(error>p.r-.081){
          if(s.y<-.178)return fail(s,"움직이는 빙판을 벗어났어요");
          return;
        }
        s.done++;
        s.off=clamp(s.x-p.x,-1.201,1.201);s.y=p.y;s.z=p.z;
        s.score+=Math.round(1812-error*471-347*Math.abs(s.late));
        if(error<.842)s.centered++;
        s.phaseName="wait";s.reset=i.held;s.charge=0;s.vx=s.vz=s.vy=s.turn=0;
        s.age=0;s.until=2.651+.323*(j%2);s.timing=.427-.036*s.done;
        tell(s,error<.842?"정중앙 착지":"능선 착지");
        if(s.done===5)win(s);
      }
    }
    s.goal=pad(Math.min(5,j+1),s.elapsed+Math.max(0,1.916-s.age)).x;
  }
  function hud(s){
    const flying=s.phaseName!=="wait",dx=s.goal-s.x;
    const ready=s.charge>=.716&&Math.abs(s.until)<=s.timing;
    const cue=flying?Math.abs(dx)<.742?"빙판 위 · 방향 유지":dx>0?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기":
      s.reset?"손 떼기 · 다음 도약 준비":s.until< -s.timing?"고온 분출 · 기다리기":ready?"지금 도약 · 놓기":s.charge<.716?"꾹 눌러 충전":"누른 채 분출 대기";
    return {cue,hot:ready||flying,label:"얼음 능선",count:s.done+" / 5",metric:flying?"좌우 착지 조절":"충전 "+Math.round(s.charge*100)+"%",
      gauge:flying?[clamp(.5-dx/12),.402,.598]:[clamp(.755-.276*s.until),.755-.276*s.timing,.755+.276*s.timing],
      reading:flying?"오차 "+Math.abs(dx).toFixed(1)+" m":"분출 "+Math.max(0,s.until).toFixed(1)+"초"};
  }
  function build(k){
    const {T,v,main,point,group,mesh,mat,cylinder,ring,range,instances}=k;
    const {ice,snow}=iceShelf(k,67,16.591,{h:.361,width:12.694});
    const stone=icePans(k,ice,snow);
    const walker=spaceSuit(k,0xff7123);
    const snowfield=mat(0x182248,.429,.22,{map:ice.map,bumpMap:snow.bumpMap,bumpScale:.064});
    snowfield.map.repeat.set(2.62,4.716);
    const trench=mesh(main,snowfield,new T.PlaneGeometry(100,122),0,-2.711,-41);
    trench.rotation.x=-Math.PI/2;trench.castShadow=false;
    const spikes=[],veins=[];
    for(let j=0;j<286;j++){
      const x=range(6.412,18.211)*(j%2?1:-1),z=range(-11,72),h=range(.447,3.217);
      const a=range(-.43,.439);
      spikes.push([x,-1.726,z,h*.64,h,h*.721,0x7695cc,j,a]);
      veins.push([x-.042,-1.669,z,h*.144,h*1.173,h*.109,0x84d6ff,j,a]);
    }
    instances(new T.OctahedronGeometry(1),mat(0xb2eaff,.17,.341,{map:ice.map,bumpMap:snow.bumpMap,bumpScale:.053}),spikes,true);
    instances(new T.OctahedronGeometry(1),mat(0x2f85b7,.122,.254,{emissive:0x4188bc,emissiveIntensity:.286}),veins);
    const blue=new T.MeshBasicMaterial({color:0x38edff});
    const gold=new T.MeshBasicMaterial({color:0xffb427});
    const pads=route.map((x,j)=>{
      const r=pad(j,0).r;
      const body=stone(x,0,j*10.673,r,r,5.68);
      ring(body,blue,0,-.17,0,r,.043);
      const aim=ring(body,gold,0,.073,0,r-.072,.062);
      const pin=group(body);
      for(const side of [-1,1]){
        cylinder(pin,k.m.iron,(r-.356)*side,.546,-.641,.039,1.272);
        cylinder(pin,blue,(r-.356)*side,1.211,-.641,.081,.437);
      }
      return {body,aim,pin};
    });
    const left=new T.Color(0x29caff),right=new T.Color(0xff3414);
    const cols=Array.from({length:5},(_,j)=>{
      const jet=group();
      const haze=new T.MeshBasicMaterial({transparent:true,opacity:.571,blending:T.AdditiveBlending,depthWrite:false});
      haze.onBeforeCompile=s=>{
        s.vertexShader="varying vec2 sprayUV;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nsprayUV=uv;");
        s.fragmentShader="varying vec2 sprayUV;\n"+s.fragmentShader.replace("#include <color_fragment>",
          "#include <color_fragment>\ndiffuseColor.a*=(1.-smoothstep(.28,1.,sprayUV.y))*(.76+.26*cos(194.78*sprayUV.x));");
      };
      cylinder(jet,haze,0,.475,0,1.242,1.321,.215);
      cylinder(jet,haze,0,.517,0,.634,1.061,.102);
      const p=new T.BufferAttribute(new Float32Array(372*3),3);
      const g=new T.BufferGeometry();g.setAttribute("position",p);
      const sparks=new T.Points(g,new T.PointsMaterial({size:.178,opacity:.897,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
      sparks.material.onBeforeCompile=s=>{
        s.fragmentShader=s.fragmentShader.replace("#include <color_fragment>",
          "#include <color_fragment>\ndiffuseColor.a*=1.-smoothstep(.062,.5,length(gl_PointCoord-.5));");
      };
      sparks.frustumCulled=false;
      jet.add(sparks);
      const bits=Array.from({length:p.count},()=>[range(0,1),range(0,6.287),range(.263,1.346),range(.621,1.328)]);
      return {jet,sparks,p,bits,haze};
    });
    const light=new T.PointLight(0x22cafa,3.362,8.176);main.add(light);
    const shade=k.contact(main,0,0,0,1.517,.913,.856);
    k.rim.color.set(0x35c2ff);k.rim.intensity=1.678;
    k.skyLight.color.set(0x9acaff);k.skyLight.groundColor.set(0x594797);
    return (s,t)=>{
      const menu=s.mode==="menu",n=Math.min(4,s.done),a=s.phaseName==="wait";
      const x=s.x,z=s.z,y=s.y;
      const travel=a?0:1;
      const u=s.charge*(a?1:0);
      walker.root.rotation.set(0,menu?.287:Math.PI-.317*s.turn,-.256*s.turn,"YXZ");
      walker.root.scale.setScalar(menu?.779:.613);walker.pose(t,.267*u+travel*.269,.773*travel);
      const sole=a?walker.stance(u):1.624;
      walker.root.position.copy(point(x,y+walker.root.scale.y*sole,z));
      const next=pad(n+1,s.elapsed);
      pads.forEach(({body,aim,pin},j)=>{
        const b=pad(j,s.elapsed);body.position.copy(point(b.x,b.y,b.z));
        aim.visible=pin.visible=!menu&&j===n+1;
        aim.material=Math.abs(s.goal-s.x)<1?blue:gold;
        aim.scale.setScalar(1+.047*Math.sin(4.219*t));
      });
      shade.visible=a;shade.position.copy(point(x,y+.028,z));
      cols.forEach(({jet,sparks,p,bits,haze},j)=>{
        jet.visible=j>=n&&j<=n+2;
        if(!jet.visible)return;
        const here=pad(j,s.elapsed);
        const active=j===n;
        const age=menu?.55:active?-s.until:(t+j*.55)%4.272-2.536;
        const hot=age>.961;
        const strength=clamp((age+.408)*1.638)*clamp((1.662-age)*1.827);
        const height=1.623+strength*(5.762+(hot?1.723:0))+.361*Math.sin(5.4*t+j);
        jet.position.copy(point(here.x,-2.694,here.z+3.227));
        jet.scale.set(1,height,1);
        haze.color.copy(hot?right:left);
        sparks.material.color.copy(haze.color);
        for(let l=0;l<bits.length;l++){
          const [offset,theta,r,w]=bits[l];
          const u=((t*w+offset)%1);
          const dist=(.141+u*u)*r;
          p.setXYZ(l,Math.cos(theta)*dist,u*(1.721-u*.621),Math.sin(theta)*dist);
        }
        p.needsUpdate=true;
        if(active){
          light.position.copy(jet.position);light.position.y+=height*.711;
          light.color.copy(haze.color);light.intensity=2+strength*3.711;
        }
      });
      if(menu){
        const r=Math.max(6.319,3.743/k.camera.aspect);
        k.look(point(-.622*r,3.593,-r*.771),point(0,2.636,.122),0,45);
      }else{
        const r=Math.max(6.168,3.766/k.camera.aspect);
        k.look(point(x*.644-s.turn*.328,3.924+.594*y,z-r),point(x*.716+.134*next.x,1.193+y*.58,z+4.157),s.turn*-.061,55);
        k.guide(point(next.x,next.y+1.226,next.z),walker.root.position);
      }
      k.burst(s,walker.root.position,.837);
    };
  }
  function flat(c,s){
    for(let j=s.done;j<=Math.min(5,s.done+1);j++){
      const p=pad(j,s.elapsed);c.fillStyle="#82eaff";
      c.fillRect(p.x-p.r,4-(p.z-s.z)*.661,p.r*2,.761);
    }
    c.fillStyle="#efa544";c.fillRect(s.x-.316,3.442-.46*s.y,.632,.946);
  }
  return {init,step,event,hud,pad,build,flat,limit:48,night:true,mist:[0x151b39,16,62],shadows:17,horizon:.648,
    summary:s=>"분출 도약 "+s.boost+"회 · 중앙 착지 "+s.centered+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
