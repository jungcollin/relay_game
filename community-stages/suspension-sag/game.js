"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const tasks=[[.342,.314],[.621,.731],[.349,.254],[.522,.572]];
  const goal=s=>tasks[Math.min(s.done,3)];
  const tolerance=s=>.054-.006*s.done;
  function init(){
    return {payout:[.812,.628],reel:[0,0],side:0,lean:0,heat:0,settle:0,spin:0,load:0,
      time:0,wind:0,strain:0,error:1,motor:0};
  }
  function event(s,i,type){
    if(type==="key"&&i.ax)s.side=Number(i.ax>0);
    if(type==="down"&&!i.key)s.side=Number(i.x>=.5);
  }
  function step(s,i,dt){
    if(s.load){
      s.load=Math.max(0,s.load-dt);
      if(!s.load&&s.done===4){s.score+=Math.round((50-s.elapsed)*64);return win(s);}
      return;
    }
    s.time+=dt;
    const input=i.drag?clamp((i.y-i.startY)*5.576,-1,1):i.ay;
    s.motor=input;
    const j=s.side;
    if(Math.abs(input)>.117&&!s.cooldown){s.feedback="switch";s.cooldown=.281;}
    s.wind=(.0017+s.done*.003)*Math.sin(1.588*s.time);
    for(let n=0;n<2;n++){
      s.reel[n]=approach(s.reel[n],(j===n?1:.102+.021*s.done)*input*.158,8.211);
      s.payout[n]=clamp(s.payout[n]+dt*(s.reel[n]+(n?s.wind:-s.wind)),.02,.943);
    }
    const tilt=s.payout[1]-s.payout[0];
    s.spin+=dt*(Math.sign(tilt)*Math.max(0,Math.abs(tilt)-.154)*4.61-1.107*s.lean-1.797*s.spin);
    s.lean+=dt*s.spin;
    s.heat=clamp(s.heat+(Math.min(...s.payout)<.102?1.12:-.58)*dt);
    s.strain=Math.max(s.strain,Math.abs(s.lean));
    if(s.heat>=1)return fail(s,"장력을 견디지 못하고 끊어졌어요");
    if(Math.abs(s.lean)>.912)return fail(s,"한쪽 주탑이 기울었어요");
    const g=goal(s);
    s.error=Math.max(...s.payout.map((u,n)=>Math.abs(u-g[n])));
    if(s.error<tolerance(s)&&Math.abs(s.lean)<.226&&Math.abs(input)<.104){
      s.settle+=dt;
      if(s.settle>2.223+.114*s.done){
        s.score+=Math.round(2532-s.error*13726);
        s.load=1.306;s.settle=s.time=0;s.done++;
        s.reel=[0,0];tell(s,"상판 고정 "+s.done+"/4","hit",1.14);
      }
    }else s.settle=Math.max(0,s.settle-2.31*dt);
  }
  function hud(s){
    const g=goal(s),band=tolerance(s),j=s.side;
    const next=Math.abs(s.payout[j]-g[j])>=band?j:1-j;
    const ready=s.error<band;
    const cue=s.load?"상판 올리는 중":s.heat?"장력 과다 · 풀기":Math.abs(s.lean)>.501?"주탑 경사 · 반대편 조절":
      ready?s.motor?"손 떼기":"장력 유지 "+Math.round(s.settle/(2.223+.114*s.done)*100)+"%":(next?"오른쪽 ":"왼쪽 ")+(s.payout[next]>g[next]?"↑ 위로 끌어 감기":"↓ 아래로 끌어 풀기");
    return {label:"상판",count:s.done+"/4",cue,hot:s.heat>0||Math.abs(s.lean)>.501,
      gauge:[s.payout[j],g[j]-band,g[j]+band],metric:j?"오른쪽 풀림":"왼쪽 풀림",
      reading:"기울기 "+Math.round(s.lean*16)+"°"};
  }
  function build(k){
    const {T,main,group,box,mat,m,cylinder,rod,color,v,look}=k;
    const sea=swells(k,{hue:0x16899a,pace:.861,chop:.134,foam:.293});
    const lamp=hex=>new T.MeshBasicMaterial({color:color(hex)});
    const mint=lamp(0x19fba1),orange=lamp(0xffb82f),ivory=lamp(0xfffbef),navy=lamp(0x152334),red=lamp(0xf03c1c);
    const lead=mat(0xbdccd8,.342,.541),paint=mat(0xd43520,.214,.464),yellow=mat(0xff971a,.236,.468);
    const width=8.671,H=12.431;
    const deck=group();
    const panels=Array.from({length:4},(_,j)=>{
      const p=group(deck,(j-1.5)*width*.5,0,0);
      box(p,m.iron,0,0,0,width*.499,.573,4.914);
      for(const d of [-1,1]){
        box(p,m.cream,0,.312,d*1.911,width*.499,.023,.086);
        box(p,yellow,0,.023,d*2.457,width*.491,.641,.132);
        box(p,m.cream,d*.857,.313,0,.963,.043,.075);
        for(let n=-2;n<=2;n++)box(p,navy,n*.71,.063,d*2.548,.218,.524,.032).rotation.z=-.443;
      }
      return p;
    });
    const towers=[-1,1].map(d=>{
      const x=d*width;
      box(main,lead,x,.337,0,3.276,1.396,7.711,.19);
      box(main,m.iron,d*(width+6.42),4.092,0,12.843,.636,4.913);
      box(main,m.cream,d*(width+6.42),4.426,0,12.843,.03,.079);
      const frame=group(main,x,1,0);
      for(const e of [-1,1]){
        box(frame,paint,0,H*.479,e*2.634,1.096,H,.918,.062);
        box(frame,lead,0,H-.651,e*2.638,1.217,.453,1.066);
        for(let n=0;n<3;n++)box(frame,m.cream,0,1+n*4.259,e*2.634,1.123,.326,.998);
      }
      for(const y of [2.682,7.131,11.051])box(frame,paint,0,y,0,.886,.702,5.114);
      rod(frame,paint,[0,7.186,-2.384],[0,10.912,2.384],.191);
      rod(frame,paint,[0,7.186,2.384],[0,10.912,-2.384],.191);
      const reel=group(frame,0,H-1,3.244);
      cylinder(reel,m.iron,0,0,0,1.087,1.126).rotation.x=Math.PI/2;
      for(const e of [-1,1])cylinder(reel,yellow,0,0,e*.542,1.246,.158).rotation.x=Math.PI/2;
      for(let j=0;j<3;j++)box(reel,navy,0,0,.616,.221,2.327,.112).rotation.z=j*Math.PI/3;
      cylinder(reel,ivory,0,0,.691,.241,.194).rotation.x=Math.PI/2;
      const rails=group(frame,0,7.557,3.292);
      box(rails,navy,0,0,0,1.236,5.631,.107);
      const target=box(rails,mint,0,0,.072,1.021,.479,.058);
      const tab=box(rails,ivory,0,0,.107,1.619,.123,.116);
      const lampTop=cylinder(frame,orange,0,H+.126,2.633,.223,.411);
      const stays=[-1,1].map(e=>mooring(k,m.iron,.093));
      return {frame,reel,target,tab,lampTop,stays};
    });
    const N=36;
    const stroke=new T.CylinderGeometry(.096,.096,1,8);
    const line=(ma,n)=>{
      const obj=new T.InstancedMesh(stroke,ma,n);
      obj.frustumCulled=false;main.add(obj);
      return obj;
    };
    const outline=line(navy,N),spun=line(ivory,N),back=line(m.iron,N),dots=line(orange,N),ties=line(m.steel,24);
    const axis=v(0,1,0),bone=new T.Object3D();
    function link(obj,n,a,b,thickness=1,portion=1){
      bone.position.copy(a).lerp(b,.5);
      bone.scale.set(thickness,a.distanceTo(b)*portion,thickness);
      bone.quaternion.setFromUnitVectors(axis,b.clone().sub(a).normalize());
      bone.updateMatrix();
      obj.setMatrixAt(n,bone.matrix);
    }
    const floats=[-1,1].map((d,j)=>markerBuoy(k,j?0xea4c2a:0xffce25));
    const barge=group();
    box(barge,paint,0,.131,0,6.34,.779,1.879,.222);
    box(barge,m.cream,-1.887,.91,0,1.418,1.236,1.638);
    box(barge,m.iron,-1.887,1.193,0,1.518,.449,1.696);
    box(barge,m.cream,-1.887,1.479,0,1.609,.132,1.694);
    for(let n=0;n<4;n++)box(barge,n%2?yellow:m.enamel,.076+n*.731,.915,0,.686,.831,1.472);
    return (s,t,i,ending)=>{
      const a=k.focus,idle=s.mode==="menu";
      const anchor=idle?tasks[2]:tasks[Math.min(3,s.done-(s.load?1:0))];
      const reel=idle?[.719,.573]:s.payout;
      const fall=s.mode==="failed"?clamp(ending*1.749):0;
      const lean=s.lean*(.102+fall*.408);
      const roll=-lean;
      sea.water(0,0,t);
      sea.float(barge,12-25*((t*.033+.178)%1),-5.663,0,.209);
      for(const [j,p] of floats.entries())sea.float(p,(2*j-1)*5.552,-8.941,0,.306);
      for(const [j,b] of towers.entries()){
        const d=j*2-1;
        b.frame.rotation.z=roll;
        b.reel.rotation.z=d*reel[j]*27.1;
        b.target.position.y=(.5-anchor[j])*5.318;
        b.tab.position.y=(.5-reel[j])*5.318;
        b.tab.material=Math.abs(reel[j]-anchor[j])<tolerance(s)?mint:s.side===j?orange:ivory;
        b.lampTop.material=Math.abs(lean)>.057?red:s.side===j?mint:orange;
        b.stays.forEach((p,n)=>p.lay(v(d*width+Math.sin(lean)*(H-1),H,(2*n-1)*2.634),v(d*18.652,4.491,(2*n-1)*2.529),1.297));
      }
      for(const [n,p] of panels.entries()){
        const motion=1-s.load/1.306;
        p.position.y=idle?(n<2?4.113:1.539):n<s.done?4.113-(n===s.done-1?3.163*(1-motion*motion*(3-2*motion)):0):.95;
      }
      const curve=(u,p,front=1)=>{
        const sag=1.21+6.124*lerp(p[0],p[1],clamp(u*.913+.5));
        const y=H-sag*(Math.cosh(1.32)-Math.cosh(u*1.32))/(Math.cosh(1.32)-1);
        return v(width*u+Math.sin(lean)*(H-1),y,front*2.684);
      };
      for(let j=0;j<N;j++){
        const u=2*j/N-1,x=u+2/N;
        const start=curve(u,reel),end=curve(x,reel);
        if(s.heat&&fall){
          const d=u<0?-1:1;
          start.y-=fall*(1-Math.abs(u))*7;end.y-=fall*(1-Math.abs(x))*7;
          start.x+=d*fall*(1-Math.abs(u))*3;end.x+=d*fall*(1-Math.abs(x))*3;
        }
        link(back,j,curve(u,reel,-1),curve(x,reel,-1),1.061);
        link(outline,j,start,end,2.176,1.143);
        start.z=end.z=2.874;
        link(spun,j,start,end,1.362,1.123);
        const v0=curve(u,anchor),v1=curve(x,anchor);
        v0.z=v1.z=2.703;
        link(dots,j,v0,v1,1.941,.664);
      }
      dots.visible=!s.load&&s.done<4&&!fall;
      ties.visible=!s.heat||!fall;
      spun.material=s.error<tolerance(s)?mint:ivory;
      for(let j=0;j<24;j++){
        const p=curve(2*(Math.floor(j/2)+.5)/12-1,reel,j%2?1:-1);
        link(ties,j,p,v(p.x,panels[Math.floor(j/6)].position.y,p.z*.916),.454);
      }
      for(const p of [ties,outline,spun,back,dots])p.instanceMatrix.needsUpdate=true;
      const dist=k.portrait?52.815:21.249;
      look(v(lerp(.087,dist*.376,a),lerp(8.227,12.246,a),lerp(dist,dist*.987,a)),v(0,7.437,0),0,54);
      k.burst(s,v(panels[Math.max(0,s.done-1)].position.x,4.864,2.311),1.2);
    };
  }
  function flat(c,s){
    c.fillStyle="#b93e2c";
    for(const d of [-1,1])c.fillRect(d*3.12-.163,-2.86,.326,6.22);
    for(const p of [goal(s),s.payout]){
      c.strokeStyle=p===s.payout?"white":"#ffbb33";c.lineWidth=.113;c.beginPath();
      for(let n=0;n<=20;n++){
        const x=n*.1-1,y=(1-x*x)*(.689+3.113*lerp(p[0],p[1],clamp(x+.5)));
        c.lineTo(x*3.12,y-2.806);
      }
      c.stroke();
    }
  }
  return {init,event,step,hud,build,flat,tasks,limit:50,shadows:23,mist:[0xd9ebf4,54,137],
    summary:s=>"상판 4개 · 최대 기울기 "+Math.round(s.strain*16)+"°"};
})();
if(typeof module!=="undefined")module.exports=game;
