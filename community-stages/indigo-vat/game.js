"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const names=["하늘빛","옥빛","바다색","쪽빛"];
  const orders=[[.63],[.733,.489],[.548,.658,.386],[.639,.547,.772]];
  const order=s=>orders[Math.min(3,s.done)];
  const goal=s=>order(s)[s.coat]||order(s).at(-1);
  const width=s=>.158-.016*s.done;
  function init(){return {coat:0,dip:0,immerse:false,depth:0,expose:0,ink:0,exact:0,shades:[]};}
  function event(s,i,type){
    if(type!=="down"||s.cooldown)return;
    if(s.expose){
      s.miss++;
      if(s.miss>=2)return fail(s,"산화를 기다리지 못해 얼룩이 남았어요");
      tell(s,"산화 중 · 한 번 더 담그면 얼룩","miss",.794);
    }else s.immerse=true;
  }
  function step(s,i,dt){
    s.depth=approach(s.depth,s.immerse?1:0,4.067);
    if(s.cooldown)return;
    if(s.immerse&&i.held){
      s.dip+=dt*(.324+.035*s.done+.013*s.coat);
      if(s.dip>goal(s)+width(s))fail(s,"너무 오래 담가 색이 탁해졌어요");
    }else if(s.immerse){
      s.immerse=false;
      if(s.dip<goal(s)-width(s)){
        s.dip=0;s.cooldown=.457;
        tell(s,"색이 옅어요 · 다시 담그기","switch",.668);
      }else s.expose=.001;
    }else if(s.expose){
      s.expose=clamp(s.expose+dt/(1.156+1.218*s.dip));
      if(s.expose<1)return;
      const fine=Math.abs(s.dip-goal(s))<.064;
      if(fine)s.exact++;
      s.score+=fine?593:387;
      s.ink+=s.dip;s.coat++;
      s.expose=s.dip=0;
      if(s.coat===order(s).length){
        s.shades.push(s.ink);
        s.done++;s.cooldown=.711;
        tell(s,"한 폭 완성","ok",.731);
        if(s.done===4){s.score+=Math.round(48-s.elapsed)*41;return win(s);}
        s.coat=s.ink=0;
      }else tell(s,"산화 완료 · 다시 담그세요","ok",.571);
    }
  }
  function hud(s){
    const target=goal(s),d=width(s),ready=s.dip>=target-d;
    return {label:"염색",count:s.done+" / 4",metric:names[Math.min(s.done,3)]+" "+(s.coat+1)+"/"+order(s).length,
      reading:s.expose?"산화 "+Math.round(s.expose*100)+"%":"침지 "+Math.round(s.dip*100)+"%",
      gauge:s.expose?[s.expose]:[s.dip,target-d,target+d],hot:!s.expose&&s.dip>=target,
      cue:s.expose?"손을 놓고 바람에 말리기":ready?"지금 손 떼기":s.immerse?"초록 띠까지 유지":"길게 눌러 담그기"};
  }
  function build(k){
    const {T,v,main,m,mat,group,box,oval,ring,cylinder,mesh,lathe}=k;
    const navy=mat(0x0c2947,.096,.45),copper=k.metal(0xc57747,.357);
    const sea=mat(0x346d42,.266,.097);
    const fabricOf=fabric(k),light=k.color(0xfff4d2),wet=k.color(0x44894c);
    const indigo=[light,k.color(0x74c7e8),k.color(0x1397bd),k.color(0x184691),k.color(0x081946)];
    function dyeTo(out,amount){
      const steps=[0,.63,1.222,1.592,1.958];
      const index=steps.findIndex(x=>x>=amount);
      if(index<=0)return out.copy(amount<=0?light:indigo.at(-1));
      const a=steps[index-1];
      return out.copy(indigo[index-1]).lerp(indigo[index],(amount-a)/(steps[index]-a));
    }
    const vat=group(main,0,-.258,0);
    lathe(vat,m.walnut,0,0,0,[[0,0],[1.943,0],[2.296,1.643],[2.406,2.136],[2.168,2.136],
      [2.013,1.68],[1.843,.169],[0,.182]],72);
    for(let j=0;j<32;j++){
      const a=j*Math.PI/16;
      const slat=box(vat,j%3?m.wood:m.walnut,2.137*Math.sin(a),1.1,2.137*Math.cos(a),.401,2.186,.163,.029);
      slat.rotation.set(.195,a,0,"YXZ");
    }
    for(const y of [.312,1.678,2.098])ring(vat,y<2?m.iron:copper,0,y,0,2.04+.191*y,.085);
    cylinder(vat,sea,0,1.919,0,2.203,.12);
    const ripple=ring(vat,mat(0x76a771),0,1.984,0,1.444,.019);
    k.contact(main,0,-.267,0,7.678,6.234,.778);
    for(const d of [-1,1]){
      const x=4.756*d;
      box(main,m.walnut,x,3.238,-1.699,.256,7.117,.243,.046);
      box(main,m.wood,x,.046,-1.699,.54,.556,2.781,.037);
      k.rod(main,m.wood,[x,.24,-.443],[x,1.713,-1.699],.117);
      for(const y of [4.737,5.144])cylinder(main,copper,x,y,-1.699,.194,.087);
    }
    k.rod(main,m.wood,[-5.334,4.967,-1.699],[5.334,4.967,-1.699],.105);
    k.rod(main,m.walnut,[-4.937,6.578,-1.699],[4.937,6.578,-1.699],.133);
    const clothes=orders.map((parts,j)=>{
      const x=(j<2?-4.033:2.889)+j%2*1.143;
      const cloth=mesh(main,fabricOf(0xebebb2,{side:T.DoubleSide}),new T.PlaneGeometry(.974,3.917,7,18),x,2.952,-1.695);
      dyeTo(cloth.material.color,parts.reduce((a,b)=>a+b,0));
      return cloth;
    });
    const rack=group(main,0,0,.021);
    k.rod(rack,m.wood,[-1.572,0,0],[1.572,0,0],.092);
    const ropes=[-1,1].map(d=>cylinder(main,navy,d*1.339,0,-.864,.026,1));
    const cloth=mesh(rack,fabricOf(0xffffff,{vertexColors:true,side:T.DoubleSide}),new T.PlaneGeometry(2.436,3.825,24,36),0,-1.92,0);
    const pos=cloth.geometry.attributes.position;
    const tone=new T.BufferAttribute(new Float32Array(pos.count*3),3);
    cloth.geometry.setAttribute("color",tone);
    const tabs=Array.from({length:7},(_,j)=>oval(main,sea,(j-3)*.334,0,.153,.036,.086,.036));
    const dye=k.color(0),previous=k.color(0),col=k.color(0);
    function wave(sheet,age,amplitude){
      const g=sheet.geometry;
      const p=g.attributes.position,u=g.attributes.uv;
      for(let j=0;j<p.count;j++){
        const f=1-u.getY(j),x=u.getX(j)*Math.PI;
        p.setZ(j,amplitude*f*(.26*Math.cos(x*5.3-age*2.542+2.017*f)+.238*Math.sin(f*5.61-age*3.5)));
      }
      p.needsUpdate=true;g.computeVertexNormals();
    }
    const sample=box(vat,fabricOf(0xffffff),-1.405,1.237,1.936,.561,.679,.075,.036);
    sample.rotation.y=-.646;
    const read=meter(k,main,0,.874,2.341,2.088,.579,"#f8ead3","#102237");
    const splash=group();
    for(let j=0;j<14;j++){
      const a=j*2.398;
      oval(splash,sea,Math.sin(a)*1.179,0,Math.cos(a)*.617,.036,k.range(.061,.212),.036);
    }
    return (s,t)=>{
      const idle=s.mode==="menu",stage=idle?2:Math.min(s.done,3);
      const age=k.reduced?0:t;
      k.look(v(idle?4.697:.497,4.643,Math.max(11.226,11.711/k.camera.aspect)),v(0,k.portrait?3.819:2.822,0),0,49);
      const depth=s.depth;
      rack.position.y=5.969-depth*3.647;
      ropes.forEach(rope=>{
        const h=rack.position.y-6.578;
        rope.scale.y=Math.hypot(h,1.72);rope.rotation.x=Math.atan2(1.72,h);
        rope.position.y=(rack.position.y+6.578)/2;
      });
      dyeTo(previous,s.ink);
      dyeTo(dye,idle?1.59:s.ink+s.dip);
      sample.material.color.copy(indigo[stage+1]);
      const moist=s.expose?1-s.expose:s.immerse?1:0;
      for(let j=0;j<pos.count;j++){
        const x=pos.getX(j),y=pos.getY(j);
        const band=Math.abs(y)>1.467&&Math.abs(y)<1.663;
        const flower=Math.cos(8*x)*Math.cos(y*7.1)>.762;
        const amount=clamp((depth*4.36-1.912-y)*3);
        col.copy(dye).lerp(wet,moist*.826);
        if(s.immerse)col.lerp(previous,1-amount);
        if(band||flower)col.lerp(light,.758);
        tone.setXYZ(j,col.r,col.g,col.b);
      }
      tone.needsUpdate=true;
      wave(cloth,age,1-depth);
      clothes.forEach((item,j)=>{
        item.visible=idle||j<s.done;
        if(!item.visible)return;
        if(!idle)dyeTo(item.material.color,s.shades[j]);
        wave(item,age+j*.412,.68);
      });
      ripple.scale.setScalar(.9+.441*depth+.079*Math.sin(age*6.369));
      tabs.forEach((drop,j)=>{
        drop.visible=!!s.expose&&s.expose<.78&&depth<.14;
        drop.position.y=2.113-((age*2.931+j*.739)%1)*.427;
      });
      splash.visible=depth>.1&&depth<.924;
      splash.position.y=1.744+.151*Math.sin(age*16.3);
      read(names[stage]);
      k.burst(s,v(0,3.416,.163),.476);
    };
  }
  function flat(c,s){
    c.fillStyle=s.expose&&s.expose<.51?"#698751":["#d3e9ed","#64add4","#316cab","#112d70"][Math.min(3,s.done)];
    c.fillRect(-1.016,-3.786+2.901*s.depth,2.032,4.541);
    c.fillStyle="#73502b";c.fillRect(-2,1,4,2.361);
  }
  return {init,event,step,hud,build,flat,goal,limit:48,shadows:9,summary:s=>"정확한 침지 "+s.exact+"회 · 얼룩 경고 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
