"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const marks=[12,15,17];
  const zone=s=>[-.29+s.done*.066,.365];
  const desired=s=>marks[Math.min(2,s.done)];
  function next(){
    return {phaseName:"load",x:-.526,load:0,drive:0,start:0,spd:0,power:0,
      reverse:0,flight:0,sx:0,sy:0,vx:0,vy:0,mark:0,wait:0,windup:0};
  }
  function init(){return {...next(),best:0};}
  function event(s,i,type){
    if(type!=="up"||i.drag||s.phaseName!=="glide")return;
    if(s.x>.491)return fail(s,"발끝이 턱에 닿았어요");
    const [a,b]=zone(s);
    const accuracy=clamp(1-Math.abs(s.x-(a+b)*.5)*1.58);
    s.power=7.49+4.429*s.load+1.441*accuracy+1.066*s.drive;
    const angle=.603+.084*s.load;
    s.vx=Math.cos(angle)*s.power;s.vy=Math.sin(angle)*s.power;
    s.phaseName="put";s.windup=.285;
    s.spd=.627+.452*s.drive;
    s.start=s.x;
    s.feedback="hit";
  }
  function step(s,i,dt){
    const pull=i.held&&!i.key&&i.drag?clamp((i.x-i.startX)*5.35,-1,1):i.ax;
    if(s.phaseName==="load"){
      s.load=clamp(s.load+dt*(pull<0?-pull*.758:pull>0?-.01:-.107));
      if(pull>.368&&s.load>=.643){
        s.phaseName="glide";s.feedback="switch";
      }
    }else if(s.phaseName==="glide"){
      s.drive=clamp(s.drive+dt*Math.max(0,pull)*1.689);
      s.spd=approach(s.spd,.387+s.drive*.456,4.123);
      s.x+=s.spd*dt;
      if(s.x>.491)fail(s,"발끝이 턱에 닿았어요");
    }else if(s.phaseName==="put"||s.phaseName==="flight"){
      if(pull<-.29)s.reverse=clamp(s.reverse-dt*pull*2.981);
      const scale=s.phaseName==="put"?.459:.671;
      s.spd=Math.max(0,s.spd-(s.reverse*5.661+.12)*dt);
      s.x+=s.spd*dt*scale;
      if(s.x>.861)return fail(s,"던진 뒤 턱을 밟았어요");
      if(s.phaseName==="put"){
        s.windup-=dt;
        if(s.windup<=0){
          s.phaseName="flight";s.sy=1.934;s.sx=s.x+.717;
        }
      }else{
        s.flight+=dt;
        const f=dt*.609;
        s.sx+=s.vx*f;s.sy+=s.vy*f-4.905*f*f;s.vy-=9.81*f;
        if(s.sy<=.082){
          s.sy=.082;s.mark=s.sx-1.22;
          const enough=s.mark>=desired(s)&&inside(s.start,zone(s));
          s.phaseName="land";s.wait=1.571;
          if(enough){
            s.score+=Math.round(s.mark*119+301*(.862-s.x));
            s.done++;s.best=Math.max(s.best,s.mark);
            tell(s,"유효　"+s.mark.toFixed(2)+" m","ok",1.544);
          }else{
            s.miss++;
            tell(s,s.mark<desired(s)?"거리 부족":"발 구름 위치 이탈","miss",1.52);
          }
        }
      }
    }else if((s.wait-=dt)<=0){
      if(s.done===3)win(s);else Object.assign(s,next());
    }
  }
  function hud(s){
    const base={label:"유효 투척",count:s.done+" / 3"};
    if(s.phaseName==="load")return {...base,cue:s.load<.65?"왼쪽으로 당긴 채 힘 모으기":"오른쪽으로 밀고 손을 떼세요",
      metric:"뒷발에 힘 모으기",reading:Math.floor(s.load*100)+"%",gauge:[s.load,.65,1]};
    if(s.phaseName==="glide"){
      const [a,b]=zone(s);
      return {...base,cue:inside(s.x,[a,b])?"지금 탭해서 던지세요":"손을 떼고 탭 준비",hot:s.x>=a,
        metric:"발끝 위치",reading:"목표 "+desired(s)+" m",gauge:[s.x+.526,a+.526,b+.526]};
    }
    if(s.spd>.01)return {...base,cue:"즉시 왼쪽으로 끌어 멈추세요",hot:true,metric:"남은 간격",
      reading:Math.round((.861-s.x)*100)+" cm",gauge:[(s.x+.526)/1.387]};
    return {...base,cue:s.phaseName==="land"?"낙하지점 확인":"원 안에서 정지",metric:"기록",reading:Math.max(0,s.sx-1.22).toFixed(2)+" m",
      gauge:[(s.sx-1.22)/23,desired(s)/23,1]};
  }
  function build(k){
    const {T,m,mat,metal,group,box,cylinder,v,oval,color}=k;
    const field=stadium(k,"circle");
    const thrower=competitor(k,{kit:0x2535a8,shorts:0x0a1c3c,trim:0xffba17,skin:0xcc8053,number:31,build:1.222});
    const shot=group(),iron=metal(0xd34221,.29);
    oval(shot,iron,0,0,0,.091);
    k.ring(shot,m.brass,0,0,0,.091,.003);
    const toe=group(),pink=mat(0xe81c30);
    for(let n=-8;n<=8;n++){
      const a=n*.073,unit=group(toe);
      unit.rotation.y=a;
      box(unit,m.cream,1.18,.072,0,.126,.145,.093);
      box(unit,pink,1.179,.148,0,.136,.017,.029);
    }
    const target=group();cylinder(target,m.steel,0,.517,0,.018,1.086);
    banners(k,target,"MIN",.212,.918,0,.464,.226);
    const mark=group();
    const ready=new T.MeshBasicMaterial({color:color(0x4cffe5)});
    for(const d of [-1,1]){
      box(mark,ready,0,.034,.836*d,1,.019,.106);
      box(mark,m.enamel,0,.021,.836*d,1.15,.023,.186);
    }
    const shadow=k.contact(k.main,0,.026,0,1.481,.743);
    const shade=k.contact(k.main,0,-.023,0,.529,.447);
    const streak=group();
    for(let j=0;j<14;j++)oval(streak,new T.MeshBasicMaterial({color:color(0xff9c34)}),0,0,0,.047-j*.003);
    return(s,t)=>{
      const menu=s.mode==="menu",load=s.phaseName==="load",glide=s.phaseName==="glide";
      const inAir=s.phaseName==="flight",land=s.phaseName==="land";
      const p=menu?.719:s.load;
      const release=menu?.1:load||glide?0:inAir||land?1:clamp(1-s.windup/.285);
      const stop=menu?0:s.reverse;
      const x=menu?-.181:s.x;
      const h=.925-p*.219+.228*release-.164*stop;
      const headX=(.281-.681*p)*(1-release)+.372*release;
      const step=glide?clamp((x+.526)*1.33):0;
      const pose={h,lean:headX,twist:.483*(1-release)-release*.381,turn:-.126-.149*release,
        legsAt:[[-.372+.56*stop,.088-h+.081*Math.sin(step*Math.PI),-.211,-.134],
          [.391-.431*stop,.087-h+.216*Math.sin(stop*Math.PI),.201,.084]],
        armsAt:[[.443-.735*release,.488-.623*release,-.254],
          [-.058+headX*.57+.603*release,.447+.525*release,.191]],
        elbows:[[-.494,-.692,-.317],[-1,-.393,.741]]};
      thrower.root.position.x=x;
      thrower.pose(pose);
      const grip=thrower.grip(1);
      if(inAir||land)grip.set(s.sx,s.sy,.177);
      else grip.add(v(.036,.068,.016));
      shot.position.copy(grip);shot.rotation.z=s.flight*2.593;
      shadow.position.x=x;shade.position.set(grip.x,-.023,.164);
      shade.material.opacity=.732/(grip.y+1);shade.visible=inAir||land;
      target.position.set(desired(s)+1.221,0,-1.12);
      const [a,b]=zone(s);
      mark.scale.x=b-a;mark.position.x=(a+b)*.5;mark.visible=!menu&&release===0;
      field.update(t);
      streak.visible=inAir&&!k.reduced;
      if(inAir)streak.children.forEach((dot,n)=>{
        const d=(n+1)*.0193;
        dot.position.set(s.sx-s.vx*d,s.sy-s.vy*d-4.905*d*d,.177);
        dot.visible=s.flight*.609>d;
      });
      if(menu){
        const d=Math.max(3.011,2.478/k.camera.aspect);
        field.look(v(x+.688*d,1.292,.751*d),v(x,.828,0),0,41);
      }else{
        const d=Math.max(3.63,3.617/k.camera.aspect);
        const focus=land?1:inAir?clamp((s.flight-.226)*1.64):0;
        const u=focus*focus*(3-2*focus);
        const centre=v(lerp(.075,s.sx,u),lerp(.901,Math.max(.362,s.sy),u),0);
        const from=v(lerp(.37,-.522,u)*d,lerp(1.692,land?1.42:.44,u),d*lerp(.951,.597,u));
        field.look(centre.clone().add(from),centre,0,45);
        if(land)k.burst(s,grip,.427);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#808ea5";c.beginPath();c.ellipse(0,1.8,4.22,2,0,0,7);c.fill();
    c.fillStyle="white";c.fillRect(3.91,.673,.31,2.47);
    c.fillStyle="#225fa1";c.fillRect(3*s.x-.61,-1.928,1.23,3.921);
    c.fillStyle="#ff6521";c.beginPath();c.arc(s.sx>0?s.sx*.48:3*s.x,s.sx>0?1.981-s.sy:-2,.41,0,7);c.fill();
  }
  return {init,step,event,hud,build,flat,zone,limit:46,shadows:7,
    summary:s=>"최장 "+s.best.toFixed(2)+" m · 재시도 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
