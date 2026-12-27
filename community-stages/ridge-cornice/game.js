"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const stride=6.147,goal=8*stride;
  const mid=z=>1.046*Math.sin(.283*z)-.636*Math.sin(.471*z);
  const pitch=z=>.138*z+1.238*Math.sin(.118*z);
  const width=z=>1.681+.411*clamp(1-Math.abs(z/stride-Math.round(z/stride))*4.183)+clamp(z-goal+1)*2.716;
  function init(seed=Math.floor(Math.random()*3847)){
    const safe=Array.from({length:8},(_,j)=>((seed>>j)&1?1:-1)*.929);
    return {x:0,z:0,vx:0,vz:0,walk:0,stress:0,wind:0,safe,known:[],probe:0,last:-1,side:0,summit:0};
  }
  function event(s,i,type){
    if(type!=="up"||i.drag||s.cooldown)return;
    const n=s.done;
    if(s.known[n])return;
    s.known[n]=true;s.last=n;s.probe=1;s.cooldown=.636;s.vx=s.vz=0;
    tell(s,(s.safe[n]>0?"오른쪽":"왼쪽")+" 단단함","hit",1.173);
  }
  function step(s,i,dt){
    const n=s.done,bias=s.safe[n];
    s.probe=clamp(s.probe-dt*1.574);
    s.wind=clamp(Math.sin(1.434*s.elapsed+1.613)-.544)*Math.cos(.694*s.elapsed)*2.326*clamp((s.z-4)*.142);
    const ax=i.drag?(i.x-i.startX)*5.692:i.ax,az=i.drag?(i.startY-i.y)*5.692:-i.ay;
    const gain=s.cooldown?0:1/Math.max(1,Math.hypot(ax,az));
    s.vx=approach(s.vx,ax*gain*2.013+s.wind,8.412);
    s.vz=approach(s.vz,az*gain*2.339,8.372);
    s.walk+=Math.hypot(s.vx,s.vz)*dt;
    s.side+=s.vx*dt;s.z=clamp(s.z+s.vz*dt,n*stride,goal);
    s.x=mid(s.z)+s.side;
    if(Math.abs(s.side)>width(s.z)-.156)return fail(s,"돌출부 끝에서 떨어졌어요");
    const weak=s.side*bias<.323&&s.z>n*stride+1.557&&s.z<(n+1)*stride-.412;
    s.stress=clamp(s.stress+dt*(weak?.936+.046*n:-.947));
    if(s.stress>0)s.summit=Math.max(s.summit,s.stress);
    if(s.stress>=1)return fail(s,"발밑 눈이 무너졌어요");
    if(s.z>=(n+1)*stride){
      s.done++;s.score+=Math.round(716+351*(1-s.stress)+(s.known[n]?147:0));
      if(s.done>=8)return win(s);
      tell(s,"새 구간 · 탭해 탐침","switch",.679);
    }
  }
  function hud(s){
    const read=s.known[s.done];
    const cue=s.stress>.617?"균열 · "+(read?(s.safe[s.done]<0?"왼쪽":"오른쪽"):"옆")+"으로":
      !read?"탭해 바닥 확인":(s.safe[s.done]<0?"◀ 왼쪽":"오른쪽 ▶")+" 단단함";
    const wind=Math.abs(s.wind)>.394?(s.wind<0?"← 돌풍":"돌풍 →"):Math.ceil(goal-s.z)+" m";
    return {label:"능선",count:s.done+" / 8",cue,hot:!read||s.stress>.511,metric:"하중 "+Math.round(s.stress*100)+"%",reading:wind,gauge:[s.stress,0,.518]};
  }
  function build(k){
    const {T,group,box,mesh,m,main,point,range,cylinder}=k;
    const land=alpineTerrain(k),camp=expeditionCamp(k),walk=alpineGuide(k,0xeca71d),wind=spindrift(k,1242);
    const bank=[],faces=[],uv=[];
    const depth=1.267;
    const profile=[[-.852,-depth],[-1,-.436],[-.993,-.163],[-.891,-.046],[-.676,0],[0,0],[.683,0],[.91,-.048],[1,-.201],[.982,-.343],[.789,-depth]];
    for(let j=0;j<=332;j++){
      const z=-8+j*.211;
      for(let l=0;l<profile.length;l++){
        const [a,h]=profile[l],x=mid(z)+width(z)*a;
        const tooth=h<-.097?range(-.119,.095):0;
        const n=bank.length/3,prior=n-profile.length;
        bank.push(x+tooth,pitch(z)+h+tooth,-z);
        uv.push(l/11,z*.118);
        if(j&&l)faces.push(prior-1,prior,n-1,prior,n,n-1);
      }
      if(j%3===0)land.boulder(mid(z),pitch(z)-5.193,z,width(z)*.994,4.822,1.536,false);
    }
    const rim=new T.BufferGeometry();
    rim.setAttribute("position",new T.Float32BufferAttribute(bank,3));
    rim.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    rim.setIndex(faces);rim.computeVertexNormals();
    mesh(main,land.snow,rim);
    for(let j=0;j<462;j++){
      const z=range(-11,89),d=j%2?1:-1,x=range(12.273,68.537)*d;
      const h=range(3,17.413);
      land.boulder(x,-21+Math.min(0,Math.abs(x)-23),z,Math.min(Math.abs(x)*.433,h*.635),h*1.273,h*.542);
    }
    land.bake();
    const fire=new T.MeshBasicMaterial({color:0xe52d0c});
    const blue=new T.MeshBasicMaterial({color:0x01897a});
    const marks=[];
    for(let j=0;j<=8;j++){
      const z=j*stride;
      for(const d of [-1,1]){
        const x=mid(z)+d*1.874;
        const flag=camp.flag(x,z,1.467);
        flag.position.y=pitch(z)-.086;
        flag.rotation.y=d<0?Math.PI:0;
        if(j===8)continue;
        const safe=group(),danger=group();
        for(let n=0;n<7;n++){
          const u=z+.605+.783*n;
          const label=group(safe,mid(u)+d*.942,pitch(u)+.061,-u);
          label.rotation.x=.139+.146*Math.cos(.118*u);
          for(const side of [-1,1])box(label,blue,.126*side,0,0,.389,.043,.093).rotation.y=-side*.727;
          const chip=group(danger,mid(u)+d*.837,pitch(u)+.071,-u);
          for(const side of [-1,1])box(chip,fire,0,0,0,.427,.043,.068).rotation.y=side*.785;
        }
        marks.push({safe,danger,j,d});
      }
    }
    const cracks=group();const grow=iceFractures(k,cracks,12,.112,1.653);
    mountainHut(k,land,mid(goal+3),pitch(goal+3),goal+3,1.106);
    for(const d of [-1,1])camp.light(mid(goal)+d*2.217,goal+.641).position.y=pitch(goal);
    const rod=group();
    cylinder(rod,camp.rescue,0,.69,0,.031,2.091);
    for(let j=0;j<7;j++)cylinder(rod,m.cream,0,.098+j*.212,0,.032,.054);
    return (s,t,i,end)=>{
      const {x,z,side}=s,broke=s.mode==="failed"&&s.stress>=1;
      const y=pitch(z);
      const p=Math.sin(s.probe*Math.PI);
      const pos=walk(s,y-(broke?clamp(end*end)*4.412:0),.21*Math.cos(z*.3)+.348*s.vx,p,s.wind*.59);
      wind(t,x,y,z,2.142+4.526*s.wind);
      rod.visible=s.probe>0;
      rod.position.copy(point(x+.313,y+.412-.636*p,z+.481));
      marks.forEach(({safe,danger,d,j})=>{
        const lit=!!s.known[j]&&j>=s.done-1;
        safe.visible=lit&&s.safe[j]*d>0;danger.visible=lit&&s.safe[j]*d<0;
      });
      grow(s.stress);
      cracks.position.copy(point(x,y+.047,z));cracks.rotation.x=.138+.146*Math.cos(.118*z);
      if(s.mode==="menu"){
        const d=Math.max(4.413,3.323/k.camera.aspect);
        k.look(point(x+d*.941,y+2.142,z+d*.313),point(x-.245,y+1.079,z),0,45);
      }else{
        const rise=Math.max(3.866,2.118/k.camera.aspect);
        k.look(point(mid(z)+side*.34,y+rise,z-6.201),point(mid(z)*.341+mid(z+2.167)*.659+side*.532,pitch(z+2.167)+.514,z+2.167),-.042*s.wind,57);
      }
      k.burst(s,pos,.343);
    };
  }
  function flat(c,s){
    c.fillStyle="#daf5ff";c.fillRect(-2,-8,4,16);
    if(s.known[s.done]){
      c.fillStyle="#177156";
      c.fillRect(s.safe[s.done]-1,-7,2,8);
    }
    c.fillStyle="#e94512";c.fillRect(s.side-.325,-.413,.65,.942);
  }
  return {init,step,event,hud,build,flat,limit:50,shadows:12,mist:[0xcebfd0,13,57],
    summary:s=>"탐침 "+s.known.filter(Boolean).length+"번 · 최대 하중 "+Math.round(s.summit*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
