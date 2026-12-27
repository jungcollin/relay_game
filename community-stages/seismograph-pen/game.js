"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const lengths=[5.192,6.38,7.944];
  const init=()=>({pressure:.444,target:.444,goal:.5,span:.168,spring:.673,angle:0,
    until:3.668,age:0,ink:0,lift:0,quality:0,wind:0,turns:0,trace:[],height:0,writing:true});
  function event(s,i,type){
    if(type==="move"&&i.drag)s.target=clamp(.5+(.5-i.y)*1.769);
    if(!(type==="down"&&i.key||type==="up"&&!i.key&&!i.drag&&i.hold<.25)||s.cooldown)return;
    s.spring=clamp(s.spring+.277);s.turns++;s.wind=1;
    s.feedback="switch";s.cooldown=.214;
  }
  function step(s,i,dt){
    s.target=clamp(s.target-i.ay*dt*.786);
    s.pressure=approach(s.pressure,s.target,10.429);
    s.wind=Math.max(0,s.wind-dt*3.277);
    s.until=Math.max(0,s.until-dt);
    const active=!s.until;
    if(active)s.age+=dt;
    const t=s.elapsed,a=s.age,duration=lengths[s.done];
    const force=active?(.516+.212*s.done)*(.57+.48*Math.sin(a/duration*Math.PI)):.081;
    s.goal=.481+.216*Math.sin(t*1.067)+.084*Math.sin(t*1.774+1.684)-.103*(s.spring-.45);
    s.span=active?.177-.021*s.done:.226;
    const dr=s.pressure-s.goal;
    s.spring=clamp(s.spring-dt*(.041+.017*s.spring+.044*force));
    s.angle+=dt*(.116+.76*s.spring);
    s.height=force*(.589*Math.sin(19.223*t)+.234*Math.sin(36.673*t)+.188*Math.cos(7.113*t));
    s.lift=clamp(s.lift+dt*((dr< -s.span||s.spring<.107)?active?.724:.383:-.861));
    s.ink=clamp(s.ink+dt*((dr>s.span||s.spring>.866)?active?.817:.376:-.921));
    s.writing=Math.abs(dr)<=s.span&&inside(s.spring,[.163,.865]);
    if(s.writing&&active)s.quality+=dt;
    if(s.trace.length===0||s.angle-s.trace.at(-1)[0]>.012){
      s.trace.push([s.angle,s.height,s.writing]);
      if(s.trace.length>545)s.trace.shift();
    }
    if(s.lift>=1)return fail(s,s.spring<.107?"기록지가 멈췄어요":"펜이 종이에서 들렸어요");
    if(s.ink>=1)return fail(s,"잉크가 끊겼어요");
    if(s.age>=duration){
      const percent=Math.min(100,Math.round(s.quality/duration*100));
      if(percent<68){
        s.miss++;tell(s,"기록 "+percent+"% · 재측정","miss",1.386);
      }else{
        s.score+=percent*31;s.done++;
        if(s.done===3){s.score+=Math.round((48-t)*64);return win(s);}
        tell(s,"기록 "+percent+"%","ok",1.28);
      }
      s.until=2.273+s.done*.643;s.quality=0;s.age=0;
    }
  }
  function hud(s){
    const coverage=s.age?Math.min(100,Math.round(100*s.quality/s.age)):0;
    const label=s.until?"초록 칸 유지 · 진동까지 "+Math.ceil(s.until)+"초":"기록률 "+coverage+"%";
    const dr=s.pressure-s.goal,hot=Math.abs(dr)>s.span||s.spring<.276||s.spring>.841;
    const cue=s.spring<.276?"탭해 태엽 감기":s.spring>.841?"태엽 과속":dr< -s.span?"↑ 위로 끌어 압력 높이기":dr>s.span?"↓ 아래로 끌어 압력 줄이기":label;
    return {label:"지진파",count:s.done+" / 3",metric:"펜 압력",reading:"태엽 "+Math.round(s.spring*100)+"%",
      cue:s.lift>.561&&s.spring>.275&&dr<0?"펜이 떴어요 · 위로 끌기":s.ink>.561&&s.spring<.84&&dr>0?"잉크가 끊겨요 · 아래로 끌기":cue,hot,gauge:[s.pressure,s.goal-s.span,s.goal+s.span]};
  }
  function build(k){
    const {T,m,mat,main,v,box,cylinder,ring,group,mesh,rod,oval}=k;
    const walnut=k.timber(0x753b26),blue=mat(0x152931,.471,.347);
    const ivory=mat(0xf8dfb6,.14,.518),brass=k.metal(0xeea850,.284);
    const lit=c=>new T.MeshBasicMaterial({color:c});
    const warm=lit(0xffcf62),safe=lit(0x6bf1c0),alert=lit(0xff492b);
    const table=group();
    box(main,walnut,0,-.41,0,14,.258,9.417);
    box(table,m.walnut,0,-.127,0,5.319,.251,3.469,.064);
    box(table,brass,0,.027,0,5.18,.057,3.364,.024);
    box(table,blue,0,.079,0,5.081,.063,3.261,.022);
    for(const d of [-1,1])for(const e of [-1,1]){
      cylinder(table,brass,2.281*d,.127,e*1.377,.097,.088,.088,8);
      box(table,m.iron,2.281*d,.174,e*1.377,.121,.008,.02);
    }
    const drum=group(table,-.331,1.537,-.03);
    const r=1.058;
    const sheet=document.createElement("canvas");
    sheet.width=1536;sheet.height=512;
    const c=sheet.getContext("2d");
    const texture=new T.CanvasTexture(sheet);texture.encoding=T.sRGBEncoding;
    texture.anisotropy=4;
    const paper=mat(0xffffff,.024,.886,{map:texture,bumpMap:m.leather.bumpMap,bumpScale:.006});
    mesh(drum,paper,new T.CylinderGeometry(r,r,2.017,112,1,true));
    for(const d of [-1,1]){
      cylinder(drum,blue,0,d*1.101,0,1.13,.182,1.127,63);
      cylinder(drum,brass,0,d*1.206,0,1.079,.042,1.079,62);
      ring(drum,brass,0,d*.999,0,1.06,.029);
      ring(drum,brass,0,d*1.148,0,1.129,.013);
      cylinder(drum,blue,0,d*1.293,0,.74,.158);
      for(let j=0;j<32;j++){
        const a=j*Math.PI/16;
        box(drum,j%4?m.brass:ivory,1.131*Math.sin(a),d*1.086,1.131*Math.cos(a),.019,j%4?.062:.103,.018).rotation.y=a;
      }
    }
    const drive=cogwheel(k,drum,.888,36,brass,.081);drive.position.y=1.428;
    const pinion=cogwheel(k,table,.444,18,m.bronze);
    pinion.position.set(-1.663,2.965,-.03);
    cylinder(table,brass,-1.663,1.641,-.03,.113,3.017);
    cylinder(table,m.iron,-1.663,.248,-.03,.269,.274);
    const key=group(pinion,0,.219,0);
    rod(key,m.brass,[-.332,0,0],[.332,0,0],.064);
    for(const d of [-1,1]){
      ring(key,brass,d*.219,.097,0,.16,.049).rotation.x=0;
      cylinder(drum,m.iron,0,d*1.519,0,.179,.189,.197,9);
    }
    const pivot=group(table,1.66,1.531,1.04);
    cylinder(table,m.brass,1.66,.851,1.04,.108,1.569);
    cylinder(table,m.iron,1.66,.26,1.04,.293,.266);
    cylinder(pivot,m.brass,0,0,0,.193,.281).rotation.x=1.571;
    const arm=group(pivot);
    box(arm,blue,-.556,0,0,2.374,.147,.178,.011);
    box(arm,m.brass,-.556,.077,0,2.324,.022,.153);
    cylinder(arm,brass,.521,0,0,.233,.342).rotation.z=1.571;
    const pen=group(table);
    cylinder(pen,m.ruby,.166,0,0,.065,.338,.137).rotation.z=1.571;
    cylinder(pen,m.iron,.04,0,0,.025,.107,.037).rotation.z=1.571;
    const nib=oval(pen,blue,0,0,0,.042);
    const hinge=rod(arm,m.steel,[-1.521,0,0],[-1.883,0,0],.068);
    const dial=group(table,1.625,2.073,-.188);
    cylinder(table,blue,1.625,1.05,-.188,.081,1.84);
    cylinder(dial,brass,0,0,0,.593,.198,.626,46).rotation.x=1.571;
    cylinder(dial,ivory,0,0,.112,.516,.031,.516,46).rotation.x=1.571;
    for(let j=-12;j<=12;j++){
      const a=j*.187;
      box(dial,j< -6||j>7?m.ruby:blue,.424*Math.sin(a),.424*Math.cos(a),.136,
        .018,j%3?.076:.127,.011).rotation.z=-a;
    }
    const needle=group(dial,0,0,.151);
    box(needle,m.ruby,0,.116,0,.038,.568,.023);
    cylinder(needle,m.iron,0,0,0,.059,.051).rotation.x=1.571;
    const lamp=oval(table,safe,1.653,.417,.272,.121);
    const lantern=new T.PointLight(0xffba5e,1.173,5.397);
    main.add(lantern);lantern.position.set(-2.32,3.891,2.199);
    function paint(s,menu){
      c.fillStyle="#f5e6c6";c.fillRect(0,0,1536,512);
      for(let j=0;j<97;j++){
        c.fillStyle=j%4?"#decda9":"#c59e7a";
        c.fillRect(j*16,0,1.44,512);c.fillRect(0,j*16,1536,1.44);
      }
      c.fillStyle="#b9684b";c.fillRect(0,255,1536,2);
      c.strokeStyle="#24263b";c.lineWidth=4.2;
      c.beginPath();
      if(menu){
        for(let x=0;x<1536;x+=2)c.lineTo(x,256+Math.sin(x*.082)*Math.sin(x*.354)*108+13*Math.cos(x*.679));
      }else{
        let last=0;
        for(const [angle,h,write] of s.trace){
          const x=angle/(2*Math.PI)%1*1536,y=256-h*218;
          if(!write||x<last)c.moveTo(x,y);
          else c.lineTo(x,y);
          last=x;
        }
      }
      c.stroke();texture.needsUpdate=true;
    }
    let marked=-1;
    return (s,t,i,ending)=>{
      const menu=s.mode==="menu";
      if(menu?marked!==-2:marked!==s.angle){
        paint(s,menu);marked=menu?-2:s.angle;
      }
      const roll=menu?.813+.121*t:s.angle;
      drum.rotation.y=-roll;pinion.rotation.y=2*roll+Math.PI/18;
      key.rotation.x=s.wind*.634;
      needle.rotation.z=(.5-s.spring)*4.454;
      const a=menu?.064*Math.sin(5*t):s.height*.858;
      const lift=menu?0:Math.max(0,s.goal-s.pressure-s.span);
      pen.position.set(-.331,1.537+a,1.04+lift*.756);
      nib.material=lift>.069?m.ruby:blue;
      arm.rotation.z=-Math.atan2(a,1.99);
      hinge.scale.y=1+a*a*.74;
      lamp.material=s.writing?safe:s.spring<.149?warm:alert;
      if(!k.reduced)table.position.x=s.height*.031;
      if(menu)k.look(v(-3.144,2.986,4.69),v(-.19,1.51,0),0,k.portrait?78:43);
      else if(k.portrait)k.look(v(.879,2.466,6.498),v(.045,1.721,.214),0,81);
      else k.look(v(.638,2.432,5.473),v(.014,1.569,.128),0,46);
      k.burst(s,v(-.352,1.486,1.174),.312);
    };
  }
  function flat(c,s){
    c.fillStyle="#efe3bc";c.fillRect(-9,-4,18,8);
    c.beginPath();c.lineWidth=.136;c.strokeStyle="#1d2a48";
    for(const [angle,h,on] of s.trace){
      const x=7-(s.angle-angle)*4.337;
      if(x< -9)continue;
      if(on)c.lineTo(x,-h*3.177);else c.moveTo(x,-h*3.177);
    }
    c.stroke();
    c.fillStyle="#ab4227";c.fillRect(7,-s.height*3.177-.146,3,.292);
  }
  return {init,event,step,hud,build,flat,night:true,limit:48,shadows:4.1,summary:s=>"지진파 "+s.done+"/3 · 태엽 "+s.turns+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
