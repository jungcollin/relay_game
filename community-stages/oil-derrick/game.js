"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const rock=[["사암",.28,.793,.442],["이암",.58,1.088,.634],["석회암",.82,1.281,.731],["유층",1,.831,.461]];
  function init(){
    return {depth:0,load:.441,aim:.441,goal:.442,width:.155,mud:.652,stick:0,kick:0,motor:0,
      pump:0,pumping:false,turn:0,pulses:0,fit:0,red:0};
  }
  function event(s,i,type){
    if(type==="move"&&i.drag)s.aim=clamp(.5+(i.y-.5)*1.826,.08,.981);
  }
  function step(s,i,dt){
    const [,end,hard,wob]=rock[s.done];
    s.goal=wob+.043*Math.sin(s.depth*39.391)+.019*Math.cos(s.elapsed*1.791);
    s.width=.164-.018*s.done;
    s.aim=clamp(s.aim+i.ay*dt*.574,.08,.981);
    s.load=approach(s.load,s.aim,6.927);
    const pumping=i.held&&!i.drag&&(!!i.key||i.choice===0||i.hold>.139);
    if(pumping&&!s.pumping){s.pulses++;s.feedback="hit";}
    s.pumping=pumping;
    s.pump=approach(s.pump,pumping?1:0,pumping?8.15:14.836);
    s.turn+=dt*s.pump*11.348;
    const loss=.058+.013*s.done+.067*s.load;
    s.mud=clamp(s.mud+dt*(.371*s.pump-loss));
    const diff=s.load-s.goal;
    s.stick=clamp(s.stick+dt*(diff>s.width?1.85*(diff-s.width)+.184:-.451));
    s.kick=clamp(s.kick+dt*(s.mud<.354?.426+1.24*(.354-s.mud):-.491));
    if(s.kick>=1)return fail(s,"압력이 떨어져 유정이 분출했어요");
    if(s.stick>=1)return fail(s,"너무 세게 눌러 드릴이 걸렸어요");
    const pressure=clamp(1-Math.abs(s.mud-.582)*2.439);
    const weight=clamp(1-Math.max(0,Math.abs(diff)-s.width*.31)*4.972);
    s.fit=pressure*weight;
    s.motor+=dt*(5.376+7.229*s.load)*(1-s.stick*.918);
    s.depth=clamp(s.depth+dt*(.00197+.0379*s.fit)/hard);
    s.red=Math.max(s.red,s.kick,s.stick);
    if(s.depth>=end){
      s.done++;s.score+=1867;
      if(s.done===4){
        s.score+=Math.round((52-s.elapsed)*115+1326*(1-s.red));return win(s);
      }
      tell(s,rock[s.done][0]+" 진입","ok",.847);
    }
  }
  function hud(s){
    const diff=s.load-s.goal;
    const cue=s.mud<.422?"펌프 꾹 누르기":s.mud>.769?"펌프에서 손 떼기":
      diff>s.width?"↑ 위로 끌어 힘 줄이기":diff< -s.width?"↓ 아래로 끌어 힘 늘리기":s.mud<.491?"펌프 짧게 누르기":"초록 칸 유지 · 펌프 신호 대기";
    return {label:rock[Math.min(3,s.done)][0],count:Math.floor(s.depth*100)+"%",metric:"드릴을 누르는 힘",
      reading:"압력 "+Math.ceil(s.mud*100)+"%",gauge:[s.load,s.goal-s.width,s.goal+s.width],
      hot:s.kick>.274||s.stick>.27||s.mud<.41||Math.abs(diff)>s.width,cue,
      active:s.pump>.46?0:-1};
  }
  function build(k){
    const {T,m,v,main,group,mat,rod,path,cylinder,box,ring,mesh,range,instances}=k;
    const steel=k.metal(0x54616d,.352),black=mat(0x182327,.36,.461);
    const yellow=mat(0xffb820,.382,.51),red=mat(0xdf4117,.284,.492);
    const mud=mat(0x673517,.133,.163),crude=mat(0x141619,.19,.134);
    const lit=c=>new T.MeshBasicMaterial({color:c});
    const green=lit(0x3fff9f),danger=lit(0xff3319);
    const deck=group();
    const boards=[],beams=[];
    for(let z=-19;z<=19;z++){
      boards.push([0,-.191,z*.32,11.871,.313,.317,z%2?0x94542d:0xaf7444]);
      for(const side of [-1,1]){
        beams.push([side*5.884,.027,z*.32,.253,.073,.311,z%2?0x231c15:0xffba34]);
        if(z%5===0)beams.push([side*5.868,.527,z*.32,.111,1.126,.097,0xffa82f]);
      }
    }
    for(const side of [-1,1]){
      beams.push([side*5.868,1.081,0,.093,.143,11.897,0xffa82f]);
      for(const e of [-1,1]){
        const d=e<0?2.741:4.326;
        rod(deck,red,[d*side,0,e*2.394],[side*1.172,16.239,e*1.044],.133);
        box(deck,steel,d*side,.25,e*2.394,.674,.55,.696);
      }
      const upright=(j,e)=>[side*lerp(e<0?2.741:4.326,1.172,j/8),j*2.029,e*lerp(2.394,1.044,j/8)];
      for(let j=0;j<8;j++){
        rod(deck,red,upright(j,-1),upright(j,1),.058);
        rod(deck,steel,upright(j,-1),upright(j+1,1),.052);
        rod(deck,steel,upright(j,1),upright(j+1,-1),.052);
        if(j>4)rod(deck,red,upright(j,1),[-upright(j+1,1)[0],(j+1)*2.029,upright(j+1,1)[2]],.061);
        const [x,y,z]=upright(j,-1);
        rod(deck,red,[x,y,z],[-x,y,z],.061);
        rod(deck,steel,[x,y,z],[-upright(j+1,-1)[0],(j+1)*2.029,upright(j+1,-1)[2]],.047);
      }
    }
    instances(new T.BoxGeometry(),k.timber(0xffffff),boards,true);
    instances(new T.BoxGeometry(),mat(0xffffff),beams,true);
    box(deck,steel,0,16.39,0,3.788,.274,3.691);
    for(let j=-8;j<=8;j++)box(deck,black,j*.211,.047,0,.206,.096,3.637);
    const cables=[];
    for(const d of [-1,1]){
      for(let j=-6;j<=6;j++)box(deck,j%2?yellow:black,d*1.872,.063,j*.26,.283,.107,.254);
      cables.push(cylinder(deck,m.steel,d*.427,0,0,.037,1));
      cylinder(deck,m.steel,3.091*d,.456,-1.021,.366,.938);
      for(const h of [.113,.834])cylinder(deck,black,3.091*d,h,-1.021,.411,.087);
    }
    const turn=group(deck,0,.298,0);
    cylinder(deck,black,0,.168,0,1.254,.162);
    cylinder(turn,yellow,0,.118,0,1.117,.243,1.139,24);
    cylinder(turn,black,0,.265,0,.617,.124,.684,10);
    for(let j=0;j<16;j++){
      const a=j*2*Math.PI/16;
      cylinder(turn,m.steel,.943*Math.sin(a),.253,.943*Math.cos(a),.066,.101,.072,6);
      box(turn,j%2?steel:red,.747*Math.sin(a),.252,.747*Math.cos(a),.064,.092,.211).rotation.y=a;
    }
    const shaft=group(turn);
    cylinder(shaft,m.steel,0,4.568,0,.181,9.39,.181,8);
    for(let j=0;j<9;j++){
      cylinder(shaft,steel,0,j+.47,0,.236,.123,.244,12);
      box(shaft,j%2?red:yellow,0,j+.73,.164,.118,.336,.061);
    }
    const hoist=group(deck);
    box(hoist,red,0,.217,0,1.333,.744,.671,.046);
    cylinder(hoist,black,0,-.276,0,.384,.366);
    for(const d of [-1,1]){
      cylinder(hoist,steel,d*.334,.216,.356,.253,.166).rotation.x=1.571;
      cylinder(hoist,yellow,d*.334,.216,.463,.077,.058,.086,6).rotation.x=1.571;
    }
    path(deck,black,[[.762,.764,.417],[1.647,.931,.436],[2.231,.352,.292],[2.743,.26,.251]],.096);
    const pump=group(deck,2.744,.22,.139);
    box(pump,steel,0,.204,0,1.268,.644,1.221);
    cylinder(pump,red,0,.874,0,.416,.848);
    const piston=group(pump);
    cylinder(piston,m.steel,0,1.364,0,.121,.87);
    cylinder(piston,black,0,1.796,0,.284,.123);
    for(const d of [-1,1])rod(pump,m.brass,[d*.319,.336,.324],[d*.319,1.354,.324],.043);
    const meter=group(deck,-1.484,1.596,.973);
    meter.rotation.y=.328;
    cylinder(meter,black,0,-.723,0,.091,1.596);
    cylinder(meter,yellow,0,0,0,.628,.281,.628,48).rotation.x=1.571;
    cylinder(meter,m.cream,0,0,.148,.554,.037,.557,48).rotation.x=1.571;
    for(let j=-12;j<=12;j++){
      const a=j*.194;
      box(meter,j< -3||j>6?red:green,.456*Math.sin(a),.456*Math.cos(a),.177,
        .052,j%3?.094:.157,.031).rotation.z=-a;
    }
    const hand=group(meter,0,0,.192);
    box(hand,m.iron,0,.125,0,.039,.602,.036);
    cylinder(hand,red,0,0,.044,.081,.069).rotation.x=1.571;
    const light=cylinder(deck,green,1.539,.461,1.356,.115,.276);
    const drips=Array.from({length:79},(_,j)=>{
      const p=mesh(deck,mud,new T.IcosahedronGeometry(.064,0));
      return {p,x:range(.44,1.216),a:j*2.399,q:range(.563,1.216)};
    });
    return (s,t,i,ending)=>{
      const menu=s.mode==="menu",boom=s.kick>=1,opening=s.mode==="cleared";
      turn.rotation.y=menu?t*3:s.motor;
      const drop=s.depth*5.747;
      hoist.position.y=9.341-drop;
      for(const rope of cables){
        rope.scale.y=16.276-hoist.position.y;
        rope.position.y=16.276-rope.scale.y*.5;
      }
      shaft.position.y=-drop;
      piston.position.y=.291*Math.sin(s.turn);
      hand.rotation.z=(.5-s.mud)*4.644;
      light.material=s.kick>.073||s.stick>.07?danger:green;
      drips.forEach(({p,x,a,q},j)=>{
        const f=(q*t*1.236+j*.3483)%1;
        const power=boom?6.055:opening?2.71:s.pump*.971+s.kick*1.719;
        p.visible=power>.138&&f<power;
        const r=x*(.353+f*1.287);
        p.material=boom||opening?crude:mud;
        p.position.set(Math.sin(a)*r,.53+4*f*(1-f)*power*q,Math.cos(a)*r);
        p.scale.set(.77,1+power*.497,.77);
      });
      const shake=k.reduced?0:Math.max(s.stick,s.kick)*.051*Math.cos(t*26);
      if(menu)k.look(v(3.25,2.571,6.242),v(.031,2.652,0),0,k.portrait?79:53);
      else if(k.portrait)k.look(v(2.731+shake,4.231,7.118),v(.344,2.634,0),shake,81);
      else k.look(v(3.11+shake,3.07,5.827),v(.062,1.838,0),shake,51);
      k.burst(s,v(0,.663,0),.537);
    };
  }
  function flat(c,s){
    c.fillStyle="#353039";c.fillRect(-4.64,-7,9.28,14);
    c.fillStyle="#e69825";c.fillRect(-.591,-6,.982,s.depth*10+1);
    c.fillStyle="#69eda1";c.fillRect(1.32,4-s.mud*8,1.651,s.mud*8);
    c.fillStyle="#f6f3ed";
    for(const t of [.354,.784])c.fillRect(1.13,4-t*8,2.031,.077);
  }
  return {init,event,step,hud,build,flat,choices:["펌프"],limit:52,mist:[0xecbd82,21,62],shadows:11,
    summary:s=>"심도 "+Math.floor(s.depth*100)+"% · 펌프 "+s.pulses+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
