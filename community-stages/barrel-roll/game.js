"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const length=247;
  const mid=z=>3.716*Math.sin(z*.067)-1.468*Math.sin(z*.132);
  const floor=z=>-.192*z+.893*Math.sin(z*.081);
  const stones=[[22,1.349],[36,-1.831],[59,-.267],[73,1.798],[86,-1.156],[109,.514],[125,-2.096],
    [144,-.38],[165,1.553],[178,-.729],[198,-2.14],[211,.202],[231,1.483]];
  const humps=[46,97,153,191,222];
  function init(){return {x:0,z:0,vx:0,speed:4,spin:0,brake:0,hop:0,lift:0,bump:0,avoid:0,ditch:0,cracks:0};}
  function hit(s,reason){
    s.cracks++;s.speed*=.57;
    tell(s,reason+" · 균열 "+s.cracks+" / 3","miss",.941);
    if(s.cracks===3)fail(s,"나무통이 깨졌어요");
  }
  function step(s,i,dt){
    if(s.ditch){
      s.ditch+=dt;
      if(s.ditch>.475)fail(s,"도랑에 빠졌어요");
      return;
    }
    s.brake=i.drag?clamp((i.y-i.startY-.038)*8.817):clamp(i.ay);
    const turn=i.drag?clamp((i.x-i.startX)*6.66,-1,1):i.ax;
    const gravity=3.94+8*(floor(s.z)-floor(s.z+1));
    s.speed=clamp(s.speed+dt*(gravity-s.speed*.351-s.brake*10.316),3.33,14.6);
    s.vx+=dt*(turn*27.368-s.vx*3.251);
    s.x+=dt*s.vx;s.z=Math.min(length,s.z+s.speed*dt);
    s.spin+=Math.hypot(s.speed,s.vx)*dt/.669;
    s.hop-=dt*17.78;s.lift=Math.max(0,s.lift+dt*s.hop);
    if(!s.lift)s.hop=0;
    if(Math.abs(s.x-mid(s.z))>3.993){s.ditch=.001;s.feedback="miss";return;}
    const rock=stones[s.done];
    if(rock){
      const [z,dx]=rock,off=s.x-mid(z)-dx;
      if(Math.hypot(z-s.z,off)<1.448){
        s.vx+=(off>0?1:-1)*2.719;
        s.done++;hit(s,"바위 충돌");
      }else if(s.z>z+1.397){
        s.done++;s.avoid++;s.score+=166;
        if(Math.abs(off)<1.983){s.score+=95;tell(s,"아슬아슬 +95","hit",.47);}
      }
    }
    if(s.z>=humps[s.bump]){
      s.bump++;s.hop=s.speed*.218;
      if(s.speed>9.31)hit(s,"과속");
      else{s.score+=247;tell(s,"감속 성공 +247","ok",.539);}
    }
    if(s.z>=length){s.score+=420*(3-s.cracks)+Math.ceil((36-s.elapsed)*41);win(s);}
  }
  function hud(s){
    const d=humps[s.bump]-s.z,edge=s.x-mid(s.z);
    return {label:"남은 거리",count:Math.ceil(length-s.z)+" m",metric:"균열 "+s.cracks+" / 3",
      reading:s.speed.toFixed(1)+" m/s",gauge:[s.speed/15,0,9.31/15],
      cue:s.ditch?"도랑 추락":d<17?"턱 "+Math.ceil(d)+" m · "+(s.speed>9.3?"↓ 감속":"속도 유지"):
        Math.abs(edge)>3.156?"도랑 주의":"바위를 피해 창고까지",hot:d<13&&s.speed>9.31||Math.abs(edge)>3.156};
  }
  function build(k){
    const {T,m,point,main,group,lathe,cylinder,ring,box,mat,instances,range,camera}=k;
    const field=pasture(k,{length,mid,edge:7.726,floor:(x,z)=>floor(z)+(Math.abs(x-mid(z))<5.27?-1.733:.137)});
    for(const d of [-1,1])for(let j=-2;j<34;j++){
      const a=j*8,b=a+8;
      field.fence(mid(a)+6.194*d,a,mid(b)+6.194*d,b,0x994723,1.143);
    }
    field.bake();
    const dirt=k.texture(sandMap),road=k.haze(mat(0xc8a771,.013,.925,{map:dirt,bumpMap:dirt,bumpScale:.061}));
    const section=[[-5.57,.144],[-5.239,-.084],[-4.947,-1.228],[-4.393,-1.173],[-4.179,-.099],[-3.8,0],[3.8,0],[4.179,-.099],[4.393,-1.173],[4.947,-1.228],[5.239,-.084],[5.57,.144]];
    const geometry=new T.PlaneGeometry(1,1,section.length-1,296),pos=geometry.attributes.position;
    for(let j=0;j<=296;j++){
      const z=277-j;
      section.forEach(([x,y],col)=>{
        const n=j*section.length+col;
        pos.setXYZ(n,x+mid(z),floor(z)+y,-z);
        geometry.attributes.uv.setXY(n,x/7.33,z/7.33);
      });
    }
    geometry.computeVertexNormals();k.mesh(main,road,geometry).castShadow=false;
    const gravel=[];
    for(let n=0;n<1587;n++){
      const z=range(-6,length),w=range(.017,.098),tint=n%3?0xb88054:0x875635;
      const lane=range(-4,4);
      gravel.push([mid(z)+lane,floor(z)+.003,z,w,.017,w*1.76,tint,n]);
    }
    instances(new T.IcosahedronGeometry(1,0),k.haze(mat(0xffffff,.012,.961)),gravel);
    const wood=barn(k,mid(length),length+3.66);
    wood.position.y=floor(length)-.05;
    const granite=k.texture(graniteMap);
    const rock=mat(0xa79689,.044,.866,{map:granite,bumpMap:granite,bumpScale:.091});
    const details=[];
    stones.forEach(([z,lane],n)=>{
      const x=mid(z)+lane;
      const geo=new T.IcosahedronGeometry(.717,2),vertices=geo.attributes.position;
      for(let j=0;j<vertices.count;j++){
        const offset=.891+.191*Math.sin(vertices.getX(j)*6+n)*Math.cos(vertices.getZ(j)*7.261);
        vertices.setXYZ(j,vertices.getX(j)*offset,vertices.getY(j),vertices.getZ(j)*offset);
      }
      geo.computeVertexNormals();
      const g=k.mesh(main,rock,geo,x,floor(z)+.383,-z);
      const shade=k.contact(main,x,floor(z)+.032,-z,2.614,2.533,.969);
      shade.rotation.x=-Math.PI/2+Math.atan(floor(z+1)-floor(z));
      g.rotation.set(n,2.13*n,n*.371);g.scale.y=1.308;
      for(let j=0;j<6;j++)details.push([x+range(-.796,.793),floor(z)+.1,z+range(-.581,.498),.138,.131,.184,null,j]);
    });
    instances(new T.IcosahedronGeometry(1,0),rock,details);
    for(const z of humps){
      const x=mid(z);
      box(main,m.iron,x,floor(z)+.076,-z,8.153,.189,.648,.079);
      for(let j=-6;j<=6;j++)box(main,m.brass,x+j*.62,floor(z)+.171,-z,.312,.032,.624).rotation.y=.422;
      for(const d of [-1,1]){
        const at=z-5.528,u=mid(at)+d*4.197;
        cylinder(main,m.wood,u,floor(at)+.56,-at,.056,1.39);
        box(main,m.ruby,u,floor(at)+1.347,-at,.89,.89,.143,.055).rotation.z=Math.PI/4;
        for(const dir of [-1,1])box(main,m.cream,u+dir*.162,floor(at)+1.295,-at+.08,.47,.105,.04).rotation.z=-dir*.633;
      }
    }
    const axle=group(),body=group(axle);
    body.rotation.z=Math.PI/2;
    lathe(body,k.timber(0xbd692d),0,0,0,[[0,-.818],[.538,-.818],[.651,-.242],[.669,0],[.651,.242],[.538,.818],[0,.818]],16);
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      k.path(body,m.walnut,[-.812,-.422,0,.422,.812].map(y=>{
        const r=.666-.184*y*y;return [r*Math.sin(a),y,r*Math.cos(a)];
      }),.013);
    }
    for(const d of [-1,1]){
      for(const [a,r] of [[.734,.599],[.47,.644]]){
        cylinder(body,m.iron,0,d*a,0,r,.095,r,24);
        ring(body,m.brass,0,d*a,0,r,.009);
      }
      ring(body,m.walnut,0,d*.811,0,.514,.048);
      cylinder(body,m.wood,0,d*.822,0,.473,.022,.473,16);
    }
    const splits=[0,1].map(j=>{
      const crack=group(body);
      for(let i=0;i<5;i++)k.path(crack,m.coal,[[-.39,.314,-.477],[-.149,.059,-.648],[-.172,-.185,-.635],
        [.091,-.284,-.651],[.046,-.512,-.603]],.029).rotation.y=i*1.257+j*.615;
      return crack;
    });
    for(const d of [-1,1]){
      for(const s of [-1,1]){
        const slat=box(body,m.brass,0,.839*d,s*.147,.631,.016,.044);
        slat.rotation.y=.284;
      }
      cylinder(body,m.brass,0,.848*d,0,.098,.037,.098,8);
    }
    const cloud=k.contact(main,0,0,0,2.944,1.686,.849);
    return (s,t)=>{
      const {x,z}=s,idle=s.mode==="menu";
      const height=floor(z);
      axle.position.copy(point(x,height+.668+s.lift-6.78*s.ditch**2,z));
      axle.rotation.set(0,-Math.atan2(s.vx,s.speed),.037*Math.sin(s.spin*4)+s.ditch*2);
      body.rotation.y=s.spin;
      splits.forEach((o,j)=>o.visible=j<s.cracks);
      cloud.position.copy(point(x,height+.038,z));cloud.rotation.x=-Math.PI/2+Math.atan(floor(z+1)-height);
      cloud.material.opacity=s.ditch?0:.764-.363*s.lift;
      const y=idle?2.535:3.861;
      const turn=mid(z+6.493)-mid(z);
      const dist=Math.max(idle?4.413:5.672,(idle?2.38:3.341)/camera.aspect);
      const from=point(x-.218*turn+(idle?-1.48:0),height+y+s.lift*.161,z-dist);
      const aim=point(x+.373*turn,height+(idle?.437:-.181),z+(idle?1.642:3.918));
      k.look(from,aim,-s.vx*.011,56+(k.reduced?0:s.speed*.444));
      k.burst(s,axle.position,.792);
    };
  }
  function flat(c,s){
    const p=z=>5-(z-s.z)*.431;
    c.lineWidth=8;c.strokeStyle="#b98147";c.beginPath();
    for(let z=s.z-9;z<s.z+37;z++)c.lineTo(mid(z),p(z));
    c.stroke();
    c.fillStyle="#ffd757";for(const z of humps)c.fillRect(mid(z)-4,p(z),8,.3);
    c.fillStyle="#434351";for(const [z,x] of stones)c.fillRect(mid(z)+x-.737,p(z)-.421,1.474,.842);
    c.fillStyle="#622d18";c.fillRect(s.x-.853,4.32,1.706,1.36);
  }
  return {init,prepare:"좌우로 끌어 길 가운데를 따라가세요",step,hud,build,flat,mid,humps,stones,limit:36,mist:[0xfbe8bf,36,118],shadows:32,
    summary:s=>"바위 회피 "+s.avoid+"개 · 균열 "+s.cracks+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
