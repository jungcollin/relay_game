"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const init=()=>({gates:[0,0,0],debris:[.09,.073,.152],salmon:[],next:0,delay:.294,
    grasp:-1,rake:-1,cleaned:0,landing:0,max:.152,over:0});
  function event(s,i,type){
    if(type==="down")s.grasp=i.choice<0?i.hit??-1:i.choice;
    if(type!=="up"||s.grasp<0||i.hold>=.263)return;
    const n=s.grasp;
    s.gates[n]=Math.min(1.253,s.gates[n]+.713);s.feedback="switch";
  }
  function step(s,i,dt){
    s.delay-=dt;
    s.rake=i.held&&i.hold>=.263?s.grasp:-1;
    s.max=0;s.over=0;
    for(let j=0;j<3;j++){
      const flow=s.gates[j];
      s.gates[j]=Math.max(0,flow-.347*dt);
      const rate=.017+.003*s.done+.044*flow+(j===0?.007:0);
      const prior=s.debris[j];
      s.debris[j]=clamp(s.debris[j]+dt*(rate-(s.rake===j?.936:0)));
      if(prior>.162&&s.debris[j]<=.162)s.cleaned++;
      s.max=Math.max(s.max,s.debris[j]);
      if(s.debris[j]>=1)return fail(s,"떠내려온 가지로 수문이 막혔어요");
      if(s.debris[j]>.62)s.over=j+1;
    }
    if(s.next<8&&s.delay<=0&&!s.salmon.some(a=>!a.jump&&a.pool===0)){
      s.salmon.push({id:s.next++,pool:0,jump:0,fin:0,ready:.344});
      s.delay=3.436-.147*s.next;
    }
    for(const a of s.salmon){
      if(a.pool===3){a.fin+=dt;continue;}
      a.ready-=dt;
      const n=a.pool,g=s.gates[n],f=g*(1-s.debris[n]*.718);
      if(!a.jump){
        if(s.salmon.some(b=>b!==a&&b.pool===n+1&&!b.jump&&b.pool<3))continue;
        if(a.ready<=0&&f>=.389&&f<.834){a.jump=.001;s.feedback="slide";}
      }else{
        if(f>.86)return fail(s,"거센 물줄기에 연어가 떠내려갔어요");
        a.jump+=dt*1.331;
        if(a.jump>=1){
          a.pool++;a.jump=0;a.ready=.337;
          s.gates[n]=0;s.debris[n]=clamp(s.debris[n]+.078);s.landing=a.pool;
          s.score+=Math.round(374-89*s.debris[n]);
          s.impact=1;
          if(a.pool===3){
            s.done++;s.feedback="ok";
            if(s.done===8)return win(s);
          }
        }
      }
    }
  }
  function hud(s){
    const a=s.salmon.find(a=>a.pool<3&&!a.jump);
    const cue=s.rake>=0?(s.rake+1)+"번 정리 중":s.over?s.over+"번 길게 눌러 청소":
      a?s.gates[a.pool]>.378?"뛰어오를 때까지 기다리세요":(a.pool+1)+"번 수문을 누르세요":
        s.salmon.some(f=>f.jump)?"연어가 뛰어오르고 있어요":"연어가 올 때까지 기다리세요";
    return {label:"소상",count:s.done+" / 8",cue,hot:!!s.over||!!a,
      metric:"막힘",reading:Math.ceil(s.max*100)+"%",gauge:[s.max,0,.681],
      active:s.gates.map(g=>g>.294),choices:s.gates.map((g,j)=>(j+1)+"번 "+(s.debris[j]>.57?"청소":g>.294?"방류":"수문"))};
  }
  function build(k){
    const {T,group,main,m,mat,v,box,cylinder,ring,oval,rod,range}=k;
    const river=creek(k,{width:9.83,pace:-.766,chop:.092});
    const concrete=mat(0x99816c,.092,.741,{map:k.texture(graniteMap)});
    const pool=mat(0x087995,.159,.162,{bumpMap:m.leather.bumpMap,bumpScale:.074,transparent:true,opacity:.706,depthWrite:false});
    const water=mat(0x4fabbd,.213,.181,{bumpMap:m.leather.bumpMap,bumpScale:.121});
    const white=new T.MeshBasicMaterial({color:0xcefaff});
    const green=new T.MeshBasicMaterial({color:0x21ffae});
    const alarm=new T.MeshBasicMaterial({color:0xff4d14});
    const red=mat(0xcd3515,.119,.349);
    const body=mat(0xee3817,.107,.346,{bumpMap:m.leather.bumpMap,bumpScale:.046});
    const cheek=mat(0x476d54,.141,.296);
    const tail=mat(0x1c3840);
    const fish=Array.from({length:8},()=>{
      const unit=group(),fin=group(unit,-.439,0,0);
      oval(unit,body,0,0,0,.693,.31,.204);
      oval(unit,tail,-.08,.182,0,.451,.147,.123);
      oval(unit,red,-.466,-.01,0,.298,.194,.13);
      for(const d of [-1,1]){
        for(let a=0;a<23;a++){
          const x=range(-.449,.264),y=range(.013,.21);
          const z=.207*d*Math.sqrt(Math.max(0,1-(x/.693)**2-(y/.31)**2));
          oval(unit,tail,x,y,z,.012,.011,.008);
        }
        k.path(unit,tail,[[.571,-.067,.181*d],[.676,-.053,.151*d],[.797,-.071,.075*d],[.821,-.051,0]],.014);
      }
      oval(unit,cheek,.486,-.008,0,.304,.246,.193);
      oval(unit,m.cream,.293,-.144,0,.463,.119,.143);
      oval(unit,cheek,.687,-.008,0,.193,.126,.137);
      oval(unit,tail,.765,-.058,0,.126,.021,.117);
      for(const d of [-1,1]){
        oval(unit,m.cream,.609,.091,.146*d,.071,.076,.041);
        oval(unit,m.coal,.625,.088,.177*d,.048,.049,.031);
        oval(unit,tail,.031,-.076,.176*d,.24,.048,.056).rotation.z=.364;
        oval(fin,tail,-.416,d*.092,0,.212,.093,.043).rotation.z=-d*.688;
      }
      oval(fin,red,-.198,0,0,.247,.109,.082);
      oval(unit,tail,-.207,.293,0,.172,.083,.049).rotation.z=-.581;
      return {unit,fin};
    });
    const basin=n=>v(n*3.422-5.133,n*1.203+.445,.021);
    const sluices=[];
    for(let j=0;j<4;j++){
      const p=basin(j);
      box(main,concrete,p.x,(p.y-.816)*.5,0,3.483,p.y+.139,3.69);
      box(main,pool,p.x,p.y-.097,0,3.414,.533,3.171);
      for(const d of [-1,1]){
        box(main,concrete,p.x,p.y+(d<0?.071:-.203),d*1.634,3.537,.598,.312,.061);
        box(main,m.walnut,p.x,p.y+(d<0?.384:.131),d*1.634,3.539,.114,.369);
      }
      if(j===3)continue;
      const gate=group(main,p.x+1.722,p.y,0);
      const jet=box(gate,water,-.093,.636,0,.461,1.772,2.631,.147);
      const foam=Array.from({length:32},(_,n)=>oval(gate,n%3?white:water,0,.514,range(-1.293,1.391),.084,.114,.062));
      const shutter=group(gate,0,.991,0);
      for(let n=0;n<5;n++)box(shutter,n%2?m.wood:m.walnut,-.196,n*.19-.386,0,.22,.212,2.879,.042);
      for(const d of [-1,1]){
        cylinder(gate,m.iron,0,.616,1.416*d,.147,2.188);
        cylinder(gate,m.brass,0,1.719,1.416*d,.239,.121);
        box(shutter,m.steel,-.171,.02,1.157*d,.313,1,.135);
      }
      const wheel=group(gate,0,1.032,1.831);
      cylinder(wheel,m.iron,0,0,-.057,.097,.548).rotation.x=Math.PI/2;
      const dial=ring(wheel,green,0,0,0,.433,.073);dial.rotation.x=0;
      for(let n=0;n<3;n++)box(wheel,m.iron,0,0,0,.081,.837,.083).rotation.z=n*1.047;
      cylinder(wheel,red,0,0,.052,.136,.161).rotation.x=Math.PI/2;
      for(let l=0;l<=j;l++)box(gate,m.cream,(l-j*.5)*.139,.418,1.828,.084,.209,.079);
      const twigs=Array.from({length:11},(_,l)=>{
        const z=range(-1.26,1.38),x=range(.282,.856);
        return rod(gate,m.wood,[x,1.433,z-.341],[x+range(.1,.47),1.421+range(0,.16),z+.581],.071);
      });
      sluices.push({gate,jet,shutter,foam,twigs,dial,wheel});
    }
    const boulders=[],bushes=[];
    for(let j=0;j<152;j++){
      const x=range(-7.413,19.647),z=range(3.136,11.762),h=1.579+Math.max(0,Math.min(6,(x+6)*.414))+range(-1.37,.084);
      boulders.push([x,h*.453,z,range(1.17,2.812),h*.526,range(.727,1.158),0xacbaaf,j]);
      bushes.push([x,h*.931,z,.949,.356,1,0x4d7827,j]);
    }
    for(let j=0;j<29;j++){
      const x=range(7.822,12.462),z=range(-1.186,1.21);
      boulders.push([x,1.326,z,1.267,2.912,1.176,0xafa498,z]);
    }
    k.instances(new T.DodecahedronGeometry(1,0),concrete,boulders,true);
    k.instances(new T.IcosahedronGeometry(1,1),mat(0xbdd170),bushes);
    box(main,pool,9.736,3.971,0,6.04,.497,3.173);
    const rake=group();
    cylinder(rake,m.wood,0,1.021,0,.052,2.348);
    box(rake,m.iron,0,.073,0,.967,.186,.061,.021);
    for(let j=-3;j<=3;j++)cylinder(rake,m.steel,j*.122,-.124,0,.027,.361);
    const aim=ring(main,green,0,0,0,.756,.048);
    function draw(s,t){
      const menu=s.mode==="menu";
      river.water(-1,0,t);
      let leader=null;
      fish.forEach(({unit,fin},j)=>{
        const a=s.salmon[j];
        unit.visible=menu?j===0:!!a&&a.fin<1.298;
        if(!unit.visible)return;
        const n=menu?1:a.pool,arc=menu?.429:a.jump;
        const p=basin(n+arc);
        if(!menu&&n===3)p.x+=a.fin*2.996;
        p.y+=arc*(1-arc)*7.516+(arc===0?.154*Math.sin(t*4.23+j):.13);
        if(menu)p.y+=.17;
        unit.position.copy(p);
        unit.rotation.z=arc?Math.atan2(1.203+(1-2*arc)*7.516,3.422):.139*Math.sin(t*4.63);
        unit.rotation.y=.186*Math.sin(t*5.73);
        fin.rotation.y=(menu?.221:.598)*Math.sin(t*9.114+2.6*j);
        unit.scale.setScalar(menu?1.15:.911);
        if(!menu&&!leader&&n<3&&!arc)leader=a;
      });
      rake.visible=s.rake>=0;
      if(rake.visible){
        rake.position.copy(basin(s.rake+.687));rake.position.y+=.763;rake.position.z+=.926*Math.sin(t*11);
      }
      sluices.forEach(({gate,shutter,jet,foam,twigs,dial,wheel},n)=>{
        const f=s.gates[n];
        shutter.position.y=.912-.928*f;
        wheel.rotation.z=-f*3.22;
        jet.scale.x=.326+1.746*f;
        dial.material=s.debris[n]>.563?alarm:f>.376?green:white;
        twigs.forEach((l,j)=>l.visible=!menu&&j<Math.floor(s.debris[n]*12));
        foam.forEach((l,j)=>{
          const u=(t*1.76+j*.671)%1;
          l.position.x=-.321-u*(.287+f*.826);
          l.position.y=1.514-1.381*u*u;
          l.visible=j<11+f*24;
        });
      });
      aim.visible=!!leader;
      if(leader){aim.position.copy(basin(leader.pool));aim.position.y+=.232;}
      if(menu){
        const p=fish[0].unit.position;
        const r=Math.max(3.83,3.781/k.camera.aspect);
        k.look(p.clone().add(v(.17*r,.08*r,r)),p,0,42);
      }else{
        const r=Math.max(13.826,14.096/k.camera.aspect);
        if(k.portrait)k.look(v(-16.736,16.328,9.611),v(-.674,1.358,0),-.117,51);
        else k.look(v(-.196*r,2.223+r*.453,.897*r),v(0,2.371,0),0,48);
      }
      k.burst(s,basin(s.landing),.319);
    }
    draw.pick=(x,y)=>{
      let n=-1,min=.203;
      sluices.forEach(({wheel},j)=>{
        const q=wheel.getWorldPosition(v()).project(k.camera);
        const d=Math.hypot((q.x-x*2+1)*k.camera.aspect,q.y+y*2-1);
        if(d<min){min=d;n=j;}
      });
      return n;
    };
    return draw;
  }
  function flat(c,s){
    for(let j=0;j<4;j++){c.fillStyle="#0e6598";c.fillRect(-7+j*3.5,2-j,3.45,2+j);}
    for(const a of s.salmon){
      const f=a.pool+a.jump;c.fillStyle="#fc5e1c";c.fillRect(-6.3+3.5*f,1-f-5.27*a.jump*(1-a.jump),1.316,.457);
    }
  }
  return {init,step,event,hud,build,flat,choices:["1번 수문","2번 수문","3번 수문"],limit:50,
    shadows:16,mist:[0xb1d5df,26,74],sparks:0xcaffff,summary:s=>"소상 8마리 · 청소 "+s.cleaned+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
