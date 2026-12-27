"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const sky=["아침","정오","노을"];
  const offsets=[[1.539,-1.221,1.528,-1.725],[1.759,.729,-1.937,-.91],[-2.099,-.925,-1.201,-1.323]];
  const beamX=[-4.329,-1.443,1.443,4.329];
  const choices=beamX.map((_,j)=>j+1+"번");
  const aligned=value=>Math.abs(value)<.371;
  const link=(phase,n)=>n!==3&&(phase===2||phase===1&&n%2===0);
  function init(){return {aim:offsets[0].slice(),offsets:offsets[0].slice(),selected:0,heat:0,charge:0,fine:0};}
  function rotate(s,d){
    const n=s.selected;
    const shift=clamp(s.aim[n]+d,-3.34,3.34)-s.aim[n];
    s.aim[n]+=shift;
    if(link(s.done,n))s.aim[n+1]=clamp(s.aim[n+1]-.521*shift,-3.34,3.34);
  }
  function event(s,i,type){
    if(s.cooldown)return;
    if(type==="down"){
      const n=i.choice>=0?i.choice:i.hit;
      if(n!=null&&n>=0){s.selected=n;s.feedback="switch";}
    }
    if(type==="move")rotate(s,i.dx*8.465);
  }
  function step(s,i,dt){
    const before=s.offsets.map(aligned);
    if(!s.cooldown)rotate(s,i.ax*dt*2.879);
    s.offsets.forEach((x,j)=>{
      s.offsets[j]=approach(x,s.aim[j],6.575);
      if(aligned(s.offsets[j])&&!before[j])s.feedback="ok";
    });
    if(s.cooldown)return;
    const hit=s.offsets.filter(aligned).length;
    if(s.elapsed>3.26)s.heat=clamp(s.heat+dt*(hit===4?-.245:.0162*(4-hit)));
    if(s.heat===1)return fail(s,"거울이 과열됐어요");
    s.charge=clamp(s.charge+dt*(hit===4?.822:-1.323));
    if(s.charge===1){
      s.fine+=s.offsets.filter(x=>Math.abs(x)<.126).length;
      s.done++;s.charge=0;s.cooldown=1.12;s.selected=0;
      s.score=1280*s.done+128*s.fine;
      if(s.done===3){s.score+=Math.round((40-s.elapsed)*32);return win(s);}
      s.aim=offsets[s.done].slice();
      tell(s,sky[s.done]+" · 거울 연동","ok",1.25);
    }
  }
  function hud(s){
    const n=s.selected,pos=s.offsets[n],target=s.offsets.findIndex(x=>!aligned(x));
    const ready=target===-1;
    return {label:sky[Math.min(s.done,2)],count:s.offsets.filter(aligned).length+" / 4",active:n,
      choices:s.offsets.map((x,j)=>aligned(x)?j+1+" ✓":choices[j]),
      gauge:ready?[s.charge]:[.5+s.aim[n]/6.68,.444,.556],
      metric:ready?"일광 충전":link(s.done,n)?(n+1)+"번 ↔ "+(n+2)+"번 연동":choices[n]+" 거울",
      reading:"과열 "+Math.round(s.heat*100)+"%",hot:s.heat>.71,
      cue:ready?"네 빛 유지":aligned(pos)?(target+1)+"번 거울 선택":pos>0?"← 왼쪽으로 끌기":"오른쪽으로 끌기 →"};
  }
  function build(k){
    const {T,main,m,mat,metal,box,mesh,cylinder,group,ring,v,oval}=k;
    const marble=masonry(k)(0xe5dac1),lapis=mat(0x1c4275,.187,.31);
    const gold=metal(0xf4c36d,.198),mirror=metal(0xb1eeff,.047);
    const glow=color=>new T.MeshBasicMaterial({color});
    const lit=glow(0x4dffad),active=glow(0xff7326),white=glow(0xfff9bd),pink=mat(0x9c192b,.342,.104);
    const platform=group(main,0,-.27,-2.86);
    box(platform,marble,0,-.26,0,13.717,.914,3.689,.21);
    box(platform,gold,0,-.479,0,13.77,.097,3.762);
    for(let j=0;j<=4;j++){
      const x=-5.772+2.886*j;
      cylinder(platform,marble,x,2.947,-.597,.262,5.678,.353,12);
      cylinder(platform,gold,x,.54,-.597,.392,.122);
      cylinder(platform,gold,x,5.662,-.597,.38,.117);
      for(let y of [.33,5.891])box(platform,marble,x,y,-.597,.933,.326,.934,.076);
      box(platform,marble,x,-1.348,-.621,1.122,1.536,1.224,.081);
      cylinder(platform,marble,x,-3.626,-.624,.536,3.171,.023,5);
    }
    box(platform,marble,0,6.299,-.597,12.875,.618,1.547,.09);
    box(platform,lapis,0,6.274,-.014,12.542,.346,.463);
    box(platform,gold,0,6.032,.169,12.843,.122,.197);
    const arch=voussoir(k,1.443,.316,Math.PI/9,.671,.036);
    const up=v(0,0,1);
    const disk=group(main,0,6.263,-2.219);
    dialPlate(k,disk,0,0,0,.722,.155,gold);
    dialPlate(k,disk,0,0,.085,.572,.062,white);
    for(let j=0;j<12;j++){
      const a=j*Math.PI/6;
      box(disk,gold,Math.cos(a)*.758,Math.sin(a)*.758,.039,.493,.124,.176,.05).rotation.z=a;
    }
    const devices=beamX.map((x,j)=>{
      for(let n=-4;n<=4;n++){
        const a=n*Math.PI/9;
        mesh(platform,n?marble:gold,arch,x+1.443*Math.sin(a),4.347+1.443*Math.cos(a),-.398).rotation.z=-a;
      }
      cylinder(platform,lapis,x,.987,.631,.589,1.585,.747,8);
      cylinder(platform,gold,x,1.747,.631,.867,.172,.73,8);
      const gem=mesh(platform,pink,new T.OctahedronGeometry(.783),x,3.202,.671);
      gem.scale.y=1.476;
      const halo=bezel(k,platform,x,3.159,.607,1.165,.07,gold);
      const gemMark=oval(platform,white,x,3.183,.645,.22);
      const base=group(main,x,-.619,3.386);
      cylinder(base,marble,0,-1.398,0,1.061,2.982,.472,8);
      cylinder(base,lapis,0,.147,0,1.203,.552,1.067,16);
      cylinder(base,gold,0,.433,0,1.236,.074);
      cylinder(base,m.iron,0,.768,0,.244,.726);
      const selected=ring(base,active,0,.587,0,1.249,.112);
      const from=v(x,.497,3.386);
      const tilt=group(main,...from.toArray());
      dialPlate(k,tilt,0,0,-.069,.996,.144,mirror);
      const frame=bezel(k,tilt,0,0,0,1.008,.094,gold);
      inscription(k,base,0,.201,1.207,.415,String(j+1));
      const tip=oval(main,white,0,0,0,.156);
      const ray=lightRay(k,0xfff790,.071),sun=lightRay(k,0xffdd88,.034);
      return {from,gem,gemMark,halo,frame,tilt,tip,selected,ray,sun};
    });
    const source=v(),to=v(),normal=v(),incoming=v(),p=v();
    function draw(s,t){
      const idle=s.mode==="menu";
      const angle=idle?.568:Math.min(2,s.done-(s.done<3?s.cooldown/1.12:0));
      k.look(v(idle?4.679:0,idle?9.473:10.539,Math.max(13.245,15.108/k.camera.aspect)),v(0,1.683,1.362),0,55);
      source.set((angle-1)*10.68,16-3.45*Math.abs(1-angle),11.275);
      k.sun.position.copy(source).multiplyScalar(4.71);
      k.sun.intensity=.718-.134*Math.abs(1-angle);
      k.sun.color.copy(k.color(0xffedbf)).lerp(k.color(0xff8f48),clamp(angle-1)*.859);
      k.skyLight.intensity=.525;
      disk.rotation.z=k.reduced?0:t*.137;
      devices.forEach(({from,gem,gemMark,halo,frame,tilt,tip,selected,ray,sun},j)=>{
        const offset=idle?0:s.offsets[j],ok=aligned(offset);
        to.set(from.x+offset,2.929,-2.218);
        normal.copy(to).sub(from).normalize().add(incoming.copy(source).sub(from).normalize()).normalize();
        tilt.quaternion.setFromUnitVectors(up,normal);
        selected.visible=!idle&&s.selected===j;
        gem.material=ok?lit:pink;
        gem.rotation.y=k.reduced?0:t*.763;
        gemMark.visible=ok;
        frame.material=halo.material=ok?lit:gold;
        tip.position.copy(to);
        ray(from,to,ok?1:.743);sun(source,from,.493);
      });
      k.burst(s,disk.position,.681);
    }
    draw.pick=(x,y)=>{
      for(let j=0;j<4;j++){
        p.copy(devices[j].from).project(k.camera);
        if(Math.hypot((x-.5-p.x*.5)*k.camera.aspect,y-.5+p.y*.5)<.056)return j;
      }
      return null;
    };
    return draw;
  }
  function flat(c,s){
    s.offsets.forEach((d,j)=>{
      c.fillStyle=aligned(d)?"#69ffc1":"#b63423";c.fillRect(beamX[j]-.679,-3,1.358,1);
      c.fillStyle=s.selected===j?"#ffcd62":"#2560a1";c.fillRect(beamX[j]-.741,2,1.482,1);
      c.lineWidth=.142;c.strokeStyle="#fff371";c.beginPath();c.moveTo(beamX[j],2);
      c.lineTo(beamX[j]+d,-2.61);c.stroke();
    });
  }
  return {init,step,event,hud,build,flat,choices,rotate,limit:40,shadows:13,
    summary:s=>"세 시각 정렬 · 정밀 반사 "+s.fine+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
