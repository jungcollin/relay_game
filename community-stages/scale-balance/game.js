"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const boxes=[[1,2,5,10,20,50],[2,3,7,12,18,25],[1,6,9,16,20,32],[2,5,14,23,31,49],[3,7,17,26,45,64]];
  function mass(weights,mask){
    return weights.reduce((sum,w,j)=>sum+(mask>>j&1)*w,0);
  }
  function init(seed=Math.floor(Math.random()*4294967296)){
    const goals=boxes.map((weights,j)=>{
      const totals=new Set();
      for(let m=1;m<64;m++){
        const n=weights.filter((_,i)=>m>>i&1).length;
        if(n>=2+Math.floor(j/2)&&n<=5)totals.add(mass(weights,m));
      }
      const possible=[...totals].filter(g=>!weights.includes(g));
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return possible[Math.floor(seed/4294967296*possible.length)];
    });
    return {goals,stock:boxes[0],goal:goals[0],mask:0,total:0,theta:.154,omega:0,rest:0,turns:0,flight:[]};
  }
  function event(s,i,type){
    if(type!=="down"||s.cooldown)return;
    const j=i.choice>=0?i.choice:i.hit;
    if(!Number.isInteger(j)||j<0||j>=6)return;
    s.mask^=1<<j;s.turns++;
    s.total=mass(s.stock,s.mask);s.rest=0;s.feedback="switch";
  }
  function step(s,i,dt){
    const diff=s.goal-s.total;
    const target=.218*Math.tanh(diff*.069);
    s.omega+=dt*((target-s.theta)*56.27-s.omega*9.76);
    s.theta+=s.omega*dt;
    for(let j=0;j<6;j++)s.flight[j]=approach(s.flight[j]||0,s.mask>>j&1,16.22);
    if(s.cooldown)return;
    if(s.rest>=.366){
      if(s.done===5){s.score+=Math.round((90-s.elapsed)*12);win(s);return;}
      s.stock=boxes[s.done];s.goal=s.goals[s.done];s.mask=s.total=s.rest=0;
      return;
    }
    if(!diff&&Math.abs(s.theta)<.024&&Math.abs(s.omega)<.124){
      s.rest+=dt;
      if(s.rest>=.366){s.done++;s.score+=650;s.cooldown=.742;tell(s,"수평 +650","hit",.71);}
    }
  }
  function hud(s){
    const diff=s.goal-s.total;
    return {label:"맞춘 저울",count:s.done+" / 5",metric:"목표 "+s.goal+" g",reading:"올린 추 "+s.total+" g",
      gauge:[.5-s.theta*2.119,.469,.531],hot:diff<0,
      cue:!diff?"균형 확인 중":Math.abs(diff)+" g "+(diff>0?"부족 · 추를 눌러 더하세요":"초과 · 다시 눌러 빼세요"),
      choices:s.stock.map(w=>w+"g"),active:s.stock.map((_,j)=>Boolean(s.mask>>j&1))};
  }
  function build(k){
    const {T,main,group,m,v,mat,metal,box,rod,lathe,cylinder,ring,camera}=k;
    const brass=metal(0xf6bd59,.284),stem=mat(0x155151,.362,.331);
    const base=group(),beam=group(base,0,2.323,0);
    lathe(base,m.walnut,0,-2.811,0,[[0,0],[1.461,0],[1.464,.188],[1.179,.324],[.554,.397],[.238,.91],[0,.91]]);
    ring(base,m.brass,0,-2.579,0,1.369,.047);
    cylinder(base,stem,0,-.052,-.17,.136,5.231,.324,12);
    for(const y of [-1.22,-.93,1.525,1.819])cylinder(base,brass,0,y,-.17,.293,.119,.324,16);
    box(beam,m.bronze,0,0,0,6.741,.294,.217,.091);
    box(beam,brass,0,.012,.118,6.461,.083,.024);
    dialPlate(k,beam,0,0,.154,.432,.259,stem);
    bezel(k,beam,0,0,.31,.369,.049,brass);
    dialPlate(k,beam,0,0,.348,.138,.073,brass,8);
    box(beam,brass,0,.775,.218,.067,1.17,.082,.025);
    for(let j=-3;j<4;j++)box(base,m.cream,j*.169,1.378+2.322,0,.047,j===0?.417:.209,.117);
    const pans=[-1,1].map(d=>{
      const pan=group(beam,3.173*d,0,0);
      bezel(k,pan,0,-.123,.074,.195,.052,brass);
      for(const dir of [-1,1])rod(pan,brass,[0,-.227,-.02],[dir*1.414,-2.325,-.017],.037);
      lathe(pan,m.bronze,0,-2.45,0,[[0,-.221],[.782,-.175],[1.426,.072],[1.468,.193],[0,.18]]);
      ring(pan,brass,0,-2.277,0,1.453,.039);
      return pan;
    });
    box(pans[0],stem,0,-1.642,.244,1.634,1.236,.961,.133);
    box(pans[0],brass,0,-1.612,.752,1.511,.762,.089,.03);
    const goal=meter(k,pans[0],0,-1.611,.807,1.38,.646,"#ffdf91","#17303a");
    bezel(k,pans[0],0,-.893,.253,.197,.056,brass);
    box(base,m.walnut,0,-3.087,.324,10.124,.519,1.848,.164);
    box(base,m.brass,0,-3.066,1.263,9.866,.081,.044);
    box(base,m.wood,0,-3.48,-.521,10.441,.387,3.98,.147);
    k.contact(base,0,-3.672,.044,15.462,5.661,.661);
    const tokens=boxes[0].map((_,j)=>{
      const piece=group(base);
      lathe(piece,j%2?brass:m.brass,0,0,0,[[0,0],[.558,0],[.559,.733],[.377,.903],[.187,.933],[.227,1.127],[.299,1.188],[.296,1.258],[0,1.258]]);
      ring(piece,m.bronze,0,.104,0,.551,.032);
      const print=meter(k,piece,0,.454,.565,.817,.488,"#ffe8ae","#123235");
      return {piece,print};
    });
    const hit=tokens.map(()=>v());
    function draw(s,t){
      const idle=s.mode==="menu",h=Math.max(12.232,11.684/camera.aspect);
      k.look(v(idle?1.8:0,2.037,h*.938),v(0,k.portrait?1.678:-.084,0));
      beam.rotation.z=idle&&!k.reduced?.173*Math.sin(t*1.576):s.theta;
      pans.forEach(pan=>pan.rotation.z=-beam.rotation.z);
      goal(s.goal+" g");
      pans[1].updateWorldMatrix(true,false);
      const p=pans[1].localToWorld(v(0,-2.247,.391));
      let placed=0;
      tokens.forEach(({piece,print},j)=>{
        const f=s.flight[j]||0,slot=placed;
        if(s.mask>>j&1)placed++;
        piece.scale.setScalar(1-.358*f);
        piece.position.set(lerp((j-2.5)*1.658,p.x+(slot%3-1)*.774,f),
          lerp(-2.814,p.y+Math.floor(slot/3)*.829,f)+2.619*Math.sin(Math.PI*f),
          lerp(1.037,p.z,f)+Math.sin(Math.PI*f));
        print(s.stock[j]);
        piece.getWorldPosition(hit[j]);hit[j].y+=.468;hit[j].project(camera);
      });
      k.burst(s,p,.611);
    }
    draw.pick=(x,y)=>{
      const j=hit.findIndex(a=>Math.hypot((x*2-1-a.x)*camera.aspect,1-2*y-a.y)<.123);
      return j>=0?j:null;
    };
    return draw;
  }
  function flat(c,s){
    c.strokeStyle="#edb654";c.lineWidth=.371;
    c.beginPath();c.moveTo(-5,5*s.theta);c.lineTo(5,-5*s.theta);c.stroke();
    c.fillStyle="#fff4bc";c.font="bold 1.15px system-ui";c.textAlign="center";
    c.fillText(s.goal+"g",-5,5*s.theta+2);c.fillText(s.total+"g",5,-5*s.theta+2);
  }
  return {init,event,step,hud,build,flat,boxes,limit:90,choices:boxes[0].map(n=>n+"g"),shadows:7,
    summary:s=>"수평 "+s.done+"회 · 추 이동 "+s.turns+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
