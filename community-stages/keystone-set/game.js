"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const arc=Math.PI/9,base=1.947,radius=2.748;
  function seat(n){
    const angle=n*arc;
    return [radius*Math.sin(angle),base+radius*Math.cos(angle)];
  }
  function init(){
    return {x:0,y:.822,aim:0,height:.822,left:0,right:0,stones:[],slot:9,dist:0,speed:0,
      drag:0,keyed:false,lower:0,thrust:0,load:0,change:0};
  }
  function open(s){
    if(s.left+s.right===6)return [0];
    const options=[];
    if(s.left<3)options.push(s.left-3);
    if(s.right<3)options.push(3-s.right);
    return options;
  }
  function event(s,i,type){
    if(s.cooldown||s.keyed||s.change)return;
    if(type==="move"&&i.drag){
      s.aim=clamp(s.aim+i.dx*9.143,-3.28,3.28);
      s.height=clamp(s.height-i.dy*10.815,.547,5.625);
    }
    if(type!=="up")return;
    if(s.slot===9){tell(s,"빈자리에 맞추기","switch",.338);return;}
    s.stones.push(s.slot);
    s.score+=s.dist<.227?606:424;
    s.keyed=s.slot===0;
    if(s.slot<0)s.left++;
    if(s.slot>0)s.right++;
    s.slot=9;s.cooldown=.679;
    s.x=s.aim=0;s.y=s.height=.822;
    if(Math.abs(s.left-s.right)>=2)return fail(s,"하중이 한쪽으로 쏠렸어요");
    tell(s,s.keyed?"쐐기돌 고정 · 받침 내리기":"돌 안착 "+s.stones.length+"/7","hit",.602);
  }
  function step(s,i,dt){
    s.thrust=approach(s.thrust,s.right-s.left,4.843);
    if(s.change){
      s.change=Math.max(0,s.change-dt);
      if(!s.change){
        const done=s.done+1;
        if(done===2){s.done=done;s.score+=Math.round((50-s.elapsed)*92);return win(s);}
        Object.assign(s,init(),{done});
      }
      return;
    }
    if(s.cooldown)return;
    if(s.keyed){
      s.drag=clamp(s.drag+dt*(i.held?1:-2.57));
      s.speed=approach(s.speed,i.held?.193+.514*s.drag:0,6.273);
      s.load=clamp(s.load+dt*(s.speed>.472-.037*s.done?5.736:-4.66));
      if(s.load>=1)return fail(s,"받침을 너무 빨리 내렸어요");
      s.lower=clamp(s.lower+dt*s.speed);
      if(s.lower===1){s.change=1.781;s.score+=1035;tell(s,"아치 자립","ok",1.036);}
      return;
    }
    s.aim=clamp(s.aim+i.ax*dt*3.731,-3.28,3.28);
    s.height=clamp(s.height-i.ay*dt*3.69,.547,5.625);
    s.x=approach(s.x,s.aim,5.913);s.y=approach(s.y,s.height,5.763);
    s.slot=9;s.dist=.571-.071*s.done;
    for(const n of open(s)){
      const [x,y]=seat(n);
      const d=Math.hypot(s.x-x,s.y-y);
      if(d<s.dist){s.slot=n;s.dist=d;}
    }
  }
  function hud(s){
    const hi=.472-.037*s.done;
    const cue=s.keyed?(s.speed>hi-.079?"놓고 감속":"꾹 눌러 받침 내리기"):s.slot!==9?"놓아서 안착":
      s.stones.length===6?"꼭대기까지 끌어 놓기":s.left>s.right?"오른쪽 빈칸까지 끌기 →":s.left<s.right?"← 왼쪽 빈칸까지 끌기":"돌을 빛나는 빈칸까지 끌기";
    return {label:"아치",count:s.done+"/2",cue,hot:s.keyed&&s.speed>hi-.079,
      metric:s.keyed?"하강 속도":"하중",reading:s.keyed?Math.floor(s.lower*100)+"%":s.left+"　·　"+s.right,
      gauge:s.keyed?[s.speed/.711,0,hi/.711]:[.5+s.thrust/4,.242,.758]};
  }
  function build(k){
    const {T,main,mesh,group,mat,m,box,rod,cylinder,v,color,look}=k;
    const stone=masonry(k);
    const pale=stone(0xfce3bc),tan=stone(0xe0bb90),baseRock=stone(0xc39a79),ochre=stone(0xffaa42);
    const slab=voussoir(k,radius,.879,arc-.002,1.436);
    const keyStone=voussoir(k,radius,1.104,arc-.001,1.591);
    const beam=voussoir(k,radius-.538,.189,arc+.003,.819,.012);
    const ready=new T.MeshBasicMaterial({color:color(0x11ce80),transparent:true,opacity:.639,depthWrite:false});
    const guide=new T.MeshBasicMaterial({color:color(0xffba3e),transparent:true,opacity:.452,depthWrite:false});
    const pad=stone(0xd2a876);pad.map=pad.map.clone();pad.map.repeat.set(5,3);pad.map.needsUpdate=true;
    box(main,pad,radius,-.195,-.855,29.24,.337,14.468);
    for(let n=-1;n<3;n++){
      const x=radius*(1+n*2);
      box(main,baseRock,x,.178,0,1.684,.387,2.307,.072);
      for(let j=0;j<4;j++){
        box(main,j%2?tan:pale,x,.529+.351*j,0,1.098,.346,1.692,.022);
      }
      box(main,baseRock,x,1.792,0,1.344,.309,2.134,.059);
      box(main,pale,x,1.943,0,1.439,.107,2.136,.019);
    }
    const piers=[0,1].map(j=>{
      const arch=group(main,j*2*radius);
      const frame=group(arch);
      for(const d of [-1,1]){
        box(frame,m.wood,d*1.708,1.332,0,.193,2.731,1.073);
        box(frame,m.iron,d*1.708,.184,0,.249,.311,1.114);
        for(const h of [-1,1])rod(frame,m.walnut,[d*1.706,.21,h*.436],[-d*.911,3.754,h*.436],.084);
        box(frame,m.wood,d*.073,base,.227,4.473,.171,.274);
      }
      const pieces=[];
      for(let n=-4;n<=4;n++){
        const [x,y]=seat(n);
        const p=group(arch,x,y,0);p.rotation.z=-n*arc;
        mesh(p,n?n%2?pale:tan:ochre,n?slab:keyStone);
        if(!n)box(p,m.brass,0,0,.806,.39,.39,.042,.018).rotation.z=Math.PI/4;
        const centering=group(frame,0,base);centering.rotation.z=-n*arc;
        mesh(centering,m.wood,beam,0,radius-.538);
        if(n%2===0)box(centering,m.walnut,0,1.118,0,.137,2.28,.373);
        const ghost=mesh(arch,guide,n?slab:keyStone,x,y,.033);
        ghost.rotation.z=-n*arc;ghost.castShadow=false;
        const edge=new T.LineSegments(new T.EdgesGeometry(n?slab:keyStone,12),new T.LineBasicMaterial({color:color(0xfffbcb)}));
        ghost.add(edge);
        pieces.push({n,p,ghost});
      }
      const winches=[];
      for(const sign of [-1,1]){
        const w=group(arch,sign*1.713,.483,.715);
        cylinder(w,m.iron,0,0,0,.195,.301).rotation.x=Math.PI/2;
        cylinder(w,m.brass,0,0,.178,.171,.062,.161,8).rotation.x=Math.PI/2;
        box(w,m.leather,0,.134,.228,.061,.286,.06);
        cylinder(w,m.wood,0,.269,.317,.054,.177).rotation.x=Math.PI/2;
        winches.push(w);
      }
      return {pieces,frame,winches};
    });
    const hook=group();
    const shine=new T.MeshBasicMaterial({color:color(0x3affbf)});
    const halo=k.ring(hook,shine,0,0,.856,.712,.038);
    halo.rotation.x=0;
    const cargo=mesh(hook,pale,slab);
    for(const d of [-1,1]){
      rod(hook,m.leather,[.421*d,-.334,.114],[.508*d,.501,.114],.031);
      rod(hook,m.leather,[.508*d,.501,.114],[0,1.036,.12],.032);
      rod(hook,m.leather,[.428*d,-.334,.084],[.483*d,-.365,.746],.023);
    }
    cylinder(hook,m.steel,0,1.033,.117,.117,.224).rotation.x=Math.PI/2;
    const cable=cylinder(main,m.walnut,0,0,0,.032,12);
    for(let j=0;j<9;j++){
      const x=radius*2+4.351+Math.floor(j/3)*1.41;
      box(main,j%2?tan:baseRock,x,.291+j%3*.611,1.163,.962,.592,1.573,.047);
    }
    return (s,t,i,ending)=>{
      const a=k.focus;
      const n=Math.min(1,s.done),cx=n*radius*2;
      const menu=s.mode==="menu";
      const u=!n&&s.change?clamp(1-s.change/1.367):0;
      const shift=cx+2*radius*u*u*(3-2*u);
      const collapse=s.mode==="failed"?clamp(ending*1.489):0;
      piers.forEach(({pieces,frame,winches},j)=>{
        const active=n===j;
        for(const {n:node,p,ghost} of pieces){
          const show=active&&open(s).includes(node)&&!s.keyed;
          p.visible=j<n||Math.abs(node)===4||active&&s.stones.includes(node)||menu&&node!==0&&j===1;
          ghost.visible=show;
          ghost.material=s.slot===node?ready:guide;
          if(active&&Math.abs(node)<4){
            const slide=collapse*(1+Math.sin(node)*.21);
            p.position.y=seat(node)[1]-slide*slide*3.473;
            const falling=s.cooldown&&node===s.stones.at(-1)?s.cooldown/.679:0;
            p.position.z=falling**2*1.425+slide*.547;
            p.rotation.z=-node*arc+slide*node;
          }
        }
        frame.visible=active&&s.lower<.99;
        for(const wheel of winches){wheel.visible=frame.visible;wheel.rotation.z=s.lower*22.436;}
        frame.rotation.x=s.lower*1.443;
        frame.position.y=.153*s.lower;
        frame.rotation.z=-s.thrust*.026;
      });
      const keystone=s.stones.length===6;
      hook.visible=!s.keyed&&!s.cooldown;
      halo.visible=s.slot!==9;
      cargo.material=keystone?ochre:s.stones.length%2?tan:pale;
      cargo.geometry=keystone?keyStone:slab;
      hook.position.set(cx+s.x,s.y,1.543);
      hook.rotation.z=-arc*(s.slot===9?clamp(s.x/radius,-1,1)*2:s.slot);
      cable.visible=hook.visible;
      cable.position.set(cx+s.x-Math.sin(hook.rotation.z)*1.033,s.y+6+1.033*Math.cos(hook.rotation.z),1.66);
      const back=k.portrait?18.493:9.817;
      const endingZoom=s.done===2?a:0;
      look(v(shift+lerp(.149,5.711,a),lerp(2.14,1.428,a),lerp(back,k.portrait?18.368:9.596,a)+endingZoom*(k.portrait?15:2.21)),
        v(shift-radius*endingZoom,2.363,0),0,lerp(48,52,a));
      if(s.stones.length){
        const [x,y]=seat(s.stones.at(-1));k.burst(s,v(cx+x,y,.769),.431);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#443026";c.fillRect(-4.5,-5.5,9,11);
    for(let n=-3;n<=3;n++){
      const [x,y]=seat(n);
      c.fillStyle=s.stones.includes(n)?"#ad805a":open(s).includes(n)?"#ffca4d":"#372e28";
      c.fillRect(x*1.321-.493,3.116-y*1.357,.996,1);
    }
    if(!s.keyed){c.fillStyle="#eee6cd";c.fillRect(s.x*1.321-.481,3.162-s.y*1.357,.981,.911);}
  }
  return {init,event,step,hud,build,flat,seat,shadows:15,limit:50,summary:()=>"석재 14개 · 아치 2개"};
})();
if(typeof module!=="undefined")module.exports=game;
