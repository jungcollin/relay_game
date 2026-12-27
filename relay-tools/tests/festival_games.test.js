const { checkStages } = require("./stage_inputs");

const drivers = {
  "claw-machine": (s,a)=>{
    const aim=require("../../community-stages/claw-machine/game").prizes[[1,3,5,6][s.done]];
    if(s.action==="move"&&s.rail>aim-.532)a.tap();
    else if(s.action==="brake"&&s.age>.071&&(Math.abs(s.x-aim)<.159||s.age>.561))a.tap();
  },
  "daruma-strike": (s,a)=>{
    if(!s.hit&&!s.fall&&s.energy<.531&&Math.abs(require("../../community-stages/daruma-strike/game").aim(s))<.118)a.tap();
  },
  "kendama-master": (s,a)=>{
    if(s.action==="ready"||s.action==="toss"&&s.vy<0&&s.y<1.358)a.tap();
  },
  "pinball-flipper": (s,a)=>{
    if(s.y<-2.935&&s.vy<0&&!s.waiting&&!s.returning)a.tap(s.x<0?.22:.78,.78);
  },
  "sushi-conveyor": (s,a)=>{
    if(s.dishes.some(q=>!q.gone&&q.type===s.wanted&&Math.abs(q.x)<.692))a.tap(.5,.531);
  },
  "grill-master": (s,a)=>{
    if(s.elapsed<.057){a.move(.677,.544);return;}
    a.hold(false);
    for(const [j,q] of s.sticks.entries())if(!q.away&&!q.flip&&q.faces[q.side]>.853){
      a.tap(.5+(j-1)*.267,.488);
      return;
    }
  },
  "espresso-puck": (s,a,h)=>{
    if(s.action==="tamp")a.hold(s.tamp<(h.gauge[1]+h.gauge[2])*.5);
    else if(s.action==="flow"&&s.amount>=h.gauge[1]+.016)a.tap();
  },
  "tandoor-wall": (s,a,h)=>{
    if(s.action==="heat"){
      if(s.wall<.731||a.i.held&&a.i.hold<.347)a.hold(true);
      else if(a.i.held)a.hold(false);
      else a.tap();
    }else if(s.action==="bake"){
      if(s.cook>=(h.gauge[1]+h.gauge[2])*.5-.025){
        a.hold(false);a.tap();
      }else if(s.cook<.346)a.hold(true);
      else if(a.i.hold>.225)a.hold(false);
    }else a.hold(false);
  },
  "glass-arrow": (s,a)=>{
    if(s.action!=="aim")return;
    if(s.age<.353)return;
    if(!a.i.held){a.hold(true,.5,.618);return;}
    if(s.age<1.543){
      const t=s.elapsed+1.601-s.age;
      const h=require("../../community-stages/glass-arrow/game").goal(s.done,t+.693);
      const dx=h.x-require("../../community-stages/glass-arrow/game").wind(s.done,t+.231)*.5*.693**2;
      const p=Math.min(1,(s.age-.361)/.815);
      a.move(.5+(dx-s.baseX)*p/9.72,.618-(h.y-s.baseY)*p/9.72);
    }else a.hold(false);
  },
  "rune-stamp": (s,a)=>{
    const p=s.plates.find(q=>q.mark<0);
    if(p&&!s.hit&&Math.abs(p.x)<.23)a.choice(p.id);
  },
  "sieve-gem": (s,a)=>{
    if(s.refill){a.hold(false);return;}
    if(s.sand>=.146){
      a.move(.5+.116*Math.sin(9.346*s.elapsed),.5);
    }else if(a.i.held){
      a.move(Math.min(.725,a.i.x+.054),Math.min(.693,a.i.y+.041));
    }
  },
  "tomb-seal": (s,a)=>{
    const point=(n,v)=>{
      const r=[1.486,2.597,3.701][n];
      return [.5+Math.sin(v)*r/9.798,.5-Math.cos(v)*r/21.204];
    };
    if(s.lock){a.hold(false);return;}
    if(a.i.held){
      const n=s.grip;
      if(n<0){a.hold(false);return;}
      const e=s.angles[n]+s.goal*Math.PI/3,delta=Math.atan2(Math.sin(e),Math.cos(e));
      if(Math.abs(delta)<.089)a.hold(false);
      else a.move(...point(n,s.angle-Math.max(-.36,Math.min(.36,delta))));
    }else{
      const j=s.angles.findIndex(r=>Math.abs(Math.sin((r+s.goal*Math.PI/3)/2))>.081);
      if(j>=0)a.hold(true,...point(j,.872));
    }
  },
  "tessera-fall": (s,a)=>{
    if(s.id<0){a.hold(false);return;}
    const x=.5+(s.id%4-1.5)*2.06/10.432;
    const y=.5-(Math.floor(s.id/4)*1.934-2.472)/22.576;
    if(!a.i.held)a.hold(true,.5,.5);
    else if(s.tray!==s.id)a.move(x,y);
  },
  "crystal-chime": (s,a)=>{
    if(s.lane>=0&&s.age>0.369)a.tap(.5+(s.lane-2)/5.854,.484);
  },
  "harp-gale": (s,a)=>{
    if(s.lane>=0&&s.age>0.5489999999999999)a.tap(.5+(s.lane-2)/7.135,.484);
  },
  "tempo-conductor": (s,a)=>{
    const notes=require("../../community-stages/tempo-conductor/game").notes;
    if(a.i.held&&(s.heldAt<0||s.elapsed>=notes[s.now].end-.081))a.hold(false);
    const q=notes[s.now];
    if(!q||a.i.held||s.elapsed<q.time-.049)return;
    if(q.end>q.time)a.hold(true);
    else a.tap();
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
