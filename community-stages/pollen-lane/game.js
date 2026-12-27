"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const pollen=[[-2.26,3.752],[2.18,6.615],[-1.88,10.569],[-3.421,14.931],
    [1.969,17.734],[3.259,22.117],[-2.963,25.817],[.746,29.379]];
  const flowers=[[-3.99,6.872],[3.631,11.482],[-3.877,17.674],[3.905,25.812]];
  function init(){
    return {x:0,z:0,vx:0,vz:0,dist:0,angle:0,taken:0,next:0,threat:0,
      bees:flowers.map(([x,z],n)=>({x,z,angle:n,chase:0,rest:0,charge:0})),items:pollen.map(p=>p.slice())};
  }
  function step(s,i,dt){
    let dx=i.held&&!i.key?(i.x-.5)*3.132:i.ax,dz=i.held&&!i.key?(.5-i.y)*3.932:-i.ay;
    const mag=Math.max(1,Math.hypot(dx,dz));
    const pace=s.cooldown>.846?.61:2.312;
    s.vx=approach(s.vx,dx/mag*pace,8.812);
    s.vz=approach(s.vz,dz/mag*pace,8.812);
    s.x=clamp(s.x+s.vx*dt,-4.804,4.804);s.z=clamp(s.z+s.vz*dt,-1.33,31.612);
    const speed=Math.hypot(s.vx,s.vz);
    s.dist+=speed*dt;
    if(speed>.092){
      const diff=Math.atan2(s.vx,s.vz)-s.angle;
      s.angle+=Math.atan2(Math.sin(diff),Math.cos(diff))*dt*9.717;
    }
    let near=Infinity;s.threat=0;
    for(let n=0;n<pollen.length;n++){
      if(s.taken&(1<<n))continue;
      const item=s.items[n];
      item[0]=pollen[n][0]+.434*Math.sin(s.elapsed*1.74+n*1.316);
      item[1]=pollen[n][1]+.227*Math.sin(s.elapsed*1.164+n);
      const gap=Math.hypot(s.x-item[0],s.z-item[1]);
      if(gap<.829){
        s.taken|=1<<n;s.done++;s.score+=813;
        tell(s,"채집 "+s.done+"/8","ok",.471);
        if(s.done===8){s.score+=Math.round((36-s.elapsed)*193+627*(2-s.miss));win(s);return;}
      }else if(gap<near){near=gap;s.next=n;}
    }
    for(let n=0;n<s.bees.length;n++){
      const bee=s.bees[n],home=flowers[n];
      const gap=Math.hypot(s.x-bee.x,s.z-bee.z);
      bee.rest-=dt;
      if(bee.chase<=0&&bee.rest<=0&&gap<3.817&&s.elapsed>2.624){
        bee.chase=2.729;bee.charge=.459;s.feedback="horn";
      }
      let x=home[0]+1.557*Math.cos(1.493*s.elapsed+n),z=home[1]+1.116*Math.sin(1.493*s.elapsed+n);
      const hunting=bee.chase>0;
      if(hunting){
        s.threat++;x=s.x;z=s.z;
        bee.charge-=dt;bee.chase-=dt;
        if(bee.chase<=0||gap>4.377){bee.rest=1.455;bee.chase=0;}
        if(gap<.711&&bee.charge<=0&&!s.cooldown){
          s.miss++;s.cooldown=1.282;bee.chase=0;bee.rest=2.373;
          tell(s,"벌침 "+s.miss+"/3","miss",.733);
          if(s.miss===3)return fail(s,"벌에 세 번 쏘였어요");
        }
      }
      const d=Math.hypot(x-bee.x,z-bee.z);
      const w=Math.min(d,dt*(hunting?bee.charge>0?.483:1.994+.093*n:1.729));
      bee.angle=Math.atan2(x-bee.x,z-bee.z);
      bee.x+=w*Math.sin(bee.angle);bee.z+=w*Math.cos(bee.angle);
    }
  }
  function hud(s){
    const [x,z]=s.items[s.next],dx=x-s.x,dz=z-s.z;
    const direction=Math.abs(dx)>Math.abs(dz)?dx>0?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기":dz>0?"↑ 위로 끌어 전진":"↓ 뒤로";
    return {label:"꽃가루",count:s.done+" / 8",metric:"다음 뭉치",gauge:[clamp(.5+dx*.102),.427,.573],
      cue:s.threat?"벌을 따돌리세요":direction,reading:"벌침 "+s.miss+"/3",hot:s.threat>0};
  }
  function build(k){
    const {T,group,main,rod,v,point,mat,cylinder,ring,oval,m,range}=k;
    const field=pasture(k,{length:35,edge:6.996});
    for(const d of [-1,1]){
      field.fence(d*5.477,-3.386,d*5.477,33);
      for(let j=0;j<12;j++){
        const z=j*3.144-2.126,x=d*range(5.631,6.863),h=range(1.112,2.863);
        const flower=fieldBloom(k,[0xfa271b,0xfa6477,0x986ff8,0xffba11,0xfff5d7][j%5],j%2,true);
        flower.body.position.copy(point(x,h,z));
        flower.body.rotation.set(-.831,-d*.744,z,"YXZ");
        flower.body.scale.setScalar(range(.819,1.526));
        rod(main,m.enamel,[x+.628*d,0,-z],[x,h,-z],.073);
      }
    }
    field.fence(-5.477,33,5.477,33);field.bake();
    const bees=flowers.map(([x,z],n)=>{
      const bloom=fieldBloom(k,[0xff4983,0xbe82f8,0xff4c17,0xfac626][n]);
      bloom.body.position.copy(point(x,1.067,z));bloom.body.rotation.x=-1.037;
      rod(main,m.enamel,[x,0,-z],[x,1.067,-z],.082);
      const bee=honeybee(k);
      bee.body.scale.setScalar(.711);
      const signal=ring(main,new T.MeshBasicMaterial({color:0xff3814}),0,.057,0,.734,.058);
      return {...bee,signal};
    });
    const cloud=new T.MeshBasicMaterial({color:0xffdd21});
    const warm=mat(0xffb727,.05,.518,{emissive:k.color(0xffb000),emissiveIntensity:.381});
    const motes=pollen.map(([x,z])=>{
      const p=group(main,x,1,-z);
      const glint=ring(p,cloud,0,0,0,.478,.044);glint.rotation.x=.67;
      for(let j=0;j<22;j++){
        const a=j*2.4,r=range(.095,.527);
        oval(p,j%3?warm:cloud,r*Math.cos(a),r*Math.sin(a),range(-.27,.27),range(.028,.129));
      }
      batchRigid(p,{moving:[glint],small:true});
      return {p,glint};
    });
    const picker=competitor(k,{kit:0x166f82,trim:0xffbf29,shorts:0x552e28,skin:0xab6242,winter:true,ponytail:true});
    const player=group(),hat=group(player),straw=k.timber(0xe7a333);
    player.add(picker.root);picker.root.rotation.y=Math.PI/2;
    cylinder(hat,straw,0,0,0,.331,.069,.352);
    cylinder(hat,straw,0,.091,0,.147,.131,.189);
    cylinder(hat,m.ruby,0,.053,0,.194,.041,.201);
    const basket=group(player);
    for(let j=0;j<7;j++)ring(basket,j%2?m.wood:straw,0,.047*j,0,.168+j*.013,.031);
    const harvest=oval(basket,warm,0,.173,0,.223,.083,.23);
    k.contact(player,0,.018,0,1.754,1.486);
    const indicator=group(player);
    const lime=new T.MeshBasicMaterial({color:0xf6ff79});
    for(const d of [-1,1])rod(indicator,lime,[0,0,-1.219],[d*.271,0,-.917],.071);
    const here=v();
    return (s,t)=>{
      const menu=s.mode==="menu",speed=Math.hypot(s.vx,s.vz);
      const q=s.dist*3.527,walk=clamp(speed/1.977),h=.923-.055*walk*Math.cos(q*2);
      player.position.copy(point(s.x,0,s.z));player.rotation.y=menu?-2.877:-s.angle;
      picker.pose({h,lean:.183*walk,legsAt:[-1,1].map(d=>[.368*d*walk*Math.sin(q),.099-h+.194*walk*Math.max(0,d*Math.cos(q)),.119*d]),
        armsAt:[-1,1].map(d=>[.058-.311*d*walk*Math.sin(q),-.029+.124*walk,.286*d])});
      basket.position.set(0,h+.028,.284);basket.rotation.x=.214;
      harvest.visible=s.done>0;harvest.position.y=.137+s.done*.023;
      hat.position.set(0,h+.758,-.059-walk*.122);
      const [tx,tz]=s.items[s.next];
      indicator.visible=!menu;
      indicator.position.y=.124;
      indicator.rotation.y=s.angle-Math.atan2(tx-s.x,tz-s.z);
      motes.forEach(({p,glint},n)=>{
        p.visible=!(s.taken&(1<<n));
        p.position.copy(point(s.items[n][0],1.128+.261*Math.sin(3.137*t+n),s.items[n][1]));
        p.rotation.z=.724*t+n;
        glint.visible=s.next===n;
      });
      bees.forEach(({body,beat,signal},n)=>{
        const b=s.bees[n];
        if(!n&&menu){
          body.position.copy(point(-1.336,1.482,.096));body.rotation.set(-.752,-.273,.352);
          body.scale.setScalar(.796);
        }else{
          body.scale.setScalar(.682);
          body.position.copy(point(b.x,1.144+.121*Math.sin(11*t+n),b.z));
          body.rotation.set(-1.224,Math.PI/2-b.angle,.081,"YXZ");
        }
        signal.visible=b.chase>0;
        signal.position.copy(point(b.x,.065,b.z));
        beat(t);
      });
      here.copy(player.position);here.y=.902;
      if(menu)k.look(point(1.254,1.806,k.portrait?-4.637:-4.041),point(-.62,1.014,-.034),0,k.portrait?61:39);
      else{
        const back=k.portrait?7.284:5.117;
        k.look(point(.596*s.x,back*.832,s.z-back),point(.774*s.x,.371,s.z+1.771),0,57);
        k.guide(motes[s.next].p.position,here);
      }
      k.burst(s,here,.426);
    };
  }
  function flat(c,s){
    c.fillStyle="#ffde26";
    s.items.forEach(([x,z],n)=>{if(!(s.taken&(1<<n)))c.fillRect(x*1.53,2+s.z-z,.853,.762);});
    c.fillStyle="#f74421";
    for(const b of s.bees)c.fillRect(b.x*1.53,2+s.z-b.z,.714,.711);
    c.fillStyle="#0b514e";c.fillRect(s.x*1.53,2,.927,.882);
  }
  return {init,step,hud,build,flat,limit:36,mist:[0xb9d8cd,16,38],shadows:12,
    summary:s=>"꽃가루 "+s.done+"/8 · 벌침 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
