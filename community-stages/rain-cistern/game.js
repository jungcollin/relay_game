"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const outlet=(s,n)=>s.tilt[n]+s.wind;
  function init(){
    return {tilt:[-.732,.688,-.617],side:0,rain:[.34,.17,.04],wind:0,strong:0,gutter:0,
      flow:0,saved:0,litres:0,lost:0,peak:0};
  }
  function event(s,i,type){
    if(type==="down")s.side=i.choice>=0?i.choice:i.hit??clamp(Math.floor(i.x*3),0,2);
    if(type==="move"&&i.drag)s.tilt[s.side]=clamp(s.tilt[s.side]+i.dx*4.373,-1,1);
  }
  function step(s,i,dt){
    const t=s.elapsed;
    s.tilt[s.side]=clamp(s.tilt[s.side]+dt*i.ax*1.114,-1,1);
    s.wind=.41*Math.sin(t*.667)+.147*Math.sin(t*1.387);
    const cloud=.981-.981*Math.cos(t*.573);
    const shower=1+.784*Math.max(0,Math.sin(t*1.023-1.338))**2;
    let incoming=0,runoff=0;
    for(let n=0;n<3;n++){
      s.rain[n]=shower*(.104+.669*Math.exp(-2.243*(n-cloud)**2));
      const total=27.112*s.rain[n];
      const caught=clamp((.493-Math.abs(outlet(s,n)))*3.824);
      incoming+=total*caught;
      runoff+=total*(1-caught);
    }
    s.strong=s.rain.indexOf(Math.max(...s.rain));
    s.flow=incoming;s.lost+=dt*runoff;
    s.gutter+=incoming*dt;
    const released=Math.min(s.gutter,dt*24.597);
    s.gutter-=released;s.peak=Math.max(s.peak,s.gutter);
    if(s.gutter>67.7)return fail(s,"홈통이 넘쳤어요");
    if(Math.floor(s.litres/75)<Math.floor((s.litres+released)/75))s.feedback="ok";
    s.litres=Math.min(600,s.litres+released);s.done=Math.floor(s.litres);
    if(s.done===600){
      s.score=Math.round(5611+3276*600/(600+s.lost)+(36-t)*121);
      win(s);
    }
  }
  function hud(s){
    const n=s.strong,offset=outlet(s,n);
    const cue=s.gutter>54?"홈통 위험 · 옆으로 빼기":Math.abs(offset)>.24?(n+1)+"번 지붕 "+(offset>0?"← 왼쪽으로 끌기":"오른쪽으로 끌기 →"):
      (n+1)+"번 집 · 집수 중";
    return {label:"빗물",count:s.done+" L",cue,hot:s.gutter>54,metric:"홈통 "+Math.round(s.gutter/67.7*100)+"%",
      reading:"유입 "+Math.round(s.flow)+" L/s",gauge:[s.gutter/67.7,0,.8]};
  }
  function build(k){
    const {T,main,group,mesh,box,cylinder,mat,m,look,v,color,range,ring}=k;
    k.sun.intensity=.593;k.skyLight.intensity=.683;
    const district=[],lanes=[];
    for(let n=-2;n<=2;n++)for(let j=0;j<4;j++){
      district.push([n*5.455,-1.1,7.287+5.388*j,5.042,range(1.933,3.448),4.864,.049*n]);
    }
    village(k,district);
    const glow=hex=>new T.MeshBasicMaterial({color:color(hex)});
    const gold=glow(0xffce38),teal=glow(0x49ffe5),red=glow(0xff3321),glass=glow(0x94dcff);
    const jet=torrent(k),tank=group(main,0,0,3.486);
    const fill=mat(0x31a8d5,.107,.129,{emissive:color(0x145581)});
    const blocks=mat(0x404956,.049,.714,{bumpMap:m.iron.bumpMap,bumpScale:.127});
    box(main,k.haze(blocks),0,-.672,-2.27,67,.712,52);
    for(let j=-9;j<15;j++)for(let n=-11;n<=11;n++)lanes.push([n*1.169,-.327,j*.961-8.157,1.141,.102,.918,n%2===j%2?0x4f596a:0x4b5357]);
    k.instances(new T.BoxGeometry(),mat(0xffffff,.052,.311),lanes);
    for(const d of [-1,1]){
      for(let n=0;n<5;n++){
        const z=1.977+n*1.573;
        cylinder(main,m.walnut,d*6.411,.454,z,.104,1.416);
        if(n<4)for(const y of [.164,.793])box(main,m.wood,d*6.411,y,z+.78,.11,.166,1.56);
        if(n%3)continue;
        const x=d*4.633;
        k.vase(main,m.wood,x,-.24,z,[[.468,0],[.553,.235],[.557,.981],[.476,1.185]]);
        for(const y of [-.022,.691,.946])ring(main,m.iron,x,y,z,.548,.038);
        cylinder(main,fill,x,.792,z,.479,.044);
      }
    }
    const roofs=[0xb65533,0x257c86,0xac5522].map((hex,n)=>{
      const x=(n-1)*3.634;
      const home=group(main,x,0,-1.752);
      const sail=group(home,0,4.193,0);
      const paint=mat(hex,.263,.364);
      box(home,m.cream,0,1.186,0,2.919,2.892,3.681,.047);
      for(const d of [-1,1]){
        for(const f of [-1,1])box(home,m.wood,1.432*d,1.284,1.816*f,.147,3.152,.171);
        box(home,m.walnut,.911*d,1.484,1.899,.849,1.194,.13);
        box(home,gold,.911*d,1.484,1.976,.727,1.09,.047);
        box(home,m.walnut,.911*d,1.484,2.013,.074,1.136,.052);
        box(home,m.walnut,.911*d,1.486,2.01,.746,.072,.052);
        cylinder(home,m.iron,0,3.316,d*1.423,.17,1.613);
        cylinder(home,m.brass,0,4.206,d*1.556,.314,.489).rotation.x=Math.PI/2;
        box(sail,m.brass,1.604*d,0,0,.086,.158,4.066);
      }
      for(let j=-6;j<=6;j++){
        cylinder(sail,paint,j*.249,.044,0,.153,4.042,.153,10).rotation.x=Math.PI/2;
      }
      box(sail,m.walnut,0,-.093,0,3.277,.184,4.008);
      const rail=box(sail,m.brass,0,.037,2.011,3.251,.253,.158);
      const collector=group(home,0,2.227,3.039);
      k.vase(collector,m.bronze,0,0,0,[[.156,0],[.167,.207],[.579,.534],[.616,.621]],.052);
      const halo=ring(collector,teal,0,.64,0,.579,.046);
      for(let e=0;e<=n;e++)box(collector,m.cream,(e-n*.5)*.136,.437,.568,.069,.233,.061);
      k.path(main,m.bronze,[[x,2.306,1.287],[x,2.067,1.964],[x*.814,1.693,2.134],[0,1.631,2.235]],.136);
      return {x,home,sail,rail,halo};
    });
    const glassWall=mat(0x7daac3,.145,.291,{transparent:true,opacity:.246,side:T.DoubleSide,depthWrite:false});
    cylinder(tank,glassWall,0,.627,0,1.603,1.747);
    const level=cylinder(tank,fill,0,0,0,1.561,1);
    ring(tank,m.brass,0,1.511,0,1.592,.108);
    ring(tank,m.bronze,0,-.107,0,1.602,.164);
    for(let n=-4;n<=4;n++){
      const a=n*.644;cylinder(tank,m.iron,1.639*Math.sin(a),.645,1.639*Math.cos(a),.042,1.691);
    }
    box(tank,m.iron,0,1.893,-1.807,2.971,.426,.557);
    const gauge=box(tank,teal,0,1.943,-1.807,2.735,.447,.586);
    const spout=cylinder(tank,jet.water,0,1.109,-1.054,.177,1.143);
    const count=469;
    const rain=new T.InstancedMesh(new T.BoxGeometry(.014,.284,.013),glass,count);
    const spray=new T.InstancedMesh(new T.IcosahedronGeometry(.068),glass,198);
    main.add(rain,spray);
    rain.frustumCulled=spray.frustumCulled=false;
    const loc=Array.from({length:count},()=>[range(-1.797,1.797),range(0,1),range(-3.3,.573)]);
    const drop=new T.Object3D();
    function draw(s,t){
      const idle=s.mode==="menu",a=k.focus;
      const wind=idle?.142:s.wind;
      const scale=idle?.648:s.litres/600;
      jet.update(t);
      level.position.y=.811*scale-.144;level.scale.y=.078+1.622*scale;
      gauge.scale.x=Math.max(.027,2.735*(idle?.688:s.gutter/67.7));gauge.material=s.gutter>54?red:teal;
      spout.visible=idle||s.flow>.01||s.gutter>0;
      spout.scale.y=1.991-1.623*scale;
      spout.position.y=.908+scale*.809;
      let drops=0;
      for(const [j,p] of roofs.entries()){
        const tilt=idle?.312*Math.sin(j*3-1):s.tilt[j];
        const volume=idle?.612:s.rain[j];
        p.sail.rotation.z=-tilt*.433;
        p.rail.material=s.strong===j?gold:m.brass;
        p.halo.material=Math.abs(tilt+wind)<.397?teal:gold;
        for(let n=0;n<66;n++){
          const u=(t*1.446+n*.0931)%1;
          const x=(tilt+wind*u)*1.263;
          const h=4.277-.461*tilt*tilt;
          const spill=Math.abs(tilt+wind)>.452&&n%3===0;
          drop.position.set(p.x+x+.076*Math.sin(61*n),h-u*u*(h-(spill?-.051:2.729)),.336+u*1.012+.083*Math.sin(3*n));
          drop.scale.setScalar(Math.sqrt(volume)*1.218);drop.scale.y*=1.692;drop.rotation.set(.318,.733,0);
          drop.updateMatrix();spray.setMatrixAt(66*j+n,drop.matrix);
        }
        for(let n=0;n<146;n++){
          if(n>volume*97+4)break;
          const [x,f,z]=loc[n+146*j];
          const y=(1-(t*1.131+f)%1)*9.281;
          drop.position.set(p.x+x-wind*y*.33,4.254+y,z);drop.scale.set(1.973,1.751,1.483);
          drop.rotation.z=wind*.33;drop.updateMatrix();rain.setMatrixAt(drops++,drop.matrix);
        }
      }
      rain.count=drops;
      rain.instanceMatrix.needsUpdate=spray.instanceMatrix.needsUpdate=true;
      rain.visible=!k.reduced;
      const back=k.portrait?20.826:11.239;
      look(v(lerp(0,6.381,a),2.312+back*.791,lerp(back,.93*back,a)),v(0,2.21,.973),0,54);
    }
    draw.cursor=(x,y,s,i)=>{
      const roof=roofs[i.held?s.side:clamp(Math.floor(x*3),0,2)];
      const [u,v]=k.screen(k.v(roof.x,4.171,-1.712));
      return [u+(i.held?x-i.startX:0),v];
    };
    draw.pick=x=>{
      const dist=roofs.map(p=>Math.abs(v(p.x,4.171,-1.712).project(k.camera).x-(2*x-1)));
      return dist.indexOf(Math.min(...dist));
    };
    return draw;
  }
  function flat(c,s){
    for(let j=0;j<3;j++){
      const x=(j-1)*2.558;
      c.save();c.translate(x,-1.446);c.rotate(s.tilt[j]*.548);
      c.fillStyle=s.strong===j?"#ffb74c":"#b05726";c.fillRect(-1.14,-.18,2.28,.36);c.restore();
      c.fillStyle="#7ce1ff";
      c.fillRect(x+outlet(s,j)-.113,-1.163,.237,s.rain[j]*1.632);
      c.fillStyle="#ffca83";c.fillRect(x-.464,.67,.927,.173);
    }
    c.fillStyle="#2fcbef";c.fillRect(-1.561,3.83,3.122,-s.litres/260);
  }
  return {init,event,step,hud,build,flat,limit:36,shadows:14,mist:[0x8fa1b1,21,44],hotkeys:{Digit1:0,Digit2:1,Digit3:2},
    summary:s=>"빗물 600 L · 최고 수위 "+Math.round(s.peak*100/67.7)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
