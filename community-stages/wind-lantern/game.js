"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gusts=[[4,-1],[8.5,1],[12.695,1],[16.616,-1],[20.459,1],[24.213,-1],[27.739,-1],[31.264,1],[34.574,-1],[37.815,1]];
  const mid=z=>3.316*Math.sin(z*.126);
  const height=z=>.087*z-.613*Math.sin(Math.PI*(Math.max(0,z)%13)/13);
  function init(){
    return {x:0,target:0,z:0,fire:1,gust:0,side:-1,warning:false,hand:false,shield:false,open:0,fall:0,travel:0,tilt:0};
  }
  function step(s,i,dt){
    if(s.fall){s.fall+=dt;if(s.fall>.569)fail(s,"다리 밖으로 밀려났어요");return;}
    const [at,dir]=gusts[s.done]||[99,0];
    const age=s.elapsed-at,len=1.186+s.done*.061;
    s.side=dir;s.warning=age>=-1.469&&age<0;
    s.gust=age>=0&&age<len?1:0;
    if(i.held&&!i.key)s.target=clamp((i.x-.5)*5.251,-1.528,1.528);
    if(i.ax)s.target=clamp(s.target+3.179*i.ax*dt,-1.528,1.528);
    s.hand=i.held;s.shield=s.hand&&s.x*dir>.544;
    if(s.gust&&!s.shield){
      s.open+=dt;s.fire=clamp(s.fire-dt*(.318+.042*s.done));
      s.target-=dir*.707*dt;
      if(!s.fire){fail(s,"등롱 속 불씨가 꺼졌어요");return;}
    }
    if(age>=len){
      const clean=s.open<.149;
      s.done++;s.score+=clean?786:Math.round(419*(1-s.open/len));
      if(clean)s.fire=clamp(s.fire+.071);
      tell(s,clean?"불씨를 지켰어요":"바람이 지나갔어요",clean?"ok":"slide",.581);s.open=0;
    }
    const before=s.x;
    s.x=approach(s.x,s.target,6.315);
    s.tilt=approach(s.tilt,clamp((s.x-before)/dt,-2,2)*.133,10);
    if(Math.abs(s.x)>1.893){s.fall=.01;s.feedback="hit";return;}
    const move=dt*(s.hand?1.148:2.417);
    s.z+=move;s.travel+=Math.hypot(move,s.x-before);
    if(s.z>=52){s.score+=Math.round(2123*s.fire+153*(38-s.elapsed));win(s);}
  }
  function hud(s){
    const direct=s.side<0?"← 왼쪽으로":"오른쪽으로";
    return {label:"사당까지",count:Math.max(0,52-s.z).toFixed(1)+" m",metric:"등불",reading:Math.ceil(100*s.fire)+"%",gauge:[s.fire],
      cue:s.fall?"추락":s.warning||s.gust?(s.shield?"몸으로 막는 중":s.x*s.side>.544?"꾹 눌러 가리기":direct+" 밀고 꾹"+(s.side>0?" →":"")):s.hand?"손을 떼고 걷기":"사당 쪽으로 끌기",
      hot:!!(s.warning||s.gust)&&!s.shield};
  }
  function build(k){
    const {T,main,m,mat,mesh,group,range,v,point,box,oval,cylinder,ring}=k;
    const halo=lanternLight(k),gust=windLeaves(k,0xf1b8ad);
    const vermilion=mat(0xc6351b,.117,.411),jade=mat(0x0a4248,.158,.349);
    const lamplight=new T.MeshBasicMaterial({color:0xffc866});
    const ground=k.haze(mat(0x655b68,.041,.817,{map:k.texture(graniteMap)}));
    const planks=[],posts=[],rocks=[],trees=[],lamps=[],caps=[],roofs=[];
    const slope=z=>Math.atan2(mid(z+.05)-mid(z-.05),.1);
    for(let j=-24;j<=164;j++){
      const z=j*13/39,y=height(z),x=mid(z);
      planks.push([x,y-.099,z,4.297,.168,.317,j%4?0xbd7872:0xd9bb9a]);
      if(j%6===0)for(const d of [-1,1]){
        posts.push([x+2.206*d,y+.292,z,.136,.786,.169,0xcf4328]);
        caps.push([x+2.206*d,y+.683,z,.174,.087,.188]);
      }
      if(j%39===0)for(const d of [-1,1]){
        const xx=x+2.674*d;
        posts.push([xx,y+1.78,z,.331,3.552,.331,0xe43611]);
        caps.push([xx,y+.339,z,.375,.612,.369]);
        roofs.push([xx-d*2.674,y+(d<0?3.019:3.581),z,d<0?5.696:6.279,.196,.382]);
        lamps.push([xx-d*.341,y+2.164,z,.293,.458,.293]);
        for(const sign of [-1,1])caps.push([xx-d*.341,y+2.164+sign*.45,z,.273,.057,.272]);
        halo(main,0xff9126,2.321).position.set(xx-d*.341,y+2.164,-z);
      }
    }
    for(let j=0;j<184;j++){
      const z=range(-13,77),d=j%2?1:-1,r=range(1.763,5.874),x=mid(z)+d*(1.167*r+range(3.737,11.779));
      rocks.push([x,height(z)-3.639-r*.613,z,r,r*1.816,r*1.359,null,j,.242*d]);
      const size=range(4.072,11.118);
      trees.push([x,height(z)-3.582+r*.716+size*.313,z,size*.748,size,size*.67,0x655881,range(-.665,.721)]);
    }
    const wood=k.timber(0x996446);
    k.instances(new T.BoxGeometry(),wood,planks,true);
    k.instances(new T.BoxGeometry(),mat(0xffffff,.087,.654),posts,true);
    k.instances(new T.BoxGeometry(),m.brass,caps);
    k.instances(new T.BoxGeometry(),vermilion,roofs,true);
    k.instances(new T.SphereGeometry(1,12,8),lamplight,lamps);
    k.instances(new T.DodecahedronGeometry(1,1),ground,rocks,true);
    k.instances(new T.PlaneGeometry(),k.haze(new T.MeshBasicMaterial({map:k.texture(pineMap),alphaTest:.42,side:T.DoubleSide})),trees);
    for(const d of [-1,1]){
      const rope=[];
      for(let j=-4;j<=27;j++)for(const u of [0,1]){
        const z=j*2+u;
        rope.push([mid(z)+2.201*d,height(z)+.568-u*.114,-z]);
      }
      k.path(main,m.walnut,rope,.052,6);
    }
    const shrine=group(main,mid(52),height(52)-.063,-56.341);
    cylinder(shrine,ground,0,-1.872,0,4.218,3.622,3.629,10);
    box(shrine,m.walnut,0,1.791,-.641,6.722,3.572,3.826);
    for(let j=-3;j<=3;j++){
      cylinder(shrine,vermilion,j*1.04,1.97,1.325,.151,3.94);
      if(j<3){
        box(shrine,lamplight,j*1.04+.52,1.654,1.292,.892,2.921,.128);
        for(let n=0;n<7;n++)box(shrine,jade,j*1.04+.52,.456+.386*n,1.387,.93,.034,.032);
      }
    }
    cylinder(shrine,jade,0,4.617,0,1.932,1.276,5.598,4).rotation.y=.785;
    for(const d of [-1,1]){
      box(shrine,vermilion,0,3.791,d*1.579,8.596,.22,.442);
    }
    const girl=competitor(k,{kit:0xca2635,shorts:0x262241,trim:0xffd591,ponytail:true,number:null,winter:true,skin:0xdf9b78});
    const {lamp,glow,flame}=lantern(k);
    const hook=group(main);
    hook.add(lamp);lamp.scale.setScalar(.411);lamp.position.y=-.526;
    const aura=halo(lamp,0xff9821,5.638);
    for(let j=0;j<6;j++)ring(lamp,m.bronze,0,-.414+.152*j,0,.425,.014);
    const highlight=ring(main,lamplight,0,0,0,.762,.055);
    return (s,t,i,ending)=>{
      const idle=s.mode==="menu",z=s.z,y=height(z),x=mid(z)+s.x;
      const wind=s.gust?-s.side:s.warning?-s.side*.372:0;
      gust(t,x,y,z,wind);
      const sink=s.fall*s.fall*14;
      const gait=s.travel*4.244,h=.898-.039*Math.cos(gait*2);
      const brace=s.hand?1:0,arrive=s.mode==="cleared"?clamp(ending*2.04):0;
      const pose={lean:.107+.146*brace,h,turn:-.271*brace*s.side,twist:-.114*brace*s.side};
      if(!idle&&!s.fall&&!arrive)pose.legsAt=[-1,1].map(d=>{
        const u=Math.sin(gait)*d,a=.184*Math.max(0,Math.cos(gait)*d);
        return [.32*u,.09-h+a,.121*d,-a*1.864];
      });
      pose.armsAt=[[.022-.155*Math.sin(gait)+.556*brace,.037+.37*brace,-.318+.294*brace],
        [.329+.214*brace,.573+.281*arrive,.571-.312*brace]];
      girl.pose(pose);
      girl.root.position.copy(point(x,y+.037-sink,z));
      girl.root.rotation.set(s.fall*2.15,idle?3.427:Math.PI/2-slope(z)*.787-s.tilt+.396*brace*s.side,-s.tilt*.364,"YXZ");
      hook.position.copy(girl.grip(1));
      hook.rotation.z=wind*(s.shield?.145:.731)+.127*Math.sin(gait);
      flame.scale.setScalar(Math.sqrt(s.fire));
      glow.intensity=s.fire*2.116;aura.material.opacity=.476*s.fire;
      highlight.visible=s.warning||!!s.gust;
      highlight.position.copy(point(mid(z+1.162)+s.side*1.126,height(z+1.162)+.123,z+1.162));
      if(idle)k.look(point(x-1.058,y+1.415,z-3.515),point(x-.274,y+1.071,z),.036,51);
      else {
        const depth=Math.max(4.149,2.739/k.camera.aspect);
        const sway=k.reduced?0:.051*Math.sin(gait*2);
        const slopeX=(x-mid(z-depth)-.341*s.x)/depth;
        k.look(point(x-depth*slopeX,y+2.221+sway,z-depth),
          point(x+3.144*slopeX+.371,y+1.152,z+3.144),wind*.036,54);
      }
      k.burst(s,hook.position,.396);
    };
  }
  function flat(c,s){
    c.fillStyle="#723e35";c.fillRect(-2.16,-8,4.32,16);
    c.fillStyle="#ffc85f";c.fillRect(s.x-.309,2.612,.618,1.234);
    if(s.gust||s.warning)c.fillRect(s.side*1.131-.688,1.742,1.372,.192);
  }
  return {init,step,hud,build,flat,limit:38,shadows:9,night:true,mist:[0x152741,11.7,36],
    summary:s=>"남은 불빛 "+Math.round(s.fire*100)+"% · 돌풍 "+s.done+"번"};
})();
if(typeof module!=="undefined")module.exports=game;
