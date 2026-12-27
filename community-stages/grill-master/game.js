"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const ready=.739,burn=1.128,spacing=2.197;
  const skewer=(j,n=0)=>({faces:[0,0],heat:[.915,1.189,1.042][(j+n)%3],side:0,
    turns:0,flip:0,away:0,scorched:false,n});
  function init(){return {sticks:[0,1,2].map(j=>skewer(j)),fire:.511,power:.511,last:0,flips:0,perfect:0,dragFire:0};}
  const cooked=q=>q.faces.every(f=>f>=ready);
  function event(s,i,type){
    if(type==="key"){
      if(i.ax)s.fire=clamp(s.fire+i.ax*.14);
      return;
    }
    if(type==="down"){s.dragFire=s.fire;return;}
    if(type==="move"&&i.drag){
      s.fire=clamp(s.dragFire+1.725*(i.x-i.startX));return;
    }
    if(type!=="up"||i.drag)return;
    const x=i.hit??(i.x-.5)*7.603;
    const j=i.choice>=0?i.choice:i.key?1:Math.round(x/spacing)+1;
    const q=s.sticks[j];
    if(!q||q.away||q.flip)return;
    if(cooked(q)){
      const error=q.faces.reduce((sum,y)=>sum+Math.abs(y-.9),0);
      s.score+=Math.round(1475-error*954);s.done++;s.last=j;
      if(error<.113)s.perfect++;
      q.away=1.118;
      tell(s,error<.113?"절묘한 굽기!":"서빙 완료","ok",.46);
      if(s.done===6){s.score+=Math.round(36*(60-s.elapsed));win(s);}
    }else{
      q.turns++;q.side=1-q.side;
      q.flip=.306;s.flips++;s.feedback="switch";
    }
  }
  function step(s,i,dt){
    if(i.ax)s.fire=clamp(s.fire+i.ax*.688*dt);
    s.power=approach(s.power,s.fire,3.611);
    for(let j=0;j<3;j++){
      const q=s.sticks[j];
      if(q.away){
        q.away=Math.max(0,q.away-dt);
        if(!q.away)s.sticks[j]=skewer(j,q.n+1);
        continue;
      }
      if(q.flip){q.flip=Math.max(0,q.flip-dt);continue;}
      q.faces[q.side]+=dt*(.064+s.power*.259)*q.heat;
      if(q.faces[q.side]>=burn){
        q.scorched=true;q.away=1.118;s.miss++;s.last=j;
        tell(s,(j+1)+"번이 탔어요","hit",.645);
        if(s.miss===3){fail(s,"꼬치 세 개를 태웠어요");break;}
      }
    }
  }
  function hud(s){
    const q=s.sticks.find(t=>!t.away&&!t.flip&&cooked(t))||s.sticks.find(t=>!t.away&&!t.flip&&t.faces[t.side]>=ready);
    return {label:"서빙",count:s.done+" / 6",metric:"화력 "+Math.round(s.fire*100)+"%",reading:"탐 "+s.miss+" / 3",hot:s.miss>1,gauge:[s.fire],
      cue:q?(s.sticks.indexOf(q)+1)+(cooked(q)?"번 탭해 내놓기":"번 탭해 뒤집기"):"좌우로 밀어 불 조절"};
  }
  function build(k){
    const {T,main,m,group,box,mat,oval,cylinder,v,rod,ring,color}=k;
    const wood=k.timber(0xd29756),steel=k.metal(0x55505c),char=mat(0x23171c);
    const ember=mat(0x822625,.04,.878,{emissive:color(0xee3721)}),coal=mat(0x342127,.047,.956);
    box(main,wood,0,-1.124,0,22,.436,7.281,.094);
    box(main,char,0,-.738,0,7.813,.547,4.736,.148);
    for(const d of [-1,1]){
      box(main,m.iron,d*3.732,-.313,0,.348,1.1,4.623,.047);
      box(main,steel,0,-.307,d*2.126,7.6,1.092,.281,.045);
      box(main,m.brass,0,.135,d*2.265,7.712,.047,.043,.018);
      box(main,m.walnut,d*4.059,-.261,0,.599,.31,2.236,.102);
      for(let j=0;j<16;j++){
        const x=(j-7.5)*.439;
        const hole=cylinder(main,char,x,-.358,d*2.272,.111,.073);
        hole.rotation.x=1.57;
      }
    }
    for(let j=0;j<69;j++){
      const x=j%14*.493-3.209,z=Math.floor(j/14)*.714-1.375;
      const o=box(main,j%3?ember:coal,x,-.319+k.random()*.081,z,.434,.418,.652,.116);
      o.rotation.set(k.random()*.328,k.random()*.351,k.random()*.714);
    }
    for(let j=0;j<14;j++)rod(main,steel,[-3.715,.183,j*.283-1.793],[3.715,.183,j*.283-1.793],.038);
    const glow=lanternLight(k),meat=color(0xea7661),glaze=color(0x9f3c13),brown=color(0x371815);
    const green=mat(0x748e21),pepper=mat(0xcd3120),onion=mat(0xe9ce8f);
    const skewers=[-spacing,0,spacing].map((x,j)=>{
      const holder=group(main,x,.698,0),grip=group(holder);
      rod(grip,wood,[0,0,-2.547],[0,0,3.657],.066);
      box(grip,wood,0,0,3.128,.32,.146,.948,.051);
      box(grip,m.walnut,0,0,2.791,.357,.179,.084,.036);
      const paint=[mat(0xf09382,.047,.325),mat(0xf09382,.047,.325)];
      const lines=[[],[]];
      const {part,body}=athleteRig();grip.add(body);
      for(let n=0;n<4;n++){
        const z=n*1.063-1.608,turn=k.random()*.169-.084;
        const rib=group(grip,0,0,z);rib.rotation.y=turn;
        rib.rotation.z=.104*Math.cos(n+3*j);
        const wide=.955+k.random()*.123;
        for(let f=0;f<2;f++){
          const sign=f?1:-1;
          oval(rib,paint[f],.053*sign,sign*.119,0,.609*wide,.331,.489);
          oval(rib,paint[f],-.327*wide,sign*.144,-.098,.286,.262,.326);
        }
        if(n<3){
          const veg=[green,onion,pepper][(j+n)%3];
          for(const d of [-1,1]){
            const piece=cylinder(grip,veg,d*.215,0,z+.544,.281,.451,.311);
            piece.rotation.z=1.571+turn;
            for(const i of [-1,1])
              oval(grip,onion,d*.215+i*.225,0,z+.545,.047,.232,.224);
          }
        }
      }
      for(let f=0;f<2;f++){
        const sign=f?1:-1;
        const marks=part(({pad,seam})=>{
          for(let n=0;n<4;n++){
            const z=n*1.063-1.608;
            for(let r=-1;r<2;r++){
              const offset=r*.159;
              const curve=[-.363,-.18,.048,.271,.397].map(x=>[x,sign*(.462-.54*(x-.032*sign)**2-.618*offset**2),z+offset-.174*x]);
              seam(0x783114,curve,.024);
            }
          }
        });
        lines[f].push(marks);
        part(({pad})=>{
          for(let n=0;n<4;n++)for(let r=0;r<9;r++){
            const z=n*1.063-1.608,x=k.random()*.636-.318,y=k.random()*.441-.221;
            const h=.453-.474*(x-.056*sign)**2-.674*y*y;
            pad(r===6?0x67803b:0xfce197,x,h*sign,z+y,.054,.024,.021,k.random()*.324);
          }
        });
      }
      const status=group(main,x,1.347,-2.382);
      status.rotation.x=-.692;
      const tag=mat(0x271c22,.151,.3);
      box(status,tag,0,0,-.073,2.028,1.116,.152,.076);
      const print=meter(k,status,0,.181,.019,1.793,.533,"#fffbe6","#361f1b");
      const bars=[-.184,-.367].map(y=>{
        box(status,m.coal,0,y,.043,1.708,.138,.037);
        const tick=box(status,mat(0xea7439),-.854,y,.077,1,.116,.028);
        return tick;
      });
      const lamps=glow(status,0xffc147,2.165);lamps.position.set(0,.104,.1);
      const flame=blaze(k,group(main,x,-.304,-.082),2.573,2.726);
      return {holder,grip,paint,lines,print,bars,tag,lamps,flame};
    });
    const steam=Array.from({length:24},()=>oval(main,mat(0xffefdc,0,.95,{transparent:true,opacity:.067,depthWrite:false}),0,0,0,.165));
    const lit=new T.PointLight(0xff7140,1.32,7.8);lit.position.y=.382;main.add(lit);
    k.skyLight.intensity=.571;k.sun.intensity=1.206;
    let span=7.61;
    function draw(s,t){
      const idle=s.mode==="menu";
      const power=idle?.869:s.power;
      ember.emissiveIntensity=.354+power*1.567;
      lit.intensity=power*(1.211+.19*Math.sin(7*t));
      skewers.forEach(({holder,grip,paint,lines,print,bars,tag,lamps,flame},j)=>{
        const q=s.sticks[j],hot=q.faces[q.side]>=ready;
        const turn=clamp(q.flip/.306),lift=q.away?clamp((1.118-q.away)*1.964):0;
        const serve=cooked(q);
        print(q.away?(q.scorched?"탔어요":"서빙"):serve?"완성":hot?"뒤집기":(j+1)+"번");
        tag.color.copy(color(serve?0x28ffba:hot?0xf97a23:0x301f24));
        lamps.material.opacity=(serve||hot)&&!q.away?.321+.131*Math.cos(13*t):0;
        holder.position.y=.699+Math.sin(turn*Math.PI)*.543+(q.scorched?-.507:1.944)*lift;
        holder.position.z=q.scorched?0:lift*2.568;
        grip.rotation.z=Math.PI*(q.turns-turn)+(idle?.176*Math.sin(j+t):0);
        grip.scale.setScalar(Math.max(.001,1-lift));grip.visible=lift<1;
        flame(t,power*(.65+.178*Math.sin(j+t*4.389))+.113);
        paint.forEach((ma,n)=>{
          const f=idle?.551+j*.176:q.faces[n];
          ma.color.copy(meat).lerp(glaze,clamp(f/.788)).lerp(brown,clamp((f-.823)*3.261));
          lines[n].forEach(o=>o.visible=f>.427);
          const bar=bars[n],w=1.666*clamp(f/burn);
          bar.scale.x=w;
          bar.position.x=-.836+w*.5;
          bar.material.color.copy(color(f>=.993?0xff3616:f>=ready?0x20f092:0xffc058));
        });
      });
      steam.forEach((o,j)=>{
        const a=(j*.609+t*(.346+.146*Math.sin(j)))%1;
        const burnt=s.sticks[j%3].scorched;
        o.visible=!k.reduced;
        o.position.set((j%3-1)*spacing+Math.sin(j*1.4+a*3.16)*.489,1.013+2.691*a,Math.sin(j*2.333)*1.863);
        o.scale.set(.111+a*.433,.171+a*.503,.144+a*.361);
        o.material.color.copy(color(burnt?0x211a1c:0xffead5));
        o.material.opacity=Math.sin(a*Math.PI)*(burnt?.296:.024+.084*power);
      });
      k.burst(s,v((s.last-1)*spacing,1,.479),.564);
      const back=Math.max(8.749,8.452/k.camera.aspect);
      if(idle)k.look(v(2.691,5.669,k.portrait?13.276:5.412),v(.11,.747,.3),-.075,54);
      else k.look(v(0,.709+back*.677,back*.736),v(0,.709,0),0,55);
      span=2/v(1,.709,0).project(k.camera).x;
    }
    draw.cursor=(x,y,s,i)=>[i.held?x:.5+(x-.5)*7.603/span,y];
    draw.pick=x=>(x-.5)*span;
    return draw;
  }
  flat.cursor=(x,y,s,i)=>[i.held?null:(x-.5)*7.603,null];
  function flat(c,s){
    c.textAlign="center";c.font=".57px sans-serif";
    s.sticks.forEach((q,j)=>{
      const x=spacing*(j-1);
      c.fillStyle=q.scorched?"#35212b":cooked(q)?"#32bf87":"#ffd072";
      c.fillRect(x-.123,-1.831,.246,4.5);
      c.fillText(cooked(q)?"완성":q.faces[q.side]>=ready?"뒤집기":String(j+1),x,-2.159);
      c.fillStyle=q.faces[q.side]>.811?"#91441c":"#ed8969";
      for(let n=0;n<4;n++)c.fillRect(x-.614,n*.837-1.507,1.228,.716);
    });
  }
  return {init,event,step,hud,build,flat,limit:60,shadows:6,pickFlat:x=>x,hotkeys:{Digit1:0,Digit2:1,Digit3:2},
    summary:s=>"정확한 굽기 "+s.perfect+"개 · 뒤집기 "+s.flips+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
