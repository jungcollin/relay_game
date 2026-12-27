"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const thermals=[-2.76,3.04,-3.86,3.935,-3.84,-.137,3.847,-4.09,2.677].map((x,j)=>({x,z:21+j*30}));
  const lintels=[1,3,4,6,7].map(j=>thermals[j].z+11.607);
  const next=s=>thermals[s.index];
  const upcoming=s=>lintels.find(z=>z>s.z);
  function init(){
    return {x:0,y:7.92,z:0,roll:0,vy:0,vx:0,open:1,fold:false,index:0,paper:1,
      aim:0,lift:0,wind:0,hit:-1,speed:5,bonus:0};
  }
  function event(s,i,type){
    if(type==="move"&&i.drag)s.aim=clamp((i.x-.5)*15.4,-6.19,6.19);
    if(type!=="up"||i.drag||s.cooldown)return;
    s.fold=!s.fold;s.cooldown=.228;
    s.paper-=.186;
    if(s.paper<=0)return fail(s,"종이 날개가 찢어졌어요");
    tell(s,s.fold?"접기  ·  하강":"펴기  ·  활공","switch",.547);
  }
  function step(s,i,dt){
    if(i.ax)s.aim=clamp(s.aim+i.ax*dt*6.941,-6.191,6.191);
    s.open=approach(s.open,s.fold?.073:1,8.86);
    s.paper=clamp(s.paper+.051*dt);
    s.wind=(.626+.423*s.z/276)*Math.sin(s.z*.216);
    s.vx=approach(s.vx,clamp((s.aim-s.x)*3.17,-5.227,5.227)+s.wind,4.75);
    s.roll=approach(s.roll,-s.vx*.102,5.1);s.x+=dt*s.vx;
    s.speed=approach(s.speed,5.222+2.565*(1-s.open)+s.z*.0034,4.714);
    const last=s.z;
    s.z+=dt*s.speed;
    const p=next(s);
    if(p&&s.open>.678&&Math.hypot(s.x-p.x,(p.z-s.z)*.789)<2.052){
      s.lift=1.588;s.hit=s.index++;s.done++;
      s.score+=620+Math.round(130*s.paper);
      tell(s,"꽃바람  +1","ok",.958);
      if(s.done===7){win(s);return;}
    }else if(p&&s.z>=p.z+2.86){
      s.index++;s.miss++;s.hit=-1;
      tell(s,"놓침  "+s.miss+" / 3","miss",.968);
      if(s.miss===3)return fail(s,"꽃바람 세 줄기를 놓쳤어요");
    }
    s.lift=Math.max(0,s.lift-dt);
    const climb=s.lift>0&&s.open>.383?3.711:-.621-1.541*(1-s.open);
    s.vy=approach(s.vy,climb,4.712);s.y=clamp(s.y+dt*s.vy,0,12.3);
    if(s.y<1.127)return fail(s,"종이학이 물에 닿았어요");
    if(Math.abs(s.x)>.071+6.63-s.open*.671)return fail(s,"처마에 부딪혔어요");
    if(lintels.some(z=>last<z&&s.z>=z)){
      if(s.open>.422)return fail(s,"등불 줄에 날개가 걸렸어요");
      s.bonus++;s.score+=279;tell(s,"등불 사이  +279","ok",.624);
    }
  }
  function hud(s){
    const p=next(s),dist=upcoming(s)-s.z;
    const danger=dist>0&&dist<10.5;
    const cue=danger?s.fold?"접은 채로 통과":"등불 앞에서 ‘접기’를 누르세요":
      s.fold?"지금 펼치세요":s.lift>.629?"꽃바람 타는 중":!p?"":Math.abs(p.x-s.x)<1.42?"날개 펴고 대기":p.x>s.x?"오른쪽 꽃바람으로 끌기 →":"← 왼쪽 꽃바람으로 끌기";
    return {label:"상승기류",count:s.done+" / 7",metric:"날개 "+Math.ceil(s.paper*100)+"%",reading:s.y.toFixed(1)+" m",
      gauge:[s.paper],cue,hot:danger||s.fold,choices:[s.fold?"펼치기":"접기"]};
  }
  function origami(k){
    const {T,group,mat,triangles,main}=k;
    const bird=group(main),wings=[];
    const paper=hex=>mat(hex,.028,.689,{side:T.DoubleSide});
    const snow=paper(0xffefdc),red=paper(0xd52726),rose=paper(0xf77054),gold=paper(0xffbb3b);
    const tip=[0,1.041,-1.553],beak=[0,.843,-1.946];
    for(const d of [-1,1]){
      const a=[d*.349,-.039,-.123],b=[0,.461,.018],c=[d*.113,-.247,.56],root=[0,-.275,-.624];
      triangles(bird,snow,[a,b,root,c],[[0,1,2],[0,3,1]]);
      triangles(bird,red,[c,root,a],[[0,1,2]]);
      triangles(bird,d===1?red:rose,[a,[0,.062,-.71],root,tip,[d*.075,.877,-1.478]],[[0,1,2],[1,2,4],[2,3,4],[1,3,4]]);
      triangles(bird,snow,[a,[0,.051,-.71],tip],[[0,1,2]]);
      triangles(bird,gold,[tip,beak,[d*.075,.877,-1.478]],[[0,1,2]]);
      triangles(bird,rose,[c,b,[0,.817,1.873],[0,.339,1.146]],[[0,1,2],[0,2,3]]);
      triangles(bird,snow,[c,[0,.369,1.137],[0,.817,1.873]],[[0,1,2]]);
      const wing=group(bird,d*.243,0,0);wings.push({wing,d});
      const v=[[d*.015,.041,-.587],[d*1.887,.119,.368],[d*.381,.138,.257],[d*.065,.104,.632],
        [d*.862,.026,.611],[d*1.515,.181,.227],[d*1.826,.118,.413]];
      triangles(wing,red,v,[[0,5,2],[2,5,4],[2,4,3],[2,3,0]]);
      triangles(wing,snow,v,[[1,4,5],[0,1,5]]);
      triangles(wing,gold,v,[[4,1,6]]);
    }
    return {bird,wings};
  }
  function street(k){
    const {T,instances,range,haze,mat,main,box}=k;
    const tiles=[],houses=[],rails=[],frames=[],trees=[],lamps=[];
    const roofG=new T.BufferGeometry(),coords=[],uv=[];
    const p=(x,z)=>[x,.21*Math.pow(Math.abs(2*x),2.87)+1.23*Math.pow(1-Math.abs(z*2),1.569),z];
    for(let j=0;j<20;j++)for(let n=0;n<16;n++){
      const x=j/20-.5,z=n/16-.5;
      coords.push(...p(x,z),...p(x,z+.0625),...p(x+.05,z),...p(x+.05,z),...p(x,z+.0625),...p(x+.05,z+.0625));
      for(const [u,v] of [[0,0],[0,1],[1,0],[1,0],[0,1],[1,1]])uv.push((j+u)/20,(n+v)/8);
    }
    roofG.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    roofG.setAttribute("position",new T.Float32BufferAttribute(coords,3));roofG.computeVertexNormals();
    for(let j=-11;j<35;j++)for(const d of [-1,1]){
      const z=j*9+d*.786;
      const w=range(5.4,7.2),x=d*(7.81+w*.58);
      const h=range(3.974,7.037);
      houses.push([x,h*.5,z,w,h,6.788,j%3?0xe7d6c1:0xbca393]);
      tiles.push([x,h,z,w*1.23,1.54,8.26,j%3?0x559ad9:0x67ace1]);
      for(let n=0;n<18;n++)rails.push([x,h-.136,z-3.387+n*.397,w*1.17,.148,.143,0x5d3426]);
      for(let n=0;n<5;n++)frames.push([x-d*w*.50,h*.5,z-3.3+n*1.66,.201,h,.184,0x603827]);
      for(const y of [.09,.41,.871,.969])frames.push([x-d*w*.518,h*y,z,.291,.15,6.944,0x562c27]);
      frames.push([x,h+1.818,z,w*1.27,.262,.263,0x1d2d3b],[x-d*w*.553,h-.421,z,.345,.571,7.381,0x116658]);
      for(const offset of [-2.45,2.45]){
        lamps.push([d*7.27,h-1.246,z+offset,.387,.593,.387,0xff431a]);
        frames.push([d*7.27,h-1.774,z+offset,.213,.414,.213,0xefb544]);
      }
      const a=d*range(20.66,23.91);
      const height=range(10.716,15.16);
      trees.push([a,height*.53,z,height*1.48,height,1,0xffffff,-d*.709]);
      for(const y of [0,1.03])frames.push([d*6.93,y,z,.47,.293,9.062,0x833421]);
      for(let n=0;n<4;n++)frames.push([d*6.93,.316,z-4+n*2.25,.239,2.419,.248,0xb32c18]);
    }
    const paint=haze(new T.MeshLambertMaterial());
    instances(new T.BoxGeometry(),paint,[...houses,...frames],true);
    const tile=k.texture(terracottaMap);
    instances(roofG,haze(new T.MeshLambertMaterial({map:tile,side:T.DoubleSide})),tiles,true);
    instances(new T.BoxGeometry(),paint,rails);
    const blossom=new T.MeshBasicMaterial({map:k.texture(blossomMap),side:T.DoubleSide,alphaTest:.386});
    const grove=instances(new T.PlaneGeometry(),haze(blossom),trees);
    const pose=new T.Object3D();
    instances(new T.SphereGeometry(1,10,8),haze(new T.MeshBasicMaterial()),lamps);
    for(const d of [-1,1])box(main,mat(0x5d5341),d*20,-.74,-109,26.743,1.833,422);
    const water=streamBed(k,{goal:286},()=>0,()=>10.28,()=>-.091,0x266c84);
    return time=>{
      const eye=k.camera.position;
      trees.forEach(([x,y,z,w,h],j)=>{
        pose.position.set(x,y,-z);
        pose.scale.set(w,h,1);
        pose.rotation.y=Math.atan2(eye.x-x,eye.z+z);
        pose.updateMatrix();grove.setMatrixAt(j,pose.matrix);
      });
      grove.instanceMatrix.needsUpdate=true;
      water(time);
    };
  }
  function build(k){
    const {T,m,main,instances,range,ring,group,oval,point,mat,path}=k;
    const crane=origami(k),water=street(k);
    const salmon=mat(0xe81144,.062,.844,{emissive:0xbf082a}),ivory=mat(0xfff4d4,.057,.81);
    const gold=new T.MeshBasicMaterial({color:0xffe798});
    const petals=Array.from({length:44},(_,j)=>oval(main,j%3?salmon:ivory,0,0,0,.114,.07,.227));
    const bands=Array.from({length:8},()=>ring(main,gold,0,0,0,1.852,.033,Math.PI*1.487));
    const gates=lintels.map(z=>{
      const o=group(main,0,0,-z);
      const fabric=mat(0xff3b11,.067,.614,{emissive:0x8d2108});
      path(o,m.wood,[[-9,14,0],[0,13.493,.021],[9,14,0]],.068);
      const panels=[-1,1].map(d=>{
        const panel=group(o);
        const silks=[],caps=[],strings=[];
        for(let j=0;j<6;j++){
          const x=d*(j*1.812+.595);
          strings.push([x,6.81,0,.04,13.74,.04]);
          for(let y=1.76;y<13.6;y+=2.41){
            silks.push([x,y,0,.349,.623,.369]);
            caps.push([x,y+.566,0,.229,.115,.229],[x,y-.566,0,.229,.115,.229]);
          }
        }
        panel.add(instances(new T.CylinderGeometry(1,1,1,6),m.coal,strings));
        panel.add(instances(new T.SphereGeometry(1,12,9),fabric,silks));
        panel.add(instances(new T.CylinderGeometry(1,1,1,8),gold,caps));
        return {panel,d};
      });
      return {o,panels};
    });
    const seeds=Array.from({length:184},()=>[range(-8,8),range(.4,18),range(-4,68),range(.053,.104)]);
    const flowers=instances(new T.OctahedronGeometry(1),ivory,seeds.map(([x,y,z,r])=>[x,y,z,r,r*.317,r*1.614]));
    return (s,time)=>{
      const t=k.reduced?0:time,menu=s.mode==="menu";
      const p=menu?{...s,y:10.46+.114*Math.sin(t*2),z:4.25,roll:.146}:s;
      const target=next(s);
      crane.bird.position.copy(point(p.x,p.y,p.z));
      crane.bird.rotation.set(p.vy*.046,-p.vx*.041,p.roll,"YXZ");
      crane.wings.forEach(({wing,d})=>wing.rotation.z=d*(.097+1.326*(1-p.open)+.158*Math.cos(t*3.174)));
      const lift=target||thermals.at(-1);
      petals.forEach((o,j)=>{
        const u=(t*.487+j/44)%1;
        o.visible=!menu&&!!target;
        const a=t*1.87+j*1.66;
        o.position.set(lift.x+Math.cos(a)*1.51,u*13.217,Math.sin(a)*1.643-lift.z);
        o.rotation.set(t*3.21,a,t);
      });
      bands.forEach((o,j)=>{
        const u=(t*.396+j/8)%1;
        o.visible=!menu&&!!target;
        o.position.set(lift.x,u*13.01,-lift.z);
        o.rotation.z=t*1.73+j;
      });
      flowers.position.z=-p.z;flowers.position.y=-1.39*Math.sin(t*.667);flowers.position.x=Math.sin(t*1.64);
      gates.forEach(({o,panels},j)=>{
        const distance=lintels[j]-p.z;
        o.visible=distance>-.935&&distance<58;
        if(!o.visible)return;
        for(const {panel,d} of panels)panel.position.x=p.x*clamp(1-(distance-5)*.061)+d*(1-p.open)*1.272;
      });
      const cameraSpan=k.portrait?5.137:4.48;
      k.follow(p,{span:cameraSpan,back:menu?6.581:7.167,lead:11,up:.058,rise:menu?.224:.244,bank:.091,swing:2.132});
      water(t);
      if(s.mode==="running"&&target)k.guide(point(target.x,s.y,target.z),crane.bird.position);
      if(s.hit>=0&&s.impact)k.burst(s,crane.bird.position,.846);
    };
  }
  return {init,step,event,hud,build,next,upcoming,limit:53,choices:["접기"],horizon:.523,
    mist:[0xf7ded7,21,102],sparks:0xff90b9,summary:s=>"꽃바람 일곱 번 · 등불길 "+s.bonus+"개 통과"};
})();
if(typeof module!=="undefined")module.exports=game;
