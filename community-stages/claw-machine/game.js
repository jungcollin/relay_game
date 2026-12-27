"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const prizes=[-3.396,-2.291,-1.103,.037,1.241,2.311,3.416];
  const chute=-4.868;
  function init(){
    return {rail:-3.856,x:-3.856,y:4.871,sign:1,swing:0,open:1,zoom:0,carry:-1,center:0,age:0,action:"move",
      fall:-1,fallY:0,bag:[],precise:0,slip:false};
  }
  function change(s,action){s.action=action;s.age=0;}
  function event(s,i,type){
    if(type!=="down")return;
    if(s.action==="move"){
      change(s,"brake");s.feedback="switch";
    }else if(s.action==="brake"){
      change(s,"drop");s.feedback="slide";
    }
  }
  function step(s,i,dt){
    s.age+=dt;
    s.zoom=approach(s.zoom,s.action==="move"||s.action==="return"||s.action==="release"?0:1,5.238);
    if(s.fall>=0){
      s.fallY-=dt*(17.764-4.589*s.fallY);
      if(s.fallY<=0){s.fall=-1;s.fallY=0;}
    }
    switch(s.action){
      case "move":
        s.rail+=s.sign*dt*(2.359+s.done*.434);
        if(s.rail*s.sign>3.899){s.rail=clamp(s.rail,-3.899,3.899);s.sign*=-1;}
        s.x=s.rail-.139*s.sign;break;
      case "brake":
        s.x=s.rail+s.sign*(.526+.054*s.done)*Math.sin(s.age*5.423-.266)*Math.exp(-.363*s.age);
        break;
      case "drop":
        s.y=Math.max(1.508,4.871-5.118*s.age*s.age);
        if(s.y<=1.508)change(s,"grab");
        break;
      case "grab":
        s.open=clamp(1-3.519*s.age);
        if(s.open)break;
        s.carry=prizes.findIndex((x,j)=>!s.bag.includes(j)&&Math.abs(s.x-x)<.487);
        if(s.carry>=0){
          s.center=s.x-prizes[s.carry];
          s.slip=Math.abs(s.center)>(s.carry%3?.368:.307);
          s.feedback="ok";
        }
        change(s,"rise");break;
      case "rise":
        s.y=lerp(1.508,4.871,clamp(s.age*1.059)**1.36);
        s.x=approach(s.x,s.rail,4.27);
        if(s.carry>=0&&s.slip&&s.y>2.613){
          s.fall=s.carry;s.fallY=s.y-1.508;s.carry=-1;s.open=.763;
          tell(s,"미끄러졌어요","hit",.627);
        }
        if(s.y>=4.871)change(s,"return");
        break;
      case "return":
        s.x=s.rail=Math.max(chute,s.rail-dt*7.36);
        if(s.x===chute)change(s,"release");
        break;
      case "release":
        s.open=clamp(s.age*7.17);
        if(s.age<.71)break;
        if(s.carry>=0){
          const precise=Math.abs(s.center)<.156;
          s.bag.push(s.carry);s.done++;s.score+=1088+(precise?748:0);
          if(precise)s.precise++;
          tell(s,precise?"정중앙!":"뽑기 성공","ok",.534);
          if(s.done===4){s.score+=Math.round(77*(54-s.elapsed));win(s);return;}
        }else{
          s.miss++;tell(s,"빈 집게 "+s.miss+" / 5","hit",.62);
          if(s.miss===5){fail(s,"인형을 다섯 번 놓쳤어요");return;}
        }
        s.carry=-1;s.sign=1;s.slip=false;
        change(s,"move");break;
    }
    s.swing=s.x-s.rail;
  }
  function hud(s){
    return {label:"인형",count:s.done+" / 4",metric:"집게 흔들림",reading:"실패 "+s.miss+" / 5",
      gauge:[.5+s.swing*.61],cue:s.action==="move"?"눌러 정지":s.action==="brake"?"중심에 맞춰 한 번 더":s.carry>=0?"배출구로 이동":s.action==="drop"?"내려가는 중":"집게 작동 중",
      hot:s.action==="brake"};
  }
  function plush(k,j){
    const {body,part}=athleteRig();
    const dye=[0xffa35b,0xffbfd5,0x97df69,0x91caff,0xffdb51,0xd9b1ff,0xfff4dc][j];
    const eye=0x371931,cream=0xfff7d8,red=0xe4667a;
    part(({pad,seam})=>{
      pad(dye,0,.318,0,.343,.312,.289);
      pad(cream,0,.336,.176,.231,.234,.159);
      pad(dye,0,.764,0,.468,.384,.394);
      for(const d of [-1,1]){
        const ears=j===1||j===5;
        if(j===2){
          pad(dye,d*.237,1.053,0,.195,.188,.168);
          pad(cream,d*.236,1.077,.124,.122,.131,.076);
        }else if(j===4){
          pad(0xff911c,d*.054,1.151,0,.073,.144,.059,-d*.487);
        }else{
          pad(j===6?eye:dye,d*.279,1.059,0,.149,ears?.269:.174,.144,-d*(ears?.176:.612));
          pad(j===6?0x725368:0xff8c96,d*.28,1.069,.091,.084,ears?.184:.108,.065,-d*.336);
        }
        pad(dye,d*.309,.329,.054,.117,.211,.163,d*.481);
        pad(dye,d*.196,.119,.157,.143,.122,.178);
        if(j===6)pad(eye,d*.179,.814,.333,.123,.134,.068,d*.297);
        const x=d*(j===2?.237:.159),y=j===2?1.071:.826,z=j===2?.199:j===6?.397:.368;
        pad(eye,x,y,z,.054,.071,.04);
        pad(0xffffff,x-.011,y+.022,z+.031,.019,.023,.012);
        pad(red,d*.28,.708,.318,.074,.041,.024);
        if(j===0||j===5)seam(eye,[[d*.252,.673,.352],[d*.349,.666,.293],[d*.467,.649,.241]],.009);
      }
      if(j===4)pad(0xff7624,0,.732,.389,.118,.061,.079);
      else {
        if(j!==2)pad(eye,0,.743,.405,.048,.036,.021);
        seam(eye,[[-.084,.693,.386],[0,.652,.388],[.084,.693,.386]],.012);
      }
      for(const d of [-1,1])pad(j%2?0x009bb2:0xe23758,d*.093,.463,.296,.119,.079,.048,d*.229);
      pad(0xffbf3f,0,.448,.342,.051,.051,.04);
    });
    k.main.add(body);return body;
  }
  function build(k){
    const {T,v,m,main,box,oval,mat,cylinder,ring,group,range,mesh}=k;
    const pink=mat(0xe83a80,.319,.23),violet=mat(0x281c5a,.43,.287),ice=mat(0x59c5f8,.272,.337);
    const stripe=new T.MeshBasicMaterial({color:0x68f4ff});
    const guide=new T.MeshBasicMaterial({color:0xffea7d});
    box(main,violet,-.667,2.37,-1.512,10.326,7.761,.186,.074);
    box(main,pink,-.671,-.617,-.203,10.276,1.284,2.695,.148);
    box(main,violet,-.671,-2.383,-.27,9.722,2.614,2.261,.143);
    box(main,ice,-.672,-3.487,-.181,9.891,.357,2.469,.097);
    box(main,m.coal,-3.789,-2.142,.892,2.162,1.312,.083,.034);
    for(let n=0;n<2;n++){
      const x=1.673+n*.963;
      box(main,m.steel,x,-2.032,.89,.681,1.138,.107,.05);
      box(main,m.coal,x,-1.91,.952,.093,.562,.04);
      box(main,pink,x,-2.412,.976,.389,.166,.076,.038);
    }
    box(main,m.iron,-.587,5.991,-.081,9.861,.111,.203);
    box(main,ice,-.604,6.347,.109,10.482,.531,2.611,.183);
    box(main,stripe,-.604,6.159,1.431,10.124,.049,.037);
    for(const x of [-5.737,4.337]){
      box(main,ice,x,3.071,.092,.327,6.128,2.698,.113);
      box(main,stripe,x,3.071,1.436,.066,5.897,.045);
    }
    const balls=[],dots=[];
    for(let n=0;n<135;n++){
      const r=range(.131,.278);
      balls.push([range(-3.923,3.995),range(-.168,.116),range(-1.004,1.184),r,r,r,[0xb449ba,0xff9adf,0x2a79ac,0x9bc5f6][n%4]]);
    }
    for(let n=0;n<35;n++)dots.push([n*.272-5.414,-.596,-1.181,.05,.05,.05]);
    const sphere=new T.SphereGeometry(1,14,9);
    k.instances(sphere,mat(0xffffff,.267,.215),balls,true);
    k.instances(sphere,guide,dots);
    const glass=mat(0x84eaff,.118,.226,{transparent:true,opacity:.14,depthWrite:false});
    box(main,glass,0,.172,.98,8.431,.593,.083);
    box(main,stripe,0,.451,.981,8.397,.044,.074);
    box(main,m.coal,chute,.017,.143,1.369,.043,1.624);
    for(const x of [-5.587,-4.139])box(main,m.steel,x,.412,0,.073,.818,2.138);
    const toys=prizes.map((_,j)=>plush(k,j));
    const cart=group(main),head=group(main);
    box(cart,m.steel,0,5.895,0,1.06,.327,.651,.063);
    box(cart,pink,0,5.881,.361,.716,.179,.085,.037);
    const cable=cylinder(main,m.bronze,0,0,0,.042,1);
    cylinder(head,ice,0,.117,0,.293,.338,.384);
    ring(head,m.steel,0,-.022,0,.348,.056);
    oval(head,stripe,0,.135,.316,.113,.052,.052);
    const arms=[-1,1].map(d=>{
      const g=group(head,.191*d,-.041,.194);
      k.path(g,m.steel,[[0,0,0],[.327*d,-.297,0],[.321*d,-.682,0],[.118*d,-.911,0]],.068);
      oval(g,pink,.288*d,-.708,0,.099);
      box(g,pink,d*.16,-.909,.018,.208,.086,.188,.032);
      return g;
    });
    const aim=Array.from({length:14},()=>oval(main,guide,0,0,0,.026,.059,.03));
    const glow=lanternLight(k);
    const sparks=Array.from({length:34},(_,j)=>{
      const x=range(-5.352,4.134),y=range(1.196,5.498);
      const g=group(main,x,y,-1.24);
      for(const d of [-1,1])box(g,stripe,0,0,0,d<0?.154:.023,d<0?.023:.184,.013);
      glow(g,j%2?0xff5fb1:0x39f6ff,.954);return g;
    });
    return (s,t)=>{
      const idle=s.mode==="menu",x=idle?.106:s.x,y=idle?2.318:s.y,rail=idle?.106:s.rail;
      cart.position.x=rail;
      head.position.set(x,y,0);
      const dy=5.762-y-.247;
      cable.position.set((x+rail)/2,y+.247+dy/2,0);
      cable.scale.y=Math.hypot(x-rail,dy);cable.rotation.z=Math.atan2(x-rail,dy);
      arms.forEach((g,j)=>g.rotation.z=(j?1:-1)*.513*s.open);
      toys.forEach((toy,j)=>{
        const carried=s.carry===j;
        const released=carried&&s.action==="release";
        toy.visible=!s.bag.includes(j);
        const dx=carried?s.x-(s.slip?s.center:.112*s.center):prizes[j];
        const h=carried?Math.max(-1.296,s.y-1.508-(released?12.941*s.age*s.age:0)):s.fall===j?s.fallY:0;
        toy.position.set(dx,.154+h,0);
        toy.rotation.z=carried?-.416*s.center+.104*Math.sin(t*6.319):.075*Math.cos(j*2.74);
      });
      aim.forEach((o,j)=>{
        o.visible=!idle&&(s.action==="brake"||s.action==="move");
        o.position.set(x,y-1.069-j*.211,.463);
      });
      sparks.forEach((g,j)=>g.scale.setScalar(.733+.266*Math.sin(2.6*t+j*4.913)));
      k.burst(s,v(x,y-.625,.31),.445);
      const d=Math.max(9.872,11.071/k.camera.aspect);
      if(idle)k.look(v(1.816,2.311,k.portrait?8.809:6.316),v(.137,1.077,0),-.041,49);
      else {
        const follow=s.zoom*(k.reduced?0:k.portrait?.745:.38);
        const shift=-.681+(rail+.681)*follow;
        const distance=d*(1-follow*.633);
        k.look(v(shift,3.419,distance),v(shift,2.693+(y-3.892)*follow*.527,0),0,56);
      }
    };
  }
  function flat(c,s){
    prizes.forEach((x,j)=>{
      if(s.bag.includes(j))return;
      c.fillStyle="#fa739a";c.beginPath();c.arc(j===s.carry?s.x:x,j===s.carry?3.8-s.y:2.463,.472,0,6.284);c.fill();
    });
    c.strokeStyle="#71e2fa";c.lineWidth=.11;c.beginPath();c.moveTo(s.rail,-3.4);c.lineTo(s.x,3-s.y);c.stroke();
    c.beginPath();c.arc(s.x,3.573-s.y,.473,-.52,3.667,true);c.stroke();
  }
  return {init,step,event,hud,prizes,build,flat,limit:54,shadows:7,summary:s=>"중심 잡기 "+s.precise+"회 · 실패 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
