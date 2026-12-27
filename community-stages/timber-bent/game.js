"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  function init(){
    return {angle:11.45,rate:0,roll:0,spin:0,wind:0,left:0,right:0,move:0,age:0,exact:0,slip:0};
  }
  const ready=s=>Math.abs(s.angle-90)<3.15&&Math.abs(s.roll)<1.711;
  function event(s,i,type){
    if(s.move||s.cooldown)return;
    if(type==="down"&&i.key||type==="up"&&!i.key&&!i.drag&&i.hold<.268){
      s.cooldown=.281;
      if(!ready(s)){
        s.spin+=s.roll>=0?2.4:-2.4;
        tell(s,"핀 구멍을 맞추세요","miss",.476);
        return;
      }
      const exact=Math.abs(s.angle-90)<1.181&&Math.abs(s.roll)<.68;
      if(exact)s.exact++;
      s.score+=exact?3354:2568;
      s.move=1.433;s.done++;s.slip=0;
      tell(s,"고정 "+s.done+"/3","hit",1);
    }
  }
  function step(s,i,dt){
    if(s.move){
      s.move=Math.max(0,s.move-dt);
      s.angle=approach(s.angle,90,8.537);s.roll=approach(s.roll,0,7.416);
      if(!s.move){
        if(s.done===3){s.score+=Math.round(71*(50-s.elapsed));return win(s);}
        Object.assign(s,init(),{exact:s.exact});
      }
      return;
    }
    s.age+=dt;
    const pull=i.drag?clamp((i.startY-i.y)*5.432,-1,1):-i.ay;
    const bias=i.drag?clamp((i.x-i.startX)*6.737,-1,1):i.ax;
    s.left=approach(s.left,clamp(pull-bias*.79,-1,1.26),6.483);
    s.right=approach(s.right,clamp(pull+bias*.79,-1,1.26),6.483);
    const lift=.5*(s.left+s.right);
    const side=1-2*(s.done%2);
    s.wind=clamp(s.age*.421)*((2.03+s.done*.614)*Math.sin(1.824*s.age+.61)+side*(1.932+s.done*.647));
    s.spin+=dt*((s.right-s.left)*18.267+s.wind*3.16-4.384*s.spin-s.roll*1.674);
    s.roll+=s.spin*dt;
    s.slip=clamp(s.slip+dt*(Math.abs(s.roll)>8.3?3.581:-6.245));
    if(s.slip>=1)return fail(s,"밧줄이 한쪽으로 쏠려 넘어졌어요");
    const haul=lift*(11.681-s.done*.831);
    s.rate=approach(s.rate,haul*(1-.023*Math.abs(s.roll)),4.65);
    s.angle=Math.max(9.374,s.angle+s.rate*dt);
    if(s.angle>98.72)return fail(s,"수직을 지나 뒤로 넘어졌어요");
  }
  function hud(s){
    const off=Math.abs(s.roll)>1.711;
    const cue=ready(s)?"탭 · 핀 고정":off?(s.roll>0?"← 왼쪽으로 끌기":"오른쪽으로 끌기 →"):s.angle>93?"↓ 아래로 끌어 되돌리기":"↑ 위로 끌어 두 줄 당기기";
    return {label:"골조",count:s.done+"/3",metric:"수평계",reading:s.angle.toFixed(1)+"° / 90°",gauge:[.5+s.roll/17,.401,.599],
      cue,hot:Math.abs(s.roll)>6||s.angle>94};
  }
  function build(k){
    const {T,group,main,box,cylinder,rod,m,mat,v,look,color}=k;
    const field=pasture(k,{length:25,edge:12.3});
    for(const d of [-1,1])field.fence(d*9.132,-11,d*9.132,19);
    field.fence(-9.132,19,9.132,19);field.bake();
    const pine=k.timber(0xba6125),larch=k.timber(0xd98737),iron=mat(0x3a4247,.454,.475);
    const stripe=new T.MeshBasicMaterial({color:color(0xffcb34)});
    const floor=group();
    for(let n=0;n<38;n++)box(floor,n%2?pine:m.wood,0,.107,1.428-.372*n,5.316,.204,.358);
    for(const d of [-1,1]){
      box(floor,larch,2.52*d,.223,-5.376,.362,.226,14.183);
      for(let j=0;j<12;j++)cylinder(floor,iron,d*2.52,.348,1-j*1.207,.054,.048,.054,6);
    }
    const distance=5.617;
    const frames=Array.from({length:3},(_,j)=>{
      const stand=group(main,0,.379,(j-2)*distance);
      const truss=group(stand);
      for(const d of [-1,1]){
        box(truss,pine,2.254*d,1.866,0,.236,3.792,.245,.018);
        box(truss,larch,1.14*d,4.321,0,2.775,.222,.243,.019).rotation.z=-d*.501;
        box(truss,larch,d*1.763,3.109,0,1.309,.155,.206).rotation.z=-d*.785;
        box(stand,iron,d*2.254,.013,0,.429,.214,.448,.023);
        for(const h of [-1,1]){
          box(truss,iron,d*2.254,3.639,h*.136,.261,.349,.049);
          cylinder(truss,m.steel,d*2.254,3.641,h*.181,.057,.058,.057,6).rotation.x=Math.PI/2;
          box(truss,iron,d*2.254,.259,h*.138,.249,.461,.068);
        }
      }
      box(truss,pine,0,3.641,0,5.087,.221,.255,.021);
      box(truss,larch,0,4.246,0,.162,1.305,.191);
      box(truss,iron,0,4.881,.17,.327,.231,.062);
      const bolts=[-1,1].map(d=>{
        const p=group(stand,d*2.254,.246,.527);
        cylinder(p,m.steel,0,0,0,.069,.597,.069,8).rotation.x=Math.PI/2;
        cylinder(p,stripe,0,0,.317,.116,.093,.116,6).rotation.x=Math.PI/2;
        return p;
      });
      return {truss,stand,bolts};
    });
    const rig=group();
    const lines=[-1,1].map((d,j)=>{
      const x=d*3.241;
      box(rig,m.walnut,x,2.762,-1.746,.18,5.529,.194);
      rod(rig,m.wood,[x,.02,-3.995],[x,4.726,-1.746],.09);
      rod(rig,m.cream,[x,.02,1.236],[x,5.183,-1.746],.035);
      cylinder(rig,m.iron,x,5.481,-1.713,.217,.278).rotation.z=Math.PI/2;
      cylinder(rig,m.brass,x,5.481,-1.713,.157,.334).rotation.z=Math.PI/2;
      const cart=group(rig,x,0,.714);
      const axis=group(cart,0,.94,0);
      box(cart,m.walnut,0,.446,0,.691,.894,.589);
      cylinder(axis,m.iron,0,0,0,.314,.821).rotation.z=Math.PI/2;
      for(let n=-4;n<=4;n++)k.ring(axis,m.cream,.061*n,0,0,.321,.034).rotation.z=Math.PI/2;
      box(axis,m.iron,d*.483,.113,0,.064,.313,.069);
      cylinder(axis,m.brass,d*.592,.244,0,.038,.241).rotation.z=Math.PI/2;
      rod(rig,m.cream,[x,5.506,-1.533],[x,1.066,.988],.049);
      const builder=competitor(k,{kit:j?0xffbb31:0xe65618,helmet:true,winter:true,skin:j?0xa56442:0xf4c090});
      rig.add(builder.root);
      builder.root.position.set(x+d*1.043,.005,.713);
      builder.root.rotation.y=d>0?Math.PI:0;
      return {d,x,axis,builder,rope:mooring(k,m.cream,.043,14)};
    });
    for(let j=0;j<10;j++){
      const log=box(main,j%2?pine:m.wood,-7.526+(j%4)*.423,.213+.286*Math.floor(j/4),-6.263,.396,.278,5.149,.015);
      log.rotation.y=-.268;
    }
    const bar=group(rig,0,1.115,.079);
    box(bar,iron,0,0,0,1.631,.254,.119,.043);
    box(bar,m.cream,0,0,.076,1.47,.174,.073,.034);
    const bead=k.oval(bar,stripe,0,0,.133,.084);
    for(const d of [-1,1])box(bar,m.coal,d*.138,0,.126,.022,.173,.012);
    return (s,t,i,ending)=>{
      const a=k.focus;
      const current=clamp(s.done-(s.move?1:0),0,2);
      const stage=frames[current];
      const z=stage.stand.position.z;
      const u=s.move&&current<2?clamp((1.12-s.move)/1.12):0;
      const shift=z+u*u*(3-2*u)*distance;
      rig.position.z=shift;
      const collapse=s.mode==="failed"?clamp(ending*1.678)**2:0;
      const theta=s.mode==="menu"?.829:s.angle*Math.PI/180;
      frames.forEach(({stand,truss,bolts},n)=>{
        stand.visible=n<=current||n===current+1&&u>.291;
        stand.position.x=n>current?-7.182*(1-clamp((u-.291)/.709)):0;
        const tilt=n<current?Math.PI/2:n===current?theta:.195;
        truss.rotation.set(Math.PI/2-tilt+(n===current?collapse*(s.angle>90?-1.482:tilt):0),0,0);
        truss.matrixAutoUpdate=false;truss.updateMatrix();
        truss.matrix.elements[4]=n===current?s.roll*.019:0;
        bolts.forEach(p=>{
          p.visible=n<=current;
          p.position.z=n<s.done?.001:.56;
        });
      });
      stage.truss.updateWorldMatrix(true,false);
      lines.forEach(({d,x,axis,builder,rope})=>{
        const force=d<0?s.left:s.right;
        const p=stage.truss.localToWorld(v(d*2.25,3.65,.096));
        rope.obj.visible=!s.move;
        rope.lay(p,v(x,5.58,shift-1.61),.139-.084*force);
        const spin=theta*14.17+s.roll*d*.23;
        axis.rotation.x=spin;
        builder.pose({h:.86,lean:.229,legsAt:[-1,1].map(h=>[h*.183,-.772,h*.141]),
          armsAt:[[-.037,.012,-.313],[.47,.081+.244*Math.cos(spin),-.238*d*Math.sin(spin)]]});
      });
      bead.position.x=clamp(s.roll*.085,-.63,.63);
      stripe.color.copy(color(ready(s)?0x32f7ac:0xffb426));
      bar.visible=!s.move&&s.mode==="running";
      bar.position.y=.703+3.451*Math.sin(theta);
      bar.position.z=.317+3.651*Math.cos(theta);
      const back=k.portrait?17.143:9.744;
      const lift=lerp(3.833,1.342,clamp(s.angle/90)*(1-u));
      look(v(lerp(1.591,5.846,a),lerp(lift,1.476,a),shift+lerp(back,k.portrait?17.838:9.781,a)),
        v(0,lerp(2.193,2.207,a),shift+1.181),0,k.portrait?61:47);
      k.burst(s,stage.stand.position,.568);
    };
  }
  function flat(c,s){
    c.translate(0,3);c.rotate((s.angle-90)*Math.PI/180);
    c.fillStyle="#7e4423";c.fillRect(-.177,-6,.354,6);c.fillRect(-2.5,-6,5,.397);
  }
  return {init,event,step,hud,build,flat,limit:50,shadows:18,mist:[0xc6dcdb,23,87],summary:s=>"골조 3개 · 정밀 "+s.exact+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
