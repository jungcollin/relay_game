"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  // Each bit marks a cracked ledge, starting with the bottom shelf.
  const broken=[0,1,3,1,5,4,6,4,5,1,3,1,5,4,6,4,1,3,1,5,0];
  const end=broken.length-1;
  const slot=(s,j)=>clamp(s.selected,s.lanes[j]-1,s.lanes[j]+1);
  function init(){
    return {column:0,selected:1,lanes:[1],lost:[],hop:0,wait:.423,x:0,fall:0,
      goats:Array.from({length:5},(_,j)=>({x:-j,y:1,height:0,step:0}))};
  }
  function event(s,i,type){
    if(type==="key"&&i.ay)s.selected=clamp(s.selected-i.ay,0,2);
    if(!i.key&&(type==="down"||type==="move"))s.selected=i.hit??clamp(Math.round(1+(.5-i.y)*5.731),0,2);
  }
  function step(s,i,dt){
    s.wait=Math.max(0,s.wait-dt);
    if(s.fall){
      s.fall=Math.max(0,s.fall-dt);
      if(!s.fall&&s.miss>=3)return fail(s,"세 번째 발판까지 무너졌어요");
      return;
    }
    const j=s.column;
    if(!s.hop&&!s.wait&&j<end+4&&(j>=end||i.held||i.ax>0)){
      s.hop=.001;s.lanes[j+1]=j>=end?1:slot(s,j);
      s.feedback="slide";
    }
    if(s.hop){
      s.hop=clamp(s.hop+dt*(1.949+.017*j),0,1.364);
      const lane=s.lanes[j+1];
      if(s.hop===1.364){
        s.hop=0;
        if(broken[j+1]&(1<<lane)){
          s.miss++;s.fall=1.011;
          s.lost.push([j+1,lane]);s.selected=s.lanes[j];s.wait=.343;
          tell(s,"구조줄 · 다른 발판","miss",.96);
          return;
        }
        s.column++;
        s.wait=.351-.008*j;
        s.score+=284;
        s.feedback="hit";
      }
    }
    s.x=s.column+clamp(s.hop);
    s.goats.forEach((p,n)=>{
      const a=s.column-n+clamp(s.hop-n*.091);
      const b=Math.floor(a),t=a-b;
      p.step+=Math.abs(p.x-a);
      p.x=a;
      const start=s.lanes[b]??1,finish=s.lanes[b+1]??1;
      p.y=lerp(start,finish,t*t*(3-2*t));
      p.height=b<0||b>=end?.066*Math.abs(Math.sin(Math.PI*t*2)):Math.sin(Math.PI*t)*(.542+.196*Math.abs(finish-start));
    });
    if(s.column>=end){
      s.done=s.goats.filter(p=>p.x>=end).length;
      if(s.done===5){
        s.score+=Math.round((38-s.elapsed)*127+1683-432*s.miss);win(s);
      }
    }
  }
  function hud(s){
    const target=Math.min(end,s.column+(s.hop?2:1));
    const actual=slot(s,target-1),bad=(broken[target]&(1<<actual))!==0;
    return {label:"산장 도착",count:s.done+" / 5",cue:s.column>=end?"뒷줄 합류":s.fall?"구조 중":bad?"금이 간 바위":!s.hop&&!s.wait?"눌러 뛰기":"위아래로 끌어 발판 고르기",hot:bad,
      metric:["아래","가운데","위"][actual]+" 단",reading:"추락 "+s.miss+"/3",gauge:[clamp(s.x/end)]};
  }
  function build(k){
    const {T,v,group,main,box,m,mat,mesh,oval,rod,ring,range}=k;
    k.sun.intensity=1.131;k.skyLight.intensity=.613;k.rim.intensity=.283;
    const cliff=k.texture(graniteMap),pasture=k.texture(pastureMap);
    const rock=k.haze(mat(0xa6a6a7,.081,.711,{map:cliff,bumpMap:cliff,bumpScale:.082}));
    const moss=mat(0xa5ca5f,.014,.639,{map:pasture,bumpMap:pasture,bumpScale:.064});
    const loose=mat(0xce5732,.064,.674,{map:cliff,bumpMap:cliff,bumpScale:.08});
    const flare=new T.MeshBasicMaterial({color:0xff822c});
    const arrows=new T.MeshBasicMaterial({color:0xffef98});
    const x=n=>n*2.052;
    const y=j=>(j-1)*1.823;
    const z=j=>(1-j)*1.496;
    const pine=new T.MeshBasicMaterial({map:k.texture(pineMap),alphaTest:.461,side:T.DoubleSide});
    const walls=[],trees=[],rocks=[],tufts=[],slabs=[];
    const shard=new T.DodecahedronGeometry(1,0);
    for(let n=-10;n<29;n++){
      const edge=n<=0||n>=end;
      for(let j=0;j<3;j++){
        if(edge&&j!==1)continue;
        const bad=!!(broken[n]&1<<j);
        const pad=group(main,x(n),y(j),z(j));
        const w=edge?2.061:1.894,depth=edge?4:1.318;
        box(pad,bad?loose:rock,0,-.396,0,w,.736,depth,.121);
        for(let n=0;n<3;n++)mesh(pad,bad?loose:rock,shard,range(-.746,.728),-.542,range(-.26,.19)).scale.set(range(.43,.731),range(.312,.668),.577);
        box(pad,bad?loose:moss,0,-.056,0,w+.013,.118,depth+.01);
        if(bad){
          for(const d of [-1,1])rod(pad,flare,[d*.333,.087,.716],[-d*.331,-.529,.716],.043);
          k.path(pad,m.coal,[[-.124,.02,-.682],[.182,.038,-.147],[-.132,.032,.359],[.009,.034,.674]],.039);
          slabs.push({pad,n,j});
        }else{
          for(let b=0;b<17;b++)tufts.push([x(n)+range(-.912,.839),y(j)+.047,-z(j)+range(.35,.625),.031,range(.141,.391),.042,b%3?0x7b9932:0xdebc46,b,range(-.56,.51)]);
          if(j===0||edge)for(let b=0;b<3;b++)rocks.push([x(n)+range(-.591,.674),y(j)-1.116,1.431,1.484,1.052,2.647,0xb9b6a5,n]);
          else box(pad,rock,0,-.621,-.752,1.442,.551,1.761);
        }
      }
      for(let q=0;q<3;q++)walls.push([x(n)+range(-.8,.8),-11.493,4.693,2.726,range(10.373,13.946),range(1.891,2.331),0xbeb6aa,n]);
      if(n%3===0){
        const h=range(5,9);
        trees.push([x(n),1.392+h*.263,5.132,h*.565,h,1,0x93aa85,n*.21%1]);
      }
    }
    k.instances(new T.DodecahedronGeometry(1,1),rock,walls,true);
    k.instances(new T.IcosahedronGeometry(1,0),rock,rocks,true);
    k.instances(new T.ConeGeometry(1,1,4),k.haze(mat(0xffffff)),tufts);
    k.instances(new T.PlaneGeometry(),k.haze(pine),trees,true);
    const pen=group(main,x(end),0,0);
    for(let j=0;j<=5;j++){
      box(pen,m.wood,j*2,.681,-1.401,.161,1.416,.174);
      for(const a of [.656,1.178])box(pen,m.wood,j*2,a,-1.401,2.024,.123,.107);
    }
    mountainHut(k,{snow:m.ruby},x(end)+7.622,-.291,3.795,1.121);
    const goats=Array.from({length:5},(_,n)=>grazingAnimal(k,"goat",n));
    const herb=group();
    const leaf=mat(0x82e717,.04,.573,{emissive:0x306709});
    for(let n=0;n<5;n++){
      const sprig=group(herb,0,-.051,.024*n);
      sprig.rotation.z=(n-2)*.421;
      oval(sprig,leaf,0,.342,0,.074,.324,.088);
    }
    const halo=ring(herb,arrows,0,.257,0,.514,.035);halo.rotation.x=0;
    const sling=group();
    ring(sling,m.ruby,0,0,0,.359,.046);
    const pick=[0,0,0];
    function draw(s,t){
      const menu=s.mode==="menu";
      const target=Math.min(end,s.column+(s.hop?2:1)),lane=slot(s,target-1);
      herb.visible=!menu&&s.column<end;
      halo.material=broken[target]&(1<<lane)?flare:arrows;
      herb.position.set(x(target),y(lane)+.491+.067*Math.sin(t*5),z(lane));
      for(const p of slabs){
        const missing=s.lost.some(([n,j])=>n===p.n&&j===p.j);
        p.pad.visible=!missing||s.fall&&p.n===s.column+1;
        p.pad.rotation.z=missing?s.fall-1:.032*Math.sin(11*t+p.n);
        p.pad.position.y=y(p.j)-(missing?9*Math.pow(1-s.fall,2):0);
      }
      sling.visible=!!s.fall;
      goats.forEach(({body,move},n)=>{
        const p=s.goats[n],fall=n===0&&s.fall;
        body.position.set(x(p.x),y(p.y)+p.height,z(p.y));
        body.rotation.set(0,menu?-.416:.189*(s.lanes[Math.floor(p.x)+1]-p.y||0),.089*Math.sin(p.x*6.283));
        body.scale.setScalar(menu&&n===0?1.237:.973);
        if(fall){
          const u=clamp(1-s.fall);
          body.position.set(x(lerp(s.column+1,s.column,u)),y(lerp(p.y,s.lanes[s.column],u))-1.813*Math.sin(u*Math.PI),z(p.y)+1.336*Math.sin(u*Math.PI));
          sling.position.copy(body.position);sling.position.y+=.419;
        }
        move(t,p.step*2.052,s.hop?1:0,0,n%2===0?.06:0);
      });
      if(menu)k.look(v(1.919,1.144,4.437),v(.087,.833,0),0,43);
      else{
        const r=Math.max(10.163,11.294/k.camera.aspect),look=x(s.x)-.713;
        k.look(v(look-r*.184,r*.287,r*.932),v(look,.183,0),0,48);
      }
      for(let j=0;j<3;j++)pick[j]=(1-v(x(target),y(j)+.347,z(j)).project(k.camera).y)*.5;
      k.burst(s,v(x(s.x),0,0),.34);
    }
    draw.cursor=(x,y)=>[x,pick[clamp(Math.round(1+(.5-y)*5.731),0,2)]];
    draw.pick=(u,y)=>y<(pick[2]+pick[1])*.5?2:y<(pick[1]+pick[0])*.5?1:0;
    return draw;
  }
  function flat(c,s){
    for(let n=0;n<broken.length;n++)for(let j=0;j<3;j++){
      c.fillStyle=broken[n]&(1<<j)?"#ef6321":"#8ec639";
      c.fillRect((n-s.x)*2,(1-j)*2.133,1.92,.472);
    }
    c.fillStyle="#ffe6bb";
    for(const p of s.goats)c.fillRect((p.x-s.x)*2,(1-p.y)*2.133-p.height-.611,.959,.612);
  }
  return {init,step,event,hud,build,flat,limit:38,shadows:17,mist:[0xb9dedc,25,54],
    summary:s=>"산장 도착 "+s.done+"마리 · 구조 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
