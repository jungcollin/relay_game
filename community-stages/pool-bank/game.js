"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const R=.071, pocket=.164;
  const pockets=[[-1,-2],[1,-2],[-1,0],[1,0],[-1,2],[1,2]];
  const racks=[
    {cue:[-.425,1.13],ball:[.35,-.571],hole:1,offset:-.051},
    {cue:[.395,1.524],ball:[-.057,.534],hole:2,offset:.041,block:[-.516,1.261]},
    {cue:[-.687,1.368],ball:[-.1,.637],hole:0,offset:-.068,bank:true,block:[-.429,-.583]},
    {cue:[-.273,1.585],ball:[.071,-.728],hole:0,offset:.063,kick:true,block:[-.063,.266]},
    {cue:[.892,1.451],ball:[.19,.739],hole:1,offset:.046,bank:true,block:[.482,-.611]}
  ];
  const rack=s=>racks[Math.min(s.done,4)];
  const spawn=([x,z])=>({x,z,vx:0,vz:0,roll:0,pitch:0,sink:0,banks:0});
  const speed=b=>Math.hypot(b.vx,b.vz);
  function next(s){
    const {cue,ball,hole,offset,block,bank,kick}=rack(s);
    const gx=bank?-3*pockets[hole][0]:pockets[hole][0];
    const a=Math.atan2(gx-ball[0],ball[1]-pockets[hole][1]);
    const x=ball[0]-2*R*Math.sin(a),z=ball[1]+2*R*Math.cos(a);
    const center=Math.atan2((kick?2-x:x)-cue[0],cue[1]-z)+offset;
    const balls=[spawn(cue),spawn(ball)];
    if(block)balls.push(spawn(block));
    return {phaseName:"aim",center,angle:center,power:.487,balls,hit:false,kicked:false,wait:0,rack:s.done};
  }
  const init=()=>({...next({done:0}),banks:0});
  function strike(s){
    const b=s.balls[0],v=.962+2.972*s.power;
    b.vx=Math.sin(s.angle)*v;
    b.vz=-Math.cos(s.angle)*v;
  }
  function event(s,i,type){
    if(s.phaseName!=="aim")return;
    if(type==="move"&&!i.key){
      s.angle=s.center+clamp(i.x-i.startX,-.414,.414)*.295;
      s.power=clamp((i.y-i.startY)*3.72);
    }
    if(type==="up"&&(i.drag||i.key)&&s.power>.056){
      s.phaseName="stroke";s.wait=.161;s.feedback="slide";
    }
  }
  function run(s,dt){
    const bs=s.balls;
    for(const b of bs){
      if(b.sink){b.sink=Math.min(1,b.sink+dt*3.431);continue;}
      const v=speed(b);
      if(v<.003)continue;
      b.x+=b.vx*dt;b.z+=b.vz*dt;
      b.roll-=b.vx*dt/R;b.pitch+=b.vz*dt/R;
      const p=pockets.findIndex(([x,z])=>(x-b.x)**2+(z-b.z)**2<pocket*pocket);
      if(p>=0){
        b.hole=p;b.sink=.001;b.vx=b.vz=0;s.feedback="ok";continue;
      }
      if(Math.abs(b.x)>1||Math.abs(b.z)>2){
        if(Math.abs(b.x)>1){b.x=1.861*Math.sign(b.x)-.861*b.x;b.vx*=-.861;}
        if(Math.abs(b.z)>2){b.z=3.722*Math.sign(b.z)-.861*b.z;b.vz*=-.861;}
        b.banks++;s.feedback="switch";
      }
      const f=clamp(1-dt*.851/v);
      b.vx*=f;b.vz*=f;
    }
    for(let j=0;j<bs.length;j++)for(let h=j+1;h<bs.length;h++){
      const b=bs[j],c=bs[h];
      if(b.sink||c.sink)continue;
      const dx=c.x-b.x,dz=c.z-b.z,d=Math.hypot(dx,dz);
      if(d>=R*2||!d)continue;
      // Rewind to contact so a stronger shot preserves the same cut angle.
      const ux=b.vx-c.vx,uz=b.vz-c.vz,v2=ux*ux+uz*uz;
      const dot=dx*ux+dz*uz;
      if(dot<=0)continue;
      const back=(Math.sqrt(dot*dot+v2*(4*R*R-d*d))-dot)/v2;
      const x=(dx+ux*back)/(2*R),z=(dz+uz*back)/(2*R),u=.979*(ux*x+uz*z);
      b.x-=x*u*back;b.z-=z*u*back;c.x+=x*u*back;c.z+=z*u*back;
      b.vx-=u*x;b.vz-=u*z;c.vx+=u*x;c.vz+=u*z;
      if(j===0&&h===1&&!s.hit){s.hit=true;s.kicked=b.banks>0;}
      s.feedback="hit";
    }
    return bs.some(b=>speed(b)>.003||b.sink&&b.sink<1);
  }
  function foul(s){
    const [cue,target,black]=s.balls,r=rack(s);
    if(cue.sink||black?.sink)return "파울";
    if(!target.sink)return "놓침";
    if(r.bank&&!target.banks)return "번호 공 쿠션 누락";
    if(r.kick&&!s.kicked)return "흰 공 쿠션 누락";
    return "";
  }
  function preview(s){
    const f={...s,balls:s.balls.map(b=>({...b}))};
    const lines=[[],[]],last=[{},{}];
    strike(f);
    for(let n=0;n<1190;n++){
      if(!run(f,1/240))break;
      for(const [h,b] of f.balls.entries()){
        if(h>1||b.sink||h===0&&f.hit||h===1&&!f.hit)continue;
        if(!lines[h].length||Math.hypot(b.x-last[h].x,b.z-last[h].z)>.071){
          lines[h].push([b.x,b.z]);last[h]={x:b.x,z:b.z};
        }
      }
    }
    return {lines,ok:!foul(f),hit:f.hit};
  }
  function step(s,i,dt){
    if(s.phaseName==="aim"){
      s.angle=clamp(s.angle+i.ax*.051*dt,s.center-.123,s.center+.123);
      s.power=clamp(s.power-i.ay*.444*dt);
    }else if(s.phaseName==="stroke"){
      if((s.wait-=dt)<=0){s.phaseName="roll";strike(s);s.feedback="hit";}
    }else if(s.phaseName==="roll"){
      run(s,dt/2);
      if(run(s,dt/2))return;
      const reason=foul(s);
      s.phaseName="rest";s.wait=1.285;
      if(reason){
        s.miss++;tell(s,reason+"  "+s.miss+" / 7","miss",1.175);
        if(s.miss===7)fail(s,"일곱 번의 실수");
      }else{
        s.banks+=s.balls[0].banks+s.balls[1].banks;
        s.done++;s.score+=Math.round(1363+384*s.done-79*s.power);
        tell(s,"포켓  "+s.done+" / 5","ok",1.087);
      }
    }else if((s.wait-=dt)<=0){
      if(s.done===5)win(s);else Object.assign(s,next(s));
    }
  }
  function hud(s){
    const r=rack(s);
    const base={label:"포켓",count:s.done+" / 5"};
    if(s.phaseName!=="aim")return base;
    return {...base,cue:r.bank?"번호 공을 벽에 한 번 튕기세요":r.kick?"흰 공을 먼저 벽에 맞히세요":s.done?"검은 공을 피해 비껴 치세요":"아래로 당겨 좌우로 조준",
      gauge:[s.power],reading:"세기 "+Math.round(s.power*100)+"%",metric:"실수 "+s.miss+" / 7"};
  }
  function build(k){
    const {T,m,v,mat,box,mesh,oval,cylinder,ring,color,group}=k;
    const felt=mat(0x086859,.01,.89,{bumpMap:m.leather.bumpMap,bumpScale:.00625});
    felt.bumpMap.repeat.set(3,6);
    const side=mat(0x035043,.028,.64);
    const table=group();
    const ebony=mat(0x201419,.158,.306),wood=mat(0x742d17,.207,.164,{bumpMap:m.wood.bumpMap,bumpScale:.009});
    const dark=new T.MeshBasicMaterial({color:0x010005});
    const gold=k.metal(0xebb45b,.236);
    const ivory=mat(0xfff5d2,.048,.27);
    box(table,ebony,0,-.237,0,2.624,.423,4.627,.131);
    box(table,gold,0,-.157,0,2.641,.023,4.627,.009);
    box(table,felt,0,-.071,0,2.243,.142,4.243,.062);
    for(const d of [-1,1]){
      const end=group(table,0,0,2.216*d);
      box(end,wood,0,.024,0,2.112,.194,.208,.052);
      box(end,gold,0,.122,d*.036,1.963,.004,.008);
      box(end,side,0,.045,-.099*d,1.749,.101,.094,.03);
      for(let j=-1;j<=1;j++)box(end,ivory,j*.495,.124,0,.042,.004,.042).rotation.y=Math.PI/4;
      for(const a of [-1,1]){
        const rail=group(table,1.216*d,0,a);
        box(rail,wood,0,.024,0,.208,.194,1.919,.044);
        box(rail,gold,d*.036,.122,0,.008,.004,1.926);
        box(rail,side,-d*.099,.045,0,.094,.101,1.667,.029);
        for(let j=-1;j<=1;j++)box(rail,ivory,0,.124,j*.495,.042,.004,.042).rotation.y=Math.PI/4;
        cylinder(table,m.walnut,d*.932,-.868,a*1.939,.115,1.164,.161);
        ring(table,gold,d*.932,-.553,a*1.939,.129,.014);
      }
    }
    for(const [x,z] of pockets){
      const end=group(table,x*1.054,0,z*1.027);
      cylinder(end,m.coal,0,.023,0,.193,.054);
      ring(end,gold,0,.036,0,.184,.013);
      cylinder(end,dark,0,.053,0,pocket,.006);
      ring(end,ebony,0,.054,0,.165,.009);
    }
    const chalk=group(table,-1.185,.164,.293);chalk.rotation.y=.482;
    box(chalk,m.ruby,0,0,0,.08,.084,.08,.008);
    box(chalk,mat(0x2d84ab),0,.031,0,.076,.027,.079,.003);
    const cue=group(),shaft=group(cue);
    shaft.rotation.x=-.096;
    for(const [a,b,ma,r1,r2] of [[0,.024,felt,.011,.011],[.024,.07,ivory,.011,.012],
      [.07,1.014,k.timber(0xffd097),.012,.024],[1.014,1.176,ebony,.024,.025],
      [1.176,1.188,gold,.025,.025],[1.188,2.361,wood,.025,.03]]){
      cylinder(shaft,ma,0,0,(a+b)*.5,r2,b-a,r1,18).rotation.x=Math.PI/2;
    }
    function numbered(hue,number){
      const c=document.createElement("canvas");c.width=512;c.height=256;
      const g=c.getContext("2d");
      g.fillStyle=hue;g.fillRect(0,0,512,256);
      g.textAlign="center";g.textBaseline="middle";g.font="900 59px Arial";
      for(const x of [128,384]){
        g.fillStyle="#fffdea";g.beginPath();g.arc(x,128,45,0,7);g.fill();
        g.fillStyle="#090616";g.fillText(number,x,132);
      }
      const map=new T.CanvasTexture(c);map.encoding=T.sRGBEncoding;
      return mat(0xffffff,.044,.135,{map});
    }
    const paint=["#ffbd02","#096ce1","#e3230c","#903eec","#ec4200"].map((c,n)=>numbered(c,n+1));
    const actors=[mat(0xfff8e6,.051,.112),paint[0],numbered("#181320",8)].map(ma=>{
      const node=group();
      const shadow=k.contact(node,0,.002,0,.294,.294,.89);
      const globe=oval(node,ma,0,R,0,R);
      return {node,globe,shadow};
    });
    const guide=group();
    const white=new T.MeshBasicMaterial({color:0xffffe5});
    const trace=new T.MeshBasicMaterial({color:0xf28e22});
    const plots=[white,trace].map(ma=>{
      const inst=new T.InstancedMesh(new T.SphereGeometry(.0139,7,6),ma,113);
      guide.add(inst);inst.frustumCulled=false;return inst;
    });
    const contact=ring(guide,trace,0,.02,0,.077,.008);
    const light=new T.PointLight(0xfff6e3,1.34,4.25,1.44);light.position.set(.112,2.034,-.2);
    k.main.add(light);
    k.sun.intensity=.92;k.skyLight.intensity=.496;k.rim.intensity=.471;
    let last;
    return(s,time)=>{
      const menu=s.mode==="menu",aim=s.phaseName==="aim";
      const rackId=menu?2:s.rack;
      const frame=menu?[spawn([-.149,.174]),spawn([.004,-.051]),spawn([.149,-.104])]:s.balls;
      actors[1].globe.material=paint[rackId];
      actors.forEach(({node,globe},n)=>{
        const b=frame[n];node.visible=!!b&&b.sink<.932;
        if(!node.visible)return;
        node.position.set(b.x,0,b.z);
        globe.rotation.set(-1.184+b.pitch,menu?-.349:.037,b.roll);
        if(b.sink){
          const [x,z]=pockets[b.hole];
          node.position.lerp(v(x*1.054,-.274,z*1.027),b.sink);
        }
      });
      guide.visible=!menu&&aim;
      if(guide.visible&&(!last||last[0]!==s.angle||last[1]!==s.power||last[2]!==s.rack)){
        last=[s.angle,s.power,s.rack];
        const {lines,ok,hit}=preview(s);
        trace.color.copy(color(ok?0x6affb7:0xffbb39));
        const matrix=new T.Matrix4();
        plots.forEach((p,n)=>{
          p.count=Math.min(113,lines[n].length);
          for(let h=0;h<p.count;h++){
            const [x,z]=lines[n][h];
            p.setMatrixAt(h,matrix.makeTranslation(x,.033,z));
          }
          p.instanceMatrix.needsUpdate=true;
        });
        contact.visible=hit;
        if(hit){
          const [x,z]=lines[0].at(-1);
          contact.position.set(x,.022,z);
          contact.scale.setScalar(ok?1.259:1);
        }
      }
      cue.visible=menu||aim||s.phaseName==="stroke";
      cue.rotation.y=menu?-.588:-s.angle;
      const pull=menu?.049:(aim?1:clamp(s.wait/.161))*(.051+.324*s.power);
      cue.position.copy(actors[0].node.position);
      cue.position.y=R;cue.translateZ(R+pull);
      if(menu){
        const f=Math.max(1,1.042/k.camera.aspect),t=k.reduced?0:time;
        k.look(v(.213+.071*Math.sin(t*.328),.318*f,.687*f),v(-.004,.077,.025),0,39);
      }else{
        const a=k.camera.aspect;
        if(a<1.218)k.look(v(0,Math.max(5.565,2.709/a),1.065),v(0,0,.135),0,55);
        else k.look(v(4.415,Math.max(3.214,6.641/a),1.283),v(0,0,.071),0,39);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#62351e";c.fillRect(-3.293,-5.888,6.586,11.776);
    c.scale(2.53,2.53);c.fillStyle="#166557";c.fillRect(-1.1,-2.1,2.2,4.2);
    function disk(x,z,r,col){c.beginPath();c.arc(x,z,r,0,7);c.fillStyle=col;c.fill();}
    for(const [x,z] of pockets)disk(x,z,.164,"#050412");
    if(s.phaseName==="aim"){
      const p=preview(s);
      p.lines.forEach((line,n)=>line.forEach(([x,z])=>disk(x,z,.018,n?p.ok?"#69ff99":"#ffbd26":"#fff")));
    }
    s.balls.forEach((b,n)=>{if(!b.sink)disk(b.x,b.z,R,["#fff","#ffc316","#121210"][n]);});
  }
  return {init,event,step,hud,build,flat,preview,next,rack,limit:94,shadows:3,
    summary:s=>"쿠션 "+s.banks+"번 · "+(5+s.miss)+"번 만에 성공"};
})();
if(typeof module!=="undefined")module.exports=game;
