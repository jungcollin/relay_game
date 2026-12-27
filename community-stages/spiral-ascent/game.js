"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const spin=(j,t)=>j*.839-.93*t+.353*Math.sin(1.924*t+j*.799+Math.sin(j*1.33)*.497);
  const jumpTime=.857,span=.327;
  const traps=[4,8,12];
  const saw=(j,t)=>t*(1.31+j*.054)+j*1.911;
  const delta=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const sign=(s,t=s.elapsed)=>spin(s.done+1,t+jumpTime)-spin(s.done,t)-s.offset;
  const blade=(s,n,t)=>Math.abs(delta(saw(n,t)-(spin(n,t)+s.offset)));
  function blocked(s){
    if(!traps.includes(s.done+1))return false;
    const n=s.done+1,t=s.elapsed+jumpTime;
    const ahead=delta(spin(s.done,s.elapsed)+s.offset-saw(n,t));
    return ahead>-.43&&ahead<2.038;
  }
  const rise=n=>n*2.107;
  function init(){
    return {offset:0,theta:spin(0,0),air:0,y:0,correction:0,launch:0,missed:0,clean:0,tilt:0};
  }
  function event(s,i,type){
    if(s.missed||s.air>0||s.cooldown)return;
    if(type==="down")s.correction=s.offset;
    if(type==="up"&&!i.drag){
      s.launch=s.theta;s.air=.0001;s.feedback="slide";
    }
  }
  function step(s,i,dt){
    if(s.missed){
      s.missed+=dt;s.y-=dt*(1.9+s.missed*21.98);
      if(s.missed>.582)fail(s,"착지점을 놓쳐 추락했어요");
      return;
    }
    if(s.air>0){
      s.air+=dt;
      const f=clamp(s.air/jumpTime);
      s.y=rise(s.done+f)+4.41*f*(1-f);
      if(f===1){
        const err=s.launch-spin(s.done+1,s.elapsed);
        if(Math.abs(err)>span){s.missed=.01;tell(s,"발판을 놓쳤어요","miss");return;}
        s.done++;s.offset=clamp(err,-.256,.256);s.air=0;s.cooldown=.128;
        if(Math.abs(err)<.128){s.score+=325;s.clean++;tell(s,"정중앙 +325","hit",.438);}
        else{s.score+=180;s.feedback="ok";}
        if(s.done===14){s.score+=Math.ceil(38-s.elapsed)*61;win(s);}
      }
    }else{
      const steer=i.drag?s.correction+(i.x-i.startX)*1.297:s.offset+i.ax*dt*1.277;
      s.offset=clamp(steer,-.256,.256);
      s.theta=spin(s.done,s.elapsed)+s.offset;
      if(traps.includes(s.done)&&blade(s,s.done,s.elapsed)<.236)fail(s,"회전 칼날에 닿았어요");
    }
    s.tilt=approach(s.tilt,s.theta,6.176);
  }
  function hud(s){
    const diff=s.air?spin(s.done+1,s.elapsed+jumpTime-s.air)-s.launch:sign(s);
    const safe=Math.abs(diff)<=span;
    const warn=traps.includes(s.done)&&!s.air&&blade(s,s.done,s.elapsed)<1.171;
    const trap=blocked(s);
    return {label:"나선 계단",count:s.done+" / 14",metric:"착지 오차",reading:Math.round(diff*180/Math.PI)+"°",
      gauge:[.5+diff*.451,.5-span*.451,.5+span*.451],hot:warn||!s.air&&trap,
      cue:s.air?"도약":trap?"칼날이 지나가면 점프":safe?"지금 탭해 점프하세요":warn?"칼날 접근 · 자리 이동":diff>0?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기"};
  }
  function build(k){
    const {T,v,m,main,group,mesh,box,cylinder,ring,mat,metal}=k;
    const stone=masonry(k),ivory=stone(0xfff1c7),teal=mat(0x154647,.432,.32);
    const radius=3.817,point=(a,r,y)=>v(Math.sin(a)*r,y,Math.cos(a)*r);
    const gold=metal(0xf7b349),red=new T.MeshBasicMaterial({color:0xff4322});
    const mint=new T.MeshBasicMaterial({color:0x63ffc1}),amber=new T.MeshBasicMaterial({color:0xffcc63});
    cylinder(main,teal,0,14,0,1.31,47,1.31,18);
    for(let j=0;j<12;j++){
      const p=point(j*Math.PI/6,1.333,14);
      cylinder(main,m.brass,p.x,p.y,p.z,.054,45);
    }
    const stairs=ledges();
    function ledges(){
      const geo=voussoir(k,radius,1.444,span*2,.404,.073);
      return Array.from({length:15},(_,j)=>{
        const arm=group(main,0,rise(j),0);
        cylinder(arm,m.bronze,0,-.291,0,1.499,.516);
        ring(arm,gold,0,-.087,0,1.448,.093);
        box(arm,m.bronze,0,-.292,2.421,.348,.306,2.169,.072);
        const deck=mesh(arm,ivory,geo,0,-.208,radius);
        deck.rotation.x=Math.PI/2;
        const lip=ring(arm,amber,0,-.124,0,radius+.817,.071,span*2);
        lip.rotation.order="YXZ";lip.rotation.y=span-Math.PI/2;
        for(const d of [-1,1]){
          const pin=box(arm,m.brass,0,-.018,0,.079,.076,1.294,.025);
          pin.position.copy(point(d*(span-.051),radius+.036,-.019));
          pin.rotation.y=d*(span-.051);
        }
        const mark=ring(arm,mint,0,.022,radius,.371,.043);
        if(j===14){
          for(const d of [-1,1])cylinder(arm,gold,d*.97,1.36,radius-.481,.119,2.717);
          ring(arm,gold,0,2.684,radius-.481,.972,.119,Math.PI).rotation.x=0;
        }
        return {arm,lip,mark};
      });
    }
    const blades=traps.map(n=>{
      const node=group(main,0,rise(n)+.619,0);
      const blade=cogwheel(k,node,.842,19,m.steel,.134);
      blade.position.z=radius;
      box(node,m.ruby,0,0,2.42,.222,.198,2.701);
      ring(blade,red,0,.085,0,.744,.064);
      cylinder(node,m.ruby,0,0,0,1.45,.381);
      return {node,blade};
    });
    const walker=competitor(k,{kit:0x186be3,trim:0xffe437,helmet:true,winter:true,number:null});
    const guide=ring(main,mint,0,0,0,.47,.041);
    return (s,t)=>{
      const idle=s.mode==="menu",clock=idle&&!k.reduced?.39*Math.sin(t*.59):s.elapsed;
      const angle=idle?spin(0,clock):s.theta;
      const jumping=clamp(s.air/jumpTime);
      const phase=idle?angle:s.tilt;
      const level=s.y;
      const viable=Math.abs(sign(s))<=span&&!blocked(s);
      stairs.forEach(({arm,lip,mark},j)=>{
        arm.rotation.y=spin(j,clock);
        arm.visible=rise(j)>level-11.72&&rise(j)<level+19.924;
        mark.visible=j===s.done+1;
        lip.material=j===s.done+1?(viable||s.air?mint:amber):traps.includes(j)?red:m.brass;
        mark.material=lip.material;
      });
      blades.forEach(({node,blade},j)=>{
        node.rotation.y=saw(traps[j],clock);
        blade.rotation.y=clock*5.31;
      });
      walker.root.position.copy(point(angle,radius,s.y));
      walker.root.rotation.y=angle+.438;
      walker.pose(climbingPose(jumping,clamp(s.cooldown/.128)));
      guide.position.copy(point(angle,radius,s.y+.06));
      guide.visible=!s.air;guide.material=viable?mint:amber;
      const h=idle?Math.max(11.5,9.98/k.camera.aspect):Math.max(10.619,7.904/k.camera.aspect);
      const yaw=phase-.294;
      k.look(point(yaw,radius+h*.93,s.y+1.041),point(phase,radius-.443,s.y+2.311));
      k.burst(s,walker.root.position,.486);
    };
  }
  function flat(c,s){
    c.translate(0,2.821);
    for(let j=0;j<=14;j++){
      const a=spin(j,s.elapsed)-s.theta;
      if(Math.cos(a)<-.2)continue;
      c.fillStyle=j===s.done+1?"#55fac6":"#f9cd7f";
      c.fillRect(Math.sin(a)*4.8-1.482,s.y-rise(j),2.964,.376);
    }
    for(const n of traps){
      const a=saw(n,s.elapsed)-s.theta;
      if(Math.cos(a)<0)continue;
      c.fillStyle="#ff3926";c.fillRect(Math.sin(a)*4.8-.751,s.y-rise(n)-.7,1.502,.35);
    }
    c.fillStyle="#2183fc";c.fillRect(-.283,-1.49,.566,1.49);
  }
  return {init,event,step,hud,build,flat,sign,blocked,limit:38,shadows:23,
    summary:s=>"도착 "+s.done+"층 · 정중앙 착지 "+s.clean+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
