"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const cols=24,rows=16;
  const layer=()=>({paint:Array(cols*rows).fill(0),last:Array(cols*rows).fill(-4),coverage:0,dist:0,
    speck:0,thick:0,dry:0,strokes:[]});
  function init(){return {...layer(),x:-3.629,y:-1.938,dust:null,swept:0};}
  const ready=s=>s.coverage>=.924+.011*s.done;
  function brush(s,x,y){
    const dx=x-s.x,dy=y-s.y,d=Math.hypot(dx,dy);
    if(!d||s.cooldown)return;
    if(ready(s))return;
    s.strokes.push([s.x,s.y,x,y]);
    for(let n=0;n<s.paint.length;n++){
      const u=8*((n%cols+.5)/cols-.5)-s.x;
      const v=5.28*((Math.floor(n/cols)+.5)/rows-.5)-s.y;
      const q=clamp((u*dx+v*dy)/(d*d));
      const at=s.dist+d*q;
      if((u-q*dx)**2+(v-q*dy)**2>.91**2)continue;
      if(s.last[n]+2.194<at){
        if(!s.paint[n])s.coverage+=1/s.paint.length;
        s.thick=Math.max(s.thick,++s.paint[n]);
      }
      s.last[n]=at;
    }
    s.x=x;s.y=y;s.dist+=d;
    if(s.thick>=5)fail(s,"두꺼운 옻칠에 주름이 졌어요");
  }
  function event(s,i,type){
    if(s.cooldown)return;
    const [x,y]=i.hit||[(i.x-.5)*10.691,(i.y-.5)*23.136];
    if(type==="down"&&!i.key){s.x=x;s.y=y;s.dist+=2.214;}
    if(type==="move")brush(s,x,y);
    if(type==="up"&&!i.drag&&s.dust&&(i.key||Math.hypot(x-s.dust.x,y-s.dust.y)<1.163)){
      s.swept++;s.score+=183;s.dust=null;
      tell(s,"먼지를 털었어요","switch",.436);
    }
  }
  function step(s,i,dt){
    if(s.cooldown)return;
    if(i.ax||i.ay)brush(s,clamp(s.x+i.ax*dt*8.742,-3.952,3.952),clamp(s.y+i.ay*dt*5.52,-2.593,2.593));
    if(!s.dust&&s.speck<2&&s.coverage>=(s.speck?.795:.29)){
      const a=(s.done*2+s.speck)*2.398+1.21;
      s.dust={x:2.787*Math.sin(a),y:1.613*Math.cos(a),age:0};
      s.speck++;s.feedback="horn";
    }
    if(s.dust){
      s.dust.age+=dt;
      if(s.dust.age>3.284-.22*s.done)return fail(s,"옻칠에 먼지가 박혔어요");
    }
    if(ready(s)){
      s.dry=clamp(s.dry+dt*.571);
      if(s.dry===1&&!s.dust&&s.speck===2){
        s.score+=541+Math.round(s.coverage*197);s.done++;
        if(s.done===5){s.score+=Math.round((50-s.elapsed)*34);return win(s);}
        tell(s,"다음 켜 · 얇게 칠하기","ok",.791);
        Object.assign(s,layer());s.cooldown=.544;
      }
    }
  }
  function hud(s){
    const dry=ready(s);
    return {label:"옻칠",count:s.done+" / 5",metric:dry?"건조":"칠한 면적",reading:Math.round((dry?s.dry:s.coverage)*100)+"%",
      gauge:[dry?s.dry:s.coverage],hot:!!s.dust||s.thick>=4,
      cue:s.dust?"반짝이는 먼지를 탭":dry?"표면이 마르는 중":s.thick>=4?"겹치지 않게 빈 곳으로":"넓게 쓸어 칠하기"};
  }
  function build(k){
    const {T,v,main,m,mat,box,oval,cylinder,ring,group,mesh}=k;
    const background=mat(0x352114,.052,.771,{bumpMap:m.wood.bumpMap,bumpScale:.036});
    for(let n=-11;n<12;n++)box(main,background,0,n*1.217,-.721,52,1.204,.322);
    box(main,m.walnut,0,0,-.287,9.018,6.292,.497,.176);
    box(main,m.brass,0,0,-.118,8.821,6.091,.174,.081);
    for(let d of [-1,1]){
      box(main,m.ruby,0,d*2.875,0,8.661,.316,.372,.097);
      box(main,m.ruby,d*4.184,0,0,.302,5.628,.376,.089);
      box(main,m.brass,d*4.184,0,.079,.376,1.113,.306,.088);
    }
    const brush3d=group();
    box(brush3d,m.coal,0,.278,.059,1.438,.556,.233,.06);
    box(brush3d,m.brass,0,.633,.067,1.473,.254,.267,.04);
    box(brush3d,m.wood,0,.909,.067,1.426,.358,.243,.087);
    cylinder(brush3d,m.walnut,0,1.895,.074,.141,1.911,.222);
    for(let j=0;j<19;j++){
      const x=(j-9)*.076;
      box(brush3d,m.ruby,x,.148,.163,.069,.364,.054,.016);
    }
    brush3d.rotation.set(.237,.088,-.629);
    const dust=group();
    oval(dust,new T.MeshBasicMaterial({color:0xfff2c4}),0,0,.173,.193);
    const circle=ring(dust,new T.MeshBasicMaterial({color:0x62ffdb}),0,0,.145,.528,.053);
    circle.rotation.x=0;
    for(const a of [0,1.571])box(dust,circle.material,0,0,.121,.104,1.354,.084).rotation.z=a;
    const canvas=document.createElement("canvas");
    canvas.width=768;canvas.height=506;
    const c=canvas.getContext("2d");
    const texture=new T.CanvasTexture(canvas);texture.encoding=T.sRGBEncoding;
    texture.generateMipmaps=false;texture.minFilter=T.LinearFilter;
    const face=mesh(main,mat(0xffffff,.193,.196,{map:texture,envMapIntensity:.57}),new T.PlaneGeometry(8.04,5.367));
    const tones=["#ad6433","#692514","#b63d1c","#791320","#24142a","#090f17"];
    function inlay(){
      const shell=c.createLinearGradient(20,0,693,507);
      ["#eaffcb","#4cb8ba","#f5a6ef","#a4f7f0","#ffed87"].forEach((value,n)=>shell.addColorStop(n/4,value));
      c.strokeStyle=shell;c.fillStyle=shell;c.lineWidth=3;
      for(let j=0;j<3;j++)c.strokeRect(18+5*j,18+5*j,732-10*j,470-10*j);
      for(let j=0;j<9;j++){
        const a=(j+1)*Math.PI/4.5;
        c.beginPath();c.arc(384+Math.cos(a)*157,253+Math.sin(a)*157,11,0,6.283);c.fill();
      }
      for(let j=0;j<3;j++){
        c.save();c.translate([384,137,631][j],[253,155,351][j]);
        const scale=j?.549:1;c.scale(scale,scale);
        for(let r=0;r<3;r++){
          const radius=130-36*r;
          for(let n=0;n<12;n++){
            c.rotate(Math.PI/6);
            c.beginPath();c.moveTo(0,-18);
            c.quadraticCurveTo(-radius*.376,-radius*.767,0,-radius);
            c.quadraticCurveTo(radius*.359,-radius*.748,0,-18);
            if(r===2)c.fill();else c.stroke();
          }
          c.rotate(.248);
        }
        c.fillStyle="#dfa951";c.beginPath();c.arc(0,0,19,0,6.284);c.fill();
        c.restore();
      }
      for(let j=0;j<2;j++){
        const dx=j?602:159,dy=j?161:335;
        for(let n=0;n<4;n++){
          c.beginPath();c.arc(dx+n*16,dy,42+n*6,0,Math.PI*2);c.stroke();
        }
      }
    }
    let drawn=-1,count=0,last,width,height,settled=0;
    const grain=Array.from({length:298},()=>[k.range(0,767),k.range(0,506),k.range(16,312)]);
    function glaze(n,opacity){
      const finish=c.createLinearGradient(0,0,523,506);
      finish.addColorStop(0,"#de7201");
      finish.addColorStop(.396,"#ffdd93");
      finish.addColorStop(.637,"#522719");
      finish.addColorStop(1,"#19101c");
      c.save();c.globalAlpha=opacity;
      c.fillStyle=tones[n];c.fillRect(0,0,768,506);
      c.globalAlpha=opacity*(n?.16:.33);c.fillStyle=finish;c.fillRect(0,0,768,506);
      if(n<3){
        c.fillStyle="#44200e";c.globalAlpha=opacity*.155;
        for(const [x,y,w] of grain)c.fillRect(x,y,w,1.47);
      }
      if(n>=3){c.globalAlpha=opacity*(n===5?1:.22);inlay();}
      c.restore();
    }
    function colorTray(s,idle){
      const n=idle?5:s.done;
      if(last!==s.strokes||drawn!==n){
        last=s.strokes;drawn=n;
        settled=0;glaze(n,1);
        count=0;texture.needsUpdate=true;
        face.material.roughness=.74-.121*n;
      }
      if(n===5)return;
      if(s.dry&&settled<Math.floor(s.dry*8)){
        settled=Math.floor(s.dry*8);
        glaze(n+1,.171);
        texture.needsUpdate=true;
      }
      if(s.strokes.length===count)return;
      c.lineWidth=176;c.lineCap="round";c.strokeStyle=tones[n+1];
      for(;count<s.strokes.length;count++){
        const [x,y,ex,ey]=s.strokes[count];
        c.beginPath();c.moveTo(384+96*x,253+96*y);c.lineTo(384+96*ex,253+96*ey);c.stroke();
      }
      texture.needsUpdate=true;
    }
    function draw(s,t){
      const idle=s.mode==="menu";
      height=Math.max(10.126,10.691/k.camera.aspect);
      width=height*k.camera.aspect;
      const z=height/(2*Math.tan(.3839724));
      k.look(v(idle?z*.278:0,idle?-z*.592:0,z),v(),0,44);
      colorTray(s,idle);
      brush3d.visible=!idle&&!s.dry&&!s.dust;
      brush3d.position.set(s.x,-s.y,.284);
      dust.visible=!!s.dust;
      if(s.dust){
        dust.position.set(s.dust.x,-s.dust.y,.311);
        dust.rotation.z=k.reduced?0:t*2.758;
        dust.scale.setScalar(1.239-.231*s.dust.age);
      }
      k.burst(s,brush3d.position,.367);
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*10.691/width,.5+(y-.5)*23.136/height];
    draw.pick=(x,y)=>[clamp((x-.5)*width,-4,4),clamp((y-.5)*height,-2.642,2.642)];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*10.691,(.5-y)*23.136];
  function flat(c,s){
    c.fillStyle="#9d633b";c.fillRect(-4,-2.64,8,5.28);
    c.fillStyle="#4e1519";
    s.paint.forEach((t,j)=>{if(t)c.fillRect((j%cols)/3-4,Math.floor(j/cols)*.33-2.64,.343,.341);});
    if(s.dust){c.fillStyle="#9fffd8";c.beginPath();c.arc(s.dust.x,s.dust.y,.674,0,6.284);c.fill();}
  }
  return {init,event,step,hud,build,flat,pickFlat:(x,y)=>[x,-y],limit:50,shadows:10,
    summary:s=>"다섯 켜 완성 · 먼지 "+s.swept+"개 제거"};
})();
if(typeof module!=="undefined")module.exports=game;
