"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const instrument=typeof module!=="undefined"?require("../sdk/v2/festival/instrument"):touchInstrument;
  const mark=0.42;
  const music=instrument({notes:[523,587,659,784,880],strings:false,limit:34,mark,tip:"빛을 기다리세요"});
  function build(k){
    const {T,main,group,v,mesh,ring,cylinder,oval,mat,metal,rod,path,color}=k;
    const halo=lanternLight(k),brass=metal(0xeeba66),steel=metal(0x6d8eaa,.215);
    const blue=mat(0x0e2644,.141,.333),ice=mat(0xb3fbff,.155,.178,{emissive:color(0x44caf8),emissiveIntensity:.456});
    const pulse=mat(0xffeda7,.132,.236,{emissive:color(0xffc42d),emissiveIntensity:1.346});
    const colors=[0x27aecf,0x4c74da,0x3eccc2,0x8b6bce,0x4776bf];
    const hang=[.897,1.372,1.766,1.209,.796];
    const span=1.691;
    const arch=group();
    for(const d of [-1,1]){
      path(arch,steel,[[d*4.617,2.269,0],[d*3.683,2.754,0],[d*1.414,3.667,0],[0,3.889,0]],.142);
      path(arch,brass,[[d*4.617,2.486,0],[d*3.683,2.971,0],[d*1.414,3.884,0],[0,4.106,0]],.049);
      for(let n=0;n<9;n++){
        const x=n*.538;
        const y=3.843-.108*x-.059*x*x;
        const h=.519+k.random()*.842;
        cylinder(arch,ice,d*x,y+h*.486,0,.01,h,.245,5).rotation.z=-d*.295;
      }
    }
    const anchors=[],chimes=colors.map((tint,j)=>{
      const x=(j-2)*span,top=3.871-.118*Math.abs(x)-.052*x*x;
      const anchor=group(main,x,top,0),h=hang[j],length=h+1.726;
      const stone=group(anchor,0,h-top,0);
      const body=mat(tint,.318,.139,{flatShading:true,emissive:color(tint),emissiveIntensity:.389});
      const casing=mat(tint,.135,.081,{side:T.DoubleSide,flatShading:true,transparent:true,opacity:.459,depthWrite:false});
      rod(anchor,brass,[0,.036,0],[0,h-top,0],.027);
      bezel(k,anchor,0,.02,0,.203,.042,brass);
      for(let n=0;n<3;n++){
        const q=mesh(anchor,n===1?ice:brass,new T.OctahedronGeometry(.138),0,(h-top)*(n+1)*.25,0);
        q.scale.y=n===1?1.648:1;
      }
      const crystal=group(stone);crystal.scale.y=length;
      k.lathe(crystal,casing,0,0,0,[[0,-1],[.416,-.816],[.505,-.222],[.386,-.107],[.15,0],[0,0]],7);
      k.lathe(crystal,body,0,0,0,[[0,-.97],[.336,-.789],[.412,-.211],[0,-.017]],7);
      const spike=mesh(crystal,ice,new T.OctahedronGeometry(.176),0,-.478,.356);spike.scale.set(.796,1.419,.28);
      for(let d=0;d<7;d++){
        const a=d*Math.PI*2/7,X=Math.sin(a),Z=Math.cos(a);
        rod(stone,steel,[X*.501,-.222*length,Z*.501],[X*.415,-.816*length,Z*.415],.017);
      }
      cylinder(stone,brass,0,-.084*length,0,.246,.274,.447,7);
      ring(stone,brass,0,-.214*length,0,.486,.036);
      ring(stone,steel,0,-.809*length,0,.421,.021);
      const wave=ring(stone,pulse,0,0,0,.714,.043);
      const endpoint=group(stone,0,-length,0);
      const beam=halo(crystal,tint,3.129);beam.position.set(0,-.63,.518);
      const spark=halo(endpoint,0xb9f3ff,1.362);
      const tab=group(endpoint,0,-.512,.064);
      inscription(k,tab,0,0,.03,.264,String(j+1),"#ecffff","#113967");
      const line=bezel(k,tab,0,0,.063,.278,.041,steel);
      const swell=bezel(k,endpoint,0,0,.037,.561,.032,ice);
      anchors.push(v());
      return {anchor,crystal,body,spike,endpoint,casing,wave,line,beam,spark,swell,length};
    });
    const droplets=Array.from({length:52},(_,j)=>mesh(main,ice,new T.OctahedronGeometry(.041),k.range(-8,8),0,k.range(-7,-2)));
    const target=v();
    function draw(s,t){
      const idle=s.mode==="menu",width=Math.max(9.903,11.531*k.camera.aspect);
      if(idle)k.look(v(1.491,-2.718,k.portrait?20.681:9.528),v(.151,.526,0),-.068,54);
      else k.look(v(0,-.414,width/k.camera.aspect*.98),v(0,-.237,0),0,54);
      chimes.forEach(({anchor,crystal,body,casing,spike,endpoint,wave,line,beam,spark,swell,length},j)=>{
        const active=idle?j===2:s.lane===j,q=s.decay[j];
        const progress=idle?.59:clamp(s.age/mark);
        anchor.rotation.z=k.reduced?0:.035*Math.sin(t*1.756+j*.716)+q*.115*Math.sin((1-q)*7.124);
        crystal.rotation.y=k.reduced?0:.254*Math.sin(t*1.612+j)+q*.662;
        body.color.copy(color(active?0xffa42e:colors[j]));
        body.emissive.copy(body.color);
        body.emissiveIntensity=active?1.122+progress*.212:.236+q*.477;
        casing.color.copy(color(active?0xffed9a:colors[j]));
        spike.material=active?pulse:ice;
        wave.visible=active;wave.position.y=-length*(.211+progress*.786);
        wave.scale.setScalar(1.075-.256*progress+.037*Math.cos(t*11));
        beam.material.color.copy(color(active?0xffb02a:colors[j]));
        beam.material.opacity=active?.684:.174+.436*q;
        spark.material.color.copy(color(active?0xffce37:0xb9f3ff));
        spark.material.opacity=active?.942:.283+q*.544;
        line.material=active?pulse:s.focus===j?ice:steel;
        swell.visible=q>.273&&!k.reduced;
        swell.scale.setScalar(.213+(1-q)*2.201);
        endpoint.getWorldPosition(anchors[j]);
      });
      droplets.forEach((o,j)=>o.position.y=6-((j*1.628+t*(.512+.107*Math.cos(j)))%12));
      if(s.struck>=0)k.burst(s,anchors[s.struck],.443);
    }
    draw.cursor=(x,y,s)=>k.screen(anchors[s.lane<0?s.focus:s.lane]);
    draw.pick=x=>{
      let ix=-1,best=Infinity;
      anchors.forEach((p,j)=>{
        const delta=Math.abs(target.copy(p).project(k.camera).x-2*x+1);
        if(delta<best){best=delta;ix=j;}
      });
      return ix;
    };
    return draw;
  }
  flat.cursor=(x,y,s)=>[((s.lane<0?s.focus:s.lane)-2)*2.633,0];
  function flat(c,s){
    for(let j=0;j<5;j++){
      const x=(j-2)*2.633;
      c.fillStyle=j===s.lane?"#ffe061":"#6cd2fd";c.fillRect(x-.523,-2.281,1.046,4.488);
      c.font="bold .8px sans-serif";c.fillText(String(j+1),x-.202,3.221);
    }
  }
  return {...music,build,flat,night:true,shadows:7,pickFlat:x=>clamp(Math.round(x/2.633)+2,0,4),sparks:0x9cfbff};
})();
if(typeof module!=="undefined")module.exports=game;
