const { checkStages } = require("./stage_inputs");

const drivers = {
  "javelin-plant": (s,{hold,move,i})=>{
    if(s.phaseName==="run")hold(s.x<-2.732+s.done*.293);
    else if(s.phaseName==="block"){
      if(s.timer>3.125)return;
      if(i.held)hold(false);
      else move(.535,.5-(23+s.done*2.42)/137);
    }
  },
  "triple-jump": (s,{hold,tap})=>{
    if(!s.leg){hold(s.x<-2.23+.147*s.done);return;}
    if(s.leg<3&&!s.ready&&s.launch+s.dy<.792)tap();
  },
  "pole-vault": (s,{hold,move,i})=>{
    if(s.phaseName==="run")hold(s.x<-4.78);
    else if(s.plant&&s.swing>.139&&s.swing<.57){
      if(!i.held||i.y>.25)move(.5,.5-Math.min(.282,(s.swing-.131)*.881));
    }else hold(false);
  },
  "shot-put": (s,{hold,i,tap,move})=>{
    if(s.phaseName==="load"){
      if(!i.held)move(.25,.54);
      else if(s.load>.978)move(.761,.501);
    }else if(s.phaseName==="glide"&&s.x>-.066){hold(false);tap();}
    else if(s.phaseName==="put"&&!i.held)move(.251,.50);
    else if(s.reverse>.899)hold(false);
  },
  "hammer-spin": (s,{hold,tap,move,i})=>{
    if(s.phaseName!=="spin")return;
    const game=require("../../community-stages/hammer-spin/game");
    if(s.turns<game.goal(s)){
      const a=i.held?s.last+.468:0,x=.5+.277*Math.cos(a),y=.5+.147*Math.sin(a);
      if(!i.held)hold(true,x,y);
      else move(x,y);
    }else if(i.held)hold(false);
    else if(Math.abs(game.aim(s))<.129)tap();
  },
  "springboard": (s,{hold,tap,i,move})=>{
    if(s.phaseName==="approach"&&s.x>-1.576)tap();
    if(s.phaseName==="hurdle"||s.phaseName==="press")hold(s.charge<.673);
    if(s.phaseName==="air"&&s.flight>.132){
      if(Math.abs(s.error)>8){
        const y=.50+Math.sign(s.error)*Math.min(.141,Math.abs(s.error)*.003);
        if(!i.held||Math.abs(i.y-y)>.028)move(.54,y);
      }else hold(false);
    }
    if(s.phaseName==="water")hold(false);
  },
  "fencing-lunge": (s,{i,hold,move,tap})=>{
    const game=require("../../community-stages/fencing-lunge/game");
    if(s.attack||s.retreat){hold(false);return;}
    if(s.open){hold(true);return;}
    const gap=game.gap(s);
    if(game.moment(s)&&Math.abs(gap-1.76)<.122){
      hold(false);tap();
    }else{
      const x=.5+Math.min(.16,Math.max(-.16,(gap-1.76)*.465));
      if(!i.held||Math.abs(i.x-x)>.038)move(x,.53);
    }
  },
  "ping-pong": (s,{i,move})=>{
    const x=.5+s.end/2.044;
    if(s.incoming&&(!i.held||Math.abs(i.x-x)>.025))move(x,.739);
  },
  "curling-stone": (s,{move,hold,i})=>{
    if(s.phaseName==="slide"&&s.done===0)return hold(s.broom>1.96);
    if(s.phaseName!=="aim")return;
    if(!i.held){
      const [x,y]=[[.551,.614],[.431,.677],[.597,.699]][s.done];
      move(x,y);
    }else hold(false);
  },
  "pool-bank": (s,{hold,i,move})=>{
    if(s.phaseName!=="aim")return;
    const [x,y]=[[.673,.649],[.357,.636],[.713,.718],[.395,.737],[.356,.741]][s.done];
    if(!i.held)move(.515,.57);
    else if(i.hold<.62){if(i.y!==y)move(x,y);}
    else hold(false);
  },
  "keirin-draft": (s,{i,hold,move})=>{
    const lane=s.z<271?s.pack[0].x:2.477;
    if(s.z>=314){
      if(i.drag)hold(false);else hold(true);
    }else if(Math.abs(lane-s.x)>.153){
      const x=.5+Math.sign(lane-s.x)*Math.min(.22,.332*Math.abs(lane-s.x));
      if(!i.held||Math.abs(i.x-x)>.04)move(x,.611);
    }else hold(false);
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
