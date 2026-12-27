"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const demand=[43,65,94,51,33,72,97,30,88,62,39,87,67];
  function init(){
    return {rpm:300,gate:43,valves:43,brake:false,index:0,next:4.7,load:43,origin:0,
      rated:0,heat:0,spin:0,shut:0,flow:0};
  }
  function event(s,i,type){
    if(type==="down")s.origin=s.gate;
    if(type==="move"&&i.drag)s.gate=clamp(s.origin+(i.x-i.startX)*111,20,80);
    if(type==="up"&&!i.drag){
      s.brake=!s.brake;s.feedback="switch";
      if(s.brake)s.shut++;
    }
  }
  function step(s,i,dt){
    s.gate=clamp(s.gate+i.ax*37*dt,20,80);
    s.next-=dt;
    if(s.next<=0){
      s.index=(s.index+1)%demand.length;
      s.next=5.141-.039*s.elapsed;
      s.feedback="horn";
    }
    const out=demand[s.index]-(s.brake?28:0);
    s.load=approach(s.load,out,2.616);
    s.valves=approach(s.valves,s.gate,3.616);
    s.rpm+=dt*((s.valves-s.load)*1.946+(300-s.rpm)*.432+3.12*Math.sin(s.elapsed*1.058));
    s.spin+=s.rpm*dt*.01673;s.flow+=dt*s.valves*.013;
    const stable=inside(s.rpm,[264,336])&&(!s.brake||demand[s.index]>80);
    if(stable){
      s.rated+=dt;s.done=Math.floor(s.rated+.00001);s.heat=clamp(s.heat-dt*.539);
      if(s.rated>=40-1e-6)return win(s);
    }else if(s.rpm<264||s.rpm>336){
      s.heat=clamp(s.heat+dt*(.321+.009*Math.abs(s.rpm-300)));
      if(s.heat>=1)return fail(s,s.rpm>300?"과속 차단기가 작동했어요":"회전수가 떨어져 멈췄어요");
    }
    s.score=Math.round(s.rated*234-146*s.heat);
  }
  function hud(s){
    const request=demand[s.index],target=request-(s.brake?28:0);
    const gap=s.gate-target,hot=Math.abs(gap)<4&&inside(s.rpm,[264,336]);
    const cue=!s.brake&&request>80?"탭 · 부하 차단":s.brake&&request<=80?"탭 · 부하 다시 연결":
      Math.abs(gap)>3?gap<0?"오른쪽으로 밀어 "+target+"에 맞추기 →":"← 왼쪽으로 밀어 "+target+"에 맞추기":
      s.next<1.27?"다음 수요 "+demand[(s.index+1)%demand.length]:"그대로 기다리세요 · "+Math.round(s.rpm)+" RPM";
    return {label:"정격 발전",count:s.rated.toFixed(1)+" / 40초",metric:"수문 "+Math.round(s.gate),
      reading:"부하 "+target+(s.brake?" · 차단 중":""),cue,hot,gauge:[clamp((s.rpm-190)/220),74/220,146/220]};
  }
  function build(k){
    const {main,v,group,box,ring,mat,m,mesh,oval,cylinder,range,T}=k;
    const {concrete,safety,vermilion,enamel,stop,go,hazard,rail}=waterworks(k);
    const stage=group(),wheel=group(stage),dials=[],fins=[];
    const metal=k.metal(0xb4cdc9,.231),hub=k.metal(0xb07139,.31);
    const whirl=mat(0x13596a,.334,.181,{bumpMap:m.leather.bumpMap,bumpScale:.041});
    const cover=mat(0x01aac8,.277,.146,{transparent:true,opacity:.243,depthWrite:false});
    const blade=mat(0x98c2c6,.547,.271,{side:T.DoubleSide});
    box(main,concrete,0,-1.919,0,17,1.043,14);
    box(main,m.iron,0,-1.323,0,12.127,.164,9.337);
    for(const d of [-1,1]){
      rail(main,5.062*d,-1.219,0,9.466).rotation.y=1.571;
      box(main,hazard,4.781*d,-1.218,0,9.192,.091,.363).rotation.y=1.571;
      for(let j=0;j<3;j++){
        const p=group(main,d*(3.913+j*.634),-.386,0);
        cylinder(p,j===1?vermilion:enamel,0,0,0,.318,16).rotation.x=Math.PI*.5;
        for(let q=-4;q<6;q+=2)cylinder(p,m.steel,0,0,q,.346,.157).rotation.x=Math.PI*.5;
      }
    }
    cylinder(stage,m.iron,0,-.628,0,3.58,1.547,3.66,74);
    cylinder(stage,whirl,0,.177,0,3.216,.29,3.216,77);
    ring(stage,enamel,0,.484,0,3.208,.329);
    ring(stage,metal,0,.829,0,3.018,.051);
    cylinder(stage,cover,0,.898,0,2.972,.024,2.972,68);
    k.bolts(stage,3.214,.824,34,m.steel);
    const coords=[],faces=[];
    for(let i=0;i<=91;i++){
      const a=i*.06816,r=.143+.535*i/91;
      for(let j=0;j<24;j++){
        const b=j*Math.PI/12,d=3.487+r*(.59+Math.cos(b));
        coords.push([d*Math.cos(a),.136+r*Math.sin(b),d*Math.sin(a)]);
        if(i){
          const n=(i-1)*24+j,p=(i-1)*24+(j+1)%24;
          faces.push([n,n+24,p],[p,n+24,p+24]);
        }
      }
    }
    const spiral=vermilion.clone();spiral.side=T.DoubleSide;
    k.triangles(stage,spiral,coords,faces);
    cylinder(stage,spiral,3.893,.136,2.524,.679,5.669).rotation.x=Math.PI*.5;
    for(let j=0;j<4;j++)cylinder(stage,j%2?m.iron:metal,3.893,.136,.382+j*1.447,.786,.214).rotation.x=Math.PI*.5;
    const runner=new T.BufferGeometry(),xyz=[],ix=[];
    for(let j=0;j<=16;j++){
      const t=j/16,r=.513+1.614*t;
      for(const d of [-1,1]){
        const a=t*t*.452+d*(.176-.097*t);
        xyz.push(r*Math.cos(a),.571+d*.219,r*Math.sin(a));
      }
      if(j){const i=j*2;ix.push(i-2,i-1,i,i,i-1,i+1);}
    }
    runner.setAttribute("position",new T.Float32BufferAttribute(xyz,3));
    runner.setIndex(ix);runner.computeVertexNormals();
    for(let j=0;j<15;j++)mesh(wheel,j%5===0?hub:blade,runner).rotation.y=j*Math.PI*2/15;
    ring(wheel,hub,0,.784,0,2.123,.076);
    cylinder(wheel,metal,0,.548,0,.622,.553,.788);
    k.lathe(wheel,hub,0,.789,0,[[.679,0],[.571,.076],[.469,.083],[.326,.201],[0,.211]]);
    cylinder(wheel,m.steel,0,1.042,0,.202,.145,.208,8);
    k.bolts(wheel,.512,.873,8,m.iron);
    for(let j=0;j<22;j++){
      const a=j*Math.PI/11;
      const pivot=group(stage,2.581*Math.cos(a),.577,2.581*Math.sin(a));
      oval(pivot,metal,.072,0,0,.362,.197,.053);
      cylinder(pivot,m.brass,0,.094,0,.076,.244,.076,8);
      fins.push([pivot,a]);
    }
    const glints=Array.from({length:53},()=>[oval(stage,m.cream,0,.843,0,.026,.013,.113),range(0,1),range(0,6.28)]);
    for(const d of [-1,1]){
      const dial=group(stage,1.507*d,.935,3.537);
      dial.rotation.x=.501;
      cylinder(dial,m.iron,0,0,0,.722,.362,.711);
      cylinder(dial,m.cream,0,.177,0,.622,.037);
      ring(dial,m.brass,0,.206,0,.653,.067);
      for(let j=-7;j<=7;j++){
        const tick=group(dial);
        tick.rotation.y=.263*j;
        box(tick,j===0?go:enamel,0,.217,-.484,.032,.026,.139);
      }
      const needle=group(dial,0,.241,0);
      box(needle,d===1?vermilion:enamel,0,0,-.171,.052,.044,.57);
      cylinder(needle,m.iron,0,0,0,.088,.127);
      dials.push(needle);
    }
    const indicator=oval(stage,go,0,1.038,3.62,.206,.197,.206);
    return (s,t)=>{
      const menu=s.mode==="menu",angle=menu?t*.862:s.spin;
      wheel.rotation.y=angle;
      fins.forEach(([p,a])=>p.rotation.y=-a+1.694-.0141*s.valves);
      glints.forEach(([p,offset,phase])=>{
        const amount=(offset+(menu?t*.446:s.flow))%1,r=2.913-2.274*amount;
        const a=phase+angle*.649;
        p.position.set(r*Math.cos(a),.842,r*Math.sin(a));p.rotation.y=-a;
        p.visible=!k.reduced;
      });
      dials[0].rotation.y=(50-s.valves)*.0517;
      dials[1].rotation.y=(50-s.load)*.0385;
      indicator.material=s.brake?stop:go;
      const r=menu?Math.max(9.239,7.811/k.camera.aspect):Math.max(13.816,10.648/k.camera.aspect);
      if(menu)k.look(v(-r*.413,r*.452+1.361,r*.636),v(.417,.531,.629),0,44);
      else k.look(v(.067*r,r*.833+1.832,.472*r),v(0,.618,k.camera.aspect>1?.843:.278),.009*s.heat,47);
    };
  }
  function flat(c,s){
    c.rotate(s.spin);
    for(let j=0;j<13;j++){
      c.rotate(Math.PI*2/13);c.fillStyle=j%3?"#b4dce2":"#e29740";c.fillRect(.619,.028,3.612,.393);
    }
  }
  return {init,step,event,hud,build,flat,limit:50,shadows:9,
    summary:s=>"정격 "+s.rated.toFixed(1)+"초 · 부하 차단 "+s.shut+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
