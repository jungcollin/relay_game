"use strict";

const Stage = (() => {
  const dt=1/120;
  const clamp=(v,min=0,max=1)=>Math.min(max,Math.max(min,v));
  const approach=(v,to,rate)=>v+(to-v)*Math.min(1,rate*dt);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const inside=(x,band)=>x>=band[0]&&x<=band[1];
  const round=x=>Math.round(x*1000)/1000;
  function create(game,seed) {
    return Object.assign({mode:"menu",elapsed:0,score:0,done:0,miss:0,preparing:!!game.prepare,
      cooldown:0,notice:"",noticeTime:0,feedback:"",reason:"",impact:0},game.init(seed));
  }
  function input() {
    return {x:.5,y:.5,dx:0,dy:0,startX:.5,startY:.5,ax:0,ay:0,drag:false,
      held:false,hold:0,choice:-1,hit:null};
  }
  function tell(s,message,effect="ok",seconds=.95) {
    s.notice=message;
    s.noticeTime=seconds;
    s.feedback=effect;
    s.impact=1;
  }
  function fail(s,reason) {s.reason=reason;s.mode="failed";s.feedback="miss";}
  function win(s) {s.mode="cleared";s.feedback="finish";}
  function event(game,s,i,type) {
    if(s.mode!=="running")return;
    if(type==="down"||type==="key")s.preparing=false;
    if(type==="down"){i.held=true;i.hold=0;i.drag=false;i.startX=i.x;i.startY=i.y;}
    if(type==="up"||type==="cancel")i.held=false;
    if(type!=="cancel")game.event?.(s,i,type);
    if(type==="up"||type==="cancel"){i.drag=false;i.choice=-1;i.key=null;i.hit=null;i.hold=0;}
    i.dx=i.dy=0;
  }
  // A point starts or moves a drag, a button index presses it, and a bare time releases.
  function demonstrate(game,s,i,move) {
    if(move.length===1){event(game,s,i,"up");return;}
    if(move[1]==="speed"){game.setSpeed(s,move[2]);return;}
    const choice=move.length===2?move[1]:move[3]??-1;
    const x=move.length===2?.5:move[1],y=move.length===2?.5:move[2];
    i.dx=x-i.x;i.dy=y-i.y;i.x=x;i.y=y;
    if(i.held)i.drag=true;else i.choice=choice;
    event(game,s,i,i.held?"move":"down");
  }
  function tick(game,s,i) {
    if(s.mode!=="running")return;
    s.elapsed+=dt;
    // Only immediate control stages wait. The run clock still includes preparation.
    if(s.preparing&&s.elapsed<4)return;
    s.preparing=false;
    s.cooldown=Math.max(0,s.cooldown-dt);
    s.noticeTime=Math.max(0,s.noticeTime-dt);
    s.impact=Math.max(0,s.impact-dt*2.35);
    if(i.held)i.hold+=dt;
    game.step(s,i,dt);
    if(s.mode==="running"&&game.limit&&s.elapsed>=game.limit)fail(s,"시간이 다 됐어요");
  }
  return {input,create,tick,event,demonstrate,dt,approach,inside,clamp,lerp,round,tell,fail,win};
})();
if(typeof module!=="undefined")module.exports=Stage;

