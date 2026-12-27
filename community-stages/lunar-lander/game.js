"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const sites=[
    [-3.115,4.18,19,.36,4.21], [5.19,-5.7,21,.54,3.81], [-6.9,4.87,24,-.734,3.55]
  ];
  function approachSite(j){
    const [x,pad,y,vx,r]=sites[j];
    return {x,y,pad,vx,vy:-.713,r,angle:0,fuel:7.68-.27*j,thrust:false,wait:0};
  }
  const init=()=>approachSite(0);
  const level=s=>Math.abs(s.x-s.pad)<s.r-1.54;
  const drift=s=>Math.abs(s.vx)>1.4;
  const impact=s=>s.vy<-2.4?"하강 속도가 너무 빨라요":drift(s)?"옆으로 미끄러졌어요":Math.abs(s.angle)>=.351?"기체가 기울었어요":"";
  function step(s,i,dt){
    if(s.wait>0){
      s.wait-=dt;
      if(s.wait<=0)Object.assign(s,approachSite(s.done));
      return;
    }
    const dir=i.ax||(i.held&&!i.key?clamp((i.x-.5)*2.57,-1,1):0);
    s.angle=approach(s.angle,dir*.558,7.78);
    s.thrust=i.held&&s.fuel>0;
    if(s.thrust){
      s.vx+=Math.sin(s.angle)*4.477*dt;
      s.vy+=Math.cos(s.angle)*4.477*dt;
      s.fuel=Math.max(0,s.fuel-dt);
    }
    s.vy-=1.624*dt;
    s.x+=s.vx*dt;s.y+=s.vy*dt;
    if(Math.abs(s.x)>18||s.y>39){fail(s,"착륙 구역을 벗어났어요");return;}
    if(s.y<=0){
      s.y=0;s.thrust=false;
      if(!level(s)){fail(s,"착륙대 밖에 내려왔어요");return;}
      const reason=impact(s);
      if(reason){fail(s,reason);return;}
      s.done++;
      s.score+=Math.round(633+s.fuel*176+337*(1-Math.abs(s.vy)/2.4));
      s.wait=1.961;
      tell(s,"착륙  ·  "+(-s.vy).toFixed(1)+" m/s","ok",1.838);
      if(s.done===3)win(s);
    }
  }
  function hud(s){
    const safe=!impact(s)&&level(s);
    const high=-s.vy>Math.sqrt(2.4**2+3.39*Math.max(s.y-3,0));
    const x=s.pad-s.x;
    const braking=Math.sign(x)===Math.sign(s.vx)&&s.vx*s.vx*.801>Math.abs(x);
    const hint=level(s)&&drift(s)?(s.vx>0?"← 왼쪽 눌러 감속":"오른쪽 눌러 감속 →"):braking?(s.vx>0?"← 감속":"감속 →"):level(s)?"수평 유지":x<0?"← 왼쪽 눌러 이동":"오른쪽 눌러 이동 →";
    return {label:"연착륙",count:s.done+" / 3",metric:"연료 "+s.fuel.toFixed(1)+"초",
      reading:(s.vy<0?"↓ ":"↑ ")+Math.abs(s.vy).toFixed(1)+" m/s",gauge:[s.fuel/7.68],
      cue:s.wait?"":high?"가운데를 눌러 낙하 속도를 줄이세요":safe?"착륙 가능":level(s)&&drift(s)?
        hint+" "+Math.abs(s.vx).toFixed(1)+" m/s":hint+"  "+Math.abs(x).toFixed(1)+" m",
      hot:high&&!s.wait};
  }
  function build(k){
    const {T,m,main,mesh,box,group,mat,oval,lathe,ring,rod,cylinder,v,range,instances}=k;
    const legs=[],craft=group(main),hull=group(craft);
    const foil=mat(0xd5902d,.47,.31,{bumpMap:k.texture(regolithMap),bumpScale:.079});
    const pearl=mat(0xe8ebef,.29,.38),black=mat(0x0a1524,.228,.248);
    const gold=new T.MeshBasicMaterial({color:k.color(0xffbc58)});
    const ice=new T.MeshBasicMaterial({color:k.color(0x80fffa)});
    cylinder(hull,foil,0,-.407,0,1.011,.871,1.116,8);
    cylinder(hull,m.iron,0,-.88,0,1.137,.104,1.155,8);
    cylinder(hull,m.steel,0,.012,0,1.122,.143,1.099,8);
    const pod=group(hull,0,.081,0);
    cylinder(pod,pearl,0,.626,0,.747,1.251,.924,8);
    cylinder(pod,m.iron,0,1.375,0,.554,.306,.766,8);
    cylinder(pod,m.steel,0,1.586,0,.452,.141,.552,16);
    for(const d of [-1,1]){
      const eye=group(pod,d*.324,.769,.724);eye.rotation.y=d*Math.PI/8;eye.rotation.x=-.139;
      box(eye,m.iron,0,0,0,.56,.664,.173,.051);
      box(eye,black,0,0,.052,.507,.583,.149,.047);
      box(eye,ice,0,-.201,.139,.331,.023,.013);
      const tank=group(pod,d*.911,.526,-.209);
      cylinder(tank,m.steel,0,0,0,.312,.611);
      for(const h of [-1,1]){
        oval(tank,pearl,0,h*.299,0,.309,.267,.309);
        ring(tank,m.iron,0,h*.263,0,.314,.032);
      }
      cylinder(pod,m.steel,d*.589,1.684,-.081,.026,1);
      oval(pod,d<0?gold:ice,d*.589,2.193,-.081,.049);
    }
    for(let n=0;n<6;n++)box(hull,m.iron,0,-.634+.121*n,1.104,.33,.038,.062);
    for(const d of [-1,1])rod(hull,m.cream,[d*.192,-.773,1.124],[d*.192,.136,1.068],.028);
    rod(hull,m.steel,[.513,1.412,-.257],[.826,2.081,-.168],.044);
    const receiver=group(hull,.848,2.096,-.163);receiver.rotation.z=-1.019;
    lathe(receiver,pearl,0,0,0,[[0,0],[.25,.041],[.47,.172],[.469,.144],[.259,.012],[0,-.036]]);
    cylinder(receiver,m.iron,0,.173,0,.027,.385);
    oval(receiver,foil,0,.361,0,.076);
    for(let n=0;n<4;n++){
      const sector=group(hull);sector.rotation.y=n*Math.PI/2+.732;
      rod(sector,m.steel,[.827,.081,0],[2.08,-1.676,0],.086);
      for(const d of [-1,1])rod(sector,foil,[.673,-.61,d*.653],[1.834,-1.343,0],.049);
      rod(sector,m.iron,[1.626,-1.052,0],[1.883,-1.416,0],.114);
      const foot=group(sector,2.087,-1.721,0);
      cylinder(foot,foil,0,0,0,.294,.117,.354,12);
      legs.push(foot);
    }
    lathe(hull,m.iron,0,-.832,0,[[.28,0],[.309,-.167],[.529,-.592],[.465,-.59],[.211,-.174]]);
    ring(hull,m.steel,0,-1.388,0,.495,.037);
    const nozzle=group(hull,0,-1.361,0);
    const flare=starGlow(k);
    const plume=mat(0x60acff,.01,.15,{emissive:k.color(0x338dff),transparent:true,opacity:.746,depthWrite:false,blending:T.AdditiveBlending});
    cylinder(nozzle,plume,0,-1.372,0,.479,2.82,.017);
    oval(nozzle,ice,0,-.482,0,.298,.861,.298);
    flare(nozzle,0x388cff,4.842).position.y=-.553;
    const fire=new T.PointLight(0x538eff,3.2,6.3);hull.add(fire);
    fire.position.copy(nozzle.position);
    const deck=group(main);
    cylinder(deck,m.iron,0,-.443,0,1,.781,1.052,20);
    cylinder(deck,m.steel,0,-.083,0,.986,.134,.986,20);
    ring(deck,ice,0,.009,0,.86,.021);
    for(let n=0;n<20;n++){
      const a=n*Math.PI/10;
      const dot=group(deck,.942*Math.cos(a),.003,.942*Math.sin(a));
      box(dot,n%2?black:gold,0,0,0,.09,.031,.129).rotation.y=-a;
    }
    for(const d of [-1,1]){
      const pole=group(deck,d*.965,.07,0);
      cylinder(pole,m.iron,0,.395,0,.022,.931);
      cylinder(pole,ice,0,.912,0,.03,.219);
      flare(pole,0x40fff6,.919).position.y=1;
    }
    const stone=k.texture(regolithMap);stone.repeat.set(19,11);
    const ground=new T.PlaneGeometry(262,154,208,154);
    ground.rotateX(-Math.PI/2);
    const attr=ground.attributes.position;
    const pits=[];
    for(let j=0;j<64;j++)pits.push([range(-53,53),range(-48,11),range(.84,6.12)]);
    function terrain(x,z){
      const far=clamp((Math.abs(z)-3)/18);
      let pit=0;
      for(const [px,pz,r] of pits){
        if(Math.abs(x-px)>r*1.45||Math.abs(z-pz)>r*1.45)continue;
        const d=Math.hypot(x-px,z-pz)/r;
        if(d<1.41)pit+=r*(.117*Math.exp(-25*(d-.93)**2)-.2*clamp(1-d*d));
      }
      return -.49+pit*clamp((Math.abs(z)-4)*.36)+far*(1.5+2.4*Math.cos(x*.163+z*.179)+1.293*Math.cos(z*.246-x*.137)+.43*Math.cos(x*.81-z*.124));
    }
    for(let n=0;n<attr.count;n++)attr.setY(n,terrain(attr.getX(n),attr.getZ(n))+range(-.121,.079));
    ground.computeVertexNormals();
    mesh(main,k.haze(mat(0xb5bed1,.057,.982,{map:stone,bumpMap:stone,bumpScale:.135})),ground);
    const gravel=[];
    for(let j=0;j<967;j++){
      const x=range(-77,77),z=range(-76,9);
      if(Math.abs(z)<5&&Math.abs(x)<18)continue;
      const a=.057+Math.pow(range(0,1),3)*.932;
      gravel.push([x,terrain(x,z),-z,1.227*a,a*range(.37,.92),a,k.color(0x666d7b).multiplyScalar(range(.364,1.071)),x,z]);
    }
    const basalt=new T.DodecahedronGeometry(1,1),points=basalt.attributes.position;
    for(let j=0;j<points.count;j++){
      const q=v().fromBufferAttribute(points,j),r=.84+.19*Math.sin(q.x*7+q.y*4+q.z*3.1);
      points.setXYZ(j,q.x*r,q.y*r,q.z*r);
    }
    basalt.computeVertexNormals();
    instances(basalt,k.haze(new T.MeshLambertMaterial({flatShading:true,map:k.texture(regolithMap)})),gravel,true);
    const base=group(main,-19,0,-11);
    for(let j=0;j<3;j++){
      const hut=group(base,j*4.61,0,j*-1.816);
      cylinder(hut,pearl,0,.713,0,1.61,2.217);
      oval(hut,pearl,0,1.777,0,1.609,.853,1.609);
      ring(hut,m.iron,0,1.759,0,1.609,.099);
      ring(hut,gold,0,1.388,0,1.618,.053);
    }
    const antenna=group(main,16,0,-7.1);
    for(const d of [-1,1]){
      rod(antenna,m.steel,[d*1.8,-2,0],[0,4,0],.089);
      rod(antenna,m.steel,[0,-1.3,d*1.24],[0,4,0],.105);
    }
    cylinder(antenna,m.iron,0,2,0,.127,7);
    const dish=group(antenna,0,5.14,0);dish.rotation.z=.903;
    lathe(dish,pearl,0,0,0,[[0,0],[1.7,.158],[2.85,.813],[2.82,.689],[1.73,.066],[0,-.31]]);
    cylinder(dish,m.steel,0,.904,0,.072,1.91);
    oval(dish,ice,0,1.842,0,.102);
    const trace=group(main);
    const beam=new T.MeshBasicMaterial({color:0xffde56,opacity:.804,transparent:true,depthWrite:false});
    for(let j=0;j<24;j++)box(trace,beam,0,1+j*1.77,0,.064,.739,.064);
    const target=ring(main,ice,0,.11,.025,1.584,.042);
    const shadow=k.contact(main,0,0,0,6,4,.721);
    const dust=[],cloud=new T.BufferGeometry();
    for(let j=0;j<86;j++)dust.push([range(0,Math.PI*2),range(0,1),range(0,1)]);
    const motes=new T.BufferAttribute(new Float32Array(dust.length*3),3);
    cloud.setAttribute("position",motes);
    const regolith=new T.Points(cloud,new T.PointsMaterial({size:.091,transparent:true,color:0xd5dcec,opacity:.839}));
    regolith.frustumCulled=false;main.add(regolith);
    k.sun.intensity=2.26;k.skyLight.intensity=.357;k.rim.intensity=.229;
    return(s,time)=>{
      const menu=s.mode==="menu",t=k.reduced?0:time;
      const x=menu?0:s.x,y=menu?1.35+.217*Math.sin(t):s.y;
      const pad=menu?0:s.pad;
      deck.position.x=pad;deck.scale.set(s.r,1,s.r);
      craft.position.set(x,y+1.789,0);craft.rotation.z=menu?-.067:-s.angle;
      craft.rotation.y=menu?-.71:-.126;
      const flex=s.wait?.17*Math.sin(clamp((1.96-s.wait)*1.86)*Math.PI):0;
      hull.position.y=-flex;
      for(const foot of legs){foot.position.y=-1.721+flex;foot.rotation.z=s.angle;}
      nozzle.visible=s.thrust||menu;
      fire.intensity=nozzle.visible?3.2:0;
      nozzle.scale.y=Math.min(.966+.083*Math.sin(t*63),(y+.44)/2.831);
      const h=.237+clamp(y/12)*.41;
      shadow.position.set(x,.012,0);shadow.material.opacity=.733-.583*clamp(y/13);
      trace.visible=!menu&&y>1;trace.position.x=x;trace.scale.y=y/42;
      beam.color.copy(level(s)?ice.color:gold.color);
      target.visible=!menu&&y>1;target.position.x=x;target.material=level(s)?ice:gold;
      regolith.visible=!k.reduced&&nozzle.visible&&y<4.05;
      if(regolith.visible){
        dust.forEach(([a,i,n],j)=>{
          const u=(t*1.441+i)%1,r=.46+u*(2.416+n*1.731);
          motes.setXYZ(j,x+r*Math.cos(a),u*(1-u)*4*n+.14,Math.sin(a)*r);
        });
        motes.needsUpdate=true;
      }
      if(menu)k.look(v(.91,4.36,k.portrait?15.57:9.234),v(.19,3.37,0),0,42);
      else{
        const aspect=k.camera.aspect;
        const dist=Math.max(17.1,(s.y+7.71)*1.763,(Math.abs(x-pad)+12.513)/(aspect*.719));
        const centre=lerp(pad,x,.566),aim=y*.48+2.339;
        k.look(v(centre+1.936,aim+dist*h*.424,dist),v(centre,aim,0),0,43);
      }
      if(s.wait)k.burst(s,craft.position,.891);
    };
  }
  function flat(c,s){
    c.scale(.549,.542);c.translate(0,11);
    c.fillStyle="#52ffe2";c.fillRect(s.pad-s.r,0,2*s.r,.539);
    c.translate(s.x,-s.y-1.8);c.rotate(s.angle);c.fillStyle="#eff5fc";c.fillRect(-1.2,-1.25,2.4,2.83);
    if(s.thrust){c.fillStyle="#75d6ff";c.fillRect(-.33,1.58,.66,2);}
  }
  return {init,prepare:"오른쪽을 짧게 눌러 착륙대 쪽으로 가세요",step,hud,build,flat,night:true,shadows:36,limit:58,mist:[0x888caa,46,115],
    summary:s=>"세 곳 모두 연착륙 · 마지막 연료 "+s.fuel.toFixed(1)+"초"};
})();
if(typeof module!=="undefined")module.exports=game;
