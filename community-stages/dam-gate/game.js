"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const capacity=[12,21,34];
  function init(seed=Math.floor(Math.random()*4294967296)){
    return {seed,level:50,gates:[0,0,0],opening:[false,false,false],flow:0,inlet:18,target:18,
      forecast:33,shift:4.2,storm:0,safe:0,turns:0};
  }
  function event(s,i,type){
    if(type!=="down")return;
    const j=i.choice>=0?i.choice:i.hit;
    if(j==null||j<0||j>=3)return;
    s.opening[j]=!s.opening[j];
    s.feedback=s.opening[j]?"switch":"slide";s.turns++;
  }
  function step(s,i,dt){
    s.shift-=dt;
    if(s.shift<=0){
      s.storm++;
      s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;
      s.shift=4.067-.029*s.elapsed;
      s.target=s.forecast;
      const wet=s.storm%2===0;
      s.forecast=Math.round((wet?31+s.elapsed*.274:7)+(s.seed/4294967296)*(wet?14:15));
    }
    s.inlet=approach(s.inlet,s.target,1.518);
    s.flow=0;
    for(let j=0;j<3;j++){
      s.gates[j]=clamp(s.gates[j]+(s.opening[j]?1:-1)*dt/(.436+.247*j));
      s.flow+=s.gates[j]*capacity[j];
    }
    s.level+=dt*(s.inlet-s.flow)*.314;
    if(s.level>=92)return fail(s,"저수지가 넘쳤어요");
    if(s.level<=8)return fail(s,"저수지가 말랐어요");
    if(inside(s.level,[30,70])){
      s.safe=Math.min(60,s.safe+dt);
      s.done=Math.floor(s.safe+.0001);
    }
    s.score=Math.round(148*s.safe);
    if(s.elapsed>=60)return win(s);
  }
  function hud(s){
    const safe=inside(s.level,[30,70]);
    const opening=s.gates.some((n,j)=>n!==Number(s.opening[j]));
    const cue=!s.turns&&s.elapsed<4?"유입량 18에 가까운 21을 눌러 여세요":
      opening?"수문이 움직이고 있어요":!safe?s.level>70?"수문을 더 열어 물을 빼세요":"열린 수문을 눌러 닫으세요":
      s.shift<1.412?"다음 유입 "+s.forecast+" · "+s.shift.toFixed(1)+"초 뒤":
        Math.abs(s.inlet-s.flow)<3.5?"수위 안정":s.inlet>s.flow?"수위 상승 · 방류를 늘리세요":"수위 하락 · 방류를 줄이세요";
    return {label:"수위",count:s.level.toFixed(1)+" m",cue,hot:safe&&Math.abs(s.inlet-s.flow)<6,
      metric:"유입 "+Math.round(s.inlet),reading:"방류 "+Math.round(s.flow),gauge:[clamp(s.level*.01),.3,.7],
      choices:capacity.map((n,j)=>n+(s.opening[j]?" 열림":" 닫힘")),active:s.opening};
  }
  function build(k){
    const {main,v,group,box,mesh,cylinder,oval,mat,m,range,T}=k;
    const {concrete,safety,vermilion,enamel,stop,go,hazard,rail,ladder}=waterworks(k);
    const out=swells(k,{hue:0x155267,flow:-2.471,chop:.331});
    const reservoir=mat(0x204f65,.311,.184,{bumpMap:m.leather.bumpMap,bumpScale:.137});
    const pool=box(main,reservoir,0,5.83,-27.313,144,.31,51.94);
    k.haze(reservoir);
    const pines=[],stone=k.haze(concrete.clone());
    for(const d of [-1,1]){
      box(main,concrete,d*17.71,3.51,0,23.427,11.885,3.951);
      box(main,m.iron,d*14.647,9.473,0,18.367,.259,4.373);
      rail(main,d*11.119,9.672,1.936,10.516);
      for(let a=0;a<32;a++){
        const r=range(3.651,12.711);
        pines.push([d*range(15.1,32),range(-.9,4.541),range(-6,44),r*.852,r*1.369,r,0x696853,a]);
      }
    }
    k.instances(new T.IcosahedronGeometry(1,1),stone,pines,true);
    box(main,m.iron,0,7.453,-1.63,14.117,7.738,.645);
    box(main,concrete,0,1.401,-.764,16.71,6.139,2.519);
    box(main,m.iron,0,4.614,.145,15.731,.284,2.987);
    for(let j=0;j<4;j++){
      const x=(j-1.5)*4.37;
      box(main,concrete,x,4.651,0,1.019,13.229,3.008);
      box(main,enamel,x,11.068,0,1.206,1.573,2.021);
      box(main,safety,x,11.898,0,1.611,.266,2.417);
      box(main,concrete,x,1.754,2.74,.849,6.413,5.286).rotation.x=-.759;
      if(!j||j===3)ladder(main,x,4.712,1.649,6.918);
    }
    rail(main,0,11.877,.598,13.165,.811);
    box(main,m.iron,0,11.717,-.064,14.217,.377,1.737);
    const gateMesh=[],ray=new T.Raycaster();
    const foam=new T.MeshBasicMaterial({color:0xcde7ef,transparent:true,opacity:.411,depthWrite:false});
    const fall=torrent(k),fast=fall.water;
    const gates=capacity.map((n,j)=>{
      const x=(j-1)*4.37;
      const panel=group(main,x,4.724,.137);
      const face=box(panel,j===1?enamel:vermilion,0,2.111,0,3.481,4.421,1.162);
      gateMesh.push(face);
      for(let a=0;a<6;a++)box(panel,m.iron,0,.18+.763*a,.625,3.387,.161,.219);
      box(panel,hazard,0,.531,.624,3.176,.368,.152);
      for(const d of [-1,1]){
        box(panel,m.iron,1.347*d,2.032,.789,.149,4.323,.174);
        cylinder(main,m.brass,x+1.225*d,10.003,.114,.112,3.776);
      }
      const light=oval(main,stop,x,11.621,1.025,.236,.245,.152);
      const geom=new T.PlaneGeometry(1,1,15,28);
      const sheet=mesh(main,fast,geom,x,0,0);
      sheet.frustumCulled=false;sheet.castShadow=false;
      const bubbles=Array.from({length:44},()=>[oval(main,foam,0,0,0,.101,.133,.407),range(0,1),range(-1.493,1.493)]);
      return {x,panel,light,sheet,bubbles,spray:sprayEmitter(k,183,0xe3fbff)};
    });
    function draw(s,t){
      const menu=s.mode==="menu";
      out.water(0,-7,t);
      pool.position.y=4.573+s.level*.043;
      fall.update(t);
      gates.forEach(({x,panel,light,sheet,spray,bubbles},j)=>{
        const a=menu?[.13,.83,.583][j]:s.gates[j];
        panel.position.y=4.837+2.511*a;
        light.material=a>.461?go:stop;
        const zFall=4.121+1.962*a;
        const rise=4.994+1.483*a+.14*j;
        spray(t,x,.039,-zFall,.749,2.793,a*1.671);
        sheet.visible=a>.017;
        if(sheet.visible){
          const p=sheet.geometry.attributes.position;
          for(let i=0;i<p.count;i++){
            const u=Math.floor(i/16)/28,w=(i%16)/15-.5;
            p.setXYZ(i,w*(2.863+.497*a+.687*u),
              rise-(rise+.455)*u*u+.103*Math.sin(t*13.7-u*18.4+w*7.4),.414+zFall*u);
          }
          p.needsUpdate=true;sheet.geometry.computeVertexNormals();
        }
        bubbles.forEach(([p,seed,dx],b)=>{
          p.visible=sheet.visible&&!k.reduced;
          const u=(seed+t*1.247)%1;
          p.position.set(x+1.163*dx,.117+u*(1-u)*1.381*a,.16+zFall+u*1.941);
          p.rotation.x=Math.sin(3*seed+t)*.315;
          p.scale.set(.113+a*u*.186,.176,.337+.203*Math.sin(b));
        });
      });
      const r=menu?Math.max(17.515,14.316/k.camera.aspect):Math.max(21.991,18.673/k.camera.aspect);
      if(menu)k.look(v(-.435*r,6.839+.142*r,.712*r),v(.25,6.391,.678),0,47);
      else k.look(v(.073*r,5.231+r*.358,.893*r),v(0,5.833,1.14),0,48);
      if(!k.reduced)k.skyLight.intensity=.736-.146*s.inlet/62;
    }
    draw.pick=(x,y)=>{
      ray.setFromCamera({x:x*2-1,y:1-y*2},k.camera);
      const hits=ray.intersectObjects(gateMesh,false);
      return hits.length?gateMesh.indexOf(hits[0].object):null;
    };
    return draw;
  }
  function flat(c,s){
    c.fillStyle="#2584a4";c.fillRect(-9,6-s.level*.117,18,s.level*.117);
    s.gates.forEach((a,j)=>{c.fillStyle=s.opening[j]?"#84fff2":"#dc4718";c.fillRect(j*4-5.635,-2.556-a*3.375,3.329,7.113);});
  }
  return {init,event,step,hud,build,flat,choices:["소형","중형","대형"],limit:60,shadows:20,
    mist:[0x99b1b8,28,64],summary:s=>"안전 수위 "+s.safe.toFixed(1)+"초 · 수문 조작 "+s.turns+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
