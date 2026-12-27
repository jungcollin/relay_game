"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const passages=[[1.49,.763],[-2.136,1.811],[1.393,-1.471],[-1.882,-.723],[2.038,1.356],[-2.798,.628],[.513,-1.512]];
  function gap(n,t){
    n=Math.min(6,n);
    const [x,y]=passages[n];
    const age=t*(1.783+.063*n)+[.16,1.51,2.563,3.379,1.183,5.97,4.091][n];
    const opening=clamp((.591+Math.sin(age))*1.511);
    return {x:x+.273*Math.cos(age*.63),y:y+.22*Math.sin(age*.53),z:18.661+n*17.713,
      open:opening,w:.229+opening*(2.193-.062*n),h:.162+1.589*opening};
  }
  const init=()=>({x:0,y:0,z:0,vx:0,vy:0,speed:0,roll:0,halt:false,near:18.661,wait:0,can:true});
  function step(s,i,dt){
    const dx=i.held&&i.drag?clamp((i.x-i.startX)*5.129,-1,1):i.ax;
    const dy=i.held&&i.drag?clamp((i.startY-i.y)*5.129,-1,1):-i.ay;
    const power=i.held||i.ax||i.ay;
    s.speed=approach(s.speed,power?4.789:.062,power?5.462:5.882);
    s.vx=approach(s.vx,dx*3.684,6.736);
    s.vy=approach(s.vy,dy*3.684,6.736);
    s.x=clamp(s.x+s.vx*dt,-5.393,5.393);s.y=clamp(s.y+s.vy*dt,-3.51,3.85);
    s.roll=-.181*s.vx;s.z+=dt*s.speed;
    const g=gap(s.done,s.elapsed);
    s.near=g.z-s.z;
    const arrival=s.elapsed+Math.max(.01,s.near/4.789)+(4.789-s.speed)*.038;
    const expected=gap(s.done,arrival);
    s.can=expected.open>.592;s.halt=s.near<6.573&&!s.can;
    if(!power&&s.near<6.573)s.wait+=dt;
    if(s.near<=0){
      const w=Math.max(.016,g.w-.392),h=Math.max(.016,g.h-.321);
      const d=Math.max(Math.abs(s.x-g.x)/w,Math.abs(s.y-g.y)/h);
      if(g.open<.312||d>1)return fail(s,g.open<.5?"다시마 문이 닫혔어요":"다시마 잎에 얽혔어요");
      s.done++;s.score+=Math.round(1347-394*d);
      s.halt=false;s.near=17.713;
      tell(s,"통과 · "+s.done+" / 7");
      if(s.done===7)win(s);
    }
  }
  function hud(s){
    const p=gap(s.done,s.elapsed);
    const dx=p.x-s.x,dy=p.y-s.y;
    const cue=s.halt?"위험 · 손을 떼세요":s.near<6.573?(p.open<.613?"곧 열려요 · 전진":"지금 통과"):Math.abs(dx)>1.106?dx>0?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기":
      Math.abs(dy)>.827?dy>0?"위로 헤엄치기":"아래로 헤엄치기":"꾹 눌러 전진";
    return {label:"다시마 문",count:s.done+" / 7",cue,hot:s.halt||s.near<6.573,
      metric:"현재 열린 폭 "+Math.round(p.open*100)+"%",gauge:[p.open,.523,1],reading:Math.ceil(s.near)+" m"};
  }
  function build(k){
    const {T,m,main,group,range,mat,oval,rod,point,v}=k;
    const floor=(x,z)=>-5.973+.591*Math.cos(x*.742+z*.256)+.451*Math.sin(z*.667);
    const basin=reefBasin(k,floor,{green:true,distance:141});
    const {body,swim}=freeDiver(k,0xfbaa1d,false);
    const trail=bubbles(k,49),garden=kelpGarden(k);
    const wall=[];
    for(let j=0;j<137;j++){
      const d=j%2?1:-1,x=d*range(6.601,14.476),z=range(-7,174);
      const glow=garden.plant(main,x,floor(x,z),-z,range(8.172,19.844),range(.834,1.794),j);
      wall.push(glow);
    }
    const red=new T.MeshBasicMaterial({color:0xff2615}),light=new T.MeshBasicMaterial({color:0x71ffe1});
    const gold=mat(0xffaf31,.141,.37);
    const gates=passages.map((_,j)=>{
      const root=group();
      const leaves=[];
      for(const d of [-1,1]){
        for(const horizontal of [false,true]){
          const edge=group(root);
          const h=horizontal?4.886:6.367;
          for(let n=-1;n<=1;n++){
            const a=garden.plant(edge,d*(.976+Math.abs(n)*.213),n*1.03,n*.128,2.669,1.089,Math.abs(n)+j);
            a.rotation.z=-d*1.417;
          }
          for(let n=0;n<3;n++){
            const u=n*1.539*d;
            garden.plant(edge,d*1.274+u,-h*.54,-.619+n*.193,h,1.773,j+n);
          }
          k.path(edge,gold,[[d*.28,-1.183,.193],[d*.067,0,.228],[d*.28,1.183,.193]],.046);
          const lamp=oval(edge,light,0,0,.261,.147,.371,.115);
          oval(edge,m.cream,d*.28,1.193,.197,.094);
          oval(edge,m.cream,d*.28,-1.193,.197,.094);
          if(horizontal)edge.rotation.z=Math.PI/2;
          leaves.push({d,horizontal,edge,lamp});
        }
      }
      return {root,leaves};
    });
    const schools=Array.from({length:9},(_,j)=>{
      const s=shoal(k,main,11,j%2?0xffc35e:0x9ee2e7,2.148);
      s.scale.setScalar(.493);return s;
    });
    return (s,t)=>{
      const menu=s.mode==="menu";
      const x=s.x,z=s.z,y=s.y;
      garden.wave(t);basin(t,x,y,z);
      wall.forEach(b=>b.visible=-b.position.z-z>-13&&-b.position.z-z<58);
      body.position.copy(point(x,y+(menu?.091*Math.sin(t*1.73):0),z));
      body.rotation.set(menu?.144:.392+.089*s.vy,menu?-.242:.136-s.vx*.132,s.roll,"YXZ");
      body.scale.setScalar(1.279);swim(t,menu?.86:.358+s.speed*.187,.784);
      body.updateWorldMatrix(true,false);
      const mouth=body.localToWorld(v(.172,-.123,-.641));
      trail(mouth.x,mouth.y,-mouth.z,t,1+s.speed*.389);
      gates.forEach(({root,leaves},n)=>{
        const g=gap(n,s.elapsed);
        root.visible=n>=s.done&&g.z-s.z<46;
        if(!root.visible)return;
        root.position.copy(point(g.x,g.y,g.z));
        for(const {d,horizontal,edge,lamp} of leaves){
          edge.position.set(horizontal?0:g.w*d,horizontal?g.h*d:0,0);
          lamp.material=s.halt&&n===s.done?red:light;
        }
      });
      schools.forEach((f,j)=>{
        f.position.copy(point(5.916*Math.cos(j+t*.328),2.914*Math.cos(j*4.117),15.271*j+3.187));
        f.rotation.z=.111*Math.sin(t*2.571+j);
      });
      if(menu){
        const r=Math.max(4.671,5.275/k.camera.aspect);
        k.look(point(r*.872,r*.274,r*.446),point(0,.162,-.469),0,46);
      }else k.follow(s,{span:4.197,back:6.11,rise:.239,up:.051,lead:11.33,bank:.061,swing:.483,floor});
      k.burst(s,body.position,.64);
    };
  }
  function flat(c,s){
    const p=gap(s.done,s.elapsed);
    c.translate(-s.x*1.471,s.y*1.471);c.scale(1.471,1.471);
    c.fillStyle="#145732";c.fillRect(-15,-11,30,22);
    c.fillStyle=s.halt?"#de341b":"#58bfb1";c.fillRect(p.x-p.w,-p.y-p.h,2*p.w,2*p.h);
    c.fillStyle="#ffce08";c.beginPath();c.arc(s.x,-s.y,.428,0,Math.PI*2);c.fill();
  }
  return {init,step,hud,build,flat,gap,limit:38,mist:[0x0e796e,13,56],shadows:19,sparks:0x58ffcf,
    summary:s=>"다시마 문 7개 · 감속 "+s.wait.toFixed(1)+"초"};
})();
if(typeof module!=="undefined")module.exports=game;
