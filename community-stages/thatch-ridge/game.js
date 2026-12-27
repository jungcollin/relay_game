"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const direction=n=>n%2?-1:1;
  const bind=s=>s.cover>=.975&&s.overlap>.489&&s.gust<.342;
  function init(){
    return {cover:0,overlap:.761,fold:0,gust:0,holdTime:0,tucked:0,tying:0,damage:0};
  }
  function event(s,i,type){
    if(type!=="up"||i.drag||i.hold>=.208||s.tying)return;
    if(s.cover<.975)return tell(s,"끝까지 펼치세요","switch",.444);
    if(!bind(s)){
      s.overlap=clamp(s.overlap-.157);s.damage++;
      return tell(s,s.gust>.341?"돌풍 · 짚이 들렸어요":"먼저 꾹 눌러 고정","miss",.627);
    }
    s.cover=1;s.tying=.877;s.done++;
    s.score+=Math.round(964+s.overlap*455+231*(1-s.gust));
    tell(s,"매듭 "+s.done+"/6","hit",.742);
  }
  function step(s,i,dt){
    if(s.tying){
      s.tying=Math.max(0,s.tying-dt);
      if(!s.tying){
        if(s.done===6){s.score+=Math.round((48-s.elapsed)*69);return win(s);}
        s.cover=0;s.overlap=.716-.027*s.done;s.holdTime=0;
      }
      return;
    }
    const gust=Math.sin(s.elapsed*1.457-.964);
    s.gust=clamp((.752+.046*s.done)*Math.max(0,gust)**1.483);
    const push=i.held&&!i.drag&&i.hold>.198;
    if(push&&!s.holdTime){s.feedback="slide";s.tucked++;}
    s.holdTime=push?s.holdTime+dt:0;
    s.fold=approach(s.fold,push?1:0,10.78);
    const drag=i.drag?clamp((i.x-i.startX)*4.775,-1,1):i.ax;
    const laid=direction(s.done)*drag;
    const last=s.cover;
    s.cover=clamp(s.cover+dt*laid*(.404-.012*s.done)*(1-.79*s.gust));
    if(s.cover>.033){
      const erosion=s.gust*(.316+s.done*.053)*(1-s.fold);
      s.overlap=clamp(s.overlap+dt*(s.fold*.612-erosion)-(s.cover-last)*.16);
      if(s.overlap<.071)return fail(s,"돌풍에 이엉이 벗겨졌어요");
    }
  }
  function hud(s){
    const press=s.gust>.361||s.cover>=.975&&s.overlap<.49;
    const cue=bind(s)?"탭 · 묶기":press&&s.cover>.03?s.gust>.361?"돌풍 · 꾹 누르기":"꾹 눌러 겹치기":direction(s.done)===1?"오른쪽으로 펼치기 →":"← 왼쪽으로 펼치기";
    return {label:"이엉",count:s.done+"/6",cue,metric:"겹침",reading:"펼침 "+Math.round(s.cover*100)+"%",
      gauge:[s.overlap,.49,1],hot:s.gust>.417||s.overlap<.233};
  }
  function build(k){
    const {T,main,mesh,group,box,rod,cylinder,mat,m,color,range,look,v}=k;
    const field=pasture(k,{length:18,edge:13.4});
    field.fence(-8,8,9,8);field.fence(9,-9,9,8);field.bake();
    const straw=k.texture(strawMap);
    const hay=[0xffe7b4,0xecc887,0xffdaa3].map(tint=>mat(tint,0,.838,{map:straw,bumpMap:straw,bumpScale:.087}));
    const walls=mat(0xffefcb,.011,.878);
    const slope=.587,depth=4.98;
    const roof=group(main,0,3.186,3.954);
    roof.rotation.x=slope;
    box(main,walls,0,1.486,0,6.832,2.934,6.881);
    const crown=3.186+depth*Math.sin(slope);
    for(const d of [-1,1]){
      box(main,m.wood,0,2.854,d*3.433,7.393,.268,.274);
      for(let j=-2;j<=2;j++)box(main,m.wood,j*1.559,1.527,d*3.456,.181,3.05,.173);
      box(main,m.wood,d*3.314,1.527,0,.234,3.076,.239);
      rod(main,m.walnut,[d*3.374,2.89,-3.658],[d*3.374,crown,-.121],.142);
      rod(main,m.walnut,[d*3.374,2.89,3.658],[d*3.374,crown,-.121],.142);
    }
    box(main,m.wood,0,.284,0,7.921,.562,7.856);
    box(main,m.walnut,0,.443,4.285,3.631,.203,.837);
    box(main,m.wood,0,.238,4.612,3.614,.214,.889);
    const lattice=[];
    for(const d of [-1,1]){
      const x=3.328*d;
      k.triangles(main,walls,[[x,2.779,-3.423],[x,2.779,3.423],[x,5.836,0]],
        d>0?[[0,2,1]]:[[0,1,2]]);
      for(const z of [-2.273,-1.144,0,1.144,2.273])box(main,m.wood,x*1.019,2.63,z,.202,5.293-1.14*Math.abs(z),.127);
      box(main,m.walnut,x,3.025,0,.266,.202,6.879);
      for(let j=0;j<2;j++){
        const x=d*(.781+j*1.561),h=j?1.364:2.104,y=2.698-h*.5;
        box(main,m.walnut,x,y,3.476,1.424,h+.139,.116);
        box(main,m.cream,x,y,3.549,1.262,h,.046);
        for(let b=-3;b<=3;b++)lattice.push([x+b*.176,y,-3.59,.044,h,.044]);
        for(let b=-2;b<=2;b++)lattice.push([x,y+b*h*.171,-3.592,1.264,.045,.045]);
      }
      k.vase(main,m.leather,3.072*d,.553,3.777,[[.133,0],[.241,.091],[.281,.363],[.194,.501],[.152,.563],[.206,.597]]);
    }
    k.instances(new T.BoxGeometry(),m.wood,lattice);
    for(let j=0;j<=8;j++){
      const x=(j-4)*.886;
      rod(roof,m.walnut,[x,0,.236],[x,0,-5.063],.124);
    }
    for(let n=0;n<15;n++)box(roof,n%2?m.wood:m.walnut,0,.106,-n*.35,7.66,.125,.139);
    const green=new T.MeshBasicMaterial({color:color(0x3cfda6)});
    const ivory=new T.MeshBasicMaterial({color:color(0xfff3b1)});
    const red=new T.MeshBasicMaterial({color:color(0xff5530)});
    const guide=group(roof);
    for(let n=-13;n<=13;n++)box(guide,ivory,n*.263,0,.064,.131,.045,.038);
    const bundle=new T.CylinderGeometry(.318,.352,1.384,14);
    const stem=new T.CylinderGeometry(.009,.015,1.4,4);
    const ties=new T.TorusGeometry(.333,.021,6,24);
    const rows=Array.from({length:6},(_,j)=>{
      const course=group(roof,0,.342+.139*j,-.286-j*.795);
      const rope=group(course);
      rod(rope,m.walnut,[-3.641,.204,0],[3.641,.204,0],.033);
      const parts=Array.from({length:12},(_,n)=>{
        const pack=group(course,direction(j)*(n-5.5)*.601);
        const p=group(pack);p.rotation.x=-Math.PI/2;
        mesh(p,hay[(j+n)%3],bundle).scale.z=.627;
        const tie=mesh(pack,m.leather,ties,0,0,0);
        tie.scale.y=.665;
        p.add(k.instances(stem,hay[1],Array.from({length:12},()=>{
          const h=range(-.281,.281);
          return [h,range(-.186,.08),-.195*Math.sqrt(1-7.738*h*h),1,1,1,null,0,range(-.066,.066)];
        })));
        return {pack,tie};
      });
      return {course,parts,rope};
    });
    const other=box(main,hay[0],0,4.641,-2.186,7.724,.531,5.375,.193);
    other.rotation.x=-slope;
    const brush=group(roof);
    const broom=box(brush,m.wood,0,.628,.227,.831,.094,.671,.037);
    box(brush,m.walnut,0,.744,.539,.089,.153,1.165,.037);
    for(let j=-3;j<=3;j++)box(brush,m.brass,j*.116,.557,-.104,.047,.231,.042);
    const arrows=group(roof);
    const tips=[-1,1].map(d=>box(arrows,green,0,.779,d*.13,.508,.061,.103).rotateY(d*.538));
    const flies=Array.from({length:49},(_,j)=>mesh(main,hay[j%3],stem));
    return (s,t,i,ending)=>{
      const a=k.focus;
      const idle=s.mode==="menu";
      const current=idle?3:Math.min(5,s.done-(s.tying?1:0));
      const laid=idle?.663:s.cover;
      const dir=direction(current);
      const falling=s.mode==="failed"?clamp(ending*1.68):0;
      for(const [j,{course,parts,rope}] of rows.entries()){
        const active=j===current;
        const count=j<current?12:active?laid*12:0;
        const done=!idle&&j<s.done||idle&&j<current;
        course.visible=count>.005;
        rope.visible=done;
        for(const [n,{pack,tie}] of parts.entries()){
          const u=clamp(count-n);
          pack.visible=u>.005;
          pack.scale.x=.18+.82*u;
          const lift=!done?s.gust*(1-s.fold)*(.256+.674*(1-s.overlap))+.116*(1-u):0;
          pack.rotation.x=lift*(.819+.23*Math.sin(t*16+n));
          pack.position.y=lift*.574+falling*(active?1.42+.379*Math.sin(n):0);
          pack.position.z=active?falling*1.195:0;
          tie.visible=done;
        }
      }
      const row=rows[current].course;
      const z=row.position.z;
      const h=row.position.y;
      guide.position.set(0,h-.039,z);
      brush.position.set(dir*(laid-.5)*6.723,h-.227-s.fold*.177,z);
      brush.rotation.z=.115*Math.sin(t*3.76)*(1-s.fold);
      broom.material=s.fold>.336?m.brass:m.wood;
      arrows.position.set(dir*clamp((laid-.5)*6.723+1.036,-2.93,2.923),h-.263,z);
      arrows.scale.x=dir;
      for(const tip of tips)tip.material=s.gust>.381?red:green;
      brush.visible=arrows.visible=guide.visible=!s.tying&&s.mode==="running";
      for(const [n,reed] of flies.entries()){
        reed.visible=!k.reduced&&s.gust>.304;
        const q=(n*.338+t*.973)%1;
        reed.position.set(10*q-5,4.017+q*1.986+Math.sin(n*6.057)*.765,1.157+2.473*Math.sin(n*2.31));
        reed.rotation.set(t*2.153+n,1.144,q*7.37+n);reed.scale.y=.347;
      }
      const focus=clamp(s.done-(s.tying?s.tying/.877:0),0,5);
      const middle=3.16+focus*.613;
      const run=3.59-focus*.681;
      const back=k.portrait?14.292:7.591;
      look(v(lerp(-1.729,8.417,a),middle+lerp(back*.636,3.151,a),run+lerp(back,back*.683,a)),
        v(0,lerp(middle+.396,4.471,a),lerp(run-.635,1.651,a)),0,55);
      roof.updateWorldMatrix(true,false);
      k.burst(s,roof.localToWorld(v(0,h+.147,z)),.613);
    };
  }
  function flat(c,s){
    c.fillStyle="#715030";c.fillRect(-3.684,-4,7.368,9);
    for(let j=0;j<=s.done;j++){
      const q=j<s.done?1:s.cover;
      c.fillStyle=j<s.done?"#deb262":"#ffe2aa";
      c.fillRect(-3.684*direction(j),3.741-1.424*j,7.368*q*direction(j),-1.279);
    }
  }
  return {init,event,step,hud,build,flat,limit:48,shadows:15,mist:[0xe4e4d6,21,67],
    summary:s=>"이엉 6줄 · 바람막이 "+s.tucked+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
