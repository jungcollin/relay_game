"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const names=["사각","마름모","육각"];
  const tones=["분홍","황금","파랑","보라"];
  const slot=j=>[(j%4-1.5)*2.06,Math.floor(j/4)*1.934-2.472];
  const cell=(x,y)=>clamp(Math.round(x/2.06+1.5),0,3)+4*clamp(Math.round((y+2.472)/1.934),0,2);
  function init(seed=Math.floor(Math.random()*4294967296)){
    const queue=Array.from({length:12},(_,j)=>j);
    for(let n=11;n>0;n--){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const i=Math.floor(seed/4294967296*(n+1));
      [queue[i],queue[n]]=[queue[n],queue[i]];
    }
    return {queue,placed:[],id:-1,spent:.42,age:0,tray:1,x:-1.03,y:-2.472,drop:0,xTile:0,yTile:0,streak:0,best:0,last:-1};
  }
  function event(s,i,type){
    if(type==="key"){
      const [x,y]=slot(s.tray);
      s.tray=cell(x+i.ax*2.06,y-i.ay*1.934);
    }
    if((type==="down"||type==="move")&&!i.key){
      const [x,y]=i.hit||[(i.x-.5)*10.432,(.5-i.y)*22.576];
      s.tray=cell(x,y);
    }
  }
  function step(s,i,dt){
    const [tx,ty]=slot(s.tray);
    s.x=approach(s.x,tx,18.384);s.y=approach(s.y,ty,18.384);
    if(s.spent){
      s.spent=Math.max(0,s.spent-dt);
      if(s.spent)return;
      if(s.done>=12){s.score+=Math.round(51*(38-s.elapsed));win(s);return;}
      if(s.miss>=5){fail(s,"조각 다섯 개를 놓쳤어요");return;}
      s.id=s.queue.shift();s.age=0;s.drop=1.719-.046*s.done;s.feedback="slide";
    }
    s.age+=dt;
    const [x,y]=slot(s.id);
    const u=s.age/s.drop;
    s.xTile=x+.244*Math.sin(Math.PI*u)*Math.cos(u*3.128+s.id);
    s.yTile=lerp(4.046,y,u*(.524+.476*u));
    const centered=Math.hypot(s.x-tx,s.y-ty)<.277;
    const touch=centered&&Math.abs(s.x-s.xTile)<.826&&Math.abs(s.y-s.yTile)<.329;
    if(!touch&&s.yTile>-3.792&&u<1.244)return;
    s.last=s.id;
    if(touch&&s.tray===s.id){
      s.placed.push(s.id);s.done++;s.streak++;
      s.best=Math.max(s.best,s.streak);
      s.score+=648+31*s.streak;
      tell(s,s.streak+"연속!","ok",.419);
    }else{
      s.queue.push(s.id);s.miss++;s.streak=0;
      tell(s,touch?"다른 칸이에요":"놓쳤어요","hit",.612);
    }
    s.id=-1;s.spent=.412;
  }
  function hud(s){
    const id=s.id>=0?s.id:s.queue[0];
    return {label:"모자이크",count:s.done+" / 12",metric:"연속 "+s.streak,reading:"실수 "+s.miss+" / 5",gauge:[s.done/12],hot:s.miss>3,
      cue:id==null?"복원 완료":tones[id%4]+" "+names[Math.floor(id/4)]+" 칸으로 끌기"};
  }
  function build(k){
    const {main,group,box,mat,metal,v,mesh,path,oval,rod,color,T}=k;
    const bronze=metal(0x885322,.324),gold=metal(0xe7ac4c,.242);
    const blue=mat(0x13304c,.24,.42),black=mat(0x0d1829,.089,.453),cream=mat(0xffe5ab,.104,.277);
    const hues=[0xe2306e,0xff9d15,0x009cdd,0x7d3ce1];
    const facets=hues.map(n=>mat(n,.192,.162,{emissive:color(n),emissiveIntensity:.304}));
    const mint=mat(0x62ffcd,.127,.252,{emissive:color(0x31d195)});
    const hot=mat(0xffe16e,.062,.312,{emissive:color(0xf59717)});
    const halo=lanternLight(k);
    const board=group();
    box(board,bronze,0,-.519,-.495,8.926,6.617,.497,.214);
    box(board,blue,0,-.519,-.296,8.657,6.322,.262,.124);
    for(const d of [-1,1]){
      box(board,gold,0,-.528+3.062*d,-.113,8.711,.105,.174,.041);
      box(board,gold,d*4.204,-.519,-.116,.086,6.153,.183,.042);
      for(const n of [-1,1]){
        dialPlate(k,board,n*4.149,-.519+d*3.016,-.018,.225,.126,gold,8);
        dialPlate(k,board,n*4.149,-.519+d*3.016,.057,.131,.076,mint,6);
      }
    }
    function piece(j){
      const root=group(),shape=Math.floor(j/4),n=shape===2?6:4;
      const enamel=facets[j%4],base=shape?0:Math.PI/4;
      const core=dialPlate(k,root,0,0,0,.856,.155,bronze,n);
      core.rotation.y=base;
      const inlay=dialPlate(k,root,0,0,.041,.754,.192,enamel,n);
      inlay.rotation.y=base;
      const face=dialPlate(k,root,0,0,.14,.384,.049,gold,8);
      face.rotation.y=.392;
      dialPlate(k,root,0,0,.178,.251,.061,black,12);
      const petals=3+j%4;
      for(let i=0;i<petals;i++){
        const t=i*Math.PI*2/petals;
        oval(root,cream,Math.sin(t)*.139,Math.cos(t)*.139,.229,.042,.099,.027).rotation.z=-t;
      }
      for(let i=0;i<n;i++){
        const a=i*6.283/n+base;
        oval(root,cream,Math.sin(a)*.531,Math.cos(a)*.531,.161,.038,.085,.027).rotation.z=-a;
      }
      return root;
    }
    const cells=Array.from({length:12},(_,j)=>{
      const [x,y]=slot(j),n=j<8?4:6;
      const socket=group(board,x,y,0);
      box(socket,bronze,0,0,-.096,1.991,1.876,.146,.064);
      box(socket,black,0,0,-.039,1.878,1.744,.139,.057);
      const mark=dialPlate(k,socket,0,0,.064,.828,.068,facets[j%4],n);
      const fill=dialPlate(k,socket,0,0,.128,.708,.082,black,n);
      if(j<4)mark.rotation.y=fill.rotation.y=.7854;
      const flare=halo(socket,hues[j%4],2.37);flare.position.z=.28;
      const gem=piece(j);
      return {gem,mark,flare};
    });
    const tray=group();
    const cage=[[-.924,.643],[-.894,-.729],[-.68,-.856],[.68,-.856],[.894,-.729],[.924,.643]];
    for(let j=1;j<cage.length;j++){
      rod(tray,gold,[...cage[j-1],0],[...cage[j],0],.091);
      rod(tray,mint,[...cage[j-1],.082],[...cage[j],.082],.036);
    }
    for(const d of [-1,1]){
      oval(tray,mint,d*.927,.66,0,.102);
      halo(tray,0x39f7da,.687).position.set(d*.927,.66,.113);
      path(tray,cream,[[d*.847,-.785,0],[d*1.074,-.626,.062],[d*1.235,-.193,.061]],.049);
    }
    const shooting=group();
    const tail=Array.from({length:6},(_,j)=>oval(shooting,cream,0,j*.201,0,.069-j*.009,.126-j*.013,.056));
    let width=10.432,height=1;
    function draw(s,t){
      const idle=s.mode==="menu";
      cells.forEach(({gem,mark,flare},j)=>{
        const [x,y]=slot(j),falling=s.id===j;
        const placed=idle||s.placed.includes(j);
        gem.visible=falling||placed;
        if(falling){
          gem.position.set(s.xTile,s.yTile,.684);
          gem.rotation.set(.148*Math.sin(t*4),.149*Math.cos(t*5),.558*(1-s.age/s.drop));
          gem.scale.setScalar(.949);
        }else if(placed){
          const q=j===s.last?s.spent:0;
          gem.position.set(x,y,.181+q*.884);
          gem.rotation.set(0,0,0);
          gem.scale.setScalar(1+q*.25);
        }
        flare.material.opacity=falling?.831+.383*Math.sin(t*11):0;
        mark.material=falling?hot:facets[j%4];
      });
      tray.visible=!idle;
      tray.position.set(s.x,s.y,.826);
      shooting.visible=s.id>=0&&!k.reduced;
      shooting.position.set(s.xTile,s.yTile+.716,.651);
      if(shooting.visible)for(const o of tail)o.material=facets[s.id%4];
      if(s.last>=0)k.burst(s,v(...slot(s.last),.623),.449);
      if(idle)k.look(v(1.99,1.717,k.portrait?22.297:10.144),v(0,-.538,0),-.064,52);
      else{
        height=Math.max(11.886,10.432/k.camera.aspect);width=k.camera.aspect*height;
        k.look(v(0,0,.236+height*.98),v(),0,54);
      }
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*10.432/width,.5+(y-.5)*22.576/height];
    draw.pick=(x,y)=>[(x-.5)*width,(.5-y)*height];return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*10.432,(.5-y)*22.576];
  function flat(c,s){
    const piece=(j,x,y,filled)=>{
      const sides=j>=8?6:4,angle=j<4?Math.PI/4:0;
      c.beginPath();
      for(let n=0;n<sides;n++){
        const a=angle+n*Math.PI*2/sides;
        c.lineTo(x+.73*Math.cos(a),-y+.73*Math.sin(a));
      }
      c.closePath();
      c.strokeStyle=["#ff7fa8","#ffbf40","#56ccff","#b58bff"][j%4];
      c.fillStyle=filled?c.strokeStyle:"#0b1d32";c.fill();
      c.lineWidth=.117;c.stroke();
    };
    for(let j=0;j<12;j++){
      const [x,y]=slot(j);
      c.fillStyle=s.id===j?"#ffe393":"#13243b";
      c.fillRect(x-.813,-y-.769,1.626,1.538);
      piece(j,x,y,s.placed.includes(j));
    }
    c.strokeStyle="#6bffdf";c.lineWidth=.137;c.strokeRect(s.x-.896,-s.y-.831,1.792,1.662);
    if(s.id>=0)piece(s.id,s.xTile,s.yTile,true);
  }
  return {init,event,step,hud,build,flat,limit:38,pickFlat:(x,y)=>[x,y],shadows:7,
    summary:s=>"최대 연속 "+s.best+"칸 · 놓친 조각 "+s.miss+"개"};
})();
if(typeof module!=="undefined")module.exports=game;
