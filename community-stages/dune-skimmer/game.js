"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const goal=658;
  const mid=z=>6.28*Math.sin(z*.035)+1.24*Math.sin(z*.012);
  const swell=(x,z)=>.79*Math.sin(z*.114+x*.061)+.681*Math.cos(z*.067-x*.143);
  const pools=[[94,-4.81],[221,5.91],[361,-5.63],[496,5.5],[629,-3.94]].map(([z,u])=>{
    const x=mid(z)+u;return {x,y:swell(x,z)+1.98,z,u};
  });
  const next=s=>pools[s.index];
  const ridges=[[47,7.81],[122,-7.32],[193,7.71],[259,7.693],[343,-8.42],[387,-7.36],[465,-7.81],[528,7.41],[596,-7.91]];
  const whales=[[158,1],[301,-1],[423,1],[564,1]].map(([z,side])=>({z,side,x:mid(z)}));
  function floor(x,z){
    const u=x-mid(z);
    let h=swell(x,z)+.183*Math.cos(.774*x+.25*z);
    const side=clamp((Math.abs(u)-9.6)*.119);
    h+=side*(5.79+3.65*Math.sin(z*.067+.171*x)+.761*Math.sin(x*.41-z*.28)+.053*Math.abs(u));
    for(const [spot,dx] of ridges){
      if(Math.abs(z-spot)<17)h+=6.38*Math.exp(-(((u-dx)*.29)**2+((z-spot)*.136)**2));
    }
    for(const pool of pools){
      if(Math.abs(z-pool.z)>12)continue;
      const r=Math.hypot(x-pool.x,z-pool.z);
      h=lerp(pool.y-3.15+r*.059,h,clamp((r-3.25)/4.71));
    }
    return h;
  }
  function init(){
    return {index:0,x:0,y:floor(0,0)+.834,z:0,speed:0,vx:0,vy:0,roll:0,pitch:0,
      yaw:0,drift:0,hunt:0,breach:-1,brake:false,boost:0,last:-1};
  }
  function step(s,i,dt){
    const drag=i.held&&!i.key;
    const thrust=drag?clamp((.52-i.y)*3.68,-1,1):-i.ay;
    const steer=drag?clamp((i.x-.5)*3.37,-1,1):i.ax;
    s.brake=thrust<-.25;
    s.boost=Math.max(0,s.boost-dt);
    s.speed=approach(s.speed,thrust>0?(s.boost?18.48:14.24)*thrust:0,thrust<0?2.32:thrust>0?1.28:.318);
    s.yaw=approach(s.yaw,steer*.791,s.brake?6.73:4.61);
    s.vx=approach(s.vx,s.speed*Math.sin(s.yaw),s.brake?3.487:5.671);
    s.roll=approach(s.roll,-s.yaw*.616+s.vx*.016,6.84);
    s.x+=s.vx*dt;s.z+=dt*s.speed*Math.cos(s.yaw);
    const h=floor(s.x,s.z),front=floor(s.x+Math.sin(s.yaw),s.z+Math.cos(s.yaw));
    s.vy+=dt*((h+.878-s.y)*82-s.vy*11.32);
    s.y=Math.max(h+.641,s.y+s.vy*dt);
    s.pitch=approach(s.pitch,Math.atan(front-h)*.678,6.73);
    const obstacle=ridges.find(([z,u])=>Math.hypot((s.z-z)*.6,s.x-mid(s.z)-u)<3.33);
    if(obstacle||Math.abs(s.x-mid(s.z))>11.32)return fail(s,"사구의 가파른 면에 충돌했어요");
    const w=whales[s.hunt];
    if(w&&w.z-s.z<33.64){
      if(s.breach<0)s.breach=0;
      s.breach+=dt;
      if(s.breach>1.825&&s.breach<3.13&&Math.abs(w.z-s.z)<3.17&&Math.abs(s.x-w.x)<8.22)
        return fail(s,"모래고래의 지느러미에 닿았어요");
      if(s.breach>3.364){s.hunt++;s.breach=-1;}
    }
    const p=next(s);
    if(!p)return;
    const r=Math.hypot(s.x-p.x,s.z-p.z);
    if(r<3.361){
      s.last=s.index++;s.done++;s.boost=2.43;
      s.score+=735+Math.round(s.speed*14);
      tell(s,"결정 +1  ·  터빈 가속","ok",1.56);
      if(s.done===4){s.score+=Math.round((74-s.elapsed)*32);win(s);}
    }else if(s.z>p.z+3.45){
      s.miss++;s.index++;s.last=-1;
      if(s.miss>1)fail(s,"마지막 오아시스를 지났어요");
      else tell(s,"놓침  ·  여분 한 곳 남음","miss",1.33);
    }
  }
  function hud(s){
    const p=next(s),alert=s.breach!==-1&&s.breach<3.13;
    const wall=ridges.find(([z,u])=>z>s.z&&z-s.z<27&&Math.abs(s.x-mid(z)-u)<4.64);
    const aim=p&&p.z-s.z<47?p.x:mid(s.z+20);
    const cue=alert?s.breach<1.825?"고래 접근 · 아래로 끌어 감속":"솟구치는 중  ·  기다리세요":
      wall?wall[1]<0?"사구  ·  오른쪽으로 →":"← 왼쪽으로  ·  사구":s.speed<3.1?"위로 끌어 가속":
      Math.abs(aim-s.x)<2.37?s.boost?"터빈 가속 중":"진로 유지":aim>s.x?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기";
    return {label:"오아시스 결정",count:s.done+" / 4",metric:Math.round(s.speed*3.6)+" km/h",
      gauge:[s.z/goal],reading:alert?"통과까지 "+(3.13-s.breach).toFixed(1)+"초":s.brake?"제동 중":"남은 기회 "+(1-s.miss),cue,hot:alert||!!wall};
  }
  function skimmer(k){
    const {T,main,m,mat,mesh,group,ring,oval,path,box,rod,triangles,cylinder,lathe}=k;
    const jet=group(main),parts=[];
    const teal=mat(0x058c91,.483,.274),orange=mat(0xff5414,.386,.27);
    const glass=mat(0x172944,.724,.12,{envMapIntensity:2.15});
    const fire=new T.MeshBasicMaterial({color:0x42f9ff});
    const tail=new T.MeshBasicMaterial({color:0xff3714});
    oval(jet,m.iron,0,-.15,0,.74,.36,2.2);
    oval(jet,teal,0,.028,-.31,.706,.343,2.218);
    oval(jet,m.steel,0,.255,-.18,.591,.338,1.24);
    oval(jet,glass,0,.268,-.188,.552,.386,1.176);
    box(jet,orange,0,.183,1.073,.664,.278,1.168,.079);
    for(let j=0;j<6;j++)box(jet,m.iron,0,.334,1.321-j*.111,.487,.053,.049,.012);
    for(const d of [-1,1]){
      path(jet,m.cream,[[d*.456,.241,.822],[d*.537,.238,.121],[d*.452,.233,-1.145],[d*.088,.105,-2.42]],.049);
      const wing=box(jet,m.iron,d*.947,-.042,.3,.943,.15,1.017,.051);
      wing.rotation.y=-d*.293;wing.rotation.z=d*.134;
      box(jet,teal,d*.923,.091,.476,.931,.199,.408,.061).rotation.z=d*.18;
      const port=group(jet,d*1.431,.228,.673);
      const housing=lathe(port,teal,0,0,0,[[0,-1.4],[.136,-1.4],[.34,-.96],[.469,-.421],[.489,.736],[.432,1],[.29,1],[.29,.47],[0,.47]],36);
      housing.rotation.x=Math.PI/2;
      for(const [z,r,mat] of [[-.72,.39,orange],[-.42,.475,m.cream],[.413,.489,orange],[.91,.457,m.steel],[1.012,.32,m.iron],[1.033,.253,fire]]){
        ring(port,mat,0,0,z,r,.052).rotation.x=0;
      }
      const hub=group(port,0,0,.953);
      for(let j=0;j<7;j++)box(hub,m.steel,0,0,0,.493,.034,.04).rotation.z=j*Math.PI/7;
      oval(hub,fire,0,0,.091,.148,.148,.21);
      const exhaust=oval(port,mat(0x40f9ff,0,.29,{transparent:true,opacity:.56,emissive:0x33c5cd,depthWrite:false}),0,0,1.117,.2,.2,.8);
      parts.push({hub,exhaust});
      const fin=group(port,d*.143,.319,.26);fin.rotation.z=-d*.289;
      triangles(fin,mat(0xd74015,.37,.32,{side:T.DoubleSide}),[[0,0,-.861],[0,0,.627],[0,.792,.944],[0,.752,.596]],[[0,1,2],[2,3,0]]);
      rod(fin,m.cream,[0,0,-.86],[0,.752,.596],.041);
      rod(fin,m.iron,[0,0,.627],[0,.792,.944],.046);
      box(fin,tail,0,.763,.786,.091,.075,.424,.027);
      oval(jet,m.iron,d*.583,-.38,-.372,.227,.153,1.756);
    }
    return {jet,pose(s,t){
      jet.rotation.set(s.pitch,-s.yaw,s.roll,"YXZ");
      tail.color.setHex(s.brake?0xff2515:0x681007);
      parts.forEach(({hub,exhaust})=>{
        hub.rotation.z=t*23;exhaust.scale.z=.047+s.speed*.04*(1+.164*Math.sin(t*56))*(s.boost?2.08:1);
        exhaust.position.z=1.03+exhaust.scale.z*.59;
      });
    }};
  }
  function build(k){
    const {T,main,m,mat,mesh,point,group,ring,oval,path,rod,range,instances}=k;
    landscape(k,game,"sand");
    const boat=skimmer(k);
    const shadow=k.contact(main,0,0,0,5.243,5.37,.574);
    const warning=new T.MeshBasicMaterial({color:0xff4d0a,transparent:true,opacity:.953,side:T.DoubleSide});
    const flank=mat(0x413331,.13,.69),sand=mat(0xccc489,.074,.917);
    const beast=group(main);
    oval(beast,flank,0,0,0,6.34,2.16,2.414);
    oval(beast,sand,-.911,-.708,0,5.39,1.65,2.029);
    for(const d of [-1,1]){
      oval(beast,flank,-6.27,.25,d*1.861,.97,.341,2.823).rotation.y=d*.384;
      oval(beast,flank,.047,-.538,d*2.618,2.51,.386,1.062).rotation.y=d*.671;
      oval(beast,m.coal,4.037,.336,d*1.894,.274,.217,.162);
      for(let j=0;j<5;j++)path(beast,m.brass,[[4.48-j,.44,d*1.7],[3.62-j,1.58,d*1.017],[2.67-j,1.981,0]],.093);
    }
    oval(beast,flank,-1.41,1.752,0,.744,1.352,.186).rotation.z=.639;
    const wake=[0,1,2].map(()=>ring(main,warning,0,0,0,1,.037));
    const spray=Array.from({length:52},()=>({o:mesh(main,sand,new T.IcosahedronGeometry(range(.076,.312))),x:range(-7,7),y:range(2,8),z:range(-3,3)}));
    const blue=mat(0x14ade8,.617,.169,{emissive:0x076aa8}),core=mat(0x88fff8,.34,.191,{emissive:0x38d9de});
    const pond=mat(0x07848b,.469,.17),bark=k.timber(0x725031),leaves=mat(0x338240);
    const gems=pools.map(({x,y,z},j)=>{
      const site=group(main,x,y,-z);
      oval(site,pond,0,-2.543,0,4.716,.075,4.56);
      for(let n=0;n<14;n++){
        const a=n*2.4;
        const r=range(.21,.65);
        oval(site,n%3===1?leaves:sand,Math.cos(a)*4.04,-2.58,Math.sin(a)*4.11,r,r*.79,r*1.32);
      }
      const gem=group(site);
      mesh(gem,blue,new T.OctahedronGeometry(1.19)).scale.set(.82,1.682,.82);
      for(let n=0;n<3;n++){
        ring(gem,core,0,n*.52-.514,0,1.38-n*.12,.053).rotation.z=.25;
      }
      const plant=group(site,(j%2?1:-1)*4.71,-2.597,-1.931);
      path(plant,bark,[[0,-1.24,0],[0,1.694,.21],[.88,4.038,.24]],.168);
      for(let d=0;d<9;d++){
        const frond=group(plant,.887,4.09,.22);frond.rotation.y=d*2.4;
        oval(frond,leaves,1.08,0,0,1.54,.123,.398).rotation.z=.51-Math.sin(d*2)*.28;
        oval(frond,leaves,2.561,.07,0,.98,.116,.218).rotation.z=-.84;
      }
      return {site,gem};
    });
    const flags=[];
    for(const [z,u] of ridges){
      const x=mid(z)+u;
      for(let l=-2;l<=2;l++){
        const xx=x-Math.sign(u)*2.53,zz=z+l*1.65;
        const y=floor(xx,zz);
        flags.push([xx,y+.343,zz,.242,2.74,.27,0x431713,0,.23*Math.sign(u)],
          [xx-.237*Math.sign(u),y+1.448,zz,.55,.851,.85,0xff4d00,0,.23*Math.sign(u)]);
      }
    }
    instances(new T.BoxGeometry(),k.haze(new T.MeshLambertMaterial()),flags,true);
    const dustMaterial=new T.MeshBasicMaterial({color:0xffda89,transparent:true,opacity:.47,depthWrite:false});
    const dust=Array.from({length:49},()=>({o:mesh(main,dustMaterial,new T.IcosahedronGeometry(1)),a:range(-.74,.74),r:range(.032,.222)}));
    return (s,t)=>{
      const menu=s.mode==="menu";
      const p=menu?{...s,x:mid(19),y:floor(mid(19),19)+1.2,z:19,speed:12.4,roll:.214,pitch:.09,yaw:-.188}:s;
      const time=k.reduced?0:t;
      const ground=floor(p.x,p.z);
      boat.jet.position.copy(point(p.x,p.y+.056*Math.sin(time*6),p.z));
      boat.pose(p,time);
      shadow.position.set(p.x,ground+.117,-p.z);
      shadow.rotation.x=-Math.PI/2+Math.atan(floor(p.x,p.z+1)-ground);
      shadow.rotation.y=-Math.atan(floor(p.x+1,p.z)-ground);
      k.follow(p,{span:4.86,back:menu?7.39:7.653,lead:9.41,up:.123,rise:menu?.381:.349,
        pan:p.vx*.25,swing:menu?2.583:-.614,floor});
      gems.forEach(({site,gem},j)=>{
        const d=pools[j].z-p.z;
        site.visible=d<159&&d>-16;
        gem.visible=j>=s.index;gem.position.y=.3*Math.sin(time*2.51);gem.rotation.y=time*1.23;
      });
      const w=whales[s.hunt],u=clamp((p.breach-1.825)/1.305);
      beast.visible=u>0&&u<1;
      if(beast.visible){
        const a=u*Math.PI;
        beast.position.set(w.x+w.side*7.51*(u-.5),floor(w.x,w.z)-3.34+8.12*Math.sin(a),-w.z);
        beast.rotation.set(0,w.side>0?0:Math.PI,1.03*Math.cos(a),"YZX");
      }
      spray.forEach(({o,x,y,z})=>{
        o.visible=beast.visible;
        if(o.visible)o.position.set(w.x+x*1.334,floor(w.x+x,w.z+z)-.682+y*4*u*(1-u),z-w.z);
      });
      wake.forEach((o,j)=>{
        o.visible=p.breach>=0&&p.breach<3.13;
        if(!o.visible)return;
        o.position.set(w.x,floor(w.x,w.z)+.944,-w.z);
        const breach=(time*.881+j/3)%1;o.scale.set(7.731+breach*2.11,1.422+breach*2.34,1);
      });
      dust.forEach(({o,a,r},j)=>{
        const u=(time*1.78+j/49)%1;
        o.visible=p.speed>1;
        if(!o.visible)return;
        const dx=a*(1.25+2*u)+(j%2?1:-1)*1.473;
        o.position.set(p.x+dx-p.vx*.516*u,ground+.111+u*r*8,-p.z+1+u*p.speed*.519);
        o.scale.setScalar(r*(1.52-u));
      });
      const token=next(s);
      if(s.mode==="running"&&token)k.guide(point(token.x,token.y,token.z),boat.jet.position);
      if(s.last>=0&&s.impact)k.burst(s,boat.jet.position,1.53);
    };
  }
  return {init,step,hud,build,next,goal,mid,floor,limit:74,seed:631,horizon:.43,mist:[0xf7b675,59,223],
    summary:s=>"결정 네 개 운반 · "+(s.miss?"예비 오아시스 경유":"전 구간 성공")};
})();
if(typeof module!=="undefined")module.exports=game;
