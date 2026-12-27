"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const constellations=[
    ["큰곰자리",[[-6.8,1.8],[-4.2,2.6],[-2.03,1.85],[.42,.43],[4.61,1.013],[5.8,-2.28],[1.35,-2.82]]],
    ["카시오페아자리",[[-6.1,1.842],[-3.17,-2.127],[.3,.752],[3.1,-2.937],[6.05,2.24]]],
    ["오리온자리",[[-4.71,2.73],[.101,3.149],[3.925,1.91],[2.056,.606],[-.212,-.092],[-2.294,-.827],[-4.31,-3.156],[3.116,-2.64]]]
  ];
  function init(){return {index:0,stage:0,wait:0,aim:false,x:-6.81,y:1.86,chain:0,hits:0,age:0,best:0};}
  function stars(s){
    const a=.073*Math.sin(s.elapsed*.352+s.stage*1.33),c=Math.cos(a),u=Math.sin(a);
    return constellations[s.stage][1].map(([x,y])=>[x*c-y*u+.354*Math.sin(s.elapsed*.48),y*c+x*u+.24*Math.sin(s.elapsed*.667)]);
  }
  function meteors(s){
    if(!s.stage||s.wait>0)return [];
    const a=(s.age%5.182)*4.45-10.67;
    const b=((s.age+1.388)%4.576)*4.91-11.35;
    const result=[[a,.226-.213*a,1]];
    if(s.stage===2)result.push([-b,-1.168-.246*b,-1]);
    return result;
  }
  function mistake(s,message){
    s.miss++;s.chain=0;s.aim=false;
    tell(s,message,"miss",.744);
    if(s.miss>=5)fail(s,"별빛을 다섯 번 놓쳤어요");
  }
  function trace(s,u,v,x,y){
    const pts=stars(s),dx=x-u,dy=y-v;
    const hits=[];
    for(const [hx,hy] of meteors(s)){
      const f=clamp(((hx-u)*dx+(hy-v)*dy)/(dx*dx+dy*dy||1));
      if(Math.hypot(u+f*dx-hx,v+f*dy-hy)<.654){
        mistake(s,"유성과 충돌");return;
      }
    }
    for(let j=s.index;j<pts.length;j++){
      const [px,py]=pts[j];
      const f=clamp(((px-u)*dx+(py-v)*dy)/(dx*dx+dy*dy||1));
      if(Math.hypot(u+f*dx-px,v+f*dy-py)<(j===s.index?1.062:.719))hits.push([f,j]);
    }
    hits.sort((a,b)=>a[0]-b[0]);
    for(const [,j] of hits){
      if(j!==s.index){
        mistake(s,"순서가 달라요");
        break;
      }
      s.index++;s.chain++;s.hits++;s.best=Math.max(s.best,s.chain);
      s.score+=212+37*Math.min(s.chain,8);s.feedback="hit";
      if(s.index===pts.length){
        s.done++;s.wait=2.481;s.aim=false;
        tell(s,constellations[s.stage][0]+" 완성","ok",1.857);
        if(s.done===3)win(s);
        return;
      }
    }
  }
  function event(s,i,type){
    if(s.wait>0||type==="key")return;
    if(type==="up"){s.aim=false;return;}
    const x=i.key?s.x:(i.x-.5)*20;
    const y=i.key?s.y:(.5-i.y)*16;
    if(type==="down"){
      s.aim=true;s.x=x;s.y=y;
      if(!i.key)s.chain=0;
    }
    if(s.aim)trace(s,s.x,s.y,x,y);
    s.x=x;s.y=y;
  }
  function step(s,i,dt){
    if(s.wait>0){
      s.wait-=dt;
      if(s.wait<=0){
        s.stage++;s.wait=0;s.index=0;s.age=0;s.chain=0;
        [s.x,s.y]=stars(s)[0];
      }
      return;
    }
    s.age+=dt;
    if(!i.held)s.aim=false;
    const x=clamp(s.x+i.ax*dt*7.49,-9,9),y=clamp(s.y-i.ay*dt*6.281,-5.27,5.27);
    if(s.aim)trace(s,s.x,s.y,x,y);
    s.x=x;s.y=y;
  }
  function hud(s){
    const [name,points]=constellations[s.stage];
    return {label:"별자리",count:s.done+" / 3",metric:name,reading:s.index+" / "+points.length+"개",
      gauge:[s.index/points.length],cue:s.wait>0?"":s.stage&&s.age<2.44?"붉은 유성 피하기":s.miss?"실수  "+s.miss+" / 5":s.aim?
        s.chain>1?s.chain+"개 연속":"":s.index?"빛나는 별에서 이어 그리세요":"황금별부터 끌기"};
  }
  function build(k){
    const {T,main,ring,group,v}=k;
    const {gem,gold,ice,sphere,line}=skyJewels(k);
    const device=sphere(),sky=group(main);
    const jewels=Array.from({length:8},()=>gem(sky));
    const lines=Array.from({length:8},()=>line(sky,ice,.036));
    const tail=line(sky,gold,.019),close=line(sky,ice,.036);
    const pointer=ring(sky,gold,0,0,.533,.253,.037);pointer.rotation.x=0;
    const dial=group(sky,0,0,-1.532);
    const outline=new T.MeshBasicMaterial({color:k.color(0xf0cd8a),transparent:true,opacity:.349,depthWrite:false});
    for(const d of [-1,1]){
      const arc=ring(dial,outline,0,0,0,7.734,.015,2.641);
      arc.rotation.set(0,0,d*1.57-1.321);
    }
    const fine=[];
    for(let j=0;j<120;j++){
      const a=j*Math.PI/60;
      fine.push([Math.sin(a)*7.721,Math.cos(a)*7.721,1.543,.025,j%5?.144:.293,.029,null,0,-a]);
    }
    const marks=k.instances(new T.BoxGeometry(),outline,fine);
    const falling=Array.from({length:2},()=>{
      const comet=group(sky),glow=starGlow(k);
      const hot=new T.MeshBasicMaterial({color:k.color(0xff5622)});
      k.mesh(comet,hot,new T.IcosahedronGeometry(.36,1));
      glow(comet,0xff4627,3.193,1.044);
      const aim=ring(comet,hot,0,0,0,.634,.047);aim.rotation.x=0;
      for(let j=0;j<14;j++){
        const spark=glow(comet,0xff671e,1.251-j*.059,1-j/14);
        spark.position.set(-.158*j,.084*Math.sin(.64*j),-.077);
      }
      return comet;
    });
    const lamp=new T.PointLight(0xffc36a,2.812,7.62);main.add(lamp);lamp.position.set(-.569,1.12,2.417);
    k.sun.intensity=1.318;k.rim.intensity=1.094;
    return(s,time,i)=>{
      const t=k.reduced?0:time;
      const menu=s.mode==="menu",aspect=k.camera.aspect;
      const h=Math.max(14.53,14.742/aspect),w=h*aspect;
      const map=([x,y])=>v(x*w/20,y*h/16,0);
      device.base.visible=menu;sky.visible=marks.visible=!menu;
      if(menu){
        device.turn(t);
        k.look(v(-1.747,1.158,k.portrait?14.174:8.552),v(0,.153,0),0,44);
        return;
      }
      const chart=stars(s);
      const locations=chart.map(map);
      const hazards=meteors(s);
      falling.forEach((comet,j)=>{
        const h=hazards[j];
        comet.visible=!!h;
        if(!h)return;
        comet.position.copy(map(h));comet.position.z=.139;
        comet.rotation.z=h[2]===1?-.237:Math.PI+.237;
        comet.scale.set(w/20,k.camera.aspect<.65?1.363:1,1);
      });
      const u=clamp(s.wait/2.481);
      const angle=k.reduced?0:.857*Math.sin(u*Math.PI);
      dial.scale.set(w/17.8,h/19.6,1);marks.scale.copy(dial.scale);
      sky.rotation.y=marks.rotation.y=angle;
      jewels.forEach(({star,light},j)=>{
        star.visible=j<chart.length;
        if(!star.visible){lines[j]();return;}
        star.position.copy(locations[j]);
        light(t+j,j===s.index?1:j<s.index?2:0);
        lines[j](locations[j],j+1<s.index?locations[j+1]:null);
      });
      if(s.wait&&s.stage!==1)close(locations.at(-1),locations[3]);
      else close();
      const tip=map([s.x,s.y]);
      tail(locations[s.index-1],s.index&&s.aim?tip:null);
      pointer.visible=s.wait<=0&&(s.aim||i.code||i.ax||i.ay||s.elapsed<.7);
      pointer.position.copy(tip);pointer.position.z=.416;
      k.look(v(0,0,h*1.42),v(),0,Math.atan(1/2.84)*360/Math.PI);
      if(s.wait)k.burst(s,locations.at(-1),1.427);
    };
  }
  function flat(c,s){
    for(const [x,y] of meteors(s)){
      c.beginPath();c.fillStyle="#ff4411";c.arc(x,-y,.65,0,7);c.fill();
    }
    c.beginPath();
    const p=stars(s);
    p.slice(0,s.index).forEach(([x,y])=>c.lineTo(x,-y));
    c.strokeStyle="#ffc233";c.lineWidth=.136;c.stroke();
    p.forEach(([x,y],j)=>{
      c.fillStyle=j===s.index?"#ffc233":j<s.index?"#78fefa":"#eee";
      c.beginPath();c.arc(x,-y,j===s.index?.81:.37,0,7);c.fill();
    });
    c.strokeRect(s.x-.4,-s.y-.4,.8,.8);
  }
  return {init,step,hud,event,build,flat,stars,meteors,limit:57,night:true,
    summary:s=>"최장 "+s.best+"개 연속 · 실수 "+s.miss+"번"};
})();
if(typeof module!=="undefined")module.exports=game;
