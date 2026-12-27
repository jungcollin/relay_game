"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const drop=28,ledges=[4.311,10.126,16.682,23.823];
  const init=()=>({d:0,v:.326,heat:.027,brake:false,slip:0,dodge:0,fall:-1,ready:false,
    warn:false,rock:0,x:0,vx:0,side:1});
  function event(s,i,type){
    if(type==="up"&&i.hold<.208&&s.warn&&!s.ready){
      s.ready=true;s.feedback="switch";s.vx+=s.side*3.623;
    }
  }
  function step(s,i,dt){
    s.brake=i.held&&i.hold>=.154;
    s.heat=clamp(s.heat+dt*(s.brake?.193+.043*s.v:-.321));
    if(s.heat>=1)return fail(s,"제동 장치가 과열되어 줄을 놓쳤어요");
    const stop=s.dodge>0;
    s.v=approach(s.v,stop?0:s.brake?.144:2.682+.031*s.done,stop?8.431:s.brake?4.076:1.977);
    s.slip=clamp(s.slip+dt*(s.v>2.404?1.16:-1.108));
    if(s.slip>=1)return fail(s,"속도가 빨라 로프가 미끄러졌어요");
    s.d=Math.min(drop,s.d+s.v*dt);
    s.dodge=Math.max(0,s.dodge-dt);
    if(!s.warn&&s.fall<0&&s.d>=ledges[s.done]){
      s.warn=true;s.fall=1.686-.117*s.done;s.rock=3.682;s.side=s.done%2?-1:1;
      s.feedback="horn";
    }
    const target=s.ready?1.416*s.side:0;
    s.vx+=dt*((target-s.x)*17.813-s.vx*3.947);s.x+=dt*s.vx;
    if(s.fall>=0){
      s.fall=Math.max(0,s.fall-dt);
      s.rock=s.fall>.761?3.682:3.682-6.379*(.761-s.fall)**2;
      if(s.fall<=.316)s.warn=false;
      if(!s.fall){
        if(Math.abs(s.x)<.771)return fail(s,"낙석이 들것에 부딪혔어요");
        s.done++;s.ready=false;s.dodge=.577;s.fall=-1;
        s.score+=1332;tell(s,"낙석 통과","ok",.591);
      }
    }
    if(s.d===drop){
      if(s.v>.932)return fail(s,"착지 충격이 너무 컸어요");
      s.score+=Math.round(2022-741*s.v-s.heat*311);win(s);
    }
  }
  function hud(s){
    const left=drop-s.d;
    const cue=s.warn&&!s.ready?"낙석 · 지금 짧게 탭":s.ready?"회피 중":s.heat>.767?"손 떼고 열 식히기":
      left<1.646?"길게 눌러 천천히 착지":s.v>2.039?"길게 눌러 감속":s.v<.631?"손 떼고 줄 풀기":"빨라지면 길게 눌러 감속";
    return {label:"바닥까지",count:left.toFixed(1)+" m",cue,hot:s.warn||left<1.646||s.heat>.767||s.v>2.039,
      metric:"속도 "+s.v.toFixed(1)+" m/s",reading:"제동열 "+Math.round(s.heat*100)+"%",gauge:[s.v/2.791,0,(left<1.646?.932:2.296)/2.791]};
  }
  function build(k){
    const {T,main,v,mat,group,rod,box,m,cylinder,mesh,ring,range}=k;
    const wall=alpineTerrain(k),camp=expeditionCamp(k);
    const snow=spindrift(k,571);
    wall.slope((x,z)=>Math.min(0,9-Math.hypot(x,z))*.364,146,-85,48,2.611);
    for(let j=0;j<471;j++){
      const z=range(-67,23),x=range(-54,54);
      if(z>0||Math.hypot(x,z)<10)continue;
      wall.pine(x,(9-Math.hypot(x,z))*.364,z,range(3.221,8.476));
    }
    for(let j=0;j<361;j++){
      const x=range(-21,5.519),y=range(-2,36.44),r=range(.727,3.832);
      wall.boulder(x,y,3.462+r+range(.011,.611),r*1.396,r*range(.91,2.128),r,j%6===0);
    }
    for(let j=0;j<72;j++){
      const a=j*2.416;
      wall.boulder(range(-7.412,6.676),range(.281,32.513),3.042+Math.cos(a)*.38,range(.148,.413),range(.111,.423),.41,false);
    }
    wall.bake();
    box(main,wall.stone,-8.27,15.21,-9.18,27,37.33,9.712);
    const blue=mat(0x09587e),orange=mat(0xff490d),signal=new T.MeshBasicMaterial({color:0xff3421});
    const winch=mat(0xd9871e,.463,.171);
    const basket=group(),rope=mooring(k,orange,.036,22),backup=mooring(k,m.iron,.023,19);
    const rim=mat(0xffbb26,.343,.271);
    const sheet=mat(0x092743);
    box(basket,orange,0,.107,0,2.391,.211,.852,.102);
    box(basket,blue,0,.209,0,2.246,.154,.76,.067);
    const patient=competitor(k,{kit:0x117ab1,trim:0xaeeaff,helmet:true});
    basket.add(patient.root);
    patient.root.position.set(-.072,.447,0);
    patient.root.rotation.z=1.571;
    patient.pose({h:0,lean:.048,legsAt:[[-.029,-.861,-.124],[.021,-.849,.126]],
      armsAt:[[.143,-.029,-.134],[.125,-.027,.147]],elbows:[[0,-.28,-.346],[0,-.28,.346]]});
    k.oval(basket,m.cream,-.763,.334,-.008,.271,.093,.235);
    const cover=mat(0x247997,.11,.692,{bumpMap:m.leather.bumpMap,bumpScale:.017});
    k.oval(basket,cover,.419,.451,0,.567,.181,.343);
    const straps=mat(0xe6a329);
    for(const x of [-.363,.249,.647]){
      const strip=new T.CatmullRomCurve3([[-.326,.215],[-.319,.539],[-.216,.621],[0,.654],[.216,.621],[.319,.539],[.326,.215]].map(([z,y])=>v(x,y,z)));
      const belt=mesh(basket,straps,new T.TubeGeometry(strip,28,.041,9,false));
      belt.scale.x=1.37;belt.position.x=-.37*x;
      box(basket,sheet,x,.684,0,.131,.036,.119,.013);
    }
    for(const d of [-1,1]){
      rod(basket,rim,[-1.121,.421,.426*d],[1.121,.421,.426*d],.043);
      for(let j=0;j<5;j++)cylinder(basket,rim,-1.072+j*.536,.284,.425*d,.029,.285);
      for(const a of [-1,1])rod(basket,sheet,[1.017*a,.413,d*.423],[0,1.561,d*.077],.029);
      rod(basket,rim,[d*1.123,.417,-.423],[d*1.123,.417,.423],.043);
      box(basket,m.cream,.068,.107,d*.424,.336,.163,.018);
      for(let j=0;j<2;j++)box(basket,orange,.062,.109,d*.437,j?.043:.124,j?.117:.044,.016);
    }
    const reel=group(basket,0,1.578,0);
    cylinder(reel,winch,0,0,0,.195,.227).rotation.x=1.571;
    ring(reel,m.iron,0,0,.117,.179,.039).rotation.x=0;
    box(reel,rim,0,0,.157,.062,.263,.092,.018);
    const tie=v(0,33.367,.458);
    rod(main,m.steel,[0,33.414,-5.691],[0,33.414,.476],.119);
    rod(main,m.iron,[0,33.414,.466],[0,30.413,-3.917],.1);
    cylinder(main,m.brass,0,33.361,.517,.301,.241).rotation.x=1.571;
    const rocks=Array.from({length:8},(_,j)=>mesh(main,wall.stone,new T.DodecahedronGeometry(j?.121:.381,0)));
    const danger=ring(main,signal,0,0,0,1.45,.036);
    const cross=group();
    for(let n=0;n<2;n++)box(cross,camp.rescue,0,.026,0,n?.387:2.173,.029,n?2.173:.387);
    ring(cross,camp.rescue,0,.022,0,1.721,.072);
    for(const d of [-1,1]){
      camp.light(2.338*d,-.864);
      camp.flag(3.439*d,1.289);
      camp.crate(2.591*d,1.122,d*.215,1.187,d<0?blue:camp.rescue);
    }
    return (s,t)=>{
      const y=drop-s.d+.053;
      const sway=.17*Math.sin(t*1.761)*clamp(drop-s.d);
      basket.position.set(s.x+sway,y,s.ready?.342:.12);
      basket.rotation.z=clamp(.075*s.vx-.091*s.x+.026*Math.cos(t*1.656),-.241,.241)*clamp(drop-s.d);
      const join=reel.getWorldPosition(v());
      reel.rotation.z=-s.d*3.516;
      rope.lay(tie,join,0);
      backup.lay(v(-.179,33.381,.182),join,.132);
      k.heat(winch,s.heat);
      rocks.forEach((r,j)=>{
        r.visible=s.fall>=0;
        r.position.set(.247*Math.sin(j*7.142),y+s.rock+.268+j*.119,.408+.431*Math.sin(j*1.821));
        r.rotation.x=s.rock+j*1.721;r.rotation.y=s.rock*.543;
      });
      danger.visible=s.fall>=0;danger.position.set(0,y+.168,0);
      danger.scale.setScalar(.832+.122*Math.sin(t*18.718));signal.color.setHex(s.ready?0x3effb3:0xff3322);
      snow(t,s.x,y,0);
      if(s.mode==="menu"){
        const d=Math.max(3.284,3.682/k.camera.aspect);
        k.look(v(1.163+d*.244,y+2.481,.128+d*.736),v(-.146,y+.593,0),0,42);
      }else{
        const r=Math.max(5.11,3.996/k.camera.aspect);
        const side=clamp((drop-s.d)/6);
        k.look(v(-.543*r+.391*s.x,y+1.894+r*.647,r*.735),v(s.x*.628,y+.906,0),side*s.vx*.014,49);
      }
      k.burst(s,join,.436);
    };
  }
  function flat(c,s){
    c.strokeStyle="#ff8815";c.lineWidth=.104;c.beginPath();c.moveTo(0,-9);c.lineTo(s.x,0);c.stroke();
    c.fillStyle="#e65f0b";c.fillRect(s.x-1.471,0,2.942,.713);
    if(s.fall>=0){c.fillStyle="#2c2632";c.fillRect(-.5,-s.rock-.771,1,.832);}
  }
  return {init,prepare:"꾹 누르면 느려지고 놓으면 빨라져요",step,event,hud,build,flat,limit:48,mist:[0xa9c8e8,19,84],shadows:15,
    summary:s=>"낙석 회피 "+s.done+"회 · 착지 "+s.v.toFixed(1)+" m/s"};
})();
if(typeof module!=="undefined")module.exports=game;
