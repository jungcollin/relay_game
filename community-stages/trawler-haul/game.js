"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const floor=x=>-9.862+1.482*Math.sin(x*.239-1.4)+.852*Math.cos(x*.52)+.464*Math.sin(x*.729);
  const schools=Array.from({length:12},(_,j)=>{
    const x=7.144+j*8.108;
    return {x,y:floor(x)+2.262+.647*Math.sin(j*1.479)};
  });
  const init=()=>({x:0,y:-6.518,vy:0,depth:-6.518,clearance:2.56,phaseName:"tow",next:0,fill:0,
    tension:.132,lift:0,winch:0,hauling:false});
  function step(s,i,dt){
    if(s.phaseName==="tow"){
      if(i.held&&!i.key)s.depth=clamp(-8-(i.y-.5)*16,-11.923,-3.618);
      else s.depth=clamp(s.depth-i.ay*dt*4.039,-11.923,-3.618);
      s.x+=dt*(2.302+.204*Math.sin(s.elapsed*.714));
      s.vy=approach(s.vy,clamp((s.depth-s.y)*4.352,-4.13,4.13),6.51);
      s.y+=dt*s.vy;
      s.clearance=s.y-1.003-floor(s.x);
      if(s.clearance<.082)return fail(s,"아랫줄이 암초에 걸렸어요");
      const f=schools[s.next];
      if(s.x>=f.x){
        s.next++;
        if(Math.abs(s.y-f.y)<1.051){
          s.fill++;s.score+=Math.round(836-Math.abs(s.y-f.y)*281);
          tell(s,"어군 포획 · "+s.fill+" / 7");
        }else{s.miss++;tell(s,s.y>f.y?"더 깊게 내려요":"조금만 올려요","miss");}
        if(s.fill===7){
          s.phaseName="haul";s.vy=0;s.depth=s.y;
          tell(s,"만선 · 꾹 눌러 양망","ok",1.692);
        }else if(s.next===schools.length)return fail(s,"어군이 그물을 벗어났어요");
      }
    }else{
      s.hauling=i.held;
      s.winch=approach(s.winch,i.held?1:0,6.521);
      const load=.321+.167*Math.sin(s.elapsed*1.867)+.274*s.lift;
      s.tension=clamp(s.tension+dt*(s.winch*load-(1-s.winch)*.721));
      if(s.tension>=1)return fail(s,"줄이 당겨져 그물이 찢어졌어요");
      s.lift=clamp(s.lift+dt*(.162*s.winch-.072*(1-s.winch)));
      s.y=lerp(s.depth,5.465,s.lift);
      if(s.lift>=1){s.done=s.fill;s.score+=2310;win(s);}
    }
  }
  function hud(s){
    if(s.phaseName==="haul")return {label:"양망",count:Math.floor(s.lift*100)+"%",
      cue:s.tension>.75?"잠깐 놓기":"길게 눌러 감기",hot:s.tension>.75,
      metric:"줄 장력",gauge:[s.tension,.24,.74],reading:Math.round(s.tension*100)+"%"};
    const f=schools[s.next]||schools[schools.length-1];
    return {label:"어획량",count:s.fill+" / 7",metric:"해저 간격 "+Math.max(0,s.clearance).toFixed(1)+" m",
      reading:"수심 "+(-s.y).toFixed(1)+" m",gauge:[s.clearance/4,.146,.627],
      hot:s.clearance<.834,cue:s.clearance<.834?"바닥 주의 · 올리기":f.x-s.x<4.366?
        s.y-f.y>.674?"아래로 내리기":f.y-s.y>.674?"위로 올리기":"깊이 유지":"위아래로 끌어 깊이 조절"};
  }
  function build(k){
    k.scene.onAfterRender=prepareCourse;
    const {T,m,main,v,group,path,oval,box,cylinder,mat,ring}=k;
    const bottom=seaBed(k,floor,126),deep=k.texture(seabedMap);
    let sky;
    const sea=swells(k,{chop:.249,gloss:.33});
    const orange=mat(0xf35211,.197,.34);
    const school=schools.map(f=>{
      const node=shoal(k,main,13,0xffac25,1.103);
      node.position.set(f.x,f.y,0);return node;
    });
    const frame=group();
    const twine=new T.LineBasicMaterial({color:0x123439});
    const lines=[];
    function knot(t,r){
      const h=.196+.57*Math.sqrt(1-t)*Math.pow(1-t,2)+.331*Math.exp(-((t-.711)**2)*27)+.25*(1-t);
      return [-t*5.19,h*Math.cos(r),h*Math.sin(r)*1.347];
    }
    for(const d of [-1,1])for(let j=0;j<16;j++)for(let a=0;a<26;a++){
      const angle=n=>j*Math.PI/8+d*n*.212;
      lines.push(...knot(a/26,angle(a)),...knot((a+1)/26,angle(a+1)));
    }
    const net=new T.BufferGeometry();
    net.setAttribute("position",new T.Float32BufferAttribute(lines,3));
    frame.add(new T.LineSegments(net,twine));
    for(const d of [-1,1]){
      path(frame,m.cream,[knot(0,d*1.57),knot(.25,d*1.57),knot(.53,d*1.57),knot(.75,d*1.57),knot(1,d*1.57)],.028);
      const door=box(frame,orange,.103,.031,d*1.353,.543,1.811,.119,.038);door.rotation.z=-.126;
      for(const y of [-.601,.49])box(frame,m.iron,.108,y,d*1.353,.59,.113,.173);
      for(const y of [-.753,.752])k.rod(frame,m.steel,[.135,y,d*1.341],[1.831,.12,d*.917],.026);
      for(let n=1;n<=8;n++){
        const a=n*Math.PI/9+(d<0?Math.PI/2:-Math.PI/2);
        oval(frame,d>0?m.cream:m.ruby,...knot(0,a),.115,.095,.142);
      }
    }
    ring(frame,m.brass,0,0,0,1.01,.053).rotation.z=Math.PI/2;
    const rim=ring(frame,m.cream,0,0,0,1.013,.037);rim.rotation.z=Math.PI/2;rim.scale.x=1.35;
    const bag=shoal(k,frame,36,0xffc649,.801);
    bag.position.x=-3.774;
    const rope=[-1,1].map(d=>mooring(k,m.cream,.034,12));
    const sonar=new T.LineBasicMaterial({color:0xb5ffc4,transparent:true,opacity:.712});
    const sound=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(53*3),3);
    sound.setAttribute("position",p);const ping=new T.Line(sound,sonar);
    ping.frustumCulled=false;main.add(ping);
    const ship=buildHull(k,[[-4.712,1.627,-.953,1.39],[1.598,1.682,-1.274,1.451],
      [3.829,1.186,-.667,1.717],[5.358,.215,-.213,2.158]],{color:0xe44519,accent:0xf7f5dd,deck:m.iron});
    wheelhouse(k,ship,0,1.518,-1.633,2.624);
    const drum=winch(k,ship,0,1.433,2.485,orange);
    for(const d of [-1,1]){
      k.rod(ship,m.iron,[d*1.478,1.315,4.182],[d*1.173,8.395,6.337],.146);
      k.rod(ship,orange,[d*1.478,1.351,1.735],[d*1.173,8.395,6.338],.116);
      railing(k,ship,[[d*1.572,1.517,4.171],[d*1.541,1.514,-1.551],[d*1.136,1.778,-3.708],[d*.213,2.12,-5.074]]);
    }
    k.rod(ship,m.iron,[-1.317,8.395,6.339],[1.317,8.395,6.339],.16);
    return (s,t)=>{
      sky=sky||k.scene.background;
      const up=s.phaseName==="haul"&&s.y>-.578;
      k.scene.background=up?sky:deep;
      const a=k.camera.aspect;
      deep.repeat.set(Math.min(1,a/1.5),Math.min(1,1.5/a));deep.offset.set((1-deep.repeat.x)*.5,.024);
      sea.ocean.visible=ship.visible=up;
      bottom(s.x,s.y,t);
      const turn=clamp(s.lift*1.473);
      frame.position.set(s.x,s.y,0);
      frame.rotation.z=turn*1.108+.044*s.vy+.018*Math.sin(t*1.52);
      bag.visible=s.fill>0;
      bag.scale.set(.82,.724,.778).multiplyScalar(.516+s.fill*.074);
      ship.position.set(s.x+6.357,.13*Math.sin(t*1.531),0);
      ship.rotation.set(0,-Math.PI/2,.051*Math.sin(t*1.379),"YXZ");
      drum.rotation.x=s.lift*32;
      frame.updateWorldMatrix(true,false);ship.updateWorldMatrix(true,false);
      sea.water(s.x+4,0,t);
      for(const [n,d] of [-1,1].entries()){
        const start=frame.localToWorld(v(1.825,.114,d*.917));
        const end=ship.localToWorld(v(d*1.131,8.395,6.337));
        end.x+=up?0:(1-turn)*15.64;
        rope[n].lay(start,end,.362*(1-s.tension));
      }
      school.forEach((fish,j)=>{
        const f=schools[j];
        fish.visible=!up&&j>=s.next;
        fish.position.y=f.y+.097*Math.cos(j*.461+t*4.883);
        fish.rotation.y=.158*Math.sin(t*4.914+j);
      });
      ping.visible=s.phaseName==="tow"&&s.mode!=="menu";
      if(ping.visible){
        for(let j=0;j<53;j++){
          const x=s.x+j*.173;
          p.setXYZ(j,x,floor(x)+.121,.531);
        }
        p.needsUpdate=true;
      }
      k.burst(s,v(s.x,s.y,.157),.429);
      if(up){
        k.look(v(s.x-7.852,5.849,Math.max(12.92,11.087/a)),v(s.x+1.283,3.584,0),0,51);
      }else{
        const focus=s.mode==="menu"?1:0;
        const dist=Math.max(11.04,(15.53-4.167*focus)/a);
        const x=s.x+(k.portrait?.393:1.417)-focus*2.069;
        const y=lerp(-7.993,s.y,clamp(turn+focus));
        k.look(v(x+focus*5.382,y+1.152+2.527*focus,dist),v(x,y,0),0,54);
      }
    };
  }
  function flat(c,s){
    if(s.phaseName==="haul"){
      c.fillStyle="#183454";c.fillRect(-14,-9,28,18);
      c.fillStyle="#e49e30";c.fillRect(-3.4,-5.611,6.8,1.3);
      c.translate(0,5-s.lift*8.6);
    }else{
      c.fillStyle="#205464";
      c.beginPath();c.moveTo(-13,13);
      for(let x=-13;x<=13;x+=.12)c.lineTo(x,-floor(s.x+x)-8);
      c.lineTo(13,13);c.fill();
      c.fillStyle="#ffb02c";
      for(const f of schools.slice(s.next))c.fillRect(f.x-s.x-.692,-f.y-8-.481,1.39,.962);
      c.translate(0,-s.y-8);
    }
    c.strokeStyle="#fff";c.lineWidth=.17;
    c.beginPath();c.moveTo(0,-1);c.lineTo(-5,0);c.lineTo(0,1);c.stroke();
    c.fillStyle="#ed312a";c.fillRect(-.11,-1,.22,2);
  }
  return {init,prepare:"위아래로 끌어 그물을 물고기에 맞추세요",step,hud,build,flat,floor,schools,limit:69,shadows:16,mist:[0x318faa,18,61],
    summary:s=>"어군 7무리 · 놓친 무리 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
