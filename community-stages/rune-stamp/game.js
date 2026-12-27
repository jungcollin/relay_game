"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const runes=["안수즈","오달라","이사"];
  const gap=5.748,half=s=>.927-.049*s.done;
  function next(s,j){
    s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
    return {x:-4.219-gap*j,id:Math.floor(s.seed/4294967296*3),mark:-1};
  }
  function init(seed=Math.floor(Math.random()*4294967296)){
    const s={seed,plates:[],perfect:0,hit:0,head:-1,belt:0,waiting:false,selectX:0};
    s.plates=[next(s,0),next(s,1),next(s,2)];
    return s;
  }
  const current=s=>s.plates.find(p=>p.mark<0);
  function mistake(s,why){
    s.miss++;
    tell(s,why,"hit",.759);
    if(s.miss>=3)s.waiting=true;
  }
  function event(s,i,type){
    if(type!=="down"||s.hit||s.waiting)return;
    s.head=i.choice>=0?i.choice:Math.min(2,Math.floor(i.x*3));
    s.hit=.001;s.feedback="slide";
  }
  function step(s,i,dt){
    if(s.hit){
      s.hit+=dt;
      if(s.hit-dt<.226&&s.hit>=.226){
        const p=current(s);
        s.selectX=p?.x||0;
        if(!p||Math.abs(p.x)>half(s))mistake(s,"빈 모루에 찍었어요");
        else if(p.id!==s.head){p.mark=0;mistake(s,"다른 룬이에요");}
        else {
          const clean=Math.abs(p.x)<.236;
          p.mark=1;
          if(clean)s.perfect++;
          s.done++;s.score+=Math.round(1476-Math.abs(p.x)*613);
          tell(s,clean?"정중앙!":"날인 완료","ok",.523);
          if(s.done===6)s.waiting=true;
        }
      }
      if(s.hit<.609)return;
      s.hit=0;s.head=-1;
    }
    if(s.waiting){
      if(s.miss>=3)fail(s,"인장을 세 번 놓쳤어요");
      else {s.score+=Math.round((34-s.elapsed)*89);win(s);}
      return;
    }
    const dx=(2.119+s.done*.276+s.elapsed*.013)*dt;
    s.belt+=dx;
    for(const p of s.plates){
      p.x+=dx;
      if(p.mark<0&&p.x>half(s)){p.mark=0;s.selectX=p.x;mistake(s,"놓친 석판");}
    }
    if(s.plates[0].x>8.612){
      s.plates.shift();
      s.plates.push({...next(s,0),x:s.plates[1].x-gap});
    }
  }
  function hud(s){
    const p=current(s),x=p?.x??0,can=!s.hit&&Math.abs(x)<=half(s);
    return {label:"날인",count:s.done+" / 6",metric:"석판 위치",reading:"실수 "+s.miss+" / 3",hot:can,
      cue:s.hit?"날인 중":(p?runes[p.id]+" · ":"")+(can?"지금 같은 문양 탭":"중앙에 오면 같은 문양 탭"),
      gauge:[.5+.082*x,.5-.082*half(s),.5+.082*half(s)],active:s.head};
  }
  function build(k){
    const {main,m,mat,metal,group,box,rod,cylinder,oval,ring,v,color}=k;
    const stone=masonry(k),basalt=stone(0x504d68),limestone=stone(0xe8c896);
    const blued=mat(0x232139,.31,.231),gold=metal(0xe7b35d,.215),ink=mat(0x23141e),halo=lanternLight(k);
    const hues=[0xd276ff,0x3bcffe,0xffb831];
    const lit=hues.map(tone=>mat(tone,.144,.366,{emissive:color(tone),emissiveIntensity:1.394}));
    const seal=(parent,j,material,z=.19)=>{
      const g=group(parent,0,0,z);
      const line=(x,y,X,Y)=>rod(g,material,[x,y,0],[X,Y,0],.063);
      if(j===1){
        line(-.381,-.532,.348,.181);line(.381,-.532,-.348,.181);
        line(-.348,.181,0,.545);line(.348,.181,0,.545);
      }else {
        line(0,-.553,0,.55);
        if(!j){g.position.x=-.213;line(0,.55,.483,.235);line(0,.143,.483,-.182);}
      }
      return g;
    };
    box(main,m.walnut,0,-.897,0,26,.692,6.151,.162);
    box(main,blued,0,-.313,.344,22,.588,2.728,.072);
    const slats=Array.from({length:45},(_,j)=>{
      const g=group();
      box(g,basalt,0,-.011,.301,.425,.147,2.426,.041);
      box(g,gold,0,.052,1.463,.294,.064,.053,.016);
      return g;
    });
    for(const d of [-1,1]){
      const x=d*3.786;
      cylinder(main,blued,x,1.534,-1.474,.271,4.391);
      for(const h of [-.41,2.712,3.273,3.576])cylinder(main,gold,x,h,-1.474,.357,.154);
      oval(main,lit[2],x,3.76,-1.474,.204);
      box(main,gold,0,-.212,.342+d*1.391,23,.126,.147,.031);
      rod(main,m.bronze,[x,3.436,-1.496],[x,3.436,.273],.147);
    }
    box(main,ink,0,3.537,.068,8.187,.421,.479,.104);
    box(main,gold,0,3.492,.311,8.061,.086,.081,.028);
    const gates=[-1,1].map(()=>box(main,lit[2],0,.118,.283,.045,.046,2.748));
    const lamp=halo(main,0xff9e23,2.866);lamp.position.set(0,.144,.333);
    const heads=runes.map((rune,j)=>{
      const x=(j-1)*2.374,root=group(main,x,2.539,.131),arm=group(root);
      cylinder(arm,blued,0,.629,0,.224,.949);
      cylinder(arm,gold,0,.575,0,.276,.148);
      box(arm,blued,0,-.104,0,1.419,1.518,1.203,.199);
      dialPlate(k,arm,0,.024,.652,.686,.192,ink);
      bezel(k,arm,0,.024,.746,.638,.052,gold);
      seal(arm,j,lit[j],.777);
      box(arm,gold,0,-.792,0,1.584,.24,1.251,.098);
      box(arm,lit[j],0,-.914,0,1.381,.061,1.068,.031);
      meter(k,root,0,1.08,.541,1.81,.478,"#ffeac6","#39223a")((j+1)+" "+rune);
      halo(arm,hues[j],1.456).position.set(0,.045,.87);
      return {root,arm};
    });
    const tablets=Array.from({length:3},()=>{
      const g=group(),slab=box(g,limestone,0,0,0,2.176,1.839,.351,.164);
      const inlay=group(g);
      for(const d of [-1,1]){
        box(g,m.bronze,0,d*.811,.178,1.843,.036,.033);
        box(g,m.bronze,d*.951,0,.178,.035,1.569,.031);
        for(const d2 of [-1,1])dialPlate(k,g,d*.869,d2*.731,.211,.06,.062,gold,6);
      }
      bezel(k,g,0,0,.176,.682,.022,m.bronze);
      const marks=hues.map((h,j)=>seal(inlay,j,ink,.19));
      const aura=halo(g,0xffd577,2.216);aura.position.z=.216;
      return {g,marks,aura,slab};
    });
    k.sun.intensity=1.353;
    return (s,t)=>{
      const idle=s.mode==="menu",travel=idle?.176*Math.sin(t):s.belt;
      const press=s.hit?clamp((s.hit-.111)*8.687)*(1-clamp((s.hit-.322)/.166)):0;
      slats.forEach((g,j)=>g.position.x=(j-22)*.448+travel%.448);
      heads.forEach(({root,arm},j)=>{
        const clear=clamp(s.hit/.067)*(1-clamp((s.hit-.548)/.061));
        const u=s.head===j?clamp((s.hit-.046)/.099)*(1-clamp((s.hit-.43)/.11)):0;
        const z=s.head===j?u*.166:-clear*1.834;
        arm.position.set(-u*root.position.x,.035-(s.head===j?press*1.119:0),z);
      });
      gates.forEach((g,j)=>g.position.x=(j?1:-1)*half(s));
      const live=current(s);
      lamp.material.opacity=live&&Math.abs(live.x)<=half(s)?.717:.194;
      tablets.forEach(({g,marks,aura,slab},j)=>{
        const p=s.plates[j],n=idle?(j+1)%3:p.id;
        g.position.set(idle?j*2.722-2.722:p.x,.323,.314);
        g.rotation.x=-1.498;g.visible=Math.abs(g.position.x)<10.48;
        slab.material=p.mark===0?basalt:limestone;
        marks.forEach((mark,i)=>{
          mark.visible=i===n;
          if(i===n)for(const line of mark.children)line.material=p.mark===0?m.ruby:p.mark>0||idle?lit[n]:ink;
        });
        aura.material.color.copy(color(hues[n]));aura.material.opacity=idle?.241:p.mark===1?.739:.027;
      });
      k.burst(s,v(s.selectX,.713,.81),.629);
      const d=Math.max(8.556,8.439/k.camera.aspect);
      if(idle)k.look(v(k.portrait?.137:2.096,5.846,k.portrait?15.158:6.377),v(.115,1.716,.166),-.045,53);
      else k.look(v(0,1.147+d*.532,d*.847),v(0,1.147,.137),0,53);
    };
  }
  function flat(c,s){
    c.textAlign="center";c.font=".6px sans-serif";
    c.fillStyle="#febe43";c.fillRect(-half(s),-1.315,half(s)*2,2.63);
    for(const p of s.plates){
      c.fillStyle=p.mark<0?"#efe3cc":"#77bead";c.fillRect(p.x-1.039,-.719,2.078,1.438);
      c.fillStyle="#131527";c.fillText(runes[p.id],p.x,.163);
    }
  }
  return {init,event,step,hud,build,flat,limit:34,shadows:7,night:true,
    choices:["1 안수즈","2 오달라","3 이사"],summary:s=>"정중앙 "+s.perfect+"장 · 실수 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
