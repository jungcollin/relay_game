"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  function init(){return {x:0,aim:0,tilt:0,target:0,roll:0,fill:[0,0,0],flow:[],spill:0,tap:0,lit:-1};}
  function mouth(s,j){
    const a=s.roll,x=3.118*(j-1);
    return [x*Math.cos(a)-2.82*Math.sin(a),2.82*Math.cos(a)+x*Math.sin(a)];
  }
  function event(s,i,type){
    if(type==="up"){s.target=0;return;}
    if(i.key||type==="key")return;
    s.aim=clamp(i.hit?i.hit[0]:(i.x-.5)*13.222,-4.5,4.5);
    s.target=clamp(((i.hit?i.hit[1]:i.y)-.453)*4.642);
  }
  function step(s,i,dt){
    if(i.ax)s.aim=clamp(s.aim+i.ax*dt*5.418,-4.528,4.528);
    if(i.ay||i.key)s.target=i.ay>0||i.key==="Space"?1:0;
    if(!i.held&&!i.ay)s.target=0;
    s.tilt=approach(s.tilt,s.target,11.241);
    s.x=approach(s.x,s.aim,14.036);
    s.roll=(.111+.027*s.done)*Math.sin(2.298*s.elapsed)+.044*Math.sin(4.133*s.elapsed);
    const mouthY=5.392-.565*s.tilt;
    s.tap-=dt;
    if(s.tilt>.454&&s.tap<=0){
      s.tap=.035;
      s.flow.push({x:s.x,y:mouthY,v:1.663,amount:.00548+.00921*s.tilt});
    }
    s.flow=s.flow.filter(drop=>{
      drop.v+=31.721*dt;drop.y-=drop.v*dt;
      for(let j=0;j<3;j++){
        const [x,y]=mouth(s,j);
        if(Math.abs(drop.x-x)>.666||drop.y>y||drop.y<y-.212||s.fill[j]===1)continue;
        s.fill[j]=clamp(s.fill[j]+drop.amount);
        s.spill=0;
        if(s.fill[j]===1){
          s.done++;s.lit=j;s.score+=1318;
          tell(s,(j+1)+"번 등잔 점화","ok",.677);
          if(s.done===3){s.score+=Math.round((36-s.elapsed)*61)+200*(5-s.miss);win(s);}
        }
        return false;
      }
      if(drop.y>.308)return true;
      s.spill++;
      if(s.spill===10){
        s.spill=0;s.miss++;s.lit=-1;
        if(s.miss===5)fail(s,"기름을 다 흘렸어요");
        else tell(s,"흘림 "+s.miss+" / 5","miss",.623);
      }
      return false;
    });
  }
  function hud(s){
    const j=s.fill.findIndex((v,j)=>v<1&&Math.abs(mouth(s,j)[0]-s.x)<.66);
    return {label:"점화",count:s.done+" / 3",metric:"기름 · 흘림 "+s.miss+"/5",reading:s.fill.map(f=>Math.floor(f*100)).join(" · ")+"%",
      gauge:[(s.fill[0]+s.fill[1]+s.fill[2])/3],hot:s.tilt>.46&&j<0,
      cue:j<0?"주둥이를 입구 위로":s.fill[j]>.864?"손 떼기":s.tilt>.454?j+1+"번 등잔 · 주입 중":"아래로 당겨 붓기"};
  }
  function build(k){
    const {T,main,group,v,mat,box,ring,cylinder,m,path}=k;
    const deck=group(main),brass=k.metal(0xffbb54,.238),tin=k.metal(0x52666a);
    const oil=new T.MeshBasicMaterial({color:0xffb739});
    box(deck,m.walnut,0,-.283,0,11.391,.572,3.052,.086);
    box(deck,brass,0,-.134,1.535,11.24,.062,.052);
    for(const d of [-1,1]){
      box(deck,m.wood,d*4.923,-1.235,0,.51,1.756,2.5,.078);
      for(let n=0;n<2;n++)box(deck,brass,d*4.923,-.562-n*.796,0,.533,.123,2.552);
    }
    const ports=group(main,0,8.234,-1.779);
    for(const d of [-1,1]){
      const pane=k.texture(workshopMap);
      pane.repeat.set(.112,.164);pane.offset.set(d<0?.135:.748,.531);
      k.mesh(ports,new T.MeshBasicMaterial({map:pane}),new T.CircleGeometry(1.431,64),d*4.423,0,0);
      ring(ports,m.bronze,d*4.423,0,.037,1.504,.215).rotation.x=0;
      ring(ports,brass,d*4.423,0,.249,1.504,.067).rotation.x=0;
      for(let n=0;n<12;n++)k.oval(ports,brass,d*4.423+1.521*Math.cos(n*.523599),1.521*Math.sin(n*.523599),.276,.085);
    }
    const lamps=Array.from({length:3},(_,j)=>{
      const root=group(deck,3.118*(j-1));
      const lamp=lantern(k);root.add(lamp.lamp);
      lamp.lamp.position.y=1.303;lamp.lamp.scale.setScalar(1.448);
      cylinder(root,tin,0,.135,0,.776,.241,.902,8);
      ring(root,brass,0,.253,0,.747,.074);
      k.lathe(root,brass,0,0,0,[[.123,2.314],[.286,2.48],[.755,2.776],[.755,2.853],[.667,2.853],[.154,2.55],[.125,2.55]]);
      const rim=ring(root,brass,0,2.838,0,.715,.071);
      const level=cylinder(root,oil,0,.576,0,.538,1,.538,8);
      const progress=meter(k,root,0,-.318,1.549,1.881,.426,"#ffd88d","#2e1d19");
      return {...lamp,level,rim,progress};
    });
    const glazed=mat(0x1c8786,.198,.267);
    const pot=group(main),body=group(pot,-1.562,-.594,0);
    k.vase(body,brass,0,0,0,[[.516,-.616],[.698,-.492],[.824,-.247],[.81,.118],[.544,.411],[.357,.552],[.418,.595]]);
    ring(body,tin,0,-.532,0,.623,.049);ring(body,m.bronze,0,.024,0,.794,.045);
    k.lathe(body,glazed,0,0,0,[[.427,.563],[.458,.627],[.306,.742],[0,.79]]);
    k.oval(body,brass,0,.836,0,.13,.11,.13);
    path(body,tin,[[-.502,.331,0],[-.936,.499,0],[-1.246,.214,0],[-1.162,-.238,0],[-.663,-.355,0]],.105);
    path(body,brass,[[.538,-.262,0],[.951,-.056,0],[1.239,.431,0],[1.562,.594,0]],.139);
    cylinder(pot,m.iron,0,0,0,.181,.069).rotation.z=-1.271;
    const stream=Array.from({length:21},()=>k.oval(main,oil,0,0,0,.069,.239,.069));
    const green=new T.MeshBasicMaterial({color:0x66ffcb});
    const sight=ring(main,green,0,0,0,.179,.035);
    let width;
    function draw(s,t){
      const idle=s.mode==="menu",tilt=idle?.724:s.tilt;
      const dist=Math.max(11.402,12.756/k.camera.aspect);
      k.look(v(idle?4.872:0,6.876,dist),v(0,3.196,0));
      ports.visible=k.portrait;
      width=dist*k.camera.aspect*1.063;
      deck.rotation.z=idle?-.104:s.roll;
      pot.position.set(idle?1.029:s.x,5.392-.565*tilt,0);
      pot.rotation.z=-1.072*tilt;
      const idx=Math.round(s.x/3.118)+1;
      sight.position.set(s.x,mouth(s,idx)[1]+.185,0);
      sight.visible=!idle&&s.tilt<.476;
      sight.material=Math.abs(mouth(s,idx)[0]-s.x)<.666&&s.fill[idx]<1?green:oil;
      lamps.forEach(({lamp,flame,glow,level,rim,progress},j)=>{
        const f=idle?(j===1?.31:1):s.fill[j];
        level.visible=f>0;level.scale.y=f*.671;level.position.y=.591+level.scale.y/2;
        flame.visible=f>=1;flame.position.y=.339;
        flame.scale.set(1.412,k.reduced?1.4:1.494+.241*Math.sin(t*19.571+3*j),1.412);
        glow.intensity=f>=1?6.381:0;
        rim.material=idx===j&&sight.material===green&&!idle?green:brass;
        progress(Math.floor(f*100)+"%");
      });
      stream.forEach((dot,j)=>{
        const p=s.flow[j];dot.visible=!!p;
        if(p){dot.position.set(p.x,p.y,0);dot.scale.y=p.v*.026;}
      });
      if(s.lit>=0)k.burst(s,lamps[s.lit].lamp.getWorldPosition(v()),.461);
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*13.222/width,y];
    draw.pick=(x,y)=>[(x-.5)*width,y];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*13.222,(.5-y)*10];
  function flat(c,s){
    s.fill.forEach((f,j)=>{
      const [x,y]=mouth(s,j);
      c.fillStyle=f===1?"#ffd56f":"#3e7277";c.fillRect(x-.681,3-y,1.362,y);
      c.fillStyle="#ef9e2c";c.fillRect(x-.538,3,1.076,-f*y);
    });
    c.fillStyle="#ffcb71";c.fillRect(s.x-1.27,-3.113,1.317,1.102);
    for(const q of s.flow)c.fillRect(q.x-.074,3-q.y,.148,.298);
  }
  return {init,step,event,hud,build,flat,limit:36,shadows:8,pickFlat:(x,y)=>[x,.5-y/10],
    summary:s=>"등잔 "+s.done+"개 · 흘림 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
