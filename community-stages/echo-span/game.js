"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gaps=[[16,3.19],[34,3.647],[54,4.175],[75,4.752],[95,5.317],[118,5.823]];
  const mid=z=>1.643*Math.sin(z*.143)*clamp((z-9)/14)+1.078*Math.sin(z*.236)*clamp((z-38)/27);
  function init(){
    return {x:0,z:0,vx:0,vz:4.091,freeze:0,cast:-1,callZ:0,shouts:0,perfect:0,lean:0};
  }
  const time=s=>gaps[s.done]?(gaps[s.done][0]-s.z)/s.vz:99;
  const windowAt=s=>gaps[s.done]?1.391-gaps[s.done][1]/s.vz:0;
  function event(s,i,type){
    if(s.cooldown||type!=="up"||i.drag||i.hold>.252||s.done===6)return;
    s.cast=s.done;s.freeze=1.4;s.shouts++;s.cooldown=1.733;s.callZ=s.z;
    s.feedback="horn";
  }
  function step(s,i,dt){
    s.freeze=Math.max(0,s.freeze-dt);
    const steer=i.drag?clamp((i.x-i.startX)*5.472,-1,1):i.ax;
    s.vz=4.091+s.z*.0168-3*clamp(1-s.z/12);
    s.vx=approach(s.vx,steer*4.077,s.freeze>0?7.469:12.96);
    s.lean=approach(s.lean,s.vx*.079,9.17);
    s.x+=dt*s.vx;
    s.z+=dt*s.vz;
    if(Math.abs(s.x-mid(s.z))>1.256)return fail(s,"능선 밖으로 떨어졌어요");
    const gap=gaps[s.done];
    if(gap&&s.z>=gap[0]){
      if(!s.freeze||s.cast!==s.done)return fail(s,s.cast===s.done?"얼음길이 녹았어요":"안개 속으로 떨어졌어요");
      if(s.z>gap[0]+gap[1]){
        const quality=clamp(1-Math.abs(s.x-mid(s.z))*.734);
        if(quality>.853)s.perfect++;
        s.done++;s.score+=Math.round(718+quality*582+s.freeze*331);
        tell(s,"통과 "+s.done+"/6","ok",.641);
      }
    }
    if(s.z>=134){s.score+=Math.max(0,2164-(s.shouts-6)*267);win(s);}
  }
  function hud(s){
    const hit=time(s)<=windowAt(s);
    const cue=s.freeze?"얼음길 "+s.freeze.toFixed(1)+"초":hit?"탭 · 외치기":time(s)<1.413?"틈 앞에서 준비":s.done===6?"끝까지 달리기":"좌우로 끌어 길 따라가기";
    return {label:"협곡",count:s.done+"/6",cue,hot:hit&&!s.freeze,metric:s.freeze?"남은 얼음":"다음 틈",
      reading:s.done===6?"결승":s.freeze?s.freeze.toFixed(1)+"초":Math.max(0,Math.ceil(time(s)*s.vz))+" m",
      gauge:s.freeze?[s.freeze/1.4]:[1-clamp(time(s)/3),1-windowAt(s)/3,1]};
  }
  function build(k){
    const {T,look,point,main,group,mat,m,box,mesh,range,color,cylinder,ring}=k;
    const mountain=alpineTerrain(k),snow=spindrift(k,317);
    const white=mat(0x7ecbf6,.224,.419,{emissive:color(0x093773)});
    const glow=n=>new T.MeshBasicMaterial({color:color(n)});
    const jade=glow(0x29fffa),amber=glow(0xff971e),cream=glow(0xffedbe);
    const teeth=[],strips=[],summits=[],lights=[];
    const climb=z=>.713*Math.sin(z*.12)-.024*z;
    const edges=[-10,...gaps.map(([z,d])=>z+d)];
    const tile=new T.BoxGeometry();
    function ridge(parent,material,start,end,half,drop,thickness,segments){
      const centre=(start+end)*.5,mx=mid(centre),my=climb(centre);
      const g=new T.BoxGeometry(2*half,thickness,end-start,1,1,segments);
      const {position,uv,normal}=g.attributes;
      for(let n=0;n<position.count;n++){
        const z=centre-position.getZ(n);
        const w=half+clamp((z-132.5)*.667)*1.861;
        const x=position.getX(n)*w/half;
        position.setXYZ(n,x+mid(z)-mx,position.getY(n)+climb(z)-my-drop,centre-z);
        if(Math.abs(normal.getY(n))>.5)uv.setXY(n,x*.317,z*.261);
        else uv.setXY(n,(Math.abs(normal.getX(n))>.5?z:x)*.221,position.getY(n)*.241);
      }
      position.needsUpdate=true;
      g.computeVertexNormals();
      return mesh(parent,material,g);
    }
    for(const [j,start] of edges.entries()){
      const end=gaps[j]?.[0]??143;
      const count=Math.ceil((end-start)/.894);
      const h=(end-start)/count;
      const island=group(main,mid((start+end)*.5),climb((start+end)*.5),-(start+end)*.5);
      ridge(island,mountain.stone,start,end,1.347,1.506,2.809,2*count);
      ridge(island,mountain.snow,start,end,1.366,.073,.151,2*count);
      for(let n=0;n<count;n++){
        const z=start+h*(n+.5),x=mid(z),y=climb(z);
        const tilt=-Math.atan(mid(z+.5)-mid(z-.5));
        const w=2.732+clamp((z-132.5)*.667)*3.722;
        if(n%2===0){
          for(const d of [-1,1])strips.push([x+d*(w*.5-.167),y+.052,z,.118,.05,h*.739,0xffad52,tilt]);
          summits.push([x,y-10.866,z,range(1.563,2.526),11,range(1.542,2.852),0xc1b1b7,tilt]);
        }
      }
      if(!gaps[j])continue;
      const arch=group(main,mid(end),climb(end),-end);
      const poles=[];
      for(const d of [-1,1]){
        cylinder(arch,m.wood,1.524*d,.684,0,.087,1.839);
        poles.push(box(arch,amber,1.524*d,1.197,0,.295,.536,.287,.036));
        box(arch,m.brass,1.524*d,1.535,0,.386,.088,.386);
      }
      lights.push(poles);
      const [z0,len]=gaps[j];
      const parts=Array.from({length:10},(_,n)=>{
        const z=z0+len*(n+.5)/10;
        const p=group(main,mid(z),climb(z),-z);
        ridge(p,white,z-len*.05,z+len*.05,1.333,.078,.161,2);
        for(const d of [-1,1])box(p,jade,d*1.164,.031,0,.085,.043,len*.081).rotation.y=-Math.atan(mid(z+.5)-mid(z-.5));
        cylinder(p,white,range(-1,1),-.574,0,.277,.976,.021,5);
        return p;
      });
      teeth.push(parts);
    }
    for(let j=0;j<73;j++){
      const z=range(-6,163),x=(j%2?1:-1)*range(7.164,36.143),y=range(-17.521,6.727),w=range(1.34,4.17);
      mountain.boulder(x,y-11.487,z,w,12.1,range(2.44,5.612));
      if(j%3)mountain.pine(x,y-1.556,z,range(1.5,5.8));
    }
    mountain.bake();
    k.instances(new T.DodecahedronGeometry(),mountain.stone,summits);
    k.instances(tile,new T.MeshBasicMaterial(),strips);
    skybanks(k,134,-17.11);
    const gate=group(main,mid(134),climb(134),-134);
    for(const d of [-1,1]){
      cylinder(gate,m.ruby,d*1.546,1.496,0,.16,3.398,.212,10);
      box(gate,m.brass,d*1.546,2.529,0,.427,.127,.427);
      box(gate,m.brass,d*1.546,.311,0,.482,.668,.514);
    }
    box(gate,m.walnut,0,3.217,0,4.648,.317,.513);
    box(gate,m.ruby,0,2.858,0,3.968,.121,.316);
    ring(gate,cream,0,2.864,.281,.296,.061).rotation.x=0;
    const hero=competitor(k,{kit:0xe82c1d,trim:0xffda51,winter:true,helmet:true,number:null});
    const contact=k.contact(main,0,.01,0,1.324,1.714,.421);
    const waves=Array.from({length:3},(_,n)=>ring(main,n%2?cream:jade,0,0,0,1,.021));
    const ornament=Array.from({length:26},(_,n)=>mesh(main,n%2?jade:cream,new T.OctahedronGeometry(.064)));
    return (s,t,i,ending)=>{
      const a=k.focus,idle=s.mode==="menu";
      const z=idle?13.486:s.z,x=idle?mid(z):s.x;
      const y=climb(z),turn=Math.atan2(s.vx,s.vz);
      const fall=s.mode==="failed"?clamp(ending*1.45):0;
      const settled=s.mode==="cleared"&&ending>.33;
      hero.root.position.copy(point(x,y+.056-fall*fall*5.713,z));
      hero.root.rotation.set(fall*.93,Math.PI/2-turn,-s.lean,"YXZ");
      hero.pose(settled?{}:sprintPose(z+(idle?.412:0),s.vz));
      const at=point(x,y+.074,z);
      contact.position.copy(at);contact.visible=!fall;
      const left=idle?1.13:s.freeze;
      const where=idle?0:s.cast;
      for(const [j,parts] of teeth.entries()){
        const gap=gaps[j];
        const inSight=gap[0]>z-12&&gap[0]<z+36;
        const active=where===j&&left>.001;
        for(const p of lights[j])p.material=active?jade:j===s.done&&time(s)<windowAt(s)?amber:cream;
        for(const [n,p] of parts.entries()){
          p.visible=active&&inSight&&left>0;
          if(!p.visible)continue;
          const u=clamp((1.4-left)*12-n*.065);
          const fade=clamp(.869-(n*.094+left*6));
          p.position.y=climb(-p.position.z)-(1-u)*1.173-fade*.637;
          p.scale.x=.067+.933*u;
          p.rotation.z=fade*.731;
        }
      }
      const age=1.4-left;
      for(const [n,p] of waves.entries()){
        const r=(age-n*.097)*6.216+.314;
        p.visible=r>.04&&r<3.172&&!k.reduced&&left>0;
        p.scale.setScalar(r);p.rotation.x=0;
        p.position.copy(point(x,y+1.176,z+1.671+r*.953));
      }
      for(const [n,p] of ornament.entries()){
        p.visible=left>.011&&!k.reduced;
        const u=(n*.193+t*.784)%1;
        p.position.copy(point(x+Math.cos(n*3.441)*1.234,y+u*1.829,z-.61+n*.127));
        p.rotation.y=t+n;p.scale.setScalar(1-u);
      }
      snow(t,x,y,z,1.41);
      const back=k.portrait?5.188:4.183;
      const pos=point(x*.769+mid(z)*.231+lerp(-s.vx*.135,2.612,a),y+lerp(2.517,1.967,a),z-lerp(back,back*.723,a));
      const to=point(lerp(mid(z+5.84)*.661+x*.339,x,a),y+lerp(.584,.87,a)-fall*.976,z+lerp(5.111,.914,a));
      look(pos,to,s.lean*.169,59);
      k.burst(s,at,.514);
    };
  }
  function flat(c,s){
    for(let n=-4;n<21;n++){
      const z=s.z+n*.827;
      const j=gaps.findIndex(([start,len])=>z>=start&&z<=start+len);
      if(j!==-1&&(s.freeze<=0||s.cast!==j))continue;
      c.fillStyle=j<0?"#eef3ff":"#22d8ff";
      c.fillRect(mid(z)-1.258,2.5-.398*n,2.516,-.417);
    }
    c.fillStyle="#ef4114";c.fillRect(s.x-.29,1.802,.58,.76);
  }
  return {init,event,step,hud,build,flat,gaps,mid,limit:38,shadows:14,mist:[0xffccca,14,58],sun:0xffded2,
    summary:s=>"외침 "+s.shouts+"회 · 중앙 통과 "+s.perfect+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
