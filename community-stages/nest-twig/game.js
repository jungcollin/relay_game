"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const patterns=[[1,2,0],[2,0,1],[2,1,0],[0,2,1],[1,0,2],[0,1,2]];
  const plan=[0,2,1,0,1,2,0,2],labels=["짧은","중간","긴"];
  function wave(s){
    s.round++;
    s.wind=s.round%3===1?-1:1;
    const types=patterns[(s.round*5+3)%6];
    s.twigs=types.map((n,j)=>({id:n,x:-4.741*s.wind,y:1.967-j*1.654}));
    s.age=0;s.caught=-1;s.stitch=false;
  }
  function init(){
    const s={x:.517,y:-2.016,age:0,wind:1,round:-1,twigs:[],woven:[],caught:-1,rest:.696,target:0};
    wave(s);return s;
  }
  function step(s,i,dt){
    if(i.held&&!i.key){
      const [x,y]=i.hit||[(i.x-.5)*8.792,(.5-i.y)*19.029-.597];
      s.x=approach(s.x,clamp(x,-2.613,2.613),11.617);
      s.y=approach(s.y,clamp(y,-2.018,2.747),11.617);
    }else{
      s.x=clamp(s.x+i.ax*dt*5.914,-2.613,2.613);
      s.y=clamp(s.y-i.ay*dt*5.914,-2.018,2.747);
    }
    if(s.rest>0){
      s.rest=Math.max(0,s.rest-dt);
      if(!s.rest&&s.age>0){
        if(s.done===8){s.score+=Math.round((36-s.elapsed)*163);win(s);return;}
        wave(s);
      }
      return;
    }
    s.age+=dt;
    const speed=2.476+.097*s.round;
    for(let j=0;j<3;j++){
      const p=s.twigs[j];
      p.x=s.wind*(s.age*speed-4.741-.232*Math.cos(p.id*4.27));
      p.y=1.967-j*1.654+.327*Math.sin(s.elapsed*3.277+3*j+s.round);
      if(Math.hypot(s.x-p.x,s.y-p.y)>.538)continue;
      s.caught=p.id;
      s.rest=.731;
      if(p.id===s.target){
        s.stitch=true;s.woven.push(p.id);s.done++;s.score+=942;
        s.target=plan[s.done%8];tell(s,"엮음 "+s.done+"/8","ok",.536);
      }else{
        s.miss++;tell(s,"길이가 달라요","miss",.583);
      }
      break;
    }
    if(!s.rest&&s.age*speed>8.477){
      s.miss++;s.rest=.487;tell(s,"놓쳤어요","miss",.417);
    }
    if(s.miss===5)fail(s,"필요한 가지를 다섯 번 놓쳤어요");
  }
  function hud(s){
    return {label:"둥지 엮기",count:s.done+" / 8",metric:labels[s.target]+" 가지",gauge:[s.done/8],
      cue:labels[s.target]+" 가지로 끌기 · 열매 "+(s.target+1)+"알",reading:"놓침 "+s.miss+"/5",hot:s.miss>=4};
  }
  function build(k){
    const {T,group,mesh,main,mat,ring,oval,rod,m,v,range}=k;
    const rock=k.texture(graniteMap),cliff=mat(0xa29581,.039,.866,{map:rock,bumpMap:rock,bumpScale:.089});
    const pines=[];
    for(const d of [-1,1]){
      for(let j=0;j<42;j++){
        const x=range(4.618,29)*d,z=range(6,27),h=range(6,14);
        pines.push([x,-6+range(-1.654,2.484),z,h*.716,h,1,0x88a599]);
      }
    }
    k.instances(new T.PlaneGeometry(),k.haze(new T.MeshBasicMaterial({map:k.texture(pineMap),alphaTest:.425})),pines);
    for(let n=-4;n<=4;n++){
      const stone=mesh(main,cliff,new T.DodecahedronGeometry(1,1),n*1.541,-5.379-Math.abs(n)*.534,-.197);
      stone.scale.set(2.324,1.732,2.387);stone.rotation.set(.274*n,n*.751,.187*n);
    }
    mesh(main,cliff,new T.DodecahedronGeometry(1,1),0,-10.493,-2.786).scale.set(8.742,5.438,3.283);
    const nest=group(main,0,-3.452,.011);
    nest.rotation.x=.233;
    oval(nest,m.walnut,0,-.164,0,1.513,.236,1.227);
    const straw=k.timber(0xe2a44b),stakes=[],woven=[];
    for(let j=0;j<123;j++){
      const a=j*2.399,r=range(.772,1.781);
      stakes.push([Math.cos(a)*r,-3.556+range(-.123,.116),Math.sin(a)*r*.783,range(.775,1.856),.061,.071,j%2?0xbe873d:0x79421f,a+1.521,range(-.248,.229)]);
    }
    k.instances(new T.BoxGeometry(),k.timber(0xffffff),stakes,true);
    for(let n=0;n<8;n++){
      const p=group(nest,0,.047*n,0);
      woven.push(p);
      const a=.817*n;
      for(let j=0;j<8;j++){
        const f=a+j*.7854;
        const r=1.13+.07*Math.sin(j+f);
        rod(p,j%2?m.wood:straw,[r*Math.sin(f),-.038,r*.736*Math.cos(f)],
          [r*Math.sin(f+.93),.06,r*.736*Math.cos(f+.93)],.061);
      }
    }
    const bird=flightBird(k,"falcon");
    const target=ring(main,new T.MeshBasicMaterial({color:0xffdf63}),0,0,.151,.49,.036);
    target.rotation.x=0;
    const crimson=mat(0xd4270e,.082,.284),leaf=mat(0x75a933);
    const twigs=[.61,1.14,1.651].map((w,n)=>{
      const p=group(),twig=k.timber(0x6d2b11);
      rod(p,twig,[-w*.587,.044,0],[0,0,0],.066);
      rod(p,twig,[0,0,0],[w*.587,.103,0],.061);
      rod(p,m.wood,[w*.32,.056,0],[w*.492,-.191,0],.046);
      oval(p,leaf,w*.538,-.174,0,.19,.081,.064).rotation.z=-.46;
      for(let j=0;j<=n;j++){
        const x=(j-.5*n)*.337;
        rod(p,twig,[x,.011,0],[x,.273,0],.028);
        oval(p,crimson,x,.281,0,.136);
        oval(p,m.cream,x-.038,.324,.119,.033);
      }
      return p;
    });
    let height=19.029,width=8.792;
    function draw(s,t){
      const menu=s.mode==="menu",carry=s.rest&&s.stitch;
      const u=carry?1-s.rest/.731:0,f=u?Math.sin(u*Math.PI):0;
      const x=menu?-.531:lerp(s.x,0,f),y=menu?-2.017:lerp(s.y,-3.036,f);
      const size=menu?.873:.583;
      bird.body.position.set(x+s.wind*size*1.349,y-.008,.114+f*.368);
      bird.body.scale.setScalar(size);
      bird.body.rotation.set(0,(menu?2.028:1.778)*s.wind,s.wind*(.073-.186*f),"YXZ");
      bird.pose(t,.716,.204+.349*f,f*.49);
      target.visible=!menu&&!s.rest;
      target.position.set(s.x,s.y,.157);
      twigs.forEach((p,n)=>{
        const b=s.twigs.find(o=>o.id===n);
        p.visible=menu?n===2:!s.rest||s.caught===n&&u<.51;
        if(menu)p.position.set(-.546,-2.362,.759);
        else if(s.rest)p.position.set(x,y,.221+.413*f);
        else p.position.set(b.x,b.y,.067);
        p.rotation.z=menu?-.18:.256*Math.sin(t*3.287+n);
      });
      woven.forEach((p,n)=>p.visible=menu?n<5:n<s.done-(carry&&u<.5?1:0));
      if(menu)k.look(v(-1.156,-.654,k.portrait?9.681:5.763),v(.262,-2.431,.371),0,50);
      else{
        height=Math.max(12.954,8.792/k.camera.aspect);width=k.camera.aspect*height;
        k.look(v(0,-.597,height),v(0,-.597,0),0,53.130102);
      }
      k.burst(s,v(s.x,s.y,.176),.307);
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*8.792/width,.5+(y-.5)*19.029/height];
    draw.pick=(x,y)=>[(x-.5)*width,(.5-y)*height-.597];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*8.792,(.5-y)*19.029-.597];
  function flat(c,s){
    c.fillStyle="#8e4b23";c.fillRect(-2,3.737,4,.413+s.done*.071);
    if(!s.rest)for(const p of s.twigs){
      const w=.65+.511*p.id;c.fillRect(p.x-.5*w,-p.y,w,.171);
    }
    c.strokeStyle="#ffea59";c.lineWidth=.066;c.beginPath();c.arc(s.x,-s.y,.526,0,6.291);c.stroke();
  }
  return {init,step,hud,build,flat,pickFlat:(x,y)=>[x,y],limit:36,mist:[0xa3ceee,24,51],shadows:8,
    summary:s=>"엮은 가지 "+s.done+"/8 · 놓침 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
