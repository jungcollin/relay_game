"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const lane=[0,-1,1,1,-1,1,-1,-1,1,1,-1,-1,1,0];
  const beats=[0,.972,2.796,4.217,5.927,7.439,9.311,10.694,12.114,13.482,15.238,16.613,17.943,19.261];
  const end=lane.length-1,span=3.36,period=5.94;
  function age(s,n){
    const t=s.elapsed-beats[n]-s.lap*period;
    return s.done||t<0?t:t%period;
  }
  function init(){
    return {x:0,y:1.463,z:0,lap:0,side:0,hop:0,landing:false,exact:0,streak:0,fall:0};
  }
  function event(s,i,type){
    if(s.hop||s.cooldown)return;
    if(type==="key"&&i.ax===0||type!=="down"&&type!=="key")return;
    const n=s.done+1;
    if(!s.done)s.lap=Math.max(0,Math.floor((s.elapsed-beats[1])/period));
    const a=age(s,n),dir=i.key?i.ax||lane[n]:type==="key"?i.ax:i.x<.5?-1:1;
    s.side=n===end?0:dir;
    s.landing=lane[n]===s.side&&a>=0&&a<1.834;
    s.hop=.612;
    s.feedback="slide";
    if(s.landing&&a<.57){s.exact++;s.streak++;}
    else s.streak=0;
  }
  function step(s,i,dt){
    const n=s.done+1;
    if(s.hop){
      s.hop=Math.max(0,s.hop-dt);
      const a=1-s.hop/.612;
      s.x=lerp(lane[s.done],s.side,a)*1.446;
      s.z=(s.done+a)*span;
      s.y=1.463+5.663*a*(1-a)-(s.landing?0:1.666*a*a*a);
      if(!s.hop){
        if(!s.landing){s.fall=1;return fail(s,"돌을 놓쳐 용암에 빠졌어요");}
        s.done++;s.score+=501+Math.min(5,s.streak)*46;
        s.feedback="ok";s.impact=1;
        if(n===end){s.score+=Math.round((38-s.elapsed)*107);win(s);}
      }
    }else if(s.done&&age(s,s.done)>3.041){
      s.fall=1;fail(s,"발밑 돌이 무너졌어요");
    }
  }
  function hud(s){
    const n=Math.min(end,s.done+1),a=age(s,n);
    const ready=!s.hop&&a>=0&&a<1.834;
    const safety=s.hop?1:s.done?clamp(1-age(s,s.done)/3.041):1;
    return {label:"건넌 구간",count:s.done+" / "+end,metric:"발밑 돌",gauge:[safety,.263,1],
      reading:"연속 "+s.streak+"회",hot:safety<.367&&!s.hop,
      cue:s.hop?"점프":ready?n===end?"깃발로 점프":lane[n]<0?"← 왼쪽 돌 탭":"오른쪽 돌 탭 →":"금빛 고리가 켜질 때까지 기다리세요"};
  }
  function build(k){
    const {T,group,main,box,point,cylinder,m,mat,ring}=k;
    const lava=caldera(k,{length:span*end,width:5.476});
    const coal=mat(0x30252d,.162,.72,{bumpMap:lava.stone,bumpScale:.047});
    const glaze=new T.MeshBasicMaterial({color:0xffbf18}),white=new T.MeshBasicMaterial({color:0xfff8ba});
    const stones=[];
    for(let n=0;n<=end;n++){
      const shore=n===0||n===end;
      for(const d of shore?[0]:[-1,1]){
        const r=shore?3.043:1.173,p=group(main,d*1.446,0,-span*n);
        cylinder(p,lava.basalt,0,-1.701,0,r,3.346,r*1.217,8);
        const rock=cylinder(p,coal,0,-.078,0,r*.985,.147,r*1.008,8);
        const seam=cylinder(p,glaze,0,-.156,0,r,.047,1.037*r,8);
        const halo=ring(p,glaze,0,.041,0,r*.902,.077);
        const tip=group(p,0,.427,0);
        for(const sign of [-1,1])k.rod(tip,white,[0,0,0],[sign*.245,.276,0],.068);
        if(shore)p.scale.z=.649;
        stones.push({p,rock,seam,halo,tip,n,d,shore});
      }
    }
    for(const d of [-1,1]){
      const flag=group(main,1.894*d,1.44,-span*end);
      cylinder(flag,m.steel,0,1.62,0,.056,3.47);
      box(flag,glaze,d*.743,2.769,0,1.407,.914,.073);
      for(const a of [-1,1])box(flag,coal,d*.743+a*.171,2.769,.053,.53,.136,.046).rotation.z=-a*.846;
    }
    const runner=competitor(k,{kit:0x217398,trim:0xffda62,skin:0xb76e47,helmet:true,winter:true});
    const shade=k.contact(main,0,1.468,0,1.682,2.017);
    return (s,t,i,ending)=>{
      const menu=s.mode==="menu",next=s.done+1;
      lava.update(t,s.x,s.z);
      for(const {p,rock,seam,halo,tip,n,d,shore} of stones){
        const a=age(s,n);
        const hot=(menu?n===1:a>=0&&a<1.834)&&n===next&&d===lane[n];
        const current=n===s.done;
        const safe=current&&d===lane[n]||shore;
        const low=clamp((a+.746)/.746);
        const u=Math.sin(1.797*t+3.643*n+d);
        p.position.y=safe?1.46:hot?1.46+.041*u:d===lane[n]&&a<0?.161+1.29*low:.246+.127*u;
        if(n<s.done&&!shore)p.position.y=-.271;
        if(s.fall&&current)p.position.y-=clamp(ending*2.68)*2.546;
        p.visible=n>=s.done-1;
        halo.visible=hot;seam.visible=hot||safe;
        tip.visible=hot&&!menu;
        tip.position.y=.431+.091*Math.sin(t*6.891);
        halo.scale.setScalar(1+.041*Math.sin(t*7.4));
        rock.material=hot?lava.basalt:coal;
        if(current&&!shore&&!s.hop&&a>2&&!k.reduced)p.rotation.z=.043*Math.sin(34*t);
        else p.rotation.z=0;
      }
      const jump=s.hop?Math.sin(Math.PI*s.hop/.612):0;
      const fall=s.fall?clamp(ending*3):0;
      const h=.87-jump*.162+.024*Math.sin(t*3);
      const yaw=menu?.996:Math.atan2(lane[Math.min(end,next)]*1.446-s.x,span);
      runner.root.position.copy(point(s.x,s.y-2.493*fall,s.z));
      runner.root.rotation.set(-fall*.87,Math.PI/2-yaw,0,"YXZ");
      runner.pose({h,lean:.155+jump*.154,legsAt:[-1,1].map(d=>[
        d*(.145+.256*jump),.101-h+jump*(.228+.091*d),d*.142,-.737*jump]),
        armsAt:[-1,1].map(d=>[.06+d*(.121+.29*jump),.091+jump*.42,d*(.331+.167*jump)])});
      shade.position.copy(point(s.x,1.48,s.z));shade.visible=!s.hop&&!s.fall;
      if(menu)k.look(point(2.267,2.713,3.649),point(.027,2.371,.261),0,k.portrait?57:39);
      else{
        const back=k.portrait?7.704:5.176;
        k.look(point(s.x*.451,5.843+.218*jump,s.z-back),point(s.x*.231,1.614,s.z+2.641),0,54);
      }
      k.burst(s,runner.root.position,.368);
    };
  }
  function flat(c,s){
    c.fillStyle="#b53d17";c.fillRect(-9,-9,18,18);
    for(let n=s.done;n<=Math.min(end,s.done+4);n++){
      const a=age(s,n);
      c.fillStyle=n===s.done?"#27232c":a>=0&&a<1.834?"#ffef82":"#6b443e";
      c.beginPath();c.arc(lane[n]*2.654,3.463+s.z-n*span,1.117,0,6.283);c.fill();
    }
    c.fillStyle="#38ddff";c.fillRect(s.x*1.814-.34,3.421-s.y*.356,.68,.69);
  }
  return {init,step,event,hud,age,build,flat,limit:38,night:true,sun:0xffdcc2,bounce:0xff4821,
    mist:[0xc9543c,23,55],shadows:11,horizon:.623,summary:s=>"도약 "+s.done+"/13 · 정시 "+s.exact+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