function mountStage(game,meta,makeScene) {
  const {input,create,tick,event,dt,clamp,round}=Stage;
  const $=id=>document.getElementById(id);
  const canvas=$("game"),main=$("stage");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const format=new Intl.NumberFormat("ko-KR");
  const seconds=new Intl.NumberFormat("ko-KR",{minimumFractionDigits:1,maximumFractionDigits:1});
  const context=RelayRuntime.readContext(meta.id);
  // 랭킹 모드에서만 시뮬레이션에 쓰인 입력을 기록한다. 글자나 화면 좌표는 수집하지 않는다.
  const ranked=new URLSearchParams(location.search).get("ranked")==="1";
  let moves=null;
  function record(type){
    if(!moves||s.mode!=="running"||moves.length>6000)return;
    moves.push([Math.round(s.elapsed/dt),type,i.x,i.y,i.choice,i.ax,i.ay,Number(i.drag),
      i.key==="Space"?1:i.key==="Enter"?2:i.key?3:0]);
  }
  const keys=new Set();
  const choices=[];
  let s=create(game),i=input(),pointer=null;
  let last=0,t=0,debt=0,ending=0,ready=false,view,webgl=false;
  main.insertAdjacentHTML("beforeend",`
    <section id="open" aria-labelledby="title">
      <div class="heading"><p class="caption"></p><h1 id="title"></h1></div>
      <div class="entry">
        <p id="brief"></p><p id="instruction"></p>
        <p id="keys"></p>
        <button id="begin" type="button" disabled>시작하기<span aria-hidden="true">→</span></button>
      </div>
    </section>
    <section id="hud" aria-label="진행 상황" hidden>
      <div id="tally"><small id="objective"></small><strong id="counter"></strong></div>
      <div id="clock"><small id="clock-label"></small><strong id="time"></strong></div>
      <div id="statement" role="status"><span id="cue"></span><span id="message"></span></div>
      <div id="panel">
        <div id="scale" hidden>
          <div id="data"><span id="metric"></span><span id="reading"></span></div>
          <div id="bar"><i id="fill"></i><i id="band"></i><i id="pin"></i></div>
        </div>
        <div id="actions"></div>
      </div>
    </section>
    <section id="result" aria-labelledby="result-title" hidden>
      <p class="caption"></p><h2 id="result-title"></h2>
      <p id="detail"></p><p id="record"></p>
      <button id="retry" type="button">다시 도전<span aria-hidden="true">→</span></button>
    </section>`);
  function label(id,value) {
    const el=$(id);
    if(el.textContent!==String(value))el.textContent=value;
  }
  for(const el of main.querySelectorAll(".caption"))el.textContent=meta.caption;
  const lesson=stageLesson(main,start);
  label("title",meta.title);
  label("brief",meta.brief);
  label("instruction",meta.instruction||meta.controls);
  label("keys",meta.keys);
  label("clock-label",game.limit?"남은 시간":"기록");
  const speedDial=game.setSpeed?document.createElement("input"):null;
  if(speedDial){
    speedDial.type="range";speedDial.id="speed-dial";
    speedDial.setAttribute("aria-labelledby","metric");
    speedDial.addEventListener("input",()=>{
      if(s.mode==="running"&&!lesson.demo)game.setSpeed(s,speedDial.valueAsNumber/100);
    });
    $("bar").append(speedDial);
  }
  for(const [index,text] of (game.choices||[]).entries()) {
    const b=document.createElement("button");
    b.type="button";b.textContent=text;b.dataset.choice=index;
    b.addEventListener("pointerdown",e=>down(e,index));
    b.addEventListener("click",e=>{
      if(e.detail||s.mode!=="running"||i.held||lesson.demo)return;
      i.choice=index;
      send("down");send("up");
    });
    $("actions").append(b);choices.push(b);
  }
  let audio;
  function unlockAudio() {
    try {
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      audio ||= new AC();
      if(audio.state==="suspended")audio.resume().catch(()=>{});
    }catch{ /* Device audio is optional. */ }
  }
  function feedback() {
    if(!s.feedback)return;
    const kind=s.feedback;
    s.feedback="";
    if(lesson.demo||!audio||audio.state!=="running")return;
    const [a,b,d]=typeof kind==="number"?[kind,kind,.36]:({miss:[210,61,.22],hit:[810,117,.09],switch:[396,280,.052],horn:[161,153,.683],
      finish:[570,1160,.27],ok:[415,750,.13],slide:[140,95,.13]})[kind]||[290,110,.08];
    const osc=audio.createOscillator(),vol=audio.createGain(),now=audio.currentTime;
    osc.type=kind==="hit"||kind==="horn"?"sawtooth":"triangle";
    osc.frequency.setValueAtTime(a,now);
    osc.frequency.exponentialRampToValueAtTime(b,now+d);
    vol.gain.setValueAtTime(.038,now);
    if(kind==="horn")vol.gain.setValueAtTime(.024,now+.413);
    vol.gain.exponentialRampToValueAtTime(.0001,now+d);
    osc.connect(vol).connect(audio.destination);
    osc.start(now);osc.stop(now+d);
  }
  function reset(){
    record("reset");
    pointer=null;keys.clear();
    i=input();
    for(const b of choices)b.classList.remove("held");
  }
  function start(e,kind=lesson.mode) {
    if(!ready||s.mode==="running"&&lesson.mode==="play")return;
    lesson.open(kind);
    // Repeat the example's layout in practice, then draw a fresh round for the relay.
    reset();s=create(game,kind==="play"?undefined:2976);s.mode="running";
    moves=ranked&&kind==="play"?[]:null;
    ending=last=debt=0;
    main.dataset.mode=s.mode;
    main.classList.toggle("pointer",!!(e?.detail||e?.pointerType));
    $("open").hidden=$("result").hidden=true;
    $("hud").hidden=false;
    if(lesson.demo)view.stop?.();
    else{
      canvas.focus({preventScroll:true});
      view.reset?.();
      unlockAudio();
    }
    draw();
  }
  function result(){
    feedback();
    const win=s.mode==="cleared";
    main.dataset.mode=s.mode;
    $("hud").hidden=true;$("result").hidden=false;
    label("result-title",win?meta.win:s.reason);
    label("detail",win?(game.summary?.(s)||meta.clearCondition):meta.tip);
    label("record",seconds.format(s.elapsed)+"초　"+format.format(Math.round(s.score))+"점");
    $("retry").focus({preventScroll:true});
    reset();
    if(lesson.mode!=="play")return;
    const info={stageId:meta.id,stageTitle:meta.title,durationSec:+s.elapsed.toFixed(2),hasResultScreen:true};
    if(moves)info.moves=moves;
    if(win)RelayStageHost.onStageCleared({...info,clearCountAfter:context.clearCount+1});
    else RelayStageHost.onStageFailed({...info,reason:s.reason,tip:meta.tip});
  }
  function send(type) {
    if(s.mode!=="running")return;
    record(type);event(game,s,i,type);feedback();
    if(s.mode!=="running"){result();draw();}
  }
  function demonstrate(move){
    const at=move.length>=3&&move[1]!=="speed"?view.cursor?.(move[1],move[2],s,i):null;
    if(at?.[2])i.hit=at[2];
    Stage.demonstrate(game,s,i,move);
    if(move.length===1)lesson.release();
    else if(move[1]==="speed"){lesson.mark($("bar"),move[2]);lesson.release();}
    else if(choices[i.choice])lesson.mark(choices[i.choice]);
    else if(at)lesson.point(at[0],at[1]);
    else lesson.point(i.x,i.y);
  }
  function step(time){
    if(lesson.mode==="practice"&&s.preparing&&s.mode==="running")return;
    if(lesson.demo){
      if(lesson.stopped)return;
      time*=.72;
    }
    t+=time;
    if(s.mode!=="running"){ending+=time;return;}
    debt+=time;
    while(debt>=dt&&s.mode==="running"&&!lesson.stopped){
      if(!lesson.demo||lesson.advance(demonstrate))tick(game,s,i);
      feedback();
      debt-=dt;
    }
    if(s.mode!=="running")result();
  }
  function instruments(){
    const h=game.hud(s,i);
    if(s.preparing)return {...h,cue:game.prepare,hot:true};
    return h;
  }
  function draw(){
    view.render(s,t,i,ending);
    if(s.mode!=="running")return;
    const h=instruments();
    lesson.draw();
    label("objective",h.label);
    label("counter",h.count);
    label("time",seconds.format(game.limit?Math.max(0,game.limit-s.elapsed):s.elapsed)+" s");
    label("cue",lesson.stopped?"":h.cue||"");
    const wait=lesson.mode==="practice"?"연습은 첫 조작부터 시작해요":"조작하면 바로 시작 · "+Math.ceil(4-s.elapsed)+"초 뒤 자동 시작";
    label("message",s.preparing?wait:s.noticeTime>0?s.notice:"");
    $("cue").classList.toggle("hot",!!h.hot);
    const [value,low,high]=h.gauge||[];
    $("scale").hidden=!h.gauge;
    if(h.gauge) {
      label("metric",h.metric||"");label("reading",h.reading||"");
      const x=clamp(value);
      if(speedDial&&speedDial.valueAsNumber!==Math.round(100*x))speedDial.value=Math.round(100*x);
      $("pin").style.left=x*100+"%";
      $("fill").style.transform="scaleX("+x+")";
      $("band").hidden=low==null;
      if(low!=null){
        $("band").style.left=clamp(low)*100+"%";
        $("band").style.width=(clamp(high)-clamp(low))*100+"%";
      }
    }
    choices.forEach((button,index)=>{
      const active=Array.isArray(h.active)?!!h.active[index]:h.active===index;
      if(button.classList.contains("selected")!==active){
        button.classList.toggle("selected",active);
      }
      if(h.active!=null&&button.getAttribute("aria-pressed")!==String(active))
        button.setAttribute("aria-pressed",String(active));
      const text=h.choices?.[index]||game.choices[index];
      if(button.textContent!==text)button.textContent=text;
    });
  }
  function frame(stamp) {
    const elapsed=last?clamp((stamp-last)*.001,0,.12):0;
    last=stamp;
    if(!document.hidden&&!lesson.stopped&&(s.mode==="running"||ending<.75||(!reduced&&s.mode==="menu"))){
      const time=s.mode==="running"&&view.delta?view.delta(s.elapsed+debt,elapsed):elapsed;
      step(time);draw();
    }
    requestAnimationFrame(frame);
  }
  function coords(e) {
    const r=canvas.getBoundingClientRect();
    const x=clamp((e.clientX-r.left)/r.width),y=clamp((e.clientY-r.top)/r.height);
    i.dx=x-i.x;i.dy=y-i.y;i.x=x;i.y=y;
    i.hit=view.pick?.(x,y)??null;
  }
  function down(e,choice=-1) {
    if(!ready||lesson.demo)return;
    e.preventDefault();
    if(s.mode!=="running"){start(e);return;}
    if(game.sideKeys){
      if(e.isTrusted)e.currentTarget.setPointerCapture(e.pointerId);
      coords(e);
      (i.touches??=new Map()).set(e.pointerId,i.x<.5?0:1);
      send("down");
      return;
    }
    if(pointer!==null||i.held)return;
    pointer=e.pointerId;
    if(e.isTrusted)e.currentTarget.setPointerCapture(e.pointerId);
    coords(e);i.dx=i.dy=0;i.choice=choice;
    choices[choice]?.classList.add("held");
    send("down");
  }
  function move(e){
    if(pointer!==e.pointerId||!i.held||i.choice!==-1)return;
    coords(e);
    if(Math.hypot((i.x-i.startX)*canvas.clientWidth,(i.y-i.startY)*canvas.clientHeight)>5)i.drag=true;
    send("move");
  }
  function release(e) {
    if(i.touches?.delete(e.pointerId)){
      if(!i.touches.size)send(e.type==="pointerup"?"up":"cancel");
      return;
    }
    if(pointer!==e.pointerId)return;
    if(e.type==="pointerup")coords(e);
    pointer=null;
    choices[i.choice]?.classList.remove("held");
    send(e.type==="pointerup"?"up":"cancel");
  }
  function key(e) {
    if(e.altKey||e.ctrlKey||e.metaKey||lesson.demo||e.target.closest?.("#lesson,.watch"))return;
    if(e.target===speedDial&&e.code.startsWith("Arrow")&&e.type==="keydown")return;
    const code=e.code,pressed=e.type==="keydown";
    if(pressed)main.classList.remove("pointer");
    if(s.mode!=="running"){
      if(pressed&&!e.repeat&&(code==="Space"||code==="Enter")&&!e.target.closest?.("a,button")){
        e.preventDefault();start(e);
      }
      return;
    }
    if(pressed)keys.add(code);else keys.delete(code);
    const has=(...codes)=>codes.some(c=>keys.has(c));
    const oldX=i.ax,oldY=i.ay;
    i.ax=has("KeyD","ArrowRight")-has("KeyA","ArrowLeft");
    i.ay=has("KeyS","ArrowDown")-has("KeyW","ArrowUp");
    if(oldX!==i.ax||oldY!==i.ay)record("axis");
    if(game.sideKeys?.[code]!=null){
      e.preventDefault();
      i.keys=keys;
      if(pressed&&!e.repeat){i.code=code;send("key");}
      return;
    }
    const hotkeys=game.hotkeys||{};
    const selected=hotkeys[code]??(/^Digit[1-9]$/.test(code)&&+code[5]<=choices.length?+code[5]-1:null);
    const action=code==="Space"||code==="Enter"||selected!==null;
    if(!action&&!/^(Key[WASD]|Arrow(Left|Right|Up|Down))$/.test(code))return;
    e.preventDefault();
    if(e.repeat)return;
    if(action&&pointer==null){
      if(pressed&&!i.held) {
        i.key=code;
        i.choice=selected??(e.target.dataset?.choice==null?-1:Number(e.target.dataset.choice));
        choices[i.choice]?.classList.add("held");
        send("down");
      }else if(!pressed&&i.key===code){
        choices[i.choice]?.classList.remove("held");
        send("up");
      }
    }else if(pressed&&!action){i.code=code;send("key");}
  }
  function difficultyAt(elapsed){
    const difficulty=clamp(elapsed/meta.estimatedSeconds);
    return {difficulty,phase:1+Math.min(2,Math.floor(difficulty*3))};
  }
  function snapshot(){
    return JSON.stringify({...difficultyAt(s.elapsed),...s,webgl,lesson:lesson.mode,interface:instruments()},
      (key,value)=>typeof value==="number"?round(value):value);
  }
  function force(win){
    if(s.mode!=="running")start();
    if(win)Stage.win(s);else Stage.fail(s,meta.failCondition);
    result();draw();
  }
  function onReady(){
    view.resize();draw();
    $("begin").disabled=false;
    ready=true;
    for(const el of [canvas,...choices]){
      for(const type of ["pointercancel","lostpointercapture","pointerup"])el.addEventListener(type,release);
    }
    $("begin").addEventListener("click",start);
    // A finger held through the finish can send a delayed click onto the new button.
    let retryPressed=false;
    window.addEventListener("pointerdown",e=>{retryPressed=$("retry").contains(e.target);},true);
    $("retry").addEventListener("click",e=>{if(!e.detail||retryPressed)start(e);retryPressed=false;});
    canvas.addEventListener("pointermove",move);
    window.addEventListener("keydown",key);
    window.addEventListener("keyup",key);
    window.addEventListener("resize",()=>{view.resize();draw();});
    window.addEventListener("blur",()=>{if(!lesson.demo)reset();});
    document.addEventListener("visibilitychange",()=>{last=0;if(!lesson.demo)reset();});
    window.relayStageMeta=meta;
    window.relayStageResult={get status(){return s.mode;}};
    window.relayStageDebug={forceClear:()=>force(true),forceFail:()=>force(false),difficultyAt};
    window.advanceTime=ms=>{step(Math.max(0,Number(ms)||0)/1000);draw();return snapshot();};
    window.render_game_to_text=snapshot;
    RelayStageHost.onStageReady(meta);
    requestAnimationFrame(frame);
  }
  try{
    if(window.THREE&&(canvas.getContext("webgl2",{antialias:true})||canvas.getContext("webgl",{antialias:true}))){
      view=makeScene(canvas,game,reduced);
      webgl=true;
    }
  }catch(error){console.warn("3D 초기화 실패",error);}
  function fallback() {
    view=makeScene.flat(canvas,game,reduced);
    webgl=false;
  }
  if(!view)fallback();
  Promise.resolve(view.loaded).catch(error=>{console.warn("장면을 불러오지 못했습니다.",error);if(webgl)fallback();}).then(onReady);
  return down;
}
