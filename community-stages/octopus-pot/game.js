"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const shelves=[-1.586,1.42,-.919,1.765,-1.812];
  const init=()=>({x:0,depth:0,progress:0,roll:0,vx:0,pull:0,flow:0,phaseName:"lower",haul:false,peek:0});
  function lose(s,note){
    s.miss++;s.phaseName="return";s.haul=false;tell(s,note,"miss",1.127);
    if(s.miss>=4)fail(s,"문어가 미끼를 다 가져갔어요");
  }
  function event(s,i,type){
    if(type==="up"&&!i.drag&&s.phaseName==="wait"){
      if(s.progress<.673)return lose(s,"아직 밖에 있어요");
      s.haul=true;s.phaseName="return";tell(s,"입구 닫기 · 회수");
    }
  }
  function step(s,i,dt){
    if(s.phaseName==="lower"){
      const steer=i.drag&&i.held?clamp((i.x-i.startX)*4.983,-1,1):i.ax;
      const lower=i.drag&&i.held||i.ax;
      if(!lower&&!s.depth){s.vx=0;s.x=approach(s.x,0,3.57);s.roll=approach(s.roll,0,3.57);return;}
      s.flow=(.446+.068*s.done)*Math.sin(1.726*s.elapsed)+.221*Math.sin(s.elapsed*3.824);
      s.vx=approach(s.vx,steer*2.127+s.flow,4.85);
      s.x=clamp(s.x+s.vx*dt,-3.176,3.176);
      s.depth=clamp(s.depth+dt*(lower?.376:-.159));
      s.roll=approach(s.roll,s.x*.244+s.vx*.076,2.518);
      if(Math.abs(s.roll)>.693)return fail(s,"항아리 무게에 배가 기울었어요");
      if(s.depth>=1){
        if(Math.abs(s.x-shelves[s.done])>.642)return lose(s,"선반을 빗나갔어요");
        s.progress=0;s.phaseName="wait";s.peek=2.288+.334*Math.sin(s.done*4.618);
        tell(s,"손을 떼고 기다리세요","switch",.818);
      }
    }else if(s.phaseName==="wait"){
      s.roll=approach(s.roll,0,2.876);
      s.progress+=dt/s.peek;
      if(s.progress>=1)lose(s,"미끼를 빼앗겼어요");
    }else{
      s.depth=clamp(s.depth-dt*.583);
      s.x=approach(s.x,0,1.911);
      s.roll=approach(s.roll,s.x*.242,3.19);
      if(!s.depth){
        if(s.haul){s.done++;s.score+=Math.round(1392+461*(1-s.progress));}
        s.progress=s.x=s.vx=0;s.haul=false;s.phaseName="lower";
        if(s.done===5)win(s);
      }
    }
  }
  function hud(s){
    const dx=shelves[Math.min(4,s.done)]-s.x,wait=s.phaseName==="wait";
    const cue=wait?s.progress>.673?"지금 탭 · 회수":"손을 떼고 기다리기":s.phaseName==="return"?"인양 중":
      Math.abs(s.roll)>.549?"기울기 주의 · 중앙으로":Math.abs(dx)<.542?"원 안에서 유지":dx>0?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기";
    return {count:s.done+" / 5",label:"문어",cue,hot:wait&&s.progress>.673||Math.abs(s.roll)>.549,
      gauge:wait?[s.progress,.673,1]:[.5+s.roll*.721,.124,.876],metric:wait?"문어 접근":"배 기울기",reading:"남은 미끼 "+(4-s.miss)};
  }
  function build(k){
    const {T,m,box,mat,main,group,oval,v,ring,rod}=k;
    const sea=swells(k,{hue:0x138c99,chop:.12,opacity:.281,gloss:.357});
    const sand=seaBed(k,()=>-5.631,21,-21,6.471),under=k.texture(seabedMap);
    let sky;
    const hull=buildHull(k,[[-3.468,.484,-.379,.472],[-1.606,.889,-.746,.571],
      [2.284,.843,-.591,.586],[3.474,.101,-.14,.84]],{color:0x027fa2,accent:0xe5cca4,deck:m.wood,rim:m.cream,open:true});
    const skiff=group();skiff.add(hull);hull.rotation.y=Math.PI/2;
    for(let j=-1;j<=1;j++)box(skiff,m.wood,j*1.737,.449,0,.529,.126,1.439);
    const clay=mat(0xa03e1f,.069,.531,{bumpMap:m.leather.bumpMap,bumpScale:.025});
    const pot=group();
    k.vase(pot,clay,0,0,0,[[.339,0],[.513,.108],[.618,.494],[.527,.881],[.414,.973],[.432,1.091]],.062);
    ring(pot,m.cream,0,.951,0,.449,.048);
    ring(pot,m.walnut,0,1.103,0,.441,.063);
    for(const d of [-1,1])ring(pot,m.walnut,d*.497,.881,0,.109,.039).rotation.x=0;
    const bait=oval(pot,m.cream,0,.674,0,.183,.164,.204);
    const line=mooring(k,m.cream,.033);
    const rock=mat(0x557164,.107,.823,{bumpMap:m.wood.bumpMap,bumpScale:.07});
    const shelf=group();
    oval(shelf,rock,0,-.471,0,1.189,.53,1.044);
    const amber=new T.MeshBasicMaterial({color:0xffd633}),mint=new T.MeshBasicMaterial({color:0x2dff9a});
    const target=ring(shelf,amber,0,.095,0,.719,.058);
    const chase=ring(main,mint,0,-4.589,-5.684,.44,.034);
    const skin=mat(0xd73520,.064,.349,{bumpMap:m.leather.bumpMap,bumpScale:.025});
    const freckles=mat(0xfb9754,.05,.263),cups=mat(0xffcca2,.106,.409);
    const octo=group();
    oval(octo,skin,0,.427,-.189,.568,.664,.563);
    oval(octo,skin,0,.112,.104,.506,.34,.422);
    for(const d of [-1,1]){
      oval(octo,freckles,d*.349,.33,.231,.219,.254,.167);
      oval(octo,m.cream,d*.369,.341,.306,.19,.203,.144);
      oval(octo,m.coal,d*.389,.355,.429,.148,.046,.034);
      oval(octo,freckles,d*.487,.587,.048,.058,.069,.046);
      oval(octo,freckles,d*.447,.743,-.062,.039);
    }
    const tentacles=Array.from({length:8},()=>tentacle(k,octo,skin,cups,.131,17));
    const axis=v(0,.153,1);
    const kelp=shoal(k,main,11,0xffcc45,3.59);
    return (s,t)=>{
      const menu=s.mode==="menu";
      sky=sky||k.scene.background;k.scene.background=menu?under:sky;
      under.repeat.set(Math.min(1,k.camera.aspect/1.5),Math.min(1,1.5/k.camera.aspect));
      const fx=shelves[Math.min(4,s.done)];
      const land=menu?-.917:fx;
      const ax=menu?land:s.x;
      const level=menu?-4.624:.579-5.203*s.depth;
      const travel=menu?.242:clamp(s.progress*1.33);
      const caught=s.haul&&s.phaseName==="return";
      const d=land<0?1:-1;
      const xx=caught?ax:lerp(land+2.953*d,ax,travel);
      const depth=caught?level+.942:-4.319+Math.sin(travel*2.601)*1.389;
      const shade=menu?.919:1-.423*travel;
      skiff.visible=!menu;
      skiff.position.set(0,sea.height(0,-.712),.712);
      skiff.rotation.x=-s.roll;
      sand(0,-3,t);sea.water(0,0,t);
      if(menu)sea.ocean.visible=false;else sea.ocean.visible=true;
      shelf.position.set(land,-4.68,-5.684);
      target.material=s.progress>.673?mint:amber;
      target.scale.setScalar(s.phaseName==="wait"?1.51:1.104);
      target.visible=!menu&&s.phaseName!=="return";
      chase.position.x=ax;chase.visible=!menu&&s.phaseName==="lower";
      pot.position.set(ax,level,-5.684);
      pot.rotation.z=-.084*s.vx*(1-s.depth);
      bait.visible=s.progress<.861;
      line.obj.visible=!menu;
      pot.updateWorldMatrix(true,false);
      line.lay(v(.178,.742,-.172),pot.localToWorld(v(.516,.929,0)),.171);
      kelp.position.set(Math.sin(t*.249)*4.73,-2.524,-11.638);
      octo.position.set(xx,depth+.088*Math.cos(4.537*t),-5.624);
      octo.rotation.y=-d*(.646-.397*travel);
      octo.scale.setScalar(shade);
      tentacles.forEach((bend,j)=>{
        const a=(j+.13)*.7854;
        bend((p,u)=>{
          const r=.219+.938*u;
          const curl=a+.372*Math.sin(t*2.158+j+u*4.329)*u;
          p.set(Math.sin(curl)*r,-.15-.167*u+.151*Math.sin(t*3.533+u*6.723+j)*u+.173*u**5,
            Math.cos(curl)*r);
        },axis);
      });
      const range=menu?Math.max(6.451,5.551/k.camera.aspect):Math.max(12.608,8.424/k.camera.aspect);
      if(menu)k.look(v(1.686,-2.687,-5.684+range*.914),v(k.portrait?.373:.787,-4.023,-5.684),0,48);
      else k.look(v(0,range*.893-2.143,range*.478-3.521),v(0,-2.017,-3.383),s.roll*.176,52);
      k.burst(s,pot.position,.281);
    };
  }
  function flat(c,s){
    c.fillStyle="#096981";c.fillRect(-14,-9,28,18);
    const x=shelves[Math.min(s.done,4)]*2.481;
    c.strokeStyle="#ffcd46";c.lineWidth=.197;c.strokeRect(x-1.56,3.312,3.12,1.748);
    c.fillStyle="#ae4328";c.fillRect(s.x*2.481-.996,-5.446+s.depth*8.624,1.992,1.62);
    c.fillStyle=s.progress>.673?"#48ffc4":"#fa6048";c.beginPath();
    c.arc(x-Math.sign(x)*6*(1-s.progress),2.764,.859,0,Math.PI*2);c.fill();
  }
  return {init,step,hud,event,build,flat,shelves,limit:71,shadows:12,mist:[0x58b4c9,23,57],
    summary:s=>"문어 5마리 · 잃은 미끼 "+s.miss+"개"};
})();
if(typeof module!=="undefined")module.exports=game;
