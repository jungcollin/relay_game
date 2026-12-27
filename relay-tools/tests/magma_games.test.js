const { checkStages } = require("./stage_inputs");

const drivers = {
  "magma-skip": (s,{tap},h)=>{
    const a=require("../../community-stages/magma-skip/game").age(s,s.done+1);
    if(!s.hop&&a>.213)tap(h.cue.includes("왼쪽")?.32:.68,.49);
  },
  "lava-tube": (s,{i,move})=>{
    const {pools,centre,vents}=require("../../community-stages/lava-tube/game");
    const gap=pools[s.passed],aim=gap&&gap[0]-s.z<4.265?(gap[1]>0?-1.441:1.493):vents.find(p=>p[0]>s.z)?.[1]||0;
    const x=.5+Math.min(.32,Math.max(-.32,(centre(s.z+.793)+aim-s.x)*.348));
    const y=s.heat>.52||s.heat>.28&&i.y>.6?.698:.382;
    if(!i.held||Math.abs(x-i.x)>.042||y!==i.y)move(x,y);
  },
  "ash-ridge": (s,{i,move,tap,hold})=>{
    const {hearths,vents,roofs}=require("../../community-stages/ash-ridge/game");
    const edge=roofs[s.roof][1]-s.z,vent=vents[s.ash],item=hearths[s.done];
    if(!s.skipping&&s.roof<4&&edge<1.871){
      hold(false);tap(.5,.5);return;
    }
    const near=vent&&vent[0]-s.z<6.487&&vent[0]<item[0];
    const x=near?(vent[1]>.5?-1.641:1.621):item[1];
    if(Math.abs(s.aim-x)>.016)move(.5+x/7.414,.463);
  },
  "magma-gondola": (s,{i,move,tap,hold},h)=>{
    if(h.cue.includes("절단")){
      hold(false);tap(.704,.419);return;
    }
    const aim=-(s.tilt*1.37+s.spin*.703);
    if(Math.abs(aim)<.242)hold(false);
    else{
      const x=.5+Math.min(.361,Math.max(-.361,aim*.346));
      if(!i.held||Math.abs(i.x-x)>.057)move(x,.551);
    }
  },
  "ember-raft": (s,{move})=>{
    const {gates,ore}=require("../../community-stages/ember-raft/game");
    const g=gates[s.done],item=ore[s.gem],x=item&&item[1]<g[1]?item[0]:g[0];
    if(Math.abs(x-s.aim)>.027)move(.5+x/12.679,.627);
  },
  "ember-walk": (s,{hold,tap,move})=>{
    const {size,path}=require("../../community-stages/ember-walk/game");
    const edge=size*(s.done+1)-s.z;
    if(!s.air&&path[s.done+1]==="AAA"&&edge<1.316){
      hold(false);tap();return;
    }
    const goal=path[s.done+(edge<.36||s.air?1:0)]||"GGG";
    if(goal[s.aim]!=="G"&&goal.includes("G"))move(.554+(goal.indexOf("G")-1)*.326,.64);
  },
  "drum-geyser": (s,{tap})=>{
    if(s.left< -s.vent*.342)tap(s.drum%2?.717:.283,s.drum<2?.424:.588);
  },
  "mine-cart": (s,{tap})=>{
    if(!s.lock&&!s.drop&&s.side!==s.nodes[s.n].gem)tap(.314,.653);
  },
  "quartz-tram": (s,{tap,hold},h)=>{
    if(h.cue.includes("탭해"))tap(.511,.66);
    else hold(h.metric==="숙인 정도",.35,.611);
  },
  "cave-survey": (s,{i,tap,hold,move})=>{
    const {sites}=require("../../community-stages/cave-survey/game");
    const [a,b]=sites[s.done+1];
    const dist=Math.hypot(a-s.x,b-s.z),near=dist<.691;
    const light=near||s.done!==0&&s.done!==2;
    if(tap&&s.lamp!==light){
      hold(false);tap(.44,.558);return;
    }
    if(near){
      if(i.drag)hold(false);
      hold(true,.538,.695);return;
    }
    if(i.held&&!i.drag)hold(false);
    const x=.5+(a-s.x)/dist*.222,y=.5-(b-s.z)/dist*.139;
    if(!i.drag||Math.hypot(i.x-x,i.y-y)>.011)move(x,y);
  },
  "mine-air": (s,{i,move,hold,tap},h)=>{
    if(h.cue.includes("탭해")){
      hold(false);tap(.722,.456);
    }else if(h.cue.includes("정지"))hold(false);
    else{
      const y=h.cue.includes("돌아")?.752:.217;
      if(!i.held||i.y!==y)move(.5,y);
    }
  },
  "quarry-block": (s,{i,move,hold})=>{
    const {pads}=require("../../community-stages/quarry-block/game");
    if(s.rest){hold(false);return;}
    const [x,z]=pads[s.done];
    if(!s.tx&&!s.tz){
      move(.5+x/10.18,.523-z/25.49);hold(false);return;
    }
    if(s.seat<0||s.sway>1.262||s.blocked){hold(false);return;}
    const brake=s.drop*s.drop/9.652+.128*s.drop;
    hold(s.h>brake||s.drop<.907,.5,.62);
  },
  "seismograph-pen": (s,{i,tap,hold,move})=>{
    if(s.spring<.281){hold(false);tap(.362,.722);return;}
    if(Math.abs(s.target-s.goal)>.072)move(.5+.098*(s.goal>.5?1:-1),.5+(.5-s.goal)/1.769);
  },
  "oil-derrick": (s,{i,hold,move})=>{
    if(Math.abs(s.aim-s.goal)>.062){
      hold(false);move(.413,.5+(s.goal-.5)/1.826);hold(false);return;
    }
    hold(s.mud<.484||i.held&&s.mud<.657,.5,.5,0);
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
