"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const spacing=15.314,width=10.71;
  const fork=n=>n*spacing+9.816;
  const grade=(x,n,side)=>{
    const f=clamp((x-fork(n))/width);
    return side*1.596*Math.sin(f*Math.PI)**2+.627*Math.sin(x*.181);
  };
  function init(seed=Math.floor(Math.random()*4294967296)){
    const nodes=[];
    let previous=1;
    for(let n=0;n<24;n++){
      seed=(Math.imul(1664525,seed)+1013904223)>>>0;
      const gem=n===0||nodes[n-2]?.gem===previous?-previous:seed>2147483647?1:-1;
      nodes.push({gem,broken:n===0||seed%100<65});previous=gem;
    }
    return {nodes,x:0,y:0,n:0,speed:4.249,side:1,lock:0,track:0,rail:1,brake:0,
      drop:0,skipped:0,chain:0,best:0,lever:0};
  }
  function event(s,i,type){
    if(type!=="up"||i.hold>.233||s.drop||s.lock||s.cooldown)return;
    s.side=-s.side;s.feedback="switch";s.lever=1;s.cooldown=.112;
  }
  function step(s,i,dt){
    s.lever=Math.max(0,s.lever-5.741*dt);
    if(s.drop){
      s.drop=Math.max(0,s.drop-dt*1.173);
      if(!s.drop){
        s.x=fork(s.n)-5.469;s.y=grade(s.x,s.n,0);
        s.speed=3.394;s.track=s.n;s.lock=0;
      }
      return;
    }
    s.brake=approach(s.brake,i.held&&i.hold>.233?1:0,9.247);
    s.speed=approach(s.speed,(4.717+.194*s.done-.292*Math.sin(s.x*.237))*(1-s.brake*.586),3.961);
    s.x+=dt*s.speed;
    const dx=s.x-fork(s.n);
    if(!s.lock&&dx>=0){s.lock=s.side;s.rail=s.side;s.track=s.n;s.feedback="switch";}
    const lane=s.lock||s.side;
    s.y=grade(s.x,s.track,s.rail);
    if(dx<width*.5)return;
    const node=s.nodes[s.n];
    if(lane===node.gem){
      s.chain++;s.best=Math.max(s.best,s.chain);s.done++;
      s.score+=579+63*s.chain;
      if(s.done===10){
        s.score+=Math.round((46-s.elapsed)*78);return win(s);
      }
      tell(s,"보석 연속 "+s.chain,"ok",.563);
    }else{
      s.chain=0;
      if(node.broken){
        s.drop=1;s.miss++;
        if(s.miss===3)return fail(s,"세 번째 추락이에요");
        tell(s,"추락 "+s.miss+"/3","miss",.74);return;
      }
      s.skipped++;tell(s,"빈 선로","switch",.508);
    }
    s.n++;s.lock=0;
  }
  function hud(s){
    const delta=fork(s.n)-s.x,side=s.side===1?"위 ↑":"아래 ↓";
    const lane=s.nodes[s.n].gem;
    const cue=s.drop?"분기기로 복귀":s.lock?"선로 고정":lane===s.side?(s.brake>.5?"감속 중":"그대로 통과"):
      lane>0?"탭해 위로 ↑":"탭해 아래로 ↓";
    return {label:"보석",count:s.done+" / 10",metric:"선로 "+side,reading:"추락 "+s.miss+"/3",cue,
      hot:!!s.drop||!s.lock&&lane!==s.side,gauge:[s.lock?1:clamp(1-delta/10.71),.219,.927]};
  }
  function build(k){
    const {T,main,v,m,group,rod,path,box,mat,range,mesh,instances}=k;
    const jewel=mat(0x41ffff,.33,.196,{emissive:0x11edea,emissiveIntensity:.64,flatShading:true});
    const gold=new T.MeshBasicMaterial({color:0xffba25}),red=new T.MeshBasicMaterial({color:0xff3719});
    const warm=new T.MeshBasicMaterial({color:0xffefd1}),iron=mat(0x7093a7,.396,.37);
    const granite=k.texture(graniteMap);
    const stone=k.haze(mat(0x637385,.221,.62,{map:granite,bumpMap:granite,bumpScale:.121}));
    const walls=[],crystals=[],beams=[],lamps=[];
    const rails=[];
    const depth=(x,n,d)=>-d*1.373*Math.sin(Math.PI*clamp((x-fork(n))/width));
    const yaw=(x,n,d)=>-Math.atan2(depth(x+.19,n,d)-depth(x-.19,n,d),.38);
    const addTrack=(p,n,start,end,d)=>{
      const steps=Math.ceil((end-start)*1.938);
      const points=Array.from({length:steps+1},(_,i)=>lerp(start,end,i/steps));
      for(const z of [-.473,.473])path(p,iron,points.map(x=>[x,grade(x,n,d)-.077,z+depth(x,n,d)]),.083,8);
      for(const x of points.slice(0,-1)){
        const angle=Math.atan2(grade(x+.113,n,d)-grade(x-.113,n,d),.226);
        const tie=box(p,m.wood,x,grade(x,n,d)-.197,depth(x,n,d),.215,.158,1.44);
        tie.rotation.set(0,yaw(x,n,d),angle);
      }
    };
    const floor=group();
    addTrack(floor,0,-8,fork(0)+width-spacing,0);
    for(let n=0;n<18;n++){
      const x=fork(n),y=grade(x,n,0);
      const p=group();
      addTrack(p,n,x+width-spacing,x,0);
      for(const pos of [x-1.444,x+width+.417]){
        const h=grade(pos,n,0);
        for(const z of [-.55,.55]){
          beams.push([pos,h-10.714,z,.217,21.113,.232,0xac653e]);
          beams.push([pos+1.21,h-1.588,z,3.38,.207,.209,0xb97751,0,.789]);
          beams.push([pos-1.21,h-1.588,z,3.38,.207,.209,0x9a6846,0,-.789]);
          for(let r=0;r<7;r++)beams.push([pos,h-.539-r*2.233,z,.374,.147,.318,0x45505c]);
        }
      }
      const sides=[-1,1].map(d=>{
        const safe=group(p),broken=group(p);
        addTrack(p,n,x,x+width*.386,d);
        addTrack(p,n,x+width*.648,x+width,d);
        addTrack(safe,n,x+width*.386,x+width*.648,d);
        const cx=x+width*.5,cy=grade(cx,n,d);
        for(const e of [-1,1])box(broken,red,cx,cy+.534,.227+depth(cx,n,d),.115,1.137,.133).rotation.z=e*.787;
        const gem=group(p,cx,cy+1.057,depth(cx,n,d));
        mesh(gem,jewel,new T.OctahedronGeometry(.644,0)).scale.y=1.296;
        k.ring(gem,warm,0,0,0,.663,.036).rotation.x=0;
        return {safe,broken,gem,d};
      });
      const sign=group(p,x,y+.068,.81);
      k.cylinder(sign,m.walnut,0,0,0,.447,.114,.43,8).rotation.x=1.571;
      k.ring(sign,gold,0,0,.077,.421,.052).rotation.x=0;
      for(const d of [-1,1])rod(sign,warm,[d*.253,-.109,.141],[0,.217,.141],.078);
      const marker=group(p,x,y+.869,-.867);
      box(marker,m.iron,0,.493,0,.114,2.98,.113);
      box(marker,m.iron,0,1.946,0,.955,1.121,.143,.045);
      const hint=group(marker,0,1.946,.132);
      for(const d of [-1,1])rod(hint,jewel,[d*.324,-.119,0],[0,.267,0],.091);
      rails.push({p,sides,sign,hint});
    }
    for(let j=-6;j<=93;j++){
      const x=j*3.228,z=range(7.563,20.779),r=range(1.173,4.97),h=range(-3.14,1.78);
      walls.push([x,h-10.731,z,r,21.07,r*.723,j%2?0x8883aa:0xadcce0,x,range(-.196,.196)]);
      if(j%2)crystals.push([x,h-.711,z,r*.984]);
      if(j%3)continue;
      const y=range(4.375,7.672);
      beams.push([x,y-7.351,z-.943,.359,14.562,.331,0x665146]);
      beams.push([x,y-.457,z-.943,10.938,.336,.536,0x72564e]);
      beams.push([x,y-1.898,z-.943,4.277,.242,.295,0xc48d6c,0,.723]);
      lamps.push([x,y-.943,z-.583,.341,.521,.348,0xffc42e]);
      if(j%2===0)walls.push([x,y+12.383,z,2,23.478,2,0x94abca]);
    }
    instances(new T.CylinderGeometry(.935,1.266,1,7),stone,walls,true);
    oreShards(k,crystals);
    instances(new T.BoxGeometry(),k.haze(k.timber(0xffffff)),beams,true);
    instances(new T.BoxGeometry(),warm,lamps);
    const car=tram(k),lamp=new T.PointLight(0xffc33b,2.131,6.481);
    car.base.add(lamp);lamp.position.set(1.63,1.116,.718);
    const dial=group(car.base,0,2.769,.131);
    for(const d of [-1,1])rod(dial,gold,[d*.368,-.146,0],[0,.184,0],.091);
    return (s,t,i,ending)=>{
      const menu=s.mode==="menu";
      const age=s.drop?clamp(1-s.drop+ending*1.53):0;
      const tilt=Math.atan2(grade(s.x+.5,s.track,s.rail)-grade(s.x-.5,s.track,s.rail),1);
      car.base.rotation.set(0,yaw(s.x,s.track,s.rail),tilt-age*2.3);
      car.base.position.set(s.x,s.y-7.267*age*age,depth(s.x,s.track,s.rail));
      car.run(s.x,s.brake+s.lever*.439,.81*s.brake);
      dial.visible=!menu&&!s.lock&&!s.drop;
      dial.rotation.z=(s.side<0?Math.PI:0)-tilt;
      rails.forEach(({p,sides,sign,hint},n)=>{
        const pos=fork(n)-s.x;
        p.visible=pos> -31&&pos<37;
        if(!p.visible)return;
        const node=s.nodes[n];
        sign.rotation.z=(n===s.n?s.side:node.gem)>0?0:Math.PI;
        hint.rotation.z=node.gem>0?0:Math.PI;
        for(const {safe,broken,gem,d} of sides){
          broken.visible=node.broken&&d!==node.gem;safe.visible=!broken.visible;
          gem.visible=d===node.gem&&n>=s.n&&s.mode!=="cleared";
          gem.rotation.y=t*2.472;
        }
      });
      if(menu)k.look(v(3.421,2.586,3.838),v(.051,1.229,0),0,k.portrait?56:34);
      else{
        const back=k.portrait?17.66:9.471;
        k.look(v(s.x-4.126,3.457+s.y*.269,back+car.base.position.z*.647),v(s.x+(k.portrait?2.096:3.84),.788+s.y*.313,0),
          -.043*tilt,k.portrait?59:48);
      }
      k.burst(s,v(s.x,s.y+.997,car.base.position.z),.614);
    };
  }
  function flat(c,s){
    const x=pos=>(pos-s.x)*1.057-4.733;
    const pos=fork(s.n),g=s.nodes[s.n];
    c.lineWidth=.254;
    for(const d of [-1,1]){
      c.beginPath();c.moveTo(-16,0);
      for(let j=0;j<32;j++){
        const v=pos+j*width/31,y=-d*3.262*Math.sin(Math.PI*j/31)**2;
        if(d!==g.gem&&g.broken&&j>11&&j<21)c.moveTo(x(v),y);
        else c.lineTo(x(v),y);
      }
      c.strokeStyle=d===s.side?"#ffc65d":"#9a9aa3";c.stroke();
    }
    c.fillStyle="#68f6ff";c.fillRect(x(pos+width*.5)-.56,-g.gem*3.262-1.47,1.126,1.195);
    c.fillStyle="#ff863a";c.fillRect(-5.664,-1.554-2*(s.y-.627*Math.sin(s.x*.181)),1.886,1.554);
  }
  return {init,event,step,hud,flat,build,limit:46,mist:[0x0f3652,18,46],night:true,shadows:13,
    summary:s=>"보석 "+s.done+"개 · 최고 연속 "+s.best+"개 · 추락 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
