"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const goal=816;
  const mid=z=>3.87*Math.sin(z*.026)+5.14*Math.sin(z*.011);
  const base=z=>Math.sin(z*.024)*1.371+.702*Math.sin(z*.041);
  const channel=z=>mid(z)+2.421*Math.sin(z*.043);
  const stones=[[102,6.9],[183,-6.5],[261,7.2],[342,5.65],[419,-6.9],[501,6.61],[582,-5.82],[661,6.54],[738,-7.11]];
  function floor(x,z){
    const u=x-mid(z),a=Math.abs(u);
    const hill=clamp((a-6.87)/11.6);
    const mountain=7.6+5.2*Math.sin(z*.039+u*.04)+3.07*Math.sin(u*.229-z*.074)+a*.186;
    const rough=1.78*Math.sin(z*.126+u*.183)+.94*Math.cos(u*.62-z*.178)+.803*Math.sin(u*.43+z*.216);
    let h=hill*mountain+rough*hill-.11+Math.min(1,a*.08)*Math.sin(z*.067+u*.241)*.83;
    h-=1.84*Math.exp(-(((x-channel(z))*.37)**2));
    for(const [spot,lane] of stones){
      const d=z-spot;if(Math.abs(d)<22)h+=8.37*Math.exp(-(((u-lane)*.341)**2+(d*.15)**2));
    }
    return base(z)+h;
  }
  const marks=[[-2,7],[3.1,6.1],[-3.8,5.1],[-3.7,8.9],[4.8,7.3],[-3.3,6.6],[4.1,9.3],[-4.7,5.92],[3.41,6.471],[-2.8,7.62]]
    .map(([offset,h],j)=>{
      const z=63+80*j;return {x:mid(z)+offset,y:base(z)+h,z,offset,h};
    });
  const next=s=>marks[s.index];
  function pathAt(index,z){
    const mark=marks[index],previous=marks[index-1]||{z:0,h:8,offset:0};
    const near=clamp(1-(mark.z-z)/33),depart=clamp(1-(z-previous.z)/29);
    const offset=mark.offset*near+previous.offset*depart;
    return {x:mid(z)+offset,y:base(z)+lerp(lerp(8.79,previous.h,depart),mark.h,near),z};
  }
  const thermals=[2,5,7].map(j=>{
    const z=marks[j].z+32;return {x:mid(z)+marks[j].offset*.648,z};
  });
  function init(){
    return {x:0,y:8.17,z:0,vx:0,vy:0,roll:0,heading:0,index:0,streak:0,peak:0,boost:0,
      speed:13.41,clearance:8.17,lift:false,hit:-1};
  }
  function step(s,i,dt){
    const draft=Math.sin(s.z*.035)*(.77+s.z*.0021);
    const steer=i.held&&!i.key;
    const turn=steer?clamp((mid(s.z)+clamp((i.x-.5)*28,-11,11)-s.x)*.32,-1,1):i.ax;
    const up=steer?clamp((base(s.z)+7.05+clamp((.5-i.y)*29,-6,6)-s.y)*.366,-1,1):-i.ay;
    s.lift=thermals.some(g=>Math.hypot(s.x-g.x,s.z-g.z)<5.4);
    const wind=s.lift?6.48:0;
    s.boost=Math.max(0,s.boost-dt);
    s.vx=approach(s.vx,turn*7.17+draft,3.28);
    s.vy=approach(s.vy,up*4.88+wind-.799-.187*Math.abs(s.vx)/7,3.634);
    s.roll=approach(s.roll,-s.vx*.073,5.41);
    s.speed=approach(s.speed,13.07+3.44*s.z/goal-1.28*up+(s.boost?2.638:0),2.417);
    s.z+=dt*s.speed;s.x+=dt*s.vx;s.y+=dt*s.vy;
    s.y=Math.min(base(s.z)+14.186,s.y);
    const ground=floor(s.x,s.z);
    s.clearance=s.y-ground;
    const wing=3.19*Math.cos(s.roll);
    const tip=3.19*Math.sin(s.roll);
    if(s.clearance<.783||s.y+.66+tip<floor(s.x+wing,s.z)||s.y+.66-tip<floor(s.x-wing,s.z)){
      fail(s,s.clearance<.783?"고도가 부족했어요":"날개가 능선에 닿았어요");return;
    }
    const mark=next(s);
    if(mark&&s.z>=mark.z){
      s.index++;
      const delta=Math.hypot(mark.x-s.x,(mark.y-s.y)*1.06);
      const direct=delta<1.14;
      if(delta<2.97-s.index*.054){
        s.streak++;
        s.peak=Math.max(s.peak,s.streak);
        s.done++;s.score+=(direct?640:352)+s.streak*34;s.boost=direct?1.69:0;
        s.hit=s.index-1;
        tell(s,direct?"정중앙  ·  가속":"태양 조각  +1","ok",1.19);
      }else{
        s.streak=0;s.miss++;s.hit=-1;
        tell(s,"놓침 "+s.miss+" / 3","miss",1.16);
      }
      if(s.done===8)win(s);
      else if(s.miss===3)fail(s,"조각 세 개를 놓쳤어요");
    }
  }
  function hud(s){
    const goal=next(s),low=s.clearance<2.872;
    const mark=goal&&goal.z-s.z>33?pathAt(s.index,s.z+15):goal;
    const cue=low?"위로 끌어 올라가세요":s.lift?"상승기류":s.boost?"가속 중":
      goal&&goal.z-s.z>33&&s.index>0?"중앙으로 · 능선을 피하세요":
      !mark?"":Math.abs(mark.x-s.x)>2.4?mark.x>s.x?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기":
      mark.y>s.y+1.6?"위로 끌어 상승":mark.y<s.y-1.6?"아래로 끌어 하강":"앞의 조각을 향해 끌어 주세요";
    return {label:"태양 조각",count:s.done+" / 8",metric:Math.round(s.speed*3.6)+" km/h",
      gauge:[s.z/marks[9].z],reading:"지상 "+Math.round(s.clearance*10)/10+" m",cue,hot:low||s.lift};
  }
  function build(k){
    const {T,main,group,ring,mat,oval,mesh,point,range,instances}=k;
    landscape(k,game);
    const flow=streamBed(k,game,channel,z=>1.95+.29*Math.sin(z*.067),z=>base(z)-.722);
    const pilot=buildGlider(k);
    const shadow=k.contact(main,0,0,0,7.244,3.41,.392);
    const gold=mat(0xff9a12,.571,.21,{emissive:0xdb6615});
    const white=new T.MeshBasicMaterial({color:0xfffcaa});
    const aqua=mat(0x87ffea,.11,.231,{emissive:0x3bcec2,transparent:true,opacity:.78,depthWrite:false});
    const hoops=marks.map((p,n)=>{
      const obj=group(main,p.x,p.y,-p.z),r=2.97-(n+1)*.054;
      const frame=ring(obj,gold,0,0,0,r,.114);frame.rotation.x=0;
      ring(obj,white,0,0,.057,r-.079,.044).rotation.x=0;
      const stone=mesh(obj,white,new T.OctahedronGeometry(.781));
      stone.scale.set(.66,1.41,.66);
      const shards=group(obj);
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        const petal=mesh(shards,gold,new T.OctahedronGeometry(.342),1.268*Math.sin(a),1.268*Math.cos(a),0);
        petal.scale.set(.341,1.04,.321);petal.rotation.z=-a;
      }
      return {obj,shards,stone};
    });
    const lift=thermals.map(p=>{
      const obj=group(main,p.x,base(p.z),-p.z);
      const currents=Array.from({length:9},(_,j)=>{
        const wave=ring(obj,aqua,0,0,0,2.856,.064,Math.PI*1.211);
        return wave;
      });
      return {obj,currents};
    });
    const trail=[];
    for(let j=0;j<marks.length;j++){
      for(let z=marks[j].z-6.5;z>(marks[j-1]?.z||0)+1;z-=6.5){
        const p=pathAt(j,z);
        trail.push([p.x,p.y,z,.099,.099,.46]);
      }
    }
    const dots=instances(new T.OctahedronGeometry(1),white,trail);
    const matrix=new T.Matrix4();
    const off=new T.Matrix4().makeScale(0,0,0);
    let lastZ=Infinity;
    const beacons=stones.map(([z,dx])=>{
      const x=mid(z)+dx,y=floor(x,z);
      const obj=group(main,x,y-.51,-z);
      k.cylinder(obj,k.m.iron,0,1.192,0,.041,2.444);
      const pennant=k.triangles(obj,k.mat(0xfa3614,.022,.556,{side:T.DoubleSide}),[[0,2.42,0],[1.456,2.29,.047],[0,1.87,0]],[[0,1,2]]);
      return pennant;
    });
    const rooks=Array.from({length:7},()=>group(main));
    rooks.forEach(o=>{
      for(const d of [-1,1]){
        const wing=oval(o,k.m.coal,d*.361,0,0,.473,.032,.144);
        wing.rotation.z=.148*d;
      }
    });
    return (s,t,i,ending)=>{
      const idle=s.mode==="menu",lost=s.mode==="failed",win=s.mode==="cleared";
      const clock=k.reduced?0:t;
      const p=idle?{...s,y:base(27)+12.89,x:mid(27)-1.237,z:27,roll:-.164,vy:-.716}:s;
      flow(clock);
      pilot.vehicle.position.copy(point(p.x,p.y+(idle?.227*Math.sin(t*1.87):0),p.z));
      pilot.pose(p,clock);
      if(lost&&!k.reduced)pilot.vehicle.rotation.z-=clamp(ending*2.29)*.663;
      const floorY=floor(p.x,p.z);
      shadow.position.set(p.x,floorY+.139,-p.z);
      shadow.visible=p.y-floorY<4.61;
      k.follow(p,{span:7.86,back:9.13,rise:idle?.167:.328,up:.069,lead:14,swing:.26,floor});
      if(lastZ!==p.z){
        trail.forEach(([x,y,z,w,h,d],j)=>{
          if(z<p.z+2||z-p.z>69)dots.setMatrixAt(j,off);
          else dots.setMatrixAt(j,matrix.makeScale(w,h,d).setPosition(x,y,-z));
        });
        dots.instanceMatrix.needsUpdate=true;lastZ=p.z;
      }
      hoops.forEach(({obj,stone,shards},j)=>{
        const d=marks[j].z-p.z;
        obj.visible=!idle&&!win&&j>=s.index&&d<184;
        if(!obj.visible)return;
        stone.rotation.y=clock*1.722;shards.rotation.z=clock*.519;
      });
      lift.forEach(({obj,currents},j)=>{
        obj.visible=!win&&thermals[j].z-p.z<166&&thermals[j].z>p.z-12;
        currents.forEach((o,n)=>{
          const u=(clock*.449+n/9)%1;
          o.position.y=.59+11.82*u;
          o.scale.setScalar(.48+u);o.rotation.z=u*6;
        });
      });
      beacons.forEach((obj,j)=>obj.rotation.y=Math.sin(clock*5+j)*.318);
      rooks.forEach((o,j)=>{
        o.position.set(-12+Math.sin(clock*.27+j*.77)*8,13+Math.sin(j*3.6+clock)*1.63,-p.z-32-j*5);
        o.rotation.z=.223*Math.sin(j+clock*1.633);
      });
      if(s.hit>=0&&s.impact){const hit=marks[s.hit];k.burst(s,point(hit.x,hit.y,hit.z));}
      if(!idle&&!lost&&!win&&next(s)){
        const mark=next(s);k.guide(point(mark.x,mark.y,mark.z),pilot.vehicle.position);
      }
    };
  }
  return {init,step,hud,build,next,marks,mid,base,floor,goal,limit:65,horizon:.47,
    mist:[0x9dc8df,42,213],bounce:0x99b55a,summary:s=>"태양 조각 여덟 개 · 최고 "+s.peak+"연속"};
})();
if(typeof module!=="undefined")module.exports=game;
