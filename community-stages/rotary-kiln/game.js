"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  function init(){return {heat:.373,fuel:.44,pitch:.489,goal:.489,angle:0,stone:0,fire:0,damage:0};}
  function event(s,i,type){
    if(type==="move")s.goal=clamp(.5+(i.x-.5)*1.7);
  }
  function step(s,i,dt){
    if(s.cooldown)return;
    if(s.done===4){win(s);return;}
    s.goal=clamp(s.goal+i.ax*.627*dt);
    s.pitch=approach(s.pitch,s.goal,3.466);
    s.fuel=clamp(s.fuel+dt*(i.held?.254:-.196));
    s.heat=approach(s.heat,.096+.909*s.fuel,1.633);
    s.angle+=dt*(1.42+s.fuel*.84);
    s.stone=clamp(s.stone+dt*(.031+.181*s.pitch+.006*s.done));
    s.damage=clamp(s.damage+dt*(s.heat>.88?.625:-.193));
    if(s.damage>=1){fail(s,"내화벽이 녹았어요");return;}
    if(s.stone>.29&&s.stone<.75&&s.heat>.376){
      s.fire=clamp(s.fire+dt*(s.heat-.19)*(.464-s.done*.031));
    }
    if(s.stone>=1){
      if(s.fire<1){fail(s,"덜 익은 돌이 나왔어요");return;}
      s.done++;s.score+=640+Math.round(200*(1-s.damage));
      s.stone=s.fire=0;s.cooldown=1.044;
      tell(s,s.done+"톤 배출","hit",1.01);
    }
  }
  function hud(s){
    const zone=s.stone<.283?"원료 투입":s.stone<.756?"소성 구간":"냉각";
    return {label:"클링커",count:s.done+" / 4 t",metric:zone,reading:"소성 "+Math.floor(s.fire*100)+"%  ·  기울기 "+Math.round(s.pitch*100),
      gauge:[s.heat,.51,.84],cue:s.cooldown?"":s.heat>.803?"손을 떼서 식히세요":s.stone>.755&&s.fire<1?"길게 눌러 온도를 올리세요":
        s.fire>=1?"오른쪽으로 끌어 꺼내세요":s.stone>.21&&s.pitch>.34?"왼쪽으로 끌어 천천히":s.heat<.512?"눌러서 연료 공급":"불길 안에서 익히세요",hot:s.damage>.18};
  }
  function build(k){
    const {T,m,main,group,cylinder,box,ring,oval,mat,path}=k;
    k.contact(main,0,0,0,5.249,2.04);
    box(main,m.iron,0,.143,0,4.594,.276,1.73,.065);
    const tube=group(main,0,1.61,-.04),drum=group(tube);
    const casing=k.metal(0x465d60,.51);
    const hull=k.mesh(tube,casing,new T.CylinderGeometry(.596,.596,3.63,48,1,true,Math.PI*.34,Math.PI*1.32));
    hull.rotation.z=Math.PI/2;casing.side=T.DoubleSide;
    const liner=k.mat(0x442016,.36,.55,{side:T.DoubleSide});
    const core=k.mesh(tube,liner,new T.CylinderGeometry(.545,.545,1.671,48,1,true,Math.PI*.34,Math.PI*1.32));
    core.rotation.z=Math.PI/2;
    box(tube,m.bronze,0,-.512,.276,3.632,.098,.143,.03);
    box(tube,m.steel,0,.512,.276,3.632,.086,.143,.03);
    for(const x of [-1.824,-1.436,-.873,.873,1.436,1.824]){
      ring(drum,Math.abs(x)===.873?m.brass:m.iron,x,0,0,.593,.049).rotation.y=Math.PI/2;
      if(Math.abs(x)!==1.436){
        for(let n=0;n<12;n++){
          const a=n*Math.PI/6;
          const joint=group(drum,x,0,0);joint.rotation.x=a;
          box(joint,m.bronze,0,.62,0,.121,.126,.157,.017);
        }
      }
    }
    const jacks=[-1,1].map(dir=>{
      const frame=group(main,dir*1.43,.249,-.26);
      box(frame,m.enamel,0,.301,0,.42,.602,.616,.041);
      cylinder(frame,m.brass,0,.617,0,.247,.138);
      return cylinder(frame,m.steel,0,.6,0,.157,1.06);
    });
    const firing=mat(0xff7709,.26,.44);
    const burners=Array.from({length:7},(_,j)=>{
      const x=-.72+.241*j;
      cylinder(tube,m.bronze,x,-.639,0,.068,.273);
      return oval(tube,firing,x,-.292,-.27,.065,.196,.101);
    });
    path(main,m.bronze,[[-1.51,.328,.442],[-.944,.417,.62],[0,.51,.68],[0,.97,-.17]],.078);
    const lump=group(tube);
    const clinker=mat(0x755235,.21,.736);
    for(let j=0;j<14;j++){
      const a=j*2.41;
      const part=k.mesh(lump,clinker,new T.DodecahedronGeometry(.083+k.random()*.059),
        Math.cos(a)*.112,(k.random()-.5)*.223,Math.sin(a)*.11);
      part.rotation.set(a,j*.1,0);
    }
    const pile=Array.from({length:4},(_,n)=>{
      cylinder(main,m.bronze,1.586-n*.427,.323,.62,.192,.113,.167,9);
      return k.mesh(main,m.coal,new T.IcosahedronGeometry(.154),1.586-n*.427,.473,.62);
    });
    return (s,t)=>{
      const idle=s.mode==="menu";
      tube.rotation.z=-.046-.338*(idle?.724:s.pitch);
      drum.rotation.x=k.reduced?0:idle?t*.772:s.angle;
      jacks.forEach((j,n)=>{
        const h=.816+(n?1:-1)*Math.sin(tube.rotation.z)*1.43;
        j.position.y=.491+h*.5;j.scale.y=h;
      });
      const heat=idle?.786:s.heat;
      k.heat(firing,heat);
      k.heat(clinker,idle?.726:s.fire*.83);
      k.heat(liner,.521*heat);
      burners.forEach((obj,j)=>obj.scale.y=.07+heat*(k.reduced?.194:.233+.086*Math.sin(j+t*28)));
      lump.rotation.z=k.reduced?0:-s.angle*1.61;
      const p=idle?.538:s.cooldown?1:s.stone;
      lump.position.set(-1.736+p*3.52,-.243,.127);
      if(s.cooldown)lump.position.y-=(1-s.cooldown)**2*.566;
      lump.visible=s.cooldown<.001||s.cooldown>.36;
      pile.forEach((obj,j)=>obj.visible=j<s.done);
      k.flame.position.set(0,1.28,.21);k.flame.intensity=.25+heat*2.36;
      k.scatter(s.impact,1.558,.478,.432,.59);
    };
  }
  function flat(ctx,s){
    ctx.rotate(.386*s.pitch);
    ctx.fillStyle="#373938";ctx.fillRect(-1.86,-.483,3.72,.964);
    ctx.fillStyle="#dc6d22";ctx.fillRect(-.82,-.376,1.64,.752);
    ctx.fillStyle="#f2dbb7";ctx.beginPath();ctx.arc(-1.76+s.stone*3.52,0,.237,0,Math.PI*2);ctx.fill();
  }
  return {init,event,step,hud,build,flat,limit:66,aim:1.35,angle:.238,width:5.273,summary:()=>"충분히 익힌 클링커 4톤"};
})();
if(typeof module!=="undefined")module.exports=game;
