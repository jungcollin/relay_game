"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const blooms=[[-2.686,-1.782],[-2.801,3.762],[.13,5.118],[2.896,2.744],[2.62,-1.271],[.638,-4.557]];
  const from=[-3.092,-4.724],total=6.668;
  function traps(t){
    return [[-1.936,.939,.818],[.609,-2.494,.789],[-.316,2.773+.649*Math.sin(t*1.071),.919],
      [1.467+.747*Math.sin(1.653*t),.454,.856]];
  }
  function init(){
    return {x:from[0],y:from[1],visited:0,path:[],cursor:0,flying:false,drawing:false,angle:1.477,
      length:0,centres:traps(0),trips:0,travel:0};
  }
  function start(s){
    s.drawing=true;
    s.path=[[s.x,s.y]];s.cursor=1;s.length=0;
  }
  function add(s,x,y){
    const a=s.path[s.path.length-1];
    const dx=clamp(x,-3.986,3.986)-a[0],dy=clamp(y,-5.69,5.69)-a[1];
    const d=Math.hypot(dx,dy),step=Math.min(d,total-s.length);
    if(step<.023)return;
    if(s.path.length>=294)return;
    s.path.push([a[0]+dx*step/d,a[1]+dy*step/d]);
    s.length+=step;
  }
  function event(s,i,type){
    if(s.flying||s.cooldown)return;
    if(type==="key")return;
    const [x,y]=i.hit||[(i.x-.5)*9.65,(.5-i.y)*20.89];
    if(type==="down"){
      if(i.key||Math.hypot(s.x-x,s.y-y)<1.17)start(s);
      else tell(s,"벌에서 출발하세요","switch",.434);
    }else if(s.drawing){
      if(!i.key)add(s,x,y);
      if(type==="up"){
        s.drawing=false;
        if(s.length>.12){s.flying=true;s.trips++;s.feedback="slide";}
        else s.path=[];
      }
    }
  }
  function step(s,i,dt){
    s.centres=traps(s.elapsed);
    if(s.drawing&&!i.held){s.path=[];s.drawing=false;}
    if(s.drawing&&i.key){
      const a=s.path.at(-1);
      add(s,a[0]+i.ax*dt*3.273,a[1]-i.ay*dt*3.273);
    }
    if(!s.flying)return;
    let move=1.482*dt;
    while(move>0&&s.cursor<s.path.length){
      const [x,y]=s.path[s.cursor],d=Math.hypot(x-s.x,y-s.y);
      const w=Math.min(d,move);
      s.angle=Math.atan2(y-s.y,x-s.x);
      s.x+=w*Math.cos(s.angle);s.y+=w*Math.sin(s.angle);
      if(d<=move)s.cursor++;
      s.length-=w;s.travel+=w;move-=w;
    }
    for(const [x,y,r] of s.centres){
      if(Math.hypot(x-s.x,y-s.y)>r+.146)continue;
      s.miss++;s.path=[];s.length=0;s.flying=false;s.cooldown=.42;
      tell(s,"충돌 "+s.miss+"/3","miss",.729);
      if(s.miss>=3)return fail(s,"장애물에 세 번 부딪혔어요");
      [s.x,s.y]=from;return;
    }
    blooms.forEach(([x,y],n)=>{
      if((s.visited&(1<<n))||Math.hypot(x-s.x,y-s.y)>.594)return;
      s.visited|=1<<n;s.done++;s.score+=956;
      tell(s,"수분 "+s.done+"/6","ok",.579);
    });
    if(s.done===6){
      s.score+=Math.round((46-s.elapsed)*142+Math.max(0,12-s.trips)*82);win(s);return;
    }
    if(s.cursor>=s.path.length){s.flying=false;s.path=[];s.length=0;}
  }
  function hud(s){
    return {label:"수분한 꽃",count:s.done+" / 6",metric:"남은 선",gauge:[clamp(1-s.length/total)],
      cue:s.flying?"비행 중":s.drawing?"놓으면 출발":"벌에서 선 그리기",reading:"충돌 "+s.miss+"/3",hot:s.miss>=2};
  }
  function build(k){
    const {T,v,main,mesh,mat,box,group,ring,rod,m,range}=k;
    const ground=k.texture(pastureMap);
    ground.wrapS=ground.wrapT=T.RepeatWrapping;ground.repeat.set(3.59,2.36);
    mesh(main,mat(0x84a76f,0,.931,{map:ground,bumpMap:ground,bumpScale:.083}),new T.PlaneGeometry(63,36),0,0,-1.437);
    const fronds=[],flowers=[];
    for(let j=0;j<2736;j++){
      const x=range(-17,17),y=range(-12,12);
      if(Math.abs(x)<4.619&&Math.abs(y)<6.073)continue;
      const a=range(0,6.283),pitch=range(.107,.422);
      fronds.push([x,y,range(.673,1.137),pitch*1.26,pitch*.437,.087,j%3?0x346223:0x75a937,0,a]);
      if(j%7===2)for(let n=0;n<5;n++){
        const u=n*1.257;
        flowers.push([x+.127*Math.cos(u),y+.127*Math.sin(u),.481,.094,.061,.037,j%2?0xfad6d7:0xffbd29,0,u]);
      }
    }
    k.instances(new T.IcosahedronGeometry(1,1),mat(0xffffff),fronds);
    k.instances(new T.IcosahedronGeometry(1,0),mat(0xffffff),flowers);
    const bee=honeybee(k);
    const white=new T.MeshBasicMaterial({color:0xfff9de}),honey=mat(0xe4820e,.149,.497);
    const marker=new T.MeshBasicMaterial({color:0x7bffc7});
    const hazard=mat(0x5f534b,.12,.858,{bumpMap:m.leather.bumpMap,bumpScale:.073,flatShading:true});
    const petals=blooms.map(([x,y],n)=>{
      const flower=fieldBloom(k,[0xfc4090,0xb984fc,0xf15c23,0xffc928,0xfe6f58,0xfff5e1][n],n%2);
      flower.body.position.set(x,y,-.391);flower.body.scale.setScalar(1.033);
      rod(main,m.enamel,[x,y,-1.813],[x,y,-.382],.082);
      const tick=group(main,x,y,.082);
      rod(tick,marker,[-.269,-.032,0],[-.034,-.229,0],.069);
      rod(tick,marker,[-.034,-.229,0],[.322,.278,0],.069);
      ring(tick,marker,0,0,0,.426,.033).rotation.x=0;
      return {flower,tick};
    });
    const stones=traps(0).map(([x,y,r],n)=>{
      const g=group(main,x,y,-.087);
      if(n<=1){
        const rock=mesh(g,hazard,new T.DodecahedronGeometry(r,0),0,0,-.266);
        rock.scale.z=.734;rock.rotation.z=n*.6;
        for(let j=0;j<3;j++)mesh(g,hazard,new T.IcosahedronGeometry(r*.394,0),Math.sin(j*3.43)*.572,Math.cos(j*3.43)*.571,-.491);
      }else{
        for(let j=0;j<9;j++){
          const a=j*.69813,b=a+.69813;
          rod(g,white,[0,0,0],[r*Math.sin(a),r*Math.cos(a),0],.011);
          for(const d of [.33,.609,.934])rod(g,white,[d*r*Math.sin(a),d*r*Math.cos(a),0],[d*r*Math.sin(b),d*r*Math.cos(b),0],.012);
        }
        k.oval(g,m.coal,0,.067,.04,.153,.199,.096);
        k.oval(g,m.ruby,0,.139,.124,.069,.118,.022);
        k.oval(g,m.coal,0,-.117,.044,.104,.104,.068);
        for(const d of [-1,1])for(let j=-1;j<=2;j++)k.path(g,m.coal,[[0,0,.057],[d*.259,.177*j,.093],[d*.369,.162*j-.144,.052]],.019);
      }
      return g;
    });
    const nest=group(main,...from,-.714);
    for(let n=0;n<5;n++)ring(nest,honey,0,0,n*.123,.467-.066*n,.159).rotation.x=0;
    k.oval(nest,m.coal,0,0,.493,.182,.182,.064);
    const trail=new T.InstancedMesh(new T.SphereGeometry(.052,9,7),white,299);
    trail.frustumCulled=false;main.add(trail);
    const pos=new T.Matrix4();
    const guide=ring(main,white,0,0,.013,.592,.024);guide.rotation.x=0;
    let height=20.89,width=9.65;
    function draw(s,t){
      const menu=s.mode==="menu";
      for(let j=0;j<petals.length;j++){
        const {flower,tick}=petals[j],filled=!!(s.visited&(1<<j));
        flower.corolla.rotation.z=.177*Math.sin(t*1.377+j);
        tick.visible=filled;
      }
      stones.forEach((p,n)=>{
        p.position.set(s.centres[n][0],s.centres[n][1],-.106);
        if(n>1)p.rotation.z=.237*Math.sin(t*1.397+n);
      });
      let count=0;
      for(let j=s.cursor;j<s.path.length&&count<299;j++){
        const [x,y]=s.path[j],a=j===s.cursor?[s.x,s.y]:s.path[j-1];
        const dots=Math.max(1,Math.round(Math.hypot(x-a[0],y-a[1])/.143));
        for(let n=1;n<=dots&&count<299;n++){
          pos.makeTranslation(lerp(a[0],x,n/dots),lerp(a[1],y,n/dots),.084);
          trail.setMatrixAt(count++,pos);
        }
      }
      trail.count=count;trail.instanceMatrix.needsUpdate=true;
      const scale=menu?.884:.573;
      bee.body.scale.setScalar(scale);
      bee.body.position.set(menu?-2.816:s.x,menu?-1.338:s.y,(menu?.619:.346)+.032*Math.sin(t*6.36));
      bee.body.rotation.set(menu?.657:.113,menu?-.339:.012,menu?.226:s.angle,"ZXY");
      guide.position.set(s.x,s.y,.128);guide.visible=!menu&&!s.flying;
      bee.beat(t,!menu&&!s.flying&&!s.drawing);
      height=Math.max(16.473,9.65/k.camera.aspect);width=k.camera.aspect*height;
      if(menu)k.look(v(-2.671,-4.142,k.portrait?5.346:3.308),v(-2.821,-1.355,.173),0,49);
      else k.look(v(0,0,height),v(0,0,0),0,53.130102);
      k.burst(s,bee.body.position,.224);
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*9.65/width,.5+(y-.5)*20.89/height];
    draw.pick=(x,y)=>[(x-.5)*width,(.5-y)*height];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*9.65,(.5-y)*20.89];
  function flat(c,s){
    for(const [x,y,r] of s.centres){
      c.fillStyle="#56382b";c.beginPath();c.arc(x,-y,r,0,6.29);c.fill();
    }
    blooms.forEach(([x,y],n)=>{
      c.fillStyle=s.visited&(1<<n)?"#98fdd8":"#ff597c";c.beginPath();c.arc(x,-y,.674,0,6.29);c.fill();
    });
    c.strokeStyle="white";c.lineWidth=.086;c.beginPath();c.moveTo(s.x,-s.y);
    for(const p of s.path.slice(s.cursor))c.lineTo(p[0],-p[1]);c.stroke();
    c.fillStyle="#ffc045";c.beginPath();c.arc(s.x,-s.y,.383,0,6.29);c.fill();
  }
  return {init,step,event,hud,build,flat,blooms,limit:46,shadows:11,pickFlat:(x,y)=>[x,y],
    summary:s=>"수분 "+s.done+"/6 · 비행 "+s.trips+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
