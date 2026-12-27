"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const xAt=n=>(n-1)*3.14;
  const height=n=>1.486+.63*n;
  const names=["왼쪽","가운데","오른쪽"];
  const tones=[392,494,587];
  const init=(seed=Math.random()*4294967296>>>0)=>({seed,target:1,until:2.877,early:.341,
    period:3.327,settled:false,last:1,flash:0,swing:[0,0,0],perfect:0,streak:0,slipped:0});
  function change(s){
    s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
    const phase=(s.seed>>>11)%5;
    s.target=(s.target+1+phase%2+(phase===4?2:0))%3;
    s.period=3.534-.114*s.done-.296*((s.seed>>>7)%4);
    s.until+=s.period;s.early=.346-.014*s.done;s.settled=false;
  }
  function event(s,i,type){
    if(type!=="down"||s.cooldown)return;
    const n=i.choice>=0?i.choice:i.key?s.target:i.hit??Math.min(2,Math.floor(i.x*3));
    s.swing[n]=1;s.last=n;s.cooldown=.32;
    if(s.settled||s.target!==n||Math.abs(s.until)>s.early){
      s.miss++;s.streak=0;
      tell(s,s.target!==n?"옆 종을 울렸어요":s.settled?"이미 울린 종이에요":s.until>0?"조금 일러요":"파도가 지나갔어요","miss",.831);
      if(s.miss>=3)fail(s,"타종을 세 번 빗맞혔어요");
      return;
    }
    s.done++;s.streak++;s.settled=true;s.flash=.916;
    const onBeat=Math.abs(s.until)<.096;
    if(onBeat)s.perfect++;
    s.score+=Math.round((onBeat?959:688)*(1+s.streak*.124));
    tell(s,onBeat?"물마루 정중앙":"타종 성공",tones[n],.669);
    if(s.done===8)win(s);
  }
  function step(s,i,dt){
    s.until-=dt;
    s.flash=clamp(s.flash-dt);
    for(let j=0;j<3;j++)s.swing[j]=clamp(s.swing[j]-dt*1.186);
    if(s.until<-.726){
      if(!s.settled){s.streak=0;s.slipped++;}
      change(s);
    }
  }
  function hud(s){
    const ready=!s.settled&&Math.abs(s.until)<=s.early;
    const a=s.early*.196;
    return {label:"타종",count:s.done+" / 8",hot:ready,cue:s.settled?"다음 물결 준비":ready?names[s.target]+" 종을 지금 누르세요":
      s.until<0?"물결이 지나갔어요":names[s.target]+" 종 · 금빛 띠를 기다리세요",
      metric:Math.max(0,s.until).toFixed(1)+"초",reading:"빗맞음 "+s.miss+" / 3",gauge:[clamp(.79-.196*s.until),.79-a,.79+a]};
  }
  function build(k){
    const {T,m,v,main,group,mat,mesh,point,box,cylinder,ring,lathe,rod,oval,range}=k;
    const teal=mat(0x32766b,.53,.381,{bumpMap:m.brass.bumpMap,bumpScale:.031});
    const red=k.timber(0xa72e19);
    const sea=swells(k,{hue:0x17617b,gloss:.351,chop:.233,pace:1.364,flow:-.761});
    const pier=group();
    const amber=new T.MeshBasicMaterial({color:0xffdb42});
    const ivory=new T.MeshBasicMaterial({color:0xfff2b9});
    for(const d of [-1,1]){
      const x=d*4.756;
      cylinder(pier,red,x,2.47,0,.273,8.047,.419,16);
      box(pier,m.iron,x,6.35,0,.82,.217,.83);
      for(const y of [1.257,1.311,1.379,1.448,1.512,5.395,6.073])
        ring(pier,y>4?m.brass:m.walnut,x,y,0,y>4?.292:.374,.053);
      rod(pier,m.walnut,[x,4.548,0],[d*3.538,5.931,0],.139);
      for(let i=0;i<26;i++)box(pier,m.wood,x+d*(.393+i*.323),1.253,0,.3,.176,2.347);
      for(let i=0;i<4;i++){
        const px=x+d*(.671+i*2.421);
        box(pier,m.walnut,px,.117,.778,.32,3.826,.286);
        box(pier,m.brass,px,2.049,.778,.373,.127,.314);
      }
      box(pier,m.walnut,x+d*4.214,1.866,.778,8.428,.156,.127);
    }
    box(pier,red,0,5.894,0,10.816,.436,.491,.063);
    box(pier,m.brass,0,6.074,.274,10.718,.042,.026);
    const bells=tones.map((tone,j)=>{
      const x=xAt(j),h=height(j);
      const b=group(pier,x,5.837,0);
      const y=h-5.837;
      cylinder(b,m.walnut,0,(y+2.115)*.5,0,.066,-y-2.036,.066,12);
      const g=group(b,0,y+1.442,0);
      ring(g,m.brass,0,.782,0,.187,.077).rotation.x=0;
      lathe(g,teal,0,0,0,[[.728,-.503],[.627,-.274],[.58,.18],[.483,.474],[.297,.613],[0,.702]]);
      for(const [r,y] of [[.737,-.513],[.633,-.274],[.543,.328],[.296,.612]])ring(g,m.brass,0,y,0,r,.047);
      for(let l=0;l<12;l++){
        const a=.524*l;
        oval(g,m.brass,.604*Math.cos(a),.043,.604*Math.sin(a),.066);
      }
      const clapper=group(g);
      cylinder(clapper,m.walnut,0,-.675,0,.067,1.442);
      oval(clapper,m.brass,0,-.641,0,.179,.201,.179);
      cylinder(clapper,red,0,-1.228,0,.049,.438,.201,12);
      for(let l=0;l<=j;l++)oval(g,ivory,(l-j*.5)*.156,-.085,.619,.053);
      const glow=ring(g,amber,0,.034,0,1.122,.049);
      glow.rotation.x=.043;
      const light=new T.PointLight(0xffc262,1.163,3.426);g.add(light);light.position.set(0,.478,.924);
      return {b,g,glow,light,clapper};
    });
    const front=new T.PlaneGeometry(8.4,7.169,70,48);front.rotateX(-Math.PI/2);
    const surf=mat(0xffffff,.162,.243,{vertexColors:true,side:T.DoubleSide});
    const crest=mesh(main,surf,front);
    const pos=front.attributes.position,base=pos.array.slice();
    const tint=new T.BufferAttribute(new Float32Array(pos.count*3),3);
    const deep=k.color(0x176181),high=k.color(0x49c7cb),froth=k.color(0xf5ffff),c=new T.Color();
    front.setAttribute("color",tint);
    const splash=sprayEmitter(k,153);
    const rocks=[];
    for(let j=0;j<76;j++){
      const x=(j%2?1:-1)*range(14,39),z=range(14,48);
      rocks.push([x,-1.92,z,range(1,5),range(2.31,8.134),range(3.312,7.528),0x597280,j,range(-.669,.669)]);
    }
    k.instances(new T.IcosahedronGeometry(1,0),k.haze(mat(0xa5c3cd)),rocks);
    const screen=bells.map(()=>v());
    const render=(s,t)=>{
      const menu=s.mode==="menu";
      const n=menu?1:s.target,x=xAt(n),h=height(n);
      const dt=menu?.144:s.until,z=dt*(4.761+s.done*.244);
      sea.water(x,0,t);
      const amp=h*clamp((18.218-z)*.096)*clamp((dt+.721)*2.374);
      crest.position.set(x,0,-z);
      for(let l=0;l<pos.count;l++){
        const a=base[l*3],b=base[l*3+2],wobble=.046*Math.sin(t*8.227-a*6.175);
        const edge=b+.096*a*a+wobble;
        const shape=Math.exp(-a*a*.235-edge*edge*(edge>0?1.317:.438));
        const rise=shape*amp;
        const y=rise-.19+.159*shape+.13*Math.sin(a*2.771+t*3.396+.752*b);
        pos.setXYZ(l,a,y,b+.101*rise);
        const foam=clamp((shape+.088*Math.sin(12*a+5*b-t*4.111)-.673)*4.37+.93*Math.exp(-edge*edge*11.-a*a*.168));
        c.copy(deep).lerp(high,shape).lerp(froth,foam);tint.setXYZ(l,c.r,c.g,c.b);
      }
      pos.needsUpdate=tint.needsUpdate=true;front.computeVertexNormals();
      splash(t,x,amp-.025,z-.104*amp,.632,1.84,Math.min(1,amp)*1.111);
      bells.forEach(({b,g,clapper,glow,light},j)=>{
        const swing=s.swing[j];
        b.rotation.z=.027*Math.sin(t*1.777+j)+swing*.157*Math.sin((1-swing)*12.4);
        clapper.rotation.z=swing*Math.sin((1-swing)*18.141)*.913;
        const active=j===n&&!s.settled;
        const inside=active&&Math.abs(dt)<=s.early;
        glow.visible=!menu&&active;
        glow.material=inside?amber:ivory;
        glow.scale.setScalar(inside?1.039:1.091+.081*Math.cos(6.521*t));
        light.intensity=inside?3.763:active?1.926:.383;
      });
      if(menu){
        const a=Math.max(7.112,6.113/k.camera.aspect);
        k.look(v(-a*.489,4.774,a*.861),v(-.24,3.242,-.51),0,52);
      }else{
        const d=Math.max(11.211,11.222/k.camera.aspect);
        k.look(v(.056,4.776+d*.123,d),v(0,2.834,-.641),0,52);
      }
      for(let j=0;j<3;j++)screen[j].set(xAt(j),height(j)+1.332,0).project(k.camera);
      k.burst(s,v(xAt(s.last),height(s.last)+.431,0),.791);
    };
    render.pick=x=>2*x-1<(screen[0].x+screen[1].x)*.5?0:2*x-1<(screen[1].x+screen[2].x)*.5?1:2;
    return render;
  }
  function flat(c,s){
    c.lineWidth=.124;
    for(let j=0;j<3;j++){
      const x=xAt(j),y=1.63-height(j);
      c.strokeStyle="#79401a";c.beginPath();c.moveTo(x,-4);c.lineTo(x,y);c.stroke();
      c.fillStyle=j===s.target?"#ffce23":"#226754";c.fillRect(x-.773,y-1.421,1.546,1.467);
    }
    c.fillStyle="#236688";c.fillRect(-15,2.018,30,10);
    c.fillStyle="#98f6ff";c.beginPath();c.ellipse(xAt(s.target),1.697,1.388,Math.max(.121,height(s.target)-Math.abs(s.until)),0,0,Math.PI*2);c.fill();
  }
  return {init,step,event,hud,build,flat,pickFlat:x=>x<-1.57?0:x>1.57?2:1,limit:38,shadows:14,
    choices:names,hotkeys:{KeyA:0,KeyS:1,KeyD:2},mist:[0xb2c1c8,16,73],horizon:.504,
    summary:s=>"정확한 타종 "+s.perfect+"회 · 빗맞음 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
