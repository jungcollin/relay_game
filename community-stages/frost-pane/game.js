"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const points=[];
  for(let j=0;j<8;j++){
    for(const [a,r] of [[0,3.227],[.179,1.864],[.393,2.297],[.606,1.864]]){
      const angle=j*Math.PI/4+a;
      points.push([r*Math.sin(angle),r*Math.cos(angle)]);
    }
  }
  const flakes=[];
  for(let j=0;j<points.length;j++){
    const a=points[j],b=points[(j+1)%points.length];
    const n=Math.ceil(17*Math.hypot(a[0]-b[0],a[1]-b[1]));
    for(let l=0;l<n;l++)flakes.push([lerp(a[0],b[0],l/n),lerp(a[1],b[1],l/n)]);
  }
  const init=()=>({x:0,y:3.226,tx:0,ty:3.226,stress:0,parts:flakes.map(()=>0),cracks:[],strokes:[],
    cleared:0,writing:false,sound:0});
  function event(s,i,type){
    if(i.key||type==="up")return;
    [s.tx,s.ty]=i.hit??[(i.x-.5)*9.316,(.5-i.y)*20.161];
    if(type==="down"){s.x=s.tx;s.y=s.ty;s.stress=0;}
  }
  function step(s,i,dt){
    const speed=i.ax&&i.ay?1.819:2.574;
    s.tx=clamp(s.tx+i.ax*speed*dt,-3.837,3.837);
    s.ty=clamp(s.ty-i.ay*speed*dt,-3.837,3.837);
    const dx=s.tx-s.x,dy=s.ty-s.y;
    const d=Math.hypot(dx,dy),u=Math.min(dt*24,dt*9.167/(d||1));
    s.x+=dx*u;s.y+=dy*u;
    s.writing=i.held&&!s.cooldown;
    s.stress=clamp(s.stress+(s.writing?Math.min(9.167,d*24)-3.554:-5.83)*dt);
    if(!s.writing)return;
    if(s.stress>=1){
      s.cracks.push([s.x,s.y]);s.stress=0;s.cooldown=.681;
      if(++s.miss===3)return fail(s,"유리에 세 번째 금이 갔어요");
      tell(s,"천천히 닦기 · 균열 "+s.miss+"/3","miss",.687);return;
    }
    const last=s.strokes.at(-1);
    if(!last||Math.hypot(last[0]-s.x,last[1]-s.y)>.092)s.strokes.push([s.x,s.y]);
    for(let j=0;j<flakes.length;j++){
      if(s.parts[j]>=1)continue;
      const a=flakes[j],d2=(s.x-a[0])**2+(s.y-a[1])**2;
      if(d2>.182)continue;
      s.parts[j]+=dt*6.93*(1-d2/.182);
      if(s.parts[j]>=1)s.cleared++;
    }
    s.done=Math.floor(s.cleared/flakes.length*100);
    s.score=s.cleared*17;
    if(s.done>=80)return win(s);
    if(s.done>=s.sound+10){s.sound+=10;s.feedback="slide";}
  }
  function hud(s){
    return {label:"눈꽃 복원",count:s.done+"%",metric:"압력",reading:"균열 "+s.miss+"/3",gauge:[s.stress,0,.63],
      cue:s.stress>.517?"손을 잠깐 떼세요":s.done<3?"점선을 따라 천천히 문지르세요":"목표 80% · 남은 "+(80-s.done)+"%",hot:s.stress>.517};
  }
  function build(k){
    const {T,v,main,m,mat,group,box,cylinder,oval,ring,lathe,mesh,range}=k;
    const stain=k.timber(0x7b391c),dark=k.timber(0x391609);
    const frame=group(),mask=document.createElement("canvas");mask.width=mask.height=512;
    const c=mask.getContext("2d"),alphaMap=new T.CanvasTexture(mask);
    alphaMap.generateMipmaps=false;alphaMap.minFilter=T.LinearFilter;
    const frost=k.texture(floeMap);
    const glass=mat(0xacd6ec,.18,.764,{map:frost,bumpMap:frost,bumpScale:.128,alphaMap,transparent:true,
      opacity:.958,depthWrite:false,emissive:0x172b3e});
    mesh(frame,glass,new T.PlaneGeometry(8,8));
    const stripe=mat(0xffdb86,.634,.327);
    const line=new T.MeshBasicMaterial({color:0xf7ffff});
    const amber=new T.MeshBasicMaterial({color:0xffa222});
    const smoke=spindrift(k,519);
    for(let j=0;j<4;j++){
      const rail=group(frame);
      rail.rotation.z=j*1.571;
      box(rail,dark,0,4.581,-.19,17,1.254,.607);
      box(rail,stain,0,4.304,.031,8.849,.637,.458,.084);
      box(rail,m.wood,0,4.164,.237,8.711,.252,.163,.045);
      box(rail,m.brass,0,4.006,.143,8.136,.063,.107);
      for(let i=0;i<24;i++)box(rail,i%2?dark:m.walnut,-4.381+i*.371,4.432,.248,.156,.154,.047).rotation.z=.785;
      const fixed=group(rail,-3.827,3.826,.172);
      for(let n=0;n<3;n++){
        const latch=group(fixed);
        latch.rotation.z=.335-.785*n;
        box(latch,m.brass,.034,0,.027,.788,.095,.076,.029);
      }
      oval(fixed,m.bronze,0,0,.085,.214,.214,.093);
      oval(fixed,stripe,0,0,.164,.121,.121,.054);
    }
    box(main,stain,0,-4.459,.432,10.426,.216,2.131,.077);
    batchRigid(frame);
    const wall=group();
    for(let j=-11;j<=11;j++){
      const y=j*1.046;
      if(Math.abs(j)>4)box(wall,j%3?dark:m.walnut,0,y,-.217,45,1.046,.429,.066);
      else for(const d of [-1,1])box(wall,j%3?dark:m.walnut,d*13.163,y,-.217,17.469,1.046,.429,.066);
    }
    const pine=mat(0x1e5337);
    for(const d of [-1,1]){
      box(wall,m.wood,6.843*d,0,.097,.493,26,.708,.051);
      const root=group(wall,d*5.613,.483,.422);
      cylinder(root,m.brass,0,-.312,0,.021,14);
      for(let l=0;l<15;l++){
        const y=4.575-.729*l;
        const trim=group(root,0,y,0);
        trim.rotation.z=d*Math.sin(l)*.354;
        for(let n=0;n<6;n++){
          const sprig=oval(trim,pine,range(-.157,.157),range(-.132,.146),range(-.131,.114),.092,.361,.083);
          sprig.rotation.z=range(-.872,.973);
        }
        oval(trim,l%2?stripe:m.ruby,d*.218,-.139,.139,.163);
        oval(trim,amber,-d*.174,-.068,.113,.083);
      }
    }
    batchRigid(wall,{small:true});
    const wax=mat(0xfee0b6,.03,.721,{emissive:0x4f2209});
    const lamps=[];
    const wick=mat(0xfff3d3,.18,.31,{emissive:0xff5807});
    for(const [x,h,z] of [[-3.753,1.629,.916],[-3.114,.741,1.163],[3.561,1.168,1.214]]){
      const lit=group(main,x,-4.291,z);
      lathe(lit,m.brass,0,0,0,[[0,0],[.351,0],[.394,.063],[.317,.094],[.247,.192],[.246,.34],[.207,.387],[0,.388]]);
      cylinder(lit,wax,0,.351+h*.5,0,.193,h);
      cylinder(lit,m.coal,0,h+.398,0,.018,.169);
      lamps.push(oval(lit,wick,0,h+.564,0,.072,.186,.072));
      const light=new T.PointLight(0xff9e36,2.882,6.183);
      light.position.set(0,h+.662,.081);lit.add(light);
    }
    const chips=[];
    for(let j=0;j<flakes.length;j+=4){
      const [x,y]=flakes[j],next=flakes[(j+3)%flakes.length];
      const node=box(frame,line,x,y,.048,.125,.068,.021,.01);
      node.rotation.z=Math.atan2(next[1]-y,next[0]-x);
      chips.push(node);
    }
    const pointer=group();
    const cursor=ring(pointer,line,0,0,0,.391,.032);cursor.rotation.x=0;
    const cracks=Array.from({length:3},()=>{
      const parent=group(frame);parent.rotation.x=Math.PI/2;
      const damage=iceFractures(k,parent,10,.016,1.243,0x182a4e);damage(1);
      const shine=iceFractures(k,parent,7,.057,.812,0xf6fbff);shine(1);
      return parent;
    });
    let index=0,run=null,span=20.16;
    const wipe=(x,y,r)=>{
      const u=256+x*64,v=256-y*64;
      const brush=c.createRadialGradient(u,v,.19*r,u,v,r);
      brush.addColorStop(0,"black");brush.addColorStop(1,"transparent");
      c.fillStyle=brush;c.fillRect(u-r,v-r,2*r,2*r);
    };
    function draw(s,t,i,ending){
      const menu=s.mode==="menu";
      if(run!==s){
        run=s;index=0;c.fillStyle="white";c.fillRect(0,0,512,512);
        if(menu)for(let j=0;j<flakes.length*.622;j+=6)wipe(...flakes[j],49);
        else for(let j=0;j<flakes.length;j+=6)wipe(...flakes[j],6);
        alphaMap.needsUpdate=true;
      }
      if(index<s.strokes.length){
        while(index<s.strokes.length)wipe(...s.strokes[index++],31);
        alphaMap.needsUpdate=true;
      }
      chips.forEach((n,j)=>{
        const done=menu?j<chips.length*.622:s.parts[j*4]>=1;
        n.material=done?amber:line;
        n.scale.x=done?1.884:1;
      });
      const open=s.mode==="cleared"?clamp(ending*1.768):0;
      glass.opacity=.959*(1-open);
      pointer.visible=s.mode==="running";
      pointer.position.set(s.x,s.y,.154);
      cursor.material=s.stress>.483?amber:line;
      cracks.forEach((n,j)=>{
        n.visible=j<s.miss;
        if(n.visible)n.position.set(...s.cracks[j],.113);
      });
      smoke(t,0,0,12);
      lamps.forEach((l,j)=>{
        l.rotation.z=k.reduced?0:.19*Math.sin(t*8+j);
        l.scale.y=.175+(k.reduced?0:.048*Math.sin(t*12.48+j));
      });
      span=Math.max(12.139,9.316/k.camera.aspect);
      const z=span/(2*Math.tan(Math.PI/8));
      if(menu)k.look(v(-3.364,1.631,k.portrait?18.13:11.127),v(-.724,0,0),0,44);
      else k.look(v(0,0,z),v(),0,45);
      if(s.miss&&s.impact)k.burst(s,v(...s.cracks.at(-1),.28),.347);
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*9.316/(span*k.camera.aspect),.5+(y-.5)*20.161/span];
    draw.pick=(x,y)=>[(x-.5)*span*k.camera.aspect,(.5-y)*span];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*9.316,(.5-y)*20.161];
  function flat(c,s){
    c.fillStyle="#537994";c.fillRect(-5,-5,10,10);
    flakes.forEach(([x,y],j)=>{c.fillStyle=s.parts[j]>=1?"orange":"white";c.fillRect(x,-y,.138,.136);});
    c.beginPath();c.arc(s.x,-s.y,.411,0,7);c.strokeStyle="yellow";c.lineWidth=.076;c.stroke();
  }
  return {init,step,event,hud,build,flat,flakes,limit:38,night:true,shadows:6,pickFlat:(x,y)=>[x,y],
    summary:s=>"눈꽃 "+s.done+"% · 균열 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
