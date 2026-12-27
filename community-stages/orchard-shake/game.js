"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const branches=[[-1.695,3.224],[.783,3.063],[1.574,4.198],[-.708,3.851],[.142,2.72],
    [-1.427,4.384],[1.844,3.318],[-.941,2.858],[.674,4.677],[-.104,4.279],
    [1.34,3.631],[-.932,4.842],[1.177,4.534],[-.37,3.248],[.767,3.843],[-1.347,3.625],
    [.294,3.537],[-1.846,3.986],[-.279,4.852],[1.311,2.879]];
  function init(){
    return {x:0,heat:0,shake:0,sway:0,green:0,ripe:0,rain:0,fruit:[],pile:[],down:false,lost:0};
  }
  function drop(s,n){
    const [x,y]=branches[n],vx=.388*Math.cos(s.elapsed*11.217)*s.heat;
    s.fruit.push({id:n,x:x+s.sway*y,y,vx,vy:.31,hit:false,rest:0});
  }
  function step(s,i,dt){
    if(i.held&&!i.key)s.x=approach(s.x,clamp((i.x-.5)*5.937,-2.327,2.327),14.15);
    else s.x=clamp(s.x+5.861*i.ax*dt,-2.327,2.327);
    s.down=i.held;
    s.heat=clamp(s.heat+dt*(s.down?.482:-1.464));
    s.sway=.044*s.heat*Math.sin(s.elapsed*11.217);
    if(s.down){
      s.shake+=dt*(.611+s.heat*.239);
      if(s.heat>.759)s.rain+=dt;
      if(s.shake>=1&&!s.fruit.some(f=>f.id===s.ripe)){
        drop(s,s.ripe);s.shake=0;s.ripe=(s.ripe+1)%12;s.feedback="slide";
      }
      if(s.rain>.761&&!s.fruit.some(f=>f.id===12+s.green)){
        drop(s,12+s.green);s.green=(s.green+1)%8;s.rain=0;
      }
    }else s.rain=Math.max(0,s.rain-dt*1.8);
    for(const f of s.fruit){
      if(f.hit){f.rest+=dt;continue;}
      f.vy-=8.43*dt;
      f.x+=f.vx*dt;f.y+=f.vy*dt;
      if(f.y>.597)continue;
      if(Math.abs(f.x-s.x)<.529){
        f.hit=true;
        if(f.id<12){
          s.score+=Math.round(623+(1-Math.abs(f.x-s.x)/.529)*239);
          s.pile.push(f.id);s.done++;
          tell(s,"수확 "+s.done+"/10","ok",.506);
          if(s.done===10){s.score+=Math.round((36-s.elapsed)*141);return win(s);}
        }else{
          s.miss++;
          tell(s,"풋사과 "+s.miss+"/5","miss",.561);
          if(s.miss===5)return fail(s,"풋사과가 다섯 개 섞였어요");
        }
      }else if(f.y<.128){f.hit=true;s.lost++;s.feedback="hit";}
    }
    s.fruit=s.fruit.filter(p=>p.rest<5.213);
  }
  function hud(s){
    return {label:"수확",count:s.done+" / 10",metric:"흔들기",reading:"풋사과 "+s.miss+"/5",gauge:[s.heat,.354,.759],
      hot:s.heat>.759,cue:s.heat>.759?"손 놓고 멈추기":!s.down?"눌러 흔들기":"금빛 고리 밑으로 바구니 끌기"};
  }
  function build(k){
    const {group,box,main,ring,oval,path,rod,mat,m,T,range,v,lathe}=k;
    const garden=pasture(k,{edge:3.74,length:21});
    garden.fence(-12,2.5,13,2.5);
    garden.fence(-12,-2.1,-12,10);
    garden.bake();
    barn(k,6.469,12.714).rotation.y=-.414;
    const oak=k.timber(0x703e23),tan=k.timber(0xbd7831),reed=k.timber(0xd79341);
    const tree=group(main,0,0,-.439);
    path(tree,oak,[[0,0,0],[.132,1.07,-.216],[-.124,1.835,-.159],[.132,2.883,-.186],[.059,4.244,0]],.246);
    for(let j=0;j<8;j++){
      const a=j*2.399;
      path(tree,oak,[[0,.36,0],[.297*Math.cos(a),.164,.297*Math.sin(a)],[.968*Math.cos(a),-.054,.968*Math.sin(a)]],.113);
    }
    const leaves=[];
    for(let n=0;n<branches.length;n++){
      const [x,y]=branches[n];
      const branch=[[-.023,1.5+(y-2.72)*.772,-.211],[x*.546,y-.327,-.3],[x,y+.336,.318],[x,y+.19,.747]];
      path(tree,oak,branch.slice(0,3),.066+.015*(n%3));
      rod(tree,oak,branch[2],branch[3],.027);
      for(let j=0;j<116;j++){
        const a=j*2.399,h=range(-1,1),r=Math.sqrt(1-h*h)*range(.237,.994);
        const X=x+Math.cos(a)*r*.933,Y=y+.466+h*.546;
        const Z=Math.sin(a)*r*.719-.191;
        const size=range(.103,.268);
        const tint=[0x355522,0x478628,0x91b52e,0x7a9c25,0x486620,0x3b6a1b][Math.floor(range(0,6))];
        leaves.push([X,Y,-Z,size,.451*size,.214*size,tint,a,h*1.344]);
      }
    }
    const crown=k.instances(new T.IcosahedronGeometry(1,1),mat(0xffffff,.036,.794),leaves,true);
    tree.add(crown);
    k.contact(main,0,.021,0,5.36,3.66);
    const ripe=mat(0xc81709,.059,.368),tip=mat(0x78b91f),green=mat(0x9ec938,.026,.444);
    const apples=branches.map(([x,y],j)=>{
      const fruit=group();
      const red=j<12;
      lathe(fruit,red?ripe:green,0,0,0,[[0,-.118],[.079,-.148],[.127,-.105],[.162,-.008],
        [.156,.087],[.117,.141],[.065,.154],[0,.119]],20);
      fruit.scale.set(red?1.079:.819,red?1:1.268,1);
      rod(fruit,oak,[0,.092,0],[.05,.232,0],.013);
      oval(fruit,tip,-.046,.208,0,.091,.031,.041).rotation.z=-.334;
      return fruit;
    });
    const basket=group(),base=k.timber(0x886335);
    lathe(basket,base,0,0,0,[[0,.043],[.363,.048],[.516,.496],[.463,.498],[.322,.114],[0,.114]],28);
    for(let n=0;n<10;n++)ring(basket,n%2?reed:tan,0,.074+n*.045,0,.387+n*.016,.027);
    for(let n=0;n<16;n++){
      const a=n*Math.PI/8,x=Math.cos(a),z=Math.sin(a);
      rod(basket,m.walnut,[x*.396,.052,z*.396],[x*.548,.513,z*.548],.022);
    }
    const harvest=Array.from({length:10},(_,n)=>{
      const a=n*2.399,r=n<6?.273:.198;
      return oval(basket,ripe,Math.cos(a)*r,n<6?.376:.529,Math.sin(a)*r,.156,.138,.158);
    });
    k.contact(basket,0,.017,0,1.636,1.382);
    const honey=new T.MeshBasicMaterial({color:0xffdd63});
    const halo=ring(main,honey,0,0,0,.254,.018);
    halo.rotation.x=0;
    const marker=ring(main,honey,0,.021,0,.255,.034);
    return (s,t)=>{
      const menu=s.mode==="menu";
      const sway=menu?.011*Math.cos(t*1.891):s.sway;
      tree.rotation.z=-sway;
      const target=s.fruit.find(f=>!f.hit&&f.id<12);
      for(let j=0;j<apples.length;j++){
        const a=apples[j],f=s.fruit.find(p=>p.id===j);
        a.visible=!f?.hit;
        const [x,y]=branches[j];
        if(f){
          a.position.set(f.x,f.y,.308+clamp((y-f.y)/(y-.51))*.728);
          a.rotation.z=f.vy*.356;
        }else{
          a.position.set(x+sway*y,y-sway*x,.308);
          a.rotation.z=menu?.021*Math.sin(j+t):j===s.ripe?.331*s.shake*Math.sin(t*19):sway;
        }
      }
      const a=apples[target?.id??s.ripe];
      halo.visible=marker.visible=!menu;
      halo.position.copy(a.position);halo.position.z+=.097;
      halo.scale.setScalar(1.037+.074*Math.sin(t*6.13));
      marker.position.set(a.position.x,.036,1.022);
      basket.position.set(s.x,0,1.028);
      harvest.forEach((p,n)=>p.visible=n<(menu?6:s.done));
      if(menu)k.look(v(1.054,2.911,k.portrait?8.674:7.158),v(0,2.864,.214),0,k.portrait?65:49);
      else{
        const back=Math.max(8.498,5.21/k.camera.aspect);
        k.look(v(0,3.275,back+.966),v(0,2.598,.671),0,59);
      }
      k.burst(s,basket.position,.332);
    };
  }
  function flat(c,s){
    const [x,y]=branches[s.ripe];
    c.fillStyle="#f5d65b";c.fillRect(x*3-1,5-y*2.112,2,1);
    for(const f of s.fruit){
      if(f.hit)continue;
      c.fillStyle=f.id<12?"#ea2616":"#82be37";
      c.beginPath();c.arc(f.x*3,5-f.y*2.112,.541,0,6.29);c.fill();
    }
    c.fillStyle="#c29051";c.fillRect(s.x*3-1.55,4,3.1,1.6);
  }
  return {init,step,hud,build,flat,branches,limit:36,shadows:8,mist:[0xfce5ba,9,32],sparks:0xffff97,
    summary:s=>"수확 "+s.done+"개 · 풋사과 "+s.miss+"개"};
})();
if(typeof module!=="undefined")module.exports=game;
