"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const taps=[-2.4,-.8,.8,2.4],fall=.696;
  function init(seed=Math.floor(Math.random()*65536)){
    let previous=1;
    const queue=Array.from({length:13},(_,n)=>{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      previous=n?(previous+1+(seed>>>4)%3)%4:1;
      return previous;
    });
    return {x:0,vx:0,target:0,queue,drop:0,age:0,span:2.294,spill:[],streak:0,best:0};
  }
  function event(s,i,type){
    if(type==="down"&&i.choice>=0)s.target=taps[i.choice];
    if(!i.key&&i.choice<0&&(type==="down"||type==="move")){
      s.target=clamp(i.hit??(i.x-.5)*7.58,-2.84,2.84);
    }
  }
  function step(s,i,dt){
    if(i.ax)s.target=clamp(s.target+dt*6*i.ax,-2.84,2.84);
    const speed=8.935-s.done*.269;
    s.vx=approach(s.vx,clamp((s.target-s.x)*12,-speed,speed),22-s.done*.71);
    s.x+=s.vx*dt;
    s.age+=dt;
    if(s.age<s.span)return;
    const tap=s.queue[s.drop],x=taps[tap],dx=Math.abs(x-s.x);
    if(dx<.589){
      const pure=dx<.256&&Math.abs(s.vx)<1.169;
      s.done++;s.streak=pure?s.streak+1:0;s.best=Math.max(s.streak,s.best);
      s.score+=532+s.streak*98;
      tell(s,pure?"정중앙 ×"+s.streak:"송진 +1","ok",.441);
      if(s.done===9){s.score+=Math.round((36-s.elapsed)*61);win(s);return;}
    }else{
      s.miss++;s.spill.push(x);s.streak=0;
      tell(s,"흘림 "+s.miss+" / 5","hit",.461);
      if(s.miss===5){fail(s,"송진 다섯 방울을 흘렸어요");return;}
    }
    s.drop++;s.age=0;
    s.span=Math.max(1.012,1.926-s.drop*.111)+Math.abs(tap-s.queue[s.drop])*.09;
  }
  function hud(s){
    const j=s.queue[s.drop],d=taps[j]-s.x;
    const cue=Math.abs(d)<.336?"받기 · "+(j+1)+"번":(d<0?"← ":"")+(j+1)+"번 주둥이 밑으로 끌기"+(d>0?" →":"");
    return {label:"송진",count:s.done+" / 9",metric:"틀 위치",reading:"흘림 "+s.miss+" / 5",
      gauge:[.5+s.x/6,.5+(taps[j]-.589)/6,.5+(taps[j]+.589)/6],cue,hot:Math.abs(d)>.589&&s.span-s.age<.601};
  }
  function build(k){
    const {T,main,group,box,mesh,mat,m,v,cylinder,oval,ring}=k;
    const halo=lanternLight(k),bark=k.texture(pinebarkMap);
    bark.repeat.set(2,.548);
    const pine=mat(0xffffff,0,.817,{map:bark,bumpMap:bark,bumpScale:.082});
    const amber=mat(0xff9707,.25,.128,{emissive:k.color(0xf46603)});
    const lit=new T.MeshBasicMaterial({color:0xffec76});
    box(main,m.walnut,0,-.27,-.614,11.6,.54,5.262,.094);
    box(main,m.wood,0,.046,.15,7.574,.105,1.946,.031);
    for(const d of [-1,1]){
      box(main,m.brass,0,.164,d*.634,7.732,.084,.07,.021);
      box(main,m.walnut,d*3.698,3.149,-1.325,.395,6.31,.452,.059);
      for(const y of [.336,3.794,5.553])box(main,m.bronze,d*3.698,y,-1.325,.424,.252,.476,.029);
    }
    const beam=cylinder(main,pine,0,5.267,-1.473,.968,7.486,.968,64);
    beam.rotation.z=1.571;
    for(const d of [-1,1]){
      for(const n of [3.31,3.571])ring(main,m.bronze,d*n,5.267,-1.473,.991,.054).rotation.set(0,1.571,0);
      for(let n=0;n<3;n++){
        const x=d*(4.146+.601*n);
        const wax=cylinder(main,m.cream,x,.432+.185*n,.05,.256,.862+.37*n);
        ring(main,m.brass,x,.13,.05,.264,.045);
        oval(main,lit,x,wax.position.y*2+.203,.05,.087,.174,.087);
        halo(main,0xff8a21,2.43).position.set(x,wax.position.y*2+.267,.05);
      }
    }
    const nodes=taps.map((x,j)=>{
      const g=group(main,x,4.916,0);
      dialPlate(k,g,0,0,-.537,.414,.255,m.bronze);
      bezel(k,g,0,0,-.403,.341,.058,m.brass);
      dialPlate(k,g,0,0,-.169,.157,.544,m.brass);
      cylinder(g,m.bronze,0,-.073,0,.189,.367);
      ring(g,m.brass,0,-.203,0,.178,.032);
      const eye=dialPlate(k,g,0,.605,-.41,.307,.077,m.enamel);
      bezel(k,g,0,.605,-.361,.304,.039,m.brass);
      inscription(k,g,0,.605,-.352,.261,String(j+1));
      const glow=halo(g,0xff931b,2.77);
      glow.position.set(0,-.333,.125);
      const drop=group(g);
      k.lathe(drop,amber,0,0,0,[[.001,-.21],[.102,-.182],[.183,-.102],[.201,.012],[.164,.128],[.054,.259],[.001,.396]]);
      oval(drop,lit,-.057,.024,.182,.043,.074,.031);
      return {eye,glow,drop};
    });
    const holder=group(main),glass=mat(0xf2c687,.154,.083,{transparent:true,opacity:.215,depthWrite:false,side:T.DoubleSide});
    cylinder(holder,m.enamel,0,.286,0,.716,.288,.773);
    ring(holder,m.brass,0,.298,0,.762,.048);
    cylinder(holder,m.brass,0,.512,0,.476,.195,.644);
    mesh(holder,glass,new T.CylinderGeometry(.552,.549,1.12,40,1,true),0,1.15,0);
    for(let n=0;n<8;n++){
      const a=n*Math.PI/4;
      cylinder(holder,m.brass,.546*Math.sin(a),1.14,.546*Math.cos(a),.024,1.153,.023,8);
    }
    for(const y of [.614,1.702])ring(holder,m.brass,0,y,0,.56,.059);
    const candle=mat(0xffb734,.146,.311,{emissive:k.color(0x9a3604)});
    const sap=cylinder(holder,candle,0,.643,0,.514,1);
    cylinder(holder,m.coal,0,1.19,0,.029,1.306);
    const flame=group(holder,0,1.789,0),fire=blaze(k,flame,.589,1.011);
    const haloFire=halo(flame,0xff902b,3.139);haloFire.position.y=.467;
    const spill=Array.from({length:5},()=>oval(main,amber,0,.145,.247,.387,.046,.228));
    const lamp=new T.PointLight(0xff9621,1.277,8);
    main.add(lamp);
    let width=7.58;
    function draw(s,t,i,ending){
      const idle=s.mode==="menu",done=s.mode==="cleared";
      const fill=idle?.675:s.done/9;
      sap.scale.y=.017+fill*1.056;
      sap.position.y=.616+sap.scale.y/2;
      holder.position.x=s.x;
      flame.visible=idle||done;
      fire(t,idle?.816:done?clamp(ending*3.61):0);
      const j=s.queue[s.drop],u=clamp((s.age-s.span+fall)/fall);
      const stage=idle?.655:clamp(s.age/(s.span-fall));
      nodes.forEach(({eye,glow,drop},n)=>{
        const active=j===n&&!done;
        eye.material=active?lit:m.enamel;
        drop.visible=glow.visible=active;
        drop.scale.setScalar(.303+.697*stage);
        drop.position.y=-.253-.275*stage-u*u*2.658;
        glow.position.y=drop.position.y;
        glow.material.opacity=.219+.377*stage;
      });
      const y=nodes[j].drop.position.y+4.916;
      lamp.position.set(done?s.x:taps[j],done?2.143:y,.961);
      spill.forEach((p,n)=>{p.visible=n<s.miss;if(p.visible)p.position.set(s.spill[n]+Math.cos(n)*.12,.133,.036+n*.18);});
      if(s.impact)k.burst(s,v(s.spill.length&&s.notice.includes("흘림")?s.spill.at(-1):s.x,s.notice.includes("흘림")?.185:1.68,0),.459);
      const dist=Math.max(8.838,7.439/k.camera.aspect)/1.089;
      const room=idle?.93:1,zoom=done?clamp(ending*1.812):0;
      k.look(v(1.895*(idle?1:0)+s.x*zoom,3.92-zoom,dist*room*(1-.551*zoom)),v(s.x*zoom,2.927-.991*zoom,0),0,57);
      width=2/v(1,1.702,0).project(k.camera).x;
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*7.58/width,y];
    draw.pick=x=>(x-.5)*width;
    return draw;
  }
  flat.cursor=x=>[(x-.5)*7.58,null];
  function flat(c,s){
    for(const x of taps){c.fillStyle="#b57e51";c.fillRect(x-.197,-3,.394,.637);}
    const u=clamp((s.age-s.span+fall)/fall);
    c.fillStyle="#ffbd2f";c.beginPath();c.arc(taps[s.queue[s.drop]],-1.949+u*u*4.116,.229,0,6.284);c.fill();
    c.strokeStyle="#fbce8d";c.lineWidth=.093;c.strokeRect(s.x-.589,2.325,1.178,1.315);
    c.fillRect(s.x-.554,3.64-s.done*.139,1.108,s.done*.139);
  }
  return {init,step,hud,event,build,flat,pickFlat:x=>x,limit:36,hotkeys:{Digit1:0,Digit2:1,Digit3:2,Digit4:3},
    shadows:5,summary:s=>"최장 연속 "+s.best+"회 · 흘림 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
