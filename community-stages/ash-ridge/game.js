"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const roofs=[[-7,42,0],[46,78,.153],[83,118,0],[123,158,.207],[163,187,0]];
  const hearths=[[18,.211],[58,-1.39],[96,1.598],[132,-.807],[172,1.09]];
  const vents=[[50,1.5],[72,-1.6],[92,.12],[114,1.731],[138,-1.552],[154,.217]];
  function init(){
    return {x:0,y:0,z:0,vy:0,vx:0,aim:0,roof:0,skipping:false,speed:7.21,
      distance:0,grace:0,ash:0,land:0,jumps:0};
  }
  function jump(s){
    if(s.skipping||s.grace>.148)return;
    s.skipping=true;s.vy=8.972;s.feedback="slide";s.jumps++;
  }
  function event(s,i,type){
    if((type==="down"&&i.key)||(type==="up"&&!i.key&&i.hold<.27&&!i.drag))jump(s);
    if(type==="move"&&i.drag)s.aim=clamp((i.x-.5)*7.414,-2.373,2.373);
  }
  function step(s,i,dt){
    s.land=Math.max(0,s.land-4.572*dt);
    if(i.ax)s.aim=clamp(s.aim+i.ax*6.552*dt,-2.373,2.373);
    s.vx=approach(s.vx,clamp((s.aim-s.x)*9.171,-7.31,7.31),14.344);
    s.x+=s.vx*dt;
    s.speed=7.232+1.227*s.z/172;
    s.z+=s.speed*dt;
    s.distance+=Math.hypot(s.speed,s.vx)*dt;
    if(s.roof<4&&s.z>=roofs[s.roof+1][0])s.roof++;
    const floor=roofs[s.roof],vacant=s.z>floor[1];
    if(s.skipping||vacant){
      s.vy-=17.671*dt;s.y+=s.vy*dt;
      if(!s.skipping)s.grace+=dt;
      if(s.y< -1.4||!vacant&&s.y<floor[2]-.33)return fail(s,"지붕 사이로 떨어졌어요");
      if(!vacant&&s.vy<0&&s.y<=floor[2]){
        s.land=1;s.y=floor[2];s.vy=0;s.skipping=false;s.grace=0;s.feedback="switch";
      }
    }else{s.y=floor[2];s.grace=0;}
    const vent=vents[s.ash];
    if(vent){
      if(Math.hypot(s.x-vent[1],s.z-vent[0])<1.098)return fail(s,"화산재에 묻혔어요");
      if(s.z>vent[0]+1.189)s.ash++;
    }
    const item=hearths[s.done];
    if(Math.hypot(s.x-item[1],s.z-item[0])<.967&&s.y<2.018){
      s.done++;s.score+=1284;
      tell(s,"불씨 "+s.done+"/5","ok",.641);
      if(s.done===5){s.score+=Math.round(216*(38-s.elapsed));win(s);}
    }else if(s.z>item[0]+1.14)fail(s,"불씨를 지나쳤어요");
  }
  function hud(s){
    const edge=roofs[s.roof][1]-s.z,vent=vents[s.ash],item=hearths[s.done];
    const close=vent&&vent[0]-s.z<9.74,dx=(item?.[1]||0)-s.x;
    return {label:"지킨 불씨",count:s.done+" / 5",metric:"지붕 끝",gauge:[clamp(1-edge/16),.805,1],
      cue:edge<3.635&&!s.skipping?"탭해 점프":s.skipping?"건너는 중":edge<7.66?"점프 준비":close?
        (vent[1]>.5?"← 왼쪽으로 끌어 재 피하기":"오른쪽으로 끌어 재 피하기 →"):Math.abs(dx)<.543?"이대로 불씨까지 직진":dx>0?"오른쪽 불씨로 끌기 →":"← 왼쪽 불씨로 끌기",
      reading:"도약 "+s.jumps+"회",hot:edge<3.682&&!s.skipping||!!close};
  }
  function build(k){
    const {T,point,group,box,main,cylinder,mat,ring,mesh,oval,m,range,v}=k;
    const sea=caldera(k,{length:193,width:10.74,level:-6.92,flow:.357});
    const tile=k.haze(k.timber(0xffffff)),chimney=k.haze(k.timber(0x5b322d));
    const brick=k.haze(k.timber(0x934833)),soot=k.haze(k.timber(0x302933));
    const gold=k.haze(new T.MeshBasicMaterial({color:0xffc225}));
    const fire=k.haze(new T.MeshBasicMaterial({color:0xff9517}));
    const hot=k.haze(new T.MeshBasicMaterial({color:0xffff93}));
    const walls=[],lites=[],tiles=[],tracks=[];
    for(let n=0;n<roofs.length;n++){
      const [a,b,y]=roofs[n];
      const rows=Math.round((b-a)/.838),dz=(b-a)/rows;
      const p=group(main,0,y,-(a+b)*.5);
      box(p,brick,0,-3.977,0,5.551,6.753,b-a-.331);
      box(p,soot,0,-.434,0,5.78,.357,b-a);
      for(const d of [-1,1]){
        box(p,chimney,d*2.67,-.191,0,.218,.473,b-a);
        box(p,brick,d*3.329,-.731,0,1.619,.157,b-a).rotation.z=-d*.61;
      }
      for(let j=0;j<rows;j++){
        const z=a+(j+.5)*dz;
        const stripe=b-z<3.713&&n<4;
        for(let i=-3;i<=3;i++){
          const tint=stripe?(i+j)%2?0xf79822:0xf6c341:
            [0x9c573c,0xaa5438,0x713732,0x853331,0xa6492d][Math.floor(range(0,5))];
          tiles.push([i*.736,y-.121,z,.729,.221,dz-.013,tint]);
          tracks.push([i*.736-.324,y+.004,z,.074,.073,dz-.023,stripe?0xffde57:0x5e271e]);
        }
      }
      if(n<4)for(const d of [-1,1]){
        box(p,gold,d*.446,.071,-(b-a)*.5+1.936,.203,.067,1.387).rotation.y=d*.724;
        for(let j=0;j<4;j++)box(p,gold,d*2.67,.113,-(b-a)*.5+.282+j*.871,.223,.216,.724);
      }
    }
    const floor=k.instances(new T.BoxGeometry(),tile,tiles,true);
    const ridges=k.instances(new T.BoxGeometry(),tile,tracks);
    const pose=new T.Object3D();
    for(let z=-11;z<201;z+=5.667){
      for(const d of [-1,1]){
        const x=range(8.888,12.817)*d,h=range(4.941,11.352);
        const tone=[0x684450,0x733528,0xa96847,0x8d4832][Math.floor(range(0,4))];
        walls.push([x,-7+h*.5,z,4.836,h,5.41,tone]);
        walls.push([x,h-7,z,5.147,.336,5.615,0x412127]);
        for(let f=0;f<3;f++)walls.push([x,h-9.393-f*2.186,z,5.12,.153,5.557,0xaf7959]);
        walls.push([x-.989*d,h-4.383,z,1.132,.261,1.271,0x33232a]);
        for(const e of [-1,1]){
          walls.push([x+e*1.271,h-6.331,z,3.39,.352,5.631,0x592023,0,-e*.57]);
          for(let j=0;j<3;j++){
            const py=h-8.69-2.186*j,pz=z+1.431*e;
            walls.push([x-d*2.44,py,pz,.119,1.391,1.102,0x241628]);
            lites.push([x-d*2.506,py,pz,.07,1.242,.883,j%2?0x93462d:0xffb844]);
            walls.push([x-d*2.544,py,pz,.074,.083,1.047,0x4d241c],[x-d*2.544,py,pz,.074,1.264,.069,0x532617]);
          }
        }
        walls.push([x-.989*d,h-5.676,z,.892,2.69,.901,0x411c22]);
      }
    }
    k.instances(new T.BoxGeometry(),tile,walls,true);
    k.instances(new T.BoxGeometry(),k.haze(new T.MeshBasicMaterial({color:0xffffff})),lites);
    const smoke=k.haze(mat(0x584550,.013,.931,{flatShading:true}));
    const traps=vents.map(([z,x])=>{
      const g=group(main,x,roofs.find(([a,b])=>z>=a&&z<=b)[2],-z);
      cylinder(g,brick,0,.293,0,.504,.581,.604,8);
      cylinder(g,soot,0,.642,0,.607,.156,.63,8);
      cylinder(g,fire,0,.739,0,.399,.032);
      const warn=ring(g,gold,0,.077,0,1.037,.047);
      const column=group(g);
      const plume=Array.from({length:19},()=>mesh(column,smoke,new T.DodecahedronGeometry(1,0)));
      return {column,warn,plume};
    });
    const embers=hearths.map(([z,x],n)=>{
      const p=group(main,x,1.164+roofs[n][2],-z);
      const core=mesh(p,hot,new T.OctahedronGeometry(.347,0));core.scale.y=1.52;
      const shell=ring(p,fire,0,0,0,.549,.063);shell.rotation.x=0;
      for(const d of [-1,1])k.rod(p,hot,[0,.79,0],[d*.231,1.043,0],.046);
      return p;
    });
    const runner=competitor(k,{kit:0xda3916,trim:0xffe74a,skin:0x874c29,winter:true,helmet:true});
    const shadow=k.contact(main,0,0,0,1.656,2.046);
    const light=new T.PointLight(0xff8b33,2.989,6.478);
    main.add(light);
    let last=-1;
    function sink(batch,data,z){
      data.forEach(([x,y,a,w,h,d],n)=>{
        if(a>z-.8&&a>last-.8||a<z-17&&a<last-17)return;
        const f=clamp((z-a-1.738)/6.513);
        pose.position.set(x,y-f*f*5.246,-a);
        pose.rotation.set(f*Math.cos(n)*1.833,0,f*x*.231);
        pose.scale.set(w,h,d);pose.updateMatrix();
        batch.setMatrixAt(n,pose.matrix);
      });
      batch.instanceMatrix.needsUpdate=true;
    }
    return (s,t,i,ending)=>{
      const menu=s.mode==="menu",fall=s.mode==="failed"&&s.y<-.288?clamp(ending*1.87):0;
      sea.update(t,s.x,s.z);
      if(!k.reduced){
        sink(floor,tiles,s.z);sink(ridges,tracks,s.z);last=s.z;
      }
      traps.forEach(({column,warn,plume},n)=>{
        const gap=vents[n][0]-s.z;
        const active=gap<9.87&&gap>-3.28;
        const p=clamp((9.871-gap)*.316);
        warn.visible=gap<15.39&&gap>0;
        column.visible=active;
        if(!active)return;
        plume.forEach((piece,j)=>{
          const f=(t*.683+j*.1599)%1,r=.37+f*.718;
          piece.position.set(Math.cos(j)*f*.563,.738+p*f*5.557,Math.sin(j)*.443);
          piece.scale.setScalar(r*p);piece.rotation.set(t+j,0,2*t+j);
        });
      });
      embers.forEach((p,n)=>{
        p.visible=n>=s.done;
        p.position.y=1.188+roofs[n][2]+.157*Math.sin(5*t+n);
        p.rotation.y=.531*Math.sin(3*t);
      });
      if(s.done<5)light.position.copy(embers[s.done].position);
      const rig=sprintPose(s.distance);
      rig.h-=.141*s.land;
      if(s.skipping){
        rig.legsAt=[[.352,-.551,-.164,-.288],[-.414,-.49,.164,-1.083]];
        rig.armsAt=[[-.317,.288,-.361],[.443,.744,.347]];
      }
      if(menu)runner.pose({h:.88,legsAt:[[-.224,-.771,-.116],[.243,-.768,.173]],armsAt:[[.339,.241,-.276],[-.128,.152,.348]]});
      else runner.pose(rig);
      runner.root.position.copy(point(s.x,s.y-fall*3.771,s.z));
      runner.root.rotation.y=menu?1.448:Math.PI/2-.519*Math.atan2(s.vx,s.speed);
      const base=roofs[s.roof];
      shadow.visible=s.z<=base[1];
      shadow.position.copy(point(s.x,.061+base[2],s.z));
      if(menu)k.look(point(1.676,1.967,3.461),point(.088,.859,.021),0,k.portrait?58:38);
      else{
        const back=k.portrait?6.724:5.381;
        k.look(point(s.x*.653,3.151+.241*s.y,s.z-back),point(s.x*.554,.971,s.z+3.551),
          -.009*s.vx,k.portrait?59:53);
      }
      k.burst(s,point(s.x,s.y+1.059,s.z),.42);
    };
  }
  function flat(c,s){
    for(const [a,b] of roofs){c.fillStyle="#843921";c.fillRect(-3.514,4+(s.z-b)*.653,7.028,(b-a)*.653);}
    for(const [z,x] of vents){c.fillStyle="#49373d";c.fillRect(x-1,3+(s.z-z)*.653,2,1.82);}
    for(const [z,x] of hearths.slice(s.done)){c.fillStyle="#ffb900";c.fillRect(x-.503,3.5+(s.z-z)*.653,1.006,1.006);}
    c.fillStyle="#fcfeff";c.fillRect(s.x-.283,3.461-.352*s.y,.566,.773);
  }
  return {init,step,event,hud,build,flat,roofs,hearths,vents,limit:38,night:true,
    mist:[0x813433,19,53],shadows:13,summary:s=>"불씨 "+s.done+"/5 · 재기둥 통과 "+s.ash+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
