"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const layouts=[[16,10,14],[11,15,13,18],[14,17,12,10]];
  const radius=n=>n*.043;
  const pitch=.774;
  const tension=s=>[[.5,.81],[.63,.882],[.467,.674]][Math.min(s.done,2)];
  function watch(j){
    const slots=layouts[j].map((teeth,n,a)=>{
      const phi=Math.PI/2-n*2*Math.PI/a.length;
      return {teeth,x:Math.cos(phi)*(pitch+radius(teeth)),y:Math.sin(phi)*(pitch+radius(teeth)),phi,filled:false};
    });
    const tray=[[10,14,13,16],[13,18,15,16,11],[17,13,10,14,12]][j];
    return {slots,tray,piece:0,target:0,drag:null,winding:false,force:0,complete:false,used:[]};
  }
  function init(){return watch(0);}
  const portrait=[7.48,7.48*844/390];
  function plan(wide){return wide?[-1.96,0]:[0,.957];}
  function home(j,n,wide){
    if(wide)return [2.31+j%2*1.916,(Math.floor((n-1)/2)*.5-Math.floor(j/2))*1.97];
    return [(j-(n-1)*.5)*(n===4?1.781:1.401),-3.665+(j%2?.511:-.511)];
  }
  function next(list,j,d,used){
    let n=j;
    do n=(n+d+list.length)%list.length;while(n!==j&&used(n));
    return n;
  }
  function place(s,j){
    const shaft=s.slots[j],gear=s.tray[s.piece];
    if(!shaft||shaft.filled||s.used.includes(s.piece))return;
    if(gear!==shaft.teeth){
      s.miss++;tell(s,gear<shaft.teeth?"작아서 헛돌아요":"큰 톱니가 걸려요","miss");return;
    }
    shaft.filled=true;s.used.push(s.piece);s.score+=150;
    s.winding=s.slots.every(p=>p.filled);
    if(!s.winding){
      s.target=next(s.slots,j,1,n=>s.slots[n].filled);
      s.piece=next(s.tray,s.piece,1,n=>s.used.includes(n));
    }
    tell(s,s.winding?"길게 눌러 태엽을 감으세요":"맞물림 +150","hit",.719);
  }
  function event(s,i,type){
    if(s.complete)return;
    if(s.winding){
      if(type==="down")s.feedback="slide";
      if(type==="up"){
        if(inside(s.force,tension(s))){
          s.complete=true;s.cooldown=1.48;s.score+=470;
          tell(s,"째깍째깍 · 작동 성공","ok");
        }else{
          s.miss++;tell(s,s.force<tension(s)[0]?"조금 더 감으세요":"태엽이 너무 팽팽해요","miss");
          s.force=0;
        }
      }
      return;
    }
    if(type==="key"){
      if(i.ax)s.piece=next(s.tray,s.piece,i.ax,n=>s.used.includes(n));
      if(i.ay)s.target=next(s.slots,s.target,i.ay,n=>s.slots[n].filled);
      return;
    }
    if(i.key){if(type==="down")place(s,s.target);return;}
    const [x,y,wide]=i.hit||[(i.x-.5)*portrait[0],(.5-i.y)*portrait[1],false];
    const [cx,cy]=plan(wide);
    const j=s.slots.findIndex(p=>!p.filled&&Math.hypot(p.x+cx-x,p.y+cy-y)<.938);
    if(type==="down"){
      const n=s.tray.findIndex((_,n)=>{
        const [u,v]=home(n,s.tray.length,wide);
        return !s.used.includes(n)&&Math.hypot(x-u,y-v)<.877;
      });
      if(n>=0){s.piece=n;s.drag=[x,y];s.feedback="switch";}
      else if(j>=0)place(s,j);
    }else if(s.drag){
      if(type==="move"){s.drag=[x,y];if(j>=0)s.target=j;}
      if(type==="up"){s.drag=null;if(j>=0)place(s,j);}
    }
  }
  function step(s,i,dt){
    if(!i.held)s.drag=null;
    if(s.complete){
      if(!s.cooldown){
        if(++s.done===3){s.score+=Math.ceil(90-s.elapsed)*12;win(s);}
        else Object.assign(s,watch(s.done));
      }
    }else if(s.winding)s.force=i.held?clamp(s.force+dt*(.421+s.done*.074)):0;
  }
  function hud(s){
    return {label:"수리",count:s.done+" / 3",metric:s.winding?"태엽 장력":"톱니 수",
      reading:s.winding?Math.round(s.force*100)+"%":s.tray[s.piece]+" → "+s.slots[s.target].teeth,
      gauge:s.winding?[s.force,...tension(s)]:[s.used.length/s.slots.length],
      cue:s.complete?"태엽 작동 중":s.winding?"꾹 눌러 감고 초록에서 놓기":"톱니를 같은 숫자의 축으로 끌기"};
  }
  function build(k){
    const {T,group,m,cylinder,box,mat,metal,v,camera,reduced}=k;
    const dial=group(),coating=mat(0x12434a,.23,.27);
    clockFace(k,dial,3.108,coating);
    const crown=group(dial,0,3.364,-.21);
    cylinder(crown,m.bronze,0,0,0,.189,.706);
    cylinder(crown,m.brass,0,.186,0,.411,.381,.411,24);
    for(let j=0;j<18;j++){
      const a=j*Math.PI/9;
      cylinder(crown,m.bronze,.405*Math.cos(a),.186,.405*Math.sin(a),.033,.342);
    }
    bezel(k,dial,0,3.99,-.239,.491,.077,m.brass);
    const center=cogwheel(k,dial,pitch,18,m.brass);
    center.position.z=.089;
    const second=group(dial,0,0,.314);
    box(second,m.ruby,0,.935,0,.069,3.368,.062,.023);
    dialPlate(k,second,0,0,.042,.145,.065,m.brass);
    const gold=metal(0xffc065,.353),blue=metal(0xbae7ef,.334);
    const shine=new T.MeshBasicMaterial({color:0x65ffd4});
    const sockets=[],spares=[],racks=[];
    for(const [j,ids] of layouts.entries()){
      const rack=group();racks.push(rack);
      const row=watch(j);
      sockets.push(row.slots.map(({x,y,teeth})=>{
        const frame=group(rack,x,y);
        dialPlate(k,frame,0,0,-.021,radius(teeth),.075,m.iron);
        const edge=bezel(k,frame,0,0,.031,radius(teeth)-.014,.028,m.brass);
        const id=inscription(k,frame,0,0,.048,.335,teeth);
        return {frame,edge,id};
      }));
      spares.push(row.tray.map((n,index)=>{
        const mount=group(rack);
        const wheel=cogwheel(k,mount,radius(n),n,[blue,gold,m.brass,gold,blue][index],.129);
        const label=inscription(k,mount,0,0,.147,.322,n,"#16232d","#ffdfa2");
        const mark=bezel(k,mount,0,0,.03,radius(n)+.115,.029,shine);
        return {wheel,mount,label,mark};
      }));
    }
    const tray=group();
    box(tray,m.walnut,0,0,-.315,3.871,6.858,.417,.157);
    box(tray,m.brass,0,0,-.185,3.684,6.695,.291,.115);
    box(tray,m.leather,0,0,-.132,3.585,6.594,.247,.111);
    let w,h,wide;
    function draw(s,t){
      wide=camera.aspect>1.049;
      h=wide?Math.max(9.28,11.43/camera.aspect):Math.max(13.21,7.48/camera.aspect);
      w=h*camera.aspect;
      const [cx,cy]=plan(wide);
      const j=Math.min(2,s.done),f=s.complete?1.48-s.cooldown:0;
      k.look(v(0,0,h*.94036),v());
      tray.position.set(wide?3.266:0,wide?0:-3.661,0);
      tray.rotation.z=wide?0:Math.PI/2;
      tray.scale.x=wide?1:.777;tray.scale.y=wide?1:1.059;
      dial.position.set(cx,cy,0);
      coating.color.copy(k.color([0x12434a,0x243d67,0x661831][j]));
      racks.forEach((rack,a)=>rack.visible=j===a);
      const turn=s.mode==="menu"&&!reduced?t*.59:s.force*1.32+f*3.41;
      crown.rotation.y=turn*3;
      center.rotation.set(Math.PI/2,turn,0);
      second.rotation.z=-turn*1.257;second.visible=s.complete;
      for(const [n,{frame,edge,id}] of sockets[j].entries()){
        const p=s.slots[n];
        frame.position.set(cx+p.x,cy+p.y,0);
        id.visible=!p.filled;edge.visible=!p.filled;
        edge.material=s.target===n?shine:m.brass;
      }
      spares[j].forEach(({mount,wheel,mark,label},n)=>{
        const p=s.slots.find(p=>p.filled&&p.teeth===s.tray[n]);
        const selected=s.piece===n&&!s.winding;
        const grab=selected?s.drag:null;
        const [x,y]=p?[cx+p.x,cy+p.y]:grab||home(n,s.tray.length,wide);
        mount.position.set(x,y,grab?.424:.089);
        const phase=p?(p.phi+Math.PI)+(18*(p.phi-turn)-Math.PI)/p.teeth:0;
        wheel.rotation.set(Math.PI/2,phase,0);
        mark.visible=selected;label.visible=!p;
      });
    }
    draw.pick=(x,y)=>[(x-.5)*w,(.5-y)*h,wide];
    // The tray is below the watch on phones and to its right on wider screens.
    draw.cursor=(u,v,s,i)=>{
      let x=(u-.5)*portrait[0],y=(.5-v)*portrait[1];
      if(wide&&!s.winding){
        const n=s.tray.length;
        const j=i.held?s.piece:s.tray.findIndex((_,j)=>Math.abs(home(j,n,false)[0]-x)<.8);
        const socket=s.slots.find(p=>p.teeth===s.tray[j]);
        if(!socket)return;
        const [,from]=home(j,n,false),[a,b]=home(j,n,true),[cx,cy]=plan(true);
        const progress=clamp((y-from)/(socket.y+plan(false)[1]-from));
        x=lerp(a,socket.x+cx,progress);y=lerp(b,socket.y+cy,progress);
      }
      return [.5+x/w,.5-y/h,[x,y,wide]];
    };
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*portrait[0]*1.45,(.5-y)*portrait[1]*1.45];
  function flat(c,s){
    const tag=(x,y,r,text,selected)=>{
      c.beginPath();c.arc(x,-y,r,0,Math.PI*2);
      c.fillStyle="#1d292d";c.fill();c.strokeStyle=selected?"#72ffd2":"#ffc762";c.lineWidth=.044;c.stroke();
      c.fillStyle="#ffecd3";c.textAlign="center";c.font="bold .48px sans-serif";c.fillText(text,x,.163-y,1.68*r);
    };
    c.scale(1.45,1.45);
    tag(0,.957,3.02,s.complete?"✓":"");
    s.slots.forEach((p,j)=>tag(p.x,p.y+.957,radius(p.teeth),p.filled?"✓":p.teeth,s.target===j));
    s.tray.forEach((n,j)=>{
      if(!s.used.includes(j))tag(...(s.piece===j&&s.drag||home(j,s.tray.length,false)),radius(n),n,j===s.piece);
    });
  }
  return {init,event,step,hud,build,flat,pickFlat:(x,y)=>[x/1.45,y/1.45,false],limit:90,
    plan,home,portrait,shadows:7,summary:s=>"작동 "+s.done+"대 · 교정 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
