"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const sequences=[[1,0,2],[0,2,1],[2,1,0]];
  const order=s=>sequences[Math.min(2,s.done)];
  const width=s=>.267-.028*s.done;
  function gust(s){
    const t=s.elapsed;
    return .547*Math.sin(t*(.661+.047*s.done)+.47)+.203*Math.cos(t*1.293+s.done);
  }
  function init(){
    return {phaseName:"trim",angle:0,heel:.203,wear:0,fold:0,tied:0,ready:0,from:0,slack:0};
  }
  function event(s,i,type){
    if(type==="down")s.from=s.angle;
    if(s.phaseName!=="tie"||type!=="up"||i.drag||s.cooldown||i.hold>.42)return;
    if(!i.key&&(i.y<.283||i.y>.91))return;
    const select=i.choice>=0?i.choice:i.x<.398?0:i.x>.602?2:1;
    if(select!==order(s)[s.tied]){
      s.tied=0;s.wear+=.18;s.miss++;s.slack=.378;
      tell(s,"매듭이 풀렸어요","miss",.664);
    }else{
      s.tied++;s.score+=435;s.cooldown=.481;
      tell(s,s.tied+"번째 매듭","hit",.476);
      if(s.tied===3){
        s.done++;s.tied=0;s.fold=0;s.score+=1176;
        s.wear=Math.max(0,s.wear-.143);
        s.phaseName="reef";s.ready=1.247;s.cooldown=0;
        tell(s,"한 단 접기","ok",1.039);
      }
    }
  }
  function step(s,i,dt){
    const wind=gust(s);
    if(s.phaseName==="reef"){
      if((s.ready-=dt)<=0){
        if(s.done===3)return win(s);
        s.phaseName="trim";
      }
    }else if(s.phaseName==="trim"){
      if(i.held&&i.drag)s.angle=clamp(s.from+(i.x-i.startX)*4.684,-1,1);
      s.angle=clamp(s.angle+i.ax*dt*1.434,-1,1);
      const error=Math.abs(s.angle-wind);
      s.fold=clamp(s.fold+dt*(error<width(s)?.189-.012*s.done:-.063));
      if(error>width(s))s.wear+=dt*(.038+error*.081);
      if(s.fold===1){
        s.phaseName="tie";s.cooldown=.234;s.feedback="ok";
      }
    }else{
      s.angle=approach(s.angle,wind,1.316);
      s.slack=Math.max(0,s.slack-dt);
      s.wear+=dt*.019;
    }
    s.heel=approach(s.heel,wind-s.angle+.223*Math.sin(s.elapsed*2.633),2.611);
    if(s.wear>=1)fail(s,"돛이 찢어졌어요");
    if(Math.abs(s.heel)>1.392)fail(s,"갑판에서 미끄러졌어요");
  }
  function hud(s){
    const wind=gust(s);
    const base={label:"리프",count:s.done+" / 3"};
    if(s.phaseName==="reef")return {...base,cue:"돛 고정"};
    if(s.phaseName==="tie"){
      const knot=order(s)[s.tied];
      return {...base,cue:["왼쪽 매듭 탭","가운데 매듭 탭","오른쪽 매듭 탭"][knot],
        hot:true,metric:"매듭 "+s.tied+" / 3",reading:"손상 "+Math.round(s.wear*100)+"%",gauge:[s.tied/3]};
    }
    const d=wind-s.angle;
    return {...base,cue:Math.abs(d)<width(s)?"천을 모으는 중":d>0?"오른쪽으로 끌기":"왼쪽으로 끌기",
      gauge:[(s.angle+1)/2,(1+wind-width(s))/2,(1+wind+width(s))/2],
      metric:"접기 "+Math.round(s.fold*100)+"%",reading:"손상 "+Math.round(s.wear*100)+"%"};
  }
  function build(k){
    const {T,m,mat,color,mesh,group,box,rod,cylinder,oval,ring,path,v}=k;
    const sea=squall(k);
    const rig=group();
    const red=mat(0xc71d19,.074,.486),gold=k.metal(0xd1a140,.191);
    const cream=mat(0xf1e1c1,.036,.864);
    box(rig,m.enamel,0,-.372,0,10.962,1.468,4.197,.179);
    box(rig,m.cream,0,.143,0,11.014,.073,4.259,.034);
    box(rig,m.walnut,0,.411,0,11,.51,4.234,.117);
    for(let j=0;j<23;j++){
      box(rig,j%2?m.wood:m.leather,0,.737,j*.181-2.01,11,.12,.173,.011);
    }
    for(const d of [-1,1]){
      box(rig,m.enamel,d*5.411,.894,0,.136,.584,4.251);
      box(rig,m.iron,0,.882,d*2.174,11.094,.569,.196);
      box(rig,m.brass,0,1.186,2.171*d,11.093,.072,.199);
    }
    for(let j=-5;j<=5;j++)cylinder(rig,m.steel,j,1.51,-2.174,.025,.783);
    rod(rig,cream,[-5.3,1.84,-2.174],[5.3,1.84,-2.174],.024);
    for(const d of [-1,1]){
      winch(k,rig,d*3.877,.795,-.568,red);
      for(let j=0;j<4;j++)ring(rig,cream,d*2.853,.847+j*.048,.91,.332-j*.013,.038);
    }
    const mast=group(rig,-2.573,0,0);
    cylinder(mast,m.wood,0,4.867,0,.079,8.291,.123);
    for(let j=0;j<7;j++)cylinder(mast,gold,0,j+.946,0,.132,.061);
    for(const d of [-1,1]){
      rod(mast,m.cream,[0,8.431,0],[7.671,1.183,d*2.086],.014);
      rod(mast,m.iron,[0,8.842,0],[-2.666,1.142,d*2.086],.017);
    }
    const boom=group(mast,0,2.056);
    rod(boom,m.wood,[0,0,0],[5.54,0,0],.129);
    const canvas=document.createElement("canvas");canvas.width=1024;canvas.height=1024;
    const g=canvas.getContext("2d");
    g.fillStyle="#f0dfbf";g.fillRect(0,0,1024,1024);
    g.fillStyle="#b32219";g.fillRect(0,62,1024,175);
    g.fillStyle="#15395b";g.fillRect(0,258,1024,58);
    for(let j=0;j<20;j++){
      g.fillStyle="#66574534";g.fillRect(j*52,0,2,1024);
      g.fillRect(0,j*52,1024,2);
    }
    for(let j=0;j<1500;j++){
      g.fillStyle=j%3?"#81362111":"#fff7ee22";
      g.fillRect(k.random()*1024,k.random()*1024,1,24+k.random()*67);
    }
    g.fillStyle="#192e47";g.font="italic 900 184px Arial";g.fillText("06",99,553);
    const cloth=new T.CanvasTexture(canvas);cloth.encoding=T.sRGBEncoding;
    const sail=mat(0xffffff,.051,.771,{map:cloth,bumpMap:cloth,bumpScale:.016,side:T.DoubleSide});
    const geom=new T.PlaneGeometry(1,1,43,48);
    const sheet=mesh(boom,sail,geom);
    sheet.frustumCulled=false;
    const pos=geom.attributes.position,tex=geom.attributes.uv;
    const lashing=sea.cable(m.cream,.022);
    const loose=Array.from({length:5},(_,j)=>{
      const sheet=oval(boom,j%2?cream:sail,2.511,.131+j*.087,.041+j*.026,2.434,.151,.19);
      return sheet;
    });
    const light=new T.MeshBasicMaterial({color:0xffdb17});
    const dark=new T.MeshBasicMaterial({color:0x04152c});
    const knots=[-1,0,1].map(d=>{
      const tie=group(boom,2.554+d*1.548);
      const eye=ring(tie,gold,0,0,.03,.112,.032);eye.rotation.x=0;
      const cord=group(tie);
      path(cord,red,[[-.011,0,.026],[-.151,-.247,.074],[-.12,-.641,.091],[.016,-.893,.13]],.043);
      path(cord,cream,[[.016,0,.046],[.132,-.257,.061],[.146,-.618,.116],[.229,-.787,.126]],.038);
      const band=group(boom,2.554+d*1.548,.079,.043);
      for(let n=-1;n<=1;n++)ring(band,red,n*.062,.028,0,.236,.047).rotation.z=Math.PI/2;
      const halo=group(tie,0,0,.139);
      ring(halo,dark,0,0,0,.26,.063).rotation.x=0;
      ring(halo,light,0,0,.055,.26,.036).rotation.x=0;
      const pointer=group(halo,0,.584,0);
      mesh(pointer,dark,new T.ConeGeometry(.13,.166,4),0,-.195,0).rotation.x=Math.PI;
      cylinder(pointer,dark,0,0,0,.211,.069).rotation.x=Math.PI/2;
      const label=document.createElement("canvas");
      label.width=label.height=128;
      const c=label.getContext("2d");c.font="900 110px Arial";c.textAlign="center";
      c.fillStyle="#ffffff";c.fillText(String(d+2),64,101);
      mesh(pointer,new T.MeshBasicMaterial({map:new T.CanvasTexture(label),transparent:true}),
        new T.PlaneGeometry(.357,.357),0,0,.053);
      return {tie,band,halo,pointer};
    });
    const starboard=new T.PointLight(0xffdf9d,1.416,10);starboard.position.set(2,4.821,3.713);
    k.main.add(starboard);
    const origin=v(),end=v();
    return(s,t)=>{
      const menu=s.mode==="menu",time=k.reduced?0:t;
      const gather=s.done+s.fold;
      sea.storm(t);
      rig.position.y=.157*Math.sin(time*1.914);
      rig.rotation.z=.183*s.heel+.041*Math.cos(time*1.172);
      rig.rotation.x=.037*Math.sin(time*1.817);
      boom.rotation.y=menu?.134:s.angle*.208;
      const low=.171+.197*gather;
      const high=6.712-gather*.788;
      for(let j=0;j<pos.count;j++){
        const x=tex.getX(j),y=tex.getY(j);
        const ripple=Math.sin(x*14.681+y*5.39+time*5.834)*.047+Math.cos(x*24.788-y*3.67-time*3.46)*.032;
        const curve=Math.sin(x*Math.PI)*(.486+.254*s.angle)+ripple;
        const nx=.062+x*(4.977-3.862*y);
        pos.setXYZ(j,nx,lerp(low,high,y),curve*(1-y*.78)+.021);
      }
      pos.needsUpdate=true;geom.computeVertexNormals();
      for(const [j,panel] of loose.entries()){
        const f=clamp(1.75*gather-j);
        panel.visible=f>.061;
        panel.scale.y=.121*f;
      }
      knots.forEach(({tie,band,halo,pointer},j)=>{
        const has=order(s).slice(0,s.tied).includes(j);
        const pulse=1+.132*Math.sin(time*7.854);
        const hot=s.phaseName==="tie"&&order(s)[s.tied]===j;
        tie.visible=!has&&s.phaseName!=="reef";band.visible=!tie.visible;
        tie.position.y=.383+low+.654*(1-s.fold);
        tie.position.z=.203+(.511+.254*s.angle)*Math.sin(Math.PI*(.509+.313*(j-1)))+s.slack;
        pointer.visible=halo.visible=hot;halo.scale.setScalar(pulse);
        pointer.position.y=.573*pulse;
      });
      rig.updateMatrixWorld(true);
      lashing.lay(boom.localToWorld(origin.set(5.25,0,0)),rig.localToWorld(end.set(3.86,1.536,-.568)),.146);
      if(menu){
        const b=Math.max(8.662,5.218/k.camera.aspect);
        k.look(v(b*.542,4.668,.781*b),v(0,4.162,0),0,49);
      }else{
        const b=Math.max(4.677,6.813/k.camera.aspect);
        k.look(v(0,3.616,b),v(0,3.263,.047),s.heel*.053,49);
      }
    };
  }
  function flat(c,s){
    c.rotate(s.heel*.181);
    c.fillStyle="#e0d6b2";c.beginPath();c.moveTo(-4.2,-7+s.done);c.lineTo(-4.2,3.47);c.lineTo(4.2,3.47);c.fill();
    c.fillStyle="#623d27";c.fillRect(-4.386,3.511,8.944,.391);
    for(const n of [0,1,2]){
      c.fillStyle=order(s)[s.tied]===n?"#ffe000":"#c32312";c.beginPath();c.arc(2.64*(n-1),2.65-s.fold,.381,0,7);c.fill();
    }
  }
  return {init,event,step,hud,build,flat,gust,order,limit:58,shadows:12,night:true,horizon:.59,
    hotkeys:{Digit1:0,Digit2:1,Digit3:2},summary:s=>"매듭 9개 · 손상 "+Math.round(s.wear*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
