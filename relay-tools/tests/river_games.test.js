const { checkStages } = require("./stage_inputs");

const drivers = {
  "koi-gate": (s,{choice})=>{
    if(s.next)return;
    const target=s.z<4.483?-Math.sign(s.spin[0].x)*.563:s.z<7.845?-Math.sign(s.spin[1].x)*.632:0;
    const e=target-s.x-s.vx*.162-s.current*.514;
    const gate=e<-.251?0:e>.251?2:1;
    if(s.gate!==gate)choice(gate);
  },
  "lily-hop": (s,{tap})=>{
    if(!s.playing&&s.elapsed-s.landed>.657)tap(.5+.289*(s.route[s.done+1]-1),.49);
  },
  "lantern-drift": (s,{choice})=>{
    for(const a of s.lanterns){
      if(!a.alive||a.row>=2)continue;
      const n=a.row;
      if((n?9.473:2.927)-a.z>2.246)continue;
      const wanted=n?a.lane:a.lane===0?(a.id%2?-1:1):0;
      const pick=wanted||s.gates[n];
      if(s.gates[n]!==wanted){choice(n*2+(pick<0?0:1));return;}
    }
  },
  "beaver-weave": (s,{hold,i,move,tap})=>{
    if(s.cooldown||s.done===12&&s.leak<0){hold(false);return;}
    if(s.leak>=0){tap();return;}
    if(s.grip>=1){hold(false);return;}
    const p=require("../../community-stages/beaver-weave/game").slot(s.done);
    const x=.5+(p.x-s.drift)/8.514;
    if(!i.held||Math.abs(i.x-x)>.025)move(x,.211);
  },
  "salmon-weir": (s,{hold,choice,i})=>{
    if(i.held){hold(s.debris[i.choice]>.069);return;}
    const n=s.debris.findIndex(d=>d>.559);
    if(n>=0){hold(true,.5,.5,n);return;}
    const a=s.salmon.find(a=>a.pool<3&&a.ready<=.084&&!a.jump&&s.gates[a.pool]<.044);
    if(a)choice(a.pool);
  },
  "gold-pan": (s,{i,move,hold},h)=>{
    if(s.pour){hold(false);return;}
    if(!s.dir||h.hot&&s.age>h.gauge[1]+.051)move(s.dir===1?.247:.754,.539);
  },
  "sluice-gold": (s,{i,tap,move,hold},h)=>{
    if(i.held)return hold(false);
    if(h.cue.startsWith("탭"))return tap();
    const diff=s.water-(h.gauge[1]+h.gauge[2])*.5;
    if(Math.abs(diff)>.067)move(.51,.5+diff*.556);
  },
  "mill-wheel": (s,{tap},h)=>{if(h.hot&&h.gauge[0]>.431)tap();},
  "pontoon-span": (s,{move,hold,tap,i},h)=>{
    if(s.work)return;
    if(s.done===4)return hold(h.hot);
    if(!i.held)return move(.5-s.x/8.71,.5+s.z/12.42);
    if(h.hot){hold(false);tap();}
  },
  "dam-gate": (s,{choice})=>{
    const out=s.opening.reduce((p,c,j)=>p+(c?[12,21,34][j]:0),0);
    const aim=s.target+(s.level-50)*.728;
    if(Math.abs(out-aim)<6)return;
    const deltas=[12,21,34].map((n,j)=>Math.abs(out+(s.opening[j]?-n:n)-aim));
    const best=Math.min(...deltas);
    if(best<Math.abs(out-aim)-.413)choice(deltas.indexOf(best));
  },
  "turbine-gate": (s,{i,move,tap,hold},h)=>{
    if(i.held)return hold(false);
    if(h.cue.startsWith("탭"))return tap();
    const err=Number(h.reading.split(" ")[1])-s.gate;
    if(Math.abs(err)>2)move(.5+err/111,.5);
  },
  "flood-bag": (s,{i,tap,move,hold})=>{
    const x=j=>.05+(j+.5)*.9/12;
    if(s.leaks.length){
      if(i.held)hold(false);
      else tap(x(s.leaks[0].j),.514);
    }else if(s.wall[s.weak]>=8)hold(false);
    else if((!i.held||s.selected!==s.weak)&&s.cooldown<.137)move(x(s.weak),.521);
  },
  "coffer-pump": (s,{i,hold,tap})=>{
    const j=s.leaks.findIndex(a=>a>.294);
    const n=s.seals.findIndex((ok,p)=>!ok&&s.water<=[.424,.298,.167][p]);
    if(j>=0||n>=0){
      if(i.held)return hold(false);
      if(j>=0)return tap(.23+.27*j,.401);
      return tap(.261+.239*n,.608);
    }
    hold(!s.lock&&(i.held?s.heat<.827:s.heat<.48),.514,.72);
  },
  "canal-lock": (s,{hold,choice,i},h)=>{
    if(s.trip)return hold(s.trip>=1.2,.5,.5,2);
    if(i.held&&i.choice===2)return hold(false);
    const diff=s.levels[s.done+1]-s.levels[s.done];
    if(s.back)return choice(2);
    if(h.hot){if(i.held)hold(false);else choice(2);}
    else hold(true,.5,.5,diff>0?1:0);
  },
  "draw-bridge": (s,{hold,i,tap})=>{
    if(s.locked)return;
    if(s.carts<s.ships){
      if(i.held)return hold(false);
      if(s.leaf<.05)tap();
    }else if(i.held&&s.leaf<.949&&s.stress>.67&&s.rate>.315)hold(false);
    else hold(true);
  },
  "capstan-warp": (s,{i,move,tap,hold},h)=>{
    if(s.block)return;
    if(h.hot&&s.tension>h.gauge[1]+.076){
      hold(false);tap();return;
    }
    const a=s.elapsed*2.574;
    const x=.5+.311*Math.cos(a),y=.5+.144*Math.sin(a);
    if(!i.held)hold(true,x,y);else move(x,y);
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
