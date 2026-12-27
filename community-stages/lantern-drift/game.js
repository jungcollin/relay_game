"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const launches=[0,-1,1,0,-1,0,1],rows=[2.927,9.473];
  const init=()=>({gates:[0,0],lanterns:[],next:0,delay:.173,pulse:[0,0],flashX:0,flashZ:0,travel:0});
  function event(s,i,type){
    if(type!=="down")return;
    const index=i.choice>=0?i.choice:i.hit??-1;
    if(index<0)return;
    const n=Math.floor(index/2),side=index%2?1:-1;
    s.gates[n]=s.gates[n]===side?0:side;
    s.pulse[n]=1;s.feedback="switch";
  }
  function step(s,i,dt){
    s.delay-=dt;
    for(let n=0;n<2;n++)s.pulse[n]=clamp(s.pulse[n]-dt*3.186);
    if(s.delay<=0&&s.next<launches.length){
      const id=s.next++,lane=launches[id];
      s.lanterns.push({id,lane,z:-.312,x:2.51*lane,from:lane,cross:0,row:0,alive:true});
      s.delay=5.162-.316*id;
    }
    for(const a of s.lanterns){
      if(!a.alive)continue;
      a.z+=dt*(1.731+.064*a.id);
      if(a.row<2&&a.z>=rows[a.row]){
        const route=s.gates[a.row];
        a.from=a.lane;
        if(route!==0&&(a.lane===route||a.lane===0)){a.lane=a.lane?0:route;s.travel++;}
        a.cross=1;a.row++;
      }
      a.cross=clamp(a.cross-dt*1.167);
      const t=1-a.cross;
      a.x=2.51*lerp(a.from,a.lane,t*t*(3-2*t));
      const hit=a.z>5.946&&a.z<7.136&&a.lane===0||a.z>12.476&&a.lane!==0;
      if(!hit&&a.z<14.231)continue;
      s.flashX=a.x;s.flashZ=a.z;a.alive=false;
      if(hit){
        if(++s.miss===3)return fail(s,"세 등불이 돌기둥에 부딪혀 꺼졌어요");
        tell(s,"불이 꺼졌어요 · "+s.miss+" / 3","miss",.841);
      }else{
        s.done++;s.score+=Math.round(1366+301*(2-s.miss));
        tell(s,"사당 도착 · "+s.done+" / 5","ok",.936);
        if(s.done===5)return win(s);
      }
    }
  }
  function hud(s){
    const live=s.lanterns.filter(a=>a.alive&&a.row<2);
    const target=live.sort((a,b)=>rows[a.row]-a.z-rows[b.row]+b.z)[0];
    const g=s.gates;
    let cue=s.next?"사당으로 이동 중":"첫 등불을 기다리세요",d=0;
    if(target){
      const r=target.row,l=target.lane;
      d=rows[r]-target.z;
      const correct=r?g[1]===l:l?g[0]!==l:g[0]!==0;
      const side=l<0?"좌":"우";
      cue=correct?"그대로 기다리세요":r?"‘위 "+side+"’를 누르세요":
        l?"‘아래 "+side+"’를 다시 눌러 닫기":"‘아래 좌’나 ‘아래 우’를 누르세요";
    }
    return {label:"사당",count:s.done+" / 5",cue,metric:"수문까지 "+d.toFixed(1)+" m",reading:"소등 "+s.miss+" / 3",
      gauge:[1-clamp(d/6.546)],hot:d>0&&d<1.281,
      active:[g[0]===-1,g[0]===1,g[1]===-1,g[1]===1]};
  }
  function build(k){
    k.scene.onAfterRender=prepareCourse;
    const {T,main,m,point,ring,box,group,mat,oval,cylinder,rod}=k;
    const water=gardenCourt(k,14.31,4.816,true);
    const base=mat(0x4a141b,.146,.362),stone=mat(0x414153,.087,.543,{map:k.texture(graniteMap)});
    const red=new T.MeshBasicMaterial({color:0xf34a1b});
    const shine=new T.MeshBasicMaterial({color:0xffe396});
    const blue=new T.MeshBasicMaterial({color:0x67ffec});
    const silk=mat(0xff8718,.059,.581,{emissive:0xff4c02,emissiveIntensity:1.21,bumpMap:m.leather.bumpMap});
    // At most three lamps can overlap. Keep their lights in the scene to reuse the same shaders.
    const preview=[0,-2.621,2.621].map((x,id)=>({id,x,z:9.156+id*.951}));
    const lamps=preview.map(()=>{
      const carrier=group(),unit=group(carrier);
      box(unit,m.wood,0,.103,0,.983,.203,.961,.086);
      cylinder(unit,m.brass,0,.278,0,.471,.123);
      cylinder(unit,silk,0,.611,0,.429,.662,.389);
      for(let j=0;j<7;j++)ring(unit,red,0,.316+.096*j,0,.392+j*.006,.022);
      cylinder(unit,base,0,.988,0,.438,.134);
      cylinder(unit,shine,0,1.062,0,.337,.036);
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4,x=Math.sin(a),z=Math.cos(a);
        rod(unit,base,[.398*x,.277,.398*z],[.434*x,1.022,.434*z],.027);
      }
      const light=new T.PointLight(0xff7a12,3.973,3.878);
      light.position.set(0,.584,.184);carrier.add(light);
      const flame=oval(unit,shine,0,1.144,0,.11,.214,.11);
      const halo=ring(unit,shine,0,.129,0,.764,.017);
      return {carrier,unit,light,halo,flame};
    });
    const piers=group();
    for(const [x,z] of [[0,6.61],[-2.51,12.838],[2.51,12.838]]){
      const post=group(piers,x,0,-z);
      cylinder(post,stone,0,.062,0,.619,1.371,.734,8);
      cylinder(post,m.iron,0,.726,0,.683,.227,.681,8);
      ring(post,red,0,.614,0,.653,.046);
      for(const d of [-1,1])box(post,red,0,.863,0,.861,.054,.12).rotation.y=d*.786;
    }
    batchRigid(piers);
    const lane=group();
    for(const d of [-1,1])for(let j=0;j<42;j++){
      const z=j*.352;
      if(rows.some(r=>Math.abs(z-r-.734)<1.413))continue;
      const a=oval(lane,m.brass,d*1.268,.076,-z,.044,.041,.096);
      if(j%2===0)a.material=shine;
    }
    batchRigid(lane,{small:true});
    const switches=[];
    rows.forEach((z,n)=>{
      for(const d of [-1,1]){
        const mount=group(main,1.257*d,0,-z-.332);
        cylinder(mount,m.walnut,0,.036,0,.422,.912,.494,8);
        const crown=cylinder(mount,stone,0,.496,0,.621,.184,.651,8);
        const arrow=group(mount,0,.636,0);
        box(arrow,shine,0,0,0,.754,.09,.127);
        for(const side of [-1,1])for(const dy of [-1,1])
          box(arrow,shine,side*.281,0,dy*.123,.319,.093,.084).rotation.y=side*dy*.847;
        const line=ring(mount,m.brass,0,.641,0,.652,.034);
        const arm=box(mount,base,0,.159,.131,.165,.274,2.626,.081);
        const trim=box(arm,m.brass,0,.133,0,.113,.078,2.495,.028);
        switches.push({mount,crown,arrow,line,arm,trim,n,d});
      }
    });
    const hanging=[];
    for(const d of [-1,1])for(let j=0;j<12;j++){
      const x=d*4.572,z=j*1.51;
      const post=group(main,x,1.953+.412*Math.cos(j*.942),-z);
      oval(post,silk,0,0,0,.192,.279,.201);
      cylinder(post,base,0,.253,0,.133,.068);
      cylinder(post,m.brass,0,-.277,0,.122,.087);hanging.push(post);
    }
    function draw(s,t){
      const menu=s.mode==="menu";
      water(t);piers.visible=!menu;
      const live=menu?preview:s.lanterns.filter(a=>a.alive);
      lamps.forEach(({carrier,unit,light,halo,flame},slot)=>{
        const a=live[slot];
        unit.visible=!!a;light.intensity=a?3.973:0;
        if(!a)return;
        const {x,z,id:j}=a;
        carrier.position.copy(point(x,.023*Math.sin(3.142*t+j),z));
        carrier.rotation.y=.374*Math.cos(1.09*t+j);
        carrier.rotation.z=.053*Math.sin(2.131*t);
        flame.scale.y=.175+.046*Math.cos(t*11.712+j);
        halo.scale.setScalar(.971+.083*Math.cos(5.33*t+j));
      });
      hanging.forEach((a,j)=>a.rotation.z=.179*Math.sin(t*1.756+j*.819));
      switches.forEach(({mount,crown,arrow,line,arm,trim,n,d})=>{
        const open=s.gates[n]===d;
        mount.visible=!menu;arm.rotation.y=open?d*(n?-1:1)*.736:0;
        line.material=trim.material=open?blue:m.brass;crown.material=open?blue:stone;
        arrow.rotation.y=open?0:Math.PI/2;
        for(const bar of arrow.children)bar.material=open?base:shine;
        arrow.scale.setScalar(1+s.pulse[n]*.311);
      });
      if(menu){
        const r=Math.max(4.653,3.819/k.camera.aspect);
        k.look(point(-.281*r,1.914,9.162-r*.752),point(0,.684,9.314),0,38);
      }else{
        const d=Math.max(21.552,11.793/k.camera.aspect),tall=k.portrait;
        k.look(point(0,d*(tall?.861:.736),5.376-d*(tall?.509:.677)),point(0,0,5.376),0,46);
      }
      k.burst(s,point(s.flashX,.686,s.flashZ),.483);
    }
    draw.pick=(x,y)=>{
      let best=.164,which=-1;
      switches.forEach(({mount},j)=>{
        const p=mount.position.clone();p.y=.618;p.project(k.camera);
        const dist=Math.hypot((p.x-x*2+1)*k.camera.aspect,p.y+y*2-1);
        if(dist<best){which=j;best=dist;}
      });
      return which;
    };
    return draw;
  }
  function flat(c,s){
    c.fillStyle="#0f2547";c.fillRect(-5,-7,10,14);
    for(const a of s.lanterns)if(a.alive){c.fillStyle="orange";c.fillRect(a.x-.421,6.853-a.z,.854,.93);}
    c.fillStyle="red";c.fillRect(-.644,0,1.263,.812);
    for(const d of [-1,1])c.fillRect(2.51*d-.627,-6.419,1.253,.843);
  }
  return {init,step,event,hud,build,flat,limit:43,choices:["아래 좌","아래 우","위 좌","위 우"],night:true,
    mist:[0x161943,31,63],shadows:13,summary:s=>"봉헌 "+s.done+"개 · 물길 변경 "+s.travel+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
