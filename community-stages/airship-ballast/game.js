"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const marks=[[-1.2,12],[4.49,16.39],[-3.89,11.71],[4.52,17.79],[-4.71,13.316],[.484,18.13]]
    .map(([x,y],j)=>({x,y,z:47+j*56,r:5.327-j*.217}));
  const next=s=>marks[s.done];
  const gust=(z,n)=>Math.sin(.152*z+n*.53)*(.567+.187*n);
  function init(){
    return {x:0,y:10,z:0,vx:0,vy:0,roll:0,trim:0,sand:1,gas:1,wind:0,lever:0,streak:0,precise:0};
  }
  function step(s,i,dt){
    const drag=i.held&&!i.key;
    const helm=drag?clamp((i.x-.5)*3.44,-1,1):i.ax;
    const vertical=drag?clamp((.5-i.y)*3.51,-1,1):-i.ay;
    s.lever=(vertical>0?s.sand:s.gas)>0?vertical:0;
    s.sand=clamp(s.sand-Math.max(0,s.lever)*dt/10.8);
    s.gas=clamp(s.gas+Math.min(0,s.lever)*dt/10.8);
    s.trim=approach(s.trim,s.lever*.795+(s.gas-s.sand)*.424,2.88);
    s.wind=gust(s.z,s.done);
    s.vx=approach(s.vx,helm*4.38+s.wind,2.86);
    s.vy=approach(s.vy,s.trim*4.103+.18*Math.sin(s.z*.174),2.698);
    s.roll=approach(s.roll,-s.vx*.076,5.36);
    s.z+=dt*(7.33+.37*s.done-1.36*Math.abs(s.trim));
    s.x+=dt*s.vx;s.y+=dt*s.vy;
    if(s.y<3.45||s.y>26.57||Math.abs(s.x)>16.92)return fail(s,"항로를 벗어나 실속했어요");
    const p=next(s);
    if(s.z>=p.z){
      const distance=Math.hypot(s.x-p.x,s.y-p.y);
      if(distance>p.r-1.619)return fail(s,"기낭이 고리에 걸렸어요");
      const perfect=distance<1.219;
      s.streak=perfect?s.streak+1:0;
      if(perfect)s.precise++;
      s.done++;s.score+=514+97*s.streak;
      tell(s,perfect?"정중앙  ·  "+s.streak+"연속":"탑 사이 통과","ok",1.229);
      if(s.done===marks.length){s.score+=Math.round(540*(s.sand+s.gas));win(s);}
    }
  }
  function hud(s){
    const p=next(s)||marks[5];
    const dx=p.x-s.x-s.vx*.391,dy=p.y-s.y-s.vy*.69;
    const cue=Math.abs(dy)>1.38?dy>0?"위로 끌어 모래 버리기":"아래로 끌어 가스 빼기":
      Math.abs(dx)>1.472?dx<0?"← 왼쪽으로 끌어 방향 틀기":"오른쪽으로 끌어 방향 틀기 →":
      Math.abs(s.wind)>.68?s.wind>0?"오른쪽으로 미는 바람":"왼쪽으로 미는 바람":"균형 유지";
    return {label:"통과 고리",count:s.done+" / 6",metric:"모래 "+Math.ceil(100*s.sand)+"%",
      reading:"가스 "+Math.ceil(100*s.gas)+"%",cue,hot:Math.abs(s.wind)>1.04,
      gauge:[.5+s.trim*.47,.44,.56]};
  }
  function vessel(k){
    const {T,m,mesh,group,oval,mat,path,ring,box,cylinder,rod}=k;
    const body=group(k.main);
    const hull=balloonSkin(k,body,18,[0x192e42,0x244660,0x238394,0xe9bc73,0x1e5b65,0x173949]);
    hull.scale.set(1.482,3.92,1.48);hull.rotation.x=Math.PI/2;
    hull.position.y=.479;
    const fair=mat(0xa63822,.179,.531,{side:T.DoubleSide});
    const cabin=group(body,0,-1.576,-.332);
    const lamps=new T.MeshBasicMaterial({color:0xffdf91});
    box(cabin,m.wood,0,0,0,1.211,1.028,2.346,.214);
    box(cabin,m.brass,0,.364,0,1.278,.126,2.372,.053);
    box(cabin,m.bronze,0,-.297,0,1.26,.094,2.296,.034);
    for(const d of [-1,1]){
      const crest=group(body,d*1.486,.476,0);crest.rotation.y=d*Math.PI/2;
      ring(crest,m.brass,0,0,.012,.513,.046).rotation.x=0;
      oval(crest,m.enamel,0,0,-.041,.543,.546,.055);
      for(let j=0;j<8;j++){
        const a=j*Math.PI*.25,r=j%2?.257:.392;
        const needle=mesh(crest,m.brass,new T.OctahedronGeometry(.164),Math.sin(a)*r,Math.cos(a)*r,.046);
        needle.scale.set(.61,r*5,.233);needle.rotation.z=-a;
      }
      for(let n=-1;n<=1;n++){
        rod(cabin,m.iron,[d*.559,.31,n*.837],[d*1.413,1.68,n*1.36],.035);
        oval(cabin,lamps,d*.589,.091,n*.575,.068,.153,.154);
        ring(cabin,m.brass,d*.6,.09,n*.575,.172,.041).rotation.z=Math.PI/2;
      }
      box(cabin,lamps,d*.245,.089,1.172,.322,.322,.072,.042);
    }
    const turbine=group(body,0,.512,4.117);
    oval(body,m.bronze,0,.512,3.844,.512,.513,.442);
    oval(body,m.brass,0,.51,-3.769,.547,.547,.456);
    for(let j=0;j<4;j++){
      const fin=group(body,0,.479,2.144);fin.rotation.z=j*Math.PI*.5;
      k.triangles(fin,fair,[[0,.38,1.469],[0,1.94,1.784],[0,2.014,1.334],[0,1.286,-.676]],[[0,1,2],[0,2,3]]);
      rod(fin,m.brass,[0,1.286,-.676],[0,2.014,1.334],.053);
      rod(fin,m.brass,[0,1.967,1.778],[0,.383,1.469],.064);
      const blade=group(turbine);
      blade.rotation.z=j*Math.PI/2+.451;
      oval(blade,m.wood,0,.553,0,.161,.619,.044).rotation.y=.322;
      oval(blade,m.brass,0,1.082,0,.105,.106,.063);
    }
    oval(turbine,m.brass,0,0,.065,.212,.212,.193);
    const bags=[];
    for(let j=0;j<8;j++){
      const col=j%2?1:-1,z=Math.floor(j/2)*.465-.723;
      bags.push(oval(cabin,m.leather,col*.563,-.477,z,.194,.277,.203));
      rod(cabin,m.iron,[col*.577,-.17,z],[col*.759,-.438,z],.028);
    }
    return {body,turbine,bags,hull};
  }
  function build(k){
    const {T,main,group,mat,point,ring,box,cylinder,oval,rod,range,instances}=k;
    const ship=vessel(k),clouds=skybanks(k,377,2.877);
    const stone=mat(0x765961,.18,.517),gold=k.m.brass,bronze=k.m.bronze,roof=mat(0x175b6b,.49,.42);
    const lit=new T.MeshBasicMaterial({color:0xffee96});
    const gantries=marks.map(p=>{
      const obj=group(main,p.x,p.y,-p.z);
      const hoop=group(obj);
      ring(hoop,bronze,0,0,0,p.r,.306).rotation.x=0;
      ring(hoop,gold,0,0,.133,p.r-.176,.128).rotation.x=0;
      ring(hoop,lit,0,0,.198,p.r,.142).rotation.x=0;
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6,post=group(hoop,Math.sin(a)*p.r,Math.cos(a)*p.r);
        post.rotation.z=-a;
        box(post,gold,0,.022,0,.56,.722,.745,.102);
        oval(post,lit,0,0,.379,.155,.154,.115);
      }
      for(const d of [-1,1]){
        const x=d*8.6;
        cylinder(obj,stone,x,-12,0,1.446,36,3.11,12);
        cylinder(obj,roof,x,8.628,0,.03,5.34,1.928,12);
        for(const y of [-7,-5,2,5.725,6.12]){
          cylinder(obj,y===-5||y===5.725?lit:gold,x,y,0,1.756,.246,1.812,12);
        }
        for(let j=-1;j<=1;j++){
          const a=j*.73;
          const wnd=box(obj,lit,x+Math.sin(a)*1.51,3.98,Math.cos(a)*1.51,.303,1.55,.053);
          wnd.rotation.y=a;
        }
        rod(obj,bronze,[x,4.7,.52],[d*p.r*.718,p.r*.718,0],.092);
        rod(obj,bronze,[x,-6.16,.54],[d*p.r*.72,-p.r*.72,0],.089);
      }
      return {obj,hoop};
    });
    const town=[],roofs=[];
    for(let j=0;j<180;j++){
      const x=(j%2?1:-1)*range(18,76),z=range(-16,447),w=range(.82,3.481),h=range(-8,22);
      town.push([x,h-21,z,w,42,w,j%3===0?0x70555c:0x526675]);
      roofs.push([x,h+w*1.41,z,w*1.14,w*2.96,w*1.14,j%5?0x136b78:0x9f4332]);
    }
    instances(new T.CylinderGeometry(1,1.367,1,10),new T.MeshLambertMaterial(),town);
    instances(new T.ConeGeometry(1,1,10),new T.MeshLambertMaterial(),roofs);
    const air=mat(0xfffffa,.07,.956,{transparent:true,depthWrite:false,opacity:.614});
    const jets=Array.from({length:20},(_,j)=>oval(main,j%2?gold:air,0,0,0,.146));
    return (s,time)=>{
      const idle=s.mode==="menu",t=k.reduced?0:time;
      const p=idle?{...s,y:17+.374*Math.cos(t),z:7,roll:.091}:s;
      ship.body.position.copy(point(p.x,p.y,p.z));
      ship.body.rotation.set(.283*s.trim,-s.vx*.041,p.roll,"YXZ");
      ship.hull.scale.x=1.39+.091*s.gas;
      ship.bags.forEach((o,j)=>o.visible=j<s.sand*8);
      ship.turbine.rotation.z=t*10.341;
      jets.forEach((o,j)=>{
        const a=(j/20+t*.754)%1;
        const down=j%2===1;
        o.visible=down?s.lever>.146:s.lever<-.146;
        if(o.visible){
          o.position.set(p.x+Math.sin(1.7*j)+s.wind*a,p.y+(down?-1:1)*(2.11+a*4.484),-p.z+a*7);
          o.scale.setScalar((down?.114:.44)*(1-a));
        }
      });
      clouds.position.x=Math.sin(t*.129)*4;
      const span=k.portrait&&idle?10.294:5.934;
      k.follow(p,{span,back:idle?12.652:13.577,lead:14,swing:1.082,rise:idle?.053:.313,up:idle?-.035:.063});
      gantries.forEach(({obj,hoop},j)=>{
        const dz=marks[j].z-p.z;
        obj.visible=dz>-19&&dz<172;
        hoop.visible=j>=s.done&&!idle;
      });
      if(next(s)&&s.mode==="running"){
        const dest=next(s);k.guide(point(dest.x,dest.y,dest.z),ship.body.position);
      }
      if(s.done){const p=marks[s.done-1];k.burst(s,point(p.x,p.y,p.z),1.764);}
    };
  }
  return {init,step,hud,next,build,limit:58,mist:[0xf6c7b8,36,166],horizon:.497,
    summary:s=>"고리 여섯 개 통과 · 정중앙 "+s.precise+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
