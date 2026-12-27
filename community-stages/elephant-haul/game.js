"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const stops=[15.8,30.6,45.4];
  const mid=z=>clamp(z*.157)*Math.sin(z*.213)*2.091+.469*Math.sin(z*.431);
  const camp=[[5.887,-1],[7.769,1],[12.958,-1],[18.112,1],[20.809,-1],[24.278,1],[27.436,1],
    [32.956,1],[35.131,-1],[37.317,1],[41.882,-1],[46.358,1]].map(([z,d],n)=>({
      x:mid(z)+d*(n%3===1?3.217:3.314),z,r:n%3===1?.854:1.037
    }));
  function init(){
    return {x:0,z:0,yaw:0,speed:1.636,walk:0,woodX:0,woodZ:-4.559,angle:0,
      swing:0,omega:0,holdTime:0,unload:0,halt:false,dx:0,offset:0};
  }
  function step(s,i,dt){
    if(s.unload){
      s.unload=Math.max(0,s.unload-dt);
      if(!s.unload&&s.done===3){s.score+=Math.round((50-s.elapsed)*92);return win(s);}
      return;
    }
    const steer=i.drag?clamp((i.x-i.startX)*5.683,-1,1):i.ax;
    s.halt=i.held&&!i.drag&&i.hold>.127;
    s.speed=approach(s.speed,s.halt?0:1.683,3.687);
    const yaw=s.yaw,oldX=s.x-Math.sin(yaw)*1.241,oldZ=s.z-Math.cos(yaw)*1.241;
    s.yaw=approach(s.yaw,steer*.774,s.halt?1.629:4.112);
    s.dx=Math.sin(s.yaw)*s.speed;
    s.x+=dt*s.dx;s.z+=dt*s.speed*Math.cos(s.yaw);
    s.offset=s.x-mid(s.z);
    s.walk+=dt*s.speed;
    s.omega+=dt*(-s.swing*4.161-s.omega*(s.halt?4.926:1.641))-(s.yaw-yaw)*s.speed*.851;
    s.swing+=s.omega*dt;
    const hitchX=s.x-Math.sin(s.yaw)*1.241,hitchZ=s.z-Math.cos(s.yaw)*1.241;
    s.angle=Math.atan2(hitchX-oldX+Math.sin(s.angle)*3.318,hitchZ-oldZ+Math.cos(s.angle)*3.318);
    const theta=s.angle+s.swing;
    const ax=Math.sin(theta),az=Math.cos(theta);
    s.woodX=hitchX-3.318*ax;s.woodZ=hitchZ-3.318*az;
    for(const p of camp){
      const x=p.x-s.woodX,z=p.z-s.woodZ;
      const t=clamp(x*ax+z*az,-2.107,2.107);
      if(Math.hypot(x-t*ax,z-t*az)<p.r+.638)return fail(s,"통나무가 시설을 쳤어요");
      if(Math.hypot(s.x-p.x,s.z-p.z)<p.r+.824)return fail(s,"코끼리가 시설에 막혔어요");
    }
    if(Math.abs(s.offset)>3.581)return fail(s,"임도를 벗어났어요");
    const dz=stops[s.done]-s.z;
    if(dz<-1.363)return fail(s,"적재장을 지나쳤어요");
    const level=Math.abs(s.swing)<.148&&Math.abs(s.omega)<.363;
    if(Math.abs(dz)<1.321&&Math.abs(s.offset)<1.232&&s.speed<.236&&level){
      s.holdTime+=dt;
      if(s.holdTime>.642){
        s.done++;s.unload=1.476;s.holdTime=0;
        s.score+=Math.round(3171-419*Math.abs(dz)-395*Math.abs(s.offset));
        tell(s,"하역 "+s.done+"/3","hit",1.131);
      }
    }else s.holdTime=0;
  }
  function hud(s){
    const z=stops[Math.min(s.done,2)],dist=z-s.z;
    const cue=s.unload?"통나무 하역 중":dist<1.798?Math.abs(s.offset)>1.232?"길 중앙으로":s.halt?"흔들림 멈출 때까지":"꾹 눌러 정지":
      Math.abs(s.swing)>.227?"천천히 꺾기":Math.abs(s.offset)>.856?s.offset>0?"← 왼쪽으로":"오른쪽으로 →":"길을 따라 좌우로 끌기";
    return {label:"적재",count:s.done+"/3",cue,hot:dist<1.798||Math.abs(s.swing)>.294,
      metric:"원목 흔들림",reading:"정지선 "+Math.max(0,dist).toFixed(1)+" m",
      gauge:[.5+s.swing,.352,.648]};
  }
  function elephant(k){
    const {body,part,v,posePair}=athleteRig();
    const grey=0x808181,dark=0x575556,pink=0xb18274,white=0xece3cb,cloth=0x123c65;
    k.main.add(body);
    const trunk=part(({pad,box,seam})=>{
      pad(grey,0,0,0,1.466,.923,.737,-.056);
      pad(grey,-.845,-.022,0,.812,.948,.734);
      pad(grey,.824,.038,0,.779,.935,.739);
      pad(cloth,-.062,.644,0,.777,.456,.714,-.043);
      box(cloth,-.111,.439,0,1.399,.744,1.514);
      for(const d of [-1,1]){
        box(0xe66029,-.117,.437,d*.764,1.384,.449,.041);
        for(let n=-2;n<=2;n++)box(0xfac867,-.104+.272*n,.441,.796*d,.141,.142,.04,.785);
        for(const e of [-1,1]){
          box(0xffba45,-.117,.441+e*.294,d*.762,1.361,.044,.039);
          seam(0x462b22,[[e*.572,.941,0],[e*.577,.784,d*.674],[e*.529,.08,d*.759],[e*.558,-.621,d*.59],[e*.541,-.911,0]],.046);
        }
        for(let j=0;j<11;j++)pad(0xffda61,j*.131-.776,.034,d*.766,.035,.074,.023);
        seam(0x502b1b,[[-.612,.057,d*.783],[-1.239,-.017,d*.719],[-1.593,-.187,d*.306],[-1.61,-.222,0]],.057);
      }
    });
    const head=part(({pad,seam})=>{
      pad(grey,.169,.143,0,.656,.776,.612);
      pad(grey,.492,.113,0,.445,.559,.492);
      for(const d of [-1,1]){
        pad(grey,.303,.617,d*.216,.373,.344,.339);
        pad(dark,.634,.152,d*.423,.101,.111,.083);
        pad(0x211821,.649,.166,d*.455,.071,.066,.059);
        pad(0xffffff,.684,.189,d*.497,.019,.019,.018);
        seam(white,[[.581,-.122,.305*d],[.737,-.421,.339*d],[1.086,-.589,.434*d],[1.41,-.516,.512*d]],.072);
        pad(white,1.396,-.513,d*.504,.159,.062,.058,.312);
        seam(0x922718,[[.143,.921,0],[.256,.77,.483*d],[.33,.313,.647*d],[.308,-.208,.576*d],[.356,-.561,0]],.047);
      }
    });
    const ears=[-1,1].map(d=>part(({pad})=>{
      pad(grey,-.181,-.035,.177*d,.439,.604,.184,-.309);
      pad(grey,-.054,-.364,.132*d,.269,.401,.156,.147);
      pad(pink,-.132,-.087,.26*d,.312,.414,.127,-.361);
      pad(dark,-.276,.251,.221*d,.287,.18,.098,.422);
    }));
    const nose=[];
    for(let n=0;n<13;n++)nose.push(part(({pad})=>{
      const w=.226-n*.0097;
      pad(n>10?pink:grey,0,-.052,0,w,.155,w);
      pad(n>10?grey:dark,0,.022,0,w*.986,.038,w*.991);
    }));
    const tail=part(({seam,pad})=>{
      seam(grey,[[0,0,0],[-.144,-.512,0],[-.075,-1.041,0]],.047);
      pad(0x3a3029,-.073,-1.119,0,.072,.196,.083);
    });
    const legs=[];
    for(const end of [-1,1])for(const side of [-1,1]){
      const upper=part(({pad})=>{
        pad(grey,0,.161,0,.354,.565,.301);
        pad(grey,0,.546,0,.261,.371,.241);
      });
      const lower=part(({pad})=>pad(grey,0,.312,0,.238,.471,.213));
      const foot=part(({pad})=>{
        pad(grey,.011,.058,0,.264,.197,.222);
        for(let n=-1;n<=1;n++)pad(0xc8b995,.224-.051*Math.abs(n),-.034,n*.112,.061,.067,.066);
      });
      legs.push({upper,lower,foot,side,end});
    }
    const rider=competitor(k,{kit:0xc63727,trim:0xffc53c,skin:0x804325,helmet:true,number:null});
    body.add(rider.root);
    k.contact(body,.207,.021,0,5.838,2.667,.276);
    function walk(t,metres,rest){
      const h=1.831+Math.cos(3.948*metres)*.038;
      const step=metres*1.974;
      trunk.position.y=h;trunk.rotation.x=.031*Math.sin(step);
      head.position.set(1.337,h+.182+.062*Math.cos(2*step),0);
      head.rotation.z=.037*Math.cos(step)-.122*rest;
      tail.position.set(-1.547,h+.151,0);tail.rotation.x=.312*Math.cos(t*2.617);
      for(const [j,ear] of ears.entries()){
        const d=j*2-1;
        ear.position.set(1.411,h+.423,.538*d);
        ear.rotation.x=.211*d;ear.rotation.y=(.608+.244*Math.sin(t*2.961))*d;
      }
      const tip=head.position.clone().add(v(.724,-.089,0));
      for(const [n,segment] of nose.entries()){
        const a=.235+.358*Math.cos(step-n*.137)+Math.max(0,n-7)*.347+.176*rest;
        segment.position.copy(tip);segment.rotation.z=a;
        tip.add(v(.136*Math.sin(a),-.136*Math.cos(a),.029*Math.sin(t+n*.07)));
      }
      for(const {upper,lower,foot,side,end} of legs){
        const a=step+end*.912+(side===-1?Math.PI:0);
        const toe=v(.922*end-.584*Math.sin(a),.145+.224*Math.max(0,-Math.cos(a))*(1-rest),.427*side);
        posePair(upper,lower,v(.866*end,h-.347,.419*side),toe,v(end,0,0),.768,.665);
        foot.position.copy(toe);
      }
      rider.root.position.set(.833,h+.994,0);
      rider.pose({h:.067,lean:.113,legsAt:[-1,1].map(d=>[.283,-.411,.604*d]),
        armsAt:[-1,1].map(d=>[.38,.093,.237*d]),knees:[-1,1].map(d=>[.784,.029,d*.491])});
    }
    return {body,walk};
  }
  function build(k){
    const {T,main,v,look,point,box,group,cylinder,ring,mat,m,color,range}=k;
    const actor=elephant(k);
    const map=k.texture(pastureMap),soil=k.texture(sandMap);
    map.repeat.set(6,9);
    const grass=k.haze(mat(0x92bd7c,.018,.786,{map,bumpMap:map,bumpScale:.078}));
    box(main,grass,0,-.127,-23,47,.184,98);
    const road=new T.PlaneGeometry(6.073,84,1,183);road.rotateX(-Math.PI/2);
    const {position:p,uv}=road.attributes;
    for(let j=0;j<p.count;j++){
      const z=23-p.getZ(j);
      p.setXYZ(j,mid(z)+p.getX(j)+.09*Math.sin(7.59*z),0,-z);
      uv.setXY(j,p.getX(j)/4.341,z/6.753);
    }
    k.mesh(main,k.haze(mat(0xb57649,.011,.819,{map:soil,bumpMap:soil,bumpScale:.009})),road);
    const trees=palms(k),shrubs=[],chips=[];
    for(let n=0;n<132;n++){
      const z=range(-17,72),d=n%2?1:-1;
      const x=mid(z)+d*range(10.996,21.573);
      trees.tree(x,0,z,range(4.116,9.413));
      for(let j=0;j<5;j++)shrubs.push([mid(z)+d*range(5.332,11.469),.463,z+range(-2.156,2.478),range(.363,1.317),range(.448,1.46),1.038,
        [0x145925,0x518222,0x89ab29,0x317236][j%4],j]);
      for(let j=0;j<5;j++){
        const r=range(.035,.112);
        chips.push([mid(z)+d*range(.948,3.261),.011,z+range(-2.619,2.017),r*.69,r*.238,r*1.634,j%2?0xe2b65b:0x754528,j]);
      }
    }
    trees.bake();
    k.instances(new T.DodecahedronGeometry(1),k.haze(mat(0xffffff,.041,.861)),shrubs,true);
    k.instances(new T.BoxGeometry(),k.haze(mat(0xffffff)),chips);
    const gold=new T.MeshBasicMaterial({color:color(0xffe432)});
    const mint=new T.MeshBasicMaterial({color:color(0x42ffbd)});
    const logs=mat(0x754019,.01,.81,{bumpMap:m.wood.bumpMap,bumpScale:.039});
    const cut=k.timber(0xe7ad67);
    function log(root,r,len){
      const p=group(root);
      cylinder(p,logs,0,0,0,r,len,r,17).rotation.x=Math.PI/2;
      for(const d of [-1,1]){
        cylinder(p,cut,0,0,d*len*.5,r*.93,.018,r*.936,18).rotation.x=Math.PI/2;
        for(const f of [.32,.61,.78])ring(p,m.wood,0,0,d*(len*.5+.016),r*f,.009).rotation.x=0;
      }
      return p;
    }
    for(const [n,c] of camp.entries()){
      const p=group(main,c.x,0,-c.z);
      if(n%3===0){
        for(const d of [-1,1]){
          box(p,m.cream,d*.486,.938,0,2.128,.093,2.011).rotation.z=-d*1.092;
          box(p,m.wood,0,.826,d*.964,.084,1.862,.118);
        }
        box(p,m.walnut,0,.576,-.787,.952,1.111,.049);
      }else if(n%3===1){
        for(const d of [-1,1]){
          box(p,m.walnut,d*.733,.646,0,.151,1.359,1.282);
          box(p,m.brass,d*.723,1.324,0,.216,.121,1.287);
        }
        for(let j=0;j<3;j++){
          const trunk=log(p,.314,1.682);
          trunk.position.set(j===2?0:(j*2-1)*.331,j===2?.912:.333,0);
        }
      }else{
        box(p,m.wood,0,.659,0,1.626,.217,1.729);
        for(const d of [-1,1])for(const e of [-1,1])box(p,m.walnut,d*.738,.344,e*.691,.114,.735,.121);
        cylinder(p,m.iron,0,1.156,0,.611,.894,.561,16);
        for(let j=0;j<3;j++)ring(p,m.brass,0,.818+j*.353,0,.614,.036);
      }
    }
    const lines=stops.map(z=>{
      const p=group(main,mid(z),.033,-z);
      const boards=[];
      for(let n=-4;n<=4;n++)boards.push(box(p,gold,n*.551,0,0,.337,.039,.263));
      for(const d of [-1,1]){
        cylinder(p,m.iron,d*2.521,1.192,0,.076,2.389);
        boards.push(box(p,gold,d*2.521,1.815,0,.414,.554,.174));
      }
      return boards;
    });
    const trunks=stops.map(()=>log(main,.321,4.214));
    const bindings=[-1,1].map(()=>mooring(k,m.walnut,.043,15));
    // Wrap the outer arcs of the remaining logs and join them at their tangents.
    const shapes=[1,2,3].map(count=>{
      const pts=[];
      function arc(x,y,a,b){
        const steps=Math.ceil((b-a)*5);
        for(let j=0;j<=steps;j++){
          const angle=a+(b-a)*j/steps;
          pts.push(v(x+.341*Math.cos(angle),y+.341*Math.sin(angle),0));
        }
      }
      if(count===1){
        arc(0,.337,0,Math.PI*2);
        pts.pop();
      }else{
        const tangent=count===3?Math.atan2(.347,.874-.337):Math.PI/2;
        arc(.347,.337,-Math.PI/2,tangent);
        if(count===3)arc(0,.874,tangent,Math.PI-tangent);
        arc(-.347,.337,Math.PI-tangent,Math.PI*1.5);
      }
      return new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),64,.036,9,true);
    });
    const bands=[-1,1].map(()=>k.mesh(main,m.iron,shapes[2]));
    const signal=group();
    const diamond=box(signal,gold,0,0,0,.597,.597,.06);diamond.rotation.z=.785;
    box(signal,m.walnut,0,0,.056,.451,.135,.064);
    const dust=Array.from({length:24},()=>k.mesh(main,cut,new T.IcosahedronGeometry(.047)));
    return (s,t,i,ending)=>{
      const a=k.focus,idle=s.mode==="menu",turn=s.angle+s.swing;
      const still=1-clamp(s.speed/1.68);
      actor.body.position.copy(point(s.x,0,s.z));
      actor.body.rotation.y=Math.PI/2-s.yaw;
      actor.walk(t,s.walk,still);
      const center=point(s.woodX,.57,s.woodZ);
      const cn=Math.cos(turn),sn=Math.sin(turn);
      const target=Math.min(s.done,2);
      const released=clamp(1-s.unload/1.476);
      const roll=released*released*(3-2*released);
      const old=s.done-(s.unload?1:0),count=3-old;
      for(const [j,obj] of trunks.entries()){
        const port=j%2?-1:1;
        const drop=point(mid(stops[j]-4.519)+4.893*port,.327,stops[j]-4.519);
        const tail=j-old;
        const side=count===3?tail===0?0:(tail===1?-1:1)*.347:count===2?(tail-.5)*.694:0;
        const y=count===3&&!tail?.874:.337;
        const lower=j===old&&s.unload?roll:j<old?1:0;
        obj.position.copy(point(s.woodX+side*cn,y,s.woodZ-side*sn)).lerp(drop,lower);
        obj.position.y+=Math.sin(lower*Math.PI)*.319;
        obj.rotation.set(0,-turn*(1-lower),port*lower*12.392,"YXZ");
      }
      for(const [n,b] of bands.entries()){
        const d=2*n-1;
        b.position.copy(point(s.woodX+d*1.456*sn,0,s.woodZ+d*1.456*cn));
        b.rotation.set(0,-turn,0);
        if(count)b.geometry=shapes[count-1];
        b.visible=!!count&&!s.unload;
        const start=point(s.x-1.51*Math.sin(s.yaw)+d*.287,1.61,s.z-1.51*Math.cos(s.yaw));
        const finish=point(s.woodX+1.519*sn+d*.248,.662,s.woodZ+1.519*cn);
        bindings[n].obj.visible=!!count&&!s.unload;
        bindings[n].lay(start,finish,.257);
      }
      for(const [j,signs] of lines.entries())for(const b of signs)b.material=j<s.done?mint:gold;
      signal.position.copy(point(mid(stops[target]),4.45+.086*Math.sin(t*3.679),stops[target]));
      signal.visible=s.done<3&&!s.unload;
      for(const [j,p] of dust.entries()){
        const q=(j*.714+2.13*t)%1;
        p.visible=s.speed>.211&&!k.reduced&&!idle;
        p.position.copy(point(s.woodX-sn*2+.453*Math.sin(j*23.43),.047+q*.519,s.woodZ-cn*2-q*.733));
        p.scale.setScalar(1-q);
      }
      const carry=point(s.x*.666+s.woodX*.334,1.122,s.z-1.739);
      const from=point(s.x+.723,9.031,s.z-(k.portrait?13.251:13.817));
      const scene=point(s.x+(k.portrait?6.346:6.377),3.079,s.z+(k.portrait?9.898:5.012));
      look(from.lerp(scene,a),carry.lerp(point(s.x,1.954,s.z+.393),a),-s.swing*.037,55);
      k.burst(s,center,1.118);
    };
  }
  function flat(c,s){
    for(const p of camp){c.fillStyle="#a52d26";c.fillRect((p.x-s.x)*.583-.433,(s.z-p.z)*.518-.417,.966,.883);}
    c.fillStyle="#ffe16a";c.fillRect(-2.44,(s.z-stops[Math.min(s.done,2)])*.518,4.88,.15);
    c.fillStyle="#808080";c.fillRect(-.658,-1.032,1.316,1.956);
    c.fillStyle="#975e36";c.translate((s.woodX-s.x)*.583,(s.z-s.woodZ)*.518);c.rotate(s.angle+s.swing);c.fillRect(-.455,-1.111,.91,2.222);
  }
  return {init,prepare:"오른쪽으로 끌어 길 가운데로 가세요",step,hud,mid,stops,build,flat,limit:50,shadows:16,mist:[0x9ec394,18,51],
    summary:s=>"원목 3개 · 하역 3회"};
})();
if(typeof module!=="undefined")module.exports=game;
