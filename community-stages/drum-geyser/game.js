"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  function next(s){
    s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;
    s.drum=(s.drum+1+Math.floor(s.seed/4294967296*3))%4;
    s.left=1.531-.057*s.done+(s.seed%113)*.006;
    s.vent=.831-.035*s.done;
  }
  function init(seed=Math.floor(Math.random()*4294967296)){
    const s={seed,drum:seed%4,left:0,done:0,vent:0,stroke:0,last:-1,perfect:0,streak:0,best:0};
    next(s);s.left+=.739;return s;
  }
  function strike(s,j){
    if(s.cooldown)return;
    const gap=s.left;
    s.last=j;s.stroke=j<0?0:1;s.cooldown=.332;
    if(j!==s.drum||gap>.056||gap< -s.vent){
      const why=j<0?"놓침":s.drum===j?"조금 빨라요":"다른 북이에요";
      s.miss++;s.streak=0;
      if(s.miss===3)return fail(s,j<0?"물기둥을 놓쳤어요":"세 번째 헛손질이에요");
      tell(s,why+" · "+s.miss+"/3","miss",.548);
    }else{
      const error=Math.abs(gap+s.vent*.414);
      const precise=error<.136;
      s.done++;
      if(precise){s.perfect++;s.streak++;}else s.streak=0;
      s.best=Math.max(s.best,s.streak);
      s.score+=Math.round(983-604*error)+s.streak*48;
      tell(s,precise?"정점 ×"+s.streak:"타격 성공",158+j*49,.49);
      if(s.done===10)return win(s);
    }
    next(s);
  }
  function event(s,i,type){
    if(type!=="down")return;
    if(i.key&&i.choice<0)return;
    const n=i.choice>=0?i.choice:i.hit??(Number(i.x>.5)+2*Number(i.y>.5));
    if(n>=0)strike(s,n);
  }
  function step(s,i,dt){
    s.stroke=Math.max(0,s.stroke-dt*3.873);
    const before=s.left;s.left-=dt;
    if(s.left< -s.vent)strike(s,-1);
    else if(before>0&&s.left<=0)s.feedback="slide";
    else if(before>s.vent&&s.left<=s.vent)s.feedback="switch";
  }
  function hud(s){
    const wait=s.left>s.vent,open=s.left<=0;
    const cue=wait?"김이 나는 북을 찾으세요":(s.drum+1)+"번 "+(open?"지금 탭":"준비");
    return {label:"울림",count:s.done+" / 10",cue,hot:open,metric:"분출",reading:"실수 "+s.miss+"/3",
      gauge:[clamp(.5-s.left/(s.vent*2)),.5,1]};
  }
  const drums=[[-1.738,-1.882],[1.738,-1.882],[-1.738,1.577],[1.738,1.577]];
  function build(k){
    const {T,m,main,group,mesh,mat,v,instances,range,cylinder,box,ring,rod}=k;
    const pool=swells(k,{hue:0x147d83,flow:.045,pace:.535,chop:.071,gloss:.374,foam:.339});
    const rock=k.texture(graniteMap);
    const stone=k.haze(mat(0xa5c8bf,.043,.849,{map:rock,bumpMap:rock,bumpScale:.127}));
    const dark=mat(0x3b2d29,.201,.611,{map:rock});
    const brass=k.metal(0xf1a748,.458);
    const kelp=mat(0x1a5554,.432,.42);
    const glow=new T.MeshBasicMaterial({color:0xffc722});
    const peak=new T.MeshBasicMaterial({color:0xfffdc1});
    const calcite=[],runes=[];
    for(let j=0;j<43;j++){
      const a=j*Math.PI/21.5;
      const r=range(5.029,5.317),x=r*Math.sin(a),z=r*Math.cos(a);
      calcite.push([x,-.243,z,.566,range(.318,.566),.789,0xb0c7bb,a]);
      for(let l=0;l<3;l++){
        const d=range(9,27),h=range(.461,3.881);
        calcite.push([d*Math.sin(a),-.155,d*Math.cos(a),range(1.242,3.611),h,1.945,l%2?0xffda90:0x98bd8a,a]);
      }
      runes.push([Math.sin(a)*4.941,.229,Math.cos(a)*4.941,.093,.066,.331,0xffc445,a]);
    }
    instances(new T.DodecahedronGeometry(1,0),stone,calcite,true);
    instances(new T.BoxGeometry(),brass,runes);
    const rim=ring(main,brass,0,.157,0,4.419,.069);
    const colors=[0xa83922,0x128580,0x3f56a3,0xbd6624];
    const devices=drums.map(([x,z],j)=>{
      const base=group(main,x,0,z);
      const drum=group(base),paint=mat(colors[j],.164,.47);
      cylinder(base,stone,0,.169,0,1.434,.527,1.646,13);
      cylinder(drum,dark,0,.627,0,1.326,.781,1.166,20);
      cylinder(drum,paint,0,.739,0,1.342,.547,1.321,24);
      for(let n=0;n<19;n++){
        const a=n*2*Math.PI/19,b=a+Math.PI/19;
        const point=(a,y)=>[1.361*Math.cos(a),y,1.361*Math.sin(a)];
        for(const d of [-1,1])rod(drum,brass,point(a,.437),point(a+d*(b-a),1.092),.025);
        cylinder(drum,brass,1.137*Math.cos(a),1.198,1.137*Math.sin(a),.048,.079,.079,7);
      }
      ring(drum,brass,0,.431,0,1.34,.083);
      ring(drum,kelp,0,1.044,0,1.346,.086);
      cylinder(drum,brass,0,1.086,0,1.347,.164);
      const pad=cylinder(drum,k.timber(0xffe1a9),0,1.167,0,1.196,.07);
      ring(drum,paint,0,1.197,0,1.009,.044);
      ring(drum,dark,0,1.198,0,.923,.018);
      for(let r=0;r<=j;r++){
        const x=(r-j*.5)*.229;
        box(drum,paint,x,1.219,.309,.132,.038,.443).rotation.y=-.245;
      }
      cylinder(drum,kelp,0,1.21,-.318,.273,.068);
      ring(drum,brass,0,1.249,-.318,.283,.047);
      const spring=group(drum,0,1.289,-.318);
      const spray=geyser(k,spring,true);
      const signal=ring(drum,glow,0,1.219,0,1.312,.093);
      const wave=ring(drum,peak,0,1.243,0,1,.031);
      const ripple=ring(base,peak,0,.111,0,1.402,.028);
      return {drum,pad,signal,wave,spray,ripple};
    });
    const mallet=group();
    cylinder(mallet,m.walnut,0,0,1.144,.081,2.523,.116).rotation.x=1.571;
    cylinder(mallet,m.ruby,0,0,0,.244,.773,.244,12);
    for(const d of [-1,1]){
      cylinder(mallet,m.cream,0,d*.379,0,.225,.107);
      cylinder(mallet,brass,0,d*.242,0,.251,.089);
    }
    const lamp=new T.PointLight(0xffcf36,2.643,4.727);main.add(lamp);
    function render(s,t,i,ending){
      const menu=s.mode==="menu";
      pool.water(0,0,t);
      rim.rotation.z=.014*t;
      devices.forEach(({drum,pad,signal,wave,spray,ripple},j)=>{
        const current=menu?j===0:j===s.drum&&s.left<s.vent;
        const open=current&&(menu||s.left<=0);
        const stroke=s.last===j?s.stroke:0;
        const f=clamp(-s.left/s.vent);
        const amount=menu?.818:open?.548+2.311*Math.sin(f*Math.PI):.523;
        spray(t+j,current?amount:0);
        drum.position.y=-stroke*.263;
        signal.visible=current;
        signal.material=open?glow:peak;
        signal.scale.setScalar(open?1.084:1-.344*clamp(s.left/s.vent));
        wave.visible=open;
        wave.scale.setScalar(.871+.483*(menu?(t%1):f));
        ripple.visible=stroke>0;
        ripple.scale.setScalar(1.094+(1-stroke)*.483);
        pad.material.emissive.setHex(open?0xffb339:stroke>.17?0x26c99a:0x000000);
      });
      const [x,z]=drums[Math.max(0,s.last)];
      mallet.visible=s.stroke>0;
      mallet.position.set(x,1.382+(1-s.stroke)*2.687,z+.21);
      mallet.rotation.set(-.314+1.23*(1-s.stroke),x*.34,0);
      lamp.position.set(drums[s.drum][0],2.764,drums[s.drum][1]);
      lamp.intensity=menu?0:s.left<0?2.981:0;
      if(menu)k.look(v(2.371,4.015,6.635),v(-.286,1.428,.062),0,k.portrait?67:44);
      else k.look(k.portrait?v(0,12.766,7.561):v(0,9.817,5.844),v(0,1,.123),0,k.portrait?61:54);
      k.burst(s,v(x,1.56,z),.633);
    }
    const eye=new T.Raycaster(),plane=new T.Plane(v(0,1,0),-1.14),hit=v();
    render.cursor=(x,y)=>{
      const [u,z]=drums[Number(x>.5)+2*Number(y>.5)];return k.screen(k.v(u,1.14,z));
    };
    render.pick=(x,y)=>{
      eye.setFromCamera(new T.Vector2(2*x-1,1-2*y),k.camera);
      if(!eye.ray.intersectPlane(plane,hit))return -1;
      const j=(hit.x>0?1:0)+(hit.z>-.153?2:0);
      return Math.hypot(hit.x-drums[j][0],hit.z-drums[j][1])<1.866?j:-1;
    };
    return render;
  }
  function flat(c,s){
    drums.forEach(([x,z],j)=>{
      const active=j===s.drum&&s.left<s.vent;
      c.fillStyle=active?s.left<=0?"#ffe73d":"#c5fbf9":"#ac6726";
      c.beginPath();c.arc(x*1.981,z*1.981,2.896,0,Math.PI*2);c.fill();
      c.fillStyle="#12233d";c.font="bold 1.84px sans-serif";c.textAlign="center";
      c.fillText(j+1,x*1.981,z*1.981+.655);
    });
  }
  return {init,event,step,hud,build,flat,limit:36,shadows:8,mist:[0xb7d5d6,14,38],
    hotkeys:{Digit1:0,Digit2:1,Digit3:2,Digit4:3},summary:s=>"정점 "+s.perfect+"회 · 최고 연속 "+s.best+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
