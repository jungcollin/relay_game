"use strict";

function soundtrack(view,url){
  // A sandboxed relay has an opaque origin. Stream the stage-local MP3 directly.
  const song=new Audio(url);
  song.volume=.57;song.preload="auto";
  let active=false,stalled=0;
  const play=()=>{song.play().catch(()=>{});};
  document.addEventListener("visibilitychange",()=>{
    if(!active)return;
    if(document.hidden)song.pause();else play();
  });
  const render=view.render;
  view.stop=()=>{active=false;song.pause();};
  view.reset=()=>{
    song.currentTime=0;stalled=0;active=true;play();
  };
  // The local server cannot seek through an MP3. Follow the playback clock
  // across dropped frames and fall back to visual cues if playback stops.
  view.delta=(elapsed,frame)=>{
    if(!active||song.error||song.ended)return frame;
    const delta=song.currentTime-elapsed;
    if(!song.paused&&delta>0){stalled=0;return delta;}
    stalled+=frame;
    if(stalled<1.5)return 0;
    active=false;song.pause();
    return frame;
  };
  view.render=(s,t,i,ending)=>{
    if(active&&s.mode!=="running")view.stop();
    render(s,t,i,ending);
  };
  return view;
}

function musicStage(canvas,game,reduced){
  return soundtrack(makeSky(canvas,game,reduced),game.song);
}
musicStage.flat=(canvas,game)=>soundtrack(makeSky.flat(canvas,game),game.song);
