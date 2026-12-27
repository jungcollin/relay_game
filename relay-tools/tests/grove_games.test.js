const { checkStages } = require("./stage_inputs");

const drivers = {
  "moss-climb": (s,a)=>{
    if(!s.mantle&&!s.move&&s.age>require("../../community-stages/moss-climb/game").wait(s)+.382*(.841-.053*s.done))a.tap();
  },
  "vine-switch": (s,a)=>{
    if(s.done<6&&!s.jump&&require("../../community-stages/vine-switch/game").gap(s)<.64-s.done*.031)a.tap();
  },
  "moth-lamp": (s,a)=>{
    const q=s.moths.find(p=>!p.safe);
    const flock=s.moths.filter(p=>p.flock===q.flock);
    const ready=flock.every(p=>p.following);
    if(ready!==s.dim){
      if(a.i.held)a.hold(false);
      a.tap();return;
    }
    const [x,y]=ready?[0,3.849]:require("../../community-stages/moth-lamp/game").roosts[q.flock];
    if(!a.i.held||Math.abs(s.tx-x)>.3)a.move(.5+x/13.567,.5-y/29.361);
  },
  "firefly-well": (s,a)=>{
    if(s.elapsed<.258||s.gust)return;
    const q=s.flies.find(p=>!p.home);
    const [x,z]=require("../../community-stages/firefly-well/game").nests[q.nest];
    const back=s.flies.every(p=>p.nest!==q.nest||p.caught||p.home);
    const dist=Math.hypot(x,z);
    const r=back?Math.max(0,(s.x*x+s.z*z)/dist-.493)/dist:1;
    a.move(.5+x*r/13.9,.5+z*r/28.077);
  },
  "moonlight-greenhouse": (s,a)=>{
    const game=require("../../community-stages/moonlight-greenhouse/game");
    const moves=[[0,0],[0,-3],[2,1],[2,2],[2,-4],[3,3],[3,-2],[1,4]];
    const n=Math.trunc(s.elapsed/1.48);
    if(n>=moves.length)return;
    const [j,id]=moves[n],p=game.mirrors[j],q=id<0?game.mirrors[-1-id]:game.buds[id];
    const at=([x,y])=>[.5+x/14.09,.5-y/30.497];
    const t=s.elapsed-1.48*n;
    if(t<.177)a.hold(true,...at(p));
    else if(a.i.held&&t<.442)a.move(...at(q));
    else a.hold(false);
  },
  "spore-vault": (s,a)=>{
    if(s.elapsed<.42)return;
    const targets=require("../../community-stages/spore-vault/game").pots;
    const j=[1,5,3,4,0,2].find(j=>!s.buds[j]);
    const dx=targets[j][0]-s.x,dz=targets[j][1]-s.z,d=Math.hypot(dx,dz);
    if(s.dash>0)return;
    if(s.gather===j){a.hold(false);return;}
    if(!s.cooldown&&d>3.644&&s.fx*dx+s.fz*dz>d*.987){a.hold(false);a.tap();return;}
    a.move(.5+dx/d*.264,.5+dz/d*.122);
  },
  "mushroom-cap": (s,a)=>{
    const cap=require("../../community-stages/mushroom-cap/game").caps[s.row+1];
    if(s.drop||!cap)return;
    if(cap.kind==="high"&&s.boost<0&&s.u<.34){a.hold(false);a.tap();return;}
    const dx=cap.x-s.x-s.vx*.077;
    if(Math.abs(dx)<.18)a.hold(false);
    else a.move(.5+Math.max(-.296,Math.min(.296,dx*.329)),.512);
  },
  "scarab-roll": (s,a)=>{
    if(s.elapsed<.4||s.failTime||s.push>0)return;
    const next=require("../../community-stages/scarab-roll/game").mid(Math.min(32.45,s.z+1.622));
    const dx=Math.max(-.18,Math.min(.18,(next-s.x)*.138-s.vx*.05));
    if(s.speed<2.164||Math.abs(dx)>.094){
      a.hold(true,.5,.67);a.move(.5+dx,s.speed<2.164?.443:.668);a.hold(false);
    }
  },
  "spider-silk": (s,a)=>{
    if(s.snapped)return;
    const [x,z]=require("../../community-stages/spider-silk/game").pearls[s.done]||[0,0];
    const dx=x-s.x,dz=z-s.z,d=Math.max(1.18,Math.hypot(dx,dz));
    if(s.vib>.685||s.warning||s.gust||(s.braced&&s.vib>.042)){a.move(.5,.5);return;}
    a.move(.5+dx/d*.173,.5-dz/d*.101);
  },
  "resin-catch": (s,a)=>{
    const x=(s.queue[s.drop]-1.5)*1.6;
    if(s.age>.371&&Math.abs(s.target-x)>.22)a.move(.5+x/7.58,.713);
  },
  "seed-cannon": (s,a)=>{
    if(s.fire||s.cooldown||s.age<.34)return;
    if(a.i.held){a.hold(false);return;}
    const {terraces,bed}=require("../../community-stages/seed-cannon/game");
    const t=1.214;
    const u=(bed(s.done,s.elapsed+t+.22)+4.346)/t,v=terraces[s.done]/t+t*8.4;
    a.move(.5+(Math.hypot(u,v)-s.power)/10.85,.5-(Math.atan2(v,u)-s.pitch)/2.214);
  },
  "smoke-beacon": (s,a)=>{a.hold(s.send&&(s.age<0||s.index%2===1));},
  "torch-relay": (s,a)=>{
    if(s.gust||s.warning){if(!s.shelter)a.move(.5,.5);return;}
    if(s.transfer||s.done>=4){a.hold(false);return;}
    const d=s.done%2?-1:1;
    if(s.x*d<1.768){if(!a.i.held||(a.i.x-.5)*d<.052)a.move(.5+.203*d,.5);}
    else a.hold(false);
  },
  "wind-lantern": (s,a)=>{
    if(s.warning||s.gust){
      if(!a.i.held||(a.i.x-.5)*s.side<0)a.move(.5+s.side*.214,.56);
    }else a.hold(false);
  },
  "tailwind-guide": (s,a)=>{
    if(s.flying||s.cooldown||s.landed)return;
    const turns=[[2,2,2,5,11],[15,17,18,11],[30,30,32,32,33,33,33]];
    const j=turns[s.done][s.turns];
    if(j==null){a.choice(0);return;}
    const [x,y]=require("../../community-stages/tailwind-guide/game").xy(s,j);
    a.tap(.5+x/7.89,.5-y/17.074);
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
