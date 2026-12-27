"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gaps=[[-2.01,8.4],[2.183,17.83],[-1.83,26.74],[.836,35.73]];
  function init(){
    return {flock:Array.from({length:12},(_,j)=>({x:(j%3-1)*.992,z:1.554-Math.floor(j/3)*1.386+.287*Math.sin(j*3.91),
      vx:0,vz:0,step:0,gate:0})),aim:0,dog:0,head:1.563,z:0,x:0,gate:0,sit:0,tight:0,
      panic:0,whistles:0,travel:0,run:0,dz:-3.731};
  }
  function event(s,i,type){
    if(type==="move"&&i.drag)s.aim=clamp((i.x-.5)*12.08,-4.78,5.267);
    if(type==="up"&&!i.drag&&!s.cooldown){
      s.sit=5.397;s.cooldown=3.147;s.whistles++;s.feedback="switch";
    }
  }
  function step(s,i,dt){
    s.sit=Math.max(0,s.sit-dt);
    s.tight=approach(s.tight,s.sit?1:0,s.sit?4.425:1.384);
    s.aim=clamp(s.aim+dt*4.484*i.ax,-4.78,5.267);
    const old=s.dog;
    s.dog=approach(s.dog,s.aim,3.536);
    const speed=1.973-.589*s.tight;
    const v=speed+.111*Math.sin(s.elapsed*2.726);
    s.z+=dt*v;
    s.x=approach(s.x,s.dog,2.33);
    const before=s.dz;
    if(s.sit<=4.514)s.dz=approach(s.dz,s.z-4.209,3.713);
    const stride=Math.hypot(s.dog-old,s.dz-before);
    s.travel+=stride;s.run=approach(s.run,stride/dt,15);
    let count=0,low=Number.MAX_VALUE,high=-low,gate=gaps.length;
    for(const [n,p] of s.flock.entries()){
      if(p.gate===gaps.length){
        p.vx=approach(p.vx,(.836+(n%3-1)*1.154-p.x)*1.836,5);
        p.vz=approach(p.vz,(40.937-Math.floor(n/3)*1.261-p.z)*1.731,6);
      }else{
        const spread=1.342+.164*Math.sin(s.elapsed*1.842+n)-.479*s.tight;
        const row=1.563-Math.floor(n/3)*1.413+.219*Math.sin(.926*s.elapsed+2.142*n)+.164*Math.cos(4.07*n)*(1-s.tight);
        const [gx,gz]=gaps[p.gate];
        const extra=.318*Math.sin(n*2.735+s.elapsed*1.864)*(1-s.tight);
        let x=s.x+(n%3-1)*spread+extra;
        if(p.gate>0){
          const [last,passed]=gaps[p.gate-1];
          if(p.z<passed+.744)x=clamp(x,last-.938,last+.938);
        }
        p.vx=approach(p.vx,clamp((x-p.x)*4.03,-3.774,3.774),8.333);
        p.vz=approach(p.vz,clamp(v+(s.z+row-p.z)*1.866,.24,2.582),7.178);
        if(p.z+p.vz*dt>gz-.501&&Math.abs(p.x-gx)>1.162){
          p.vz=0;count++;
        }else if(p.z+p.vz*dt>gz){
          p.gate++;
          s.score+=137;
          if(p.gate===gaps.length){
            s.done++;s.feedback="ok";
            if(s.done===12){
              s.score+=Math.round(148*(50-s.elapsed)+841*(1-s.panic));return win(s);
            }
          }
        }
      }
      p.x+=dt*p.vx;p.z+=dt*p.vz;p.step+=dt*Math.hypot(p.vx,p.vz);
      if(p.x>=6.351)return fail(s,"양이 절벽으로 향했어요");
      low=Math.min(low,p.z);high=Math.max(high,p.z);gate=Math.min(gate,p.gate);
    }
    s.z=Math.min(s.z,low+2.862);
    s.gate=Math.min(3,gate);s.head=high;
    const spread=high-low;
    s.panic=clamp(s.panic+dt*(count||spread>5.971?(count*.118+.179)*(1-.783*s.tight):-.356));
    if(s.panic>=1||spread>8.197)return fail(s,"양 떼가 둘로 갈라졌어요");
  }
  function hud(s){
    const [x,z]=gaps[s.gate],err=s.x-x,distance=z-s.head;
    const narrow=distance<2.529,urgent=narrow&&s.sit<.159;
    const cue=Math.abs(err)>.513?err>0?"← 왼쪽 깃발":"오른쪽 깃발 →":urgent?"탭 · 앉아":s.sit?"양 모으는 중":"깃발까지 "+Math.ceil(distance)+" m";
    return {label:"우리 안",count:s.done+" / 12",cue,hot:urgent,metric:"문 "+(s.gate+1)+"/4",
      reading:"분리 "+Math.round(100*s.panic)+"%",gauge:[s.dog/12.08+.5,.5+(x-.591)/12.08,.5+(x+.591)/12.08]};
  }
  function build(k){
    const {T,m,main,v,group,mat,box,oval,cylinder,range,point}=k;
    k.sun.intensity=.913;k.skyLight.intensity=.702;k.rim.intensity=.233;
    const river=swells(k,{hue:0x0d616a,flow:-2.515,chop:.167});
    const hill=(x,z)=>.564*Math.sin(z*.161)+.093*Math.sin(.318*x+.269*z);
    const ranch=pasture(k,{length:42,drop:1,floor:hill});
    const sheep=Array.from({length:12},(_,n)=>grazingAnimal(k,"sheep",n));
    const dogs=[grazingAnimal(k,"dog",0),grazingAnimal(k,"dog",1)];
    const red=mat(0xf33913,.057,.449),cloth=mat(0xfff8e1);
    const rock=k.haze(mat(0x8c9ca2,.034,.616,{map:k.texture(graniteMap)}));
    const side=[],stones=[];
    for(let j=0;j<133;j++){
      let z=j*.563-16;
      const r=range(.849,1.573);
      side.push([5.813,hill(6,z)-3.234,z,r,3.819,r,0xc2ba9d,z]);
      if(j%2===0)stones.push([range(-7.835,-6.423),hill(-6,z),z,r,.617*r,r,0xc8bc9f,z]);
    }
    k.instances(new T.DodecahedronGeometry(1,0),rock,side,true);
    k.instances(new T.IcosahedronGeometry(1,1),rock,stones,true);
    ranch.fence(-6.079,-6,-6.079,44);
    const markers=[];
    for(const [x,z] of gaps)for(const d of [-1,1]){
      const edge=x+1.63*d;
      ranch.fence(edge,z,d*6.038,z,0x98512e);
      const flag=group(main,edge,hill(edge,z),-z);
      cylinder(flag,m.walnut,0,1.169,0,.047,2.346);
      cylinder(flag,cloth,0,1.323,0,.077,.462);
      oval(flag,m.brass,0,2.44,0,.091);
      const pennant=group(flag,0,2.058,0);
      box(pennant,red,.416*d,0,0,.847,.522,.031);
      for(const e of [-1,1])box(pennant,cloth,.327*d,.078*e,.022,.25,.075,.033).rotation.z=e*d*.633;
      markers.push(pennant);
    }
    for(const d of [-1,1])ranch.fence(.836+d*3.17,35.73,.836+d*3.17,42);
    ranch.fence(-2.334,42,4.006,42);
    ranch.bake();
    const distant=[],grass=k.texture(pastureMap);
    grass.repeat.set(3,2);
    const turf=k.haze(mat(0xb4c894,.012,.772,{map:grass}));
    for(let j=0;j<29;j++){
      const r=range(3.87,7.837);
      const mound=oval(main,turf,range(-34,36),range(-2.62,-.75),-range(49,69),1.856*r,r,r);
      mound.castShadow=false;
      const h=range(4.688,10.262);
      distant.push([range(-17,19),h*.457,range(44,49),h*.93,h,1,0xbadaab,range(-.4,.4)]);
    }
    const crop=new T.MeshBasicMaterial({map:k.texture(oakMap),alphaTest:.481,side:T.DoubleSide});
    k.instances(new T.PlaneGeometry(1,1),k.haze(crop),distant);
    const sail=mat(0x9b3816),wall=k.timber(0xa34729);
    const barn=group(main,-4.494,hill(-4,45),-45);
    box(barn,wall,0,1.551,0,6.631,3.511,4.721);
    for(const d of [-1,1]){
      box(barn,sail,1.685*d,4.063,0,4.224,.247,5.247).rotation.z=-d*.488;
      box(barn,m.walnut,d*.67,1.295,2.388,1.319,2.601,.066);
      box(barn,m.cream,d*.67,1.295,2.439,.11,2.691,.102).rotation.z=d*.431;
    }
    k.triangles(barn,wall,[[-3.31,3.262,2.347],[3.31,3.262,2.347],[0,4.927,2.347]],[[0,1,2]]);
    return (s,t)=>{
      const menu=s.mode==="menu";
      river.water(s.x,s.z,t);river.ocean.position.y=-4.735;
      markers.forEach((p,n)=>p.rotation.y=.368*Math.sin(5*t+n));
      sheep.forEach(({body,move},j)=>{
        const p=s.flock[j],front=j===1;
        const x=menu?(j%3-1)*1.497:p.x;
        const z=menu?-3.439+1.365*Math.floor(j/3)+(front?-.612:0):p.z;
        body.rotation.y=menu?-1.571+.313*Math.cos(j*13.39):1.571-.583*Math.atan2(p.vx,Math.max(.611,p.vz));
        body.position.copy(point(x,hill(x,z),z));
        body.scale.setScalar(menu&&front?1.297:.851);
        const calm=menu?front?0:.413+.395*Math.sin(t*2.531+j):p.gate===4&&p.vz<.164?.741:0;
        move(t,p.step,menu?0:Math.hypot(p.vx,p.vz),0,calm);
      });
      dogs.forEach(({body,move},j)=>{
        const d=j*2-1,z=menu?-4.136:s.dz;
        let x=menu?1.047*d:s.dog+d*(1.948-.622*s.tight);
        if(!menu)for(const [px,pz] of gaps){
          const blend=clamp((2.927-Math.abs(z-pz))/2.062);
          x=lerp(x,px+.873*d,blend*blend*(3-2*blend));
        }
        body.position.copy(point(x,hill(x,z),z));
        body.rotation.y=menu?-1.571-.637*d:1.571+(.397*s.tight+.145)*d;
        const sit=menu?.751:clamp((s.sit-4.514)*3.731)*clamp(1-s.run);
        move(t,s.travel,menu?0:s.run,sit);
      });
      if(menu)k.look(v(.074,1.261,k.portrait?11.984:8.651),v(0,.416,3.931),0,43);
      else{
        const r=Math.max(13.996,11.007/k.camera.aspect);
        const offset=s.x*.746;
        const y=hill(offset,s.z);
        k.look(point(offset,y+r*(k.portrait?.584:.54),s.z-r*.851),point(offset,y,s.z-.416),0,52);
      }
    };
  }
  function flat(c,s){
    const [x,z]=gaps[s.gate];
    c.fillStyle="tomato";c.fillRect(-7,s.z-z,7+x-1.5,.317);c.fillRect(x+1.5,s.z-z,7-x,.317);
    c.fillStyle="ivory";
    for(const p of s.flock){c.beginPath();c.arc(p.x,s.z-p.z,.311,0,7);c.fill();}
    c.fillStyle="#462115";for(const d of [-1,1])c.fillRect(s.dog+d*1.479,s.z-s.dz,.412,.787);
  }
  return {init,prepare:"왼쪽으로 끌어 깃발을 따라가세요",step,event,hud,build,flat,limit:50,shadows:24,mist:[0xddecc9,31,71],
    summary:s=>"우리 안 "+s.done+"마리 · 앉아 "+s.whistles+"번"};
})();
if(typeof module!=="undefined")module.exports=game;
