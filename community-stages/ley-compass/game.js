"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const rings=[1.116,2.109,3.117];
  const targets=[0,Math.PI/2,Math.PI,-Math.PI/2];
  const starts=[[1.22,-1.59,2.44],[-2.15,.274,-.718],[2.182,-1.398,.563],[.893,2.731,-.456]];
  const delta=a=>Math.atan2(Math.sin(a),Math.cos(a));
  const width=10.821;
  const error=(s,j)=>delta(s.angles[j]-targets[Math.min(3,s.done)]);
  const aligned=(s,j)=>Math.abs(error(s,j))<.216;
  function init(){return {angles:starts[0].slice(),selected:0,grabbing:false,last:0,heat:0,lock:0,turns:0};}
  function settle(s){
    if(aligned(s,s.selected)){
      s.angles[s.selected]=targets[s.done];s.feedback="hit";
    }
  }
  function event(s,i,type){
    if(s.cooldown)return;
    if(type==="key"){
      if(i.ay)s.selected=(s.selected+i.ay+3)%3;
      if(i.ax)s.angles[s.selected]+=i.ax*.123;
      return;
    }
    if(i.key)return;
    const [x,z]=i.hit||[(i.x-.5)*width,(i.y-.5)*width*844/390];
    const r=Math.hypot(x,z),phi=Math.atan2(x,-z);
    if(type==="down"){
      s.grabbing=r>.51&&r<3.979;
      if(s.grabbing){
        s.selected=r<1.612?0:r<2.618?1:2;s.last=phi;s.feedback="switch";
        s.turns++;
      }
    }else if(s.grabbing){
      if(r>.378){
        s.angles[s.selected]+=delta(phi-s.last);
        s.last=phi;
      }
      if(type==="up"){s.grabbing=false;settle(s);}
    }
  }
  function step(s,i,dt){
    if(s.cooldown)return;
    if(!i.held)s.grabbing=false;
    if(!s.grabbing&&i.ax)s.angles[s.selected]+=dt*2.258*i.ax;
    const open=rings.filter((_,j)=>!aligned(s,j)).length;
    if(open===0){
      s.lock+=dt;
      if(s.lock>.419){
        s.score+=720+Math.round(261*(1-s.heat));
        s.angles.fill(targets[s.done]);s.done++;s.heat=Math.max(0,s.heat-.196);
        s.lock=0;s.grabbing=false;tell(s,"지맥 연결 "+s.done+" / 4","hit",.554);
        if(s.done===4){s.score+=Math.ceil(38-s.elapsed)*37;win(s);}
        else{s.cooldown=.583;s.selected=0;s.angles=starts[s.done].slice();}
      }
    }else{
      s.lock=0;
      if(s.elapsed>3.491)s.heat+=dt*(.0182+open*.022);
      if(s.heat>=1)fail(s,"지맥에 과부하가 걸렸어요");
    }
  }
  function hud(s){
    return {label:"지맥",count:s.done+" / 4",metric:["안쪽","중간","바깥"][s.selected]+" 고리",
      reading:"과부하 "+Math.round(s.heat*100)+"%",gauge:[s.heat],hot:s.heat>.722,
      cue:s.lock?"빛을 모으는 중":["↑ 위쪽","오른쪽 →","↓ 아래쪽","← 왼쪽"][s.done]+" 별까지 고리 세 개 돌리기"};
  }
  function build(k){
    const {T,m,group,main,v,box,cylinder,ring,mat,mesh,metal,camera}=k;
    const granite=k.texture(graniteMap);
    const basalt=mat(0x697476,.224,.659,{map:granite,bumpMap:granite,bumpScale:.066});
    const jade=mat(0x1e605d,.183,.319);
    const teal=new T.MeshBasicMaterial({color:0x51ffd5}),warm=new T.MeshBasicMaterial({color:0xffd354});
    const ice=new T.MeshBasicMaterial({color:0xe7fcff}),gold=metal(0xd49846);
    cylinder(main,basalt,0,-.964,0,3.957,1.638,4.592,64);
    ring(main,gold,0,-.246,0,3.96,.08);
    cylinder(main,m.iron,0,-.094,0,3.722,.167,3.756,64);
    const stones=Array.from({length:16},(_,n)=>{
      const a=Math.PI/8*n,post=group();
      post.rotation.y=-a;
      const h=n%2?1.141:1.466;
      box(post,basalt,0,-.634,-4.349,.536,h+1.716,.631,.152);
      box(post,m.brass,0,h*.5-.214,-4.349,.578,.083,.667,.03);
      if(n%4!==0)return;
      const beam=box(post,warm,0,.235,-2.219,.033,.031,3.78);
      const star=group(post,0,h*.5+.513,-4.347);
      for(const d of [-1,1])box(star,warm,0,0,0,.093,.121,.969).rotation.y=Math.PI*.235*(d+1);
      const gem=mesh(star,warm,new T.OctahedronGeometry(.266));
      const circle=ring(post,teal,0,h*.5+.46,-4.347,.431,.049);
      return {beam,gem,circle,star};
    }).filter(Boolean);
    const hoops=rings.map((r,j)=>{
      const axis=group();
      const bed=[jade,m.enamel,jade][j];
      ring(axis,bed,0,-.051,0,r,.394);
      for(const d of [-1,1])ring(axis,gold,0,.063,0,r+d*.411,.034);
      const halo=ring(axis,teal,0,.208,0,r+.311,.026);
      const count=j*8+12;
      for(let n=1;n<count;n++){
        const a=n*Math.PI*2/count;
        const mark=box(axis,m.brass,Math.sin(a)*r,.342,-Math.cos(a)*r,.033,.043,n%3?.146:.294);
        mark.rotation.y=-a;
      }
      const light=group(axis,0,.344,-r);
      cylinder(light,m.bronze,0,0,0,.251,.073,.241,8);
      const jewel=mesh(light,ice,new T.OctahedronGeometry(.264),0,.093,0);
      const lock=box(axis,teal,0,.361,-r,.116,.085,.982);
      return {axis,halo,jewel,lock};
    });
    const core=mesh(main,teal,new T.IcosahedronGeometry(.373),0,.403,0);
    ring(main,gold,0,.219,0,.523,.047);
    let w,h,pitch;
    function draw(s,t){
      const idle=s.mode==="menu";
      h=idle?Math.max(13.79,10.871/camera.aspect):Math.max(15.92,width/camera.aspect);
      w=h*camera.aspect;
      pitch=idle?.773:.151;
      k.look(v(0,Math.cos(pitch)*h*.94036,Math.sin(pitch)*h*.94036),v());
      core.rotation.y=t*.547;
      core.scale.setScalar(1+s.lock*.78);
      stones.forEach(({star,circle,gem,beam},n)=>{
        const now=s.done===n;
        circle.visible=n<s.done;
        star.visible=beam.visible=now||n<s.done;
        beam.material=gem.material=now?warm:teal;
        star.scale.setScalar(now?1.086+.162*(k.reduced?0:Math.sin(4.273*t)):.551);
        beam.position.y=now?.355:.092;
      });
      hoops.forEach(({axis,halo,jewel,lock},j)=>{
        axis.rotation.y=-s.angles[j]-(idle&&!k.reduced?Math.sin(t*.743)*.297*(j%2?1:-1):0);
        halo.visible=s.selected===j;
        const ok=aligned(s,j);
        jewel.material=ok?teal:ice;
        lock.visible=ok;
        jewel.rotation.y=t*1.34;
      });
      k.burst(s,core.position,1.347);
    }
    draw.cursor=(x,y)=>k.screen(k.v((x-.5)*width,.331,(y-.5)*width*844/390));
    draw.pick=(x,y)=>{
      const up=(.5-y)*h;
      const f=(h*.94036-.331/Math.cos(pitch))/(h*.94036-up*Math.tan(pitch));
      return [(x-.5)*w*f,.331*Math.tan(pitch)-up*f/Math.cos(pitch)];
    };
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*width*1.46,(.5-y)*width*844/390*1.46];
  function flat(c,s){
    c.scale(1.46,1.46);
    const angle=targets[s.done]||0;
    c.beginPath();c.moveTo(0,0);c.lineTo(4.473*Math.sin(angle),-4.473*Math.cos(angle));
    c.strokeStyle="#ffd348";c.lineWidth=.12;c.stroke();
    rings.forEach((r,j)=>{
      c.lineWidth=.289;c.strokeStyle=s.selected===j?"#fabe3e":"#2c6e82";
      c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke();
      c.beginPath();c.arc(Math.sin(s.angles[j])*r,-Math.cos(s.angles[j])*r,.278,0,Math.PI*2);
      c.fillStyle=aligned(s,j)?"#42ffcb":"#fff";c.fill();
    });
  }
  return {init,event,step,hud,build,flat,pickFlat:(x,y)=>[x/1.46,-y/1.46],rings,aligned,error,width,
    limit:38,shadows:7,summary:s=>"연결 "+s.done+"줄 · 과부하 "+Math.min(100,Math.round(s.heat*100))+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
