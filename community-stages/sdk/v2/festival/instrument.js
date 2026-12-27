"use strict";

function touchInstrument({notes,strings,limit,mark,tip}){
  const {clamp,tell,fail,win}=typeof module==="undefined"?Stage:require("../play");
  const hotkeys={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4};
  function init(seed=Math.floor(Math.random()*4294967296)){
    return {seed,lane:-1,last:-1,focus:2,gap:.863,age:0,decay:[0,0,0,0,0],struck:-1,
      perfect:0,streak:0,best:0,closing:false};
  }
  function step(s,i,dt){
    for(let j=0;j<5;j++)s.decay[j]=Math.max(0,s.decay[j]-dt*1.861);
    if(s.closing){
      if(s.noticeTime<=0)win(s);
      return;
    }
    if(s.gap){
      s.gap=Math.max(0,s.gap-dt);
      if(s.gap)return;
      s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
      s.lane=(s.last+1+Math.floor(s.seed/4294967296*(s.last<0?5:4)))%5;
      s.last=s.lane;s.age=0;
    }
    s.age+=dt;
    const window=(strings?1.28:1.15)-clamp(s.elapsed/limit)*(strings?.52:.28);
    if(s.age>=mark+window){
      s.lane=-1;s.gap=.463;s.streak=0;
    }
  }
  function event(s,i,type){
    if(type==="key"&&i.ax){s.focus=clamp(s.focus+i.ax,0,4);return;}
    if(type!=="down"||s.cooldown||s.closing)return;
    const n=i.choice>=0?i.choice:i.key?s.focus:i.hit??clamp(Math.round((i.x-.5)*(strings?7.135:5.854))+2,0,4);
    if(n<0||n>4||!strings&&s.lane<0)return;
    s.focus=n;s.cooldown=.093;s.struck=n;
    if(n!==s.lane){
      s.decay[n]=.53;s.streak=0;s.miss++;
      if(s.miss===3)fail(s,strings?"세 번 다른 현을 뜯었어요":"세 번 엉뚱한 수정을 쳤어요");
      else tell(s,s.lane<0?"아직 바람이 안 왔어요":strings?"다른 현이에요":"다른 수정이에요","hit",.479);
      return;
    }
    s.decay[n]=1;s.streak++;s.best=Math.max(s.best,s.streak);
    const timing=Math.abs(s.age-mark),perfect=timing<.148;
    if(perfect)s.perfect++;
    s.done++;s.score+=Math.round(1192+41*s.streak-364*clamp(timing));
    tell(s,perfect?"공명!":s.streak+"연속",notes[n],.387);
    s.lane=-1;s.gap=.735-s.done*.023;
    if(s.done===8)s.closing=true;
  }
  function hud(s){
    return {label:"연주",count:s.done+" / 8",metric:"실수 "+s.miss+" / 3",reading:"공명 "+s.perfect+"회",
      gauge:[s.lane<0?0:s.age/(mark*2),.5-.074/mark,.5+.074/mark],hot:s.lane>=0&&Math.abs(s.age-mark)<.148,
      cue:s.closing?"마지막 울림":s.lane<0?tip:(s.lane+1)+(strings?"번 현":"번 수정")+" · 탭"};
  }
  return {init,step,event,hud,hotkeys,limit,summary:s=>"공명 "+s.perfect+"번 · 최대 "+s.best+"연속"};
}
if(typeof module!=="undefined")module.exports=touchInstrument;
