"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const names=["눈","앙크","스카라베","뱀","태양","자칼"];
  const radii=[1.486,2.597,3.701],arc=Math.PI/3;
  const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const error=(s,n)=>wrap(s.angles[n]+s.goal*arc);
  const aligned=(s,n)=>Math.abs(error(s,n))<.159-.012*s.done;
  function scramble(s){
    s.goal=1+s.done*2;s.hold=0;
    s.angles=radii.map(()=>{
      s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
      const r=s.seed/4294967296;
      return wrap((.616+Math.abs(r-.5)*3.827)*(r<.5?-1:1)-s.goal*arc);
    });
    s.active=2;s.grip=-1;
  }
  function init(seed=Math.floor(Math.random()*4294967296)){
    const s={seed,done:0,overload:0,peak:0,drags:0,angle:0,hold:0,lock:0};
    scramble(s);return s;
  }
  function event(s,i,type){
    if(s.lock)return;
    if(type==="down"&&i.choice>=0){s.active=i.choice;return;}
    if(type==="key"&&i.ay){s.active=(s.active-i.ay+3)%3;return;}
    if(i.key||type==="key")return;
    const [x,y]=i.hit||[(i.x-.5)*9.798,(.5-i.y)*21.204];
    const a=Math.atan2(x,y),r=Math.hypot(x,y);
    if(type==="down"&&r>.819&&r<4.634){
      s.grip=s.active=r<2.042?0:r<3.151?1:2;
      s.angle=a;s.drags++;
    }else if(type==="move"&&s.grip>=0&&r>.192){
      s.angles[s.grip]=wrap(s.angles[s.grip]+wrap(a-s.angle));s.angle=a;
    }else if(type==="up")s.grip=-1;
  }
  function step(s,i,dt){
    if(s.lock){
      s.lock=Math.max(0,s.lock-dt);
      if(!s.lock){
        if(s.done===3){s.score+=Math.round(79*(36-s.elapsed));win(s);}
        else scramble(s);
      }
      return;
    }
    if(!i.held)s.grip=-1;
    if(i.ax)s.angles[s.active]=wrap(s.angles[s.active]+i.ax*dt*1.862);
    let alignedCount=0;
    for(let n=0;n<3;n++){
      const free=n!==s.grip&&!(n===s.active&&i.ax);
      if(free&&Math.abs(error(s,n))<.219-.014*s.done)s.angles[n]=wrap(s.angles[n]-error(s,n));
      if(aligned(s,n))alignedCount++;
    }
    if(alignedCount===3){
      s.hold+=dt;s.overload=clamp(s.overload-dt*.237);
      if(s.hold>=.48){
        s.lock=.721;s.done++;s.score+=Math.round(2863-s.overload*1000);
        tell(s,names[s.goal]+" 봉인","ok",.676);
      }
    }else{
      s.hold=0;
      if(s.elapsed>5.2)s.overload=clamp(s.overload+dt*(.083+.011*s.done)*(1-alignedCount*.321));
      s.peak=Math.max(s.overload,s.peak);
      if(s.overload>=1)fail(s,"석판에 과부하가 걸렸어요");
    }
  }
  function hud(s){
    const count=radii.filter((_,n)=>aligned(s,n)).length;
    return {label:"봉인",count:s.done+" / 3",metric:"과부하 "+Math.round(s.overload*100)+"%",reading:"정렬 "+count+" / 3",
      gauge:[s.overload],hot:s.overload>.713,cue:s.lock?"봉인 완료":s.hold?"그대로 유지":names[s.goal]+" · 고리를 돌려 12시로"};
  }
  function build(k){
    const {main,T,m,group,oval,rod,box,path,metal,mat,mesh,color,v}=k;
    const stone=masonry(k),granite=stone(0x49474b),sandstone=stone(0xe5c182),obsidian=mat(0x0d2125,.276,.37);
    const gold=metal(0xd89c4f,.286),copper=metal(0x894619,.33),aqua=mat(0x12ccb3,.073,.22,{emissive:color(0x2ae6cf)});
    const parchment=mat(0xf8ce79,.133,.38,{emissive:color(0xfc9f30),emissiveIntensity:.282});
    const halo=lanternLight(k);
    function glyph(parent,j,ma){
      const g=group(parent);
      const stroke=(...points)=>path(g,ma,points.map(([x,y])=>[x,y,.062]),.044);
      if(j===0){
        stroke([-.392,0],[0,.218],[.392,0],[0,-.18],[-.392,0]);
        oval(g,ma,0,.018,.06,.109);
        stroke([.141,-.19],[.211,-.34],[.363,-.311]);
      }else if(j===1){
        const top=bezel(k,g,0,.189,.061,.142,.046,ma);top.scale.y=1.304;
        rod(g,ma,[-.32,.014,.06],[.32,.014,.06],.047);
        rod(g,ma,[0,.016,.06],[0,-.394,.06],.053);
      }else if(j===2){
        oval(g,ma,0,.278,.067,.116,.111,.049);
        for(const d of [-1,1]){
          oval(g,ma,d*.091,-.051,.051,.079,.228,.061);
          stroke([d*.111,.084],[d*.256,.167],[d*.291,.339]);
          stroke([d*.116,-.098],[d*.28,-.171],[d*.323,-.324]);
        }
      }else if(j===3){
        stroke([-.261,-.351],[.224,-.269],[.206,-.064],[-.217,.067],[-.219,.255],[.128,.289]);
        oval(g,ma,.196,.287,.066,.123,.078,.047);
      }else if(j===4){
        dialPlate(k,g,0,0,.043,.16,.09,ma);
        for(let n=0;n<8;n++){
          const a=n*Math.PI/4,x=Math.sin(a),y=Math.cos(a);
          rod(g,ma,[x*.235,y*.235,.071],[x*.39,y*.39,.071],.042);
        }
      }else{
        stroke([-.207,-.363],[-.194,.074],[-.274,.369],[-.035,.181],[.079,.361],[.155,.114],[.366,-.037],[.146,-.127],[.092,-.352]);
        oval(g,ma,.049,.059,.07,.051);
      }
      return g;
    }
    const disk=group();
    dialPlate(k,disk,0,0,-.481,4.566,.591,obsidian,112);
    bezel(k,disk,0,0,-.113,4.49,.117,gold);
    bezel(k,disk,0,0,.044,4.274,.039,copper);
    const rings=radii.map((r,n)=>{
      const shaft=group(disk);
      const shape=new T.Shape();
      shape.absarc(0,0,r+.514,0,Math.PI*2,false);
      const hole=new T.Path();hole.absarc(0,0,r-.514,0,Math.PI*2,true);shape.holes.push(hole);
      mesh(shaft,n===1?granite:sandstone,new T.ExtrudeGeometry(shape,{depth:.171,bevelSize:.029,bevelThickness:.049,bevelSegments:3,curveSegments:62}),0,0,-.153);
      const trace=bezel(k,shaft,0,0,.145,r+.485,.052,gold);
      bezel(k,shaft,0,0,.126,r-.479,.036,copper);
      const figures=names.map((_,j)=>{
        const holder=group(shaft);
        holder.rotation.z=-j*arc;
        const node=group(holder,0,r,.079),ink=group(node,0,0,.137);
        dialPlate(k,node,0,0,.027,.449,.123,obsidian);
        bezel(k,node,0,0,.099,.437,.029,gold);
        const icon=glyph(ink,j,parchment);
        icon.scale.setScalar(.911);
        const flare=halo(node,0x42ffd6,1.634);flare.position.z=.267;
        for(let q=1;q<6;q++){
          const a=q*arc/6;
          if(q===3){
            box(holder,gold,Math.sin(a)*r,Math.cos(a)*r,.141,.116,.567,.089,.031).rotation.z=-a;
          }else if(n>0){
            oval(holder,copper,Math.sin(a)*r,Math.cos(a)*r,.139,.068);
          }
        }
        return {icon,flare};
      });
      return {shaft,trace,figures};
    });
    dialPlate(k,disk,0,0,.039,.921,.426,obsidian);
    bezel(k,disk,0,0,.211,.86,.063,gold);
    const icons=names.map((_,j)=>{
      const o=glyph(disk,j,aqua);o.position.z=.272;o.scale.setScalar(1.642);return o;
    });
    const pointer=k.triangles(disk,parchment,[[-.304,4.796,.26],[0,4.167,.462],[.304,4.796,.26]],[[0,1,2]]);
    const seals=[-1,0,1].map(d=>{
      const p=group(disk,d*.618,-4.517,.413);
      dialPlate(k,p,0,0,0,.243,.123,obsidian);
      bezel(k,p,0,0,.104,.243,.032,gold);
      return dialPlate(k,p,0,0,.099,.162,.083,copper,6);
    });
    const lamps=[-1,1].map(d=>{
      const altar=group(main,d*5.514,-3.526,-.853);
      k.lathe(altar,copper,0,0,0,[[0,-3.74],[.544,-3.74],[.281,-1.32],[.211,-.44],[.684,-.117],[.713,0],[0,0]]);
      k.ring(altar,gold,0,-.106,0,.711,.065);
      const light=new T.PointLight(0xff8831,1.63,6.193);
      light.position.y=.755;altar.add(light);
      return {flame:blaze(k,altar,2.79,3.546),light};
    });
    let height=1,width=1;
    k.sun.intensity=1.192;k.skyLight.intensity=.787;
    function draw(s,t){
      const idle=s.mode==="menu",goal=idle?2:s.goal;
      const nudge=k.reduced?0:s.lock*Math.sin((.721-s.lock)*4.351);
      disk.position.z=-.743*nudge;
      rings.forEach(({shaft,trace,figures},n)=>{
        const ok=!idle&&aligned(s,n);
        shaft.rotation.z=idle?(n-1)*.691+.216*t*(n%2?1:-1):-s.angles[n];
        trace.material=ok?aqua:!idle&&n===s.active?parchment:gold;
        figures.forEach(({icon,flare},j)=>{
          const marked=j===goal;
          for(const obj of icon.children)obj.material=marked?aqua:parchment;
          flare.material.opacity=marked?(ok?.711:.235+.094*Math.sin(t*4)):0;
        });
      });
      icons.forEach((o,j)=>o.visible=j===goal);
      seals.forEach((o,j)=>o.material=j<s.done?aqua:copper);
      pointer.position.y=.038*Math.cos(t*5);
      lamps.forEach(({flame,light},j)=>{
        const f=.641+.409*s.overload+.151*Math.sin(t*5.367+j);
        flame(t,f);light.intensity=1.314*f;
      });
      k.burst(s,v(0,0,.21),1.526);
      if(idle)k.look(v(1.968,1.539,k.portrait?21.85:11.17),v(0,0,0),-.053,51);
      else {
        height=Math.max(12.863,9.798/k.camera.aspect);width=k.camera.aspect*height;
        k.look(v(0,0,height*.941+.16),v(0,0,0),0,56);
      }
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*9.798/width,.5+(y-.5)*21.204/height];
    draw.pick=(x,y)=>[(x-.5)*width,(.5-y)*height];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*9.798,(.5-y)*21.204];
  function flat(c,s){
    c.font="bold .52px system-ui";c.textAlign="center";c.textBaseline="middle";
    c.fillStyle="#ffdc72";c.fillText("▼",0,-4.54);
    for(const [n,r] of radii.entries()){
      c.lineWidth=.92;c.strokeStyle="#0e1b29";c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
      c.strokeStyle=aligned(s,n)?"#37ffe6":"#eab960";c.lineWidth=.101;c.beginPath();c.arc(0,0,r+.461,0,6.284);c.stroke();
      for(const [j,name] of names.entries()){
        const a=s.angles[n]+arc*j;
        c.fillStyle=j===s.goal?"#50ffff":"#fff0c8";c.fillText(name,r*Math.sin(a),-r*Math.cos(a),1.31);
      }
    }
  }
  return {init,event,step,hud,build,flat,limit:36,night:true,shadows:7,pickFlat:(x,y)=>[x,y],hotkeys:{Digit1:0,Digit2:1,Digit3:2},
    summary:s=>"회전 "+s.drags+"회 · 최대 과부하 "+Math.round(s.peak*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
