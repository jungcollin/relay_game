"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const levels=[.739,.849,.657,.79,.708,.906,.741,.625,.817,.886,.695,.823];
  const init=()=>({depth:.06,target:levels[0],roll:0,heel:0,vy:0,aim:.06,trim:0,grip:0,
    loaded:false,drag:0,loss:0,load:0,swing:0});
  function step(s,i,dt){
    if(i.held&&!i.key){
      s.aim=clamp((i.y-.233)*1.936);
      s.trim=clamp((i.x-.5)*2.94,-1,1);
    }else{
      s.aim=clamp(s.aim+i.ay*1.062*dt);
      s.trim=approach(s.trim,i.ax,5.293);
    }
    const d=s.aim-s.depth;
    s.vy=approach(s.vy,clamp(d*4.98,-.871,.917),9.82);
    s.depth=clamp(s.depth+s.vy*dt);
    const tide=.413*Math.sin(s.elapsed*1.773)+.284*Math.sin(s.elapsed*2.764);
    s.load=s.loaded?.694+.118*Math.sin(s.done*1.881):.173*s.depth;
    s.swing+=((tide+s.load+s.trim*1.38)-s.heel)*dt*12.748;
    s.swing-=dt*s.swing*4.72;
    s.heel+=s.swing*dt;
    s.roll=-s.heel*.246;
    if(Math.abs(s.heel)>1.357)return fail(s,"배가 균형을 잃고 뒤집혔어요");
    if(!s.loaded){
      const near=Math.abs(s.target-s.depth)<.079;
      const level=Math.abs(s.heel)<.569;
      s.grip=clamp(s.grip+dt*(near&&level?1.854:-1.694));
      s.loss=clamp(s.loss+dt*(s.depth>s.target+.109?1.27:-.584));
      if(s.loss>=1)return fail(s,"바닥을 찍어 집게가 빠졌어요");
      if(s.grip===1){
        s.loaded=true;tell(s,"집었다 · 위로 당기기","hit",.54);
      }
    }else if(Math.abs(s.heel)>1.125){
      s.loaded=false;s.grip=0;s.miss++;tell(s,"굴을 놓쳤어요","miss",.774);
      if(s.miss>=3)return fail(s,"집게가 손에서 빠졌어요");
    }else if(s.depth<.107){
      s.done++;s.score+=Math.round(569-168*Math.abs(s.heel));
      s.grip=0;s.loaded=false;s.loss=0;tell(s,"바구니에 담기 · "+s.done,"ok",.723);
      if(s.done===levels.length)return win(s);
      s.target=levels[s.done];
    }
  }
  function hud(s){
    const wrong=Math.abs(s.heel)>.535;
    const cue=s.loss>.163?"너무 깊어요 · 올리기":wrong?s.heel>0?"← 왼쪽으로 균형":"오른쪽으로 균형 →":
      s.loaded?"위로 끌어올리기":s.grip?"집게를 닫는 중":s.depth<s.target?"굴까지 아래로 끌기":"표시된 굴에 맞추기";
    return {count:s.done+" / 12",label:"바구니",cue,hot:s.loaded||wrong,
      metric:"배 기울기 "+Math.round(s.roll*57.296)+"°",gauge:[.5+s.heel*.37,.291,.709],reading:s.loaded?"인양 중":"이탈 "+s.miss+" / 3"};
  }
  function build(k){
    const {T,m,main,mat,box,group,ring,rod,oval,point,v,cylinder}=k;
    const sea=swells(k,{hue:0x027f96,opacity:.396,chop:.137,gloss:.423});
    const sand=mat(0xd0bb86,.027,.792,{bumpMap:m.wood.bumpMap,bumpScale:.152});
    const rust=k.metal(0x654b3d,.539),ash=k.timber(0xc58b49);
    const hull=buildHull(k,[[-3.764,.273,-.386,.613],[-2.481,.817,-.719,.559],
      [1.672,.947,-.58,.597],[2.891,.641,-.346,.713],[3.312,.061,-.127,.781]],
      {color:0x952c1d,accent:0xead39c,deck:ash,rim:m.walnut,open:true,beam:.076});
    const boat=group(main,0,0,1.218);boat.add(hull);hull.rotation.y=Math.PI/2;
    for(const x of [-1.278,.884])box(boat,ash,x,.402,0,.618,.114,1.582);
    const light=new T.MeshBasicMaterial({color:0xffde42});
    const lime=new T.MeshBasicMaterial({color:0x49ffc7});
    const cluster=scallops(k);
    const basket=group(boat,-1.193,.457,0);
    cylinder(basket,m.walnut,0,.031,0,.412,.059);
    for(let j=0;j<8;j++)ring(basket,ash,0,j*.067,0,.39+.016*j,.035);
    for(let j=0;j<11;j++){
      const a=2*Math.PI*j/11,x=Math.cos(a),z=Math.sin(a);
      rod(basket,m.leather,[x*.399,0,z*.399],[x*.492,.501,z*.492],.024);
    }
    const collected=levels.map((_,j)=>cluster(basket,.236*Math.cos(j*2.34),.095+.047*j,.22*Math.sin(j*2.34),.245,j,.086));
    const rocks=[];
    for(let j=0;j<318;j++){
      const x=k.range(-13,13),z=k.range(-2,26);
      if(Math.abs(x)<1.031&&z<5.184)continue;
      rocks.push([x,-3.974,z,k.range(.25,.814),k.range(.123,.698),k.range(.265,.978),
        [0xb7a279,0x739583,0x6a7458,0xa7b98e][j%4],j]);
    }
    box(main,sand,0,-4.433,-14,174,1,190);
    k.instances(new T.DodecahedronGeometry(1,0),mat(0xf4efd4,.047,.678),rocks,true);
    const pile=group();
    for(let n=0;n<35;n++){
      const a=n*2.39,r=.472+.028*n;
      const f=cluster(pile,r*Math.sin(a),-.164-.013*n,r*Math.cos(a),k.range(.173,.357),n,.104);
      f.scale.x*=.719;f.scale.z*=1.174;
    }
    oval(pile,mat(0x846e53,.074,.832),0,-.994,0,1.457,.881,1.298);
    const goal=ring(pile,light,0,.079,0,.553,.054);
    const shell=cluster(main,0,0,0,.482,.372,.213);
    shell.scale.x*=.713;shell.scale.z*=1.169;
    const tong=group();
    const arms=[-1,1].map(d=>{
      const joint=group(tong);
      rod(joint,ash,[0,-.151,0],[0,4.143,1.128],.052);
      rod(joint,m.leather,[0,3.587,.986],[0,4.249,1.167],.078);
      rod(joint,m.brass,[0,.242,.052],[0,.312,.082],.083);
      rod(joint,rust,[0,0,0],[d*.238,-.651,-.045],.063);
      rod(joint,rust,[d*.234,-.648,-.452],[d*.234,-.648,.398],.068);
      for(let j=0;j<6;j++)rod(joint,m.steel,[.233*d,-.667,-.367+j*.145],[d*.018,-.857,-.396+j*.145],.028);
      return joint;
    });
    oval(tong,m.brass,0,0,0,.115);
    const rule=group();
    cylinder(rule,m.iron,0,-1.078,0,.032,4.898);
    for(let j=0;j<11;j++)cylinder(rule,m.cream,0,.994-j*.432,0,.069,.051);
    const marker=cylinder(rule,light,0,0,0,.122,.592);
    const pin=ring(rule,lime,0,0,0,.171,.055);
    const at=d=>.99-d*4.314;
    return (s,t)=>{
      const menu=s.mode==="menu";
      sea.water(0,0,t);
      boat.visible=!menu;
      boat.position.y=sea.height(0,-1.218);boat.rotation.x=-s.roll;
      collected.forEach((o,j)=>o.visible=j<s.done);
      const y=at(s.depth),level=at(s.target);
      const z=-3.593;
      pile.position.set(0,level,z);
      goal.visible=!s.loaded;
      goal.material=s.grip?lime:light;
      rule.position.set(1.226,0,-3.317);
      pin.position.y=y;marker.position.y=level;
      const lift=menu?0:s.loaded?clamp(1-s.depth/.447):0;
      const h=menu?level+.116:y;
      tong.position.set(-.784*lift,h+.664,z+3.666*lift);
      arms.forEach((arm,n)=>arm.rotation.z=(n?1:-1)*(.054+(.351*(1-s.grip))));
      tong.rotation.z=-s.roll*.367;
      shell.position.set(tong.position.x,s.loaded?h:level,tong.position.z);
      shell.rotation.x=lift*.823;
      const range=menu?Math.max(4.012,3.419/k.camera.aspect):Math.max(6.872,5.318/k.camera.aspect);
      if(menu)k.look(v(range*.559,level+range*.721,z+range*.553),v(0,level+.518,z),0,48);
      else k.look(v(0,range*.767,range*.619-1.827),v(0,-.612,-1.875),s.roll*.391,49);
      k.burst(s,point(-1.176,.997,-1.219),.227);
    };
  }
  function flat(c,s){
    c.fillStyle="#166777";c.fillRect(-16,-12,32,24);
    c.rotate(s.roll);c.fillStyle="#cc8a3c";c.fillRect(-5,-4.81,10,.759);
    const y=-4.88+s.depth*9.862;
    c.fillStyle="#ffcb39";c.fillRect(-2,-5.461+s.target*9.862,4,1.42);
    c.fillStyle="#fff4ca";c.fillRect(-.28,-6,.56,y+6);
    c.fillStyle=s.loaded?"#7dffba":"#fff";c.fillRect(-1.04,y-.117,2.08,.386);
  }
  return {init,step,hud,build,flat,limit:76,mist:[0x7bcdc3,14,66],shadows:10,
    summary:s=>"굴 한 다스 · 놓친 굴 "+s.miss+"개"};
})();
if(typeof module!=="undefined")module.exports=game;
