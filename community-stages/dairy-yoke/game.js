"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const puddles=[7.4,12.2,16.1];
  function mid(z){return 1.176*(1-Math.cos(z*.243));}
  function init(){
    return {milk:[0,0],swell:[0,0],cow:0,align:0,press:false,walking:false,z:0,step:0,
      beat:0,side:-1,lean:0,matched:0,slosh:0,wet:false,pickup:0};
  }
  function step(s,i,dt){
    const sign=i.held&&!i.key?clamp((i.x-.5)*2.391,-1,1):i.ax;
    s.align=approach(s.align,sign,9.376);
    if(!s.walking){
      s.cow=.45*Math.sin(1.879*s.elapsed)+.173*Math.sin(3.437*s.elapsed);
      s.press=i.held;
      if(!i.held)return;
      const bias=clamp(s.align-s.cow,-.721,.721),close=Math.abs(bias)<.239;
      const rate=(close?.122:.039)*dt;
      s.milk[0]+=rate*(1+bias*1.13);s.milk[1]+=rate*(1-bias*1.13);
      if(Math.max(...s.milk)>.97)return fail(s,"우유가 넘쳤어요");
      if(Math.min(...s.milk)>=.78){
        s.walking=true;s.press=false;s.pickup=1;
        s.score=Math.round(2137-Math.abs(s.milk[1]-s.milk[0])*4251);
        tell(s,"멍에를 메고 출발","ok",1);
      }
      return;
    }
    s.pickup=Math.max(0,s.pickup-dt);
    if(s.pickup)return;
    s.wet=puddles.some(z=>Math.abs(z-s.z)<.694);
    const period=s.wet?.599:.721-.089*s.z/19.6;
    s.beat+=dt/period;
    s.z=Math.min(19.6,(s.step+Math.min(1,s.beat))*.7);
    const imbalance=s.milk[1]-s.milk[0];
    if(s.beat>=1){
      s.beat-=1;s.step++;
      const good=s.align*s.side>.261;
      if(good){s.matched++;s.score+=238;}
      const n=s.side<0?0:1;
      s.swell[n]+=(good?.061:.359)*(s.wet?1.4:1)*(1+Math.abs(imbalance)*3);
      s.slosh=s.side*(good?.146:.438);
      s.feedback=good?"switch":"hit";
      s.side=-s.side;
    }
    s.swell=s.swell.map(x=>Math.max(0,x-dt*.129));
    s.slosh=approach(s.slosh,0,3.49);
    s.lean=approach(s.lean,(s.swell[1]-s.swell[0])*.324+imbalance*.58+s.slosh*.561-s.align*.162,7.54);
    if(Math.max(...s.swell)>=1)return fail(s,"멍에에서 통이 떨어졌어요");
    if(s.step>=28){s.score+=Math.round(100*(48-s.elapsed));s.done=2;win(s);}
  }
  function hud(s){
    if(!s.walking){
      const bias=s.cow-s.align;
      return {label:"왼쪽 · 오른쪽",count:s.milk.map(x=>Math.floor(100*x)+"%").join(" · "),
        metric:"통 위치",gauge:[.5+s.align/2.391,.4+s.cow/2.391,.6+s.cow/2.391],
        cue:!s.press?"누른 채 소 따라가기":Math.abs(bias)<.239?"두 통 78%까지":bias<0?"← 왼쪽으로 끌기":"오른쪽으로 끌기 →",
        reading:"목표 78%",hot:Math.max(...s.milk)>.881};
    }
    return {label:"창고까지",count:Math.ceil(19.6-s.z)+" m",metric:"발 디딜 때",
      gauge:[s.beat,.762,1],cue:(s.wet?"웅덩이 · ":"")+(s.side<0?"← 왼발":"오른발 →"),
      reading:"출렁임 "+Math.round(Math.max(...s.swell)*100)+"%",hot:s.wet||Math.max(...s.swell)>.67};
  }
  function build(k){
    const {group,m,point,box,main,mat,cylinder,oval,mesh,T}=k;
    const meadow=pasture(k,{length:24,edge:4.56,mid});
    for(const d of [-1,1]){
      for(let z=-4;z<22;z+=4)meadow.fence(mid(z)+d*3.377,z,mid(z+4)+d*3.377,z+4);
    }
    meadow.bake();
    barn(k,mid(19.6),23.946);
    barn(k,-9,6,0x22615a).rotation.y=1.352;
    const dust=k.texture(sandMap);
    const path=new T.PlaneGeometry(1,1,2,80);
    for(let n=0;n<=80;n++)for(let j=0;j<=2;j++){
      const z=24-.362*n,x=mid(z)+1.696*(j-1),i=n*3+j;
      path.attributes.position.setXYZ(i,x,.009,-z);
      path.attributes.uv.setXY(i,j*.5,z*.277);
    }
    path.computeVertexNormals();
    mesh(main,mat(0xe3bc88,.06,.836,{map:dust,bumpMap:dust,bumpScale:.018}),path).castShadow=false;
    const pond=mat(0x518e9a,.439,.089,{envMapIntensity:1.85});
    for(const z of puddles){
      oval(main,pond,mid(z),.014,-z,1.01,.016,.633);
      oval(main,pond,mid(z)+.48,.02,-z-.29,.467,.012,.438);
    }
    const cow=cattle(k,true);
    const milk=mat(0xfff5d9,.066,.224),straw=k.timber(0xf0b954);
    const pails=[pail(k,milk),pail(k,milk)];
    const streams=pails.map(()=>mooring(k,milk,.012,12));
    const pole=group();
    box(pole,m.wood,0,0,0,2.066,.087,.104,.032);
    for(const d of [-1,1]){
      box(pole,m.brass,d*.907,0,0,.087,.117,.117,.022);
    }
    const hiker=competitor(k,{kit:0x307061,trim:0xe59e28,winter:true,ponytail:true,skin:0xb26844});
    const person=group();
    const straps=pails.map(()=>mooring(k,m.leather,.012,4));
    for(const line of straps)person.add(line.obj);
    person.add(hiker.root,pole);hiker.root.rotation.y=Math.PI/2;
    const hat=group(person);
    cylinder(hat,straw,0,0,0,.258,.026,.269);
    cylinder(hat,straw,0,.061,0,.114,.138,.153);
    cylinder(hat,m.ruby,0,.035,0,.153,.044,.157);
    k.contact(person,0,.025,0,1.757,1.72);
    const ox=-4.686,oz=-.673;
    for(const d of [-1,1]){
      box(main,m.wood,ox+d*2,1.133,-oz-1.037,.157,2.294,.156);
      box(main,m.wood,ox,1.115+.268*d,-oz-1.034,4.011,.134,.098);
    }
    k.contact(main,ox,.026,-oz,3.231,1.652);
    const halo=k.ring(main,mat(0x47e7ab),0,.043,0,.224,.014);
    return (s,t,i,ending)=>{
      const menu=s.mode==="menu",walk=s.walking,phase=s.step+s.beat;
      const beat=phase*Math.PI,h=.887+.041*Math.cos(2*beat);
      const x=mid(s.z),z=s.z,a=Math.atan2(mid(z+.18)-x,.18);
      cow.body.position.set(ox+s.cow*.611,0,-oz);
      cow.walk(t,0,menu?.046:.194+.116*Math.cos(1.572*t));
      cow.body.rotation.y=menu?-.428:0;
      person.visible=walk;
      person.position.copy(point(x,.011,z));person.rotation.y=-a;
      const hands=[-1,1].map(d=>[.061,.548-.513*d*Math.sin(s.lean),.513*d]);
      hiker.pose({h,lean:.061,armsAt:hands,legsAt:[-1,1].map(d=>[
        .32*d*Math.cos(beat),.098-h+.176*Math.max(0,d*Math.sin(beat)),d*.119])});
      hat.position.set(0,h+.741,-.067);
      pole.position.set(0,h+.548,-.061);pole.rotation.z=-s.lean;
      halo.visible=!walk&&!menu;
      halo.position.set(ox-.43+s.cow*.609,.053,-oz+.628);
      pails.forEach(({body,fill},n)=>{
        const d=n*2-1,p=streams[n];
        p.obj.visible=s.press;
        const drop=s.mode==="failed"&&s.swell[n]>=1?clamp(ending*1.836):0;
        if(walk){
          if(body.parent!==person)person.add(body);
          body.scale.set(1,.77,1);
          const tip=k.v(.907*d,0,0).applyQuaternion(pole.quaternion).add(pole.position);
          const hook=tip.clone().add(k.v(0,-.64,.082*Math.cos(beat)*d));
          straps[n].lay(tip,hook,0);
          body.rotation.z=-s.lean*.498+.023*Math.sin(t*5)+drop*1.421*d;
          body.position.copy(hook).sub(k.v(0,.499*body.scale.y,0).applyQuaternion(body.quaternion));
          body.position.y-=drop*.437;
          fill(s.milk[n],s.lean*.285+s.slosh*.387+Math.sin(beat)*s.swell[n]*.185);
        }else{
          if(body.parent!==main)main.add(body);
          body.position.set(ox-.433+.611*s.align+.206*d,.019,-oz+.628);
          body.scale.set(.938,.722,.938);body.rotation.z=0;
          fill(menu?.751:s.milk[n],.042*Math.sin(15*t)*s.milk[n],1.611);
          if(s.press){
            const start=cow.tip(d);
            const end=body.position.clone().add(k.v(0,(.084+s.milk[n]*.254)*body.scale.y,0));
            p.lay(start,end,-.39*(start.y-end.y));
          }
        }
      });
      if(menu)k.look(point(ox+3.027,1.586,oz-4.469),point(ox+.153,.93,oz-.203),0,k.portrait?60:33);
      else if(!walk)k.look(point(ox-.117,1.218,oz-2.776),point(ox-.383,.489,oz-.353),0,k.portrait?62:43);
      else{
        const back=k.portrait?5.74:3.373;
        k.look(point(x-.687*Math.sin(a),2.127,z-back),point(x+.338*Math.sin(a),.881,z+.944),s.lean*.132,k.portrait?53:49);
        k.burst(s,person.position,.33);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#ba7a27";c.fillRect(-5,-1,10,.314);
    c.rotate(s.lean);
    for(let n=0;n<2;n++){
      const x=(n*2-1)*3;
      c.fillStyle="#535b67";c.fillRect(x-1,-.79,2,3.7);
      c.fillStyle="#fffbdd";c.fillRect(x-.858,2.717,1.716,-s.milk[n]*3.324);
    }
  }
  return {init,step,hud,build,flat,limit:48,mist:[0xc8def4,20,53],shadows:11,
    summary:s=>"박자 일치 "+s.matched+"/28 · 배달 "+s.done+"통"};
})();
if(typeof module!=="undefined")module.exports=game;
