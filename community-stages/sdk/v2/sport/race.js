"use strict";

const Race = (() => {
  const dt=1/120;
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function create(track) {
    return Object.assign({mode:"menu",elapsed:0,z:0,x:0,y:0,vx:0,lean:0,points:0,flash:0,
      sound:"",feedback:"",reason:""},track.initial());
  }
  function steer(s,i,track) {
    if(i.target==null)return i.right-i.left;
    const x=s.phase==="flight"?s.balance:s.x;
    const rate=s.phase==="flight"?4:track.sport==="luge"?2:1.1;
    return clamp((i.target-x)*rate,-1,1);
  }
  function tick(track,s,input) {
    if(s.mode!=="running")return;
    s.elapsed+=dt;
    s.flash=Math.max(0,s.flash-dt);
    input.axis=steer(s,input,track);
    track.step(s,dt,input);
    input.pressed=input.released=false;
    if(s.reason) s.mode="failed";
    if(s.mode==="failed")s.sound="crash";
    if(s.mode==="cleared")s.sound="finish";
  }
  return {create,tick,dt,clamp};
})();
if(typeof module!=="undefined") module.exports=Race;

function raceScreen(track,meta,makeView) {
  const {clamp,create,dt,tick}=Race;
  const $=id=>document.getElementById(id);
  const stage=$("stage"), canvas=$("game"), action=$("action");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const context=RelayRuntime.readContext(meta.id);
  const lesson=stageLesson(stage,start);
  const score=new Intl.NumberFormat("ko-KR");
  const seconds=new Intl.NumberFormat("ko-KR",{minimumFractionDigits:2,maximumFractionDigits:2});
  const jump=track.sport==="jump";
  const fresh=()=>({left:false,right:false,held:false,pressed:false,released:false,target:null});
  let input=fresh(),finger=null,button=null;
  let state=create(track);
  let view,webgl=false;
  let now=0,endTime=0,last=0,debt=0;
  let audio;
  function sound(kind) {
    if(lesson.demo||!audio||audio.state!=="running")return;
    const [start,finish,length]={
      pass:[420,850,.12],jump:[315,705,.16],crash:[174,27,.44],miss:[230,62,.24],finish:[440,1150,.3],
    }[kind];
    const node=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
    node.type=kind==="crash"?"sawtooth":"triangle";
    node.frequency.setValueAtTime(start,t);
    node.frequency.exponentialRampToValueAtTime(finish,t+length);
    gain.gain.setValueAtTime(.044,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+length);
    node.connect(gain).connect(audio.destination);
    node.start(t);node.stop(t+length);
  }
  function reset(){
    finger=button=null;
    input=fresh();
    action.classList.remove("down");
  }
  function press(down) {
    if(down===input.held)return;
    input.held=down;
    if(down)input.pressed=true; else input.released=true;
    action.classList.toggle("down",down);
  }
  function start(event,kind=lesson.mode) {
    if(state.mode==="running"&&lesson.mode==="play")return;
    lesson.open(kind);
    reset();
    state=create(track);
    state.mode="running";
    endTime=last=debt=0;
    stage.dataset.mode="running";
    $("menu").hidden=$("result").hidden=true;
    $("hud").hidden=false;
    stage.classList.toggle("pointer",!!(event?.detail || event?.pointerType));
    if(lesson.demo){draw();return;}
    canvas.focus({preventScroll:true});
    try {
      const AC=window.AudioContext||window.webkitAudioContext;
      if(AC) {
        audio ||= new AC();
        if(audio.state==="suspended")audio.resume().catch(()=>{});
      }
    } catch { /* Optional device audio */ }
    draw();
  }
  function finish(){
    reset();
    const win=state.mode==="cleared";
    stage.dataset.mode=state.mode;
    $("hud").hidden=true;
    $("result").hidden=false;
    $("headline").textContent=win?meta.win:state.reason;
    $("explain").textContent=win?track.summary(state):meta.tip;
    $("stats").textContent=seconds.format(state.elapsed)+"초　"+score.format(state.points)+"점";
    $("again").focus({preventScroll:true});
    if(lesson.mode!=="play")return;
    const result={stageId:meta.id,stageTitle:meta.title,durationSec:+state.elapsed.toFixed(2),hasResultScreen:true};
    if(win)RelayStageHost.onStageCleared({...result,clearCountAfter:context.clearCount+1});
    else RelayStageHost.onStageFailed({...result,reason:state.reason,tip:meta.tip});
  }
  function demonstrate([,value]){
    if(typeof value==="boolean"){
      press(value);
      if(value)lesson.mark(action);else lesson.release();
    }else{
      input.target=value;
      if(value==null)lesson.release();else lesson.steer(value,(jump?1:track.edge)*2.5,jump?state.balance:state.x);
    }
  }
  function step(t){
    if(lesson.demo){
      if(lesson.stopped)return;
      t*=.8;
    }
    now+=t;
    if(state.mode!=="running"){endTime+=t;return;}
    debt+=t;
    while(debt>=dt && state.mode==="running"&&!lesson.stopped){
      if(!lesson.demo||lesson.advance(demonstrate))tick(track,state,input);
      if(state.sound){sound(state.sound);state.sound="";}
      debt-=dt;
    }
    if(state.mode!=="running")finish();
  }
  function text(id,value) {
    const node=$(id);
    if(node.textContent!==String(value))node.textContent=value;
  }
  function draw() {
    view.render(state,now,endTime);
    if(state.mode!=="running")return;
    lesson.draw();
    const h=track.hud(state);
    text("value",h.value);
    text("unit",h.unit);
    text("speed",Math.round(state.speed*3.6));
    text("status",h.status);
    text("points",score.format(state.points));
    text("prompt",h.cue);
    $("prompt").classList.toggle("alert",!!h.danger);
    text("feedback",state.flash>0?state.feedback:"");
    text("action",h.button);
    action.hidden=jump && (state.phase==="flight"||state.phase==="coast");
    const progress=jump?((state.round-1)+state.z/track.goal)/3:state.z/track.goal;
    $("progress").style.transform="scaleX("+clamp(progress,0,1)+")";
    const gauge=$("balance");
    gauge.hidden=!h.gauge;
    if(h.gauge){
      const g=h.gauge;
      $("window").style.left=(g.center-g.radius)*100+"%";
      $("window").style.width=g.radius*200+"%";
      $("pin").style.left=clamp(g.value,0,1)*100+"%";
    }
  }
  function frame(timestamp){
    const t=last?clamp((timestamp-last)*.001,0,.1):0;
    last=timestamp;
    if(!document.hidden&&!lesson.stopped&&(state.mode==="running"||endTime<.7||(state.mode==="menu"&&!reduced))){
      step(t);draw();
    }
    requestAnimationFrame(frame);
  }
  function difficultyAt(t){
    const difficulty=clamp(t/meta.estimatedSeconds,0,1);
    return {difficulty,phase:Math.min(3,Math.floor(difficulty*3)+1)};
  }
  function snapshot(){
    const s=state;
    return JSON.stringify({
      ...s,webgl,lesson:lesson.mode,...difficultyAt(s.elapsed),phase:s.phase||difficultyAt(s.elapsed).phase,
      goal:track.goal,cue:track.hud(s).cue,nextGate:track.gates?.[s.next],nextTrees:track.trees?.[s.next],
      player:{x:s.x,y:s.y,z:s.z},coordinate_system:"x right, y up, z downhill (m)",
    },(_key,val)=>typeof val==="number"?Number(val.toFixed(3)):val);
  }
  function force(win) {
    if(state.mode!=="running")start();
    state.mode=win?"cleared":"failed";
    if(!win) state.reason=meta.failCondition;
    finish();draw();
  }
  function grab(event) {
    if(event.isTrusted&&event.target.setPointerCapture)event.target.setPointerCapture(event.pointerId);
  }
  function down(event) {
    if(lesson.demo)return;
    event.preventDefault();
    if(state.mode!=="running"){start(event);return;}
    if(finger)return;
    grab(event);
    const pos=event.clientX;
    finger={id:event.pointerId,x:pos,y:event.clientY,origin:jump?state.balance:state.x,dragged:false};
    if(jump)press(true);
    if(track.sport==="slalom"){
      input.left=pos<canvas.clientWidth/2;
      input.right=!input.left;
    }
  }
  function move(event) {
    if(!finger||event.pointerId!==finger.id)return;
    const dx=event.clientX-finger.x;
    if(track.sport==="luge"&&button==null)press(event.clientY-finger.y>Math.min(42,canvas.clientHeight*.13));
    if(Math.abs(dx)<5&&!finger.dragged)return;
    finger.dragged=true;
    const bound=jump?1:track.edge;
    input.target=clamp(finger.origin+dx*(bound*2.5)/Math.min(480,canvas.clientWidth),-bound,bound);
  }
  function up(event) {
    if(event.pointerId===button){button=null;press(false);}
    if(finger && event.pointerId===finger.id){
      finger=null;
      input.target=null;
      input.left=input.right=false;
      if(jump||(track.sport==="luge"&&button==null))press(false);
    }
  }
  function key(event) {
    if(event.altKey||event.ctrlKey||event.metaKey||lesson.demo||event.target.closest?.("#lesson,.watch"))return;
    const code=event.code;
    const down=event.type==="keydown";
    stage.classList.remove("pointer");
    if(down&&state.mode!=="running"&&(code==="Space"||code==="Enter")){
      if(event.target.closest?.("a,button"))return;
      event.preventDefault();
      if(!event.repeat)start(event);
      return;
    }
    if(state.mode!=="running")return;
    if(code==="ArrowLeft"||code==="KeyA")input.left=down;
    else if(code==="ArrowRight"||code==="KeyD")input.right=down;
    else if(["ArrowDown","Space","KeyS","ShiftLeft","ShiftRight"].includes(code)){
      if(!event.repeat) {
        if(jump&&code==="Space"&&input.held&&down)input.pressed=true;
        else press(down);
      }
    }else if(code==="Enter"&&event.target===action)press(down);
    else return;
    event.preventDefault();
  }
  function ready(){
    view.resize();
    draw();
    $("go").disabled=false;
    $("go").addEventListener("click",start);
    let retryPressed=false;
    window.addEventListener("pointerdown",e=>{retryPressed=$("again").contains(e.target);},true);
    $("again").addEventListener("click",e=>{if(!e.detail||retryPressed)start(e);retryPressed=false;});
    action.addEventListener("pointerdown",event=>{
      event.preventDefault();grab(event);button=event.pointerId;press(true);
    });
    canvas.addEventListener("pointermove",move);
    for(const el of [canvas,action])for(const type of ["pointerup","pointercancel","lostpointercapture"])el.addEventListener(type,up);
    window.addEventListener("keydown",key);
    window.addEventListener("keyup",key);
    window.addEventListener("blur",()=>{if(!lesson.demo)reset();});
    document.addEventListener("visibilitychange",()=>{last=0;if(!lesson.demo)reset();});
    window.addEventListener("resize",()=>{view.resize();draw();});
    window.relayStageMeta=meta;
    window.relayStageResult={get status(){return state.mode;}};
    window.render_game_to_text=snapshot;
    window.advanceTime=ms=>{step(Math.max(0,Number(ms)||0)/1000);draw();return snapshot();};
    window.relayStageDebug={forceClear:()=>force(true),forceFail:()=>force(false),difficultyAt};
    RelayStageHost.onStageReady(meta);
    requestAnimationFrame(frame);
  }
  try {
    if(canvas.getContext("webgl2",{antialias:true})||canvas.getContext("webgl",{antialias:true})) {
      view=makeView(canvas,track,reduced);
      webgl=true;
    }
  }catch(err){console.warn("3D 초기화 실패",err);}
  if(!view)view=flatSlope(canvas,track);
  view.loaded.catch(error=>{
    console.warn("배경을 불러오지 못했습니다.",error);
    if(webgl){view=flatSlope(canvas,track);webgl=false;}
  }).then(ready);
  return event=>{if(!$("go").disabled)down(event);};
}
