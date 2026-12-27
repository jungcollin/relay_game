"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gates=[[1.78,17],[-2.507,35],[1.166,54],[3.118,71],[-1.848,91],[-.405,111]];
  const target=s=>gates[Math.min(5,s.done)];
  const init=()=>({x:0,z:0,v:0,angle:0,trim:0,pull:0,last:0,wait:0,phaseName:"catch",strokes:0,perfect:0});
  function event(s,i,type){
    if(type==="down"){
      if(s.phaseName==="feather"){
        s.phaseName="recover";s.last=s.pull;s.wait=0;s.feedback="switch";
        return;
      }
      if(s.phaseName==="catch"){s.phaseName="drive";s.pull=0;s.trim=0;}
    }else if(type==="up"&&s.phaseName==="drive"){
      if(s.pull<.186){s.phaseName="catch";s.pull=0;return;}
      s.v=Math.min(6.623,s.v+1.833*s.pull);
      s.angle=clamp(s.angle*.581+s.trim*s.pull*.261,-.435,.435);
      s.phaseName="feather";s.wait=1.036-.051*s.done;s.strokes++;s.feedback="hit";
    }
  }
  function step(s,i,dt){
    if(s.phaseName==="drive"){
      if(!i.held){s.phaseName="catch";s.pull=0;return;}
      const strength=i.key?i.hold*1.36:clamp((i.y-i.startY)*4.723);
      const shift=i.key?i.ax:clamp((i.x-i.startX)*5.347,-1,1);
      s.trim=approach(s.trim,shift,13.436);
      s.pull=approach(s.pull,clamp(strength),13.275);
    }else if(s.phaseName==="feather"){
      if((s.wait-=dt)<=0)return fail(s,"노가 물에 걸렸어요");
    }else if(s.phaseName==="recover"){
      s.wait=clamp(s.wait+dt*1.637);
      s.pull=s.last*.5*(1+Math.cos(s.wait*Math.PI));
      if(s.wait===1){s.phaseName="catch";s.pull=0;}
    }
    s.v*=Math.exp(-dt*(.229+.041*s.v));
    s.x+=s.v*Math.sin(s.angle)*dt;
    s.z+=s.v*Math.cos(s.angle)*dt;
    s.angle*=Math.exp(-dt*.157);
    const [x,z]=target(s);
    if(s.z<z)return;
    const diff=Math.abs(s.x-x);
    if(diff>2.374)return fail(s,"부표 사이를 벗어났어요");
    if(diff<.66)s.perfect++;
    s.score+=Math.round(963+193*s.v-126*diff);s.done++;
    if(s.done===gates.length)win(s);
    else tell(s,diff<.66?"정중앙":"통과","ok",.62);
  }
  function hud(s){
    const [x,z]=target(s);
    const base={label:"부표",count:s.done+" / 6",metric:Math.ceil(z-s.z)+" m 앞",reading:(s.v*3.6).toFixed(1)+" km/h"};
    if(s.phaseName==="feather")return {...base,cue:"지금 탭해 노 눕히기",hot:true,gauge:[s.wait]};
    if(s.phaseName==="recover")return {...base,cue:"다시 뻗기",gauge:[s.wait]};
    const side=x-s.x-Math.min(z-s.z,9)*s.angle;
    const steer=Math.abs(side)<.801?"가운데":side>0?"오른쪽":"왼쪽";
    return {...base,cue:s.pull>=.74?"놓고 바로 탭":"아래로 당기기 · "+steer,
      hot:s.pull>=.74,gauge:[s.pull,.74,1]};
  }
  function build(k){
    const {T,v,mat,m,group,box,rod,oval}=k;
    const sea=swells(k,{chop:.062,hue:0x046878,gloss:.194});
    headlands(k,{length:152,width:24,scale:.64});
    const flag=mat(0x0753b7,.293,.227),red=mat(0xce1c2d);
    const hull=buildHull(k,[[-3.857,.009,.052,.132],[-2.67,.121,-.083,.167],
      [-1.588,.182,-.178,.181],[0,.236,-.188,.157],[1.194,.204,-.157,.151],[2.53,.117,-.041,.166],
      [3.854,.005,.054,.158]],{color:0xffb714,accent:0x113366,deck:flag,beam:.017});
    const rim=k.mat(0xffffff,.133,.282);
    k.path(hull,rim,[[0,.176,3.79],[0,.201,1.616],[0,.163,0],[0,.174,-1.438],[0,.169,-3.803]],.026);
    oval(hull,rim,0,.159,-3.866,.052);
    box(hull,m.coal,0,.176,0,.32,.053,1.512,.021);
    k.contact(hull,0,.057,0,.94,7.936,.476);
    const shell=competitor(k,{kit:0xf32736,shorts:0x11193e,trim:0xfafafd,skin:0xbe6743,number:27,ponytail:true});
    hull.add(shell.root);shell.root.rotation.y=-Math.PI/2;
    const seat=box(hull,m.coal,0,.278,0,.292,.072,.294,.021);
    const rig=[];
    for(const d of [-1,1]){
      const pin=group(hull,d*.724,.576,.263);
      rod(hull,m.steel,[d*.172,.162,-.516],[d*.724,.576,.263],.023);
      rod(hull,m.steel,[d*.172,.172,.457],[d*.724,.576,.263],.022);
      oval(pin,m.coal,0,0,0,.043);
      const {o,blade}=paddle(k,2.931,d===1?0xffc521:0xe32913,.118);
      pin.add(o);o.position.x=-.624;
      rig.push({d,pin,blade});
      box(hull,m.iron,d*.115,.25,.623,.147,.152,.079,.018).rotation.x=-.272;
    }
    const gates3=gates.map(([x,z],j)=>[-1,1].map(d=>{
      const b=markerBuoy(k,d>0?0x0fc282:0xff4312);
      const tip=group(b);
      k.cylinder(tip,rim,0,1.187,0,.039,1.51);
      k.triangles(tip,d<0?red:flag,[[0,1.955,0],[0,1.393,0],[d*.834,1.711,0]],[[0,1,2],[2,1,0]]);
      return {b,tip,x:x+d*2.879,z,j};
    })).flat();
    const markers=[];
    for(let n=-2;n<29;n++)for(const d of [-1,1]){
      markers.push([d*7.431,.036,n*4.622,.167,.155,.166,n%4?0xe13914:0xfcdd17]);
    }
    k.instances(new T.SphereGeometry(1,18,12),new T.MeshStandardMaterial(),markers,true);
    const stand=k.group();
    for(const d of [-1,1]){
      box(stand,m.wood,12*d,.144,-55,3,.514,130);
      for(let j=0;j<14;j++){
        const z=j*9-.63;
        k.cylinder(stand,m.walnut,d*10.714,.14,-z,.143,1.612);
        k.cylinder(stand,rim,d*10.714,.934,-z,.149,.17);
        if(j%3)continue;
        k.cylinder(stand,rim,d*11.834,2.551,-z,.051,4.494);
        box(stand,d>0?red:flag,d*11.834,3.512,-z,.106,2.421,.885);
        box(stand,rim,d*11.834,2.677,-z,.12,.174,.896);
      }
    }
    const spray=[-1,1].map(()=>k.ring(k.main,m.cream,0,0,0,.29,.019));
    return(s,t)=>{
      const menu=s.mode==="menu",a=menu?.241:s.angle;
      sea.water(s.x,s.z,t,s.v,a,.179,7.344,1.369);
      sea.float(hull,s.x,s.z,a,0,1.513,.318);
      const phase=menu?.862:s.pull;
      shell.root.position.z=.093-.344*phase;
      seat.position.z=shell.root.position.z;
      const armsAt=[];
      rig.forEach(({d,pin,blade},n)=>{
        const p=phase+.153*s.trim*d*Math.sin(Math.PI*phase);
        const lateral=.633-p*1.244;
        const feather=s.phaseName==="recover"||s.phaseName==="catch";
        const dip=menu||!feather?-.269:-.159;
        pin.rotation.set(0,(d<0?Math.PI:0)+d*lateral,d*dip,"YXZ");
        blade.rotation.x=feather&&!menu?1.435:0;
        armsAt[1-n]=[.263+.624*Math.sin(lateral)-shell.root.position.z,.576-.624*Math.sin(dip)-.442,
          -d*(.724-.624*Math.cos(lateral)*Math.cos(dip))];
        const splash=spray[n];splash.visible=!menu&&s.phaseName==="recover"&&!k.reduced&&s.wait<.748;
        if(splash.visible){
          const p=v(d*2.594,.011,1.474+1.774*s.wait).applyQuaternion(hull.quaternion).add(hull.position);
          splash.position.set(p.x,sea.height(p.x,-p.z)+.022,p.z);
          splash.scale.setScalar(.48+s.wait*1.793);
        }
      });
      shell.pose({h:.442,lean:.675-.886*phase,armsAt,tilt:.134,
        legsAt:[-1,1].map(d=>[.584-shell.root.position.z,-.128,.121*d,.047]),
        elbows:[[-1,-.41,-.735],[-1,-.41,.735]]});
      gates3.forEach(({b,tip,x,z,j})=>{
        sea.float(b,x,z,0,0,.246,.225);
        tip.visible=j>=s.done;
      });
      if(menu){
        const b=Math.max(4.486,3.127/k.camera.aspect);
        k.look(v(-b*.57,1.446+b*.092,b*.798),v(0,.516,.191),0,36);
      }else{
        k.follow({...s,y:hull.position.y},{span:4.486,back:7.823,rise:.296,up:.118,lead:6.052,fov:51,swing:.526});
        const [x,z]=target(s);
        k.guide(k.point(x,1.298,z),hull.position);
        k.burst(s,hull.position,.274);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#117693";c.fillRect(-12,-12,24,24);
    c.translate(0,3.604);
    for(const [x,z] of gates)for(const d of [-1,1]){
      c.fillStyle=d>0?"#ffee5c":"#f65d31";c.beginPath();c.arc(x-s.x+2.874*d,(s.z-z)*.596,.403,0,7);c.fill();
    }
    c.rotate(s.angle);c.beginPath();c.ellipse(0,0,.34,3.031,0,0,7);c.fillStyle="#ffc609";c.fill();
    c.fillStyle="#ea3348";c.fillRect(-.363,-.611,.726,1.179);
    for(const d of [-1,1]){
      c.beginPath();c.moveTo(0,0);c.lineTo(d*2.589,(s.pull-.5)*3.326);c.strokeStyle="white";c.lineWidth=.106;c.stroke();
    }
  }
  return {init,event,step,hud,build,flat,target,limit:78,shadows:14,horizon:.585,
    summary:s=>s.strokes+"회 스트로크 · 정중앙 "+s.perfect+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
