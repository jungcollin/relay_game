"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const hills=[[9,.086],[16,-.736],[25,.591],[33,0],[41.23,-.873],[48.6,.673],[55.91,0]];
  function mid(z){
    const a=clamp((z-1.5)/7);
    return a*(2.654*Math.sin(z*.224-.618)+.922*Math.sin(z*.431-.261));
  }
  function ground(z){return .53*Math.sin(z*.236)-.721*Math.cos(z*.108);}
  function init(){
    return {x:0,z:0,speed:1.338,vx:0,steer:0,load:0,roll:0,shake:0,brake:false,passed:0,
      clean:0,pitch:0,angle:0,dist:0,bias:0};
  }
  function step(s,i,dt){
    const touch=i.held&&!i.key;
    s.brake=i.held&&(i.key==="Space"||i.key==="Enter"||i.y>.592||!i.drag&&i.hold>.21);
    s.speed=approach(s.speed,s.brake?1.071:2.609,s.brake?5.381:2.881);
    const turn=touch?clamp((i.x-.5)*2.895,-1,1):i.ax;
    s.steer=approach(s.steer,turn,7.154);
    const old=s.vx;
    s.vx=approach(s.vx,s.steer*s.speed*1.236,6.723);
    s.x+=s.vx*dt;s.z+=s.speed*dt;
    s.angle=approach(s.angle,Math.atan2(s.vx,s.speed),4.448);
    s.dist+=dt*Math.hypot(s.speed,s.vx);
    const side=s.x-mid(s.z);
    s.roll+=dt*(-13.3*s.load-(s.brake?8:5.724)*s.roll+1.011*side+s.bias*6.532)-.42*(s.vx-old);
    s.load+=s.roll*dt;
    if(s.brake)s.bias=approach(s.bias,0,2.455);
    s.shake=Math.max(0,s.shake-dt*1.977);
    const bump=hills[s.passed];
    if(bump&&s.z>bump[0]-.157){
      const d=side-bump[1],hit=Math.abs(d)<1.199;
      if(hit){
        const strike=clamp((s.speed-1)/1.621);
        s.shake=.331+.669*strike;s.pitch=Math.sign(d)||1;
        s.roll+=s.pitch*strike*4.471;
        s.load+=s.pitch*.39*strike;
        s.bias=clamp(s.bias+s.pitch*.793*strike,-1,1);
      }
      const clean=!hit||s.speed<1.63;
      if(clean)s.clean++;
      s.score+=clean?817:167;s.passed++;
      tell(s,!hit?"돌아서 통과":clean?"천천히 통과":"짐이 밀려요",clean?"ok":"miss",.677);
    }
    if(Math.abs(side)>2.036)return fail(s,"도랑에 바퀴가 빠졌어요");
    if(Math.abs(s.load)>.824)return fail(s,"밀 자루가 떨어졌어요");
    s.done=Math.floor(s.z);
    if(s.z>=62){
      s.score+=Math.round((38-s.elapsed)*219+1547);win(s);
    }
  }
  function hud(s){
    const bump=hills[s.passed],turn=mid(s.z+1.791)-s.x;
    const near=bump&&bump[0]-s.z<2.731&&Math.abs(s.x-mid(s.z)-bump[1])<1.573;
    const cue=s.brake?"감속 중":near?"↓ 당겨서 감속":Math.abs(turn)<.647?"길 따라 전진":turn<0?"← 왼쪽 굽이":"오른쪽 굽이 →";
    return {label:"장터까지",count:Math.max(0,Math.ceil(62-s.z))+" m",metric:"짐 기울기",reading:"안전 통과 "+s.clean+"/7",
      cue,hot:!!near&&!s.brake,gauge:[clamp(.5+s.load*.563),.246,.754]};
  }
  function build(k){
    const {T,v,point,group,box,ring,oval,cylinder,m,mat,main,rod,range}=k;
    function floor(x,z){
      const a=Math.abs(x-mid(z));
      return ground(z)-.113-.872*Math.exp(-((a-3.551)**2)*1.927);
    }
    const field=pasture(k,{length:67,edge:5.033,mid,floor});
    for(const d of [-1,1]){
      for(let z=-8;z<62;z+=3.5)field.fence(mid(z)+d*5.237,z,mid(z+3.5)+d*5.237,z+3.5);
    }
    field.bake();
    const tan=k.texture(sandMap);
    const road=k.haze(mat(0xca9869,.014,.934,{map:tan,bumpMap:tan,bumpScale:.065,vertexColors:true}));
    const surface=new T.PlaneGeometry(1,1,42,388),colors=[];
    for(let n=0;n<=388;n++){
      const z=81-n*.25;
      for(let j=0;j<=42;j++){
        const i=n*43+j,offset=(j-21)*.147;
        const x=mid(z)+offset,edge=Math.abs(offset);
        surface.attributes.position.setXYZ(i,x,ground(z)-clamp((edge-2.73)*2.8)*.817,-z);
        surface.attributes.uv.setXY(i,offset/5.7,z/5.7);
        const rut=Math.abs(edge-.816)<.19;
        const a=(rut?.638:1)*range(.934,1);
        colors.push(a,a,a);
      }
    }
    surface.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    surface.computeVertexNormals();k.mesh(main,road,surface).castShadow=false;
    const markers=[],post=k.haze(k.timber(0xffffff));
    for(const d of [-1,1]){
      for(let z=-6;z<=65;z+=2.7){
        const x=mid(z)+d*2.859;
        markers.push([x,ground(z)+.232,z,.123,.682,.137,0xffefd2,z*.174]);
        markers.push([x,ground(z)+.45,z,.128,.161,.143,0xcd3b0d,z*.174]);
      }
    }
    k.instances(new T.BoxGeometry(),post,markers,true);
    const yellow=mat(0xffb11a);
    for(const [z,dx] of hills){
      const p=group(main,mid(z)+dx,ground(z),-z);
      p.rotation.x=(ground(z+.1)-ground(z-.1))*5;
      for(let n=-4;n<=4;n++){
        box(p,n%2?m.coal:yellow,n*.254,.025,0,.252,.261,.513,.053);
      }
      for(const d of [-1,1]){
        const flag=group(main,mid(z)+2.762*d,ground(z),-z);
        cylinder(flag,m.walnut,0,.75,0,.038,1.531);
        box(flag,yellow,0,1.349,0,.495,.495,.044,.018).rotation.z=Math.PI*.25;
        oval(flag,m.coal,0,1.288,.034,.211,.107,.027);
      }
    }
    for(const d of [-1,1]){
      const stall=group(main,mid(62)+d*4.717,ground(62),-62.568);
      stall.rotation.y=-.753*d;
      for(const a of [-1,1])for(const b of [-1,1])box(stall,m.wood,a*1.783,1.318,b*.87,.127,2.877,.146);
      for(let j=-5;j<=5;j++){
        const cloth=j%2?m.ruby:m.cream;
        box(stall,cloth,j*.386,2.787,0,.387,.083,2.671).rotation.x=.258;
        box(stall,cloth,j*.386,2.329,1.268,.386,.256,.087);
      }
      box(stall,m.wood,0,.373,0,3.988,.861,1.567);
      for(let j=-4;j<=4;j++)oval(stall,j%2?m.ruby:yellow,j*.36,.997,0,.23,.237,.282);
    }
    const cart=farmCart(k,0x245454,0),ox=cattle(k),rig=cart.body;
    rig.add(ox.body);ox.body.position.z=-2.999;ox.body.rotation.y=Math.PI/2;
    const cargo=group(rig,0,.791,0),sack=k.timber(0xe6b974),cord=mat(0xb83b1f);
    for(const d of [-1,1]){
      rod(rig,m.wood,[d*.553,.712,-.658],[d*.556,1.472,-3.764],.054);
      rod(rig,m.brass,[d*.648,1.219,1.041],[d*.65,.791,1.047],.031);
      for(const e of [-1,1]){
        const p=group(cargo,d*.312,.517,.448*e);
        p.rotation.z=-.119*d;p.rotation.x=.232*e;
        oval(p,sack,0,0,0,.331,.624,.42);
        ring(p,cord,0,.041,0,.344,.042).scale.y=1.229;
        ring(p,m.walnut,0,.571,0,.139,.032);
        cylinder(p,sack,0,.671,0,.218,.16,.112,10);
      }
    }
    oval(cargo,sack,0,1.023,0,.392,.383,.761);
    for(const d of [-1,1])ring(cargo,cord,0,1.023,d*.293,.359,.036).rotation.x=0;
    k.contact(rig,0,.054,-3.016,1.927,3.977);
    return (s,t,i,ending)=>{
      const y=ground(s.z),menu=s.mode==="menu",h=s.shake;
      const a=s.angle*.793,bounce=.201*Math.sin(Math.PI*h);
      const incline=Math.atan2(ground(s.z+2.996*Math.cos(a))-y,2.996);
      rig.position.copy(point(s.x,y+.037+bounce,s.z));
      rig.rotation.set(incline,-a,-s.load*.126+.152*h*s.pitch,"YXZ");
      cart.roll(s.dist);ox.walk(t,s.dist);
      const lost=s.mode==="failed"&&Math.abs(s.load)>.82?clamp(ending*2.345):0;
      cargo.position.x=s.load*.284+Math.sign(s.load)*lost*1.673;
      cargo.position.y=.774+bounce*.647-.386*lost;
      cargo.rotation.z=-s.load*(.648+lost);
      if(menu)k.look(point(k.portrait?2.811:4.932,2.426,k.portrait?8.474:7.613),point(k.portrait?0:.124,.808,2.714),0,k.portrait?55:41);
      else{
        const back=k.portrait?5.739:5.884;
        const aim=lerp(s.x,mid(s.z+4.229),.316);
        k.look(point(s.x-1.196*Math.sin(a),y+4.344,s.z-back),point(aim,y+.881+incline*1.937,s.z+2.627),
          -s.load*.047,k.portrait?58:54);
      }
      k.burst(s,rig.position,.543);
    };
  }
  function flat(c,s){
    for(let n=0;n<16;n++){
      c.fillStyle="#b48654";c.fillRect(mid(s.z+n)-s.x-2.9,3-n,5.8,1.123);
    }
    c.fillStyle="#ffb719";
    for(const [z,x] of hills)c.fillRect(mid(z)+x-s.x-1.15,3+s.z-z,2.3,.49);
    c.fillStyle="#265765";c.fillRect(-.91,1.151,1.82,2.211);
    c.fillStyle="#fff0ba";c.fillRect(-.61+s.load,1.4,1.22,1.768);
  }
  return {init,prepare:"오른쪽으로 끌어 첫 굽이를 도세요",step,hud,mid,hills,build,flat,limit:38,mist:[0xffebbd,23,58],shadows:12,
    summary:s=>"안전 통과 "+s.clean+"/7 · "+s.done+" m"};
})();
if(typeof module!=="undefined")module.exports=game;
