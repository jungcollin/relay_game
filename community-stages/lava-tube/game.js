"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const vents=[[11.5,.15],[24,-.4],[37.5,.55],[51,-.2],[64.5,.35],[78,-.55],[88.5,.1]];
  const pools=[[18,.26,1.32],[29.5,-.782,1.25],[42,.85,1.39],[55.5,-.267,1.402],[68,.671,1.36],[81.5,-.45,1.366]];
  const rocks=[[8.5,.9,.28],[15.2,-1.1,.34],[21.8,.4,.22],[33.4,-.8,.4],[39.1,1.2,.3],[47.6,-.3,.36],
    [58.8,.95,.42],[71.2,-1.05,.38],[84,.15,.33]];
  function centre(z){return .773*Math.sin(z*.27)-.663*Math.sin(.129*z);}
  function shelf(x,z){
    const side=x-centre(z);
    let y=.164*Math.sin(z*.944)+.257*Math.sin(z*.381)+side*.089*Math.cos(z*.592);
    for(const a of rocks){
      const d=a[0]-z;
      if(Math.abs(d)<2.5)y+=a[2]*Math.exp(-((side-a[1])**2+d*d)*1.359);
    }
    return y;
  }
  function init(){
    return {z:0,x:0,y:0,roll:0,spin:0,pitch:0,vx:0,speed:0,wing:0,heat:.238,
      vent:0,pool:false,passed:0,safe:0,dist:0,steer:0,skid:0,grazing:0,seen:0};
  }
  function step(s,i,dt){
    const stick=i.held&&!i.key;
    const turn=stick?clamp((i.x-.5)*2.75,-1,1):i.ax;
    const cool=i.held&&i.hold>.157&&(i.key||i.y>.567);
    const pitch=stick?clamp((.452-i.y)*3.781,-1,1):-i.ay;
    s.wing=approach(s.wing,cool?1:0,6.45);
    s.steer=approach(s.steer,turn,7.3);
    s.speed=approach(s.speed,(2.756+.997*Math.max(0,pitch))*(1-.397*s.wing)*(1-.108*s.heat),4.125);
    s.z+=s.speed*dt;
    const old=s.vx;
    s.vx=approach(s.vx,s.steer*3.237,5.71);
    s.x+=s.vx*dt;
    s.dist+=Math.hypot(s.vx,s.speed)*dt;
    let side=s.x-centre(s.z);
    s.skid=Math.max(0,s.skid-dt*1.271);
    if(Math.abs(side)>2.412){
      const d=Math.sign(side);
      side=d*2.4;s.x=centre(s.z)+side;
      s.spin+=d*(s.skid?.209:2.27);s.skid=1;s.vx=-d*.776;
    }
    s.grazing=clamp(s.grazing+dt*(s.skid>.68&&s.steer*side>.591?1.133:-2.376));
    s.y=shelf(s.x,s.z);
    const camber=shelf(s.x+.671,s.z)-shelf(s.x-.671,s.z);
    const slope=shelf(s.x,s.z+.871)-shelf(s.x,s.z-.871);
    s.pitch=approach(s.pitch,slope*.553-.126*pitch,7.213);
    s.spin+=dt*((camber*.689+s.steer*.139+s.grazing*Math.sign(side)*1.151-s.roll)*18.684-(4.664-1.873*s.wing)*s.spin)+(s.vx-old)*.313;
    s.roll+=dt*s.spin;
    const prev=s.vent;
    s.vent=vents.findIndex(([z,x])=>Math.hypot(side-x,s.z-z)<1.555)+1;
    s.pool=pools.some(([z,x,w])=>Math.hypot((side-x)/w,(s.z-z)/1.748)<1);
    if(!prev&&s.vent&&!(s.seen&(1<<s.vent))){s.seen|=1<<s.vent;s.feedback="ok";s.impact=.422;s.safe++;}
    s.heat=clamp(s.heat+dt*(.045+.029*Math.max(0,pitch)+(s.pool?.251:0)-(s.vent?.174:0)-s.wing*.131));
    if(Math.abs(s.roll)>1.173)return fail(s,"벽에 걸려 로버가 전복됐어요");
    if(s.heat>=1)return fail(s,"로버가 과열됐어요");
    while(pools[s.passed]&&s.z>pools[s.passed][0]+1.748)s.passed++;
    s.done=Math.min(92,Math.floor(s.z));s.score=s.done*56+Math.min(7,s.safe)*426;
    if(s.z>=92){s.score+=Math.round(132*(50-s.elapsed));win(s);}
  }
  function hud(s){
    const next=pools[s.passed],close=next&&next[0]-s.z<6;
    const cue=s.skid>.5?"벽에서 떨어지세요":s.vent?"통풍구 냉각":s.wing>.47?"방열판 펼침":
      s.heat>.706?"↓ 눌러서 방열":close?next[1]>0?"← 용암 회피":"용암 회피 →":"파란 통풍구까지 끌기";
    return {label:"출구까지",count:Math.ceil(92-s.z)+" m",metric:"로버 온도",gauge:[s.heat,0,.684],
      reading:Math.round(s.heat*100)+"%",cue,hot:s.pool||s.heat>.716||s.skid>.33};
  }
  function build(k){
    const {T,main,point,mat,mesh,group,rod,box,oval,cylinder,ring,v,m,range}=k;
    const lava=caldera(k,{length:98,level:-1.148,crags:false});
    const gravel=k.haze(mat(0x736878,.129,.906,{map:lava.stone,bumpMap:lava.stone,bumpScale:.056}));
    const hot=k.haze(mat(0xff4911,.053,.731,{map:lava.texture,emissiveMap:lava.texture,emissive:k.color(0xffbc69),emissiveIntensity:1.61}));
    const cyan=new T.MeshBasicMaterial({color:0x69ebfa});
    const glow=new T.MeshBasicMaterial({color:0xff6420});
    const frost=k.haze(new T.MeshBasicMaterial({color:0x6edaff,side:T.DoubleSide,transparent:true,opacity:.161,depthWrite:false}));
    const tube=new T.PlaneGeometry(1,1,42,277),floor=new T.PlaneGeometry(1,1,31,453);
    function buildStrip(strip,cols,rows,wall){
      const pos=strip.attributes.position,uv=strip.attributes.uv,index=[];
      for(let j=0;j<=rows;j++){
        const z=96-112*j/rows,offset=centre(z);
        const vent=wall&&vents.find(([a])=>Math.abs(a-z)<1.584);
        for(let i=0;i<=cols;i++){
          const u=i/cols,a=-.124+u*3.392;
          const radius=4.437+.213*Math.sin(3.287*z+Math.sin(a*9.87))+.097*Math.cos(a*7.191+z)+range(-.087,.087);
          const x=offset+(wall?-Math.cos(a)*radius:(u-.5)*9.916);
          const y=wall?Math.sin(a)*radius*1.397-.148:shelf(x,z);
          const n=j*(cols+1)+i;
          pos.setXYZ(n,x,y,-z);uv.setXY(n,u*(wall?3.947:2.19),z*.186);
          if(!i||!j||vent&&Math.abs(x-offset-vent[1])<1.193)continue;
          index.push(n-cols-2,n-1,n-cols-1,n-1,n,n-cols-1);
        }
      }
      strip.setIndex(index);strip.computeVertexNormals();
      const material=wall?lava.basalt.clone():gravel.clone();
      material.side=T.DoubleSide;mesh(main,material,strip).castShadow=false;
    }
    buildStrip(floor,31,453,false);
    buildStrip(tube,42,277,true);
    for(const [z,x] of vents){
      const pos=centre(z)+x,y=shelf(pos,z);
      cylinder(main,frost,pos,3.183,-z,1.129,6.642,1.433,20);
      ring(main,cyan,pos,y+.22,-z,1.278,.031);
      for(let n=0;n<4;n++)box(main,cyan,pos-1.122+.732*n,y+.167,-z,.231,.061,.713).rotation.y=-.458;
    }
    for(const [z0,x0,w] of pools){
      const cut=new T.RingGeometry(.001,1,34,15);
      const p=cut.attributes.position;
      for(let n=0;n<p.count;n++){
        const z=z0+p.getY(n)*1.731,x=centre(z)+x0+w*p.getX(n);
        p.setXYZ(n,x,shelf(x,z)+.039,-z);
      }
      cut.computeVertexNormals();
      mesh(main,hot,cut).castShadow=false;
      for(const d of [-1,1])for(let j=0;j<3;j++)
        box(main,glow,centre(z0)+d*3.941,.59+j*.327,-z0,.084,.164,.713).rotation.z=.171*d;
    }
    const stakes=[];
    for(let z=-5;z<94;z+=1.761)for(const d of [-1,1]){
      const x=centre(z)+d*3.646;
      stakes.push([x,.213,z,.094,1.764,.169,0xb6b8ad]);
      stakes.push([x,.941,z,.159,.139,.231,0xff7746]);
    }
    k.instances(new T.BoxGeometry(),k.haze(k.metal(0xffffff)),stakes,true);
    const buggy=group(),chassis=group(buggy),wheels=[],panels=[];
    const paint=mat(0xd94a16,.316,.294),pale=k.metal(0xf8e5ca),carbon=k.metal(0x263345);
    const mirror=mat(0x203b58,.451,.116,{envMapIntensity:2.863});
    const lamp=new T.MeshBasicMaterial({color:0xfff4ba});
    const alarm=new T.MeshBasicMaterial({color:0x71ffc2});
    box(chassis,carbon,0,.493,0,1.328,.254,2.313,.057);
    box(chassis,paint,0,.751,.003,1.319,.432,2.086,.098);
    box(chassis,pale,0,.967,-.089,1.287,.099,1.817,.042);
    box(chassis,mirror,0,1.156,-.376,1.067,.443,.976,.115);
    box(chassis,pale,0,1.406,-.374,1.092,.081,.976,.034);
    box(chassis,carbon,0,.823,1.038,.87,.314,.123,.033);
    for(let n=-3;n<=3;n++)box(chassis,m.steel,n*.101,.823,1.112,.053,.238,.041);
    cylinder(chassis,m.iron,0,1.174,.532,.092,.561);
    const head=group(chassis,0,1.483,.537);
    box(head,paint,0,.083,0,.464,.316,.269,.071);
    for(const d of [-1,1])cylinder(head,mirror,d*.108,.082,-.141,.084,.127).rotation.x=1.571;
    box(head,alarm,0,.087,.149,.351,.097,.043,.021);
    for(const d of [-1,1]){
      rod(chassis,pale,[.561*d,1.356,.109],[.571*d,.929,.621],.038);
      rod(chassis,carbon,[.467*d,.841,-.981],[.443*d,1.427,-.738],.041);
      box(chassis,lamp,.389*d,.743,-1.034,.342,.119,.108,.042);
      box(chassis,glow,.542*d,.836,1.049,.148,.093,.119,.025);
      const fin=group(chassis,.628*d,.975,.357);
      panels.push({d,fin});
      box(fin,carbon,.409*d,.012,0,.858,.091,.839,.027);
      for(let n=0;n<10;n++)box(fin,n%2?cyan:mirror,.427*d,.063,(n-4.5)*.078,.731,.021,.044);
      for(let n=-1;n<=1;n++){
        const mount=group(buggy,d*.802,0,n*.843);
        const wheel=tyre(k,mount,.332);
        const arm=rod(chassis,m.steel,[d*.547,.511,n*.832],[d*.795,.339,n*.848],.058);
        wheels.push({mount,wheel,arm,d,n});
      }
    }
    k.contact(buggy,0,.054,0,2.86,3.624);
    const skylight=new T.PointLight(0x49eaff,1,6.348),beam=new T.PointLight(0xffc26a,2.43,8.713);
    main.add(skylight,beam);
    return (s,t,i,ending)=>{
      const menu=s.mode==="menu",yaw=-s.steer*.297,h=s.y;
      const flip=s.mode==="failed"&&Math.abs(s.roll)>1?clamp(ending*2.73):0;
      const angle=s.roll+Math.sign(s.roll)*1.73*flip;
      buggy.position.copy(point(s.x,h+.026+flip*1.413,s.z));
      buggy.rotation.set(0,yaw,flip*angle,"YXZ");
      chassis.rotation.set(s.pitch,0,s.roll*(1-flip));
      head.rotation.y=.429*Math.sin(t*2.623);
      alarm.color.setHex(s.heat>.692?0xff1906:0x80ffb7);
      for(const {d,fin} of panels)fin.rotation.z=d*lerp(1.417,.227,menu?.659:s.wing);
      for(const {mount,wheel,arm,d,n} of wheels){
        const x=s.x+d*.802*Math.cos(yaw)+n*.843*Math.sin(yaw);
        const z=s.z+d*.802*Math.sin(yaw)-n*.843*Math.cos(yaw);
        mount.position.y=.33+shelf(x,z)-h;
        mount.rotation.y=n<0?-s.steer*.377:0;
        arm.rotation.z=-s.roll*.5;
        wheel.rotation.x=-s.dist/.336;
      }
      lava.update(t,s.x,s.z);
      const near=vents.reduce((a,b)=>Math.abs(b[0]-s.z)<Math.abs(a[0]-s.z)?b:a);
      skylight.position.copy(point(centre(near[0])+near[1],2.971,near[0]));skylight.intensity=3.077;
      beam.position.copy(point(s.x,1.917,s.z+2.519));
      if(menu)k.look(point(2.876,1.947,k.portrait?4.871:3.477),point(0,.881,0),0,k.portrait?61:39);
      else{
        const back=k.portrait?6.816:5.776;
        const bend=centre(s.z-back),cx=clamp(lerp(s.x,bend,.244),bend-2.479,bend+2.479);
        const from=point(cx,3.17+h*.573,s.z-back);
        k.look(from,point(s.x+(s.x-cx)*.18,h*.673+.669,s.z+1.864),s.roll*.071,k.portrait?61:52);
      }
      k.burst(s,buggy.position,.341);
    };
  }
  function flat(c,s){
    c.fillStyle="#5e535d";c.fillRect(-3.43,-9,6.86,18);
    for(const [z,x,w] of pools){
      c.fillStyle="#fa4817";c.fillRect(x-w,1.961+s.z-z,w*2,2.847);
    }
    for(const [z,x] of vents){
      c.fillStyle="#64edff";c.fillRect(x-1.381,1.86+s.z-z,2.762,2.533);
    }
    c.translate(s.x-centre(s.z),3.25);c.rotate(s.roll);
    c.fillStyle="#eee";c.fillRect(-.823,-1.187,1.646,2.374);
  }
  return {init,step,hud,build,flat,centre,pools,vents,night:true,sun:0xffce9a,limit:50,
    mist:[0x281d29,13,36],shadows:9,summary:s=>s.done+" m · 통풍구 "+s.safe+"/7"};
})();
if(typeof module!=="undefined")module.exports=game;
