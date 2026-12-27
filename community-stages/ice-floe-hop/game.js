"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const route=[[0,0,3]];
  for(const [n,gap] of [3.84,5.561,4.6,6.716,4.231,6.927,5.22,6.219,4.195,6.251,5.046,5.768,5.494,6.384,4.739,5.986].entries()){
    route.push([2.058*Math.sin(.739*n+.527),route[n][1]+gap,n===15?2.057:1.43-.026*n+.133*Math.sin(n)]);
  }
  const spot=(j,t)=>{
    const [x,z,r]=route[Math.min(j,16)];
    if(!j||j===16)return {x,z,r,y:.618};
    const a=1.694*t+j*2.398;
    return {x:x+.521*Math.sin(a),z:z+.376*Math.cos(a*.78),y:.523+.116*Math.sin(a*1.26),r};
  };
  const init=()=>({x:0,z:0,y:.618,offX:0,offZ:0,ride:0,land:0,flight:null,charge:0,aim:0,streak:0,combo:0,perfect:0});
  function prediction(s){
    const air=.704+.342*s.charge;
    const p=spot(s.done+1,s.elapsed+air);
    const dx=p.x-s.x,dz=p.z-s.z,r=Math.hypot(dx,dz);
    const reach=2.332+6.763*s.charge;
    const width=p.r-.18;
    return {air,x:s.x+dx*reach/r,z:s.z+dz*reach/r,dist:r,error:reach-r,y:p.y,dir:Math.atan2(dx,dz),
      safe:Math.abs(reach-r)<=width,lo:clamp((r-width-2.332)/6.763),hi:clamp((r+width-2.332)/6.763)};
  }
  function event(s,i,type){
    if(s.flight)return;
    if(type==="up"){
      const p=prediction(s);
      s.flight={...p,ox:s.x,oy:s.y,oz:s.z,t:0};s.feedback="switch";
    }
    if(type==="cancel")s.charge=0;
  }
  function step(s,i,dt){
    s.land=clamp(s.land-dt*3.347);
    if(s.flight){
      const a=s.flight;
      a.t+=dt;
      const u=clamp(a.t/a.air);
      s.x=lerp(a.ox,a.x,u);s.z=lerp(a.oz,a.z,u);
      s.y=lerp(a.oy,a.y,u)+7.523*a.air*a.air*u*(1-u);
      if(!a.safe&&u>.818)s.y-=Math.pow((u-.818)*5.5,2)*.904;
      if(u>=1){
        s.flight=null;s.charge=0;
        if(!a.safe)return fail(s,a.error<0?"점프가 짧아서 바다에 빠졌어요":"빙판을 넘어 바다에 빠졌어요");
        s.done++;s.ride=0;s.land=1;
        const b=spot(s.done,s.elapsed);
        s.offX=a.x-b.x;s.offZ=a.z-b.z;
        if(Math.abs(a.error)<.422){s.streak++;s.perfect++;}else s.streak=0;
        s.combo=Math.max(s.combo,s.streak);s.score+=Math.round(783-154*Math.abs(a.error)+s.streak*37);
        tell(s,s.streak?"중앙 착지 × "+s.streak:"착지 성공","ok",.438);
        if(s.done===16)win(s);
      }
      return;
    }
    const b=spot(s.done,s.elapsed);
    s.ride+=dt;
    s.x=b.x+s.offX;s.z=b.z+s.offZ;
    s.y=b.y-(s.done?Math.max(0,s.ride-1.164)*.736:0);
    if(s.y<-.139)return fail(s,"발밑 얼음이 가라앉았어요");
    s.charge=i.held?1-Math.abs(1-((i.hold/1.123)%2)):0;
    s.aim=approach(s.aim,prediction(s).dir,6.126);
  }
  function hud(s,i){
    const a=s.flight||prediction(s);
    const cue=s.flight?"도약 중":a.safe?(i?.held?"착지 가능 · 지금 떼기":"가까운 얼음 · 짧게 탭"):s.ride>1.21&&s.done?"유빙이 가라앉아요":s.charge>0?"발자국을 맞추세요":"꾹 눌러 거리 조절";
    return {label:"해협 횡단",count:s.done+" / 16",cue,hot:a.safe&&!s.flight,
      metric:"거리 "+a.dist.toFixed(1)+" m",reading:"도약 "+Math.round(s.charge*100)+"%",gauge:[s.charge,a.lo,a.hi]};
  }
  function penguin(k,size,scarf){
    const {group,m,mat,oval,ring,path,lathe}=k;
    const root=group(),torso=group(root,0,.574,0);
    root.scale.setScalar(size);
    const ink=mat(0x10243a,.084,.335),white=mat(0xfff8e8,.057,.491);
    const orange=mat(0xff9419,.126,.286),wool=mat(scarf,.041,.447,{bumpMap:m.leather.bumpMap,bumpScale:.024});
    oval(torso,ink,0,0,0,.396,.505,.371);
    oval(torso,white,0,-.034,-.112,.341,.454,.311);
    const head=group(torso,0,.431,-.049);
    oval(head,ink,0,.014,0,.399,.393,.376);
    const bill=lathe(head,orange,0,-.022,-.353,[[0,-.061],[.123,0],[.098,.118],[.013,.241]]);
    bill.rotation.x=-1.762;bill.scale.z=.68;
    const sides=[-1,1].map(d=>{
      oval(head,white,d*.143,-.033,-.263,.184,.242,.122);
      oval(head,m.coal,d*.149,.025,-.372,.041,.072,.033);
      oval(head,white,d*.14,.059,-.397,.017);
      oval(head,mat(0xff9656),d*.222,-.068,-.368,.061,.027,.016);
      const wing=group(torso,d*.302,.167,0);
      oval(wing,ink,d*.096,-.223,.035,.108,.364,.156);
      const foot=group(root,d*.173,.092,-.042);
      oval(foot,orange,0,0,-.054,.131,.074,.173);
      for(let l=-1;l<=1;l++)oval(foot,orange,l*.083,-.017,-.148,.055,.047,.138);
      return {wing,foot,d};
    });
    const neck=ring(torso,wool,0,.246,-.03,.36,.093);neck.scale.y=.894;
    ring(torso,white,0,.261,-.031,.438,.013).scale.y=.904;
    const streamer=group(torso,.114,.261,.325);
    path(streamer,wool,[[0,0,0],[.201,.079,.12],[.238,.043,.387],[.481,.153,.612]],.073);
    const pose=(t,f,p,land,look)=>{
      const jump=Math.sin(f*Math.PI);
      const close=.183*p+.124*land;
      torso.position.y=.574-close+.014*Math.sin(t*3.102);
      torso.rotation.x=-.354*p-.571*jump-.324*land;
      head.rotation.set(.177*p+.683*jump,look,.058*Math.sin(4*t));
      streamer.rotation.set(.938-jump*.944,.244*Math.sin(t*9.124),0);
      for(const {d,wing,foot} of sides){
        wing.rotation.z=d*(.321+.964*jump+.187*p+.127*Math.sin(t*6.921));
        wing.rotation.x=-p*.444+jump*.444;
        foot.rotation.x=-jump*1.037;
        foot.position.z=-.042+.22*jump;
        foot.position.y=.092+jump*(.28+d*.1);
      }
    };
    return {root,pose};
  }
  function build(k){
    const {T,m,point,group,oval,ring,box,range,main,mat}=k;
    const {ice,snow}=iceShelf(k,107,16.391,{width:19,h:.532});
    const pan=icePans(k,ice,snow);
    const sea=swells(k,{hue:0x087198,chop:.184,foam:1.213});
    const spray=sprayEmitter(k,112);
    const flakes=spindrift(k,254);
    const player=penguin(k,1.19,0xf23620);
    const family=[penguin(k,1.287,0x19a669),penguin(k,.861,0xffc317),penguin(k,1.186,0x0949c6)];
    const path=route.map(([x,z,r],j)=>{
      const node=pan(x,.55,z,r,r);
      if(j===16||!j)box(node,snow,0,-.774,j? -5.791:6.228,31,1.443,10.212);
      return node;
    });
    for(let n=0;n<86;n++){
      const x=range(6.713,15.127)*(n%2?1:-1),z=range(-5,101),r=range(.327,1.987);
      pan(x,range(.142,.372),z,r,r*1.358);
    }
    for(const d of [-1,1]){
      const x=route[16][0]+2.264*d;
      k.cylinder(main,m.iron,x,2.112,-route[16][1]-1.891,.043,3.448);
      box(main,m.ruby,x+.417,3.592,-route[16][1]-1.891,.897,.505,.032);
      box(main,m.cream,x+.382,3.591,-route[16][1]-1.873,.131,.521,.034);
    }
    const marker=group();
    const trail=Array.from({length:13},()=>oval(main,new T.MeshBasicMaterial({color:0xff6500}),0,0,0,.046));
    const boots=mat(0xffae25,.058,.345);
    const hoop=ring(marker,boots,0,0,0,.53,.054);
    for(const d of [-1,1]){
      oval(marker,boots,d*.146,.025,0,.102,.037,.159);
      for(let n=-1;n<=1;n++)oval(marker,boots,d*.146+.061*n,.026,-.172,.039,.026,.059);
    }
    const shade=k.contact(main,0,0,0,1.892,1.415,.65);
    return (s,t)=>{
      const menu=s.mode==="menu";
      const a=s.flight||prediction(s),u=s.flight?a.t/a.air:0;
      const x=s.x,z=s.z,y=menu?.618:s.y;
      sea.water(x,z,t);
      flakes(t,x,y,z);
      path.forEach((node,j)=>{
        const p=spot(j,menu?t:s.elapsed);
        node.visible=p.z>z-14&&p.z<z+59;
        const sink=j===s.done&&j>0&&!s.flight?Math.max(0,s.ride-1.164)*.736:0;
        node.position.copy(point(p.x,p.y-sink,p.z));
        node.rotation.z=j&&j<16?Math.sin(j*2.87+t*2.16)*.066:0;
      });
      family.forEach(({root,pose},j)=>{
        root.position.copy(point(route[16][0]+(j-1)*1.317,.567,route[16][1]+2.181));
        root.rotation.y=Math.PI+.17*Math.sin(3.752*t+j);pose(t+j,0,0,0,0);
        root.visible=z>49;
      });
      player.root.position.copy(point(x,y,z));player.root.rotation.y=menu?3.49:-s.aim;
      player.pose(t,u,s.charge*(s.flight?0:1),s.land,.194*Math.sin(t*2.119));
      marker.visible=!menu&&!s.flight&&s.mode==="running";
      marker.position.copy(point(a.x,a.safe?a.y+.14:.211,a.z));
      marker.rotation.y=-a.dir;hoop.scale.setScalar(1+.099*Math.sin(6.611*t));
      boots.color.copy(k.color(a.safe?0x00c17d:0xf6570e));
      boots.emissive.copy(boots.color).multiplyScalar(.383);
      trail.forEach((dot,j)=>{
        dot.visible=marker.visible&&s.charge>.012;
        if(dot.visible){
          const q=(j+1)/14;
          dot.position.copy(point(lerp(x,a.x,q),lerp(y,a.y,q)+7.523*a.air*a.air*q*(1-q),lerp(z,a.z,q)));
          dot.material.color.copy(boots.color);
        }
      });
      shade.visible=!s.flight;shade.position.copy(point(x,y+.032,z));
      spray(t,x,.106,z,.357,.581,s.mode==="failed"?1.515:s.land*.72);
      if(menu){
        const r=Math.max(3.895,2.743/k.camera.aspect);
        k.look(point(r*.429,1.611+r*.202,-r*.837),point(0,1.326,.089),0,43);
      }else{
        const r=Math.max(6.471,3.964/k.camera.aspect);
        k.look(point(x-.717-1.81*s.aim,3.733+.312*r+.357*y,z-r),point(x+.71*s.aim,.612+y*.207,z+2.449),0,56);
      }
      k.burst(s,player.root.position,.491);
    };
  }
  function flat(c,s){
    c.strokeStyle="#e0ffff";c.lineWidth=.822;
    for(let j=s.done;j<=Math.min(16,s.done+2);j++){
      const p=spot(j,s.elapsed);
      c.beginPath();c.moveTo(p.z-p.r-s.z-3,1-p.y);c.lineTo(p.z+p.r-s.z-3,1-p.y);c.stroke();
    }
    c.fillStyle="#1b3155";c.beginPath();c.ellipse(-3,.13-s.y,.482,.708,0,0,Math.PI*2);c.fill();
    if(!s.flight){const a=prediction(s);c.fillStyle=a.safe?"#00dc88":"#fb6700";c.fillRect(a.z-s.z-3.248,-.36,.496,.427);}
  }
  return {init,event,step,hud,build,flat,prediction,limit:48,mist:[0xb2ecfa,16,73],shadows:17,sparks:0xc6ffff,
    summary:s=>"중앙 착지 "+s.perfect+"회 · 최고 "+s.combo+"연속"};
})();
if(typeof module!=="undefined")module.exports=game;
