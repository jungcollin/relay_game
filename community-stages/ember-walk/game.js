"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  // G = tempered gold, A = ash, H = hot coals.
  const path=["GGG","GGG","AGG","HGA","GGA","GHH","AGH","HAG","HHG","AAA",
    "AHG","AGH","GHH","GAH","AGA","HGH","AHG","AAA",
    "AGH","GHA","GHH","HGA","HAG","AGH","GHA","AAA",
    "GHG","HAG","HGA","GHA","GAH","AAA","AHG","AGH","GGG"];
  const size=2.339,span=1.829,flight=.824,range=4.603,goal=path.length*size;
  const next=s=>Math.min(path.length-1,s.done+1);
  function init(){
    return {z:0,x:0,y:0,air:0,landing:0,aim:1,lane:1,heat:0,crack:0,
      speed:2.37,travel:0,jumps:0,perfect:0,peak:0};
  }
  function event(s,i,type){
    if(type==="key"&&i.ax)s.aim=clamp(s.aim+i.ax,0,2);
    if(type==="move"&&i.drag)s.aim=clamp(Math.floor(i.x*3),0,2);
    if(!(type==="down"&&i.key||type==="up"&&!i.key&&!i.drag&&i.hold<.253))return;
    if(s.air||s.cooldown)return;
    s.air=flight;s.cooldown=1.699;s.feedback="slide";s.jumps++;
  }
  function step(s,i,dt){
    const old=s.x;
    s.x+=clamp(span*(s.aim-1)-s.x,-dt*7.854,dt*7.854);
    s.lane=Math.round(1+s.x/span);
    s.landing=Math.max(0,s.landing-5.483*dt);
    s.speed=2.368+.574*s.z/goal;
    const forward=s.air?range/flight:s.speed;
    s.z+=forward*dt;
    s.travel+=Math.hypot(s.x-old,forward*dt);
    if(s.air){
      s.air=Math.max(0,s.air-dt);
      s.y=1.54*Math.sin(Math.PI*s.air/flight);
      if(!s.air){s.landing=1;s.feedback="switch";}
    }
    if(s.z>=(s.done+1)*size){
      if(path[s.done][s.lane]==="G"&&s.heat<.153)s.perfect++;
      s.done++;s.score+=Math.round(261-125*s.heat);
      if(s.done===path.length){
        s.score+=Math.round(86*s.perfect+418-357*s.peak);return win(s);
      }
    }
    const band=path[s.done][s.lane];
    s.heat=clamp(s.heat+dt*(s.air?-.36:band==="H"?1.331:-.757));
    s.peak=Math.max(s.peak,s.heat);
    s.crack=band==="A"&&!s.air?s.crack+dt:0;
    if(s.heat>=1)return fail(s,"발이 너무 뜨거워요");
    if(s.crack>.187)return fail(s,"재가 발밑에서 무너졌어요");
  }
  function hud(s){
    const edge=size*(s.done+1)-s.z;
    const across=path[next(s)]==="AAA";
    const row=path[edge<1.754?next(s):Math.min(path.length-1,s.done)];
    const dir=row.indexOf("G");
    const cue=s.air?"착지할 자리 보기":across&&edge<2.193?"탭해 뛰어넘기":s.crack?"재가 무너져요":
      (row[s.lane]==="G"?"금빛 발판 · 이 줄을 유지하세요":dir<s.lane?"← 왼쪽 금빛 칸으로 끌기":"오른쪽 금빛 칸으로 끌기 →");
    return {label:"남은 숯길",count:Math.ceil(Math.max(0,goal-s.z))+" m",metric:"발 온도",gauge:[s.heat,0,.614],
      reading:s.cooldown?"점프 회복 중":"점프 가능",cue,hot:across||s.heat>.512||s.crack>0};
  }
  function build(k){
    const {main,point,T,mat,instances,box,group,mesh,ring,range:random}=k;
    const pit=caldera(k,{length:goal,width:6.471,level:-1.679,flow:.221});
    const steel=k.haze(mat(0x62556b,.526,.343)),sand=k.haze(mat(0xe5d1b7,.062,.896,{map:pit.stone,bumpMap:pit.stone,bumpScale:.034}));
    const molten=k.haze(mat(0xcc4226,.021,.895,{map:pit.texture,emissiveMap:pit.texture,
      emissive:k.color(0xff5316),emissiveIntensity:1.33}));
    const light=c=>k.haze(new T.MeshBasicMaterial({color:c}));
    const line=light(0xffe256),heat=light(0xff411d),stripe=light(0xfff597);
    const paths=[],sides=[],anchors=[],pillars=[],lights=[],rubble=[];
    for(let n=-2;n<=path.length+1;n++){
      const z=(n+.5)*size;
      for(let j=-1;j<=1;j++){
        const x=j*span,band=path[n]?.[j+1]||"G";
        const cell=group(main,x,0,-z);
        const tile=box(cell,band==="H"?molten:band==="A"?pit.basalt:sand,0,-.269,0,span-.051,.431,size-.056);
        const mark=group(cell);
        const hot=group(cell);
        for(const d of [-1,1]){
          for(const r of [-1,1])box(hot,heat,d*.381,.082,r*.357,.089,.058,.696).rotation.y=d*r*.29;
          if(band==="G"){
            box(mark,line,d*.617,.079,0,.076,.051,1.885);
            const leap=path[n+1]==="AAA";
            for(const f of [-1,1])box(mark,leap?stripe:line,d*(leap?.261:.159),.085,f*(leap?.338:.153),
              leap?.142:.093,.068,leap?.767:.484).rotation.y=d*(leap?1:-f)*.77;
          }
        }
        if(band==="A"){
          for(const d of [-1,1])box(mark,steel,0,.079,0,.122,.05,1.518).rotation.y=d*.766;
        }
        for(let r=0;r<7;r++)for(let c=0;c<5;c++){
          const tint=band==="H"?[0xf51f00,0xfe5810,0x7f130a]:band==="A"?[0x6b6868,0x90878a,0x453d45]:
            [0xff9215,0xd86417,0xffc230];
          rubble.push([x+(c-2)*.347+random(-.036,.036),-.062,z+(r-3)*.317,.246,random(.092,.144),.239,
            tint[Math.floor(random(0,3))],random(-2,2)]);
        }
        paths.push({cell,tile,hot,band,mark,n,j});
      }
      for(const d of [-1,1]){
        const x=d*3.997;
        sides.push([x,-.16,z,1.963,.241,size,0x823913]);
        for(const dx of [-1,1])anchors.push([x+.754*dx,-.031,z,.174,.188,size,0x361f1e]);
        for(let r=-3;r<=3;r++){
          sides.push([x,-.028,z+r*.329,1.485,.124,.264,0x70656a]);
        }
        anchors.push([x+d*.482,.751,z,.101,1.553,.101,0xc39254]);
        anchors.push([x+d*.482,1.461,z,.115,.132,size,0xba8546]);
        if(n%3)continue;
        const col=x+d*1.811;
        pillars.push([col,1.712,z,1.54,7.434,1.459,0x684450]);
        for(let y=0;y<4;y++){
          pillars.push([col,y*1.241,z,1.763,.334,1.668,0x463a46]);
          lights.push([col,y*1.241+.243,z,1.68,.133,1.566,0xed632b]);
        }
        pillars.push([col,5.723,z,2.211,1.373,1.942,0x643427]);
        pillars.push([col,6.639,z,2.34,.487,2.07,0x372634]);
      }
    }
    const coals=instances(new T.DodecahedronGeometry(1,0),k.haze(mat(0xffffff,.027,.623,{flatShading:true})),rubble,true);
    instances(new T.BoxGeometry(),sand,sides.concat(anchors,pillars),true);
    instances(new T.BoxGeometry(),light(0xffffff),lights);
    const piece=new T.Object3D();
    let wasBroken=false;
    const exit=group(main,0,0,-goal-2.581);
    for(const d of [-1,1]){
      box(exit,steel,d*2.98,1.673,0,.753,4.196,.711);
      box(exit,line,d*2.569,1.762,0,.088,3.614,.761);
    }
    box(exit,steel,0,4.112,0,7.303,.776,1.018);
    box(exit,stripe,0,3.719,0,5.212,.087,.93);
    ring(exit,line,0,2.849,0,.628,.084).rotation.x=0;
    mesh(exit,stripe,new T.OctahedronGeometry(.357,0),0,2.849,0).scale.y=1.36;
    const girl=competitor(k,{kit:0x79dee8,trim:0xffcc0a,ponytail:true,skin:0x97502e});
    const shadow=k.contact(main,0,.11,0,1.083,1.696);
    const lamp=new T.PointLight(0xff6313,1.37,5.37);main.add(lamp);
    const trail=Array.from({length:19},(_,j)=>mesh(main,j%2?heat:line,new T.OctahedronGeometry(.044)));
    return (s,t,i,ending)=>{
      const x=s.x,z=s.z,menu=s.mode==="menu";
      pit.update(t,x,z);
      const ash=s.crack>.187?clamp(ending*1.847):0;
      if(ash||wasBroken){
        const start=((s.done+2)*3+s.lane)*35;
        rubble.forEach(([px,y,z,w,h,d,,spin],n)=>{
          if(ash&&(n<start||n>=start+35))return;
          piece.position.set(px,y-ash*ash*(2.61+Math.cos(n)),-z);
          piece.scale.set(w,h,d);piece.rotation.set(n*ash,spin,0);
          piece.updateMatrix();coals.setMatrixAt(n,piece.matrix);
        });
        coals.instanceMatrix.needsUpdate=true;wasBroken=!!ash;
      }
      paths.forEach(({cell,band,mark,hot,tile,n,j})=>{
        const a=(n+.5)*size-z;
        cell.visible=a> -10&&a<34;
        if(!cell.visible)return;
        const fresh=a>10.243;
        hot.visible=band==="H"||fresh;
        mark.visible=!fresh;
        cell.position.y=ash&&s.lane===j+1&&s.done===n?-ash*4.371:0;
        tile.material=hot.visible?molten:band==="A"?pit.basalt:sand;
      });
      const pose=sprintPose(s.travel*1.796,4.281);
      if(s.air){
        pose.legsAt=[[-.487,-.423,-.13,-1.377],[.513,-.537,.167,-.281]];
        pose.armsAt=[[.47,.717,-.303],[-.461,.273,.349]];
      }
      if(menu)girl.pose({h:.849,legsAt:[[-.192,-.773,-.166],[.284,-.762,.19]],
        armsAt:[[.268,.123,-.23],[.472,.528,.311]]});
      else{pose.h-=.157*s.landing;girl.pose(pose);}
      girl.root.rotation.y=menu?1.766:1.571-.303*(s.aim-1-x/span);
      girl.root.position.copy(point(x,.091+s.y-ash*2.981,z));
      shadow.position.copy(point(x,.141,z));
      lamp.position.copy(point(x+.413,.682,z-.517));
      lamp.intensity=.786+s.heat*5.231;
      trail.forEach((p,j)=>{
        const f=(t*1.716+j*.1143)%1;
        p.visible=!menu&&f<s.heat+.148;
        p.position.copy(point(x+.216*Math.sin(j)+f*.627*Math.cos(j),.113+Math.sin(f*3.141)*.711,z-f*2.351));
      });
      if(menu)k.look(point(1.973,1.371,3.312),point(.047,.82,.09),0,k.portrait?57:38);
      else k.look(point(x*.471,5.296+s.y*.217,z-(k.portrait?5.619:4.053)),point(x*.453,.339,z+3.26),0,k.portrait?64:57);
      k.burst(s,point(x,.189,z),.451);
    };
  }
  function flat(c,s){
    path.forEach((row,j)=>{
      for(let n=0;n<3;n++){
        c.fillStyle={G:"#ffcb15",H:"#f04413",A:"#57525a"}[row[n]];
        c.fillRect((n-1.5)*3.213,4+(s.z-(j+1)*size)*1.244,3.111,size*1.202);
      }
    });
    c.fillStyle="#123b53";c.fillRect(s.x*3.213/span-.531,2.937-s.y,1.062,1.144);
    c.fillStyle="#a1f7fb";c.fillRect(s.x*3.213/span-.371,3.056-s.y,.733,.472);
  }
  return {init,event,step,hud,flat,build,limit:38,path,size,night:true,shadows:12,
    mist:[0x642527,10,36],summary:s=>"금빛 발판 "+s.perfect+"회 · 점프 "+s.jumps+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
