"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const routes=["RUL","DRD","ULUR","RDRU","URDL","LULD","DRULU","RURDL","ULDRU","DRULD"];
  const origins=[[-2,0],[0,1],[-1,-1],[0,1],[-1,0],[2,0],[-1,0],[-1,-1],[1,-1],[1,1]];
  const directions={U:[0,1],R:[1,0],D:[0,-1],L:[-1,0]};
  const glyph={U:"↑",R:"→",D:"↓",L:"←"};
  const paths=routes.map((route,n)=>{
    const list=[origins[n]];
    for(const p of route){
      const [x,y]=list[list.length-1],[a,b]=directions[p];list.push([x+a,y+b]);
    }
    return list;
  });
  const init=()=>({node:0,angle:0,rise:0,sway:0,hold:false,tying:false,stress:0,x:0,y:0,stitches:0});
  function knot(s,n=s.node){
    const [u,w]=paths[Math.min(9,s.done)][Math.max(0,n)];
    return {x:u*Math.cos(s.angle)-w*Math.sin(s.angle)+s.sway,y:w*Math.cos(s.angle)+u*Math.sin(s.angle)+s.rise};
  }
  function rip(s){
    s.miss++;s.node=0;s.hold=s.tying=false;s.stress=0;s.cooldown=.49;
    tell(s,"실이 풀렸어요","miss");
    if(s.miss===3)fail(s,"그물코가 더 찢어졌어요");
  }
  function stitch(s){
    s.stitches++;s.score+=116;
    if(s.node===routes[s.done].length){s.tying=true;s.hold=false;}
    else s.node++;
    s.feedback="switch";
  }
  function tie(s){
    s.done++;s.score+=324;s.node=0;s.tying=false;s.hold=false;s.stress=0;s.cooldown=.907;
    tell(s,"매듭 완성 · "+s.done+" / 10","ok",.811);
    if(s.done===10)win(s);
  }
  function event(s,i,type){
    if(s.cooldown)return;
    if(type==="key"){
      if(s.tying)return;
      const key={ArrowUp:"U",ArrowDown:"D",ArrowLeft:"L",ArrowRight:"R",KeyW:"U",KeyS:"D",KeyA:"L",KeyD:"R"}[i.code];
      if(!key)return;
      if(s.node===0)stitch(s);
      if(key===routes[s.done][s.node-1])stitch(s);
      else rip(s);
      return;
    }
    if(i.key){
      if(type==="down"&&s.tying)tie(s);
      return;
    }
    if(type==="down"||type==="move"){
      s.x=i.hit?.x??(i.x-.5)*6.066;
      s.y=i.hit?.y??(.5-i.y)*13.128;
      const p=knot(s),d=Math.hypot(s.x-p.x,s.y-p.y);
      if(type==="down"){
        if(s.tying){
          if(d<.548)tie(s);
        }else if(s.node===0&&d<.533){
          s.hold=true;stitch(s);
        }else if(s.node===0)tell(s,"노란 고리부터 시작","switch",.509);
      }else if(s.hold&&d<.374){
        stitch(s);
      }
    }
    if(type==="up"&&s.hold)rip(s);
  }
  function step(s,i,dt){
    s.angle=(.093+.012*s.done)*Math.sin(s.elapsed*1.763);
    s.rise=.183*Math.sin(s.elapsed*2.327);
    s.sway=.164*Math.sin(s.elapsed*1.318);
    if(s.hold&&!i.held){s.node=0;s.hold=false;s.stress=0;}
    if(!s.hold)return;
    const a=knot(s,s.node-1),b=knot(s);
    const along=clamp((s.x-a.x)*(b.x-a.x)+(s.y-a.y)*(b.y-a.y));
    const away=Math.hypot(s.x-lerp(a.x,b.x,along),s.y-lerp(a.y,b.y,along));
    s.stress=clamp(s.stress+dt*(away>.539?3.172:-2.946));
    if(s.stress===1)rip(s);
  }
  function hud(s){
    const next=routes[s.done]?.[Math.max(0,s.node-1)]||"U";
    const cue=s.tying?"손을 떼고 초록 고리 탭":s.stress>.413?"실이 당겨져요":s.node?
      glyph[next]+"  다음 고리까지 끌기":"노란 고리에서 끌기  "+glyph[next];
    return {count:s.done+" / 10",label:"수선",cue:s.cooldown?"":cue,hot:s.tying||s.stress>.413,
      metric:s.tying?"매듭 짓기":"장력",gauge:[s.stress],reading:"손상 "+s.miss+" / 3"};
  }
  function build(k){
    const {T,m,main,v,mat,group,rod,ring,path,box,oval,cylinder}=k;
    const sea=swells(k,{hue:0x09547c,chop:.236,gloss:.281});
    const yarn=mat(0x285154,.05,.69),cedar=k.timber(0x88411d),varnish=k.timber(0xd59953);
    const deck=group(main,0,0,0);
    for(let j=-7;j<=7;j++)box(deck,j%3?cedar:varnish,j*.492,.715,0,.482,.223,5.387);
    box(deck,m.enamel,0,.256,0,7.294,.768,5.456);
    box(deck,m.cream,0,.511,0,7.308,.117,5.471);
    for(const d of [-1,1]){
      railing(k,deck,[[d*3.435,.871,2.503],[d*3.431,.863,-2.543],[d*.077,.879,-2.542]],.829,m.cream);
      ring(deck,m.ruby,d*2.549,1.392,-2.47,.491,.129).rotation.x=0;
    }
    const spool=group(deck,1.828,.88,.563);
    cylinder(spool,cedar,0,.302,0,.262,.64);
    for(let i=0;i<9;i++)ring(spool,m.cream,0,i*.054+.088,0,.289,.032);
    const frame=group();
    for(const d of [-1,1]){
      rod(frame,cedar,[d*2.643,-3.116,-.169],[d*2.643,2.139,-.169],.102);
      ring(frame,m.brass,d*2.643,1.871,-.169,.112,.027);
      rod(frame,cedar,[-2.83,d*1.794,-.159],[2.83,d*1.794,-.159],.084);
      for(let n=-4;n<=4;n++)oval(frame,n%2?m.cream:m.ruby,n*.597,d*1.807,-.135,.18,.145,.115);
    }
    const ropes=[];
    for(let u=-5;u<=5;u++)for(let w=-3;w<=3;w++){
      for(const [x,y] of [[u+1,w],[u,w+1]]){
        if(x>5||y>3)continue;
        const seg=rod(frame,yarn,[u*.5,w*.5,0],[x*.5,y*.5,0],.021);
        ropes.push({seg,x:(u+x)*.25,y:(w+y)*.25});
      }
      if(u%2===0&&w%2===0)oval(frame,yarn,u*.5,w*.5,0,.057);
      if(Math.abs(u)===5)rod(frame,m.cream,[u*.5,w*.5,0],[Math.sign(u)*2.649,w*.514,-.176],.021);
      if(Math.abs(w)===3)rod(frame,m.cream,[u*.5,w*.5,0],[u*.511,Math.sign(w)*1.789,-.14],.021);
    }
    const amber=new T.MeshBasicMaterial({color:0xffcf37}),green=new T.MeshBasicMaterial({color:0x21ffad});
    const thread=new T.MeshBasicMaterial({color:0xf44821}),navy=new T.MeshBasicMaterial({color:0x132330});
    const start=group(frame),head=group(frame);
    ring(start,navy,0,0,.137,.273,.086).rotation.x=0;
    const loop=ring(start,amber,0,0,.202,.269,.059);loop.rotation.x=0;
    const tip=oval(start,amber,0,0,.214,.092);
    box(head,navy,-.08,0,.157,.562,.162,.027,.037);
    box(head,amber,-.098,0,.189,.457,.069,.041);
    for(const d of [-1,1]){
      rod(head,navy,[.048,d*.147,.166],[.254,0,.17],.079);
      rod(head,amber,[.041,d*.152,.219],[.267,0,.221],.042);
    }
    const trace=paths.map(nodes=>nodes.slice(1).map(([x,y],j)=>
      rod(frame,thread,[...nodes[j],.049],[x,y,.049],.058)));
    const shuttle=group(frame);
    for(const d of [-1,1])path(shuttle,varnish,[[d*.115,-.446,0],[d*.124,.161,0],[0,.474,0]],.047);
    for(let j=0;j<9;j++)box(shuttle,m.cream,0,-.26+.047*j,0,.271,.041,.114,.015);
    box(shuttle,m.brass,0,-.422,0,.297,.048,.09);
    const strand=mooring(k,thread,.043,7);
    const render=(s,t)=>{
      sea.water(0,0,t);
      frame.position.set(s.sway,3.583+s.rise,0);frame.rotation.z=s.angle;
      deck.rotation.z=s.angle*.712;
      const n=Math.min(9,s.done),list=paths[n],index=Math.min(s.node,list.length-1);
      const [x,y]=list[index];start.position.set(x,y,0);
      loop.material=tip.material=s.tying?green:amber;
      const [tx,ty]=list[Math.min(list.length-1,index+1)];
      const [px,py]=s.node?list[index-1]:[x,y];
      const [ax,ay]=s.node?[x,y]:[tx,ty];
      head.visible=!s.tying;
      head.position.set((px+ax)*.5,(py+ay)*.5,0);head.rotation.z=Math.atan2(ay-py,ax-px);
      for(const r of ropes)r.seg.visible=!list.some(([u,w],i)=>i&&
        Math.hypot((u+list[i-1][0])*.5-r.x,(w+list[i-1][1])*.5-r.y)<.319);
      trace.forEach((row,j)=>row.forEach((l,u)=>{
        l.visible=j===n&&(s.tying||u<s.node-1);l.material=s.tying?green:thread;
      }));
      frame.updateWorldMatrix(true,false);
      const slot=s.hold?frame.worldToLocal(v(s.x,3.583+s.y,0)):v(px+(px>0?.383:-.383),py-.361,0);
      shuttle.position.set(slot.x,slot.y,.301);shuttle.rotation.z=-.663;
      strand.obj.visible=s.hold;
      if(s.hold)strand.lay(frame.localToWorld(v(px,py,.068)),frame.localToWorld(v(slot.x,slot.y,.21)),.047);
      const h=Math.max(6.873,6.066/k.camera.aspect);
      k.look(v(0,3.583,h),v(0,3.583,0),0,53.1301);
      k.burst(s,frame.localToWorld(v(x,y,.195)),.181);
    };
    render.cursor=(x,y)=>{
      const h=Math.max(6.873,6.066/k.camera.aspect);
      return [.5+(x-.5)*6.066/(h*k.camera.aspect),.5+(y-.5)*13.128/h];
    };
    render.pick=(x,y)=>{
      const h=Math.max(6.873,6.066/k.camera.aspect);
      return {x:(x-.5)*h*k.camera.aspect,y:(.5-y)*h};
    };
    return render;
  }
  flat.cursor=(x,y)=>[(x-.5)*6.066*3,(.5-y)*13.128*3];
  function flat(c,s){
    const nodes=paths[Math.min(9,s.done)];
    c.save();c.translate(s.sway*3,-s.rise*3);c.rotate(-s.angle);c.scale(3,-3);
    c.fillStyle="#144050";c.fillRect(-2.86,-1.724,5.72,3.448);
    c.strokeStyle="#83c6bf";c.lineWidth=.02;
    for(let j=-2;j<2;j++)for(let u=-1;u<1;u++)c.strokeRect(j,u,1,1);
    c.lineWidth=.077;c.strokeStyle="#f86b23";
    c.beginPath();for(const [x,y] of nodes.slice(0,s.node+1))c.lineTo(x,y);c.stroke();
    c.strokeStyle=s.tying?"#00ff9b":"#ffcb41";c.beginPath();c.arc(...nodes[s.node],.271,0,Math.PI*2);c.stroke();
    c.restore();
  }
  return {init,step,hud,event,build,flat,knot,pickFlat:(x,y)=>({x:x/3,y:y/3}),limit:83,shadows:8,
    summary:s=>"그물코 10곳 · 손상 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
