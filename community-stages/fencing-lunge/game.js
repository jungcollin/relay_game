"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gap=s=>s.foe-s.x;
  const reach=s=>[1.436+s.done*.021,2.055-s.done*.036];
  const moment=s=>s.cycle>=1.773&&s.cycle<3.871-.116*s.done;
  function init(){
    return {x:-1.863,foe:1.577,vx:0,foeV:0,cycle:0,chain:0,open:0,beat:0,ext:0,attack:0,
      retreat:0,hit:false,duel:0,travel:0};
  }
  function miss(s,reason){
    s.chain++;s.miss++;s.hit=false;s.open=0;s.attack=.677;
    tell(s,reason+" · "+s.chain+" / 3","miss",.814);
    if(s.chain>=3)fail(s,"세 번 연속 빗맞혔어요");
  }
  function event(s,i,type){
    if(type!=="up"||i.drag||i.hold>.247||s.attack>0||s.retreat||s.open)return;
    if(!inside(gap(s),reach(s))){miss(s,"거리 이탈");return;}
    if(!moment(s)){miss(s,"상대가 피했어요");return;}
    s.open=1.728-.134*s.done;s.beat=.369;
    s.vx=0;s.ext=0;
    tell(s,"칼을 쳐냈어요","hit",.489);
  }
  function step(s,i,dt){
    if(s.retreat){
      s.retreat=Math.max(0,s.retreat-dt);
      s.attack=Math.max(0,s.attack-dt);
      if(s.retreat<1){
        if(s.done===5)return win(s);
        s.x=approach(s.x,-1.623-.226*s.done,5);
        s.foe=approach(s.foe,1.688,3.59);
        s.ext=approach(s.ext,0,8);
      }
      if(!s.retreat){s.cycle=0;s.hit=false;}
      return;
    }
    s.attack=Math.max(0,s.attack-dt);s.beat=Math.max(0,s.beat-dt);
    if(s.attack){s.ext=approach(s.ext,0,6);return;}
    s.duel+=dt;
    if(s.open>0){
      s.open=Math.max(0,s.open-dt);
      const advance=i.held&&!i.drag&&i.hold>.097;
      s.ext=clamp(s.ext+dt*(advance?1.667:-2.2));
      if(s.ext>=1&&s.open>0){
        s.score+=Math.round(783+323*s.open+216*(1-Math.abs(gap(s)-1.762)));
        s.done++;s.chain=0;s.hit=true;s.open=0;
        s.attack=.489;s.retreat=1.738;
        tell(s,"터치  "+s.done+" / 5","ok",1.267);
      }else if(!s.open)miss(s,"공격이 늦었어요");
      return;
    }
    s.cycle=(s.cycle+dt)%4.53;
    const from=[1.671,2.087,1.824,1.123,2.242][s.done];
    const drift=s.cycle*(1.142+.119*s.done);
    const desired=from+.376*Math.sin(drift+s.done)-.492*Math.sin(Math.PI*s.cycle/4.53);
    s.foeV=approach(s.foeV,(desired-s.foe)*4.153,5.218);
    s.foe+=dt*s.foeV;
    const control=i.held&&i.drag?clamp((i.x-i.startX)*5,-1,1):i.ax;
    s.vx=approach(s.vx,control*1.913,11.33);
    s.travel+=Math.abs(s.vx)*dt;
    s.x=clamp(s.x+s.vx*dt,-4.491,s.foe-1.098);
    s.ext=clamp(s.ext+dt*(i.held&&!i.drag&&i.hold>.231?1.693:-3.566));
    if(s.ext>=1)miss(s,"먼저 상대의 칼을 쳐내세요");
  }
  function hud(s){
    const [a,b]=reach(s),d=gap(s);
    const base={label:"유효 터치",count:s.done+" / 5"};
    if(s.retreat)return {...base,cue:"다시 자리를 잡을 때까지 기다리세요"};
    if(s.open)return {...base,cue:"지금 길게 눌러 찌르세요",hot:true,
      metric:"빈틈 "+s.open.toFixed(1)+"초",reading:"찌르기 "+Math.round(s.ext*100)+"%",gauge:[s.ext]};
    const go=moment(s)&&inside(d,[a,b]);
    return {...base,metric:"거리 "+d.toFixed(2)+" m",reading:"연속 실수 "+s.chain+" / 3",
      gauge:[d/3.91,a/3.91,b/3.91],hot:go,cue:d<a?"왼쪽으로 끌어 물러나세요":d>b?"오른쪽으로 끌어 다가가세요":go?"지금 탭해 칼을 쳐내세요":"상대가 칼을 내밀 때까지 기다리세요"};
  }
  function build(k){
    const {T,m,box,group,mat,metal,cylinder,oval,ring,v,color}=k;
    const floor=mat(0x122650,.336,.341),edge=metal(0xbee1f9,.46),blue=mat(0x183669);
    const piste=mat(0x7b97ac,.49,.546,{bumpMap:m.iron.bumpMap,bumpScale:.014});
    box(k.main,floor,0,-.45,0,36,.346,18);
    box(k.main,blue,0,-.161,0,15,.28,1.957,.041);
    box(k.main,piste,0,-.032,0,14,.061,1.721);
    const tones=[0x2af4ff,0xff274d],players=[];
    for(let j=0;j<2;j++){
      const d=j?1:-1;
      const led=new T.MeshBasicMaterial({color:color(tones[j])});
      const athlete=competitor(k,{kit:j?0xd9133f:0x195dcd,shorts:0xe5e5ea,trim:tones[j],mask:true,number:j+1});
      athlete.root.rotation.y=j?Math.PI:0;
      const flash=new T.PointLight(j?0xff2353:0x00dfff,1.84,3.476);
      k.scene.add(flash);
      const guard=group(),weapon=group(guard);
      cylinder(weapon,m.iron,0,-.039,0,.021,.202);
      oval(weapon,edge,0,.032,0,.082,.048,.082);
      cylinder(weapon,edge,0,.507,0,.006,.924,.012,10);
      oval(weapon,led,0,.972,0,.019);
      const wire=group();
      for(let n=0;n<8;n++)cylinder(wire,m.iron,0,0,0,.007,1,.007,7);
      const shadow=k.contact(k.main,0,.009,0,1.779,.619,.646);
      players.push({athlete,guard,weapon,wire,shadow,flash});
      for(const side of [-1,1]){
        box(k.main,led,d*3.496,-.052,side*.966,6.924,.042,.034);
        for(let n=0;n<18;n++)box(k.main,j?blue:m.cream,d*(.206+n*.424),.006,side*.742,.033,.016,n%5===0?.198:.105);
      }
      box(k.main,led,d*2.071,.004,0,.063,.013,1.62);
      box(k.main,m.cream,d*5,.006,0,.054,.018,1.64);
      for(let j=0;j<9;j++){
        const x=d*(.921+j*1.58);
        box(k.main,blue,x,.216,-4.666,1.57,.991,.103);
        box(k.main,led,x,.701,-4.574,1.569,.027,.047);
      }
    }
    box(k.main,m.cream,0,.006,0,.028,.014,1.692);
    const target=ring(k.main,new T.MeshBasicMaterial({color:color(0xffda48)}),0,0,0,.111,.018);
    target.rotation.x=0;
    k.sun.intensity=.944;k.skyLight.intensity=.612;k.rim.intensity=2.161;
    const up=v(0,1,0);
    return(s,t)=>{
      const menu=s.mode==="menu",time=k.reduced?0:t;
      const cross=menu?.063*Math.cos(time*1.82):0;
      const lunging=menu?.219:s.ext;
      const home=menu?-.809:s.x+lunging*.346;
      const foe=menu?.827:s.foe+lunging*Math.max(0,1.872-(s.foe-s.x));
      const gap=foe-home;
      const clash=menu||moment(s);
      const hit=s.hit&&s.retreat>1;
      const hands=[];
      players.forEach(({athlete,shadow,wire,flash},j)=>{
        const d=j?-1:1;
        const x=j?foe:home;
        const p=j?0:lunging;
        const bounce=j?s.duel*7.541:s.travel*8.317;
        const step=menu?0:Math.sin(bounce)*clamp(Math.abs(j?s.foeV:s.vx))*(1-p);
        const h=.822-.211*p-.022*Math.cos(time*4.11)-.033*Math.abs(step);
        const retreat=j&&(s.open||hit);
        const thrust=j?(clash?.559:.26):.317+p*.429;
        const y=j?(retreat?.744:clash?.311:.598):.289+.271*s.beat+.117*p;
        const grip=j?0:1;
        const armsAt=[[-.449,.721,-.276],[thrust,y,.116]];
        if(j){armsAt.reverse();armsAt.forEach(a=>a[2]*=-1);}
        const left=[-.311-.197*p-.063*step,.091-h+.064*Math.max(0,-step),-.163,0,1.147];
        const right=[.355+.223*p+.129*step,.091-h+.057*Math.max(0,step),.142];
        const legsAt=[left,right];
        if(j){legsAt.reverse();legsAt.forEach(a=>{a[2]*=-1;if(a[4])a[4]*=-1;});}
        athlete.root.position.set(x,0,j?.068:-.042);
        athlete.pose({h,legsAt,armsAt,lean:retreat?-.151:.091+.342*p,twist:.38*d,turn:.092*d});
        shadow.position.x=x;
        flash.position.set(x,1.034,1.438);
        flash.intensity=hit&&!j?2.213:.769;
        const palm=athlete.grip(grip);
        hands.push(palm);
        const cordStart=v(x-d*.12,h,.035),end=v(x-d*2.163,.026,.039);
        let tail=cordStart;
        wire.children.forEach((seg,n)=>{
          const u=(n+1)/8;
          const mid=cordStart.clone().lerp(end,u);mid.y=lerp(.032,h,(1-u)**4);
          seg.position.copy(tail).lerp(mid,.5);seg.scale.y=tail.distanceTo(mid);
          seg.quaternion.setFromUnitVectors(up,mid.clone().sub(tail).normalize());
          tail=mid;
        });
      });
      const middle=hands[0].clone().lerp(hands[1],.5);
      middle.y=1.461+cross;
      players.forEach(({guard,weapon},j)=>{
        const d=j?-1:1;
        const from=hands[j];
        let aim=v(d*.679,j?.73:.614,0);
        if(clash)aim=middle.clone().sub(from);
        if(s.open||hit)aim=j?v(.387,.931,-.208):v(foe-.087,1.195,.073).sub(from);
        if(!clash&&j&&!s.open)aim.set(-.184,.982,0);
        if(!s.open&&s.ext>.21&&!s.hit&&!menu)aim=v(foe,1.158,.074).sub(from);
        if(s.beat>0&&!j)aim.y+=Math.sin(s.beat/.369*Math.PI)*.344;
        guard.position.copy(from);guard.quaternion.setFromUnitVectors(up,aim.clone().normalize());
        weapon.scale.y=(hit||s.open)&&!j?Math.min(1,aim.length()/.97):1;
      });
      target.visible=!!s.open;
      target.position.set(foe-.052,1.179,.349);
      if(s.beat||hit)k.burst(s,hit?target.position:middle,.479);
      const mid=(foe+home)*.5;
      const d=menu?Math.max(3.341,3.387/k.camera.aspect):Math.max(3.891,(gap+2.031)/(k.camera.aspect*.846));
      const offset=menu?.264:.056;
      k.look(v(mid+d*offset,1.217+.039*d,d),v(mid,.834,0),0,menu?46:51);
    };
  }
  function flat(c,s){
    c.fillStyle="#7a94b1";c.fillRect(-14,2.4,28,.359);
    const side=gap(s)*2;
    for(const d of [-1,1]){
      c.save();c.scale(-d,1);c.translate(-side,0);
      c.fillStyle=d<0?"#62ffff":"#ff5878";c.fillRect(-.56,-1.671,1.16,3.987);
      c.rotate(d>0&&s.open?-1.73:moment(s)?-.43:-1);
      c.fillRect(0,0,d<0?3+s.ext:3,.13);c.restore();
    }
  }
  return {init,event,step,hud,build,flat,gap,reach,moment,limit:47,night:true,shadows:7,sparks:0xabf7ff,
    summary:s=>"유효 터치 5회 · 빗맞힘 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
