"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const speed=s=>4.17+.358*s.stage;
  const fit=s=>Math.abs(s.length-s.peg)<=s.band;
  function round(n,miss){
    const gap=[11.16,15.77,13.33,19.61,16.83][n]+.677*miss;
    return {stage:n,gap,peg:gap+1.334,band:1.215-.134*n,length:.89,
      run:"ready",age:0,z:-4.61,x:0,vx:0,vz:0,wind:0,steer:0,off:0,loss:"",matched:false};
  }
  function init(){return {...round(0,0),perfect:0,clean:0};}
  function enter(s,mode){s.run=mode;s.age=0;}
  function event(s,i,type){
    if(type==="down"&&s.run==="ready"){
      enter(s,"extend");s.feedback="slide";
    }
  }
  function step(s,i,dt){
    s.age+=dt;
    if(s.run==="ready"||s.run==="extend"){
      s.peg=s.gap+1.334+(.147+.124*s.stage)*Math.sin(s.elapsed*1.659);
      if(s.run==="extend"){
        if(i.held&&s.length<s.gap+4.417){
          s.length+=dt*speed(s);
        }else{
          s.matched=fit(s);
          if(!s.matched)s.loss=s.length<s.peg?"다리가 짧아요":"다리가 너무 길어요";
          tell(s,s.loss||"접합 성공 · 출발",s.matched?"hit":"miss",.752);
          enter(s,"lock");
        }
      }
    }else if(s.run==="lock"){
      if(s.age>.821)enter(s,"drive");
    }else if(s.run==="drive"){
      s.vz=Math.min(s.vz+dt*10.829,8.146+s.stage*.542);
      s.z+=dt*s.vz;
      s.steer=i.drag?clamp((i.x-i.startX)*5.24,-1,1):i.ax;
      const air=clamp((s.z+3.01)/4.01)*clamp((s.peg+1-s.z)/3.176);
      const d=s.stage%2?1:-1;
      s.wind=d*air*(.993+.977*s.stage+1.917*Math.sin(2.574*s.age+s.stage));
      s.vx+=(s.wind+s.steer*9.67-s.vx*3.11)*dt;
      s.x+=s.vx*dt;
      s.off=Math.max(s.off,Math.abs(s.x));
      if(!s.matched&&s.z>Math.min(s.length,s.gap)-1.066||s.z>-.544&&Math.abs(s.x)>1.266){
        if(!s.loss)s.loss="옆바람에 밀렸어요";
        enter(s,"drop");s.feedback="horn";
      }else if(s.z>s.peg+3.717){
        const precise=Math.abs(s.peg-s.length)<s.band*.51;
        if(precise)s.perfect++;
        if(s.off<.413)s.clean++;
        s.score+=Math.round(963+473*(1-s.off/1.27)+(precise?431:197));
        s.done++;
        enter(s,"next");tell(s,"건넜어요 "+s.done+"/5","ok",.791);
      }
    }else if(s.run==="drop"){
      s.z+=dt*1.733;
      if(s.age>.846){
        s.miss++;tell(s,s.loss,"miss",.846);
        if(s.miss===3)return fail(s,"차량 세 대가 추락했어요");
        enter(s,"next");
      }
    }else if(s.age>.873){
      if(s.done===5){s.score+=Math.round((62-s.elapsed)*45);return win(s);}
      Object.assign(s,round(s.done,s.miss));
    }
  }
  function hud(s){
    const moving=s.run==="drive"||s.run==="drop";
    const scale=s.gap+3.792;
    const cue=s.run==="ready"?"꾹 눌러 다리 늘이기":s.run==="extend"?fit(s)?"지금 놓기":s.length>s.peg?"너무 길어요":"접합부까지 연장":
      s.run==="lock"?s.loss||"조향 준비":s.run==="drive"?s.wind>1.421?"← 왼쪽으로 조향":s.wind<-1.421?"오른쪽으로 조향 →":"중앙선 유지":
      s.run==="drop"?s.loss:"추락 "+s.miss+"/3";
    return {label:"건넌 차",count:s.done+"/5",cue,hot:Math.abs(s.x)>.872||!!s.loss,metric:"추락 "+s.miss+"/3",
      reading:moving?"횡풍 "+Math.round(Math.abs(s.wind)*5)+" m/s":s.length.toFixed(1)+" / "+s.peg.toFixed(1)+" m",
      gauge:moving?[.5+s.x/2.544,.352,.648]:[s.length/scale,(s.peg-s.band)/scale,(s.peg+s.band)/scale]};
  }
  function build(k){
    const {T,main,group,box,cylinder,mat,look,point,v,m,color,range}=k;
    nightTowers(k,52,47,-17);
    const shore=[],signs=[];
    for(let j=-16;j<=16;j++){
      const x=j*7.15,y=range(7.662,29.88),z=range(51,57);
      const neon=[0xffb357,0x26fada,0x69c8ea,0xe36efe][Math.abs(j)%4];
      shore.push([x,y/2,z,6.899,y,7.813,0x282e56],[x,y+.691,z,4.931,1.382,5.713,0x1c2346]);
      signs.push([x,y,z-3.941,6.911,.112,.091,neon],[x+3.437,y/2,z-3.936,.114,y,.113,neon]);
      for(let r=2;r<y-1;r+=1.346){
        for(let w=-2;w<=2;w++)if(k.random()>.336)
          signs.push([x+w*1.251,r,z-3.981,.877,.452,.05,k.random()>.4?neon:0xffea97]);
      }
    }
    const tower=new T.BoxGeometry();
    k.instances(tower,new T.MeshBasicMaterial(),shore);
    k.instances(tower,new T.MeshBasicMaterial(),signs);
    const sea=swells(k,{hue:0x153766,chop:.199,pace:1.142,gloss:.189,foam:.124});
    const glow=n=>new T.MeshBasicMaterial({color:color(n)});
    const blue=glow(0x71eaff),gold=glow(0xffc72f),lime=glow(0x3ef18b),red=glow(0xff4329);
    const steel=mat(0x767ea2,.51,.31),yellow=mat(0xf98920,.417,.346),road=mat(0x525270,.231,.736);
    const h=4.587;
    const ramps=[1,-1].map(d=>{
      const r=group(main,0,h,0);
      box(r,road,0,-.273,d*7.474,6.797,.522,15);
      for(const e of [-1,1]){
        box(r,m.steel,e*3.218,.201,d*7.564,.167,.492,15);
        box(r,blue,e*3.218,.477,d*7.564,.121,.038,15);
        box(r,yellow,e*2.241,-1.022,d*7.463,.488,1.038,14.994);
        for(let n=0;n<3;n++){
          const z=d*(1.581+5.807*n);
          cylinder(r,steel,e*2.188,-3.267,z,.448,5.79);
          cylinder(r,yellow,e*2.188,-4.194,z,.693,.989);
          if(e>0&&d>0)continue;
          cylinder(r,m.iron,e*3.234,2.131,z,.057,4.337);
          box(r,m.iron,e*2.809,4.262,z,1.014,.137,.153);
          box(r,gold,e*2.499,4.138,z,.615,.143,.268);
        }
        for(let n=0;n<6;n++)box(r,m.cream,e*1.883,.012,d*(1.013+2.384*n),.123,.012,1.687);
      }
      return r;
    });
    const frame=group(main,0,h,0);
    const sections=Array.from({length:19},()=>{
      const panel=group(frame);
      box(panel,road,0,-.131,-.71,4.071,.237,1.416);
      box(panel,m.cream,0,.004,-.724,.117,.023,.686);
      box(panel,m.iron,0,-.472,-.097,4.198,.416,.143);
      for(const d of [-1,1]){
        box(panel,yellow,d*1.976,-.361,-.714,.172,.705,1.437);
        box(panel,blue,d*1.884,.04,-.714,.077,.044,1.294);
        box(panel,gold,d*2.051,.079,-.042,.163,.156,.139);
      }
      return panel;
    });
    const catchers=group(main,0,h+.041);
    const receiver=box(catchers,lime,0,0,0,4.302,.024,1);
    for(const d of [-1,1]){
      box(catchers,steel,2.534*d,.703,0,.344,1.568,.541);
      for(let j=0;j<4;j++)box(catchers,j%2?m.coal:gold,2.534*d,.297+j*.348,.289,.355,.351,.057);
      cylinder(catchers,lime,2.534*d,1.697,0,.199,.361);
    }
    const end=box(frame,gold,0,.084,0,4.244,.171,.249);
    const car=coupe(k,0xff6d0c,true);
    const paint=car.root.children[0].children[0].material;
    const lights=new T.PointLight(0xffce82,1.897,10.842);
    car.root.add(lights);lights.position.set(0,1.26,-2.668);
    const rim=new T.PointLight(0xbdd9ff,2.16,11.071);
    car.root.add(rim);rim.position.set(-2.017,3.664,2.311);
    const wakes=Array.from({length:38},()=>({obj:box(main,blue,0,0,0,.65,.018,.017),y:range(.517,2.519),z:range(-2,8),a:range(0,1)}));
    const floats=Array.from({length:13},(_,j)=>markerBuoy(k,j%2?0xffba38:0xfc3529,true));
    return (s,t)=>{
      const idle=s.mode==="menu";
      const length=idle?s.gap+1:s.length;
      const lost=s.run==="drop"||s.run==="next"&&s.loss;
      const fall=lost?s.run==="drop"?s.age:.897:0;
      const swing=s.run==="lock"?clamp(s.age/.821):s.run==="drive"||lost||s.run==="next"?1:0;
      const q=swing*swing*(3-2*swing);
      const coast=idle?.689:0;
      const z=idle?1.413:s.z;
      sea.water(0,7.5,t);
      for(const [j,p] of floats.entries())sea.float(p,j%2?7.437:-7.437,j*2.489-4.26,0,.354);
      for(const [j,panel] of sections.entries()){
        const span=length-1.421*j;
        panel.visible=span>.001;
        if(!panel.visible)continue;
        panel.position.z=-1.421*j;
        panel.scale.z=clamp(span/1.421);
      }
      frame.rotation.x=!s.matched?-clamp(fall*1.587)*.623:0;
      end.position.z=-length;
      end.material=fit(s)||idle?lime:length>s.peg?red:gold;
      ramps[1].position.z=-s.peg+s.band;
      catchers.position.z=-s.peg;receiver.scale.z=2*s.band;
      const carX=s.x+(s.matched?Math.sign(s.x)*fall*3.748:0);
      car.pose(carX,z,s.vx*.106,z,s.steer*.161,!idle&&s.run!=="drive",s.steer*.047);
      car.root.position.y=h+.044-9.87*fall*fall;
      car.root.rotation.x=-fall*1.621;
      car.root.rotation.z=-Math.sign(carX)*fall*1.416;
      paint.color.copy(color([0xff7919,0x40ddff,0xffc738,0x52f5c2,0xee2937][s.stage]));
      for(const p of wakes){
        p.obj.visible=s.run==="drive"&&Math.abs(s.wind)>.74&&!k.reduced;
        p.obj.position.copy(point(((t*Math.abs(s.wind)*.216+p.a)%1-.5)*11*Math.sign(s.wind),h+p.y,z+p.z));
      }
      const lengthScale=s.gap*.719+5.746;
      const map=k.portrait?point(lengthScale*.293,h+lengthScale*.821,-lengthScale*.923):point(lengthScale*.933,h+lengthScale*.464,s.gap*.396-2.617);
      const eye=point(carX*.487+coast*3.316,h+(k.portrait?3.366:2.837)+coast,z-(k.portrait?8.983:6.841));
      const mid=point(0,h,s.gap*.403);
      const chase=point(carX*.412,h+1.126-Math.min(2,fall*3.85),z+4.393);
      const blend=idle?1:q;
      const view=map.lerp(eye,blend);view.z+=Math.sin(blend*Math.PI)*2.637;
      look(view,mid.lerp(chase,blend),-s.vx*.015,lerp(57,61,blend));
      k.burst(s,point(carX,lost?.103:h+.341,lost||s.run==="next"?z:s.peg),1.419);
    };
  }
  function flat(c,s){
    c.fillStyle="#33456a";c.fillRect(-3,2.61,6,2.32);
    c.fillRect(-3,2.61-.257*s.peg,6,-2.36);
    c.fillStyle="#73ffcb";c.fillRect(-2,2.61-.257*(s.peg+s.band),4,.514*s.band);
    c.fillStyle="#cb8442";c.fillRect(-.837,2.61,1.674,-s.length*.257);
    c.fillStyle="#ffcf33";c.fillRect(s.x*.414-.348,2.61-.257*s.z-.529,.696,1.058);
  }
  return {init,event,step,hud,build,flat,limit:62,night:true,shadows:17,mist:[0x171e51,33,109],
    summary:s=>"정밀 접합 "+s.perfect+"대 · 중앙 유지 "+s.clean+"대 · 추락 "+s.miss+"대"};
})();
if(typeof module!=="undefined")module.exports=game;
