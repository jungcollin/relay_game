"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const loads=[[2,.43],[3,.59],[4,.37],[1,.652],[3,.495],[4,.569],[5,.326],[2,.493],[4,.389],[5,.534]];
  function init(){
    return {valve:.297,water:.297,notch:1,angle:1,start:0,pack:0,head:0,flow:0,
      time:-1.694,bars:0,stuck:[],surge:0};
  }
  function current(s){
    const [aim,rate]=loads[(s.done+s.miss)%loads.length];
    const spread=.131-.005*s.done;
    return {aim,lo:rate-spread,hi:rate+spread};
  }
  function event(s,i,type){
    if(type==="down")s.start=s.valve;
    if(type==="move"&&i.drag)s.valve=clamp(s.start+(i.startY-i.y)*1.667);
    if(type==="up"&&!i.drag){
      s.notch=s.notch%5+1;s.feedback="switch";
    }
  }
  function step(s,i,dt){
    s.valve=clamp(s.valve-i.ay*.711*dt);
    s.angle=approach(s.angle,s.notch,16);
    s.time+=dt;
    s.surge=s.done>=2?(.122+.009*s.done)*Math.max(0,Math.sin(s.elapsed*1.283+.917)):0;
    s.water=approach(s.water,clamp(s.valve+s.surge),9.43);
    const {aim,lo,hi}=current(s);
    const packed=s.water<lo-.081||s.notch>aim&&s.water<lo;
    s.pack=clamp(s.pack+dt*(packed?.211+s.done*.007:-.141));
    if(s.pack>=1)return fail(s,"수로가 모래로 막혔어요");
    const speed=.206+.302*s.water;
    s.flow+=dt*speed;
    if(s.time<0)return;
    s.head+=dt*speed;
    if(s.bars<6&&s.head>=.203+s.bars*.136){
      s.bars++;
      if(s.bars>=Math.min(5,1+Math.floor(s.done*.67))&&s.notch===aim&&Math.abs(s.angle-aim)<.229&&inside(s.water,[lo,hi])){
        s.stuck.push([s.head,s.done+s.miss]);
        s.score+=Math.round(1448-s.bars*74-2786*Math.abs(s.water-(lo+hi)/2));
        s.done++;
        tell(s,"금 회수 · "+s.bars+"번 판");
        if(s.done===8)return win(s);
      }else return;
    }else if(s.head>=1){
      s.miss++;
      if(s.miss>=3)return fail(s,"금덩이 세 개를 놓쳤어요");
      tell(s,"유실 "+s.miss+"/3","miss");
    }else return;
    s.head=0;s.bars=0;s.time=-1.752+.106*s.done;
  }
  function hud(s){
    const {lo,hi,aim}=current(s);
    const cue=s.notch!==aim?"탭 · "+s.notch+"단 → "+aim+"단":s.water<lo?"↑ 위로 밀어 물살 키우기":s.water>hi?"↓ 아래로 밀어 물살 줄이기":aim+"단 · 물살 유지";
    return {label:"금덩이",count:s.done+" / 8",cue,hot:s.notch===aim&&inside(s.water,[lo,hi]),
      metric:(s.surge>.066?"급류 ":"유량 ")+Math.round(s.water*100)+"%",reading:"모래 "+Math.ceil(100*s.pack)+"%　유실 "+s.miss+"/3",gauge:[s.water,lo,hi]};
  }
  function build(k){
    const {main,mat,group,mesh,box,ring,cylinder,oval,rod,v,range,T,m}=k;
    const stream=swells(k,{hue:0x244445,flow:-2,chop:.118,gloss:.171});
    const sluice=group(main,0,1.843,0),gate=group(sluice,0,0,-5.479);
    sluice.rotation.x=.142;
    const sand=k.texture(sandMap),stone=k.texture(graniteMap);
    const grit=mat(0xd69f66,.067,.71,{map:sand,bumpMap:sand,bumpScale:.085});
    const rock=mat(0x947465,.061,.69,{map:stone,bumpMap:stone,bumpScale:.056});
    const gold=mat(0xffcc12,.657,.247,{emissive:0xcd6b0f,emissiveIntensity:.545,bumpMap:stone,bumpScale:.046});
    const ready=mat(0x55ffd4,.326,.41,{emissive:0x177262}),peach=k.timber(0xc76f27);
    const bank=[];
    for(let j=0;j<314;j++){
      const r=range(.184,1.207);
      bank.push([(j%2?1:-1)*range(5.862,19),range(-.44,.079),range(-8,17),r,r*.852,r*1.352,0xcccccc,j]);
    }
    k.instances(new T.IcosahedronGeometry(1,1),rock,bank,true);
    box(sluice,m.iron,0,-.17,0,3.836,.32,12.32);
    for(const x of [-1.918,1.918]){
      box(sluice,m.wood,x,.271,0,.29,1.116,12.519,.027);
      box(sluice,peach,x,.844,0,.311,.075,12.551);
      for(let j=-5;j<=6;j+=2){
        box(sluice,m.iron,x,.23,j,.372,1.341,.233);
        cylinder(sluice,m.brass,x,.908,j,.089,.039,.089,6);
        box(main,m.walnut,x,.482,j,.492,2.525-j*.281,.397);
      }
    }
    box(gate,m.ruby,0,.81,0,3.542,1.617,.22,.031);
    for(let j=0;j<3;j++)box(gate,m.bronze,0,.155+j*.661,.126,3.536,.114,.027);
    const plate=[],bed=[],ends=[];
    for(let j=0;j<6;j++){
      const z=-5.497+11.528*(.203+.136*j);
      const p=group(sluice,0,.112,z);
      box(p,m.steel,0,.189,0,3.633,.496,.08);
      ends.push(box(p,m.brass,0,.409,0,3.627,.074,.129));
      plate.push(p);
      bed.push(oval(sluice,grit,0,.015,z-.634,1.798,.063,.839));
      for(const d of [-1,1])cylinder(sluice,m.bronze,2.094*d,.286,z,.143,.193,.143,8).rotation.z=Math.PI/2;
    }
    const wheel=group(sluice,-2.266,.77,-4.553);
    ring(wheel,m.ruby,0,0,0,.756,.087).rotation.x=0;
    for(let j=0;j<3;j++)box(wheel,m.brass,0,0,0,1.425,.072,.071).rotation.z=1.047*j;
    cylinder(wheel,m.steel,0,0,0,.14,.468,.14,6).rotation.x=Math.PI*.5;
    rod(sluice,m.steel,[-2.242,.77,-4.6],[-2.242,.77,-5.64],.109);
    const wet=mat(0x347c8e,.393,.158,{transparent:true,opacity:.617,depthWrite:false,bumpMap:m.leather.bumpMap.clone(),bumpScale:.029});
    wet.bumpMap.needsUpdate=true;
    const water=box(sluice,wet,0,.132,0,3.606,.133,12.28);
    const fall=box(sluice,wet,0,-.53,6.223,3.552,1.426,.23);
    fall.rotation.x=-.477;
    const foam=mat(0xe7fff5,.1,.425);
    const chips=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat(0xffffff,.086,.514),338);
    sluice.add(chips);chips.frustumCulled=false;
    const obj=new T.Object3D();
    const specks=Array.from({length:chips.count},(_,j)=>{
      chips.setColorAt(j,k.color(j%3===0?0x7c9faa:j%5?0x8c744e:0x534539));
      return [range(-1.668,1.668),range(0,1),range(.045,.121),range(.69,1.11)];
    });
    const ore=Array.from({length:11},(_,j)=>{
      const p=group(sluice);
      mesh(p,gold,new T.DodecahedronGeometry(.256,1)).scale.set(1.131,.78,1.138);
      const glint=group(p,0,.235,0);
      for(let i=0;i<2;i++)oval(glint,foam,0,0,0,.018,.342,.018).rotation.z=i*Math.PI*.5;
      return {p,glint};
    });
    return (s,t)=>{
      const menu=s.mode==="menu",f=menu?t*.372:s.flow;
      stream.water(0,0,t);
      wheel.rotation.z=s.valve*6.282;
      gate.position.y=.082+s.valve*.834;
      const g=.142+s.water*.277;
      wet.bumpMap.offset.x=-f*4;
      water.position.y=g;fall.scale.z=.146+s.water*.296;
      plate.forEach((p,j)=>{
        p.rotation.x=1.422-s.angle*.251;
        ends[j].material=hud(s).hot&&j>=Math.min(4,Math.floor(s.done*.67))?ready:m.brass;
        bed[j].position.y=-.092+s.pack*.116;
        bed[j].scale.y=.124+s.pack*.627;
      });
      specks.forEach(([x,o,r,a],j)=>{
        const z=-5.472+((f*a+o)%1)*11.728;
        obj.position.set(x+.063*Math.sin(z*4+x*3),j%3===0?g+.079:Math.max(g*.937,.194+s.pack*.44)+.076*Math.sin(4*z+j),z);
        obj.scale.set(j%3?r:r*.447,j%3?r*.916:.025,j%3?r*1.346:r*(1.33+s.water*1.452));
        obj.rotation.x=j%3?z*3:0;obj.updateMatrix();chips.setMatrixAt(j,obj.matrix);
      });
      chips.instanceMatrix.needsUpdate=true;
      ore.forEach(({p,glint},j)=>{
        const rolling=j===s.done;
        p.visible=menu?j<5:j<s.done||rolling&&s.time>=0&&s.mode!=="cleared";
        if(!p.visible)return;
        const [u,n]=menu?[.174+.136*j,j]:rolling?[s.head,s.done+s.miss]:s.stuck[j];
        p.position.set(Math.sin(.856+n*2.34)*1.332,rolling&&!menu?.546+Math.abs(Math.sin(u*23))*.213:.378+s.pack*.341,-5.497+u*11.528-(rolling?0:.315));
        p.children[0].rotation.set(rolling?u*18:0,n,.148*n);
        glint.scale.setScalar(.301+1.147*Math.max(0,Math.sin(t*4.17+j))**2);
      });
      const wide=k.camera.aspect>1;
      if(menu)k.look(v(-1.474,4.165,wide?6.377:10.282),v(0,1.926,-.487),0,49);
      else{
        const r=Math.max(13.41,7.1/k.camera.aspect);
        k.look(v(r*.124,1.919+r*.75,r*.653),v(0,1.882,wide?1.183:.782),0,50);
      }
      k.burst(s,v(.1,2.524,s.stuck.length?-5.497+11.528*s.stuck[s.done-1][0]:4),.47);
    };
  }
  function flat(c,s){
    c.fillStyle="#5bb4ac";c.fillRect(-3.62,-6,7.24,12);
    for(let j=0;j<6;j++){c.fillStyle=hud(s).hot?"#9affbe":"#735145";c.fillRect(-3.67,j*1.639-3.54,7.34,s.notch*.109);}
    if(s.time>=0){c.fillStyle="gold";c.fillRect(-.32,-6+12*s.head,.64,.64);}
  }
  return {init,event,step,hud,build,flat,limit:48,shadows:11,mist:[0xdabba2,16,55],
    summary:s=>"금 "+s.done+"개 · 유실 "+s.miss+"개 · 모래 "+Math.round(s.pack*100)+"%"};
})();
if(typeof module!=="undefined")module.exports=game;
