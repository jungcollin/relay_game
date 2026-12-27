"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const places=[0,4,2,5,1,3].map(j=>{
    const angle=j*Math.PI/3;
    return [2.117*Math.sin(angle),2.117*Math.cos(angle),angle];
  });
  function init(){return {x:4.438,y:-1.721,set:false,heat:0,solder:0,perfect:0};}
  const range=s=>[.457+s.done*.016,.747-s.done*.011];
  function place(s,x,y){
    if(s.set)return;
    const [tx,ty]=places[s.done];
    s.x=clamp(x,-4.652,4.667);s.y=clamp(y,-4.25,4.25);
    if(Math.hypot(s.x-tx,s.y-ty)<.673-s.done*.033){
      s.set=true;s.x=tx;s.y=ty;s.solder=0;
      tell(s,"끼움 · 누르고 있다가 떼세요","switch",.488);
    }
  }
  function event(s,i,type){
    if(type==="move")place(s,...(i.hit||[(i.x-.5)*13.42,(.5-i.y)*29.042]));
    if(type!=="up"||!s.set)return;
    if(s.solder<.282){s.solder=0;return;}
    const [a,b]=range(s);
    if(s.heat<a)return fail(s,"납이 굳기 전에 테가 들떴어요");
    if(s.heat>b)return fail(s,"열이 쌓여 유리가 갈라졌어요");
    const error=Math.abs(s.heat-(a+b)/2);
    if(error<.052)s.perfect++;
    s.score+=Math.round(1062-error*3764);s.done++;
    if(s.done===6){s.score+=Math.round((48-s.elapsed)*44);return win(s);}
    s.set=false;s.heat*=.473;s.solder=0;s.x=4.438;s.y=-1.721;
    tell(s,"이음새 고정","ok",.492);
  }
  function step(s,i,dt){
    if(i.ax||i.ay)place(s,s.x+dt*i.ax*4.524,s.y-dt*i.ay*4.524);
    if(s.set&&i.held){
      s.solder+=dt;s.heat+=dt*(.331+s.done*.045);
      if(s.heat>=.868)fail(s,"열이 쌓여 유리가 갈라졌어요");
    }else{
      s.solder=0;s.heat=Math.max(0,s.heat-.098*dt);
    }
  }
  function hud(s){
    const [a,b]=range(s);
    return {label:"색유리",count:s.done+" / 6",metric:"납땜 온도",reading:Math.round(s.heat*380)+" ℃",
      gauge:[s.heat,a,b],hot:s.heat>b,cue:!s.set?"유리를 금빛 테두리까지 끌기":s.heat<a?"누르고 가열":"지금 손 떼기"};
  }
  function build(k){
    k.scene.onAfterRender=prepareCourse;
    const {T,v,main,m,group,mat,metal,box,mesh,path}=k;
    const blue=mat(0x12223e,.297,.279),lead=metal(0x615751),gold=metal(0xfabb53,.262);
    const palette=[0x6acaeb,0xec2561,0x865fff,0xff9e29,0x23dc98,0xda44dd];
    function jewel(color){
      return mat(color,.273,.182,{emissive:k.color(color),emissiveIntensity:.493,envMapIntensity:2.627});
    }
    const jade=jewel(0x309cf6),sun=jewel(0xffad2a),rose=group(main);
    box(rose,m.walnut,0,-4.042,-.546,11.873,.528,2.182,.125);
    for(const d of [-1,1]){
      box(rose,m.walnut,d*4.178,-7.753,-.584,.539,7.373,1.172,.097);
      k.rod(rose,m.walnut,[d*4.178,-6.583,-.537],[d*1.761,-4.219,-.537],.224);
      box(rose,gold,d*4.178,-4.643,-.584,.559,.184,1.197,.032);
      box(rose,m.walnut,d*2.156,-1.856,-.823,.607,4.6,.349,.075);
      box(rose,gold,d*2.156,-3.611,-.823,.663,.249,.382,.034);
    }
    dialPlate(k,rose,0,0,-.353,4.047,.414,blue,120);
    for(const r of [4.115,3.98,3.639,3.514,.781,.614])bezel(k,rose,0,0,-.09,r,r>4?.146:.057,gold);
    for(let j=0;j<54;j++){
      const a=j*Math.PI/27;
      const bead=mesh(rose,j%3?jade:sun,new T.OctahedronGeometry(.199),3.795*Math.sin(a),3.795*Math.cos(a),-.064);
      bead.rotation.z=-a;bead.scale.y=.741;
    }
    mesh(rose,sun,new T.IcosahedronGeometry(.609,0),0,0,.072);
    const blank=new T.MeshBasicMaterial({color:0xffd25b}),tip=new T.MeshBasicMaterial({color:0xff5f14});
    const outline=[[0,-1.36],[.411,-.849],[.746,-.433],[.949,.493],[.741,.964],[.38,1.242],[0,1.383],
      [-.38,1.242],[-.741,.964],[-.949,.493],[-.746,-.433],[-.411,-.849]];
    const frame=new T.Shape(outline.map(p=>new T.Vector2(...p)));
    const cut=new T.ExtrudeGeometry(frame,{depth:.147,bevelSize:.044,bevelThickness:.052,bevelSegments:1});
    const panes=places.map(([x,y,a],j)=>{
      const slot=group(rose,x,y,-.038);slot.rotation.z=-a;
      const line=path(slot,lead,outline.concat([outline[0]]).map(p=>[...p,.082]),.077);
      const pane=group(rose);
      pane.rotation.z=-a;
      const glass=jewel(palette[j]);
      mesh(pane,glass,cut);
      const facet=mesh(pane,glass,new T.OctahedronGeometry(.547),0,.134,.224);
      facet.scale.set(1,1.729,.492);
      for(const d of [-1,1]){
        path(pane,gold,[[0,-1.134,.206],[d*.446,-.283,.223],[d*.514,.247,.241],[0,1.144,.222]],.033);
      }
      bezel(k,pane,0,.126,.48,.138,.026,gold);
      const seam=group(rose);
      seam.rotation.z=-a+Math.PI/6;
      bezel(k,seam,0,2.429,.02,.416,.048,gold);
      dialPlate(k,seam,0,2.429,-.061,.383,.139,jade,12);
      path(seam,lead,[[0,.842,.033],[0,1.767,.035],[.003,2.741,.036],[0,3.487,.035]],.049);
      const lug=k.oval(slot,m.steel,0,1.303,.367,.156,.169,.134);
      return {pane,line,lug};
    });
    const iron=group(main);
    k.rod(iron,lead,[0,0,0],[.744,.866,.354],.089);
    k.rod(iron,gold,[.541,.646,.321],[1.284,1.472,.834],.181);
    k.rod(iron,m.ruby,[1.098,1.302,.63],[2.254,2.566,1.046],.264);
    k.oval(iron,tip,0,0,0,.132);
    const glow=new T.PointLight(0xff7111,1,3.117);main.add(glow);
    let width,height;
    function draw(s,t){
      const idle=s.mode==="menu";
      height=Math.max(13.557,13.42/k.camera.aspect);width=height*k.camera.aspect;
      k.look(v(idle?4.193:0,idle?2.916:0,height/1.06342),v(0,0,0));
      panes.forEach(({pane,line,lug},j)=>{
        const [x,y]=places[j];
        pane.visible=idle||j<=s.done;
        const moving=j===s.done&&!s.set&&!idle;
        pane.position.set(moving?s.x:x,moving?s.y:y,moving?.621:.033);
        pane.rotation.y=moving&&!k.reduced?Math.sin(t*2.875)*.216:0;
        line.material=j===s.done&&!idle?blank:lead;
        lug.visible=idle||j<s.done;
      });
      const [x,y]=places[Math.min(5,s.done)];
      iron.visible=!idle&&s.set;
      iron.position.set(x*1.617,y*1.617,.459);
      glow.position.copy(iron.position);
      glow.intensity=iron.visible?1+s.heat*7.137:0;
      tip.color.setHex(s.heat>.506?0xffed89:0xff6118);
      k.burst(s,v(x,y,.551),.349);
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*13.42/width,.5+(y-.5)*29.042/height];
    draw.pick=(x,y)=>[(x-.5)*width,(.5-y)*height];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*13.42,(.5-y)*29.042];
  function flat(c,s){
    places.forEach(([x,y,a],j)=>{
      c.strokeStyle=j===s.done?"#ffd775":"#738ba8";c.lineWidth=.158;
      c.beginPath();c.ellipse(x,-y,.926,1.321,a,0,Math.PI*2);c.stroke();
      if(j<=s.done){
        c.fillStyle=j===s.done?"#2dd2ef":"#ee5673";
        c.beginPath();c.ellipse(j===s.done?s.x:x,j===s.done?-s.y:-y,.781,1.183,a,0,Math.PI*2);c.fill();
      }
    });
  }
  return {init,event,step,hud,build,flat,places,limit:48,shadows:9,pickFlat:(x,y)=>[x,y],
    summary:s=>"균일한 이음새 "+s.perfect+"곳"};
})();
if(typeof module!=="undefined")module.exports=game;
