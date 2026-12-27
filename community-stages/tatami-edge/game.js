"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
  const names=["오른쪽 →","아래 ↓","← 왼쪽","위 ↑"];
  const goal=s=>[.582,.697][Math.min(1,s.done)]+.021*(s.edge%2);
  const good=s=>Math.abs(s.density-goal(s))<=.134;
  function init(){return {density:.141,edge:0,travel:0,raised:0,hits:0,mallet:0,clean:0};}
  function bind(s,x,y){
    if(s.cooldown||s.done===2)return;
    const [dx,dy]=dirs[s.edge];
    const along=x*dx+y*dy;
    if(!good(s)||along<0){
      s.raised+=Math.hypot(x,y)*1.466;
      if(s.raised>=1)fail(s,"다다미 모서리가 들떴어요");
      return;
    }
    s.raised=clamp(s.raised+Math.abs(y*dx-x*dy)*.586-along*.523);
    s.travel=clamp(s.travel+along/(s.edge%2?.324:.611));
    if(s.travel<.996)return;
    if(s.raised<.119)s.clean++;
    s.edge++;s.travel=0;s.score+=418;s.cooldown=.261;
    tell(s,"모서리 고정","ok",.412);
    if(s.edge===4){
      s.done++;s.density=.12;s.edge=0;s.raised=0;s.cooldown=1.137;
      tell(s,"다음 다다미","hit",1.049);
      if(s.done===2){s.score+=Math.round(65*s.clean+24*(48-s.elapsed));win(s);}
    }
  }
  function event(s,i,type){
    if(type==="move"&&i.drag)bind(s,i.dx,i.dy*1.68);
  }
  function step(s,i,dt){
    s.mallet=Math.max(0,s.mallet-dt);
    if(s.cooldown)return;
    const beating=i.held&&!i.drag&&i.hold>.141;
    if(beating){
      if(s.mallet===0){
        s.hits++;s.mallet=.228;s.feedback="hit";
        s.density+=.086;
        if(s.density>.912)return fail(s,"골풀이 너무 얇아졌어요");
      }
    }else{
      s.density=clamp(s.density-dt*(s.done?.038:.031),.093,1);
      if(i.ax||i.ay)bind(s,i.ax*dt*.418,i.ay*dt*.326);
    }
  }
  function hud(s){
    const target=goal(s);
    return {label:"다다미",count:s.done+" / 2",metric:"다짐 "+Math.round(s.density*100)+"%",reading:"마감 "+s.edge+" / 4",
      hot:s.density>target+.134||s.raised>.635,gauge:[s.density,target-.134,target+.134],
      cue:!good(s)?s.density<target?"길게 눌러 두드리기":"손을 놓고 기다리세요":names[s.edge]+" 끌어 마감"};
  }
  function build(k){
    const {T,v,main,m,box,mat,oval,group,cylinder}=k;
    const fabricOf=fabric(k),bolt=[fabricOf(0x164452),fabricOf(0x9a2736)];
    const straw=k.texture(strawMap);straw.repeat.set(2,.879);
    const rush=mat(0xe5e297,.021,.818,{map:straw,bumpMap:straw,bumpScale:.106});
    const warp=mat(0xe2cb84,.017,.73),silk=mat(0xc8aa4c,.431,.367);
    const jade=new T.MeshBasicMaterial({color:0x49ffd5});
    const yellow=new T.MeshBasicMaterial({color:0xffb817});
    for(let j=-21;j<=14;j++)box(main,m.walnut,0,-.126,j*1.339,55,.233,1.326);
    box(main,m.coal,0,-.324,0,63,.108,72);
    box(main,m.wood,0,.165,0,13.217,.569,7.728,.123);
    k.contact(main,0,.454,0,14.45,7.498,.93);
    const matRoot=group(main,0,.472,0);
    box(matRoot,rush,0,.291,0,9.032,.582,5.061,.055);
    const blades=[];
    for(let j=0;j<151;j++){
      const x=(j-75)*.0593;
      for(let d of [-1,1])blades.push([x,.723,d*2.533,.027,.221,.029,j%4?0xf2c778:0xad923e]);
    }
    const ends=k.instances(new T.CylinderGeometry(1,1,1,6),warp,blades);
    for(let q=0;q<14;q++)box(matRoot,warp,(q-6.5)*.627,.584,0,.017,.016,4.977);
    const points=[[-4.42,-2.411],[4.42,-2.411],[4.42,2.411],[-4.42,2.411]];
    const trim=points.map(([x,z],j)=>{
      const edge=group(main,x,1.08,z);
      edge.rotation.y=-j*Math.PI*.5;
      const len=j%2?4.822:8.84;
      const band=box(edge,bolt[0],0,0,0,len,.275,.361);
      const marks=Array.from({length:j%2?11:20},(_,n)=>{
        const tag=box(edge,silk,.442*n+.204,.148,0,.153,.022,.153);
        tag.rotation.y=.785;return tag;
      });
      const pin=oval(edge,yellow,0,.212,0,.192,.097,.192);
      const route=box(edge,jade,0,.071,0,len,.043,.044);
      const arrow=group(edge,.68,.281,0);
      for(let d of [-1,1])box(arrow,jade,0,0,d*.133,.497,.089,.124).rotation.y=d*.631;
      return {edge,band,marks,pin,route,arrow,len};
    });
    const head=group();
    cylinder(head,m.walnut,0,0,0,.539,1.433,.566);
    for(let d of [-1,1]){
      cylinder(head,m.brass,0,d*.532,0,.579,.073);
      cylinder(head,m.wood,0,d*.749,0,.548,.082);
    }
    k.rod(head,m.wood,[0,0,0],[2.579,.427,1.636],.147);
    oval(head,m.leather,2.625,.422,1.658,.237);
    const needle=group();
    cylinder(needle,m.steel,0,.426,0,.047,.919,.014);
    cylinder(needle,m.ruby,0,.999,0,.074,.287,.112);
    const roller=spool(k,main,-5.538,.981,-.818,.58,1.2,bolt[0]);
    roller.base.rotation.x=1.571;
    box(main,m.brass,5.536,.515,0,.389,.078,5.876,.031);
    for(let j=0;j<33;j++)box(main,m.iron,5.473,.568,j*.173-2.771,j%4===0?.221:.116,.014,.017);
    return (s,t)=>{
      const idle=s.mode==="menu",d=idle?.746:s.density;
      const color=bolt[Math.min(1,s.done)];
      k.look(v(idle?4.428:.34,idle?9.971:Math.max(10.744,13.033/k.camera.aspect),idle?8.493:6.437),
        v(0,.786,k.portrait?.687:.313),0,51);
      if(idle&&k.portrait)k.look(v(5,19.584,18.68),v(0,.947,1.379),0,51);
      matRoot.scale.y=1.279-.692*d;
      const h=.464+matRoot.scale.y*.592;
      ends.scale.y=matRoot.scale.y;ends.position.y=.466*(1-matRoot.scale.y);
      roller.yarn.material=color;
      trim.forEach(({edge,band,marks,pin,route,arrow,len},j)=>{
        const active=!idle&&j===s.edge,amount=idle||s.done===2||j<s.edge?1:active?s.travel:0;
        edge.position.y=h+.031;
        band.scale.x=len*amount+.028;band.position.x=len*amount/2;
        band.material=color;band.visible=amount>.001;
        pin.visible=route.visible=arrow.visible=active&&s.done<2;
        route.scale.x=len*(1-amount);route.position.x=len*(1+amount)*.5;
        arrow.position.x=len*amount+.511+(k.reduced?0:.119*Math.sin(t*5));
        pin.position.x=len*amount;
        route.material=pin.material=good(s)?jade:yellow;
        for(const tag of marks)tag.visible=tag.position.x<len*amount;
        if(active){
          edge.updateWorldMatrix(true,false);
          needle.position.copy(edge.localToWorld(v(len*amount,.184,0)));
          needle.rotation.z=-.266;
        }
      });
      needle.visible=!idle&&good(s)&&s.done<2;
      const u=1-clamp(s.mallet/.228);
      const lift=Math.sin(u*Math.PI);
      const angle=(s.hits+u)*.671;
      head.position.set(idle?1.41:1.923*Math.sin(angle),
        h+.794+(idle?.19:.746*lift),idle?-.726:.831*Math.cos(angle));
      head.rotation.z=idle?-.672:-.286*lift;
      k.burst(s,needle.position,.38);
    };
  }
  function flat(c,s){
    c.fillStyle="#c99b50";c.fillRect(-4,-2,8,4);
    const points=[[-4,-2],[4,-2],[4,2],[-4,2]];
    c.strokeStyle="#105957";c.lineWidth=.416;
    c.beginPath();c.moveTo(-4,-2);
    points.forEach(([x,y],j)=>{
      if(j>s.edge)return;
      let [dx,dy]=points[(j+1)%4];
      const f=j===s.edge?s.travel:1;
      c.lineTo(lerp(x,dx,f),lerp(y,dy,f));
    });c.stroke();
  }
  return {init,event,step,hud,goal,dirs,build,flat,limit:48,shadows:10,summary:s=>"망치질 "+s.hits+"회 · 정밀 마감 "+s.clean+"곳"};
})();
if(typeof module!=="undefined")module.exports=game;
