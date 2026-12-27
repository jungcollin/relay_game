"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const targets=[12,15.5,17];
  const goal=s=>targets[Math.min(s.done,2)];
  const dose=s=>goal(s)-s.mixed<=3.651?.5:2;
  function init(){return {volume:0,mixed:0,swirl:0,angle:0,foam:0,rest:0,drops:[],fine:0,shots:0};}
  function event(s,i,type){
    if(s.done>=3||type!=="up"||i.hold>.219||s.cooldown)return;
    const size=dose(s);
    s.volume+=size;
    s.drops.push({age:0,size});s.shots++;s.fine+=size===.5?1:0;
    s.cooldown=.158;s.feedback=size===.5?798:423;
  }
  function step(s,i,dt){
    if(s.cooldown>.169)return;
    const agitate=i.held&&i.hold>.215;
    s.swirl=approach(s.swirl,agitate?1:0,5.21);
    s.angle+=dt*s.swirl*10.679;
    s.foam=clamp(s.foam+dt*(agitate?.397+s.done*.049:-.673));
    if(s.foam===1)return fail(s,"시료가 넘쳤어요");
    for(const d of s.drops)d.age+=dt;
    while(s.drops[0]?.age>.348)s.drops.shift();
    const liquid=s.volume-s.drops.reduce((u,d)=>u+d.size,0);
    if(liquid>goal(s)+.301)return fail(s,"종말점을 넘었어요");
    s.mixed=Math.min(liquid,s.mixed+dt*(.148+s.swirl*(6.913-.729*s.done)));
    if(s.mixed>=goal(s)-.301&&s.volume-s.mixed<.024&&s.swirl<.128){
      s.rest+=dt;
      if(s.rest>.596){
        s.done++;s.score+=1280;
        if(s.done===3){s.score+=Math.round(46-s.elapsed)*52;return win(s);}
        tell(s,"종말점 확인 · 다음 시료","ok",1.097);
        Object.assign(s,{volume:0,mixed:0,swirl:0,foam:0,rest:0,cooldown:1.083});
      }
    }else s.rest=0;
  }
  function hud(s){
    const remaining=goal(s)-s.volume;
    return {label:"분석",count:s.done+" / 3",metric:"주입　"+dose(s)+" mL씩",reading:"총 "+s.volume+" / "+goal(s)+" mL",
      gauge:[s.volume/19,(goal(s)-.31)/19,(goal(s)+.31)/19],hot:remaining<0||s.foam>.674,
      cue:s.cooldown>.208?"시료 교환":s.foam>.674?"넘침 주의 · 손 떼기":s.rest>0?"색 변화 확인 중":
        remaining<=0&&s.volume-s.mixed<.218?"손을 놓고 관찰":remaining<dose(s)||s.volume-s.mixed>6?
        "길게 눌러 섞기":dose(s)===.5?"미세 주입 · 살짝 탭":"탭으로 한 방울"};
  }
  function build(k){
    const {T,v,main,m,group,box,mat,metal,lathe,ring,oval,path,cylinder}=k;
    const navy=mat(0x1d4759,.32,.26),brushed=metal(0xd2c4a2);
    const crystal=mat(0xcef7ff,.462,.057,{side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.227});
    const glint=new T.MeshBasicMaterial({color:0xf9feff});
    const serum=mat(0xb62858,.49,.089,{emissive:k.color(0x842143)});
    cylinder(main,navy,0,-.476,-1.23,3.779,.848,3.884,80);
    k.contact(main,0,-.915,-1.208,10.473,9.317,.67);
    ring(main,brushed,0,-.79,-1.23,3.847,.074);
    ring(main,m.brass,0,-.191,-1.23,3.809,.051);
    const tray=group(main,0,0,-1.23);
    cylinder(tray,m.steel,0,-.023,0,3.617,.174,3.617,64);
    const neutral=[0x22b6d7,0xff8c21,0x8444cc],reacted=[0xff4678,0x5bd161,0x338ef8];
    const portion=2*Math.PI/3;
    const rack=targets.map((goal,n)=>{
      const a=n*portion;
      const base=group(tray,Math.sin(a)*2.284,0,Math.cos(a)*2.284);
      base.rotation.y=a;
      cylinder(base,m.enamel,0,.128,0,1.292,.124);
      ring(base,m.brass,0,.213,0,1.196,.061);
      const flask=group(base,0,.246,0);
      lathe(flask,crystal,0,0,0,[[0,0],[1.079,.05],[1.148,.193],[1.139,.34],[.418,1.889],
        [.301,2.118],[.301,2.973],[.402,3.04],[.36,3.113],[.296,3.118]],64);
      ring(flask,glint,0,3.061,0,.354,.031);
      ring(flask,crystal,0,.142,0,1.141,.048);
      for(let d of [-1,1]){
        path(flask,glint,[[d*.941,.157,.597],[d*.889,.415,.604],[d*.414,1.626,.375]],d<0?.029:.011);
        path(flask,glint,[[d*.215,2.136,.193],[d*.215,2.917,.193]],.019);
      }
      const fill=mat(neutral[n],.148,.137);
      const fluid=lathe(flask,fill,0,0,0,[[0,.079],[1.016,.079],[1.113,.203],[1.109,.338],[.497,1.661],[0,1.661]],64);
      const original=fluid.geometry.attributes.position.array.slice();
      const bubbles=Array.from({length:16},(_,j)=>{
        const radius=k.range(.014,.049);
        return oval(flask,j%4?glint:serum,0,0,0,radius);
      });
      const streaks=[-1,1].map(d=>path(flask,serum,
        Array.from({length:14},(_,j)=>[Math.cos(j*.435)*d*.532,j*.008,Math.sin(j*.435)*d*.532]),.039));
      for(let j=0;j<8;j++){
        const y=.443+j*.166,z=1.126-(y-.341)*.453;
        box(flask,glint,0,y,z,j%2?.148:.278,.024,.017);
      }
      return {flask,fluid,original,streaks,bubbles,from:k.color(neutral[n]),to:k.color(reacted[n])};
    });
    const x=-3.647;
    cylinder(main,m.steel,x,2.643,.325,.103,6.431);
    cylinder(main,m.iron,x,.359,.325,.239,.906);
    cylinder(main,brushed,x,4.937,.325,.254,.495);
    k.rod(main,brushed,[x,4.95,.325],[0,4.95,1.054],.091);
    const tip=group(main,0,3.901,1.054);
    lathe(tip,crystal,0,0,0,[[.062,0],[.089,.293],[.192,.554],[.197,2.604]]);
    const reservoir=cylinder(tip,serum,0,1.371,0,.17,1.772);
    for(let j=0;j<9;j++)box(tip,m.iron,0,1.267+.143*j,.194,j%2?.112:.214,.026,.023);
    for(const y of [.524,1.049,2.613])ring(tip,brushed,0,y,0,.201,.063);
    const valve=box(tip,navy,0,.478,.157,.891,.143,.281,.058);
    const droplets=Array.from({length:3},()=>oval(main,serum,0,0,1.054,.129,.187,.129));
    const foam=box(main,new T.MeshBasicMaterial({color:0xff5927}),0,-.764,2.677,2.621,.061,.049);
    box(main,navy,0,-.429,2.504,2.257,.809,.308,.064);
    const display=meter(k,main,0,-.397,2.671,2.157,.568);
    return (s,t)=>{
      const idle=s.mode==="menu",n=idle?1:Math.min(s.done,2);
      const mix=idle?.67:s.swirl;
      const theta=idle&&!k.reduced?t*3.2:s.angle;
      const turn=clamp((s.cooldown-.169)/.914);
      tray.rotation.y=-(n-turn*turn*(3-2*turn))*portion;
      k.look(v(idle?-3.045:.273,4.542,Math.max(11.732,9.184/k.camera.aspect)),v(-.169,2.386,0));
      valve.rotation.z=-.534*s.cooldown;
      reservoir.scale.y=1.772*(1-(s.volume||0)/21);
      reservoir.position.y=.494+reservoir.scale.y/2;
      foam.scale.x=Math.max(.001,s.foam*2.621);
      display("혼합 "+(idle?15.5:Math.round(s.mixed*10)/10)+" mL");
      rack.forEach(({flask,fluid,original,streaks,bubbles,from,to},j)=>{
        const active=j===n;
        const f=active?mix:0;
        flask.position.x=.147*Math.sin(theta)*f;
        flask.position.z=.147*Math.cos(theta)*f;
        flask.rotation.set(.043*f*Math.cos(theta),0,.056*f*Math.sin(theta));
        const mixed=j<n?1:active?(idle?.846:s.mixed/goal(s)):0;
        const height=.67+.828*mixed;
        fluid.material.color.copy(from).lerp(to,.147*mixed+.853*clamp((mixed-.813)/.187));
        const pos=fluid.geometry.attributes.position;
        for(let b=0;b<pos.count;b++){
          if(original[b*3+1]<1.58)continue;
          const radius=(1.113-(height-.339)*.46)/.497;
          const x=original[b*3]*radius,z=original[b*3+2]*radius;
          pos.setXYZ(b,x,height+.127*f*(x*Math.cos(theta)+z*Math.sin(theta)),z);
        }
        pos.needsUpdate=true;
        streaks.forEach(st=>{
          st.visible=active&&(idle||s.volume-s.mixed>.141);
          st.position.y=height+.031;st.rotation.y=theta;st.scale.x=st.scale.z=1.65-.813*mixed;
        });
        bubbles.forEach((b,j)=>{
          const u=(j*.618+theta*.036)%1;
          b.visible=active&&(idle||s.foam>j/22);
          b.position.set(Math.sin(j*2.411+theta)*.336,height+.76*u*Math.max(f,s.foam),Math.cos(j*2.411+theta)*.336);
        });
      });
      droplets.forEach((b,j)=>{
        const d=s.drops[j];
        b.visible=!!d;
        if(d){b.position.y=3.901-21.674*d.age**2;b.scale.set(.086,.156,.086).multiplyScalar(Math.cbrt(d.size));}
      });
      k.burst(s,v(0,1.28,1.23),.426);
    };
  }
  function flat(c,s){
    c.fillStyle="#d7eeff";c.fillRect(-2,-2.8,4,5.61);
    c.fillStyle="#1261b5";c.fillRect(-1.9,2.67,3.8,-4.74*s.mixed/goal(s));
    c.fillStyle="#ff5015";c.fillRect(-2,3,4*s.foam,.344);
  }
  return {init,event,step,hud,goal,dose,build,flat,limit:46,shadows:9,
    summary:s=>s.shots+"방울 · 미세 주입 "+s.fine+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
