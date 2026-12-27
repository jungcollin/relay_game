"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const ledges=[[0,2.441],[2.184,2.153],[-1.748,1.916],[1.753,1.746,.827],[-1.851,1.739],
    [.591,1.632,.684],[-.759,1.49],[.931,1.442,.475],[-1.73,1.72],[1.91,1.769,.676],
    [-1.403,1.573,.922],[2.579,1.558],[0,2.383]];
  const high=n=>1.88+1.922*n;
  const bulb=y=>2.201+2.875*(1-Math.exp(-((y-13.2)**2)/30.1));
  const shift=(j,t)=>ledges[j][0]+(ledges[j][2]||0)*Math.sin(2.29*t+j*.821);
  const surges=[9.43,17.84,25.91];
  function init(){return {x:0,y:high(0),vx:0,vy:0,pad:0,goal:0,sand:-1.067,
    point:false,air:0,buffer:0,landing:0,surges:0,exact:0};}
  function event(s,i,type){
    if(type==="key"){s.point=false;return;}
    if(type==="down")s.buffer=.147;
    if(i.key)s.point=false;
    else if(type==="down"||type==="move"){
      s.goal=i.hit??(i.x-.5)*10.91;s.point=true;
    }
  }
  function step(s,i,dt){
    const t=s.elapsed;
    for(const at of surges)if(t>=at&&t-dt<at){
      s.surges++;tell(s,"모래 쇄도","horn",.891);
    }
    s.sand+=dt*(.625+(surges.some(at=>t>=at&&t<at+1.143)?1.442:0));
    if(s.pad>=0){
      const n=s.pad;
      s.x+=shift(n,t)-shift(n,t-dt);
      if(s.buffer>0){s.vy=10.692;s.pad=-1;s.feedback="slide";s.buffer=0;}
    }
    s.buffer=Math.max(0,s.buffer-dt);
    s.landing=Math.max(0,s.landing-dt);
    const desired=s.point?clamp((s.goal-s.x)*7.93,-6.517,6.517):i.ax*6.168;
    s.vx=approach(s.vx,desired,s.pad>=0?19.1:13.8);
    s.x+=dt*s.vx;
    if(s.pad>=0&&Math.abs(s.x-shift(s.pad,t))>ledges[s.pad][1]*.5+.118)s.pad=-1;
    if(s.pad<0){
      s.air+=dt;
      const y0=s.y;
      s.vy-=20.362*dt;s.y+=s.vy*dt;
      if(s.vy<0){
        for(let j=ledges.length-1;j>=0;j--){
          if(y0<high(j)||s.y>high(j))continue;
          const delta=Math.abs(s.x-shift(j,t));
          if(delta>ledges[j][1]*.5+.118)continue;
          s.pad=j;s.y=high(j);s.vy=s.vx=s.air=0;s.point=false;s.landing=.212;
          if(j>s.done){
            s.done=j;
            if(delta<.337){s.score+=262;s.exact++;tell(s,"정중앙 +262","hit",.511);}
            else{s.score+=164;s.feedback="ok";}
          }else{s.miss++;tell(s,"아래 발판에 착지","switch",.444);}
          break;
        }
      }
    }
    const wall=bulb(s.y+.678)-.274;
    if(Math.abs(s.x)>wall){s.x=clamp(s.x,-wall,wall);s.vx*=.18;}
    if(s.y+.451<s.sand)fail(s,"모래에 묻혔어요");
    else if(s.pad===12){s.score+=Math.round((36-t)*24);win(s);}
  }
  function hud(s){
    const alert=surges.some(at=>s.elapsed>at-1.79&&s.elapsed<at);
    return {label:"최고 층",count:s.done+" / 12",metric:"모래와 간격",reading:(s.y-s.sand).toFixed(1)+" m",
      gauge:[(s.y-s.sand)/6],hot:alert||s.y-s.sand<1.46,
      cue:alert?"모래가 치솟습니다":s.pad<0?"끌어서 착지 보정":s.pad<12&&ledges[s.pad+1][2]?"이동 발판 · 앞을 겨냥하세요":"다음 발판을 탭하세요"};
  }
  function build(k){
    const {T,v,m,main,mesh,box,cylinder,lathe,ring,group,mat,camera}=k;
    const transparent=mat(0x9efaff,.39,.146,{transparent:true,opacity:.236,depthWrite:false,side:T.BackSide});
    const crystal=mat(0x94f1ff,.141,.195,{transparent:true,opacity:.797});
    const glass=lathe(main,transparent,0,0,0,Array.from({length:124},(_,j)=>{
      const y=j*.251-2.233;
      return [bulb(y),y];
    }),96);
    glass.renderOrder=-1;
    const white=new T.MeshBasicMaterial({color:0xfff1b2}),mint=new T.MeshBasicMaterial({color:0x4bffdd});
    for(const d of [-1,1]){
      cylinder(main,m.bronze,d*5.529,12.581,0,.279,31.601);
      cylinder(main,m.brass,d*5.529,12.581,.221,.122,31.334);
      for(let n=-1;n<12;n++)cylinder(main,m.brass,d*5.529,n*2.439,0,.365,.162);
      for(const a of [.038,.187]){
        k.path(main,a>.1?m.steel:white,Array.from({length:40},(_,j)=>{
          const y=j*.763-2;
          return [d*bulb(y)*Math.cos(a),y,bulb(y)*Math.sin(a)];
        }),a>.1?.033:.017);
      }
    }
    for(const y of [-1.867,12.893,13.461,27.95])ring(main,m.brass,0,y,0,bulb(y)+.079,.091);
    const platforms=ledges.map(([,w,move],j)=>{
      const pad=group(main,0,high(j),0);
      box(pad,crystal,0,-.144,0,w,.288,1.204,.065);
      box(pad,m.enamel,0,-.211,.307,w*.991,.134,.585,.062);
      const line=box(pad,mint,0,-.077,.609,w,.129,.044,.013);
      for(const d of [-1,1]){
        box(pad,m.brass,d*(w*.5-.047),-.137,0,.101,.292,1.291,.038);
        if(move)box(pad,white,d*.083,-.287,.638,.22,.053,.042).rotation.z=.524*d;
      }
      return {pad,line};
    });
    const trim=mat(0xf0ca4e,.4,.21);
    const arch=group(main,0,high(12),-.676);
    for(const d of [-1,1]){
      cylinder(arch,m.brass,d,1,0,.102,2);
      cylinder(arch,m.bronze,d,.197,0,.168,.394);
    }
    ring(arch,m.brass,0,2,0,1,.119,Math.PI).rotation.x=0;
    const map=k.texture(sandMap);
    const grit=mat(0xffe9c1,.03,.811,{map,bumpMap:map,bumpScale:.057});
    const sand=cylinder(main,grit,0,0,0,1,.488,1,72);
    const heap=lathe(main,grit,0,0,0,Array.from({length:63},(_,j)=>{
      const y=j*.445-2.477;return [bulb(y)-.036,y];
    }));
    // Reveal complete horizontal bands as the sand rises.
    const index=heap.geometry.index.array,bands=[];
    for(let row=0;row<62;row++)for(let j=0;j<56;j++){
      const start=(j*62+row)*6;
      bands.push(...index.subarray(start,start+6));
    }
    heap.geometry.setIndex(bands);
    const stream=cylinder(main,grit,0,12,-1.36,.131,32,.232,12);
    const dust=new T.BufferGeometry(),coords=new Float32Array(1000*3);
    const set=Array.from({length:1000},()=>[k.range(-.538,.538),k.range(-.51,.51),k.range(0,29),k.range(7.3,9.8)]);
    dust.setAttribute("position",new T.BufferAttribute(coords,3));
    const points=new T.Points(dust,new T.PointsMaterial({color:0xffd775,size:.07}));
    points.frustumCulled=false;main.add(points);
    const man=competitor(k,{kit:0x1d55ad,trim:0xffb52f,helmet:true,winter:true,number:null});
    let width;
    return Object.assign((s,t)=>{
      const idle=s.mode==="menu",clock=idle&&!k.reduced?t:s.elapsed;
      const y=s.y+1.41,h=idle?Math.max(16.74,13.19/camera.aspect):Math.max(12.81,10.91/camera.aspect);
      width=h*camera.aspect;
      k.look(v(0,y-.993,h*.935),v(0,y+.918,0));
      man.root.position.set(s.x,s.y,0);
      const side=Math.abs(s.vx)>.44?Math.sign(s.vx):Math.sign((ledges[Math.min(s.done+1,12)][0]-s.x)||1);
      man.root.rotation.y=side===1?-.313:Math.PI+.313;
      man.pose(climbingPose(clamp(s.air/.832),s.landing/.212,Math.abs(s.vx)/6.51));
      platforms.forEach(({pad,line},j)=>{
        pad.position.x=shift(j,clock);
        line.material=j===(s.pad<0?s.done:s.pad)+1?mint:j===s.pad?trim:m.steel;
        pad.visible=pad.position.y>s.sand-.059;
      });
      heap.geometry.setDrawRange(0,Math.max(0,Math.floor((s.sand+2.477)/.445))*6*56);
      sand.position.y=s.sand-.244;
      sand.scale.x=sand.scale.z=bulb(s.sand);
      stream.scale.x=stream.scale.z=surges.some(at=>s.elapsed>=at&&s.elapsed<at+1.143)?2.854:1;
      set.forEach(([x,z,u,rate],n)=>{
        const h=27.89-(u+clock*rate)%29;
        coords[n*3]=x;coords[n*3+1]=Math.max(s.sand,h);coords[n*3+2]=z-1.33;
      });
      dust.attributes.position.needsUpdate=true;
      k.burst(s,v(s.x,s.y+.049,.1),.408);
    },{
      pick:x=>(x-.5)*width,
      cursor:(x,y,s)=>k.screen(v((x-.5)*10.91,high(s.done+1),0))
    });
  }
  flat.cursor=(x,y,s)=>[(x-.5)*10.91,high(s.done+1)-s.y-2.221];
  function flat(c,s){
    c.translate(0,2.221);
    c.fillStyle="#f6b554";c.fillRect(-5,s.y-s.sand,10,11);
    ledges.forEach(([,w],j)=>{
      c.fillStyle=j===s.done+1?"#aefcea":"#8ebec9";
      c.fillRect(shift(j,s.elapsed)-w*.5,s.y-high(j),w,.235);
    });
    c.fillStyle="#123e9e";c.fillRect(s.x-.321,-1.187,.642,1.187);
  }
  return {init,prepare:"바로 위 발판을 눌러 뛰세요",event,step,hud,build,flat,pickFlat:x=>x,shift,limit:36,shadows:23,
    summary:s=>"최고 "+s.done+"층 · 정중앙 착지 "+s.exact+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
