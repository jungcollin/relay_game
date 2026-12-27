"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const route=[[0,4,0],[-3.6,6.4,23],[3.12,3.18,48],[.68,7.45,73],
    [-4.135,2.28,99],[4.147,6.64,127],[-.594,4.146,157]];
  const next=s=>route[Math.min(6,s.done+1)];
  function init(){return {x:0,y:4,z:0,aimX:0,aimY:4,vx:0,vy:0,speed:0,gust:0,load:.15,slack:0,exact:0};}
  function event(s,i,type){
    if(type==="move"){
      s.aimX=clamp(s.aimX+i.dx*16.82,-6.481,6.481);
      s.aimY=clamp(s.aimY-i.dy*19.661,1.351,9.534);
    }
  }
  function step(s,i,dt){
    const active=!!(i.held||i.ax||i.ay);
    s.aimX=clamp(s.aimX+i.ax*dt*6.813,-6.481,6.481);
    s.aimY=clamp(s.aimY-i.ay*dt*6.813,1.351,9.534);
    const [x,y,z]=next(s);
    const wind=Math.sin(.891*s.elapsed+.244);
    s.gust=s.done?Math.sign(wind)*clamp((Math.abs(wind)-.642)*2.86):0;
    s.vx=approach(s.vx,clamp((s.aimX-s.x)*3.118,-8.42,8.42)+s.gust*2.91,6.221);
    s.vy=approach(s.vy,clamp((s.aimY-s.y)*3.518,-6.99,6.99),6.745);
    s.x+=s.vx*dt;s.y+=s.vy*dt;
    s.speed=approach(s.speed,active?8.875+s.done*.694:0,5.868);
    s.z=Math.min(z,s.z+dt*s.speed);
    const turn=Math.hypot(s.vx,s.vy)/10;
    s.load=approach(s.load,.067+s.speed*.024+turn*.516+Math.abs(s.gust)*.314+(s.z>=z?.755:0),2.843);
    s.slack=clamp(s.slack+dt*(!active&&s.elapsed>3?.403:-1));
    if(s.slack>=1)return fail(s,"비단이 골짜기로 처졌어요");
    const error=Math.hypot(x-s.x,y-s.y);
    if(s.z>=z-.152&&error<1.589){
      s.z=z;s.done++;s.load=.174;
      if(error<.574){s.exact++;s.score+=282;}
      s.score+=569;
      tell(s,error<.574?"중심 통과 · 비단 고정":"비단 고정","ok",.742);
      if(s.done>=6){s.score+=Math.ceil((38-s.elapsed)*46);win(s);}
    }else if(s.load>=1)fail(s,"장력을 못 이기고 비단이 끊어졌어요");
  }
  function hud(s){
    const [x,y,z]=next(s),dx=x-s.x,dy=y-s.y;
    const cue=(dx<-.841?"←":dx>.841?"→":"")+(dy<-.841?"↓":dy>.841?"↑":"");
    const stop=s.load>.817;
    return {label:"비단 다리",count:s.done+" / 6",metric:s.slack>.25?"처짐":"장력",reading:Math.ceil(Math.max(0,z-s.z))+" m",
      gauge:[s.slack>.25?s.slack:s.load],hot:stop||s.slack>.51,
      cue:s.slack>.313?"눌러 비행 재개":stop&&z>s.z+.21?"손을 떼어 감속":cue?cue+" 고리로 끌기":Math.abs(s.gust)>.44?"돌풍 · 중심 유지":"누른 채 직진"};
  }
  function build(k){
    const {T,main,v,point,group,mat,metal,m,ring,oval,cylinder,box,mesh,range,instances}=k;
    const rocks=[],summits=[],pines=[];
    const map=k.texture(graniteMap),snow=k.texture(driftMap);
    map.repeat.set(2.344,4.174);
    const stone=k.haze(mat(0x81849b,.036,.856,{map,bumpMap:map,bumpScale:.137}));
    const gold=metal(0xffc766),vermilion=mat(0xad3022),sun=new T.MeshBasicMaterial({color:0xffed6f});
    const green=new T.MeshBasicMaterial({color:0x42ffcb});
    const trees=k.haze(new T.MeshBasicMaterial({map:k.texture(pineMap),side:T.DoubleSide,alphaTest:.419}));
    const ice=k.haze(mat(0xc5d4ee,.064,.623,{map:snow,bumpMap:snow,bumpScale:.094}));
    function mesa(x,y,z,r){
      for(let j=0;j<7;j++){
        const a=2.399*j,w=range(.46,.748)*r;
        const px=x+Math.sin(a)*.721*r,pz=z+Math.cos(a)*.679*r;
        const ht=y-range(.362,1.64);
        rocks.push([px,ht-21.157,pz,w,42.453,w,0xc3cfe4,a,range(-.034,.034)]);
        summits.push([px,ht+.282,pz,w*.973,.477,w*.93,0xfef8ef,a]);
        if(j%2&&Math.abs(px)>7.54){
          const h=range(2.217,5.816);
          for(const b of [a,a+1.571])pines.push([px,ht+h*.5+.379,pz,h*.614,h,1,0xbab0a2,b]);
        }
      }
      rocks.push([x,y-23.824,z,r,48.016,r,0xf5efea,.393]);
      summits.push([x,y+.165,z,r,.562,r*.981,0xf5faff,.391]);
    }
    for(let j=0;j<43;j++){
      const z=range(2,209),d=j%2?1:-1;
      mesa(d*range(15.93,32.75),range(-8.616,16),z,range(2.391,5.663));
    }
    const arches=route.map(([x,y,z])=>{
      const base=group(main,x,y,-z);
      mesa(x,y-4.914,z,2.413);
      cylinder(base,vermilion,0,-3.228,0,.34,2.421,.514,10);
      cylinder(base,m.brass,0,-2.178,0,.642,.24,.887,12);
      const band=ring(base,gold,0,0,0,2.19,.134);
      band.rotation.x=0;
      const lamp=ring(base,sun,0,0,0,2.058,.062);
      lamp.rotation.x=0;
      const tabs=[];
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        box(base,vermilion,2.232*Math.sin(a),2.232*Math.cos(a),0,.218,.417,.316,.06).rotation.z=-a;
        tabs.push(oval(base,sun,2.245*Math.sin(a),2.245*Math.cos(a),.212,.107));
      }
      const inner=ring(base,sun,0,0,0,1.589,.032);inner.rotation.x=0;
      return {base,lamp,tabs,inner};
    });
    const crag=new T.CylinderGeometry(.831,1.363,1,9,11);
    const p3=crag.attributes.position;
    for(let j=0;j<p3.count;j++){
      const x=p3.getX(j),y=p3.getY(j),z=p3.getZ(j);
      const scale=1+.108*Math.sin(x*3.8+y*18.23+z*2.34)+.066*Math.cos(y*64+z);
      p3.setXYZ(j,x*scale,y+.006*Math.sin(z*5.16+x*4.31),z*scale);
    }
    crag.computeVertexNormals();
    instances(crag,stone,rocks,true);
    instances(new T.DodecahedronGeometry(1,1),ice,summits,true);
    instances(new T.PlaneGeometry(),trees,pines);
    const silk=fabric(k);
    const crimson=silk(0xc5162a,{emissive:k.color(0x4a0b19),side:T.DoubleSide});
    const edge=silk(0xffc327,{emissive:k.color(0xffb226),side:T.DoubleSide});
    const banners=route.slice(1).map(()=>{
      const g=new T.PlaneGeometry(1,1,3,27);
      const trim=[],centre=[];
      for(let j=0;j<g.index.count;j++)(Math.floor(j/6)%3===1?centre:trim).push(g.index.getX(j));
      g.setIndex(centre.concat(trim));
      g.addGroup(0,centre.length,0);
      g.addGroup(centre.length,trim.length,1);
      const bridge=mesh(main,[crimson,edge],g);
      bridge.frustumCulled=false;
      return bridge;
    });
    const hawk=flightBird(k,"falcon");
    hawk.body.scale.setScalar(.637);
    const silkPin=cylinder(hawk.body,gold,0,-.341,.561,.082,1.677);silkPin.rotation.z=1.571;
    const petals=[];
    for(let j=0;j<80;j++){
      const r=range(.028,.107);
      petals.push([range(-12,12),range(-2,13),range(0,44),r,.446*r,1.673*r,0xffd6ae,j,j]);
    }
    const flakes=instances(new T.OctahedronGeometry(1),mat(0xffaea1),petals);
    return (s,t)=>{
      const idle=s.mode==="menu";
      const x=idle?-1.211:s.x,y=idle?5.127:s.y,z=idle?9.829:s.z,n=idle?0:s.done;
      const now=k.reduced?0:t;
      const bird=point(x,y,z);
      hawk.body.position.copy(bird);
      hawk.body.rotation.set(.047*s.vy,-.065*s.vx,-.079*s.vx,"YXZ");
      hawk.pose(now,idle?.436:.41+.035*s.vy+.269*Math.abs(s.gust),0,.121);
      const p=point(...next(s));
      const wide=Math.max(0,.787-k.camera.aspect);
      const from=idle?point(x+(k.portrait?2.738:5.27),y+2.419,z-5.837-8.367*wide):
        point(x*.787,y+2.471,z-6.378-7.674*wide);
      const look=idle?bird.clone().add(v(0,0,-2.617)):point(x*.814,y+.185,z+3.417);
      k.look(from,look,-s.vx*.011,61);
      if(!idle&&s.done<6)k.guide(p,bird);
      arches.forEach(({base,lamp,tabs,inner},j)=>{
        base.visible=j>n&&j<=n+3;
        lamp.material=j===n+1?sun:gold;
        inner.visible=j===n+1;inner.material=j===n+1&&Math.hypot(x-p.x,y-p.y)<1.589?green:sun;
        for(const tab of tabs)tab.material=inner.material;
      });
      hawk.body.updateWorldMatrix(true,false);
      const pin=hawk.body.localToWorld(v(0,-.341,.561));
      banners.forEach((bridge,j)=>{
        bridge.visible=j<=n&&j>=n-1&&(j<n||z>route[j][2]+.75);
        if(!bridge.visible)return;
        const a=point(...route[j]),b=j<n?point(...route[j+1]):pin;
        a.y-=.387;
        if(j<n)b.y-=.387;
        const pos=bridge.geometry.attributes.position;
        for(let row=0;row<=27;row++){
          const u=row/27,bow=Math.sin(u*Math.PI);
          for(let d=0;d<4;d++){
            const dx=[-.821,-.716,.716,.821][d]*(j===n?1.23-.619*u:1.24);
            const curl=now*5.4-u*Math.min(17.61,Math.abs(a.z-b.z));
            pos.setXYZ(4*row+d,lerp(a.x,b.x,u)+dx+bow*(.216*Math.sin(curl)+s.gust*.789),
              lerp(a.y,b.y,u)-bow*(1.152-.871*s.load-.15*Math.sin(curl)+.188*dx*Math.sin(curl)),
              lerp(a.z,b.z,u));
          }
        }
        pos.needsUpdate=true;bridge.geometry.computeVertexNormals();
      });
      flakes.position.set(k.reduced?0:s.gust*2.179,0,-z+3);
      k.burst(s,bird,.879);
    };
  }
  function flat(c,s){
    const [x,y,z]=next(s);
    c.strokeStyle="#ffe12a";c.lineWidth=.166;c.beginPath();c.arc(x,4-y,1.589,0,Math.PI*2);c.stroke();
    c.fillStyle="#921327";c.fillRect(s.x-.59,4-s.y,1.18,Math.min(6,(z-s.z)*.386));
    c.fillStyle="#193763";c.fillRect(s.x-1.34,3.776-s.y,2.68,.44);
  }
  return {init,prepare:"왼쪽 위로 끌어 첫 고리로 가세요",step,event,hud,build,flat,next,limit:38,shadows:21,sun:0xffe2b9,mist:[0xd2afcf,14,59],
    summary:s=>"157 m · 중심 통과 "+s.exact+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
