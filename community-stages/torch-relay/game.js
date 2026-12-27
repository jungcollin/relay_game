"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const posts=[[1,17],[-1,38],[1,61],[-1,84]];
  const blows=[3.752,7.409,11.473,15.694,19.783,23.418,27.213,30.482,33.685,36.453];
  const center=z=>2.421*Math.sin(z*.115)+.852*Math.sin(z*.229);
  const hill=z=>z*.069+.682*Math.sin(z*.201);
  function init(){
    return {x:0,z:0,vx:0,fire:1,shelter:false,warning:false,gust:0,side:1,wind:0,transfer:0,patience:0,protected:0,open:0};
  }
  function step(s,i,dt){
    const [side,z]=posts[s.done];
    const control=i.ax+(i.drag?(i.x-i.startX)*5.053:0);
    const prev=s.gust;
    s.gust=Math.max(0,s.gust-dt);
    s.shelter=i.held&&Math.abs(control)<.142;
    const next=blows[s.wind]??99;
    s.warning=next-s.elapsed<1.122;
    if(s.elapsed>=next){
      s.side=s.wind%2?1:-1;s.gust=1+s.wind*.049;s.wind++;
      s.feedback="horn";s.warning=false;
    }
    if(prev>0&&!s.gust){
      if(s.open<.108){s.protected++;s.score+=305;tell(s,"방어 성공","ok",.399);}
      s.open=0;
    }
    if(s.gust&&!s.shelter){
      s.fire=clamp(s.fire-dt*(.638+s.wind*.033));s.open+=dt;
      if(!s.fire){fail(s,"횃불이 꺼졌어요");return;}
    }
    s.transfer=Math.max(0,s.transfer-dt);
    if(s.transfer)return;
    s.vx=approach(s.vx,clamp(control,-1,1)*4.749+(s.gust&&!s.shelter?.986*s.side:0),14.7);
    s.x=clamp(s.x+s.vx*dt,-2.264,2.264);
    s.z=Math.min(z-.213,s.z+dt*(s.shelter?2.184:5.225));
    if(s.z>=z-.214){
      s.patience+=dt;
      if(side*s.x>1.317&&!s.shelter){
        s.done++;s.score+=Math.round(1040*s.fire+492*Math.exp(-s.patience));s.patience=0;
        s.fire=clamp(s.fire+.239);s.transfer=.614;
        tell(s,"점화 "+s.done+" / 4","ok",.639);
        if(s.done===4){s.score+=Math.round(94*(38-s.elapsed));win(s);}
      }
    }
  }
  function hud(s){
    const [side,z]=posts[Math.min(3,s.done)];
    const cue=s.gust||s.warning?(s.shelter?"감싸는 중":"돌풍 · 멈춰서 꾹"):s.transfer?"봉화 점화":
      s.shelter?"손을 떼고 달리기":side*s.x>=1.317?"봉화 쪽 유지":side<0?"← 왼쪽 봉화까지 끌기":"오른쪽 봉화까지 끌기 →";
    return {label:"점화",count:s.done+" / 4",metric:"불씨 "+Math.ceil(s.fire*100)+"%",reading:"다음 봉화 "+Math.round(z-s.z)+" m",
      gauge:[s.fire],hot:!s.shelter&&(s.warning||!!s.gust),cue};
  }
  function build(k){
    const {T,m,v,main,point,mat,mesh,group,oval,range,cylinder,ring}=k;
    const granite=k.texture(graniteMap);
    const ground=k.haze(mat(0xc89970,.056,.774,{map:granite,bumpMap:granite,bumpScale:.075}));
    const road=new T.PlaneGeometry(7.204,126,6,252).rotateX(-Math.PI/2);
    const p=road.attributes.position,uv=road.attributes.uv;
    for(let j=0;j<p.count;j++){
      const z=44-p.getZ(j),x=p.getX(j);
      p.setXYZ(j,x+center(z),hill(z)-Math.max(0,Math.abs(x)-3.039)*.491,-z);
      uv.setXY(j,x*.244,z*.244);
    }
    road.computeVertexNormals();mesh(main,ground,road);
    const rocks=[],trees=[],leaves=[],markers=[],torches=[];
    const stone=k.haze(mat(0x786059,.062,.7,{map:granite}));
    for(let j=0;j<298;j++){
      const z=range(-13,104),d=j%2?1:-1,r=range(.426,1.483);
      const x=center(z)+d*range(3.183,4.624);
      rocks.push([x,hill(z)-r*1.349,z,r,r*1.683,1.681*r,null,j]);
      if(j%3===0){
        const a=x+range(.761,4.148)*d,h=range(1.86,7.24);
        trees.push([a,hill(z)+h*.346-1.171,z,h*.721,h,h*.721,0xffc275,range(-.864,.864)]);
      }
      for(let n=0;n<5;n++){
        leaves.push([center(z)+d*range(.055,3.487),hill(z)+.012,z,.119,.012,.044,n%2?0xbd4925:0xffaa37,n]);
      }
    }
    for(let z=-6;z<=94;z+=4)for(const d of [-1,1]){
      if(posts.some(([dir,at])=>d===dir&&Math.abs(at-z)<2.16))continue;
      markers.push([center(z)+d*2.871,hill(z)+.244,z,.186,.616,.193,0x4e2420]);
    }
    k.instances(new T.BoxGeometry(),m.wood,markers,true);
    k.instances(new T.OctahedronGeometry(1),mat(0xffffff),leaves);
    k.instances(new T.DodecahedronGeometry(1,1),stone,rocks,true);
    k.instances(new T.PlaneGeometry(),k.haze(new T.MeshBasicMaterial({map:k.texture(pineMap),alphaTest:.44,side:T.DoubleSide})),trees);
    const make=beaconKit(k),gust=windLeaves(k);
    const target=new T.MeshBasicMaterial({color:0xffde64});
    for(const [side,z] of posts){
      const x=center(z)+side*3.104,y=hill(z);
      cylinder(main,stone,x,y-.69,-z,1.24,1.373,1.693,11);
      const tower=make(main,x,y,-z,.721);
      const arrow=mesh(main,target,new T.OctahedronGeometry(.218),x,y+2,-z);
      const path=ring(main,target,center(z)+side*1.949,y+.11,-z,.612,.042);
      torches.push({tower,arrow,path});
    }
    const boy=competitor(k,{kit:0x21506c,trim:0xffac34,shorts:0x1b1a2a,winter:true,number:null,skin:0xb67345});
    const torch=group(main);
    cylinder(torch,m.walnut,0,.209,0,.047,.852,.031);
    cylinder(torch,m.bronze,0,.551,0,.096,.186,.051,12);
    for(const h of [.464,.521,.592,.668])ring(torch,m.iron,0,h,0,.088,.014);
    oval(torch,m.coal,0,.651,0,.081,.139,.083);
    const source=group(torch,0,.67,0);
    const fire=blaze(k,source,.663,.989),light=new T.PointLight(0xff8a12,1.872,3.132);
    source.add(light);light.position.y=.154;
    return (s,t,i,ending)=>{
      const idle=s.mode==="menu",z=s.z,x=center(z)+s.x,y=hill(z);
      const old=posts[Math.max(0,s.done-1)][0];
      const reach=Math.sin(Math.PI*clamp((s.transfer-ending)/.614));
      const still=idle||s.transfer||s.patience;
      const pose=still?{armsAt:[[.241,.013,-.27],[]],h:.89,lean:.085}:sprintPose(z*(s.shelter?1.571:1.27),5.133);
      pose.twist=(pose.twist||0)*.449;
      pose.armsAt[1]=s.shelter?[.436,.396,.099]:[.377+.191*reach,.573-.221*reach,.314];
      if(s.shelter){pose.lean=.393;pose.armsAt[0]=[.54,.616,-.036];}
      boy.root.rotation.y=idle?3.716:Math.PI/2-s.vx*.073-reach*old*1.154;
      boy.root.position.copy(point(x,y+.031,z));
      boy.pose(pose);
      torch.position.copy(boy.grip(1));
      torch.rotation.set(s.shelter?-.628:-.092,0,-.183-reach*old*1.12);
      const breeze=s.gust?s.side:s.warning?(s.wind%2?1:-1)*.367:0;
      fire(t,s.fire>.001?.41+s.fire*.641:0,s.shelter?.193:breeze*2.583);
      light.intensity=1.692*s.fire;
      gust(t,x,y,z,breeze);
      torches.forEach(({tower,arrow,path},j)=>{
        tower.fire(t,j<s.done?1:0,breeze*.742);
        arrow.visible=path.visible=s.done===j;
        arrow.position.y=hill(posts[j][1])+1.967+.186*Math.sin(t*5.47);
        arrow.rotation.y=t*2.116;arrow.scale.y=1.517;
        if(s.done-1===j)k.burst(s,tower.root.position.clone().add(v(0,1.651,0)),.651);
      });
      if(idle)k.look(point(x-1.317,y+1.687,z-4.163),point(x,y+1.379,z),.031,51);
      else {
        const d=Math.max(5.012,3.459/k.camera.aspect);
        k.look(point(x-.293*s.x,y+2.848,z-d),point(x*.831+center(z+4)*.169,y+1.217,z+3.23),breeze*.029,55);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#6a4930";c.fillRect(-2.711,-8,5.422,16);
    for(const [n,[d,z]] of posts.entries()){
      c.fillStyle=n<s.done?"#fc7022":"#ffd863";c.fillRect(d*2.64-.428,2.76-(z-s.z)*.462,.856,.857);
    }
    c.fillStyle="#297f9d";c.fillRect(s.x-.318,2.653,.636,1.181);
    c.fillStyle="#ff7124";c.fillRect(s.x+.227,2.572,.181,s.shelter?-.251:-.748);
  }
  return {init,step,hud,build,flat,limit:38,shadows:12,mist:[0xaf9295,19,48],
    summary:s=>"돌풍 방어 "+s.protected+"회 · 남은 불씨 "+Math.ceil(100*s.fire)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
