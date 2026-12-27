"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const route=[0,0,1,2,2,2,1,-1,-2,-2,-2,-1,1,2,2,2,1,0,-1,-1,-.5,0];
  const columns=[[4,-1],[9,1],[14,1],[18,-1]];
  const width=n=>n===0||n===21?3.57:columns.some(([j])=>j===n)?3.114:2.087;
  const slab=z=>Math.floor((z+2)/4);
  function init(){
    return {x:0,z:0,vx:0,vz:0,drop:0,loss:"",ages:route.map(()=>0),tiltX:0,tiltZ:0,
      timers:columns.map(()=>0),dodge:0};
  }
  function step(s,i,dt){
    if(s.drop){
      if((s.drop+=dt)>.641)fail(s,s.loss);
      return;
    }
    s.tiltX=approach(s.tiltX,i.drag?clamp((i.x-i.startX)*6.951,-1,1):i.ax,13.82);
    s.tiltZ=approach(s.tiltZ,i.drag?clamp((i.startY-i.y)*8.947,-1,1):-i.ay,13.82);
    s.vx+=dt*(s.tiltX*14.764-s.vx*3.432);
    s.vz+=dt*(s.tiltZ*12.943-s.vz*2.578);
    s.x+=s.vx*dt;s.z+=s.vz*dt;
    const n=slab(s.z);
    for(let j=1;j<21;j++){
      if(n===j||s.ages[j]>0)s.ages[j]+=dt;
    }
    if(n<0||n>=route.length||Math.abs(s.x-route[n])>width(n)+.067||s.ages[n]>=1.988){
      s.drop=.01;s.loss=s.ages[n]>=1.988?"발밑의 돌이 무너졌어요":"구슬이 유적 아래로 떨어졌어요";
      s.feedback="miss";return;
    }
    if(n>s.done){s.done=n;s.score+=127;}
    columns.forEach(([j,d],a)=>{
      const distance=j*4-s.z;
      if(distance>5.145||distance< -2.865)return;
      if(!s.timers[a])s.feedback="horn";
      s.timers[a]+=dt;
      const unsafe=(s.x-route[j])*d>-.745;
      if(s.timers[a]>.738&&Math.abs(distance)<.893&&unsafe){
        s.drop=.01;s.loss="무너진 기둥에 깔렸어요";s.feedback="miss";
      }
      if(distance< -1.016&&s.dodge===a){
        s.dodge++;s.score+=335;tell(s,"기둥 회피 +335","hit",.529);
      }
    });
    if(n===21&&Math.hypot(s.z-84,s.x)<.635&&Math.hypot(s.vx,s.vz)<1.224){
      s.score+=Math.ceil(40-s.elapsed)*51;win(s);
    }
  }
  function hud(s){
    const next=columns[s.dodge];
    const soon=next&&next[0]*4-s.z<9.531;
    const j=slab(s.z);
    const age=s.ages[j]||0;
    return {label:"제단까지",count:Math.max(0,Math.ceil(84-s.z))+" m",metric:"받침돌 붕괴",reading:j>0&&j<21?(Math.max(0,1.988-age)).toFixed(1)+"초":"안정",
      gauge:[age/1.988],hot:age>1.319||soon,
      cue:s.drop?s.loss:soon?(next[1]>0?"← 왼쪽 틈으로 끌기":"오른쪽 틈으로 끌기 →"):s.z>79?"중앙에 멈추세요":age>1.297?"어서 다음 돌로":"위로 끌어 굴리세요"};
  }
  function build(k){
    const {T,m,main,point,group,mesh,box,oval,ring,cylinder,mat,metal,instances,v}=k;
    const stone=masonry(k),ivory=stone(0xcab699),dark=stone(0x887866);
    const gold=metal(0xfabe50,.228),blue=mat(0x175677,.281,.271);
    const mint=new T.MeshBasicMaterial({color:0x2dfecd}),red=new T.MeshBasicMaterial({color:0xef4629});
    const decks=route.map((x,j)=>{
      const w=width(j),tab=group(main,x,0,-4*j);
      box(tab,dark,0,-.504,0,2*w-.143,.712,3.919,.123);
      box(tab,ivory,0,-.126,0,w*2,.257,3.971,.038);
      for(const d of [-1,1]){
        box(tab,m.brass,d*(w-.204),.019,0,.092,.026,3.869);
        box(tab,m.bronze,d*(w-.109),-.373,0,.232,.084,3.717);
      }
      if(j>0&&j<21){
        const arrow=group(tab,0,.032,-.258);
        arrow.rotation.y=-Math.atan2(route[j+1]-x,3.43);
        for(const d of [-1,1])box(arrow,blue,d*.241,0,0,.156,.025,.687).rotation.y=d*.808;
      }
      return tab;
    });
    const pillars=columns.map(([j,d])=>{
      const base=decks[j],pivot=group(base,d*2.863,.386,0);
      cylinder(pivot,ivory,0,1.511,0,.347,3.037,.448,16);
      for(let n=0;n<12;n++){
        const a=Math.PI*n/6;
        cylinder(pivot,dark,.37*Math.sin(a),1.442,.37*Math.cos(a),.029,2.782);
      }
      for(const y of [.261,2.864])cylinder(pivot,gold,0,y,0,.498,.117);
      box(pivot,ivory,0,3.087,0,.982,.249,.982,.053);
      const lane=box(base,mint,-1.842*d,.022,0,1.755,.047,3.864);
      const warning=box(base,red,1.427*d,.029,0,3.64,.064,1.192);
      return {pivot,d,lane,warning};
    });
    const goal=decks[21];
    ring(goal,gold,0,.033,0,1.214,.086);
    ring(goal,mint,0,.038,0,1.066,.051);
    for(const d of [-1,1]){
      cylinder(goal,ivory,d*2.817,2.752,-1.333,.342,5.511,.479,16);
      for(const y of [.247,4.98])cylinder(goal,gold,d*2.817,y,-1.333,.531,.201);
    }
    box(goal,ivory,0,5.449,-1.342,7.11,.651,1.311,.114);
    const chunks=[],bars=[];
    for(let j=0;j<127;j++){
      const x=(j%2?-1:1)*k.range(9.636,43),z=k.range(-4,112),h=k.range(-12,10),r=k.range(.51,2.622);
      chunks.push([x,h,z,r,r*.846,r,null,j,j*.461]);
      if(j%6===0)bars.push([x,h+r+2.926,z,.761,7.993,.761]);
    }
    instances(new T.DodecahedronGeometry(1,1),dark,chunks);
    instances(new T.CylinderGeometry(.68,.894,1,12),ivory,bars);
    const globe=group(),shade=k.contact(main,0,.027,0,1.94,1.907,.736);
    oval(globe,blue,0,0,0,.482);
    for(let j=0;j<4;j++){
      const band=ring(globe,gold,0,0,0,.482,.014);
      band.rotation.set(0,Math.PI*j*.25,0);
    }
    for(const d of [-1,1]){
      ring(globe,gold,0,d*.21,0,.44,.011);
      cylinder(globe,m.brass,0,d*.475,0,.105,.038,.109,12);
    }
    ring(globe,gold,0,0,0,.484,.033);
    const axis=v(),spin=new T.Quaternion();
    let x=0,z=0;
    return (s,t)=>{
      const idle=s.mode==="menu";
      decks.forEach((g,j)=>{
        const f=s.ages[j],drop=Math.max(0,f-1.987);
        g.visible=drop<2;
        g.position.y=-9.421*drop*drop;
        g.rotation.x=drop;
        g.rotation.z=k.reduced?0:.043*Math.sin(t*29.31)*clamp((f-1.179)*2.21);
      });
      pillars.forEach(({d,pivot,lane,warning},n)=>{
        const t=s.timers[n];
        pivot.rotation.z=d*clamp((t-.331)/.453)**2*Math.PI*.5;
        warning.visible=t>0&&t<.839;
        lane.visible=n>=s.dodge;
      });
      axis.set(z-s.z,0,x-s.x);
      const angle=axis.length()/.491;
      if(s.elapsed<.01)globe.quaternion.identity();
      else if(angle)globe.quaternion.premultiply(spin.setFromAxisAngle(axis.normalize(),angle));
      x=s.x;z=s.z;
      const smash=s.drop&&s.loss.includes("기둥");
      globe.position.copy(point(x,.532-(smash?0:s.drop**2*11.119),z));
      globe.scale.y=smash?.27:1;
      shade.position.copy(point(x,.047,z));shade.visible=!s.drop;
      const back=Math.max(idle?3.671:4.329,(idle?1.963:2.644)/k.camera.aspect);
      k.look(point(x*.841+(idle?-1.019:0),idle?1.964:3.342,z-back),
        point(x*.853,idle?.311:.043,z+(idle?1.291:3.684)),-s.tiltX*.038);
      k.burst(s,globe.position,.548);
    };
  }
  function flat(c,s){
    const pos=z=>4.221-.849*(z-s.z);
    for(const [j,x] of route.entries())if(s.ages[j]<1.988){
      const w=width(j);
      c.fillStyle=s.ages[j]>1.219?"#ce744d":"#eed6b8";c.fillRect(x-w,pos(4*j)-1.67,2*w,3.34);
    }
    columns.forEach(([n,d])=>{
      c.fillStyle="#ff5427";c.fillRect(route[n]+d*1.168-1.831,pos(4*n)-.326,3.662,.652);
    });
    c.fillStyle="#23eab4";c.fillRect(-1,pos(84)-1,2,2);
    c.fillStyle="#155077";c.beginPath();c.arc(s.x,4.221,.501,0,Math.PI*2);c.fill();
  }
  return {init,step,hud,build,flat,route,columns,limit:40,shadows:19,mist:[0xdbecea,24,85],
    summary:s=>"이동 "+Math.max(0,s.mode==="cleared"?84:Math.floor(s.z))+" m · 기둥 회피 "+s.dodge+"개"};
})();
if(typeof module!=="undefined")module.exports=game;
