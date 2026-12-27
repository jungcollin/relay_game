"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const diameter=7.892,loads=[4,4,8,8],cy=1.37;
  const home=j=>[(j-1.5)*1.641,-2.734];
  const socket=(j,angle=0)=>[1.731*Math.sin(j*Math.PI/2+angle),cy+1.731*Math.cos(j*Math.PI/2+angle)];
  const band=s=>s.fill<.31?[.396,.726]:s.fill<.69?[.699,.946]:[.492,.749];
  const paired=s=>s.slots.every((j,n)=>j>=0&&loads[j]===loads[s.slots[(n+2)%4]]);
  function init(){
    return {slots:[-1,-1,-1,-1],selected:0,target:0,drag:null,angle:0,lid:0,rpm:0,fill:0,shake:0,walk:0};
  }
  function place(s,j){
    const old=s.slots.indexOf(s.selected);
    if(old!==-1)s.slots[old]=s.slots[j];
    s.slots[j]=s.selected;
    const next=loads.findIndex((_,n)=>!s.slots.includes(n));
    if(next>=0)s.selected=next;
    s.target=(j+1)%4;s.feedback="switch";
    if(!s.slots.includes(-1))tell(s,paired(s)?"대칭 완료":"마주 보는 숫자를 확인하세요",paired(s)?"ok":"switch",.683);
  }
  function event(s,i,type){
    if(i.choice===0){
      if(type==="down"&&s.slots.includes(-1))tell(s,"빈 홈을 모두 채워 주세요","miss");
      return;
    }
    if(s.lid||s.rpm||s.fill===1)return;
    if(type==="key"){
      s.selected=(s.selected+i.ax+4)%4;s.target=(s.target+i.ay+4)%4;return;
    }
    if(i.key){if(type==="down")place(s,s.target);return;}
    const [x,y]=i.hit||[(i.x-.5)*diameter,(.5-i.y)*diameter*844/390];
    const near=fn=>loads.findIndex((_,j)=>{
      const [a,b]=fn(j);
      return Math.hypot(a-x,b-y)<.864;
    });
    const slot=near(j=>socket(j,s.angle));
    if(type==="down"){
      const j=near(home);
      if(j>=0||slot!==-1&&s.slots[slot]>=0){
        s.selected=j>=0?j:s.slots[slot];s.drag=[x,y];
      }else if(slot!==-1)place(s,slot);
    }else if(s.drag){
      if(type==="move"){s.drag=[x,y];if(slot!==-1)s.target=slot;}
      if(type==="up"){
        if(slot!==-1&&i.drag)place(s,slot);
        else if(i.drag&&justReturned(s,x,y))s.slots[s.slots.indexOf(s.selected)]=-1;
        s.drag=null;
      }
    }
  }
  function justReturned(s,x,y){
    return s.slots.includes(s.selected)&&Math.abs(x)<3.31&&Math.abs(y+2.734)<.791;
  }
  function step(s,i,dt){
    if(!i.held)s.drag=null;
    if(s.slots.includes(-1))return;
    const drive=i.held&&i.choice===0;
    s.lid=clamp(s.lid+dt*(drive?1.913:s.rpm>0?0:-1.95));
    s.rpm=clamp(s.rpm+dt*(drive&&s.lid>=1?.341:-.223));
    s.angle=(s.angle+dt*s.rpm*12.73)%(Math.PI*2);
    const balanced=paired(s);
    s.shake=approach(s.shake,s.rpm**2*(balanced?.052:1.613),6.886);
    s.walk+=dt*s.shake*.616;
    if(s.walk>1)return fail(s,"진동으로 장치가 실험대 밖으로 밀렸어요");
    if(s.fill<1&&balanced&&inside(s.rpm,band(s))){
      const n=band(s)[0];
      s.fill=clamp(s.fill+dt*.143);
      if(s.fill===1)tell(s,"분리 완료 · 손을 떼세요","hit");
      else if(n!==band(s)[0])tell(s,"속도 구간 변경","switch",.858);
    }
    s.score=Math.floor(s.fill*2450);
    if(s.fill===1&&!drive&&s.rpm===0){s.score+=Math.ceil(46-s.elapsed)*43;s.done=1;win(s);}
  }
  function hud(s){
    const left=s.slots.filter(j=>j<0).length;
    const [lo,hi]=band(s);
    return {label:left?"튜브":"분리",count:left?4-left+" / 4":Math.floor(s.fill*100)+"%",
      metric:!paired(s)&&!left?"진동 "+Math.floor(s.walk*100)+"%":"회전 속도",reading:Math.round(s.rpm*100)+"%",
      gauge:[s.rpm,lo,hi],hot:s.walk>.367||s.rpm>hi&&s.fill<1,
      cue:left?"같은 숫자의 반대편에 튜브 끌기":!paired(s)?"튜브 위치를 맞바꾸세요":s.fill===1?"손을 떼고 정지 대기":
        s.rpm<lo?"가속을 길게 누르세요":s.rpm>hi?"손을 떼어 감속":"초록 구간 유지"};
  }
  function build(k){
    const {T,m,group,v,box,mat,metal,camera}=k;
    const mint=new T.MeshBasicMaterial({color:0x41f3bc}),gold=new T.MeshBasicMaterial({color:0xffc54c});
    const casework=mat(0xc5e3e2,.292,.302),base=group(),unit=group(base,0,cy,0);
    const tray=group(base,0,-2.769,0),rotor=group(unit);
    box(unit,m.enamel,0,-.143,-1.162,6.348,6.344,1.03,.427);
    box(unit,casework,0,-.079,-.563,6.329,6.212,.753,.338);
    dialPlate(k,unit,0,0,-.136,2.792,.315,m.iron);
    bezel(k,unit,0,0,-.011,2.792,.09,m.steel);
    dialPlate(k,rotor,0,0,.013,2.421,.243,m.enamel);
    bezel(k,rotor,0,0,.115,2.439,.076,m.brass);
    dialPlate(k,rotor,0,0,.157,.504,.282,metal(0x668789));
    dialPlate(k,rotor,0,0,.308,.274,.119,m.brass,8);
    box(tray,m.enamel,0,0,-.518,6.661,1.811,.793,.225);
    box(tray,m.steel,0,0,-.31,6.542,1.732,.544,.185);
    k.contact(base,0,-3.671,-.371,9.76,4.347,.428);
    const caps=[mat(0x0081be),mat(0xff9227)];
    const tubes=loads.map((value,j)=>{
      const [x,y]=socket(j),[u]=home(j);
      dialPlate(k,rotor,x,y-cy,.156,.648,.072,m.coal);
      const rim=bezel(k,rotor,x,y-cy,.229,.677,.053,m.steel);
      box(tray,m.iron,u,0,-.023,1.269,1.536,.132,.066);
      const tube=group(base);
      const shade=caps[j>>1];
      dialPlate(k,tube,0,0,-.377,.357,.893,m.cream);
      dialPlate(k,tube,0,0,-.093,.555,.297,shade,22);
      bezel(k,tube,0,0,.067,.449,.023,m.cream);
      inscription(k,tube,0,0,.072,.414,value,"#fffbea",j<2?"#145382":"#77321c");
      const halo=bezel(k,tube,0,0,.076,.584,.051,mint);
      return {tube,halo,rim};
    });
    const hinge=group(unit,0,2.716,.683);
    box(hinge,m.iron,0,0,0,2.26,.459,.583,.132);
    const lid=group(hinge,0,-2.716,0);
    const pane=mat(0x9fe8ee,.397,.18,{transparent:true,opacity:.264,depthWrite:false});
    dialPlate(k,lid,0,0,0,2.755,.103,pane);
    bezel(k,lid,0,0,0,2.766,.164,m.enamel);
    bezel(k,lid,0,0,.096,2.679,.064,m.steel);
    box(lid,m.enamel,0,-2.661,.044,1.39,.464,.303,.127);
    const leds=Array.from({length:10},(_,n)=>box(unit,mint,(n-4.5)*.421,-2.965,-.157,.346,.118,.172,.02));
    let h,w;
    function draw(s,t){
      const idle=s.mode==="menu";
      h=Math.max(13.712,diameter/camera.aspect);w=h*camera.aspect;
      const tilt=idle?.682:.197;
      k.look(v(0,-h*.94036*Math.sin(tilt),h*.94036*Math.cos(tilt)),v());
      const q=s.walk*1.021+(k.reduced?0:s.shake*.187*Math.sin(t*39));
      base.position.x=q;
      hinge.rotation.x=-(1-s.lid)*1.734;
      rotor.rotation.z=-s.angle;
      leds.forEach((lamp,j)=>lamp.material=s.fill*10>j?mint:m.iron);
      tubes.forEach(({tube,halo,rim},j)=>{
        const slot=s.slots.indexOf(j),stored=slot<0;
        const selected=s.selected===j&&!s.lid;
        const grab=selected?s.drag:null;
        const [x,y]=grab||(stored?home(j):socket(slot,s.angle));
        tube.position.set(x,y,grab?.982:stored?.318:.402);
        tube.rotation.x=stored?-.642:0;
        tube.rotation.z=stored?0:-s.angle;
        halo.visible=selected;
        rim.material=!s.lid&&s.target===j?gold:m.steel;
      });
    }
    draw.cursor=(x,y)=>[.5+((x-.5)*diameter+base.position.x)/w,.5+(y-.5)*diameter*844/390/h];
    draw.pick=(x,y)=>[(x-.5)*w-base.position.x,(.5-y)*h];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*diameter*1.489,(.5-y)*diameter*844/390*1.489];
  function flat(c,s){
    c.scale(1.489,1.489);
    function circle([x,y],r,color){
      c.fillStyle=color;c.beginPath();c.arc(x,-y,r,0,Math.PI*2);c.fill();
    }
    circle([0,cy],2.793,"#375363");
    loads.forEach((_,n)=>circle(socket(n,s.angle),.639,n===s.target?"#fbbc31":"#102131"));
    loads.forEach((n,j)=>{
      const a=s.slots.indexOf(j);
      const p=j===s.selected&&s.drag|| (a<0?home(j):socket(a,s.angle));
      circle(p,.516,j===s.selected?"#65ffc0":"#fff4d8");c.fillStyle="#172442";
      c.textAlign="center";c.font="bold .61px sans-serif";c.fillText(n,p[0],-p[1]+.2);
    });
  }
  return {init,event,step,hud,build,flat,home,socket,diameter,band,choices:["가속"],limit:46,shadows:8,
    pickFlat:(x,y)=>[x/1.489,y/1.489],summary:s=>"분리 "+Math.floor(s.fill*100)+"% · 본체 이동 "+Math.round(s.walk*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
