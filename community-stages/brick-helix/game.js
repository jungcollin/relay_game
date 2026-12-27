"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const header=n=>[0,4,7,10,11].includes(n);
  const span=Math.PI/6;
  function piece(n){
    const aim=(n%3===1||n===5?-1:1)*(1.126+.377*Math.cos(n*4.742));
    return {x:aim,y:1.053,aim,height:1.053,v:0,vy:0,stable:0,dry:0,error:2,band:header(n)?.132:.195};
  }
  function init(){return {...piece(0),crack:0,list:0,marks:[],turn:0,exact:0};}
  function event(s,i,type){
    if(s.cooldown||s.done===12)return;
    if(type==="move"&&i.drag){
      s.aim=clamp(s.aim+i.dx*4.442,-1.901,1.901);
      s.height=clamp(s.height-i.dy*5.135,-.46,1.674);
    }
    if(type==="up"&&!i.key&&!i.drag||type==="down"&&i.key){
      const exact=s.error<s.band*.6;
      if(s.stable<.168){
        s.crack+=header(s.done)?.43:.312;
        tell(s,"접합 균열 · 위치 조정","miss",.551);
        s.cooldown=.287;
        return;
      }
      s.list=s.list*.968+s.x*1.472;
      s.marks.push({x:s.x,y:s.y});
      s.crack=clamp(s.crack+(exact?-.059:.058));
      s.done++;s.score+=exact?875:645;if(exact)s.exact++;
      s.turn=1;s.cooldown=.731;
      if(s.done<12)Object.assign(s,piece(s.done));
      tell(s,exact?"정밀 접합":"줄눈 완성","hit",.687);
    }
  }
  function step(s,i,dt){
    if(s.crack>=1)return fail(s,"줄눈이 갈라져 벽이 무너졌어요");
    if(Math.abs(s.list)>.341)return fail(s,"벽이 기울어졌어요");
    if(s.cooldown){
      s.turn=Math.max(0,s.turn-dt/.731);
      return;
    }
    if(s.done===12){s.score+=Math.round((50-s.elapsed)*43);return win(s);}
    s.aim=clamp(s.aim+i.ax*dt*1.395,-1.901,1.901);
    s.height=clamp(s.height-i.ay*dt*1.326,-.46,1.674);
    const wind=(.846+s.done*.123)*Math.sin(s.elapsed*3.36+s.done);
    s.v+=dt*((s.aim-s.x)*74.38-9.384*s.v+wind);
    s.vy+=dt*((s.height-s.y)*94.41-13.721*s.vy);
    s.x+=dt*s.v;s.y+=dt*s.vy;
    s.error=Math.hypot(s.x+s.list*.391,s.y*1.25);
    const inPlace=s.error<s.band&&Math.hypot(s.v,s.vy)<.517;
    s.stable=inPlace?s.stable+dt:0;
    if(inPlace)s.dry+=dt;
    if(s.dry>2.541-s.done*.093){
      s.crack+=.243;s.dry=0;
      tell(s,"줄눈이 말랐어요","miss",.546);
    }
  }
  function hud(s){
    const aligned=s.stable>=.168;
    const dx=s.x+s.list*.391;
    const cue=aligned?"탭 · 줄눈 채우기":s.error<=s.band?"흔들림 멈추기":Math.abs(dx)>Math.abs(s.y)?
      (dx>0?"← 왼쪽으로 끌기":"오른쪽으로 끌기 →"):s.y>0?"↓ 내리기":"↑ 올리기";
    return {label:"벽돌",count:s.done+"/12",metric:header(s.done)?"마구리":"길이쌓기",cue,hot:aligned||s.crack>.63,
      gauge:[.5+dx*.714,.5-s.band*.714,.5+s.band*.714],reading:"균열 "+Math.round(s.crack*100)+"%"};
  }
  function build(k){
    const {T,main,mesh,mat,m,box,group,rod,ring,v,look,color,cylinder}=k;
    const stone=masonry(k);
    const brick=[0xb75130,0xe08249,0xb9522c,0xb74b25,0xda6732,0x984027].map(stone);
    const cream=stone(0xffe2be),base=stone(0xb99d80);
    const jade=mat(0x1b6666,.421,.316);
    const radius=3.047;
    const tower=group();
    const lift=n=>n*.187;
    const layout=(j)=>{
      const item=group(tower,0,lift(j),0);
      item.rotation.y=-span*j;
      return group(item,0,0,-radius);
    };
    const wedge=voussoir(k,radius,.845,span-.006,.411);
    const split=voussoir(k,radius,1.12,span*.479,.411);
    const mortar=voussoir(k,radius,.809,span+.006,.416,.007);
    for(let j=0;j<12;j++){
      const baseRow=layout(j);
      for(let a=1;a<7+Math.ceil(lift(j)/.443);a++){
        const p=mesh(baseRow,a%3?brick[(a+j)%6]:cream,wedge,0,-a*.443);
        p.rotation.x=-Math.PI/2;
        const joint=mesh(baseRow,base,mortar,0,-a*.443-.012);
        joint.rotation.x=-Math.PI/2;
      }
      const col=group(tower);col.rotation.y=-j*span;
      cylinder(col,base,0,-6.326,-radius,.393,7.323,.393,12);
      cylinder(col,cream,0,-3.054,-radius,.489,.431,.56,12);
      if(j%2===1){
        cylinder(col,jade,0,1.296,-radius-5.166,.179,10.457,.184,12);
        for(let n=-2;n<6;n++)ring(col,m.brass,0,n,-radius-5.166,.229,.073);
      }
    }
    const courses=Array.from({length:12},(_,j)=>{
      const p=layout(j);
      const pieces=group(p);
      if(header(j)){
        for(const sign of [-1,1]){
          const half=group(pieces,0,0,radius);half.rotation.y=sign*span/4;
          mesh(half,brick[(j+sign+6)%6],split,0,0,-radius).rotation.x=-Math.PI/2;
        }
      }else mesh(pieces,brick[(2*j+1)%6],wedge).rotation.x=-Math.PI/2;
      const join=mesh(p,cream,mortar,0,-.019,0);
      join.rotation.x=-Math.PI/2;
      return {p,pieces,join};
    });
    const jaws=group();
    for(const sign of [-1,1]){
      const x=sign*.643;
      box(jaws,jade,x,.068,0,.053,.462,.467,.016);
      box(jaws,m.brass,x,.223,0,.082,.064,.521,.019);
      rod(jaws,m.iron,[x,.21,0],[0,1.038,0],.039);
    }
    ring(jaws,m.brass,0,1.061,0,.153,.046).rotation.x=0;
    cylinder(jaws,m.walnut,0,3.684,0,.045,5.114);
    const frame=group();
    const outline=new T.MeshBasicMaterial({color:color(0xffcb42)});
    const guide=mesh(frame,new T.MeshBasicMaterial({color:color(0xffcd64),opacity:.265,transparent:true,depthWrite:false}),wedge);
    guide.rotation.x=-Math.PI/2;
    for(const side of [-1,1]){
      for(const d of [-1,1]){
        box(frame,outline,side*.809,.016,.468*d,.061,.536,.064);
        box(frame,outline,.692*side,-.211,.468*d,.29,.059,.064);
        box(frame,outline,.692*side,.258,.468*d,.29,.059,.064);
      }
    }
    const work=group();
    box(work,m.steel,0,0,0,.834,.048,.462,.019);
    box(work,m.iron,.15,.078,0,.211,.161,.064);
    box(work,m.wood,.418,.169,0,.633,.121,.114,.048);
    return (s,t,i,ending)=>{
      const a=k.focus;
      const n=Math.min(11,s.done);
      const progress=1-s.turn;
      const ease=progress*progress*(3-2*progress);
      const sweep=n-(s.done<12?1-ease:0);
      tower.rotation.y=span*sweep;
      tower.rotation.z=-s.list*.086;
      for(const [j,{p,pieces,join}] of courses.entries()){
        const set=j<s.done,active=j===s.done;
        p.visible=active||set;join.visible=set;
        const error=s.marks[j];
        pieces.position.set(set?error.x*.201:s.x,set?error.y*.124:s.y+s.turn*1.37,0);
        if(set&&s.mode==="failed")pieces.position.y-=clamp(ending-j*.028)*j*.516;
        pieces.position.z=active?.51*clamp(Math.abs(s.x)*1.15):0;
        pieces.rotation.z=active?-.066*s.v:0;
      }
      frame.visible=jaws.visible=s.done<12;
      const h=lift(n);
      frame.position.set(-s.list*.391,h,-radius);
      frame.scale.z=header(n)?1.247:1;
      frame.rotation.y=-span*(n-sweep);
      jaws.visible=frame.visible&&s.turn<.113;
      frame.visible=frame.visible&&s.turn<.353;
      outline.color.copy(color(s.stable>=.168?0x43ffb6:0xffc93d));
      jaws.position.set(s.x,h+s.y+s.turn*1.37,-radius+.51*clamp(Math.abs(s.x)*1.15));
      jaws.rotation.z=-.066*s.v;
      work.visible=s.turn>.081;
      work.position.set(-.61+.562*ease,lift(n-1)+.35+.234*ease,-radius+.274+ease*.641);
      work.rotation.set(.191,-.514*ease,-.32);
      const wide=!k.portrait;
      const mid=lift(sweep);
      const eye=v(lerp(0,wide?1.73:.246,a),mid+lerp(wide?1.534:3.826,3.46,a),lerp(wide?.541:5.517,wide?2.573:5.825,a));
      look(eye,v(0,mid+.286,-radius),0,wide?52:69);
      k.burst(s,v(0,mid+.226,-radius+.367),.42);
    };
  }
  function flat(c,s){
    c.fillStyle="#ffcc32";c.fillRect(-2.173-s.list,1.34,4.346,1.277);
    c.fillStyle="#b44221";c.fillRect(-2.114+s.x*2.76,1.441-s.y*2.76,4.228,1.08);
  }
  return {init,event,step,hud,build,flat,limit:50,shadows:8,sparks:0xffeaca,
    summary:s=>"줄눈 12곳 · 정밀 "+s.exact+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
