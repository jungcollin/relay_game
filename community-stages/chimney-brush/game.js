"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const ledges=[0,-1.976,.33,2.477,-.451,-2.51,.35,2.588,-.318,-2.59,.268,2.466,-.302,-2.589,.287,2.414];
  const ash=[2,4,6,7,9,10,12,13,14];
  const stepY=1.731;
  const pos=(j,t)=>ledges[j]+(j>=6&&j%3===1?.462*Math.sin(j*.88+t*1.912):0);
  const width=j=>j===0?1.721:j===15?1.148:1.129-j*.015;
  const sooty=(j,t)=>pos(j,t)+.557*Math.cos(t*2.671+j*1.283);
  function init(){
    return {x:0,y:0,vx:0,vy:0,facing:-1,air:false,age:0,brush:0,guard:0,
      sweeping:false,dust:[],cleared:0,offset:0,drop:false};
  }
  function event(s,i,type){
    if(s.air||s.cooldown||s.drop)return;
    let d=0;
    if(type==="key"&&i.ax)d=i.ax;
    if(type==="down"&&(i.choice===0||i.choice===2))d=i.choice-1;
    if(type==="up"&&i.choice<0&&!i.key&&i.hold<.24)d=i.x<.5?-1:1;
    if(d){
      s.facing=d;s.vy=8.343;s.vx=d*4.576;s.air=true;s.age=0;s.feedback="slide";
      s.guard=s.brush>=.97?1:0;s.brush=0;
    }
  }
  function step(s,i,dt){
    const j=s.done+1;
    s.sweeping=!s.air&&i.held&&(i.choice===1||i.choice<0&&i.hold>.174);
    if(!s.air){
      s.x=pos(s.done,s.elapsed)+s.offset;
      const b=s.brush;
      s.brush=clamp(s.brush+(s.sweeping?2.169:-.012)*dt);
      if(s.brush>.97&&b<=.97)s.feedback="switch";
      return;
    }
    s.age+=dt;
    const held=i.held&&i.choice===s.facing+1||i.ax===s.facing;
    s.vx=approach(s.vx,s.facing*(held?4.576:1.754),5.971);
    s.x+=s.vx*dt;s.vy-=14.647*dt;s.y+=s.vy*dt;
    s.guard=Math.max(0,s.guard-.868*dt);
    if(ash.includes(j)&&!s.dust.includes(j)&&Math.abs(s.x-sooty(j,s.elapsed))<.978&&Math.abs(s.y-j*stepY)<1.075){
      s.dust.push(j);
      if(s.guard>0){
        s.cleared++;s.score+=194;tell(s,"그을음 제거","ok",.528);
      }else{
        if(++s.miss===3)return fail(s,"세 번째 그을음에 숨이 막혔어요");
        tell(s,"그을음 "+s.miss+"/3","miss",.681);
      }
    }
    if(s.vy<0&&s.y<=stepY*j&&!s.drop){
      s.offset=s.x-pos(j,s.elapsed);
      if(Math.abs(s.offset)>width(j)){
        s.drop=true;
      }else{
        s.score+=422+Math.round((1-Math.abs(s.offset)/width(j))*116);
        s.y=j*stepY;s.done=j;s.air=false;s.cooldown=.184;s.vy=s.vx=0;
        s.feedback="hit";
        if(j===15){s.score+=Math.round((46-s.elapsed)*46);return win(s);}
      }
    }
    if(s.y<stepY*s.done-.327)return fail(s,"다음 발판을 벗어나 추락했어요");
  }
  function hud(s){
    const j=Math.min(15,s.done+1),dx=pos(j,s.elapsed)-s.x;
    const cue=s.air?"놓으면 감속":ash.includes(j)&&s.brush<.97?"그을음 · 솔질 꾹 누르기":
      (dx<0?"‘↖ 점프’":"‘점프 ↗’")+(Math.abs(dx)>2.543?" 길게 누르기":" 짧게 누르기");
    return {label:"발판",count:s.done+"/15",metric:s.brush>=.97?"솔 준비 완료":"솔질",reading:"그을음 "+s.miss+"/3",cue,
      gauge:[s.air?s.guard:s.brush,.97,1],hot:s.miss===2||s.drop,active:s.sweeping?1:s.air?s.facing+1:-1};
  }
  function build(k){
    const {T,v,m,main,mat,group,box,cylinder,mesh,ring,rod}=k;
    const map=k.texture(sootbrickMap);map.repeat.set(6.331,12.817);
    const brick=mat(0xb99987,.103,.684,{map,bumpMap:map,bumpScale:.035,side:T.DoubleSide});
    const shaft=mesh(main,brick,new T.CylinderGeometry(4.823,4.823,40,36,1,true,Math.PI*.337,Math.PI*1.326),0,7.472,2.453);
    shaft.castShadow=false;
    const iron=k.metal(0x4e4543,.383),copper=mat(0xca7237,.386,.501);
    const brass=new T.MeshBasicMaterial({color:0xffc138});
    const cold=new T.MeshBasicMaterial({color:0x95f1ff});
    const white=mat(0xede9d7);
    for(let h=-1;h<30;h+=3.462){
      const rail=ring(main,iron,0,h,2.453,4.693,.071,Math.PI*1.321);
      rail.rotation.z=Math.PI*.841;
      for(const d of [-1,1]){
        const p=group(main,d*4.117,h+.234,.031);
        cylinder(p,iron,0,.139,0,.132,3.49);
        cylinder(p,copper,0,0,0,.188,.121);
        cylinder(p,copper,0,.817,0,.188,.112);
        for(const y of [.128,.614])box(p,iron,0,y,.156,.113,.097,.524);
        cylinder(p,brass,0,.367,.427,.138,.39);
        cylinder(p,iron,0,.573,.427,.179,.051);
      }
    }
    const shelves=ledges.map((x,j)=>{
      const r=width(j),g=group(main,x,stepY*j,0);
      box(g,k.timber(0x8f5130),0,-.143,0,r*2,.271,1.384,.039);
      box(g,m.coal,0,-.154,.699,r*2,.256,.081);
      const guide=box(g,brass,0,-.081,.752,r*1.99,.096,.026);
      for(const d of [-1,1]){
        const u=d*r*.748;
        box(g,iron,u,-.141,0,.124,.291,1.397);
        box(g,iron,u,-.238,-1.406,.121,.103,2.52);
        rod(g,iron,[u,-.76,-1.769],[u,-.243,.514],.058);
        cylinder(g,m.steel,u,-.154,.786,.051,.074,.052,6).rotation.x=1.571;
      }
      return {g,guide};
    });
    const clouds=ash.map(j=>{
      const root=group(main);
      const particles=[];
      for(let n=0;n<29;n++){
        const a=n*2.399,r=k.range(.125,.633);
        particles.push([r*Math.cos(a),r*.771*Math.sin(a),k.range(-.308,.068),.261,.216,.193,
          [0x181918,0x342c31,0x524547][n%3],a]);
      }
      const batch=k.instances(new T.IcosahedronGeometry(1,0),mat(0xffffff),particles);
      root.add(batch);
      const alert=group(root,0,0,.526);
      box(alert,brass,0,.071,0,.073,.273,.079);
      box(alert,brass,0,-.164,0,.073,.079,.079);
      return {root,j,batch};
    });
    const climber=competitor(k,{kit:0x2386a7,trim:0xffcc42,skin:0x8a5433,helmet:true,winter:true});
    climber.root.scale.setScalar(.818);
    const brush=group();
    cylinder(brush,m.wood,0,.221,0,.022,.809);
    for(let i=0;i<5;i++)cylinder(brush,i===0?copper:iron,0,.583+i*.038,0,.174,.036,.202,11);
    for(let i=0;i<21;i++){
      const a=i*Math.PI*2/21;
      rod(brush,m.coal,[.113*Math.sin(a),.654,.113*Math.cos(a)],
        [.248*Math.sin(a),.667+.057*Math.sin(i),.248*Math.cos(a)],.021);
    }
    const beam=new T.PointLight(0xff994f,2.918,8.27);
    main.add(beam);
    const glow=ring(brush,cold,0,.684,0,.266,.014);
    const fin=group(main,ledges[15],stepY*15,0);
    cylinder(fin,iron,.785,.611,0,.042,1.43);
    box(fin,white,.486,1.254,0,.564,.34,.053);
    for(let a=0;a<4;a++)for(let b=0;b<2;b++)
      if((a+b)%2)box(fin,m.coal,.276+a*.141,1.168+.173*b,.039,.14,.169,.023);
    return (s,t)=>{
      const menu=s.mode==="menu",air=s.air&&!menu,side=s.facing;
      const h=air?.797:.818-.119*s.cooldown;
      const spin=s.sweeping||s.guard>0;
      const swing=spin?Math.cos(t*19.674):.057*Math.sin(t*4.7);
      const x=menu?-.513:s.x;
      climber.root.position.set(x,s.y,.063);
      climber.root.rotation.y=menu?-1.126:side>0?-.461:-2.68;
      const front=side>0?1:0;
      const armsAt=[[.183,.068,-.261],[.151,.079,.279]];
      armsAt[front]=[.501,.354+.251*swing,side*.275];
      climber.pose({h,lean:air?.289:.124,armsAt,
        legsAt:air?[[.444,-.349,-.126],[-.393,-.621,.134,-.714]]:[[.161,.086-h,-.149],[-.139,.086-h,.136]]});
      brush.position.copy(climber.grip(front));
      brush.rotation.z=-side*(.272+1.051*swing);
      brush.rotation.y=t*5.98;
      glow.visible=spin||s.brush>.97;
      shelves.forEach(({g,guide},j)=>{
        g.position.x=pos(j,s.elapsed);
        g.visible=j>=s.done-4&&j<=s.done+6;
        guide.material=j===s.done+1?brass:j===s.done?cold:iron;
      });
      for(const {j,root,batch} of clouds){
        root.visible=!s.dust.includes(j)&&j>=s.done&&j<s.done+6;
        root.position.set(sooty(j,s.elapsed),j*stepY+.634+.087*Math.cos(t*5),-.04);
        batch.rotation.z=t*.98;
      }
      beam.position.set(x+.721,s.y+1.429,2.841);
      if(menu)k.look(v(1.699,1.164,3.301),v(-.439,.971,0),0,k.portrait?68:45);
      else{
        const y=s.done*stepY+2.274+(s.air?Math.max(0,s.y-s.done*stepY)*.431:0);
        k.look(v(0,y-1.592,k.portrait?Math.max(11.984,5.489/k.camera.aspect):8.128),v(0,y,0),0,k.portrait?75:57);
      }
      k.burst(s,brush.position,.313);
    };
  }
  function flat(c,s){
    c.scale(1.147,1.147);c.translate(0,s.done*stepY+2.164);
    for(let j=0;j<ledges.length;j++){
      c.fillStyle=j===s.done+1?"#ffd23d":"#958175";c.fillRect(pos(j,s.elapsed)-width(j),-j*stepY,width(j)*2,.253);
      if(ash.includes(j)&&!s.dust.includes(j)){
        c.fillStyle="#211a1a";c.beginPath();c.arc(sooty(j,s.elapsed),-j*stepY-.636,.589,0,Math.PI*2);c.fill();
      }
    }
    c.fillStyle=s.guard?"#73eeff":"#ff5d31";c.fillRect(s.x-.27,-s.y-1.061,.54,1.061);
  }
  return {init,step,event,hud,build,flat,choices:["↖ 점프","솔질","점프 ↗"],limit:46,sun:0xffc487,shadows:7,
    mist:[0x574e49,18,39],summary:s=>"발판 "+s.done+"곳 · 그을음 제거 "+s.cleared+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
