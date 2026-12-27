"use strict";

// Lesson timestamps are tenths of a second. The games all run at 120 ticks/s.
function stageLesson(main,start){
  const $=id=>document.getElementById(id);
  const plan=JSON.parse($("lesson-data").textContent);
  // Short gestures should not rush a whole sentence off the screen.
  const pace=plan.steps.map(([at,text],j)=>{
    const duration=((plan.steps[j+1]?.[0]??plan.end)-at)*12+(j?0:96);
    return Math.min(1,duration/(75+4*text.length));
  });
  const begin=$("begin")||$("go"),retry=$("retry")||$("again"),hud=$("hud");
  const retryText=retry.firstChild.textContent;
  for(const button of [begin,retry]){
    const row=document.createElement("div"),watch=document.createElement("button");
    row.className="play-options";
    watch.type="button";
    watch.className="watch";
    watch.innerHTML='<span aria-hidden="true">▷</span> 시범 보기';
    watch.addEventListener("click",e=>{if(!begin.disabled)start(e,"demo");});
    button.before(row);
    row.append(button,watch);
  }
  main.insertAdjacentHTML("beforeend",`
    <div id="lesson" hidden>
      <div id="lesson-header">
      <div id="lesson-nav">
        <strong id="lesson-mode"></strong>
        <button type="button" id="replay">다시 보기</button>
        <button type="button" id="practice">직접 연습</button>
        <button type="button" id="compete">도전 시작</button>
      </div>
      <div id="lesson-caption" role="status"><b></b><span></span></div>
      </div>
      <i id="lesson-path" aria-hidden="true" hidden></i>
      <i id="lesson-pointer" aria-hidden="true"></i>
    </div>`);
  const caption=$("lesson-caption"),pointer=$("lesson-pointer");
  $("replay").onclick=e=>start(e,"demo");
  $("practice").onclick=e=>start(e,"practice");
  $("compete").onclick=e=>start(e,"play");
  const path=$("lesson-path");
  const linger=42;
  let mode="play",tick,next,line,painted,fraction,hold,showUntil,originX,originY,pressedAt,steerFrom,hint,wait;
  function open(kind){
    hint?.classList.remove("upcoming");
    hint=null;
    tick=-96;next=line=fraction=wait=0;painted=-1;hold=false;showUntil=-100;
    mode=kind;
    main.dataset.lesson=kind;
    const demo=mode==="demo";
    $("lesson").hidden=mode==="play";
    hud.inert=demo;
    $("game").inert=demo;
    $("lesson-mode").textContent=demo?"시범":"연습 중 · 기록 제외";
    retry.firstChild.textContent=mode==="practice"?"다시 연습 ":retryText;
    $("practice").hidden=caption.hidden=!demo;
    $("replay").textContent=demo?"다시 보기":"시범 보기";
    if(demo)$("practice").focus({preventScroll:true});
    path.hidden=pointer.hidden=true;
  }
  function point(x,y,control=false){
    pointer.classList.toggle("control",control);
    pointer.style.left=Math.min(99,Math.max(1,x*100))+"%";
    pointer.style.top=Math.min(99,Math.max(1,y*100))+"%";
    if(!hold){
      originX=x;originY=y;pressedAt=tick;
      path.style.left=pointer.style.left;path.style.top=pointer.style.top;
      path.hidden=true;
    }else{
      const dx=(x-originX)*innerWidth,dy=(y-originY)*innerHeight;
      const length=Math.hypot(dx,dy);
      path.hidden=length<10;
      path.style.width=length+"px";
      path.style.transform="rotate("+Math.atan2(dy,dx)+"rad)";
    }
    pointer.classList.toggle("below",y<.35);
    hold=true;
  }
  function mark(el,fraction=.5){
    const b=el.getBoundingClientRect();
    const button=el.tagName==="BUTTON";
    if(button){
      pointer.style.setProperty("--control-w",b.width+"px");
      pointer.style.setProperty("--control-h",b.height+"px");
      pointer.style.setProperty("--control-r",getComputedStyle(el).borderRadius);
    }
    point((b.left+b.width*fraction)/innerWidth,(b.top+b.height/2)/innerHeight,button);
  }
  function steer(target,span,start,width=480){
    if(!hold){steerFrom=start;point(.5,.64);}
    point(.5+(target-steerFrom)/span*Math.min(1,width/innerWidth),.64);
  }
  function release(){
    hold=false;
    showUntil=tick+linger;
    // Give a quick tap its own visible frame before the next gesture, without advancing physics.
    const gap=plan.moves[next]?.[0]*12-tick;
    if(gap<24)wait=36-gap;
  }
  function advance(apply){
    if(wait){wait--;return false;}
    fraction+=pace[line];
    if(fraction<1)return false;
    fraction--;
    if(tick<0){tick++;return false;}
    while(next<plan.moves.length&&plan.moves[next][0]*12<=tick){
      apply(plan.moves[next++]);
      if(wait)return false;
    }
    tick++;
    if(plan.steps[line+1]?.[0]*12<=tick)line++;
    return true;
  }
  function draw(){
    if(mode!=="demo")return;
    if(line!==painted){
      painted=line;
      caption.firstElementChild.textContent=(line+1)+" / "+plan.steps.length;
      caption.lastElementChild.textContent=plan.steps[line][1];
    }
    const finished=tick>=plan.end*12;
    // Indicate the control before its label or value changes on the tap.
    const move=plan.moves[next];
    let upcoming=null;
    if(!hold&&!wait&&move&&move[0]*12-tick<=42){
      const key=move.length===4?move[3]:move[1];
      if(key==="speed")upcoming=$("band");
      else if(key==="jump"||key===true)upcoming=$(key===true?"action":"jump");
      else if(move.length===2||move.length===4)upcoming=$("actions")?.children[key];
    }
    if(hint!==upcoming){
      hint?.classList.remove("upcoming");
      hint=upcoming;
      hint?.classList.add("upcoming");
    }
    if(finished){
      $("lesson-mode").textContent="시범 끝";
      caption.firstElementChild.textContent="완료";
    }
    pointer.hidden=finished||(!hold&&tick>showUntil);
    if(pointer.hidden){path.hidden=true;return;}
    const held=(hold?tick:showUntil-linger)-pressedAt;
    const gesture=hold?(path.hidden?(held>20?"꾹 누르기":"누르기"):"끌기"):held>20?"손 떼기":path.hidden?"탭":"끌기";
    if(pointer.dataset.gesture!==gesture)pointer.dataset.gesture=gesture;
    pointer.classList.toggle("lift",!hold);
  }
  return {open,advance,point,mark,steer,release,draw,
    get mode(){return mode;},
    get demo(){return mode==="demo";},
    get stopped(){return mode==="demo"&&tick>=plan.end*12;}
  };
}
