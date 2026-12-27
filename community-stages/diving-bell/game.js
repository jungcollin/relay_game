"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const cargo=[{x:-4,d:8,name:"암포라"},{x:2.48,d:9.074,name:"금고"},{x:7.519,d:8.447,name:"함포"}];
  const spikes=[[-6.584,4.61],[0,4.453],[4.937,5.334],[9.346,5.572]];
  const init=()=>({x:0,d:1.46,vx:0,down:0,winch:0,line:1.66,slack:.2,grab:0,held:-1,secured:[],
    near:0,dist:8,flood:0,snag:0,hook:-1,peak:0});
  function step(s,i,dt){
    const drag=i.held&&i.drag;
    const dx=drag?(i.x-i.startX)*5.651:i.ax,dy=drag?(i.y-i.startY)*5.651:i.ay;
    const len=Math.max(1,Math.hypot(dx,dy));
    s.vx=approach(s.vx,dx*3.429/len+.244*Math.sin(s.elapsed*.933),4.431);
    s.down=approach(s.down,dy*2.58/len,4.716);
    s.x=clamp(s.x+s.vx*dt,-7.714,9.427);
    s.d=clamp(s.d+s.down*dt,1.428,9.472);
    s.winch=approach(s.winch,s.x,1.249);
    const need=Math.hypot(s.winch-s.x,s.d);
    s.line=approach(s.line,need+.198,need>s.line?1.957:1.123);
    s.slack=s.line-need;
    s.hook=spikes.findIndex(([x,d])=>{
      const u=clamp(d/s.d);
      return s.d+.353>d&&Math.abs(lerp(s.winch,s.x,u)-x)<.758;
    });
    if(s.hook>=0){
      s.snag+=dt*(s.slack<-.521?1.593:.886);
      if(s.snag>=1)return fail(s,"난파선 갈고리에 호스가 끊겼어요");
    }else s.snag=clamp(s.snag-dt*.86);
    if(s.slack>1.883){
      s.flood+=(s.slack-1.883)*dt*2.851;
      if(s.flood>=1)return fail(s,"호스가 늘어져 종이 기울고 물이 찼어요");
    }else s.flood=clamp(s.flood-dt*.349);
    s.peak=Math.max(s.peak,s.flood,s.snag);
    if(s.held>=0){
      if(s.d<=1.805){
        s.secured.push(s.held);s.done++;
        s.score+=Math.round(1462-414*s.peak);
        tell(s,cargo[s.held].name+" 인양 · "+s.done+" / 3");
        s.held=-1;s.grab=0;
        if(s.done===3)return win(s);
      }else return;
    }
    s.dist=100;
    cargo.forEach((p,j)=>{
      const dist=Math.hypot(p.x-s.x,p.d-s.d);
      if(!s.secured.includes(j)&&dist<s.dist){s.dist=dist;s.near=j;}
    });
    if(s.dist<.947&&i.held&&!i.drag&&Math.abs(s.vx)+Math.abs(s.down)<1.192){
      s.grab+=dt*1.368;
      if(s.grab>=1){
        s.grab=1;s.held=s.near;s.score+=336;
        tell(s,"고정 완료 · 위로 천천히");
      }
    }else s.grab=clamp(s.grab-dt*2.296);
  }
  function hud(s){
    const ready=s.dist<.947&&s.held<0;
    const p=cargo[s.near];
    const alarm=s.hook>=0||s.slack>1.806;
    const cue=s.hook>=0?"갈고리 · 옆으로 피하기":s.slack>1.806?"침수 위험 · 멈추기":s.held>=0?
      "↑ 짧게 끌어 올리기":ready?"멈추고 길게 눌러 집기":(p.x<s.x-.912?"← 왼쪽으로":p.x>s.x+.912?"오른쪽으로 →":"↓ 아래로")+" 끌기 · "+p.name;
    return {cue,hot:alarm||ready,count:s.done+" / 3",label:"유물 인양",metric:ready?"집기 "+Math.floor(s.grab*100)+"%":
      s.hook>=0?"걸림 "+Math.floor(s.snag*100)+"%":s.flood>.022?"침수 "+Math.round(s.flood*100)+"%":"호스 여유 "+s.slack.toFixed(1)+" m",
      reading:"수심 "+s.d.toFixed(1)+" m",gauge:ready?[s.grab]:s.hook>=0?[s.snag,0,.4]:[clamp((s.slack+1.469)*.244),.052,.79]};
  }
  function build(k){
    const {T,main,m,mat,v,point,group,box,cylinder,oval,lathe,bolts,ring,rod,path,range}=k;
    const green=mat(0x1ab4a4,.31,.46);
    const yellow=mat(0xe99821,.424,.29,{bumpMap:m.brass.bumpMap,bumpScale:.011});
    const gold=new T.MeshBasicMaterial({color:0xffde61});
    const red=new T.MeshBasicMaterial({color:0xff6249});
    const floor=(x,z)=>-11.227+.324*Math.sin(x)+.379*Math.sin(z*.738);
    floor.mid=z=>z<3.274?42:0;
    const reef=reefBasin(k,floor,{green:true,distance:27});
    const sea=swells(k,{hue:0x218274,chop:.131,opacity:.343});
    const edge=waterline(k,sea);
    const crane=group();
    box(crane,m.steel,0,-.049,-.434,1.89,.196,1.03,.064);
    const reel=winch(k,crane,0,.066,-.363,yellow);
    const trail=bubbles(k);
    const hose=mooring(k,mat(0xffbf55,.159,.419),.066);
    const bell=group();
    lathe(bell,yellow,0,0,0,[[0,-.579],[.692,-.582],[.612,-.44],[.588,.25],[.546,.393],[.448,.524],[.249,.613],[.147,.66],[0,.703]]);
    ring(bell,m.bronze,0,-.551,0,.702,.054);
    ring(bell,m.iron,0,-.414,0,.623,.05);
    ring(bell,m.brass,0,.267,0,.594,.043);
    bolts(bell,.663,-.488,16,m.bronze);
    for(let j=0;j<6;j++){
      const g=group(bell);g.rotation.y=j*1.047;
      oval(g,m.iron,0,-.073,.555,.238,.248,.095);
      oval(g,green,0,-.073,.585,.186,.194,.089);
      ring(g,m.brass,0,-.073,.63,.195,.031).rotation.x=0;
      oval(g,gold,.069,.017,.658,.043,.031,.019);
      path(g,m.bronze,[[.293,-.469,.571],[.269,.31,.523],[.112,.604,.202],[0,.693,0]],.034);
    }
    cylinder(bell,m.steel,0,.698,0,.183,.192);
    ring(bell,m.iron,0,.831,0,.133,.041).rotation.x=0;
    const hooks=[-1,1].map(d=>{
      const arm=group(bell,d*.252,-.543,0);
      path(arm,m.iron,[[0,0,0],[d*.315,-.268,0],[d*.273,-.641,0],[d*.018,-.734,0]],.072);
      oval(arm,yellow,0,-.054,0,.136);return arm;
    });
    const lamp=new T.PointLight(0xffc550,1.582,4.14);
    bell.add(lamp);lamp.position.set(.21,-1.067,1.15);
    const ship=group(main,-.937,-10.572,-5.713);
    ship.rotation.set(-.084,-.181,.157);
    for(let j=0;j<8;j++){
      box(ship,j%2?m.walnut:m.wood,.284*j,j*.301,j*.146,17+Math.sin(j)*.957,.271,.234);
      box(ship,m.walnut,0,j*.337,-4.427,17,.307,.17);
    }
    for(let j=-8;j<9;j+=2){
      const h=range(2.484,4.462);
      box(ship,m.wood,j,h/2,.829,.245,h,.242);
      ring(ship,m.bronze,j,1.316,1.115,.295,.054).rotation.x=0;
    }
    for(const [x,h] of [[-4,8],[3,6]]){
      const post=group(ship,x,0,-1.337);post.rotation.z=x*.132;
      cylinder(post,m.wood,0,h/2,0,.096,h,.24);
      box(post,m.walnut,0,h-.837,0,5.116,.149,.223);
      for(const d of [-1,1])rod(post,m.leather,[0,h,0],[d*4,.154,0],.037);
    }
    for(const [x,d] of spikes){
      const hook=group(main,x,-d,0);
      const h=10.714-d;
      cylinder(hook,m.walnut,-.22,-h/2,-1.223,.188,h+.821,.354).rotation.z=-.07;
      rod(hook,m.bronze,[-.178,-.446,-1.211],[-.059,-.057,-.034],.161);
      path(hook,m.iron,[[-.53,.337,0],[-.344,-.194,0],[0,-.331,0],[.352,-.155,0],[.582,.398,0]],.148);
      for(const side of [-1,1])cylinder(hook,red,side*.554,.396,0,.004,.484,.188,9).rotation.z=-side*.308;
      ring(hook,red,0,-.311,.16,.136,.045).rotation.x=0;
    }
    const items=cargo.map(({x,d},j)=>{
      const item=relic(k,main,j);item.rotation.y=-.448;
      const stand=group(main,x,-d-1.196,0);
      box(stand,m.walnut,0,-.146,0,1.788,.287,1.547);
      for(const u of [-1,1])box(stand,m.wood,u*.572,-1.318,0,.292,2.604,1.013);
      const halo=ring(stand,gold,0,.485,0,.888,.036);halo.rotation.x=.47;
      return {item,halo};
    });
    const shoals=Array.from({length:4},()=>shoal(k,main,11,0x8bceb6));
    return (s,t)=>{
      const menu=s.mode==="menu",x=menu?-3.717:s.x,d=menu?7.363:s.d;
      sea.water(0,0,t);edge(x);reef(t,x,-d,0);
      bell.position.set(x,-d,.031);
      bell.rotation.set(.086,menu?-.35:s.vx*.101,-.064*s.vx+.046*Math.sin(2*t)+s.flood*.637);
      hooks.forEach((arm,n)=>arm.rotation.z=(2*n-1)*(.462-.856*s.grab));
      crane.position.set(menu?-4:s.winch,.103+sea.height(x,0),0);reel.rotation.x=s.line*3.81;
      bell.updateWorldMatrix(true,false);
      hose.lay(crane.position,bell.localToWorld(v(0,.888,0)),Math.max(.083,s.slack*.72));
      hose.obj.material.color.copy(k.color(s.hook>=0?0xff3826:0xffcd62));
      trail(x-.473,-d+.441,0,t,.161);
      shoals.forEach((fish,j)=>fish.position.set(8.537*Math.sin(t*.19+j),-2.487-2.091*j,-6.917-j*3.85));
      items.forEach(({item,halo},j)=>{
        const {x:cx,d:cd}=cargo[j];
        item.visible=!s.secured.includes(j);
        halo.visible=!menu&&item.visible&&s.held<0;
        halo.scale.setScalar(j===s.near?1-.079*Math.sin(t*3.86):.867);
        if(s.held===j)item.position.set(x,-d-1.328,.044);
        else item.position.set(cx,-cd-1.196,.025);
      });
      if(menu)k.look(v(x+2.336,-7.084,Math.max(4.066,2.674/k.camera.aspect)),v(x,-7.721,0),0,43);
      else{
        const r=Math.max(12.372,7.73/k.camera.aspect);
        const cy=lerp(-d,-5.673,.663);
        k.look(v(x+.599,cy+1.146,r),v(x,cy,-.488),0,55);
        if(s.held<0)k.guide(items[s.near].item.position,bell.position);
        else k.guide(crane.position,bell.position);
      }
      k.burst(s,bell.position,.827);
    };
  }
  function flat(c,s){
    c.scale(.681,.681);c.translate(-s.x,-5.445);
    c.fillStyle="#ff5541";
    for(const [x,d] of spikes)c.fillRect(x-.521,d-.216,1.042,.432);
    c.strokeStyle="#fff";c.beginPath();c.moveTo(s.winch,0);c.lineTo(s.x,s.d);c.stroke();
    c.fillStyle="#ffab16";c.fillRect(s.x-.59,s.d-.45,1.18,.9);
    cargo.forEach((p,j)=>{
      if(!s.secured.includes(j)){
        c.fillStyle="#ffce62";c.fillRect((s.held===j?s.x:p.x)-.34,(s.held===j?s.d:p.d)+.53,.68,.574);
      }
    });
  }
  return {init,step,hud,cargo,build,flat,limit:50,mist:[0x0a534e,13,46],shadows:16,summary:s=>"최대 위험도 "+Math.round(s.peak*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
