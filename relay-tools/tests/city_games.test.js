const { checkStages } = require("./stage_inputs");

const drivers = {
  "parking-master": (s,{i,hold,choice})=>{
    if(s.reset||s.cooldown||s.near){hold(false);return;}
    const r=s.done;
    if(r===2&&s.z>5.64){hold(true,.5,.5,2);return;}
    const steering=r===2?(s.z>2.43?1:s.a<-.065?-1:0):
      Math.abs(s.x)>1.397&&s.a>1.49?0:s.a>.098?r?1:-1:0;
    if(s.lock!==steering){
      hold(false);choice((steering||s.lock)>0?3:0);
    }
    hold(true,.5,.5,r?2:1);
  },
  "traffic-light": (s,{i,hold})=>{
    if(i.held){
      if(!s.cars.some(c=>c.p> -6.18&&c.p<3.24))hold(false);
      return;
    }
    if(s.queue[1-s.axis]>=2&&s.queue[s.axis]===0)hold(true,.5,.5,0);
  },
  "aerial-ladder": (s,{i,hold,move})=>{
    if(s.aboard||s.strain>.42){hold(false);return;}
    const [x,y]=[[-3.583,5.478],[3.583,9.018],[0,12.558]][s.done];
    const dx=x-s.aim-s.force*.853,dy=y-s.height;
    if(Math.hypot(dx,dy)>.647){
      hold(false);move(.5+dx/22.038,.5-dy/27.829);hold(false);return;
    }
    hold(true,.5,.5,0);
  },
  "fire-hose": (s,{hold,choice,move,i})=>{
    const x=.5+[-1.47,1.424,-.304][s.done]/5.91;
    if(s.kinks){hold(false);choice(0);return;}
    if(s.range>5.181||s.z===0){
      if(!i.drag){hold(false);move(x,.231);}
    }else{
      if(i.drag)hold(false);
      hold(true,x,.475);
    }
  },
  "smoke-crawl": (s,{i,hold,move})=>{
    if(s.near>=0||Math.max(s.heat,s.lost)>.736||s.searching&&Math.max(s.heat,s.lost)>.183){
      if(i.drag)hold(false);
      hold(true,.5,.5,0);return;
    }
    const d=s.done?1:-1,back=s.carrying>=0;
    const bend=s.done?10.802:6.385;
    let x=d*1.287,z=bend;
    if(back){
      if(s.z>bend+.216){x=d*3.674;}
      else if(s.x*d<1.697){z=.79;x=s.z>2.084?d*1.199:0;}
    }else if(s.z>bend-.281){
      x=d*3.665;if(s.x*d>3.265){z=12.941;x=d*(s.done?4.287:3.622);}
      if(s.z>9.178&&s.done===0){x=d*4.481;z=12.976;}
    }
    const dx=x-s.x,dz=z-s.z,n=Math.max(.146,Math.hypot(dx,dz));
    const tx=.5+.246*dx/n,ty=.5-.246*dz/n;
    if(!i.drag||Math.hypot(i.x-tx,i.y-ty)>.028){if(!i.drag)hold(false);move(tx,ty);}
  },
  "chimney-brush": (s,{i,hold})=>{
    if(s.air){
      if(s.age>.34)hold(false);
      return;
    }
    if(s.cooldown){hold(false);return;}
    const j=s.done+1;
    if([2,4,6,7,9,10,12,13,14].includes(j)&&s.brush<.98){hold(true,.5,.5,1);return;}
    hold(false);hold(true,.5,.5,[1,4,5,8,9,12,13].includes(j)?0:2);
  },
  "hot-stick": (s,{i,hold,move})=>{
    const coords=require("../../community-stages/hot-stick/game").posts;
    const [x,y]=coords[s.pin];
    let tx=x,ty=y;
    if(Math.abs(x-s.aim)>.033){
      if(s.y>3.446){tx=s.aim;ty=3.112;}
      else ty=3.112;
    }else if(Math.abs(x-s.x)>.106)ty=s.height;
    if(Math.hypot(tx-s.aim,ty-s.height)>.04){
      hold(false);move(.5+(tx-s.aim)/12.18,.5-(ty-s.height)/12.413);hold(false);
    }else if(s.near)hold(true,.5,.5,0);
    else if(i.held)hold(false);
  },
  "thunder-rod": (s,{tap})=>{
    if(s.time>s.warning-.138||s.cooldown)return;
    const j=s.target.find(n=>!s.rods.some(r=>r.j===n));
    if(j!==undefined)tap((j%3+.5)/3,(Math.floor(j/3)+.5)/3);
  },
  "polar-crane": (s,{i,hold,move,choice})=>{
    if(s.cooldown)return;
    const a=s.held>=0?[s.sign===1?-2.552:2.552,3.743]:s.boxes.find(b=>!b[3]&&b[2]===s.sign);
    if(!a){hold(false);choice(0);return;}
    if(Math.hypot(s.tx-a[0],s.tz-a[1])>.1){
      move(.5+a[0]/12,.5-a[1]/14);return;
    }
    if(s.held>=0&&s.dock>=0&&s.speed<.543){hold(false);choice(0);}
  },
  "steam-grade": (s,{hold,choice,move,i})=>{
    const up=s.pressure>.834||s.slope>.074;
    const goal=up?.951:s.pressure<.562?.468:.732;
    if(Math.abs(s.aim-goal)>.12){hold(false);move(.51,.5+(.5-goal)/1.966);hold(false);return;}
    if(s.heat<.723&&s.pressure<.865&&!s.cooldown){hold(false);choice(0);return;}
    hold(s.water<.414||i.held&&s.water<.671,.5,.5,1);
  },
  "neon-rail": (s,{i,hold})=>{
    const note=require("../../community-stages/neon-rail/game").notes[s.now];
    if(s.held!==-1)return;
    if(i.held)hold(false);
    if(note&&s.elapsed>=note.time-.051){
      hold(true,(note.lane+.5)/4,.783,note.lane);
      if(note.time===note.end)hold(false);
    }
  },
  "maglev-switch": (s,{hold,choice,i})=>{
    const [,lane,lo,hi]=require("../../community-stages/maglev-switch/game").forks[s.done];
    if(lane!==s.selected){hold(false);choice(lane+1);return;}
    hold(s.speed<(lo+hi)/2+(i.held?2:-5),.5,.5,1);
  },
  "vacuum-tube-post": (s,{hold,i})=>{
    const delta=require("../../community-stages/vacuum-tube-post/game").stops[s.done]-s.y;
    const target=Math.sign(delta)*Math.min(Math.abs(delta)*1.95,Math.sqrt(1.448*(s.accel||3)*Math.abs(delta)));
    const want=s.dock>0||Math.abs(target-s.v)<.273?0:target>s.v?1:-1;
    if(i.held&&i.choice!==(want>0?0:1))hold(false);
    hold(!!want,.5,.5,want>0?0:1);
  },
  "ferris-wheel": (s,{hold})=>hold(s.boarding>0||s.offset>=-.206*Math.abs(s.speed)-.008),
  "fireworks-master": (s,{hold,tap})=>{
    if(s.rest)return;
    if(s.peak){
      if(s.flight+.051>=s.peak)tap();
    }else hold(s.charge<require("../../community-stages/fireworks-master/game").shells[s.done][0]-.039);
  },
  "spark-fuse": (s,{tap})=>{
    if(s.n<14&&!s.rewind&&!s.wrong&&s.side!==s.route[s.n]&&s.z>7.452+9.856*s.n-4.74)tap();
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
