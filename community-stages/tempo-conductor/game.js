"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  // Four count-in beats. The first attack after them is at 2.111 s on Clockwork Curtain.
  const beat=60/112;
  const at=n=>(n+4)*beat-.032;
  const notes=[
    0,1,2,3,4,5,[6,2],8,9,10,11,12,[13,1],14.5,15,16,17,18,[19,2],21,
    21.5,22,23,24,25,26,27,[28,2],30,30.5,31,31.5,32,33,[34,1.5],36,
    37,38,39,40,40.5,41,41.5,[42,2],44,45,46,47
  ].map(n=>{
    const [start,length]=Array.isArray(n)?n:[n,0];
    return {time:at(start),end:at(start+length)};
  });
  const finale=at(52);
  function init(){
    return {now:0,perfect:0,good:0,heldAt:-1,holds:0,hits:0,streak:0,best:0,errors:0,last:0,flourish:false};
  }
  const accuracy=s=>s.hits/Math.max(1,s.now);
  function judge(s,value){
    s.now++;s.heldAt=-1;s.last=value;
    if(!value){
      s.errors++;s.streak=0;s.miss++;
      tell(s,"MISS  "+s.errors+" / 5","miss",.259);
      if(s.errors===5)fail(s,"박자를 다섯 번 연속 놓쳤어요");
      return;
    }
    s.hits+=value;s.errors=0;s.done++;s.streak++;
    if(value===1)s.perfect++;else s.good++;
    s.score+=Math.round(187*value)+Math.min(36,s.streak);
    s.best=Math.max(s.streak,s.best);
    tell(s,(value===1?"PERFECT":"GOOD")+"  ×"+s.streak,"",.244);
  }
  const canRelease=(s,note)=>s.elapsed-s.heldAt>=(note.end-note.time)*.8;
  function release(s){
    const ok=canRelease(s,notes[s.now]);
    if(ok)s.holds++;
    judge(s,ok?1:0);
  }
  function event(s,i,type){
    if(type==="up"&&s.heldAt>=0){release(s);return;}
    if(type!=="down"||s.heldAt>=0||s.now===notes.length)return;
    const error=note=>Math.abs(s.elapsed-note.time);
    const next=notes[s.now+1];
    if(next&&error(next)<error(notes[s.now])){
      judge(s,0);
      if(s.mode!=="running")return;
    }
    const note=notes[s.now],delta=error(note);
    if(delta>.24)return;
    if(delta>.18){judge(s,0);return;}
    if(note.end>note.time){s.heldAt=s.elapsed;s.noticeTime=0;return;}
    judge(s,delta<=.09?1:.5);
  }
  function step(s,i){
    const note=notes[s.now];
    if(s.heldAt>=0){
      if(!i.held){judge(s,0);return;}
      if(s.elapsed>=note.end+.18)release(s);
    }else if(note&&s.elapsed>note.time+.24)judge(s,0);
    if(s.mode!=="running")return;
    if(s.elapsed>=finale&&!s.flourish){s.flourish=true;s.impact=1;}
    if(s.elapsed>=30.881){
      if(accuracy(s)>=.75)win(s);
      else fail(s,"정확도 "+Math.floor(accuracy(s)*100)+"% · 75% 미만이에요");
    }
  }
  function hud(s){
    const note=notes[s.now],hold=s.heldAt>=0,lead=s.elapsed<at(0)-.214;
    const onBeat=note&&Math.abs(s.elapsed-note.time)<=.18;
    const now=lead?"음표가 고리에 닿으면 탭 · "+Math.max(1,Math.ceil((at(0)-s.elapsed)/beat)):
      !note?"피날레":hold?canRelease(s,note)?"지금 떼세요":"계속 누르기":note.end>note.time?"긴 음표 · 길게 누르기":onBeat?"지금 탭!":"고리에서 탭";
    return {label:"정확도",count:s.now?Math.floor(accuracy(s)*100)+"%":"—",cue:now,
      metric:s.now+" / 48",reading:"연속 미스 "+s.errors+" / 5",gauge:[s.elapsed/30.881],hot:onBeat||hold};
  }
  function maestro(k,light){
    const {v,body,part,posePair}=athleteRig();
    k.main.add(body);body.position.y=.262;
    const blue=0x10112b,trim=0xe5a44b,silk=0xfff2da,skin=0xe39d6b;
    part(({seam,pad})=>{
      for(const j of [-1,1]){
        seam(blue,[[j*.157,.071,0],[j*.133,.46,-.034],[j*.102,.928,0]],.096);
        pad(0x1c1118,j*.16,.064,-.063,.094,.068,.169);
      }
    });
    const jacket=part(({pad,cut,seam})=>{
      cut(blue,[[.793,.216,.145],[.93,.21,.152],[1.064,.172,.128],[1.311,.233,.155],
        [1.41,.244,.129],[1.468,.106,.087,0,silk],[1.527,.084,.072]],.046);
      for(const j of [-1,1]){
        pad(blue,.122*j,.78,.14,.109,.345,.041,.095*j);
        seam(trim,[[.204*j,.54,.16],[.198*j,.79,.168],[.16*j,1.002,.086],[.208*j,1.307,.08],[.209*j,1.428,.072]],.009);
        pad(trim,j*.065,.953,.157,.02,.02,.016);
        pad(trim,j*.222,1.418,0,.102,.032,.113);
        for(let n=0;n<6;n++)pad(trim,j*(.244+.049*Math.sin(n*.55)),1.383,.084-.033*n,.02,.042,.015);
      }
      seam(trim,[[-.198,1.423,.065],[0,1.331,.156],[.198,1.423,.065]],.008);
      seam(trim,[[-.198,1.432,.065],[0,1.388,.145],[.198,1.432,.065]],.007);
      pad(skin,0,1.639,-.018,.153,.191,.159);
      pad(0x37202b,0,1.714,.024,.176,.152,.18);
      for(let j=0;j<13;j++){
        const a=j*.372-.63;
        pad(j%2?0x572b20:0x492029,.141*Math.cos(a),1.695+Math.sin(j*4)*.046,.132*Math.sin(a),.066,.116,.083,-a*.8);
      }
      pad(0x3d1c20,0,1.591,.168,.087,.098,.081);
      pad(0x482328,0,1.483,.172,.06,.119,.051);
      for(const j of [-1,1])pad(0x971c26,j*.044,1.56,.211,.06,.029,.034,j*.4);
      pad(trim,0,1.56,.231,.027,.027,.023);
    });
    const arms=[-1,1].map(j=>{
      const upper=part(({pad,cut})=>{
        cut(blue,[[0,.087],[.109,.093],[.297,.068],[.34,.068]],.038);
        pad(blue,0,0,0,.091,.082,.098);
        pad(blue,0,.33,0,.069,.07,.07);
      });
      const wrist=part(({cut,pad})=>{
        cut(blue,[[0,.068],[.14,.067],[.194,.062],[.2,.063,undefined,0,trim],
          [.212,.064],[.217,.065,undefined,0,blue],[.238,.067],[.24,.068,undefined,0,trim],
          [.261,.07],[.263,.046,undefined,0,silk],[.31,.052]],.018);
        pad(silk,0,.318,0,.053,.079,.061);
        pad(silk,-j*.044,.327,-.023,.029,.047,.032,.61*j);
      });
      return {j,upper,wrist};
    });
    const baton=k.group(body);
    k.cylinder(baton,k.m.brass,0,0,0,.018,.18,.021,12);
    k.cylinder(baton,k.m.cream,0,.373,0,.007,.58,.014,12);
    const star=light(baton,0xffcf75,.285);star.position.y=.663;
    return (s,bars)=>{
      const phase=bars*Math.PI,tap=s.last?s.impact:0,sustain=s.heldAt>=0;
      const finish=clamp((s.elapsed-finale+.419)*2.7);
      const lift=.5-.5*Math.cos(phase*2);
      jacket.rotation.z=.061*Math.sin(phase*.5);
      jacket.position.x=Math.sin(jacket.rotation.z);
      jacket.rotation.x=-.016-.044*tap;
      for(const {j,upper,wrist} of arms){
        const r=j===1;
        const raise=finish*.35+(sustain?.166:0);
        const y=(r?1.47+.244*lift-.226*tap:1.374+.116*Math.sin(phase-.47)+.091*tap)+raise;
        const end=v(j*(.582+.091*Math.sin(phase)+.072*tap),y,-.298-.054*Math.cos(phase));
        const from=v(.237*j-.39*jacket.rotation.z,1.367,-.055);
        posePair(upper,wrist,from,end,v(j*.93,-1,.24),.34,.31);
        if(r){
          baton.position.copy(end);
          baton.rotation.set(-.38-.9*tap,.05,.45+.63*Math.sin(phase+.27)-.52*tap);
          star.material.opacity=.47+.43*lift;
        }
      }
    };
  }
  function orchestra(k){
    const {body,part}=athleteRig();
    k.main.add(body);
    const gold=0xfabc55,black=0x1c1422;
    const sections=[];
    const players=[
      [-.76,-2.1,0],[-1.96,-1.55,0],[-3.02,-.81,0],[-3.78,.143,0],
      [.79,-2.1,1],[2.02,-1.55,1],[3.06,-.81,1],[3.9,.17,1],
      [-4,-2.54,0],[-2.85,-3.35,0],[-1.46,-3.57,2],[0,-3.64,2],[1.46,-3.57,2],[2.85,-3.35,1],[4,-2.54,1]
    ];
    players.forEach(([x,z,instrument],n)=>{
      const skin=[0xb86940,0xe29870,0xffc895,0x945137,0xe7995a][n%5];
      const hair=[0x2d1923,0x572010,0xa96132,0x231622][n%4];
      const coat=n%3?black:0x561533;
      const band=part(({pad,box,seam})=>{
        box(black,0,.452,0,.471,.061,.445);
        for(const j of [-1,1]){
          box(black,.195*j,.22,0,.042,.46,.36);
          seam(coat,[[j*.094,.517,0],[j*.148,.447,.346],[j*.159,.07,.42]],.083);
          pad(black,.159*j,.049,.46,.081,.056,.131);
        }
        pad(coat,0,.777,0,.248,.387,.188);
        pad(0xffefcb,0,.923,.149,.12,.175,.045);
        pad(0x871822,0,1.044,.176,.093,.036,.037);
        pad(skin,0,1.219,.028,.173,.214,.174);
        pad(hair,0,1.329,-.014,.199,.167,.191);
        pad(hair,-.049,1.396,.073,.144,.088,.141,.37);
        if(n%3===0)pad(hair,0,1.447,-.151,.119,.117,.114);
        for(const j of [-1,1]){
          pad(skin,.168*j,1.214,.02,.038,.052,.048);
          pad(black,.067*j,1.218,.19,.016,.028,.013);
        }
        if(instrument===2){
          seam(gold,[[0,1.164,.195],[0,1.164,.51],[0,1.1,.59],[0,1.038,.528],[0,1.047,.286],[0,1.092,.247],[0,1.14,.61]],.021);
          pad(gold,0,1.158,.606,.124,.123,.134);
          pad(0x703d23,0,1.158,.69,.114,.114,.076);
          for(const j of [-1,1]){
            seam(coat,[[j*.198,1,0],[j*.237,.828,.164],[j*.043,1.069,.362]],.064);
            pad(skin,j*.055,1.107,.387,.057,.058,.067);
          }
        }else{
          const cello=instrument===1;
          const cx=cello?.07:.19,cy=cello?.542:1.032;
          const u=cello?.348:.216;
          const a=cello?.169:1.341;
          const p=(h,d)=>[cx+h*Math.sin(a),cy+h*Math.cos(a),d];
          for(const j of [-1,1]){
            pad(0x8b2d0b,...p(j*u*.497,.286),u*.623,u*.73,.097,-a);
            pad(0xc9561e,...p(j*u*.497,.312),u*.566,u*.671,.097,-a);
          }
          box(0x28131d,...p(u*1.026,.365),.058,u*2.265,.047,-a);
          pad(0x62200b,...p(u*2.11,.371),.043,.066,.043,-a);
          for(const t of [-.015,.015]){
            const line=[p(-u*.92,.397),p(0,.426),p(u*2.115,.402)];
            for(const pt of line)pt[0]+=t;
            seam(0xffecbe,line,.0048);
          }
          seam(coat,[[.188,.953,0],[.317,.762,.219],p(1.64*u,.299)],.062);
          pad(skin,...p(u*1.61,.347),.067,.067,.077);
          seam(coat,[[-.174,.982,0],[-.321,.756,.152],[-.309,.771,.405]],.066);
        }
        box(0x351924,-.311,.417,.748,.032,.851,.037);
        box(0x351924,-.306,.838,.745,.5,.311,.058);
        box(0xffecc3,-.306,.988,.734,.479,.041,.042);
        box(gold,-.306,.693,.781,.53,.029,.059);
      });
      band.position.set(x,n<8?0:.229,z);band.rotation.y=Math.atan2(-x,.44-z);
      if(instrument===2)return;
      const cello=instrument===1;
      const bow=part(({box,pad,seam})=>{
        const here=cello?[-.32,.612,.478]:[-.066,.719,.486];
        const tip=cello?[.552,.672,.482]:[.125,1.477,.48];
        seam(0xffe6aa,[here,tip],.009);
        seam(0x6b2416,[here,[(here[0]+tip[0])*.5,(here[1]+tip[1])*.5,.502],tip],.014);
        pad(skin,...here,.062,.065,.056);
        box(coat,cello?-.312:-.178,cello?.699:.754,.433,cello?.122:.278,.113,.108,cello?1.433:-.23);
      });
      band.add(bow);sections.push({bow,cello,n});
    });
    return (bars,power)=>{
      for(const {bow,cello,n} of sections){
        const stroke=Math.sin(bars*Math.PI+.102*n)*power;
        bow.position.set(cello?.094*stroke:.015*stroke,cello?.011*stroke:.081*stroke,0);
      }
    };
  }
  // Fix the staff in screen space, so that changing the camera never moves the target.
  function staff(k,light){
    const {T,v,m,box,group}=k;
    const ink=h=>new T.MeshBasicMaterial({color:h});
    const honey=ink(0xffd563),cream=ink(0xfffcdd),cyan=ink(0x69efff);
    const wood=ink(0x0c050b),copper=ink(0x442319);
    const rail=group();
    box(rail,wood,3.643,0,-.089,11.645,1.28,.217,.082);
    for(let j=-2;j<=2;j++)box(rail,Math.abs(j)===2?m.brass:copper,3.658,j*.264,.043,11.32,.034,.015);
    const glow=light(rail,0xffc23e,2.89);
    glow.position.z=.277;
    dialPlate(k,rail,0,0,.087,.889,.095,wood);
    const hit=bezel(k,rail,0,0,.183,.67,.073,honey);
    bezel(k,rail,0,0,.152,.856,.019,m.brass);
    for(const y of [-1,1])box(rail,cream,0,y*.885,.21,.191,.191,.026).rotation.z=Math.PI/4;
    const balls=Array.from({length:8},()=>{
      const node=group(rail,0,0,.228);
      const tail=box(node,cyan,0,0,.016,1,.246,.083);
      const dot=dialPlate(k,node,0,0,.137,.45,.045,honey);
      const sign=inscription(k,node,0,0,.167,.343,"♪","#32141a","#fff0b8");
      const hold=inscription(k,node,0,0,.167,.343,"Ⅱ","#102330","#acfbff");
      return {node,tail,dot,sign,hold};
    });
    return s=>{
      rail.visible=s.mode==="running"&&s.now<notes.length;
      if(!rail.visible)return;
      const h=Math.tan(k.camera.fov*Math.PI/360)*2;
      const w=h*k.camera.aspect;
      const unit=Math.min(w*.078,h*.074);
      rail.position.copy(k.camera.position).add(v(-unit*3.645,h*(k.portrait?.196:.202),-1).applyQuaternion(k.camera.quaternion));
      rail.scale.setScalar(unit);
      rail.quaternion.copy(k.camera.quaternion);
      hit.material=s.heldAt>=0?cyan:honey;
      glow.material.opacity=s.heldAt>=0?.645:s.last?.731*s.impact:.137;
      balls.forEach(({node,tail,dot,sign,hold},j)=>{
        const q=notes[s.now+j];
        const x=q&&(q.time-s.elapsed)*4.8;
        node.visible=!!q&&x<9.201;
        if(!node.visible)return;
        const active=s.heldAt>=0&&j===0;
        const long=q.time!==q.end;
        node.position.x=active?0:x;
        dot.material=long?cyan:honey;
        sign.visible=!long;hold.visible=long;
        const width=Math.min(9.2-node.position.x,(q.end-s.elapsed)*4.8-node.position.x);
        tail.visible=long&&width>0;
        tail.position.x=width*.5;tail.scale.x=Math.max(0,width);
        if(active&&canRelease(s,q))node.visible=false;
      });
    };
  }
  function build(k){
    const {T,m,v,main,box,cylinder,range}=k,light=lanternLight(k);
    const motion=maestro(k,light),strings=orchestra(k),track=staff(k,light);
    const planks=[];
    for(let j=0;j<46;j++)planks.push([0,-.057,j*.265-4,21,.113,.26,[0x9f4821,0x973d28,0xa85328,0xbe6036][j%4]]);
    k.instances(new T.BoxGeometry(),k.timber(0xfff1da),planks);
    box(main,m.walnut,0,.11,-4.668,10,.22,3.3);
    box(main,m.brass,0,.16,-3,10,.021,.026);
    cylinder(main,m.walnut,0,.121,0,1,.245,1.073,68);
    cylinder(main,m.ruby,0,.247,0,.966,.03);
    k.ring(main,m.brass,0,.233,0,1.021,.029);
    k.contact(main,0,.267,-.011,.7,.52,.77);
    k.ring(main,m.brass,0,.267,0,.904,.008);
    cylinder(main,m.brass,0,.601,-.616,.034,1.142);
    const score=k.group(main,0,1.164,-.625);
    score.rotation.x=-.314;
    box(score,m.walnut,0,0,0,.859,.043,.467,.019);
    for(const j of [-1,1]){
      box(score,m.cream,j*.192,.045,0,.379,.031,.407).rotation.z=.061*j;
      for(let n=0;n<6;n++)box(score,m.coal,j*.198,.068,-.151+.056*n,.309,.005,.006).rotation.z=.061*j;
    }
    const footlights=[];
    for(const j of [-1,1])for(let n=0;n<8;n++){
      const lamp=light(main,0xffc96f,1.738);
      lamp.position.set(j*(.437+n*.911),.46,-5.6);
      footlights.push(lamp);
      cylinder(main,m.brass,lamp.position.x,.301,-5.6,.119,.15);
    }
    const dust=new T.BufferGeometry();
    dust.setAttribute("position",new T.Float32BufferAttribute(Array.from({length:380},()=>[range(-6,6),range(.2,5),range(-5,2)]).flat(),3));
    const motes=new T.Points(dust,new T.PointsMaterial({color:0xffdf98,size:.013,opacity:.66,transparent:true,depthWrite:false}));
    main.add(motes);
    return (s,t,i)=>{
      const idle=s.mode==="menu",bars=((idle?t:s.elapsed)+.032)/beat,phase=bars*Math.PI;
      const sway=k.reduced?0:Math.sin(t*.557)*.122;
      const back=Math.max(3.34,2.161/k.camera.aspect);
      const side=k.focus*(k.portrait?.69:1.402);
      k.look(v(sway+side,2.252,back-.313*k.focus),v(0,1.777-.223*k.focus,-.286),0,k.portrait?53:49);
      motion(s,bars);strings(bars,idle?.309:s.heldAt>=0?1:.517+s.impact*.436);
      motes.rotation.y=k.reduced?0:t*.054;
      footlights.forEach((lamp,j)=>lamp.material.opacity=.41+.151*Math.cos(phase*.5+.412*j)+.266*s.impact);
      track(s);
      if(s.last||s.flourish)k.burst(s,v(0,1.83,-.624),s.flourish?1.3:.255);
    };
  }
  function flat(c,s){
    c.lineWidth=.218;c.strokeStyle="#ffca62";c.fillStyle="#371526";
    c.fillRect(-10,-1.52,20,3.04);
    c.beginPath();c.arc(-5,0,1.145,0,Math.PI*2);c.stroke();
    for(let j=s.now;j<notes.length;j++){
      if(s.heldAt>=0&&j===s.now&&canRelease(s,notes[j]))continue;
      const q=notes[j],x=s.heldAt>=0&&j===s.now?-5:(q.time-s.elapsed)*7.48-5;
      if(x>11)break;
      c.fillStyle=q.end>q.time?"#75f4ff":"#fff5b6";
      if(q.end>q.time)c.fillRect(x,-.223,Math.max(0,(q.end-s.elapsed)*7.48-5-x),.446);
      c.beginPath();c.arc(x,0,.718,0,Math.PI*2);c.fill();
    }
  }
  return {init,event,step,hud,notes,build,flat,limit:31,song:"clockwork-curtain.mp3",shadows:8,
    summary:s=>"정확도 "+Math.floor(accuracy(s)*100)+"% · 최대 "+s.best+"콤보 · 긴 박자 "+s.holds+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
