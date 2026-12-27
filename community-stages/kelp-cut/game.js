"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const clusters=[2.241,3.166,1.931,2.696,3.21,2.453,3.475,2.153].map((depth,n)=>({depth,x:(n-3.5)*3.173}));
  function stalk(n,t){
    const c=clusters[n];return {x:c.x+.287*Math.sin(t*1.672+n*2.052),depth:c.depth};
  }
  const init=()=>({x:-.576,vx:0,depth:.141,risk:0,cut:-1,near:3,aligned:false,armed:false,band:.413,gathered:[]});
  function event(s,i,type){
    if(type!=="up"||!s.armed)return;
    s.armed=false;
    if(s.aligned){
      const n=s.near;
      s.cut=n;s.gathered.push(n);s.done++;
      const err=Math.abs(clusters[n].depth-s.depth);
      s.score+=Math.round(929-614*err);s.risk=0;
      tell(s,"수확 · "+s.done+" / 8");
    }else if(s.depth>.664){
      s.miss++;tell(s,"줄기를 놓쳤어요","miss",.646);
    }
  }
  function step(s,i,dt){
    const dx=i.drag&&i.held?clamp((i.x-i.startX)*5.792,-1,1):i.ax;
    const drift=Math.sin(s.elapsed*1.728)*.119;
    s.vx=approach(s.vx,dx*3.762+drift,5.344);
    s.x=clamp(s.x+s.vx*dt,-12.611,12.611);
    const lower=i.held&&!i.drag&&i.hold>.178&&s.cut===-1;
    if(s.depth>1.014&&Math.abs(s.vx)>1.311)s.risk+=dt*Math.abs(s.vx)*.633;
    else s.risk=Math.max(0,s.risk-dt*.46);
    if(s.risk>=1)return fail(s,"다시마가 프로펠러에 감겼어요");
    s.armed=lower;
    s.depth=Math.max(.141,s.depth+dt*(lower?1.411:-2.934));
    if(s.depth>=4.504)return fail(s,"낫이 바위에 걸려 빠졌어요");
    if(s.depth<=.142&&s.cut>=0){
      s.cut=-1;
      if(s.done===8)return win(s);
    }
    let best=100;
    clusters.forEach((_,j)=>{
      if(s.gathered.includes(j))return;
      const d=Math.abs(s.x-stalk(j,s.elapsed).x);
      if(d<best){best=d;s.near=j;}
    });
    s.band=.432-s.done*.019;
    s.aligned=best<.836&&Math.abs(clusters[s.near].depth-s.depth)<s.band;
  }
  function hud(s){
    const p=stalk(s.near,s.elapsed);
    const cue=s.risk>.11?"정지 · 낫 회수":s.cut>=0?"끌어올리는 중":Math.abs(p.x-s.x)>.816?
      p.x>s.x?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기":s.aligned?"지금 놓아 베기":
      s.depth>p.depth?"너무 깊어요 · 놓기":"꾹 눌러 낫 내리기";
    return {label:"다시마",count:s.done+" / 8",cue,hot:s.aligned||s.risk>.11,
      gauge:[s.depth/4.5,(p.depth-s.band)/4.5,(p.depth+s.band)/4.5],metric:"낫 수심 "+s.depth.toFixed(1)+" m",reading:"목표 "+p.depth.toFixed(1)+" m"};
  }
  function build(k){
    const {T,m,mat,main,group,mesh,box,oval,rod,ring,cylinder,v,range}=k;
    const bed=seaBed(k,x=>-5.637+.123*Math.cos(x*1.163),42,-41);
    const garden=kelpGarden(k);
    const sea=swells(k,{hue:0x16726a,opacity:.182,chop:.146,gloss:.536});
    const surface=waterline(k,sea,44,.598);
    const skiff=buildHull(k,[[-2.827,.526,-.554,.516],[-2.139,.807,-.692,.566],[1.368,.871,-.694,.597],
      [2.419,.513,-.343,.862],[3.032,.134,-.162,1.038]],{color:0xdea420,accent:0xe0501f,deck:m.walnut,keel:0x8e3519});
    const wheel=winch(k,skiff,.181,.618,.194,m.ruby);
    wheelhouse(k,skiff,0,.527,-1.446,1.264);
    rod(skiff,m.iron,[.494,.498,1.63],[1.424,1.573,-.03],.076);
    rod(skiff,m.brass,[0,.919,.234],[1.424,1.573,-.03],.052);
    ring(skiff,m.iron,1.424,1.573,-.03,.19,.061).rotation.z=Math.PI/2;
    rod(skiff,m.iron,[0,.212,2.836],[0,-.586,3.016],.092);
    box(skiff,m.ruby,0,.39,2.784,.696,.629,.464,.058);
    const motor=group(skiff,0,-.532,3.141);
    for(let j=0;j<3;j++){
      const b=group(motor);b.rotation.z=j*2.094;oval(b,m.brass,.064,.157,0,.091,.173,.046);
    }
    const sleeve=group();
    const shaft=cylinder(sleeve,m.wood,0,0,0,.057,1);
    cylinder(sleeve,m.brass,0,.225,0,.093,.338);
    const sickle=k.path(sleeve,m.steel,[[0,.079,0],[.092,-.119,0],[.33,-.178,0],[.598,.032,0],[.576,.219,0]],.047);
    sickle.scale.x=1.061;
    const gold=new T.MeshBasicMaterial({color:0xffcf29}),aqua=new T.MeshBasicMaterial({color:0x59fff4});
    const knife=ring(sleeve,aqua,.261,0,0,.418,.029);knife.rotation.x=0;
    const stems=clusters.map((p,n)=>{
      const plant=group();
      const height=5.199-p.depth;
      garden.plant(plant,0,0,0,height,.788,n);
      const top=group(plant,0,height,0);
      garden.plant(top,0,0,0,p.depth*.857,.782,3+n);
      cylinder(top,m.leather,0,.019,0,.049,p.depth*.121);
      const mark=ring(top,gold,0,.013,0,.507,.056);mark.rotation.x=0;
      const collar=cylinder(top,gold,0,.016,0,.131,.304);
      oval(main,m.iron,p.x,-5.418,-.232,.754,.484,.657);
      return {plant,top,mark,collar,height};
    });
    for(let j=0;j<57;j++)garden.plant(main,range(-26,26),-5.849,range(-13.557,-6.097),range(3.721,6.481),.907,j);
    const fish=shoal(k,main,21,0xff9731,5.272);
    fish.scale.setScalar(.532);
    return (s,t)=>{
      const menu=s.mode==="menu";
      const depth=menu?2.324:s.depth;
      const x=menu?-1.47:s.x;
      sea.water(x-.297,1.269,t);surface(x);
      sea.float(skiff,x-.297,1.269,Math.PI/2,0,1.983,.741);
      skiff.rotation.z=-s.vx*.026;
      wheel.rotation.x=-4.686*depth;
      motor.rotation.z=t*6.811;
      sleeve.position.set(x-.261,-depth,.162);
      shaft.scale.y=1.573+skiff.position.y+depth;shaft.position.y=shaft.scale.y*.5;
      knife.visible=!menu;
      knife.material=s.risk>.138?m.ruby:aqua;
      bed(x,-2.671,t);garden.wave(t);
      fish.position.set(x+3.211*Math.cos(.618*t),-1.936+.861*Math.sin(t*.431),-6.785);
      stems.forEach(({plant,top,mark,collar,height},j)=>{
        const p=stalk(j,s.elapsed);
        const cut=s.cut===j;
        plant.position.set(p.x,-5.199,-.22);
        const ready=s.gathered.includes(j);
        top.visible=!ready||cut;
        top.position.set(cut?x-p.x:0,cut?5.199-depth:height,0);
        mark.visible=!ready&&j===s.near;
        collar.visible=!ready;
        mark.material=collar.material=j===s.near&&s.aligned?aqua:gold;
      });
      const r=Math.max(menu?10.413:10.016,(menu?8.227:8.77)/k.camera.aspect);
      if(menu)k.look(v(x+r*.287,-2.115,r*.814),v(x,-1.429,0),0,46);
      else k.look(v(x,-2.254,r),v(x,-1.842,0),-s.vx*.007,51);
      k.burst(s,v(x,-depth,.096),.211);
    };
  }
  function flat(c,s){
    c.fillStyle="#055c66";c.fillRect(-14,-10,28,20);
    c.scale(1.282,1.963);c.translate(-s.x,-2.317);
    clusters.forEach((p,j)=>{
      const x=stalk(j,s.elapsed).x;
      c.fillStyle="#5abc55";c.fillRect(x-.117,p.depth,.234,5.367-p.depth);
      if(!s.gathered.includes(j)){
        c.fillStyle="#ffca27";c.fillRect(x-.521,p.depth-.194,1.042,.388);
      }
    });
    c.fillStyle="#fff";c.fillRect(s.x-.048,-.234,.096,s.depth+.234);
    c.fillStyle="#39efff";c.fillRect(s.x-.316,s.depth,.632,.118);
  }
  return {init,step,hud,event,build,flat,clusters,stalk,limit:48,mist:[0x14675e,14,47],shadows:16,
    summary:s=>"다시마 8묶음 · 헛손질 "+s.miss+"번"};
})();
if(typeof module!=="undefined")module.exports=game;
