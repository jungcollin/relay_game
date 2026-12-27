"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const calls=["..","-",".-","-.","..-","-.."].map(code=>Array.from(code).flatMap(mark=>[mark==="-"?.859:.514,.451]));
  const letters=["짧게","길게"];
  function init(){
    return {age:-.815,send:false,index:0,lid:0,ok:0,total:0,bad:0,scoreTime:0,span:0,last:0,near:[],far:[],nextPuff:0,raw:0};
  }
  function step(s,i,dt){
    const call=calls[s.done];
    const want=s.index%2===0;
    s.lid=approach(s.lid,i.held?1:0,18.3);
    if(s.elapsed>=s.nextPuff){
      s.nextPuff+=.048;
      s.near.unshift(1-s.lid);
      s.far.unshift(!s.send&&s.age>=0&&want?1:0);
      if(s.near.length>32){s.near.pop();s.far.pop();}
    }
    if(s.age<0){
      s.age+=dt;
      if(s.age>=0)s.feedback=s.send?"horn":"switch";
      return;
    }
    s.age+=dt;
    if(s.send&&(s.lid<.515)===want)s.raw+=dt;
    // Ignore lid travel and the first part of the player's reaction in each interval.
    if(s.send&&s.age>.209){
      s.total+=dt;
      if((s.lid<.515)===want){s.ok+=dt;s.scoreTime+=dt;}
      s.span+=dt;
    }
    if(s.age<call[s.index])return;
    if(s.send&&s.ok<s.total*.327)s.bad++;
    s.index++;s.ok=s.total=0;s.age=0;
    if(s.index<call.length){
      s.feedback=want?"switch":"slide";
      return;
    }
    s.index=0;
    if(!s.send){s.send=true;s.age=-.624;return;}
    s.last=s.scoreTime/s.span;
    if(!s.bad&&s.last>.603+s.done*.017){
      s.done++;s.score+=Math.round(s.raw*217+s.last*931);
      tell(s,"전송 "+Math.round(100*s.last)+"%","ok",.714);
      if(s.done===calls.length){s.score+=Math.round((48-s.elapsed)*63);win(s);return;}
    }else{
      s.miss++;tell(s,"신호 오류 "+s.miss+" / 3","hit",.765);
      if(s.miss===3){fail(s,"봉화가 세 번 어긋났어요");return;}
    }
    s.send=false;s.age=-.874;s.bad=s.span=s.scoreTime=s.raw=0;
  }
  function hud(s){
    const call=calls[Math.min(5,s.done)];
    const even=s.index%2===0;
    const order=call.filter((_,j)=>j%2===0).map((dur,j)=>{
      const text=letters[dur>.6?1:0];
      return s.age>=0&&even&&j===s.index/2?"["+text+"]":text;
    }).join(" · ");
    const cue=s.send?(s.age<0?"신호를 보낼 준비 · 꾹 누르기":even?"떼기 · 연기 올리기":"누르기 · 덮기"):"건너편 연기 길이를 기억하세요";
    return {label:"전송",count:s.done+" / 6",metric:order,reading:"오류 "+s.miss+" / 3",
      gauge:[clamp(s.age/call[s.index])],hot:s.send,cue};
  }
  function build(k){
    const {main,T,m,mat,v,box,group,cylinder,mesh,range,ring}=k;
    const make=beaconKit(k),mount=group(main),far=make(mount,0,0,0,1.441),near=make(main,.738,-.817,0);
    const tex=k.texture(graniteMap);
    tex.repeat.set(2.318,2);
    const stone=mat(0x817672,.091,.849,{map:tex,bumpMap:tex,bumpScale:.137});
    const cliff=new T.DodecahedronGeometry(1,1),blocks=[];
    for(let n=0;n<77;n++){
      const a=n*2.4,r=range(.682,4.462);
      blocks.push([r*Math.sin(a),range(-13,-4.689),r*Math.cos(a),range(1.353,3.7),range(2.548,4.484),range(1.57,3.141),null,a,range(-.286,.161)]);
    }
    mount.add(k.instances(cliff,stone,blocks,true));
    cylinder(far.root,stone,0,-.416,0,2.491,.842,2.145,13);
    cylinder(near.root,stone,0,-.339,0,3.339,.68,3.123,26);
    for(let j=0;j<13;j++){
      const a=j/12*4.58+2.414;
      const r=3.061,x=r*Math.cos(a),z=r*Math.sin(a);
      const b=box(near.root,stone,x,.169,z,.464,.338,1.043,.044);
      b.rotation.y=-a;
    }
    const lid=group(near.root,.994,1.956,0);
    cylinder(lid,m.iron,-1,0,0,1.021,.107);
    ring(lid,m.bronze,-1,.043,0,.885,.051);
    const handle=ring(lid,m.brass,-1,.091,0,.246,.048,Math.PI);handle.rotation.x=0;
    cylinder(lid,m.brass,0,0,0,.117,.92).rotation.x=1.571;
    for(const d of [-1,1])cylinder(near.root,m.iron,.986,1.361,d*.43,.064,1.353);
    const lantern=new T.PointLight(0xff9028,2.807,5.2);
    near.root.add(lantern);lantern.position.set(-.394,2.168,.721);
    const embers=new T.PointLight(0xff6726,2.283,2.181);
    near.root.add(embers);embers.position.set(0,.464,1.149);
    const flags=[];
    for(let j=0;j<6;j++){
      const a=-.916+.361*j;
      const g=group(near.root,Math.sin(a)*2.347,.082,-Math.cos(a)*2.391);
      cylinder(g,m.walnut,0,.411,0,.04,.882);
      const flag=box(g,m.ruby,.17,.671,0,.362,.296,.05);
      flags.push(flag);
    }
    const sprite=document.createElement("canvas");sprite.width=sprite.height=128;
    const c=sprite.getContext("2d");
    for(let j=0;j<135;j++){
      const a=j*2.4,b=range(0,37),x=64+b*Math.cos(a),y=64+b*Math.sin(a);
      const g=c.createRadialGradient(x,y,0,x,y,range(12,27));
      g.addColorStop(0,"#f0eee420");g.addColorStop(1,"#c5bfb800");
      c.fillStyle=g;c.fillRect(0,0,128,128);
    }
    const map=new T.CanvasTexture(sprite);
    function plume(parent,tint){
      const clouds=Array.from({length:32},()=>{
        const smoke=new T.Sprite(new T.SpriteMaterial({map,color:tint,transparent:true,depthWrite:false}));
        parent.add(smoke);return smoke;
      });
      return (t,hist,idle)=>{
        for(const [j,p] of clouds.entries()){
          const u=(j+(t/.048)%1)/32;
          const size=1.137+1.389*u;
          p.scale.set(size,size*1.239,1);
          p.position.set(-.978*u*u+.205*Math.sin(3.1*t-6.4*u),2.376+u*4.742,.122*Math.cos(j*2.4));
          p.material.opacity=(idle?.782:(hist[j]||0))*(1-u*u)*.589;
          p.material.rotation=t*.439-j*.316;
          p.visible=p.material.opacity>.046;
        }
      };
    }
    const local=plume(near.root,0xe0c8ae),remote=plume(far.root,0xfff3dc);
    return (s,t)=>{
      const idle=s.mode==="menu",amount=idle?1:1-s.lid;
      const lit=idle||(!s.send&&s.age>=0&&s.index%2===0);
      near.fire(t,amount);far.fire(t,lit?1:0);
      local(t,s.near,idle);remote(t,s.far,idle);
      lantern.intensity=amount*(2.03+.517*Math.sin(t*21));
      lid.rotation.z=-amount*1.806;
      flags.forEach((flag,j)=>{flag.material=j<s.done?m.cream:m.ruby;flag.rotation.y=.126*Math.sin(t*4+j);});
      const height=k.portrait?4.137:4.317;
      const depth=k.portrait?13.531:7.016;
      mount.position.set(k.portrait?-3.336:-8.748,k.portrait?.112:-2.173,-12.616);
      const pan=idle?.862:0;
      k.look(v(pan,height,depth),v(-.212,k.portrait?1.547:2.134,-2.567),0,k.portrait?46:53);
      k.burst(s,v(.873,.912,0),.783);
    };
  }
  function flat(c,s){
    for(const [x,hist] of [[-2.568,s.far],[2.568,s.near]]){
      c.fillStyle="#4b3631";c.fillRect(x-1.24,2.32,2.48,2.262);
      c.fillStyle="#fff4db95";hist.forEach((a,n)=>{if(a>.4){c.beginPath();c.arc(x,2.029-.228*n,.689,0,6.284);c.fill();}});
    }
    c.fillStyle="#2c2532";c.fillRect(1.33+2.47*(1-s.lid),2.173,2.48,.185);
  }
  return {init,step,hud,build,flat,limit:48,shadows:9,night:true,
    summary:s=>"마지막 신호 일치율 "+Math.round(s.last*100)+"% · 오류 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
