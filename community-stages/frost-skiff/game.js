"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const marks=[[9.38,28],[-4.76,86],[8.41,146],[-8.788,207],[5.35,269]];
  const target=s=>marks[Math.min(s.done,4)];
  const breeze=z=>.572+.217*Math.sin(z*.072)+.076*Math.sin(z*.174);
  const windowAt=s=>3.383-.128*s.done;
  const init=()=>({x:0,z:0,yaw:.233,v:3.041,trim:.233,startTrim:0,side:1,drive:0,tacks:0,wake:0});
  function event(s,i,type){
    if(type==="down")s.startTrim=s.trim;
    if(type==="move"&&i.held&&!i.key)s.trim=clamp(s.startTrim+(i.startY-i.y)*2.962,.086,.956);
    if(type==="up"&&!i.drag&&i.hold<.346&&!s.cooldown){
      s.side*=-1;s.cooldown=1.022;s.tacks++;s.feedback="slide";
    }
  }
  function step(s,i,dt){
    s.trim=clamp(s.trim-i.ay*dt*.662,.086,.956);
    const peak=breeze(s.z);
    const shape=.162+.242*s.trim;
    const heading=s.side*shape+.021*Math.sin(.046*s.z);
    s.yaw=approach(s.yaw,heading,3.578);
    const force=Math.exp(-26.401*(s.trim-peak)**2);
    s.drive=force*clamp(Math.abs(s.yaw)/.204);
    s.v=approach(s.v,1.227+8.249*s.drive,1.097);
    s.z+=dt*s.v*Math.cos(s.yaw);
    s.x+=dt*s.v*Math.sin(s.yaw);
    if(s.drive>.756)s.wake+=dt;
    const [x,z]=target(s);
    if(Math.abs(s.x)>14.612)return fail(s,"빙릉에 부딪혔어요");
    if(s.z>=z){
      const offset=Math.abs(s.x-x);
      if(offset>windowAt(s))return fail(s,"유빙 부표를 놓쳤어요");
      s.done++;s.score+=Math.round(1734-276*offset+s.v*46);
      if(s.done===5)win(s);
      else tell(s,"부표 통과","ok",.682);
    }
  }
  function hud(s){
    const [x,z]=target(s),best=breeze(s.z);
    const projected=s.x+Math.tan(s.yaw)*Math.min(z-s.z,4.12);
    const wrong=(x-projected)*s.side<-.973&&z-s.z>5.139;
    const cue=wrong&&!s.cooldown?"탭으로 방향 바꾸기":s.trim<best-.106?"위로 끌어 돛 펴기":
      s.trim>best+.106?"아래로 끌어 돛 접기":(s.side>0?"오른쪽":"왼쪽")+" · "+Math.ceil(z-s.z)+" m";
    return {label:"부표",count:s.done+" / 5",metric:"돛 "+Math.round(78*s.trim)+"°",reading:(s.v*3.6).toFixed(1)+" km/h",
      gauge:[s.trim,best-.106,best+.106],cue,hot:wrong};
  }
  function build(k){
    const {T,v,group,m,mat,box,rod,mesh,path}=k;
    iceShelf(k,269,16.488,{solid:true,width:29});
    const orange=mat(0xff4718,.159,.291),ink=mat(0x0e1a34,.286,.29),gold=mat(0xffd416,.149,.319);
    const craft=group();
    const hull=buildHull(k,[[-1.673,.071,-.013,.26],[-1.147,.258,-.076,.297],
      [.096,.286,-.088,.191],[.889,.11,-.043,.136],[1.96,.062,.013,.147]],
      {color:0xff450d,accent:0x111d47,deck:gold,beam:.016,rim:m.steel});
    craft.add(hull);hull.position.y=.216;
    box(craft,ink,0,.238,.654,3.871,.098,.229,.029);
    for(const [x,z] of [[-1.824,.646],[1.824,.646],[0,-1.734]]){
      box(craft,m.steel,x,.077,z,.03,.154,.825,.013);
      box(craft,orange,x,.158,z,.16,.067,.644,.016);
      k.ring(craft,ink,x,.213,z,.081,.019).rotation.z=1.571;
      k.contact(craft,x,.002,z,.523,1.235,.512);
      rod(craft,m.iron,[x,.222,z],[0,.398,z],.043);
    }
    box(craft,ink,0,.436,.744,.491,.176,1.017,.081);
    const pilot=competitor(k,{kit:0x144bae,trim:0xffed24,helmet:true,skin:0xb76a46,number:35});
    craft.add(pilot.root);pilot.root.position.z=.982;pilot.root.rotation.y=Math.PI/2;
    rod(craft,m.steel,[0,.393,-1.233],[0,.771,.629],.021);
    rod(craft,ink,[-.168,.77,.629],[.168,.77,.629],.026);
    const sail=group(craft,0,.292,-.677);
    k.cylinder(sail,m.iron,0,2.411,0,.021,4.873,.057);
    box(sail,ink,0,.907,1.202,.067,.069,2.448);
    for(const d of [-1,1]){
      rod(craft,m.iron,[0,4.32,-.699],[d*1.783,.324,.637],.008);
      rod(craft,m.steel,[d*1.527,.286,.616],[0,.379,-1.717],.009);
    }
    rod(craft,m.steel,[0,4.951,-.683],[0,.37,-1.939],.008);
    const nylon=[0xff3811,0xffb615,0xfff3cd,0x092c54,0xbcecff].map((hex,n)=>mat(hex,.046,.466,
      {side:T.DoubleSide,transparent:n===4,opacity:n===4?.274:1,depthWrite:n!==4}));
    const cut=(u,t)=>[.154*Math.sin(u*Math.PI)*(1-t),.911+t*3.72+.203*u,
      .042+(2.347-2.231*t)*u];
    for(const [j,shade] of [3,4,4,2,0,0,1,0,3,2,1,1,0,0].entries()){
      const points=[],faces=[];
      for(let n=0;n<=9;n++){
        const u=n/9;
        points.push(cut(u,j/14),cut(u,(j+1)/14));
        if(n){const b=2*n;faces.push([b-2,b,b+1],[b-2,b+1,b-1]);}
      }
      k.triangles(sail,nylon[shade],points,faces);
      if(!j||j%3===0)path(sail,m.cream,[0,.167,.333,.5,.666,.833,1].map(u=>cut(u,j/14)),.011);
    }
    path(sail,ink,[cut(1,0),cut(1,.5),cut(1,1)],.015);
    const ribbons=group(craft,0,5.058,-.679);
    k.triangles(ribbons,nylon[0],[[0,0,0],[0,-.213,0],[0,-.047,1.271]],[[0,1,2]]);
    marks.forEach(([x,z],j)=>[-1,1].forEach(d=>{
      const b=markerBuoy(k,d<0?0xdd1d3b:0x00ca8e);
      b.position.set(x+d*(windowAt({done:j})+1.474),.163,-z);
      k.cylinder(b,m.cream,0,1.661,0,.056,3.1);
      box(b,d<0?orange:ink,d*.536,2.666,0,1.136,.742,.054);
      box(b,gold,d*.537,2.42,.032,1.135,.121,.017);
    }));
    const glint=new T.MeshBasicMaterial({color:0xc9ffff,transparent:true,opacity:.51,depthWrite:false});
    const scuffs=[];
    for(let n=0;n<366;n++)scuffs.push([k.range(-14,14),.007,k.range(-16,289),.024,.014,k.range(.534,4.271),null,k.range(-.3,.3)]);
    k.instances(new T.BoxGeometry(),glint,scuffs);
    const slash=sprayEmitter(k,89);
    return(s,t)=>{
      const menu=s.mode==="menu";
      const a=menu?.194:s.yaw;
      craft.position.set(s.x,0,-s.z);
      craft.rotation.y=-a;
      sail.rotation.y=menu?-.404:-(.197+.83*s.trim)*clamp(a*5,-1,1);
      ribbons.rotation.y=.168*Math.sin(.068*s.z)+.083*Math.cos(t*8.554);
      pilot.pose({h:.561,lean:-.311,turn:a*.878,twist:.233*a,armsAt:[-1,1].map(d=>[.353,.204,d*.092]),
        legsAt:[-1,1].map(d=>[.711,-.129,d*.147])});
      slash(t,s.x-1.793*Math.sign(a),.031,s.z-.752,.097,s.v,menu?0:s.v*.063,-Math.sign(a));
      if(menu){
        const b=Math.max(7.486,5.451/k.camera.aspect);
        k.look(v(.844*b,2.467,.67*b),v(.14,k.portrait?2.564:2.254,0),0,44);
      }else{
        const from=k.point(s.x-1.912*a,2.933,s.z-(k.portrait?9.4:9.797));
        const at=k.point(s.x+5.646*a,2.242,s.z+7.971);
        k.look(from,at,.114*a,52);
        const [x,z]=target(s);
        k.guide(k.point(x,1.261,z),craft.position);
        k.burst(s,craft.position,.617);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#a6dfef";c.fillRect(-12,-12,24,24);
    for(const [x,z] of marks)for(const d of [-1,1]){
      c.fillStyle=d>0?"#007058":"#af2237";c.fillRect((x-s.x)*.478+2*d,4+(s.z-z)*.291,.447,1.889);
    }
    c.translate(0,4.421);c.rotate(s.yaw);
    c.fillStyle="#091e38";c.fillRect(-1.64,.551,3.28,.245);c.fillRect(-.157,-1.687,.313,3.384);
    c.fillStyle="#ff4922";c.beginPath();c.moveTo(0,-1.363);c.lineTo(1.923*s.side*s.trim,1.27);c.lineTo(0,1.27);c.fill();
  }
  return {init,event,step,hud,build,flat,target,breeze,limit:62,shadows:18,horizon:.577,
    summary:s=>s.tacks+"회 방향 전환 · 최적 각도 "+s.wake.toFixed(1)+"초"};
})();
if(typeof module!=="undefined")module.exports=game;
