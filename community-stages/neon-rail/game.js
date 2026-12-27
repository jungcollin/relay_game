"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  // Each pair is a quarter note on the original 132 BPM recording.
  const beat=60/132;
  const bars=[
    "--------","D-F-J-K-","K--JF-D-","D++-J++-",
    "D-F-J-K-","J--FD-F-","K-J-F-D-","F++-J-K-",
    "D-J-K-J-","F--DJ-F-","K++-F-D-","DJ--F-J-",
    "J-K-F-D-","D-FJ-KJ-","K-J-F-D-","JFD-F++-",
    "D-F-JK-J","F-D-F-J-","K++-J-F-","DFJ-K-J-",
    "D-J-F-K-","K-J-F-D-","J++-----"
  ];
  const keys="DFJK";
  const notes=[];
  bars.forEach((bar,n)=>{
    [...bar].forEach((key,j)=>{
      const lane=keys.indexOf(key);
      if(lane<0)return;
      const length=bar.slice(j+1).match(/^\+*/)[0].length;
      const time=(n*4+j*.5)*beat;
      notes.push({lane,time,end:time+length*beat*.5});
    });
  });
  function init(){
    return {now:0,combo:0,best:0,perfect:0,good:0,held:-1,error:0,last:-1,
      lights:[0,0,0,0]};
  }
  const accuracy=s=>(s.perfect+s.good*.5)/Math.max(1,s.perfect+s.good+s.miss);
  function judge(s,lane,error){
    s.last=lane;s.held=-1;s.lights[lane]=1;
    if(error>.149){
      s.combo=0;s.miss++;
      tell(s,"MISS · "+s.miss+"/12","miss",.344);
      if(s.miss>=12)return fail(s,"노트를 열두 번 놓쳤어요");
      return;
    }
    const exact=error<=.074;
    if(exact)s.perfect++;else s.good++;
    s.done++;s.combo++;s.best=Math.max(s.best,s.combo);
    s.score+=(exact?103:55)+Math.min(s.combo,28);
    tell(s,(exact?"PERFECT":"GOOD")+" ×"+s.combo,"",.327);
  }
  function event(s,i,type){
    if(type==="up"&&s.held!==-1){
      const note=notes[s.now];
      s.now++;judge(s,note.lane,note.end-s.elapsed<.104?s.error:1);
    }
    if(type!=="down"||s.held>=0)return;
    const note=notes[s.now];
    const lane=i.choice>=0?i.choice:i.hit??Math.min(3,Math.floor(i.x*4));
    if(!note||lane<0)return;
    const error=Math.abs(note.time-s.elapsed);
    if(error>.149||lane!==note.lane){
      if(error<=.149)s.now++;
      return judge(s,lane,1);
    }
    if(note.end>note.time){
      s.held=lane;s.error=error;s.lights[lane]=1;
      s.noticeTime=0;return;
    }
    s.now++;judge(s,lane,error);
  }
  function step(s,i,dt){
    for(let lane=0;lane<4;lane++)s.lights[lane]=s.held===lane?1:Math.max(0,s.lights[lane]-dt*4.316);
    const note=notes[s.now];
    if(s.held!==-1&&(!i.held||s.elapsed>=note.end)){
      s.now++;judge(s,note.lane,i.held?s.error:1);
    }else if(note&&s.held<0&&s.elapsed>note.time+.149){
      s.now++;judge(s,note.lane,1);
    }
    if(s.elapsed>=41.982&&s.mode==="running"){
      if(accuracy(s)<.7)return fail(s,"정확도가 70%에 못 미쳤어요");
      return win(s);
    }
  }
  function hud(s){
    const count=s.elapsed<beat*4?4-Math.floor(s.elapsed/beat):0;
    const cue=count?"흰 선에서 같은 줄 탭 · "+count:s.held>=0?keys[s.held]+" 계속 누르기":"미스 "+s.miss+"/12";
    return {label:"정확도",count:s.now?Math.floor(100*accuracy(s))+"%":"—",cue,
      active:s.lights.map(v=>v>.331),hot:s.miss>8};
  }
  const hues=[0x40e5ff,0xff70c1,0xffca53,0x61ffb4];
  const laneX=n=>n-1.5;
  const span=13.847;
  function build(k){
    const {T,main,mat,mesh,v,group,box,ring,range,instances}=k;
    const dark=mat(0x13112c,.116,.643),steel=mat(0x372367,.512,.253);
    const glow=(c,o=1)=>new T.MeshBasicMaterial({color:c,opacity:o,transparent:o<1,depthWrite:o===1,
      blending:o<1?T.AdditiveBlending:T.NormalBlending});
    const colors=hues.map(c=>glow(c)),white=glow(0xefebff),aqua=glow(0x70f3ff,.45);
    const rails=hues.map(c=>glow(c,.376)),mats=hues.map(c=>glow(c,.154));
    const bars=group(),arms=[],base=[];
    for(let n=0;n<4;n++){
      const x=laneX(n);
      box(main,dark,x,-.17,-28,.988,.244,63);
      box(main,mats[n],x,-.035,-28,.919,.016,63);
      box(main,rails[n],x,.009,.254,.939,.031,.553);
      base.push(box(main,colors[n],x,.019,.317,.912,.046,.051));
      for(const d of [-1,1]){
        box(main,rails[n],x+d*.486,-.012,-28,.017,.024,63);
        box(main,white,x+d*.369,.054,-.074,.117,.051,.064);
        box(main,colors[n],x+d*.186,.089,.711,.076,.04,.519).rotation.y=d*.817;
      }
    }
    box(main,white,0,.041,0,4.216,.029,.081);
    for(const d of [-1,1]){
      box(main,steel,2.17*d,-.237,-29,.275,.466,65);
      box(main,colors[d<0?0:1],2.124*d,-.011,-29,.093,.032,65);
      for(let n=0;n<28;n++){
        const x=range(5.41,19.63)*d,h=range(1.61,17.88),z=range(2.916,63.861);
        arms.push([x,-7.311+h*.416,z,2.838,h,2.617,0x172039]);
        for(let y=1;y<h-.181;y+=.799)arms.push([x,-7.312-h*.084+y,z-1.34,2.634,.134,.014,
          n%4===1?0xe06c87:0x4168a6]);
      }
    }
    instances(new T.BoxGeometry(),k.haze(glow(0xffffff)),arms);
    for(let j=0;j<16;j++){
      const light=j%4===0?white:aqua;
      box(bars,light,0,.003,-j*beat*span,4.141,.018,.035);
    }
    const hoops=Array.from({length:11},(_,n)=>{
      const obj=group(),hue=n%2?0x23baff:0xe636ff;
      const material=glow(hue,.669);
      mesh(obj,steel,new T.TorusGeometry(4.924,.221,7,8),0,1.223,0);
      mesh(obj,material,new T.TorusGeometry(4.727,.051,7,8),0,1.223,.041);
      for(const d of [-1,1])for(let j=-3;j<=3;j++){
        box(obj,j%2?white:material,d*3.509,.616+j*.389,.036,.174,.208,.655);
      }
      obj.rotation.z=Math.PI/8;
      return {obj,material};
    });
    const tiles=Array.from({length:19},()=>{
      const p=group();
      const jewel=box(p,colors[0],0,.109,0,.834,.182,.392,.067);
      const tail=box(p,rails[0],0,.065,0,.429,.112,1);
      box(p,white,0,.212,.049,.614,.036,.096);
      const cap=box(p,white,0,.094,0,.479,.075,.088);
      return {p,jewel,tail,cap};
    });
    const echo=group();
    const halo=ring(echo,white,0,0,0,.89,.061);
    const streaks=Array.from({length:23},(_,j)=>{
      const a=j*2.399;
      const ray=box(echo,white,Math.cos(a)*.814,Math.sin(a)*.72,range(-.411,.378),.021,.284,.027);
      ray.rotation.z=a-1.571;return ray;
    });
    halo.rotation.x=.824;
    let width=.728,hitY=.719;
    function draw(s,t){
      const menu=s.mode==="menu";
      const track=menu?8.741+(k.reduced?0:t%3.636):s.elapsed;
      const pulse=k.reduced?0:1-track/beat%1;
      for(let n=0;n<4;n++){
        mats[n].opacity=.138+pulse*.057+s.lights[n]*.486;
        base[n].scale.z=.081+.23*s.lights[n];
      }
      bars.position.z=(track%(beat*4))*span;
      hoops.forEach(({obj,material},n)=>{
        obj.position.z=k.reduced?-n*6.29:-((n*beat-track%(beat*11)+beat*11)%(beat*11))*span;
        obj.rotation.z=Math.PI/8+.042*Math.sin(.241*obj.position.z+track*.41);
        material.opacity=.438+.475*pulse;
      });
      let j=0;
      for(let q=menu?0:s.now;q<notes.length;q++){
        const {time,end,lane}=notes[q];
        if(end<track-.163)continue;
        if(time>track+3.864||j===tiles.length)break;
        const {p,jewel,tail,cap}=tiles[j++];
        p.visible=true;
        const head=!menu&&s.held>=0&&q===s.now?track:time;
        p.position.set(laneX(lane),0,(track-head)*span);
        jewel.material=colors[lane];tail.material=rails[lane];
        tail.visible=cap.visible=time<end;
        tail.scale.z=Math.max(.001,(end-head)*span);
        tail.position.z=-tail.scale.z*.5;cap.position.z=-tail.scale.z;
      }
      for(;j<tiles.length;j++)tiles[j].p.visible=false;
      echo.visible=s.impact>.001&&s.last>=0&&!k.reduced;
      if(echo.visible){
        echo.position.set(laneX(s.last),.196,0);
        echo.scale.setScalar(.163+(1-s.impact)*.856);
        halo.material=colors[s.last];streaks.forEach(r=>r.material=colors[s.last]);
      }
      const tall=k.portrait;
      const fov=tall?82:58;
      const pitch=Math.atan2(3.414,5.411)-Math.atan((tall?.392:.469)*Math.tan(fov*Math.PI/360));
      const depth=3.414*Math.sin(pitch)+5.411*Math.cos(pitch);
      width=tall?.91:.73;hitY=tall?.696:.7345;
      main.scale.x=width*k.camera.aspect*depth*Math.tan(fov*Math.PI/360)*.5;
      if(menu)k.look(v(.594,2.656,5.088),v(0,.091,-4.715),0,tall?72:54);
      else k.look(v(0,3.414,5.411),v(0,3.414-10*Math.tan(pitch),-4.589),0,fov);
    }
    draw.pick=(x,y)=>{
      const w=width*(y<hitY?clamp(1-(hitY-y)*2.61,.241,1):1);
      return clamp(Math.floor(((x-.5)/w+.5)*4),0,3);
    };
    return draw;
  }
  function flat(c,s){
    const colors=["#40e5ff","#ff70c1","#ffca53","#61ffb4"];
    c.fillStyle="#0f0c22";c.fillRect(-4.37,-9.5,8.74,21);
    for(let n=0;n<4;n++){
      c.fillStyle=colors[n];
      c.fillRect(laneX(n)*2-.951,3.291,1.9,.132);
    }
    for(const {time,lane,end} of notes.slice(s.now,s.now+9)){
      c.fillStyle=colors[lane];c.fillRect(laneX(lane)*2-.851,3.13-(end-s.elapsed)*6.721,1.702,.371+(end-time)*6.721);
    }
  }
  return {init,event,step,hud,build,flat,notes,song:"night-current.mp3",choices:[...keys],hotkeys:{KeyD:0,KeyF:1,KeyJ:2,KeyK:3},limit:42,
    night:true,shadows:8,mist:[0x291444,19,57],summary:s=>"정확도 "+Math.floor(accuracy(s)*100)+"% · 최대 "+s.best+"콤보"};
})();
if(typeof module!=="undefined")module.exports=game;
