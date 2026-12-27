"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const shafts=[[-3.383,-.77,8],[-2.326,1.785,10],[0,3.136,12],[2.326,1.785,10],[3.383,-.77,8]];
  const queue=[10,8,12,10,8];
  const tau=2*Math.PI,flight=.558;
  const period=j=>5.92-j*.361;
  const phase=(j,t)=>(t/period(j)+[.11,.768,.36,.456,.744][j])%1;
  const width=j=>.132-.013*j;
  const release=(j,t)=>Math.abs(phase(j,t+flight)-.5)<=width(j);
  function init(){return {pick:1,used:[],shot:null,flash:[0,0],perfect:0};}
  function target(x,y){
    return shafts.findIndex(([u,v])=>Math.hypot(u-x,v-y)<1.284);
  }
  function event(s,i,type){
    if(s.shot||s.cooldown)return;
    if(type==="key"){
      const d=i.ax||i.ay;
      if(d)s.pick=((s.pick<0?2:s.pick)+d+5)%5;
      return;
    }
    if(!i.key){
      const [x,y]=i.hit||[(i.x-.5)*9.843,(.5-i.y)*9.843*844/390];
      s.pick=target(x,y);
      s.flash=[x,y];
    }
    if(type==="up"){
      const [x,y]=shafts[s.pick]||s.flash;
      s.shot={x,y,j:s.pick,born:s.elapsed};s.feedback="slide";
    }
  }
  function step(s,i){
    const shot=s.shot;
    if(!shot||s.elapsed-shot.born<flight)return;
    const {j,x,y,born}=shot;
    s.flash=[x,y];s.shot=null;s.cooldown=.483;
    const message=j<0?"축을 조준하세요":s.used.includes(j)?"이미 장착된 축":shafts[j][2]!==queue[s.done]?"톱니 수가 달라요":
      !release(j,born)?"박자가 어긋났어요":"";
    if(message){
      s.miss++;tell(s,message,"miss");
      if(s.miss===4)fail(s,"톱니가 걸려 시계탑이 잠겼어요");
    }else{
      const exact=Math.abs(phase(j,born+flight)-.5)<.037;
      if(exact)s.perfect++;
      s.score+=exact?830:530;
      s.used.push(j);s.done++;tell(s,exact?"정중앙 +830":"맞물림 +530","hit");
      if(s.done===5){s.score+=Math.ceil((36-s.elapsed)*19);win(s);}
    }
  }
  function hud(s,i){
    const j=s.pick,teeth=queue[s.done],aim=j>=0&&!s.used.includes(j)&&shafts[j][2]===teeth;
    return {label:"맞물림",count:s.done+" / 5",metric:"장전 "+teeth+"T",reading:"걸림 "+s.miss+" / 4",
      gauge:j<0?[0]:[phase(j,s.elapsed+flight),.5-width(j),.5+width(j)],
      cue:s.shot?"발사":!i?.held?teeth+"T 축을 길게 누르세요":!aim?teeth+"T 축으로 끌어가세요":release(j,s.elapsed)?"지금 놓으세요":"흰 점이 초록에 올 때 놓기",hot:!!i?.held&&aim&&release(j,s.elapsed)};
  }
  function build(k){
    const {T,m,group,v,box,main,rod,metal,camera,oval}=k;
    const gold=metal(0xffca67,.224),mint=new T.MeshBasicMaterial({color:0x5bfcc3});
    const ivory=new T.MeshBasicMaterial({color:0xfffcea});
    const rims=shafts.map(([x,y,n],j)=>{
      const pivot=group(main,x,y,0);
      if(j){
        const [a,b]=shafts[j-1];
        rod(main,m.iron,[x,y,-1.079],[a,b,-1.079],.308);
        rod(main,gold,[x,y,-.83],[a,b,-.83],.112);
      }
      dialPlate(k,pivot,0,0,-1,1.185,.826,m.bronze);
      dialPlate(k,pivot,0,0,-.45,1.117,.513,m.enamel);
      bezel(k,pivot,0,0,-.172,1.11,.094,m.brass);
      const circle=bezel(k,pivot,0,0,-.068,1.07,.061,m.bronze);
      const guard=bezel(k,pivot,0,0,-.037,1.07,.094,mint,tau*width(j)*2);
      guard.rotation.z=Math.PI/2-width(j)*tau;
      const spinner=cogwheel(k,pivot,.919,n*2,m.iron);
      spinner.position.z=-.114;
      const marker=group(pivot);
      dialPlate(k,marker,0,0,.09,.194,.043,m.coal,24);
      dialPlate(k,marker,0,0,.12,.134,.029,ivory,24);
      const cap=inscription(k,pivot,0,0,.112,.455,n+"T");
      const gear=cogwheel(k,pivot,n*.074,n,gold,.148);
      return {spinner,gear,marker,guard,cap,circle};
    });
    for(const d of [-1,1]){
      const post=group(main,3.383*d,-.77,-1.1);
      k.cylinder(post,m.iron,0,-5.84,0,.31,11.68);
      for(const offset of [-.312,.312])k.cylinder(post,m.brass,offset,-5.84,0,.081,11.68);
      for(let a=1;a<10;a+=1.84)k.cylinder(post,m.bronze,0,-a,0,.469,.21);
    }
    const gun=group(main,0,-3.501,2.467);
    const feeder=group(gun);
    for(const d of [-1,1]){
      box(feeder,m.bronze,.914*d,-.684,0,.307,2.37,.431,.094);
      box(feeder,m.brass,.815*d,-1.501,0,.078,3.981,.21);
      box(feeder,m.wood,.591*d,-4.319,.03,.676,6.79,.406,.115);
    }
    dialPlate(k,gun,0,0,-.343,1.03,.418,m.iron);
    bezel(k,gun,0,0,-.201,.973,.111,m.brass);
    const ammo=[8,10,12].map(n=>{
      const hub=group(),gear=cogwheel(k,hub,n*.074,n,gold,.148);
      const label=inscription(k,hub,0,0,.162,.411,n+"T","#1c2733","#fff1bb");
      return {hub,gear,label};
    });
    const dots=Array.from({length:10},()=>oval(main,ivory,0,0,0,.049));
    let w,h;
    function draw(s,t){
      h=Math.max(13.386,9.843/camera.aspect);
      w=h*camera.aspect;
      k.look(v(0,0,h*.94036),v());
      const clock=s.mode==="menu"&&!k.reduced?t:s.elapsed;
      rims.forEach(({spinner,marker,gear,guard,cap,circle},j)=>{
        const used=s.used.includes(j);
        const a=(phase(j,clock+flight)-.5)*tau;
        const b=phase(j,clock)*tau;
        spinner.rotation.set(Math.PI/2,-b,0);
        gear.rotation.set(Math.PI/2,b*2,0);
        marker.position.set(Math.sin(a)*1.071,Math.cos(a)*1.071,.072);
        circle.material=used?mint:j===s.pick?ivory:m.bronze;
        guard.visible=cap.visible=marker.visible=!used;
        gear.visible=used;
      });
      const [u,q]=shafts[s.pick]||s.flash;
      const x=s.shot?.x??u,y=s.shot?.y??q;
      const arc=(p)=>v(p*x,lerp(gun.position.y,y,p)+p*(1-p)*3.347,gun.position.z*(1-p));
      feeder.rotation.z=-Math.atan2(x,y-gun.position.y)*.761;
      const fly=s.shot?clamp((s.elapsed-s.shot.born)/flight):0;
      dots.forEach((dot,j)=>{
        dot.visible=!s.shot&&!s.cooldown&&s.pick>=0&&!s.used.includes(s.pick);
        dot.position.copy(arc(.133+j*.064));dot.material=release(s.pick,clock)?mint:ivory;
      });
      ammo.forEach(({hub,gear,label},j)=>{
        hub.visible=queue[s.done]===8+2*j&&s.cooldown<.221;
        hub.position.copy(arc(fly));hub.position.y-=s.cooldown*2.31;
        gear.rotation.set(Math.PI/2,fly*8,0);
        label.visible=fly<.183;
      });
      k.burst(s,v(...s.flash,.147),.63);
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*9.843/w,.5+(y-.5)*9.843*844/390/h];
    draw.pick=(x,y)=>[(x-.5)*w,(.5-y)*h];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*9.843*1.41,(.5-y)*9.843*844/390*1.41];
  function flat(c,s){
    c.scale(1.41,1.41);
    shafts.concat([[0,-3.5,queue[s.done]]]).forEach(([x,y,n],j)=>{
      const used=s.used.includes(j);
      c.beginPath();c.arc(x,-y,1,0,tau);c.fillStyle="#132638";c.fill();
      c.strokeStyle=used?"#62ffdc":s.pick===j?"#fff":"#fac757";c.lineWidth=.132;c.stroke();
      c.fillStyle="#fff";c.textAlign="center";c.font="bold .55px system-ui";c.fillText(used?"✓":n+"T",x,.221-y);
      if(!used&&j<5){
        const a=tau*phase(j,s.elapsed+flight);
        c.beginPath();c.arc(x,-y,1,tau*(.75-width(j)),tau*(.75+width(j)));c.strokeStyle="#3bfdb6";c.stroke();
        c.beginPath();c.arc(x-Math.sin(a),-y+Math.cos(a),.134,0,tau);c.fill();
      }
    });
  }
  return {init,event,step,hud,build,flat,shafts,phase,flight,pickFlat:(x,y)=>[x/1.41,y/1.41],limit:36,
    shadows:8,summary:s=>"맞물림 "+s.done+"개 · 정중앙 "+s.perfect+"개 · 걸림 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
