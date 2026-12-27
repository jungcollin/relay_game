"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const ledges=[[1.527,.414],[3.471,-.468],[5.478,.357]];
  const bottom=6.783;
  function init(){
    return {depth:0,x:0,vx:0,full:false,aim:0,gate:0,passes:0,pause:0,tilt:0,ring:0};
  }
  function step(s,i,dt){
    s.ring=Math.max(0,s.ring-dt*1.097);
    if(s.pause>0){s.pause-=dt;return;}
    const stick=i.held&&!i.key?(i.x-.5)*2.873:i.ax*.91;
    s.aim=approach(s.aim,clamp(stick,-1.211,1.211),9.762);
    const wind=(.41+.321*s.done)*Math.sin(1.461*s.elapsed)+.661*Math.cos(s.depth*2.918);
    const spring=(s.full?19.44:24.79)-s.depth*.672;
    s.vx+=dt*((s.aim-s.x)*spring-s.vx*5.597+wind);
    s.x+=s.vx*dt;
    s.tilt=approach(s.tilt,s.vx*.193,6.216);
    const velocity=s.full?-2.059:i.held?2.236:-1.323;
    const old=s.depth;
    s.depth=clamp(s.depth+velocity*dt,0,bottom);
    const at=velocity>0?s.gate:s.gate-1,edge=ledges[at];
    let hit=Math.abs(s.x)>1.021;
    if(edge&&(edge[0]-old)*(edge[0]-s.depth)<=0&&s.depth!==old){
      if(Math.abs(s.x-edge[1])>.373){hit=true;s.x=edge[1];}
      else{s.feedback="switch";s.passes++;}
      s.gate+=Math.sign(velocity);
    }
    if(hit){
      if(Math.abs(s.x)>1.021)s.x=.866*Math.sign(s.x);
      s.vx=-s.vx*.397;
      if(!s.cooldown){
        s.cooldown=.419;s.miss++;
        tell(s,"돌벽 충돌 "+s.miss+"/3","miss",.498);
        if(s.miss>=3)return fail(s,"우물 벽에 세 번 부딪혔어요");
      }
    }
    if(s.depth===bottom&&!s.full){
      s.full=true;s.ring=1;s.pause=.287;tell(s,"담았어요 · 위로","ok",.602);
    }else if(s.full&&!s.depth){
      s.done++;s.full=false;s.pause=.577;s.score+=2149-s.miss*158;
      tell(s,"물 "+s.done+"통","ok",.531);
      if(s.done>=4){s.score+=Math.round((36-s.elapsed)*169);win(s);}
    }
  }
  function hud(s,i){
    const edge=ledges[s.full?s.gate-1:s.gate],a=edge?.[1]||0;
    const diff=a-s.x;
    const cue=!s.full&&!i.held?"눌러서 내리기":s.full&&!edge?"끌어 올리는 중":
      Math.abs(diff)<.211?"여기서 유지":diff>0?"오른쪽으로 끌기 →":"← 왼쪽으로 끌기";
    return {label:"길어 올린 물",count:s.done+" / 4",metric:s.full?"올리는 중":"통 위치",
      reading:"충돌 "+s.miss+"/3",cue,gauge:[.5+s.x*.382,.358+a*.382,.642+a*.382],
      hot:edge&&Math.abs(s.depth-edge[0])<.712&&Math.abs(diff)>.373};
  }
  function build(k){
    const {v,T,main,group,mesh,mat,box,rod,m,cylinder,ring,oval}=k;
    const rock=k.texture(graniteMap);
    const earth=mat(0x8f8177,.013,.951,{map:rock,bumpMap:rock,bumpScale:.041});
    const wall=mat(0x6b6476,.043,.793,{map:rock,bumpMap:rock,bumpScale:.027,transparent:true,depthWrite:false});
    const moss=mat(0x4d6f47,.011,.945,{map:rock});
    const course=group(),arms=group();
    const rim=new T.CylinderGeometry(1.36,1.36,8.573,48,1,true);
    const stones=new T.MeshStandardMaterial({color:k.color(0x49362e),side:T.DoubleSide,roughness:.991});
    mesh(course,stones,rim,0,-3.947,0);
    const bricks=[],leaves=[];
    for(let j=0;j<25;j++)for(let n=0;n<24;n++){
      const a=(n+j%2*.5)*Math.PI/12,r=j===0?1.386:1.423;
      const x=Math.cos(a)*r,z=Math.sin(a)*r;
      bricks.push([x,.194-j*.347,z,.362,.314,.361,j===0?0xf4ddb9:j%9?[0xc2bfa6,0xb1aeac,0x989692,0x9da0a0][(j*j+n*n+j*n)%4]:0x76996e,a-Math.PI/2]);
      if((n+j*2)%5===1&&j%7===0)for(let h=0;h<14;h++){
        const q=a+.074*Math.sin(h*2.837);
        leaves.push([Math.cos(q)*1.209,.309-j*.347-h*.077,Math.sin(q)*1.196,.074,.106,.029,0x629345,q-Math.PI/2,h*.897]);
      }
    }
    k.instances(new T.BoxGeometry(),mat(0xffffff,.012,.798,{map:rock,bumpMap:rock,bumpScale:.038}),bricks,true);
    k.instances(new T.IcosahedronGeometry(1,0),moss,leaves);
    const green=new T.MeshBasicMaterial({color:0x70ffbb}),orange=new T.MeshBasicMaterial({color:0xff862a});
    const levels=ledges.map(([y,x])=>{
      const layer=group(main,0,-y+.129,0);
      for(const d of [-1,1]){
        const w=.736-d*x;
        box(layer,wall,x+d*(.592+w*.5),0,0,w,.232,.967,.013);
        box(layer,m.brass,x+d*.592,.124,0,.043,.054,.859);
      }
      const target=ring(layer,green,x,.158,0,.569,.019);
      return {layer,target};
    });
    mesh(main,earth,new T.RingGeometry(1.366,29,80),0,-.317,0).rotation.x=-Math.PI/2;
    for(const d of [-1,1]){
      box(arms,m.wood,1.539*d,1.019,0,.262,2.754,.269,.021);
      box(arms,m.iron,1.539*d,.537,0,.274,.071,.281);
      box(arms,m.iron,1.539*d,1.932,0,.274,.217,.281);
      rod(arms,m.walnut,[1.512*d,2.322,0],[1.029*d,2.607,0],.062);
    }
    const spool=group(arms,0,1.943,0);
    cylinder(spool,m.walnut,0,0,0,.123,3.938).rotation.z=Math.PI/2;
    for(let j=-8;j<=8;j++)ring(spool,m.wood,.053*j,0,0,.138,.03).rotation.set(0,1.571,0);
    box(spool,m.brass,1.899,-.28,0,.118,.676,.116,.035);
    cylinder(spool,m.leather,2.136,-.585,0,.056,.517).rotation.z=Math.PI/2;
    const wet=mat(0x188fa8,.306,.138,{envMapIntensity:2.6});
    const tub=pail(k,mat(0x95e6f9,.141,.216),true),line=mooring(k,k.timber(0xc39659),.016);
    line.obj.frustumCulled=false;
    ring(tub.body,mat(0xffb11d,.122,.354),0,.352,0,.207,.023);
    const pool=cylinder(main,wet,0,-bottom+.008,0,1.237,.197);
    const ripple=ring(main,green,0,-bottom+.112,0,.624,.013);
    const light=new T.PointLight(0xffcca1,1.91,4.21);
    main.add(light);
    const source=new T.PointLight(0x5edfff,2.416,3.729);
    source.position.set(.257,-bottom+.617,-.297);main.add(source);
    const flow=mat(0x00889d,.14,.162);
    const bands=[];
    for(let j=0;j<3;j++)bands.push(ring(main,flow,0,-bottom+.126,0,.472,.014));
    return (s,t,i)=>{
      const menu=s.mode==="menu";
      const depth=s.depth,y=menu?.418:-depth;
      arms.visible=menu;
      light.position.set(s.x,y+1.234,.433);
      tub.body.position.set(s.x,y,menu?.164:.048*Math.sin(t*3));
      tub.body.rotation.z=menu?.122*Math.sin(t*2.053):s.tilt;
      tub.body.scale.setScalar(menu?1.82:1.066);
      tub.fill(s.full||menu?.87:0,-s.tilt);
      spool.rotation.x=-depth*6;
      tub.body.updateWorldMatrix(true,false);
      const anchor=tub.body.localToWorld(v(0,.497,0));
      line.lay(menu?v(0,1.94,.147):v(s.aim*.619,1.91,.431),anchor,.016);
      const next=s.full?s.gate-1:s.gate;
      wall.opacity=s.full?.324:1;
      levels.forEach(({layer,target},j)=>{
        layer.visible=j===next||menu;
        target.material=Math.abs(s.x-ledges[j][1])>.373&&Math.abs(depth-ledges[j][0])<.76?orange:green;
      });
      pool.position.y=-bottom+.018+.01*Math.sin(t*4.27);
      bands.forEach((b,n)=>{
        b.position.y=pool.position.y+.104;
        b.scale.setScalar(.701+n*.689+.092*Math.sin(t*3+n));
      });
      ripple.visible=s.ring>0;
      ripple.scale.setScalar(1.72-1.534*s.ring);
      if(menu)k.look(v(2.481,2.423,4.124),v(.157,.822,.074),0,k.portrait?54:43);
      else{
        const d=next>=0&&next<ledges.length?Math.max(0,depth-ledges[next][0]):0;
        const h=k.portrait?4.164:2.37;
        k.look(v(0,y+h+d*.638,.757),v(.076*s.x,y,.046),0,k.portrait?67:64);
      }
      k.burst(s,tub.body.position,.28);
    };
  }
  function flat(c,s){
    c.fillStyle="#477d9a";c.fillRect(-5,-6,10,12);
    c.fillStyle="#50473e";
    for(const [y,x] of ledges){
      c.fillRect(-5,y*1.7-5.83,5+x*3.7-1.875,.46);
      c.fillRect(x*3.7+1.875,y*1.7-5.83,5-x*3.7-1.875,.46);
    }
    c.fillStyle=s.full?"#93eff7":"#ffa355";c.fillRect(s.x*3.7-.489,s.depth*1.7-6.115,.978,.935);
  }
  return {init,step,hud,build,flat,limit:36,shadows:4,
    summary:s=>"물 "+s.done+"통 · 충돌 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
