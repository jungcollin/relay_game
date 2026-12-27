"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const order=[2,1,3,0,4,5];
  const position=j=>-.99+j*.407;
  const targetAt=x=>clamp(Math.round(((x-.5)*5.36+.99)/.407),0,5);
  const band=s=>[.62+s.done*.014,.87-s.done*.006];
  const index=s=>order[Math.min(s.done,5)];
  function depthBand(s){
    const target=.76-.47*s.cool+.114*Math.sin(2*Math.PI*s.cool*1.9);
    return [target-.132,target+.132];
  }
  function init(){
    return {heat:.24,cycle:0,phase:"forge",selected:2,hammer:0,strikeX:0,hits:Array(6).fill(0),
      quality:0,depth:0,cool:0,strain:0};
  }
  function miss(s,text){
    s.miss++;s.cooldown=.83;
    s.cycle=0;
    tell(s,text+" · "+s.miss+" / 3","miss");
    if(s.miss>=3)fail(s,"쇠가 갈라졌어요");
  }
  function event(s,i,type){
    if(type==="key"&&i.ax)s.selected=clamp(s.selected+i.ax,0,5);
    if(type!=="down"||s.cooldown||s.phase!=="forge")return;
    if(i.hit!=null)s.selected=i.hit;
    else if(!i.key)s.selected=targetAt(i.x);
    s.strikeX=position(s.selected);
    s.hammer=1;
    if(s.selected!==index(s)){miss(s,"표시를 겨냥하세요");return;}
    if(!inside(s.heat,band(s))) {miss(s,s.heat<band(s)[0]?"쇠가 식었어요":"너무 뜨거워요");return;}
    const perfect=Math.abs(s.heat-.77)<.042;
    s.hits[s.selected]=1;s.done++;
    s.quality+=Number(perfect);
    s.score+=perfect?450:250;
    s.cooldown=.87;s.cycle=0;
    tell(s,perfect?"정확한 타격":"단조 성공","hit");
    if(s.done===6)s.phase="lift";
  }
  function step(s,i,dt) {
    s.hammer=Math.max(0,s.hammer-2.86*dt);
    if(s.phase==="lift"&&!s.cooldown){
      s.phase="cool";s.heat=.92;
      tell(s,"누르면 담그고 떼면 올라와요","slide",1.9);
    }
    if(s.phase==="cool"){
      const d=depthBand(s);
      s.depth=clamp(s.depth+(i.held?.46:-.36)*dt);
      if(inside(s.depth,d)){
        s.cool=clamp(s.cool+dt*.087);
        s.score+=dt*64;
      }
      s.heat=.92-.89*s.cool;
      s.strain=clamp(s.strain+dt*(s.depth>d[1]+.12?1.6:-.57));
      if(s.strain===1){
        miss(s,"너무 깊었어요");
        s.strain=s.depth=0;
      }
      if(s.cool===1){s.phase="polish";s.cooldown=1.1;tell(s,"담금질 성공");}
      return;
    }
    if(s.phase==="polish"){
      s.depth=approach(s.depth,0,6);
      if(!s.cooldown)win(s);
      return;
    }
    if(s.phase==="lift")return;
    if(s.cooldown){s.heat=approach(s.heat,.24,4);return;}
    s.cycle+=dt;
    const u=s.cycle/(5.74-.24*s.done);
    s.heat=.23+.735*Math.sin(clamp(u)*Math.PI);
    if(u>=1)miss(s,"타격 시기를 놓쳤어요");
  }
  function hud(s){
    if(s.phase==="cool"||s.phase==="polish"){
      const d=depthBand(s);
      return {label:"담금질",count:Math.floor(100*s.cool)+"%",metric:"물에 잠긴 깊이",
        gauge:[s.depth,...d],reading:"실수 "+s.miss+" / 3",hot:inside(s.depth,d),
        cue:s.phase==="polish"?"":s.depth<d[0]?"길게 눌러 담그세요":s.depth>d[1]?"손을 떼세요":"깊이를 유지하세요"};
    }
    const ok=inside(s.heat,band(s));
    return {label:"칼날 단조",count:s.done+" / 6",metric:"쇠의 열기",gauge:[s.heat,...band(s)],
      reading:"실수 "+s.miss+" / 3",hot:ok,cue:s.phase==="lift"?"수조로 이동":s.cooldown?"다음 타격 준비":
        ok?"지금 빛나는 곳을 탭하세요":s.heat>.87?"너무 뜨거워요 · 기다리세요":"빛나는 곳을 보고 기다리세요"};
  }
  function build(k){
    const {T,main,group,box,cylinder,ring,mat,metal,m,heat,scatter,reduced}=k;
    const base=group(main);
    k.contact(main,0,0,0,4.8,2.1);
    box(base,m.walnut,0,.15,0,3.08,.28,1.37,.049);
    for(const x of [-1.19,1.19]){
      box(base,m.iron,x,.16,0,.18,.31,1.42,.02);
      for(const y of [.103,.21])cylinder(base,m.brass,x,y,.727,.033,.037,.033,6).rotation.x=Math.PI/2;
    }
    const muted=metal(0x393d46,.46);
    box(base,muted,0,.397,0,2.2,.236,1.04,.044);
    box(base,m.iron,0,.55,0,1.73,.144,.8,.025);
    box(base,muted,0,.692,0,1.48,.26,.71,.035);
    for(const side of [-1,1]) {
      const lip=box(base,m.iron,side*.902,.917,0,.74,.22,.812,.06);
      lip.rotation.z=.33*side;
    }
    box(base,m.iron,0,1.035,0,2.84,.339,1.02,.065);
    box(base,m.steel,0,1.206,0,2.93,.128,1.065,.032);
    const horn=cylinder(base,muted,1.781,1.09,0,.06,.823,.275,44);horn.rotation.z=-Math.PI/2;
    for(const x of [-1,-.76,.76,1])cylinder(base,m.steel,x,1.036,.516,.063,.045,.063,6).rotation.x=Math.PI/2;
    const billet=mat(0x811804,.31,.49,{side:T.DoubleSide});
    billet.onBeforeCompile=shader=>{
      shader.vertexShader="varying vec3 local;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nlocal=position;");
      shader.fragmentShader="varying vec3 local;\n"+shader.fragmentShader.replace("#include <emissivemap_fragment>",`
        #include <emissivemap_fragment>
        vec2 q=vec2(local.x,local.y+local.z*.56);
        float scale=sin(q.x*42.+sin(q.y*83.))+sin(dot(q,vec2(45.,124.)))+sin(q.x*26.-q.y*70.);
        float rust=fract(sin(dot(floor(q*vec2(191.,623.)),vec2(12.99,74.3)))*42337.34);
        float crust=smoothstep(-.7,2.7,scale+rust)*rust*.58;
        float heat=.18+.84*smoothstep(1.26,1.51,local.y);
        totalEmissiveRadiance*=mix(vec3(1.,.15,.03),vec3(1.18,.8,.59),heat)*(1.-.73*crust);
        diffuseColor.rgb*=.48+.28*heat-.31*crust;
      `);
    };
    const blade=new T.BufferGeometry(),count=64,points=new Float32Array((count+1)*12),indices=[];
    for(let j=0;j<count;j++)for(let a=0;a<4;a++){
      const p=j*4+a,q=j*4+(a+1)%4;indices.push(p,q,p+4,q,q+4,p+4);
    }
    indices.push(0,1,2,2,3,0,count*4,count*4+2,count*4+1,count*4,count*4+3,count*4+2);
    blade.setIndex(indices);blade.setAttribute("position",new T.BufferAttribute(points,3));
    const sword=group(main);
    k.mesh(sword,billet,blade);
    const handle=group(sword,-1.64,1.342,0);
    box(handle,m.walnut,-.23,0,0,.78,.19,.18,.043);
    for(let n=0;n<7;n++)ring(handle,m.leather,-.54+.078*n,0,0,.119,.023).rotation.y=Math.PI/2;
    box(handle,m.brass,.19,0,0,.12,.46,.57,.044);
    box(handle,m.iron,.274,0,0,.253,.118,.176);
    const tip=group(main);
    const aim=mat(0xfffcca,.1,.22,{emissive:0xb56f1b});
    for(const a of [-1,1]){
      const brim=box(tip,aim,a*.103,0,0,.303,.075,.051);
      brim.rotation.z=.56*a;
    }
    const cursor=ring(main,m.cream,0,1.56,0,.178,.024);
    const glow=new T.MeshBasicMaterial({color:0xfbaf2a,transparent:true,opacity:.56,depthWrite:false});
    const area=ring(tip,glow,0,-.262,0,.203,.024);
    for(let n=0;n<6;n++){
      const handle=k.target(box(main,glow,position(n),1.396,0,.403,.51,.756),n);
      handle.visible=false;
    }
    k.cursor=x=>{
      const p=k.v(position(targetAt(x)),1.396,0).applyMatrix4(main.matrixWorld).project(k.camera);
      return [(1+p.x)/2,(1-p.y)/2];
    };
    const hammer=group(main);
    const shaft=cylinder(hammer,m.wood,0,.09,.9,.077,1.94,.095);
    shaft.rotation.x=Math.PI/2;
    for(let n=0;n<9;n++)ring(hammer,m.leather,0,.09,1.13+n*.066,.081,.029).rotation.x=0;
    box(hammer,m.iron,0,0,0,.464,.671,.496,.051);
    box(hammer,m.steel,0,-.363,0,.48,.123,.5,.031);
    box(hammer,m.steel,0,.319,0,.396,.138,.437,.03);
    box(hammer,m.brass,0,.102,0,.485,.098,.516,.021);
    cylinder(hammer,m.wood,0,.091,-.27,.079,.056).rotation.x=Math.PI/2;
    let prev=-1,bath;
    return (s,t)=>{
      const idle=s.mode==="menu",heatValue=idle?.78+.054*Math.sin(t*2):s.heat;
      const cooling=s.phase==="cool"||s.phase==="polish";
      if(cooling&&!bath)bath=quenchBath(k);
      base.visible=hammer.visible=!cooling;
      if(bath){
        bath.group.visible=cooling;
        if(cooling)bath(t,s.depth*s.heat*1.7);
      }
      sword.position.set(cooling?-.08:0,cooling?.26-.96*s.depth:0,0);
      if(!reduced&&s.phase==="lift")sword.position.y+=.38*clamp(1-s.cooldown*2);
      sword.rotation.z=cooling?-.18:0;
      heat(billet,heatValue);
      k.flame.intensity+=heatValue*2;
      const formed=s.hits.join("");
      if(prev!==formed){
        for(let n=0;n<=count;n++){
          const u=n/count;
          const x=-1.27+2.59*u;
          const struck=s.hits.reduce((a,v,j)=>a+v*Math.exp(-((x-position(j))**2)*16),0);
          const thin=clamp(struck);
          const edge=.202+.089*thin;
          const y=.216-.123*thin;
          const taper=1-s.hits[5]*clamp((u-.75)*4)*.981;
          const xx=x+(u**2)*s.done*.06;
          points.set([xx,1.271,-edge*taper,xx,1.27+y,-edge*taper*.75,
            xx,1.271+y,edge*taper*.71,xx,1.271,edge*taper],n*12);
        }
        blade.attributes.position.needsUpdate=true;blade.computeVertexNormals();prev=formed;
      }
      tip.visible=cursor.visible=!idle&&s.mode==="running"&&!s.hammer&&s.phase==="forge";
      tip.position.set(position(index(s)),1.822+(reduced?0:.041*Math.sin(6*t)),0);
      cursor.position.x=position(s.selected);
      area.material.opacity=inside(heatValue,band(s))?1:.61;
      const travel=s.hammer?Math.sin(Math.PI*Math.pow(1-s.hammer,.55)):0;
      hammer.position.set(s.hammer?s.strikeX:idle?.51:position(s.selected)+.29,2.39-.506*travel,0);
      hammer.rotation.z=(1-travel)*-.34;
      hammer.rotation.y=.934;
      if(!cooling)scatter(s.impact,s.strikeX,1.486,0,1.19);
      if(!reduced)main.position.y=-travel*s.impact*.044;
    };
  }
  function flat(ctx,s){
    if(s.phase==="cool"||s.phase==="polish"){
      ctx.fillStyle="#1883ad";ctx.fillRect(-1.85,.12,3.7,1);
      ctx.fillStyle="#ffcf83";ctx.fillRect(-1.6,s.depth-.51,3.2,.14);return;
    }
    ctx.fillStyle="#243441";ctx.fillRect(-1.7,.3,3.4,.56);
    ctx.fillStyle="hsl("+s.heat*43+" 98% "+(s.heat*60+15)+"%)";ctx.fillRect(-1.68,-.1,3.36,.4);
    ctx.fillStyle="#fffa99";ctx.fillRect((index(s)-2.5)*.57-.1,-.25,.2,.14);
    ctx.fillStyle="#12161f";ctx.fillRect((s.selected-2.5)*.57-.2,-1+s.hammer*.48,.4,.56);
  }
  return {limit:52,width:5.24,aim:1.43,angle:.36,init,event,step,hud,build,flat,
    summary:s=>"칼날 여섯 구간 완성 · 정타 "+s.quality+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
