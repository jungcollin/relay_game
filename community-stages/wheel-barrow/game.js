"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const joints=[[5.6,.926],[11.2,-1.061],[16.8,1.173],[20.4,-.883]];
  function init(){
    return {z:0,speed:0,roll:0,spin:0,slip:0,tilt:0,passed:0,steady:0,hump:0,fall:0};
  }
  function step(s,i,dt){
    s.speed=approach(s.speed,i.held?1.237:0,i.held?3.43:6.512);
    s.z+=s.speed*dt;
    const aim=i.key?i.ax*.672:clamp((i.x-.5)*3.119,-1,1);
    s.tilt=approach(s.tilt,i.held?aim:0,8.137);
    const sway=.42*Math.sin(s.z*2.275)+.519*Math.cos(s.z*1.116);
    const walking=i.held&&s.speed>.321;
    s.spin+=dt*(s.tilt*4.749+sway*s.speed+s.slip*2.338);
    s.spin-=dt*(s.roll*(walking?.894:21.147)+s.spin*(walking?1.72:9.826));
    s.roll+=s.spin*dt;
    const risk=Math.abs(s.roll)>.312;
    s.slip=clamp(s.slip+dt*(risk&&walking?s.roll*1.013:-s.slip*(walking?1.478:4.1)),-.3,.3);
    s.hump=Math.max(0,s.hump-2.35*dt);
    const joint=joints[s.passed];
    if(joint&&s.z>=joint[0]){
      s.spin+=joint[1]*(.57+.348*s.speed);
      s.hump=1;s.passed++;s.feedback="slide";s.impact=1;
    }
    if(Math.abs(s.roll)>.738){s.fall=Math.sign(s.roll);return fail(s,"수레가 옆으로 넘어졌어요");}
    if(Math.abs(s.slip)>.259){s.fall=Math.sign(s.slip);return fail(s,"벽돌이 떨어졌어요");}
    if(Math.abs(s.roll)<.146)s.steady+=s.speed*dt;
    s.done=Math.min(24,Math.floor(s.z));
    s.score=Math.round(s.z*144+s.steady*213);
    if(s.z>=24){
      s.score+=Math.round(143*(36-s.elapsed));win(s);
    }
  }
  function hud(s,i){
    const j=joints[s.passed],danger=Math.abs(s.roll)>.274;
    const cue=!i.held?"중앙을 눌러 전진":danger?(s.roll<0?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기"):
      j&&j[0]-s.z<1.83?(j[1]<0?"오른쪽 턱":"왼쪽 턱"):"균형 유지";
    return {label:"비계까지",count:Math.max(0,Math.ceil(24-s.z))+" m",metric:"기울기",
      gauge:[clamp(.5+s.roll*.82),.282,.718],reading:"턱 "+s.passed+"/4",cue,hot:danger};
  }
  function build(k){
    k.scene.onAfterRender=prepareCourse;
    const {T,box,group,mat,m,rod,point,oval,ring,cylinder,main,range}=k;
    const river=swells(k,{hue:0x1c6272,chop:.103,pace:.649});
    const planks=[],piles=[],brickwork=[],deck=4.653;
    wharfRow(k,.127,-36,11,-22);
    const pine=k.haze(k.timber(0xffffff)),steel=k.haze(k.metal(0x8999ac));
    const plank=(x,y,z,w,h,d,t,a=0,b=0)=>planks.push([x,y+deck,z,w,h,d,t,a,b]);
    for(let j=-9;j<=42;j++){
      const z=j*.667,wide=z<1||z>=23.5;
      plank(0,-.094,z,wide?5.27:1.229,.176,.657,j%2?0x945634:0xaf7041);
      for(const d of [-1,1]){
        piles.push([d*.467,deck-.013,z,.028,.021,.028]);
        if(j%3===0){
          const x=d*(wide?2.164:.764);
          piles.push([x,deck*.461,z,.083,deck*1.44,.083]);
          plank(0,-.296,z,2*Math.abs(x)+.25,.264,.248,0x63331f);
          if(!wide&&z<21){
            plank(x,.802,z+1,.074,.101,2.053,0xefa533);
            plank(x,.276,z+1,.052,.07,2.053,0x996543);
          }
        }
      }
    }
    for(const [z,dir] of joints){
      const d=Math.sign(dir);
      plank(0,.032,z,1.213,.094,.283,0x2d2216,0,-d*.064);
      for(let j=0;j<3;j++)plank(-d*(.143+j*.154),.107+.011*j,z,.099,.024,.269,0xffbc28,d*.381);
      plank(-d*.74,.804,z,.124,.135,.481,0xf7430c);
    }
    for(const d of [-1,1]){
      for(let j=-1;j<9;j++){
        const z=j*3.416;
        for(const x of [4.1,5.832]){
          const top=6.68+j*.503;
          piles.push([d*x,top*.5-1,z,.099,top+2,.099]);
          for(let n=0;n<3;n++)plank(d*x,n*2.148-2.099,z,.21,.241,4.041,0x6b3721);
        }
        plank(4.947*d,-1.368,z,2.512,.197,3.24,0xab6229);
        plank(4.973*d,-3.038,z,3.953,.18,.188,0x59331f,0,d*.976);
      }
    }
    for(let j=0;j<=18;j++){
      const x=(j-9)*.786;
      for(let n=0;n<9+(j%3);n++)brickwork.push([x+.386*(n%2),1.247+n*.356,29,.758,.348,1.32,
        [0xb3542d,0x974334,0xc76943][(j+n)%3]]);
    }
    for(let j=0;j<8;j++){
      for(let n=0;n<5;n++)brickwork.push([range(1.927,2.012)*Math.sign(j-3.5),deck+.126+n*.26,24.085+(j%4)*.667,.592,.252,.632,n%2?0xc75222:0x9d401a]);
    }
    k.instances(new T.BoxGeometry(),pine,planks,true);
    k.instances(new T.CylinderGeometry(1,1,1,10),steel,piles,true);
    k.instances(new T.BoxGeometry(),k.haze(k.timber(0xffffff)),brickwork,true);
    const yellow=k.mat(0xf7a312,.335,.432),paint=k.metal(0x207786),gloves=k.timber(0xe1ae58);
    const frame=group(),barrow=group(frame),wheel=cartWheel(k,barrow,0,.27,0,.27);
    const load=group(barrow,0,.544,.569);
    ring(barrow,m.coal,0,.27,0,.218,.062).rotation.set(0,Math.PI/2,0);
    box(barrow,paint,0,.501,.573,.651,.061,.784,.027);
    for(const d of [-1,1]){
      rod(barrow,paint,[.123*d,.273,-.07],[.423*d,.842,1.761],.038);
      box(barrow,paint,d*.361,.652,.576,.053,.33,.923,.017).rotation.z=-d*.264;
      box(barrow,paint,0,.641,.581+d*.426,.779,.351,.046,.015).rotation.x=d*.336;
      box(barrow,m.steel,d*.39,.814,.577,.047,.045,.971);
      box(barrow,m.steel,0,.814,.577+.471*d,.803,.041,.046);
      box(barrow,yellow,0,.731,.582+d*.474,.674,.052,.029).rotation.x=d*.336;
      rod(barrow,m.iron,[.319*d,.517,.715],[.367*d,.147,1.141],.027);
      rod(barrow,m.iron,[.366*d,.609,1.218],[.367*d,.147,1.141],.027);
      rod(barrow,m.coal,[.355*d,.734,1.413],[.426*d,.852,1.777],.051);
    }
    const sleeves=group(barrow);
    for(const d of [-1,1]){
      const hand=group(sleeves,.39*d,.82,1.593);
      hand.rotation.set(-.29,.164*d,.094*d);
      oval(hand,gloves,0,.018,0,.088,.072,.128);
      for(let j=0;j<4;j++)oval(hand,gloves,d*.047,-.028,-.088+j*.043,.055,.074,.028);
      oval(hand,m.leather,-d*.059,-.012,-.037,.038,.058,.083).rotation.y=d*.33;
      cylinder(hand,m.leather,0,.011,.116,.092,.091).rotation.x=1.57;
      rod(hand,m.enamel,[0,.012,.145],[.227*d,-.294,.817],.109);
    }
    const clay=[0xa33b1a,0xcd4a26,0xbd5c38].map(c=>k.timber(c));
    for(let j=0;j<4;j++)for(let n=0;n<6;n++){
      const x=(n%2-.5)*.285,z=(Math.floor(n/2)-1)*.217;
      const p=group(load,x,.052+j*.112,z);
      p.rotation.y=range(-.034,.034);
      box(p,clay[(j+n)%3],0,0,0,.281,.108,.208,.009);
      if(j===3)for(let u=-1;u<=1;u++)cylinder(p,m.walnut,.072*u,.054,0,.024,.002,.021,10);
    }
    k.contact(frame,0,.014,.678,1.119,2.388);
    return (s,t,i,ending)=>{
      river.water(0,s.z,t);
      const m=s.mode==="menu",z=s.z,y=deck;
      sleeves.visible=!m;
      frame.position.copy(point(0,y,z));
      const fall=clamp(ending*1.71)*s.fall;
      barrow.rotation.z=-s.roll-.314*fall;
      barrow.position.y=.137*Math.sin(Math.PI*s.hump);
      barrow.rotation.x=s.hump*.146+.012*Math.sin(z*9.138);
      wheel.rotation.x=-z/.27;
      load.position.x=s.slip+1.731*fall;
      load.position.y=.544-.959*fall*fall;
      load.rotation.z=-s.slip*.596;
      if(m)k.look(point(k.portrait?1.851:2.045,y+1.369,k.portrait?1.826:.72),point(0,y+.545,-.616),0,k.portrait?63:43);
      else{
        const sway=Math.sin(z*5.014)*s.speed;
        const back=k.portrait?2.733:2.271;
        k.look(point(.026*sway,y+1.713+.027*sway,z-back),point(.116*s.tilt,y+.433,z+1.139),
          s.roll*.133,k.portrait?69:65);
      }
      k.burst(s,point(0,y+.32,z),.315);
    };
  }
  function flat(c,s){
    c.fillStyle="#925027";c.fillRect(-1.9,-9,3.8,16);
    c.fillStyle="#f9b719";for(const [z,d] of joints)c.fillRect(-Math.sign(d)-.75,2+(s.z-z)*2,1.5,.296);
    c.rotate(s.roll);c.fillStyle="#156370";c.fillRect(-2,.536,4,3.064);
    c.fillStyle="#e97342";c.fillRect(-1.45+s.slip*5,.801,2.9,2.429);
  }
  return {init,step,build,hud,flat,limit:36,shadows:8,mist:[0xf4dcc7,19,54],
    summary:s=>"안정 주행 "+Math.floor(s.steady)+" m · 널빤지 "+s.passed+"/4"};
})();
if(typeof module!=="undefined")module.exports=game;
