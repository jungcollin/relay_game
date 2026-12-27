"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const targets=[.5,.58,.66,.54];
  const pitch=t=>Math.round(140+420*t);
  function init(){return {tension:[.164,.747,.272,.376],locked:[false,false,false,false],
    lug:0,start:0,radius:0,ring:0,hit:0,tests:0,perfect:0};}
  const band=s=>.066-.006*s.done;
  function change(s,value){
    const j=s.lug;
    if(s.locked[j])return;
    const was=s.tension[j];
    s.tension[j]=clamp(value,.051,1);
    for(const n of [(j+1)%4,(j+3)%4])if(!s.locked[n])
      s.tension[n]=clamp(s.tension[n]+.191*(s.tension[j]-was),.051,1);
    if(s.tension.some(v=>v>.931))fail(s,"가죽이 찢어졌어요");
  }
  function strike(s){
    const j=s.lug;
    s.tests++;s.hit=j;s.ring=.537;
    const diff=s.tension[j]-targets[j],hz=pitch(s.tension[j]);
    if(s.locked[j])return tell(s,"조율 완료",hz,.511);
    if(Math.abs(diff)>band(s))return tell(s,diff>0?"높음 · 안으로":"낮음 · 바깥으로",hz,.713);
    s.locked[j]=true;s.done++;s.score+=Math.round(1176-Math.abs(diff)*7141);
    if(Math.abs(diff)<.021)s.perfect++;
    tell(s,j+1+"번 고리 조율 성공",hz,.647);
    if(s.done===4){s.score+=Math.round((34-s.elapsed)*40);win(s);}
  }
  function event(s,i,type){
    if(type==="key"){
      if(i.ax&&!i.ay)s.lug=(s.lug+i.ax+4)%4;
      return;
    }
    const [x,y]=i.hit||[(i.x-.5)*11.78,(.5-i.y)*25.492],r=Math.hypot(x,y);
    if(type==="down"){
      if(!i.key&&r>1.574)s.lug=(Math.round(Math.atan2(x,y)*2/Math.PI)+4)%4;
      s.start=s.tension[s.lug];s.radius=r;
    }else if(type==="move"&&i.drag)change(s,s.start+(r-s.radius)*.323);
    else if(type==="up"&&!i.drag)strike(s);
  }
  function step(s,i,dt){
    const prev=s.ring;
    s.ring=Math.max(0,s.ring-dt);
    if(prev>.301&&s.ring<=.301)s.feedback=pitch(targets[s.hit]);
    if(i.ay)change(s,s.tension[s.lug]-i.ay*.346*dt);
    for(let j=0;j<4;j++){
      if(!s.locked[j]&&(s.lug!==j||!i.held&&!i.ay))s.tension[j]=Math.max(.051,s.tension[j]-.0086*dt);
    }
  }
  function hud(s){
    const j=s.lug,t=s.tension[j],target=targets[j],low=target-band(s),high=target+band(s);
    return {label:"조율",count:s.done+" / 4",metric:j+1+"번 · 목표 "+pitch(target)+" Hz",reading:pitch(t)+" Hz",
      gauge:[t,low,high],hot:t>.831,cue:s.locked[j]?"다른 고리를 고르세요":t<low?"바깥으로 당기기":t>high?"안쪽으로 풀기":"탭으로 시험타"};
  }
  function build(k){
    const {T,v,group,main,m,box,mesh,mat}=k;
    const red=mat(0xc22a17,.136,.387),black=mat(0x172a2a),gold=k.metal(0xffc969),rope=mat(0xd2ac77);
    const drum=group(main,0,0,0);
    box(main,m.walnut,0,-4.558,-1.016,7.941,.54,3.372,.101);
    for(const d of [-1,1]){
      k.rod(main,m.ruby,[d*2.838,-4.452,-1.922],[d*2.838,-.931,-1.922],.184);
      k.rod(main,gold,[d*2.838,-4.452,.125],[d*2.838,-1.933,-1.922],.089);
    }
    k.contact(main,0,-4.846,-1.171,12.518,6.31);
    const shell=k.lathe(drum,red,0,0,0,[[3.043,-2.738],[3.257,-2.61],[3.557,-1.49],[3.457,-.772],[3.203,-.23],[3.114,-.077]]);
    shell.rotation.x=Math.PI*.5;
    for(const h of [-2.661,-.169]){
      dialPlate(k,drum,0,0,h-.254,3.318,.28,black,96);
      bezel(k,drum,0,0,h+.116,3.318,.063,gold);
    }
    const canvas=document.createElement("canvas");canvas.width=canvas.height=768;
    const c=canvas.getContext("2d");c.translate(384,384);
    c.fillStyle="#ffdeab";c.fillRect(-384,-384,768,768);
    c.fillStyle="#99310f12";
    for(let n=0;n<11624;n++)c.fillRect(k.range(-384,384),k.range(-384,384),k.range(.5,2),k.range(.5,2));
    for(const color of ["#cc3319","#05707b","#ffa516"]){
      c.fillStyle=color;c.beginPath();c.moveTo(0,0);
      c.bezierCurveTo(-67,-18,-88,-149,0,-182);c.arc(0,0,182,-Math.PI/2,Math.PI/6);
      c.bezierCurveTo(85,149,-18,66,0,0);c.fill();c.rotate(2*Math.PI/3);
    }
    c.strokeStyle="#633623";
    for(const r of [186,192,309,334,351]){
      c.lineWidth=r===334?11:3;c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.stroke();
    }
    const skin=new T.CanvasTexture(canvas);skin.encoding=T.sRGBEncoding;
    const sheet=new T.RingGeometry(.001,3.174,88,32);
    mesh(drum,mat(0xffffff,.021,.677,{map:skin}),sheet);
    const attr=sheet.attributes.position;
    for(let j=0;j<24;j++){
      const a=j*Math.PI/12,b=a+Math.PI/24;
      k.oval(drum,gold,3.226*Math.sin(a),3.226*Math.cos(a),.051,.069);
      for(const d of [-1,1]){
        const q=b+d*Math.PI/24;
        k.rod(drum,rope,[3.338*Math.sin(q),3.338*Math.cos(q),-.165],[3.618*Math.sin(b),3.618*Math.cos(b),-1.713],.045);
      }
    }
    const mint=new T.MeshBasicMaterial({color:0x69fdeb}),amber=new T.MeshBasicMaterial({color:0xffb720});
    const lugs=targets.map((_,j)=>{
      const mount=group(drum);mount.rotation.z=-j*Math.PI*.5;
      box(mount,m.bronze,0,3.328,.122,.48,1.336,.28,.052);
      const cap=group(mount);
      dialPlate(k,cap,0,0,.263,.538,.216,black);
      const rim=bezel(k,cap,0,0,.357,.53,.086,gold);
      const label=group(cap);label.rotation.z=j*Math.PI*.5;
      inscription(k,label,0,0,.387,.416,""+(j+1));
      return {rim,cap};
    });
    const arm=group(drum);
    k.rod(arm,m.wood,[0,0,0],[2.117,-1.381,.588],.087);
    k.rod(arm,red,[1.571,-1.036,.433],[2.209,-1.424,.647],.113);
    k.oval(arm,red,0,0,0,.299);bezel(k,arm,0,0,0,.292,.026,gold);
    const wave=bezel(k,drum,0,0,.097,1,.027,new T.MeshBasicMaterial({color:0xfff8db,transparent:true}));
    let width,height;
    function draw(s,t){
      const idle=s.mode==="menu";
      height=Math.max(13.672,11.78/k.camera.aspect);width=height*k.camera.aspect;
      k.look(v(idle?5.613:0,idle?3.516:0,height/1.06342),v(0,0,0));
      lugs.forEach(({rim,cap},j)=>{
        cap.position.y=3.047+.827*s.tension[j];
        rim.material=s.locked[j]?mint:s.lug===j?amber:gold;
      });
      const a=s.hit*Math.PI/2,x=Math.sin(a)*1.51,y=Math.cos(a)*1.51,u=1-s.ring/.537;
      arm.visible=idle||s.ring>0;arm.position.set(x,y,.337+u*u*1.794);
      arm.rotation.y=-u*.427;
      wave.visible=!!s.ring;wave.material.opacity=(1-u)*.891;
      wave.position.set(x*(1-u),y*(1-u),.13);wave.scale.setScalar(.239+u*2.816);
      if(s.ring||attr.getZ(3)){
        for(let n=0;n<attr.count;n++){
          const dx=attr.getX(n),dy=attr.getY(n),dist=Math.hypot(dx-x,dy-y);
          const age=u*8.5-dist,r=Math.hypot(dx,dy)/3.174;
          attr.setZ(n,k.reduced||age<0?0:-.224*(1-r*r)*Math.sin(age*4.64)*Math.exp(-age*.427)*(1-u));
        }
        attr.needsUpdate=true;sheet.computeVertexNormals();
      }
      k.burst(s,v(x,y,.166),.34);
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*11.78/width,.5+(y-.5)*25.492/height];
    draw.pick=(x,y)=>[(x-.5)*width,(.5-y)*height];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*11.78,(.5-y)*25.492];
  function flat(c,s){
    c.fillStyle="#f4ce89";c.beginPath();c.arc(0,0,3.196,0,Math.PI*2);c.fill();
    s.tension.forEach((t,j)=>{
      c.fillStyle=s.locked[j]?"#30d191":s.lug===j?"#ffac18":"#ad4136";
      const a=j*Math.PI/2,r=3.061+t*.841;
      c.beginPath();c.arc(r*Math.sin(a),-r*Math.cos(a),.521,0,Math.PI*2);c.fill();
    });
  }
  return {init,step,event,hud,build,flat,limit:34,shadows:8,pickFlat:(x,y)=>[x,y],
    summary:s=>"정확한 음 "+s.perfect+"개 · 시험타 "+s.tests+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
