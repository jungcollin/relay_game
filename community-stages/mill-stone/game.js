"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const tau=Math.PI*2;
  function init(){
    return {cycle:.091,lap:0,angle:-.409*tau,speed:.301,grain:0,queue:0,flour:0,empty:0,
      jam:0,last:-1,fall:0,used:0,good:false,perfect:0};
  }
  function canPour(s){return Math.abs(s.cycle-.5)<.106-.014*s.done/8;}
  function event(s,i,type){
    if(type!=="down"||s.cooldown)return;
    s.cooldown=.166;
    const open=canPour(s);
    s.good=open&&s.last!==s.lap&&s.grain<2.439;
    s.fall=1;
    if(!s.good){
      s.miss++;s.jam=clamp(s.jam+.438);
      tell(s,open?"이미 넣었어요":"구멍이 멀어요","miss",.583);
      if(s.jam>=1)return fail(s,"맷돌이 막혔어요");
      return;
    }
    s.last=s.lap;
    s.queue++;
    s.used++;
    const perfect=Math.abs(s.cycle-.5)<.038;
    if(perfect)s.perfect++;
    tell(s,perfect?"한가운데":"한 줌 투입","ok",.55);
    s.score+=perfect?449:246;
  }
  function step(s,i,dt){
    const rate=.316+.016*s.done+.033*Math.sin(s.elapsed*1.361)-.033*s.grain-.051*s.jam;
    s.speed=approach(s.speed,rate,3.147);
    s.cycle+=dt*s.speed;
    if(s.cycle>=1){s.lap++;s.cycle--;}
    s.angle=(s.cycle-.5)*tau;
    s.fall=Math.max(0,s.fall-dt*2.969);
    if(s.queue&&s.fall<.317){s.grain+=s.queue;s.queue=0;}
    if(s.grain>0){
      const weight=Math.min(s.grain,(.395+.058*s.done)*dt);
      s.grain-=weight;s.flour+=weight;s.empty=0;
      if(s.flour+1e-6>=s.done+1){
        s.done++;s.score+=563;
        s.jam=Math.max(0,s.jam-.064);s.feedback="switch";
        if(s.done===8){s.score+=Math.round(138*(34-s.elapsed));win(s);}
      }
    }else if(!s.queue&&s.elapsed>6.2){
      s.empty+=dt;
      if(s.empty>2.761)fail(s,"빈 맷돌이 멈췄어요");
    }
  }
  function hud(s){
    const used=s.last===s.lap,hit=canPour(s),size=.106-.014*s.done/8;
    const cue=hit?(used?"다음 바퀴 대기":"지금 한 번 탭"):s.empty>1.636?"곡식이 떨어져요":"금빛 호까지 기다리기";
    return {label:"가루",count:s.done+" / 8",metric:"맷돌 한 바퀴",gauge:[s.cycle,.5-size,.5+size],
      reading:"막힘 "+Math.round(s.jam*100)+"%",cue,hot:hit&&!used||s.jam>.71};
  }
  function build(k){
    const {T,mesh,main,v,m,mat,lathe,group,ring,cylinder,oval,box,range,rod}=k;
    const rock=k.texture(graniteMap);
    const granite=mat(0x9c9c91,.043,.916,{map:rock,bumpMap:rock,bumpScale:.032});
    const granite2=mat(0x797972,.041,.867,{map:rock,bumpMap:rock,bumpScale:.044});
    const flour=mat(0xfff2d7,.024,.958,{bumpMap:m.leather.bumpMap,bumpScale:.024});
    const grain=mat(0xe5a341,.025,.694);
    const gold=new T.MeshBasicMaterial({color:0xffbc20});
    const mint=new T.MeshBasicMaterial({color:0x42f4be});
    const bad=new T.MeshBasicMaterial({color:0xf62e14});
    const plate=group();
    cylinder(main,m.walnut,0,-.191,0,2.594,.377,2.581,72);
    ring(main,m.brass,0,-.069,0,2.59,.026);
    cylinder(main,m.wood,0,-.731,0,1.386,.721,1.567);
    k.contact(main,0,.014,0,5.472,4.773);
    lathe(main,m.wood,0,0,0,[[0,0],[1.347,0],[1.496,.087],[1.778,.483],[1.78,.593],[1.688,.591],[1.437,.313],[0,.261]]);
    ring(main,m.walnut,0,.594,0,1.734,.059);
    ring(main,m.brass,0,.348,0,1.671,.04);
    cylinder(main,granite2,0,.596,0,1.239,.61,1.256,96);
    ring(main,m.bronze,0,.836,0,1.233,.047);
    cylinder(main,m.coal,0,.917,0,1.224,.057);
    const shape=new T.Shape();
    shape.absarc(0,0,1.214,0,tau,false);
    const eye=new T.Path();
    eye.absarc(0,-.682,.177,0,tau,true);shape.holes.push(eye);
    const cap=new T.ExtrudeGeometry(shape,{depth:.359,bevelThickness:.026,bevelSize:.024,bevelSegments:3,curveSegments:48});
    cap.rotateX(-Math.PI/2);
    mesh(plate,granite,cap,0,.962,0);
    cylinder(plate,m.walnut,0,1.345,0,.155,.183,.184);
    cylinder(plate,m.brass,0,1.451,0,.11,.043,.121,9);
    ring(plate,m.bronze,0,1.35,.682,.203,.026);
    const cursor=ring(plate,gold,0,1.375,.682,.244,.019);
    for(let n=0;n<26;n++){
      const a=n*tau/26;
      const r=n%2?.999:1.067;
      rod(plate,m.iron,[Math.cos(a)*r,1.343,Math.sin(a)*r],
        [Math.cos(a+.121)*1.192,1.343,Math.sin(a+.121)*1.192],.008);
    }
    const knob=group(plate,.931,1.34,-.126);
    cylinder(knob,m.iron,0,.033,0,.142,.091);
    lathe(knob,m.wood,0,.056,0,[[0,0],[.106,0],[.09,.269],[.117,.54],[.105,.616],[.033,.657],[0,.657]]);
    ring(knob,m.brass,0,.139,0,.104,.014);
    const aim=ring(main,gold,0,1.383,0,1.066,.036,.212*tau);
    aim.rotation.z=Math.PI/2-.106*tau;
    const scoop=group(main,-.032,1.688,1.711);
    const bowl=k.vase(scoop,m.wood,0,0,0,[[.061,.064],[.233,.118],[.313,.22],[.314,.317]],.029);
    bowl.scale.z=1.371;
    rod(scoop,m.wood,[0,.248,.264],[.069,.399,1.421],.078);
    ring(scoop,m.brass,0,.319,0,.307,.017).scale.y=1.388;
    const fill=oval(scoop,grain,0,.34,.004,.282,.122,.358);
    const stream=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),grain,132);
    const grainData=Array.from({length:132},()=>[range(-.109,.109),range(-.07,.07),range(0,.384)]);
    const pose=new T.Object3D();stream.frustumCulled=false;
    main.add(stream);
    const piles=Array.from({length:8},(_,j)=>{
      const a=j*tau/8;
      const p=lathe(main,flour,Math.sin(a)*1.431,.331,Math.cos(a)*1.431,[[0,0],[.327,0],[.289,.131],[.192,.291],[.046,.373],[0,.377]],29);
      p.scale.x=1.991;
      p.rotation.y=a;return p;
    });
    return (s,t)=>{
      const menu=s.mode==="menu",a=menu?.026+t*.357:s.angle;
      plate.rotation.y=a;
      const flash=Math.sin(Math.PI*s.fall);
      const open=canPour(s)&&s.last!==s.lap;
      cursor.material=aim.material=s.fall&&!s.good?bad:open&&!menu?mint:gold;
      aim.scale.x=1-s.done*.015;
      scoop.rotation.x=-1.219*flash;
      scoop.position.set((menu?1.163:.923)-.909*flash,1.715+.333*flash,(menu?.878:1.684)-.64*flash);
      scoop.rotation.y=.774;
      fill.scale.y=s.fall?.017:.124;
      stream.visible=!!s.fall;
      if(s.fall){
        grainData.forEach(([x,z,off],j)=>{
          const p=clamp((1-s.fall-off)*1.641);
          const target=s.good?Math.sin(a)*.682:0;
          pose.position.set(lerp(.027,target,p)+x,2.193-.977*p*p,.991+z-.298*p);
          pose.scale.set(.018,.024,.041);pose.rotation.set(j+p,j-7*p,j*.432);
          pose.updateMatrix();stream.setMatrixAt(j,pose.matrix);
        });
        stream.instanceMatrix.needsUpdate=true;
      }
      piles.forEach((p,j)=>{
        const w=clamp((menu?3.367:s.flour)-j);
        p.visible=w>0;p.scale.y=.457+.712*w;p.position.y=.327+.046*w;
      });
      if(menu)k.look(v(2.747,4.641,5.146),v(.061,1.043,.041),0,k.portrait?66:41);
      else{
        const d=Math.max(4.843,4.683/k.camera.aspect);
        k.look(v(0,1.157+.831*d,.557*d),v(0,1.16,0),0,48);
      }
      k.burst(s,v(Math.sin(a)*.682,1.421,Math.cos(a)*.682),.151);
    };
  }
  function flat(c,s){
    c.fillStyle="#62717b";c.beginPath();c.arc(0,0,2.089,0,6.29);c.fill();
    c.strokeStyle="#ffdf60";c.lineWidth=.139;c.beginPath();c.arc(0,0,1.995,.96,2.18);c.stroke();
    c.fillStyle=canPour(s)?"#48e8b1":"#231d1c";c.beginPath();
    c.arc(1.423*Math.sin(s.angle),1.423*Math.cos(s.angle),.367,0,6.29);c.fill();
  }
  return {init,step,event,hud,build,flat,limit:34,shadows:3.193,horizon:.724,canPour,
    summary:s=>"가루 "+s.done+"줌 · 정중앙 "+s.perfect+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
