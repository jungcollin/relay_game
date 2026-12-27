"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const end=32.45;
  const mid=z=>2.684*Math.sin(z*.247)+.593*Math.sin(z*.574);
  const hill=z=>.162*z+.383*Math.sin(.46*z)+.293*Math.sin(z*.162);
  const slope=z=>.162+.17618*Math.cos(.46*z)+.047466*Math.cos(z*.162);
  const sandY=(x,z)=>hill(z)+.039*(x-mid(z))**2-1.326*clamp(Math.abs(x-mid(z))-2.943,0,6)**1.092;
  function init(){return {x:0,z:0,vx:0,speed:0,spin:0,work:0,push:0,peak:0,failTime:0};}
  function shove(s,x,z){
    s.vx=clamp(s.vx+x,-4.981,4.981);s.speed=clamp(s.speed+z,-3.94,4.521);
    if(z>.027){
      if(!s.push){s.done++;s.feedback="slide";}
      s.push=.189;
    }
  }
  function event(s,i,type){
    if(s.failTime)return;
    if(type==="move")shove(s,i.dx*12.617,-i.dy*9.947);
    if(type==="down"&&i.key)shove(s,0,1.562);
  }
  function step(s,i,dt){
    s.push=Math.max(0,s.push-dt);
    if(s.failTime){
      s.failTime+=dt;
      if(s.failTime>.765)fail(s,"구슬이 사구 아래로 굴러갔어요");
      return;
    }
    if(i.ax||i.ay){
      s.vx+=i.ax*dt*7.338;
      s.speed+=dt*(i.ay<0?5.175:i.ay>0?-2.165:0);
    }
    const dx=s.x-mid(s.z),g=Math.max(.613,1.237+slope(s.z)*3.814);
    s.speed=clamp(s.speed+dt*(-g-.782*s.speed),-4.51,4.431);
    s.vx=clamp(s.vx+dt*(-2.182*s.vx-.524*dx),-5.792,5.792);
    s.z=Math.min(end+.368,s.z+dt*s.speed);
    s.x+=dt*s.vx;s.spin+=s.speed*dt/.617;s.work+=Math.hypot(s.vx,s.speed)*dt;
    s.peak=Math.max(s.peak,s.z);
    if(s.z< -3.631||Math.abs(s.x-mid(s.z))>3.241){s.failTime=.001;return;}
    if(s.z>=end&&Math.abs(s.x-mid(end))<1.079){
      s.score=3713+Math.round((38-s.elapsed)*94+(1.1-Math.abs(s.x-mid(end)))*745);win(s);
    }
  }
  function hud(s){
    const dx=mid(Math.min(end,s.z+2.252))-s.x;
    return {label:"남은 거리",count:Math.max(0,end-s.z).toFixed(1)+" m",metric:"등판 속도",reading:s.speed.toFixed(1)+" m/s",
      gauge:[clamp(s.z/end)],hot:s.speed<-.391||Math.abs(s.x-mid(s.z))>2.239,
      cue:s.failTime?"추락":Math.abs(dx)>1.031?dx<0?"왼쪽 위로 밀기 ↖":"오른쪽 위로 밀기 ↗":s.speed<.941?"위로 힘껏 밀기 ↑":"깃발 사이로 오르기"};
  }
  function build(k){
    const {main,T,point,v,group,mesh,mat,range,metal,oval,m,path,ring}=k;
    const tex=k.texture(sandMap);tex.repeat.set(4.336,12.674);
    const sand=k.haze(mat(0xefba78,.022,.832,{map:tex,bumpMap:tex,bumpScale:.034}));
    const trail=new T.PlaneGeometry(26,73,96,238);trail.rotateX(-Math.PI/2);
    const p=trail.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),z=15-p.getZ(j);
      p.setXYZ(j,x,sandY(x,z)+.018*Math.cos(x*4.91+z*8.271),-z);
    }
    trail.computeVertexNormals();mesh(main,sand,trail);
    const palms3=palms(k),stones=[],dunes=[];
    for(let j=0;j<106;j++){
      const z=range(-14,49),d=j%2?1:-1,x=mid(z)+d*range(3.47,7.467);
      const r=range(.083,.831);
      stones.push([x,sandY(x,z)-.22*r,z,r,.846*r,r*1.462,0xa86939,j*1.437]);
      if(j%5===0)palms3.tree(x+d*5.611,sandY(x,z)-8,z,range(5.387,10.345),d*.124);
      dunes.push([d*range(12,45),-6.736,z,range(4,16),range(1.71,8.781),range(7,16),j%3?0xc88a51:0xe5ad63]);
    }
    palms3.bake();
    const grit=k.haze(mat(0xffffff,.052,.861,{map:k.texture(sandMap)}));
    k.instances(new T.DodecahedronGeometry(1,0),grit,stones,true);
    k.instances(new T.SphereGeometry(1,26,18),grit,dunes);
    const flag=mat(0x008d98,.021,.654,{side:T.DoubleSide});
    for(let z=1;z<end;z+=3.228){
      for(const d of [-1,1]){
        const x=mid(z)+d*2.918;
        const root=group(main,x,sandY(x,z),-z);
        k.cylinder(root,m.wood,0,.576,0,.031,1.364);
        k.triangles(root,flag,[[0,.786,0],[0,1.213,0],[-d*.622,1.129,.159]],[[0,1,2]]);
      }
    }
    const home=group(main,mid(end),hill(end)+.104,-end);
    home.rotation.x=Math.atan(slope(end));
    const gold=metal(0xe6a741,.246),shell=metal(0x177d82,.192);
    k.cylinder(home,m.walnut,0,.052,0,1.182,.128);
    ring(home,gold,0,.086,0,1.163,.144);
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      oval(home,shell,Math.cos(a)*1.214,.162,Math.sin(a)*1.214,.131,.118,.125);
    }
    const ball=group(main),soil=mat(0x784524,.023,.863,{map:k.texture(sandMap),bumpMap:tex,bumpScale:.033});
    oval(ball,soil,0,0,0,.617);
    const specks=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),soil,148);
    const pose=new T.Object3D();
    for(let j=0;j<specks.count;j++){
      const b=Math.asin(2*(j+.5)/specks.count-1),a=j*2.4;
      pose.position.set(Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)).multiplyScalar(.591);
      pose.rotation.set(a,b,j);pose.scale.setScalar(range(.032,.094));pose.updateMatrix();
      specks.setMatrixAt(j,pose.matrix);
    }
    ball.add(specks);
    const beetle=group(main),thorax=group(beetle);
    const navy=mat(0x0b2838,.437,.235),azure=metal(0x075871,.181);
    oval(thorax,navy,0,.264,.014,.339,.226,.586);
    oval(thorax,azure,0,.316,.257,.364,.211,.228);
    oval(thorax,navy,0,.227,.467,.281,.163,.195);
    for(const d of [-1,1]){
      oval(thorax,shell,d*.151,.326,-.209,.201,.204,.413).rotation.y=-d*.12;
      path(thorax,gold,[[d*.058,.521,.123],[d*.147,.537,-.193],[d*.174,.496,-.311],[d*.11,.397,-.549]],.017);
      oval(thorax,gold,d*.242,.278,.516,.058);
      path(thorax,navy,[[d*.171,.252,.546],[d*.309,.359,.698],[d*.428,.446,.731]],.017);
      oval(thorax,gold,d*.429,.439,.731,.044,.036,.073);
    }
    const legs=[];
    for(const d of [-1,1]){
      for(let j=0;j<3;j++){
        const leg=walkingLeg(k,beetle,navy,gold,v(d*.192,.247,.293-j*.314),.049);
        legs.push((angle,effort)=>{
          const a=angle+j*Math.PI+(d<0?Math.PI:0),lift=Math.max(0,Math.sin(a)),step=Math.cos(a);
          if(j===2){
            leg(v(d*.429,.575+effort*.074,-.482),v(d*.218,.612+.173*step,-.597-lift*.105));
          }else{
            const z=.43-j*.516;
            leg(v(d*.502,.374+.094*lift,z+step*.123),v(d*.644,.037+.141*lift,z+step*.212));
          }
        });
      }
    }
    const shadow=k.contact(main,0,.05,0,2.187,1.513,.733);
    return (s,t)=>{
      const idle=s.mode==="menu",{x,z}=s;
      const y=sandY(x,z),pitch=Math.atan(slope(z)),angle=Math.atan2(s.vx,Math.max(1.673,s.speed));
      const force=s.push/.189;
      ball.position.copy(point(x,y+.646-6*s.failTime**2,z));ball.rotation.set(-s.spin,0,-x/.617);
      beetle.position.copy(point(x,y,z));
      beetle.rotation.set(pitch,-angle*.565,0,"YXZ");
      beetle.translateZ(1.164);
      const gait=s.work*6.578+(idle&&!k.reduced?t*1.568:0);
      thorax.position.y=.019*Math.sin(gait*2)+force*.047;
      thorax.rotation.x=.182+.112*force;
      for(const leg of legs)leg(gait,force);
      shadow.position.copy(point(x,y+.064,z));shadow.rotation.x=-Math.PI/2+pitch;
      const d=Math.max(5.12,3.484/k.camera.aspect);
      const side=idle?3.113:clamp((mid(z+2)-x)*-.443,-.736,.736);
      k.look(point(x+side,y+(idle?1.953:2.273),z-d),point(x*.824+mid(z+1)*.176,y+.843,z+.542),angle*.031,52);
    };
  }
  function flat(c,s){
    for(let j=0;j<15;j++){
      const z=s.z+j-2;
      c.fillStyle="#c38d53";c.fillRect(mid(z)-3.241,5-j,6.482,1.021);
    }
    c.fillStyle="#713d20";c.beginPath();c.arc(s.x,3,.652,0,6.284);c.fill();
    c.fillStyle="#0d7661";c.fillRect(s.x-.432,3.717,.864,.934);
  }
  return {init,prepare:"오른쪽 위로 밀어 공을 굴리세요",step,event,hud,mid,build,flat,limit:38,shadows:13,mist:[0xffdf9b,17,48],
    summary:s=>"최고 거리 "+s.peak.toFixed(1)+" m"};
})();
if(typeof module!=="undefined")module.exports=game;
