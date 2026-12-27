const { checkStages } = require("./stage_inputs");

const drivers = {
  "carding-mill": (s,a)=>{
    if(s.elapsed<.417)return;
    if(s.load<.219&&!s.stock){a.tap();return;}
    const delta=s.set-require("../../community-stages/carding-mill/game").need(s);
    if(Math.abs(delta)>.066){a.move(.5,.5+delta/2.542);a.hold(false);}
  },
  "loom-shuttle": (s,a)=>{
    if(!s.air&&!s.cooldown&&Math.abs(require("../../community-stages/loom-shuttle/game").beat(s)-.5)<.021)a.tap();
  },
  "silk-span": (s,a)=>{
    if(s.elapsed<.523)return;
    const [x,y]=require("../../community-stages/silk-span/game").next(s);
    if(!a.i.held)a.hold(true,.5,.547);
    const dx=x-s.aimX,dy=y-s.aimY;
    if(Math.hypot(dx,dy)>.098)a.move(a.i.x+Math.tanh(dx/1.3)*.042,a.i.y-Math.tanh(dy/1.2)*.042);
  },
  "silkworm-reel": (s,a)=>{
    if(s.elapsed<.427)return;
    const dx=require("../../community-stages/silkworm-reel/game").target(s)-s.set;
    if(s.temp<.425||a.i.held&&s.temp<.646&&s.stress<.345){a.hold(true);return;}
    a.hold(false);
    if(Math.abs(dx)>.046){a.move(.5+dx/1.38,.5);a.hold(false);}
  },
  "paper-screen": (s,a)=>{
    if(s.elapsed<.537||s.cooldown||s.elapsed<(a.i.wait||0))return;
    if(s.spot===4){
      if(a.i.drag){a.hold(false);return;}
      const goal=require("../../community-stages/paper-screen/game").tension(s);
      a.hold(s.stretch<goal-.019);return;
    }
    if(s.paste<.312){a.hold(false);a.choice(0);return;}
    const [x,y]=require("../../community-stages/paper-screen/game").dots[s.done][s.spot];
    a.move(.5+x/10.284,.5-y/22.256);
    a.i.wait=s.elapsed+.373;
  },
  "tatami-edge": (s,a)=>{
    if(s.elapsed<.545||s.cooldown){a.hold(false);return;}
    const game=require("../../community-stages/tatami-edge/game");
    if(!a.i.drag&&s.density<game.goal(s)+(a.i.held?.056:-.045)){a.hold(true);return;}
    if(a.i.held&&!a.i.drag){a.hold(false);return;}
    const [dx,dy]=game.dirs[s.edge];
    if(!a.i.held)a.hold(true,.5-.354*dx,.5-.175*dy);
    a.move(a.i.x+dx*.069,a.i.y+dy*.028);
  },
  "indigo-vat": (s,a)=>{
    if(s.elapsed<.42||s.cooldown||s.expose)return;
    a.hold(s.dip<require("../../community-stages/indigo-vat/game").goal(s)-.023);
  },
  "lacquer-layer": (s,a)=>{
    if(s.elapsed<.671||s.elapsed<(a.i.next||0))return;
    a.i.next=s.elapsed+.21;
    if(s.cooldown||s.dry){a.hold(false);a.i.row=0;}
    if(s.dust){a.hold(false);a.tap(.5+s.dust.x/10.691,.5+s.dust.y/23.136);return;}
    if(s.cooldown||s.dry)return;
    const row=a.i.row||0,x=.5-3.762/10.691,y=.5+(-1.99+row*1.331)/23.136;
    if(!a.i.held){a.hold(true,x,y);return;}
    const end=1-x;
    a.move(Math.min(end,a.i.x+.244),y);
    if(a.i.x>=end){a.hold(false);a.i.row=row+1;}
  },
  "ink-stick": (s,a)=>{
    if(s.elapsed<.435||s.elapsed<(a.i.delay||0))return;
    const game=require("../../community-stages/ink-stick/game");
    if(s.writing){
      if(s.lift){a.hold(false);return;}
      const [x,y]=game.strokes[s.done][s.knot];
      if(a.i.held)a.move(.5+x/11.225,.5+y/24.292);
      else a.hold(true,.5+x/11.225,.5+y/24.292);
      a.i.delay=s.elapsed+.236;
    }else if(game.ready(s))a.hold(false);
    else if(s.water<.147||game.density(s)>.739){a.hold(false);a.tap(.28,.5);}
    else{
      const u=s.angle+.583;
      const x=.5+(-2.791+1.173*Math.cos(u))/11.225,y=.5+1.173*Math.sin(u)/24.292;
      if(a.i.held)a.move(x,y);else a.hold(true,x,y);
    }
  },
  "printing-press": (s,a)=>{
    if(!s.sheet&&s.cycle>.626&&s.cycle<.708){a.tap();return;}
    const dx=s.magenta-s.cyan;
    if(Math.abs(dx)>.172){a.move(.5+dx/10,.5);a.hold(false);}
  },
  "incense-coil": (s,a)=>{
    if(s.due>1.416||s.due<.406)return;
    a.move(.5+.341*Math.cos(s.wind),.5+.1576*Math.sin(s.wind));
    a.hold(false);
  },
  "lantern-oil": (s,a)=>{
    const j=[1,0,2].find(n=>s.fill[n]<1);
    if(s.fill[j]>.905&&s.flow.length){a.hold(false);return;}
    const x=3.118*(j-1)-.381*Math.sin(2.298*(s.elapsed+.411));
    a.move(.5+x/13.222,Math.abs(s.x-x)<.361?.752:.365);
  },
  "drum-skin": (s,a)=>{
    const j=s.done,k=j*Math.PI/2;
    const at=r=>[.5+r*Math.sin(k)/11.78,.5-r*Math.cos(k)/25.492];
    const target=[.5,.58,.66,.54][j];
    const t=s.elapsed-j*2.6;
    if(t<.664)return;
    if(t<1.923){
      if(!a.i.held)a.hold(true,...at(3.11));
      else a.move(...at(3.11+(target-s.start)/.323-.291*(1.923-t)));
    }else if(a.i.held)a.hold(false);
    else if(t>2.266)a.tap(...at(3.24));
  },
  "stained-came": (s,a)=>{
    if(s.noticeTime>0&&!s.set)return;
    if(s.set){
      if(s.heat>=.595)a.hold(false);
      else a.hold(true);
      return;
    }
    const [x,y]=require("../../community-stages/stained-came/game").places[s.done];
    if(!a.i.held)a.hold(true,.831,.559);
    else{
      const u=Math.min(1,a.i.hold*1.11);
      a.move(.5+(4.438*(1-u)+x*u)/13.42,.5-(-1.721*(1-u)+y*u)/29.042);
    }
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
