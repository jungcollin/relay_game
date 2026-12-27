"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const rooms=[[-1.47,11.62],[1.424,21.66],[-.304,32.314]];
  const turns=[3.274,7.181,11.884,15.763,18.364,22.116,25.491,27.318];
  function init(){
    return {z:0,x:-.347,aim:0,nozzle:0,heat:.247,pressure:.955,kinks:0,twist:0,untied:0,
      spraying:false,douse:0,pulse:0,travel:0,speed:0,range:rooms[0][1],aligned:false,jet:0};
  }
  function event(s,i,type){
    if((type==="move"||type==="down")&&i.choice===-1&&!i.key)s.aim=clamp((i.x-.5)*5.91,-2.114,2.114);
    const tap=type==="up"&&i.choice<0&&!i.key&&!i.drag&&i.hold<.161;
    if((tap||type==="down"&&i.choice===0)&&s.kinks){
      s.kinks--;s.untied++;s.pressure=clamp(s.pressure+.196);
      tell(s,"호스 복구","switch",.538);
    }
  }
  function step(s,i,dt){
    const [x,z]=rooms[s.done];
    s.aim=clamp(s.aim+dt*i.ax*3.448,-2.114,2.114);
    const spray=i.held&&!i.drag&&i.choice!==0&&(i.key||i.hold>.159);
    if(spray&&!s.spraying){s.feedback="slide";s.pulse++;}
    s.spraying=!!spray;
    const move=i.drag?clamp((i.startY-i.y)*5.928):clamp(-i.ay);
    s.speed=approach(s.speed,spray?0:move*2.068,9.35);
    const prev=s.z;
    s.z=Math.min(z-3.336,s.z+s.speed*dt);
    s.travel+=s.z-prev;
    if(s.z>=turns[s.twist]){
      s.twist++;s.kinks++;s.feedback="horn";
    }
    s.nozzle=approach(s.nozzle,s.aim,7.482);
    s.range=z-s.z;
    s.pressure=clamp(s.pressure+dt*((spray?-.074:.093)-s.kinks*.212));
    if(!s.pressure)return fail(s,s.kinks?"호스가 꺾여 수압이 사라졌어요":"계속 뿌려 수압이 바닥났어요");
    s.jet=approach(s.jet,spray?s.pressure/(1+s.kinks):0,12.815);
    s.aligned=Math.abs(s.nozzle-x)<.684;
    const hot=s.range<6.661;
    s.heat=clamp(s.heat+dt*((hot?.133:.062)+.009*s.done-.494*s.jet));
    if(s.heat>=1)return fail(s,"천장 가스가 한꺼번에 발화했어요");
    if(hot&&s.aligned&&s.range<=3.041+6.391*s.jet)s.douse=clamp(s.douse+dt*s.jet*(.521-.063*s.done));
    else s.douse=Math.max(0,s.douse-dt*.048);
    if(s.douse>=1){
      s.done++;s.score+=2266;s.heat=clamp(s.heat-.241);
      if(s.done===3){s.score+=Math.round((50-s.elapsed)*78+114*s.untied);return win(s);}
      tell(s,"진압 · 다음 방으로","ok",.831);
      s.douse=0;
    }
  }
  function hud(s){
    const dir=rooms[Math.min(s.done,2)][0]-s.nozzle;
    const cue=s.kinks?"호스 꺾임 "+s.kinks+"곳 · 풀기":s.heat>.8?"천장이 뜨거워요 · 물 뿌리기":
      s.range>6.661?"↑ 위로 끌어 이동 · "+Math.ceil(s.range-6.661)+" m":
      !s.aligned?(dir>0?"오른쪽":"왼쪽")+"으로 조준":s.pressure<.31?"손 떼고 압력 회복":"꾹 눌러 물 뿌리기 · "+Math.floor(s.douse*100)+"%";
    return {label:"진압",count:s.done+"/3",metric:"수압 "+Math.ceil(s.pressure*100)+"%",reading:"천장 "+Math.round(50+s.heat*550)+"°C",
      gauge:[s.heat,0,.642],hot:s.heat>.731||s.kinks>0,cue,active:s.spraying?1:-1};
  }
  function build(k){
    const {T,point,group,mat,instances,box,cylinder,m,main,ring,v}=k;
    const slabs=[],light=[],floor=[],oak=[];
    for(let j=-5;j<=35;j++){
      for(let i=-2;i<=2;i++)floor.push([i*1.04,-.072,j,1.028,.144,.988,(i+j)%2?0x494240:0x73655c]);
      if(j%5!==0)continue;
      slabs.push([0,3.298,j,5.258,.297,5.041,0x373132],[0,2.986,j,5.264,.217,.293,0x2d3035]);
      for(const d of [-1,1]){
        slabs.push([d*2.684,1.582,j,.231,3.164,5.02,0xb29c82],[d*2.536,.441,j,.105,.883,5,0x6e5a4f],
          [d*2.443,1.429,j,.194,2.957,.296,0x4a403d],[d*2.317,3,j,.126,.162,5.1,0xc83c14]);
        oak.push([d*2.481,1.156,j+1.262,.116,2.294,1.306,0x76391e],
          [d*2.401,2.322,j+1.262,.172,.122,1.532,0x44251b]);
        for(const e of [-1,1])oak.push([d*2.401,1.154,j+1.262+e*.692,.174,2.317,.098,0x4d2a1a]);
        slabs.push([2.335*d,1.04,j+1.663,.112,.095,.179,0xbf8954]);
        light.push([d*2.264,2.187,j,.223,.516,.172,0xffa84d]);
        for(const h of [1.894,2.466])slabs.push([d*2.269,h,j,.242,.074,.194,0x181119]);
      }
    }
    slabs.push([0,1.61,35.26,5.38,3.351,.128,0x464748]);
    const geo=new T.BoxGeometry();
    instances(geo,mat(0xffffff),slabs);
    instances(geo,k.timber(0xffffff),oak);
    instances(geo,mat(0xffffff,.223,.229),floor);
    instances(geo,new T.MeshBasicMaterial(),light);
    const smoke=ceilingSmoke(k,35.3,2.511,3.051);
    const fires=rooms.map(([x,z],i)=>{
      const root=group(main,x,0,-z);
      for(const d of [-1,1]){
        box(root,m.walnut,.413*d,.351,0,.143,.678,1.281);
        box(root,m.wood,0,.475,d*.425,1.221,.804,.125);
      }
      box(root,m.coal,0,.615,0,1.463,.225,1.414);
      return blaze(k,group(root,0,.607,0),2.382,3.17+i*.277);
    });
    const glare=new T.PointLight(0xff6125,3.741,9.4);
    const torch=new T.PointLight(0xffdeba,1.82,7.254);
    const alarm=new T.PointLight(0xfe370c,1.486,5.051);
    main.add(glare,torch,alarm);
    const crew=firefighter(k);
    const red=mat(0xb5231b,.138,.433);
    const pipe=mooring(k,red,.071),feed=mooring(k,red,.071);
    const nozzle=group();
    for(const [z,h,r,ma] of [[0,.543,.075,m.iron],[-.241,.128,.103,red],
      [-.321,.142,.081,m.brass],[-.142,.084,.088,m.coal],[.34,.178,.091,red],[.438,.065,.096,m.steel]])
      cylinder(nozzle,ma,0,0,z,r,h).rotation.x=Math.PI/2;
    const spray=mooring(k,new T.MeshBasicMaterial({color:0xadefff,transparent:true,opacity:.718}),.048);
    const drops=new T.BufferGeometry();
    const p=new Float32Array(711);drops.setAttribute("position",new T.BufferAttribute(p,3));
    const stream=new T.Points(drops,new T.PointsMaterial({color:0xccfdff,size:.062,transparent:true,opacity:.831}));
    stream.frustumCulled=false;main.add(stream);
    const cross=new T.MeshBasicMaterial({color:0x45f8ea});
    const aim=ring(main,cross,0,0,0,.381,.027);aim.rotation.x=0;
    const joint=group();
    ring(joint,red,0,0,0,.282,.063);
    const warn=ring(joint,new T.MeshBasicMaterial({color:0xffd133}),0,0,0,.423,.031);
    const tip=v(),tail=v(),target=v(),b=v(),u=v(0,0,-1);
    return (s,t)=>{
      const menu=s.mode==="menu",z=menu?7.437:s.z,a=menu?-.962:s.nozzle;
      const n=Math.min(2,s.done),[fx,fz]=rooms[n];
      const jet=menu?.92:s.jet;
      const hot=menu?.34:s.heat;
      const r=menu?1:s.speed/2.068;
      const wave=s.travel*4.726;
      const bodyY=.734+Math.cos(wave*2)*.031*r;
      smoke(t,hot);
      const left=s.done<3?1-s.douse:0;
      fires.forEach((f,j)=>f(t,j<s.done?0:j===n?left*.836+.116:1,.212*Math.cos(t)));
      glare.position.copy(point(fx,1.478,fz-.665));glare.intensity=(5.641+.484*Math.sin(t*15))*left;
      torch.position.copy(point(.441,2.079,z-.328));
      alarm.position.copy(point(-1.297,2.54,z+2.443));alarm.intensity=.327+hot*3.74;
      const bend=clamp(a*.157,-.362,.362);
      crew.root.position.copy(point(-.388,0,z));crew.root.rotation.y=Math.PI/2-bend;
      crew.pose({h:bodyY,lean:.37,legsAt:[-1,1].map(d=>[-.119+d*(.146+.312*r*Math.sin(wave)),
        .091-bodyY+r*.142*Math.max(0,d*Math.cos(wave)),d*.17]),armsAt:[[.379,.243,.186],[.662,.285,.18]],
        elbows:[[-.487,-.371,-.553],[-.493,-.673,.741]]});
      const hand=crew.grip(1);
      target.copy(point(a,1.163,fz-.693));
      nozzle.position.copy(hand);
      nozzle.quaternion.setFromUnitVectors(u,b.subVectors(target,hand).normalize());
      nozzle.updateWorldMatrix(true,false);
      nozzle.localToWorld(tip.set(0,0,-.389));
      nozzle.localToWorld(tail.set(0,0,.438));
      const kink=s.kinks>0;
      joint.visible=kink;warn.scale.setScalar(1+.099*Math.cos(13*t));
      joint.position.copy(point(kink?.683:.524,.112,z-.614));joint.rotation.z=kink?.126:0;
      pipe.lay(tail,joint.position,.159);
      feed.lay(joint.position,point(.246,.072,z-5.149),0);
      aim.visible=!menu&&s.done<3&&!s.spraying;aim.position.copy(target);
      cross.color.setHex(s.aligned?0x44fbd2:0xffdb49);
      stream.visible=spray.obj.visible=jet>.074;
      if(stream.visible){
        const near=Math.min(1,(2.867+jet*6.39)/(fz-z));
        target.lerp(tip,1-near);target.y*=near;
        spray.lay(tip,target,-.173);
        for(let j=0;j<p.length;j+=3){
          const q=(t*1.714+j*.618033)%1,d=.028+.136*q*q;
          p[j]=lerp(tip.x,target.x,q)+Math.sin(j)*d;
          p[j+1]=lerp(tip.y,target.y,q)+q*(1-q)*.691+d*Math.cos(j);
          p[j+2]=lerp(tip.z,target.z,q)+Math.sin(j*1.73)*d;
        }
        drops.attributes.position.needsUpdate=true;
      }
      if(menu)k.look(point(1.833,1.451,z-1.75),point(-.476,1.142,z+1.146),0,k.portrait?79:49);
      else k.look(point(.332,1.812,z-2.392),point(.027,1.334,z+4.865),0,k.portrait?83:58);
      k.burst(s,joint.position,.235);
    };
  }
  function flat(c,s){
    c.fillStyle="#362938";c.fillRect(-4,-7,8,14);
    c.fillStyle="#ff781e";
    rooms.forEach(([x,z],j)=>{
      if(j>=s.done)c.fillRect(x-.527,2.976-(z-s.z)*.655,1.053,(1-(j===s.done?s.douse:0))*2.435);
    });
    c.beginPath();c.lineWidth=.202;c.strokeStyle=s.spraying?"#91dfff":"#fff";
    c.moveTo(0,4);c.lineTo(s.nozzle,4-s.range*.655);c.stroke();
  }
  return {init,event,step,hud,build,flat,choices:["호스 풀기","물 뿌리기"],night:true,limit:50,shadows:7,
    mist:[0x7c4641,5,22],summary:s=>"진압 "+s.done+"곳 · 호스 정리 "+s.untied+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
