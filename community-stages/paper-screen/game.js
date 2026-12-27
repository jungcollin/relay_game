"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const cells=[[-2.125,1.873],[2.125,1.873],[2.125,-1.873],[-2.125,-1.873]];
  const corners=[[-1.149,.973],[1.149,.973],[1.149,-.973],[-1.149,-.973]];
  const dots=cells.map(([x,y],j)=>corners.map((_,n)=>{
    const [a,b]=corners[(n+j)%4];return [x+a,y+b];
  }));
  const tension=s=>[.521,.614,.552,.676][Math.min(s.done,3)];
  function init(){return {x:-2.136,y:.382,spot:0,paste:.847,stretch:0,wrinkle:0,smooth:0,dips:0,pulling:false};}
  function stroke(s,x,y){
    if(s.spot>=4||s.cooldown)return;
    const [a,b]=dots[s.done][s.spot];
    const dx=x-s.x,dy=y-s.y;
    const p=clamp(((a-s.x)*dx+(b-s.y)*dy)/(dx*dx+dy*dy||1));
    const distance=Math.hypot(s.x+dx*p-a,s.y+dy*p-b);
    s.x=x;s.y=y;
    if(distance>.704||Math.hypot(dx,dy)<.018)return;
    if(s.paste<.137){if(s.noticeTime===0)tell(s,"풀을 묻혀 주세요","miss",.513);return;}
    s.paste-=.113;s.spot++;s.feedback="slide";
    if(s.spot===4)tell(s,"손을 뗀 뒤 다시 눌러 펴기","ok",.737);
  }
  function event(s,i,type){
    if(s.cooldown)return;
    if(type==="down"){
      if(i.choice===0){
        s.paste=1;s.dips++;s.wrinkle=clamp(s.wrinkle-.252);
        tell(s,"풀 보충","switch",.476);return;
      }
      s.pulling=s.spot===4;
      if(!s.pulling&&!i.key){
        [s.x,s.y]=i.hit||[(i.x-.5)*10.284,(.5-i.y)*22.256];
      }
    }
    if(type==="move")stroke(s,...(i.hit||[(i.x-.5)*10.284,(.5-i.y)*22.256]));
    if(type==="up"&&s.pulling){
      s.pulling=false;
      const gap=Math.abs(s.stretch-tension(s));
      if(gap<=.126){
        s.done++;s.score+=612;
        if(gap<.05){s.score+=215;s.smooth++;}
        s.spot=s.stretch=0;s.cooldown=.593;
        tell(s,"한 칸 마감","hit",.574);
        if(s.done===4){s.score+=Math.round(46-s.elapsed)*42;win(s);}
      }else if(s.stretch>tension(s))fail(s,"창호지가 찢어졌어요");
      else tell(s,"조금 더 당기세요","switch",.519);
    }
  }
  function step(s,i,dt){
    if(s.cooldown)return;
    if(i.ax||i.ay)stroke(s,clamp(s.x+i.ax*dt*5.197,-4.481,4.481),clamp(s.y-i.ay*dt*5.197,-3.93,3.93));
    s.paste=clamp(s.paste-dt*(s.done===1||s.done===2?.049:.026));
    if(s.spot>0&&s.paste<.109)s.wrinkle+=dt*.342;
    if(s.wrinkle>=1)return fail(s,"마른 종이에 주름이 잡혔어요");
    if(!i.held)s.pulling=false;
    s.stretch=clamp(s.stretch+dt*(s.pulling?.476:-.777));
    if(s.stretch>tension(s)+.153)fail(s,"창호지가 찢어졌어요");
  }
  function hud(s){
    const stretch=s.spot===4,t=tension(s);
    return {label:"창호지",count:s.done+" / 4",metric:stretch?"당김":"풀의 양",reading:stretch?Math.round(s.stretch*100)+"%":Math.round(s.paste*100)+"%",
      gauge:stretch?[s.stretch,t-.126,t+.126]:[s.paste],hot:s.paste<.198||s.stretch>t,
      cue:s.paste<.198?"풀 보충":stretch?s.stretch>t-.126?"지금 손 떼기":"길게 눌러 펴기":"빛나는 점으로 끌기 · "+(s.spot+1)+"/4"};
  }
  function paper(k){
    const canvas=document.createElement("canvas");canvas.width=canvas.height=1024;
    const c=canvas.getContext("2d");
    c.fillStyle="#fff1cf";c.fillRect(0,0,1024,1024);
    for(let j=0;j<12;j++){
      c.lineWidth=k.range(.24,1.41);c.strokeStyle=j%2?"#e3b77436":"#ffeeef58";
      c.beginPath();
      for(let i=0;i<960;i++){
        const x=k.range(0,1024),y=k.range(0,1024);
        c.moveTo(x,y);c.lineTo(x+k.range(-6,6),y+k.range(-6,6));
      }
      c.stroke();
    }
    function twig(x,y,angle,scale,level){
      const dx=Math.cos(angle),dy=Math.sin(angle);
      const tx=x+scale*dx,ty=y+scale*dy;
      c.beginPath();c.moveTo(x,y);
      c.quadraticCurveTo(x+dx*.46*scale+dy*13,y+dy*.48*scale-dx*13,tx,ty);
      c.strokeStyle=level>=3?"#885347":"#4a2b27";
      c.lineWidth=Math.max(2,scale*.079);c.lineCap="round";c.stroke();
      if(level>=2){
        for(let j=0;j<3;j++){
          const x=tx+k.range(-27,27),y=ty+k.range(-23,23),r=k.range(4,11);
          for(let n=0;n<5;n++){
            const a=1.25664*n+j;
            c.beginPath();c.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,r*.887,0,6.283);
            c.fillStyle=j%2?"#ea5869d9":"#b71539db";c.fill();
          }
          c.fillStyle="#ffdfa1";c.beginPath();c.arc(x,y,r*.47,0,6.283);c.fill();
        }
      }
      if(level>=4)return;
      for(const d of [-1,1])twig(tx,ty,angle+d*k.range(.184,.737),scale*k.range(.611,.814),level+1);
    }
    twig(1036,961,-2.097,334,0);twig(-34,511,-.735,261,0);
    const tex=new k.T.CanvasTexture(canvas);tex.encoding=k.T.sRGBEncoding;
    return tex;
  }
  function build(k){
    const {T,v,main,m,box,group,mesh,oval,cylinder,ring}=k;
    const painting=paper(k);
    const red=new T.MeshBasicMaterial({color:0xbc281b});
    const mint=new T.MeshBasicMaterial({color:0x51ffb2});
    const light=new T.MeshBasicMaterial({color:0xffed98});
    const rack=group();
    for(let j=0;j<29;j++){
      box(main,m.wood,0,-4.395,-4.871+j*.867,46,.241,.842);
    }
    box(main,m.walnut,0,-4.462,-5.342,34,.43,.343);
    box(main,m.walnut,0,-2.996,-5.342,34,.166,.193);
    for(let j=-3;j<=3;j++){
      const x=j*4.863;
      box(main,m.walnut,x,-3.798,-5.342,.256,2.186,.323);
      cylinder(main,m.brass,x,-2.683,-5.342,.204,.127);
      oval(main,m.wood,x,-2.524,-5.342,.167);
    }
    k.contact(main,0,-4.269,0,16.512,5.614,.876);
    for(let n=-1;n<=1;n++){
      box(rack,m.walnut,n*4.255,0,-.164,.285,8.511,.365,.044);
      box(rack,m.wood,0,n*3.746,-.159,8.681,.214,.364,.042);
      for(const d of [-1,1]){
        box(rack,m.brass,n*4.255,d*3.747,.046,.386,.414,.117,.032);
        dialPlate(k,rack,n*4.255,d*3.747,.139,.089,.069,m.iron,8);
      }
    }
    for(const d of [-1,1]){
      box(rack,m.walnut,d*4.246,-4.043,0,.867,.426,2.242,.094);
      box(rack,m.walnut,0,d*4.052,0,9.279,.228,.443,.029);
    }
    const panels=cells.map(([x,y])=>{
      const base=group(rack,x,y,0);
      for(let a=-1;a<=1;a++)for(const d of [-1,1]){
        box(base,m.wood,a*1.01,d*1.471,-.044,.057,.741,.087);
        box(base,m.wood,0,d*1.162,-.047,4.022,.073,.094);
      }
      for(const d of [-1,1])box(base,m.walnut,d*1.794,0,-.056,.075,3.499,.08);
      const g=new T.PlaneGeometry(4.042,3.578,22,22);
      const uv=g.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,(uv.getX(i)+(x>0?1:0))/2,(uv.getY(i)+(y>0?1:0))/2);
      const mat=k.mat(0xffead0,0,.912,{map:painting,transparent:true,side:T.DoubleSide,emissive:k.color(0xffe3a2),emissiveIntensity:.062});
      const sheet=mesh(base,mat,g,0,0,-.088);
      return sheet;
    });
    const brush=group();
    cylinder(brush,m.coal,0,.347,0,.227,.71,.038);
    cylinder(brush,m.brass,0,.849,0,.184,.353,.243);
    cylinder(brush,m.wood,0,1.794,0,.114,1.73,.184);
    ring(brush,m.brass,0,2.573,0,.118,.024);
    brush.rotation.z=-.647;brush.rotation.x=.323;
    const marks=corners.map((_,j)=>{
      const root=group();
      dialPlate(k,root,0,0,0,.321,.082,m.enamel);
      const guide=bezel(k,root,0,0,.066,.398,.065,light);
      inscription(k,root,0,0,.08,.313,String(j+1));
      return {root,guide};
    });
    const track=Array.from({length:4},()=>box(main,mint,0,0,0,1,.068,.031));
    const stamp=box(main,red,3.293,-2.851,.071,.447,.648,.05);
    const dab=oval(brush,light,0,0,0,.19,.093,.189);
    let width=10.284,height=22.256;
    function draw(s,t){
      const idle=s.mode==="menu",finished=idle?4:s.done;
      height=Math.max(13.09,10.284/k.camera.aspect);width=height*k.camera.aspect;
      const z=height/(2*Math.tan(47*Math.PI/360));
      k.look(v(idle?-z*.284:0,idle?z*.095:0,z),v(0,0,0),0,47);
      stamp.visible=finished===4;
      panels.forEach((sheet,j)=>{
        const active=j===finished;
        sheet.visible=j<=finished;
        sheet.material.opacity=active?.212+.153*s.spot+.162*s.stretch:.974;
        const p=sheet.geometry.attributes.position;
        if(!sheet.visible)return;
        for(let a=0;a<p.count;a++){
          const x=p.getX(a),y=p.getY(a);
          const waves=Math.sin(6.977*x+y*3.01)*.056+Math.cos(4*y)*.178;
          p.setZ(a,active?(.213+waves*(.686+s.wrinkle))*clamp(1-s.stretch*1.526):0);
        }
        sheet.geometry.computeVertexNormals();p.needsUpdate=true;
      });
      const order=dots[Math.min(finished,3)];
      marks.forEach(({root,guide},j)=>{
        const [x,y]=order[j];
        root.visible=finished<4&&s.spot<4;
        root.position.set(x,y,.498);
        const active=j===s.spot;
        root.scale.setScalar(active?1.344+(k.reduced?0:.096*Math.sin(t*7)):.761);
        guide.material=j<s.spot?mint:active?light:m.brass;
        const next=order[(j+1)%4],dx=next[0]-x,dy=next[1]-y;
        const bar=track[j];
        bar.visible=finished<4&&j<s.spot;
        bar.position.set(x+dx*.5,y+dy*.5,.434);bar.rotation.z=Math.atan2(dy,dx);bar.scale.x=Math.hypot(dx,dy);
      });
      brush.visible=!idle&&s.spot<4&&s.done<4;
      brush.position.set(s.x,s.y,.536);dab.material=s.paste<.16?red:mint;
      k.burst(s,brush.position,.21);
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*10.284/width,.5+(y-.5)*22.256/height];
    draw.pick=(x,y)=>[(x-.5)*width,(.5-y)*height];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*10.284,(.5-y)*22.256];
  function flat(c,s){
    cells.forEach(([x,y],j)=>{
      c.fillStyle=j<s.done?"#eccda3":"#7a482f";c.fillRect(x-1.99,-y-1.69,3.98,3.38);
    });
    dots[Math.min(s.done,3)].forEach(([x,y],j)=>{
      c.fillStyle=j===s.spot?"#ffdb51":"#adc994";c.beginPath();c.arc(x,-y,.434,0,6.284);c.fill();
    });
    c.fillStyle="#fff";c.fillRect(s.x-.181,-s.y-.181,.362,.362);
  }
  return {init,event,step,hud,build,flat,choices:["풀 보충"],dots,tension,pickFlat:(x,y)=>[x,y],limit:46,shadows:10,
    summary:s=>"반듯한 마감 "+s.smooth+"칸 · 풀 보충 "+s.dips+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
