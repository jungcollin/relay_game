"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const stride=9.856,charges=[1,4,8,13];
  const fork=n=>7.452+n*stride;
  const middle=z=>1.727*Math.sin(z*.144)+.791*Math.cos(z*.082);
  const lift=z=>.56*Math.sin(z*.26);
  const forkX=(z,n,side)=>middle(z)+side*1.746*Math.sin(Math.PI*clamp((z-fork(n))/6.797))**2;
  function init(seed=Math.random()*0xffffffff){
    const route=Array.from({length:14},(_,j)=>{
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return j&&seed>2147483647?-1:1;
    });
    for(let j=1;j<route.length;j+=3)route[j]=-route[j-1];
    return {x:middle(0),z:0,n:0,route,side:-1,wrong:0,rewind:0,slow:0,sand:1,speed:0,turns:0,blast:-1,blastAge:0};
  }
  function event(s,i,type){
    if(s.wrong||s.rewind||s.n>=14||s.cooldown)return;
    if(type==="down"||type==="key"&&i.ax){
      s.side=type==="down"?-s.side:i.ax;
      s.cooldown=.088;s.turns++;s.feedback="switch";
    }
  }
  function step(s,i,dt){
    s.blastAge+=dt;
    if(s.rewind>0){
      s.rewind=Math.max(0,s.rewind-dt);
      s.z=fork(s.n)+lerp(-5.081,3.338,s.rewind/.752);
      s.x=middle(s.z);
      return;
    }
    if(s.done===4){
      if(s.blastAge>1.11){s.score+=Math.round(63*(54-s.elapsed));win(s);}
      return;
    }
    const brake=i.held&&i.hold>.218&&s.sand>.013;
    s.sand=clamp(s.sand+dt*(brake?-.413:i.held?0:.096));
    s.slow=approach(s.slow,brake?1:0,8.241);
    s.speed=(3.013+s.n*.151)*(1-.514*s.slow);
    s.z+=s.speed*dt;
    if(s.n<14&&!s.wrong&&s.z>=fork(s.n)){
      if(s.side!==s.route[s.n])s.wrong=s.side;
      else{
        s.n++;s.score+=351;s.feedback="slide";
      }
    }
    const passed=s.wrong?s.n:s.n-1;
    s.x=passed>=0?forkX(s.z,passed,s.wrong||s.route[passed]):middle(s.z);
    if(s.wrong&&s.z>=fork(s.n)+3.338){
      if(++s.miss>=3)return fail(s,"불씨가 세 번 꺼졌어요");
      tell(s,"불씨 소멸 · 다시 연결","miss",.736);
      s.rewind=.752;s.wrong=0;
    }else if(s.z>=fork(charges[s.done])+6.89){
      s.blast=s.done++;s.blastAge=0;s.score+=947;
      tell(s,"기폭 "+s.done+"/4","hit",.672);
    }
  }
  function hud(s){
    const dir=s.route[s.n],left=s.side<0;
    const cue=s.wrong?"젖은 도화선":!dir?"마지막 폭약":s.side===dir?(left?"← 왼쪽 연결":"오른쪽 연결 →"):
      dir<0?"탭 · 왼쪽으로 ←":"탭 · 오른쪽으로 →";
    return {label:"기폭",count:s.done+"/4",metric:"감속",gauge:[s.sand],
      reading:"실수 "+s.miss+"/3",hot:!!dir&&s.side!==dir,cue};
  }
  function build(k){
    const {T,main,mesh,group,box,rod,cylinder,ring,point,mat,m,instances,color,look,range}=k;
    const bulb=c=>new T.MeshBasicMaterial({color:color(c)});
    const green=bulb(0x20ffe4),gold=bulb(0xffcc25),wet=bulb(0xe64457),lamp=bulb(0xff9e43);
    const wood=[],crags=[],metal=[],lamps=[];
    const end=fork(13)+13;
    const skin=k.texture(graniteMap);
    const rocks=k.haze(mat(0x354961,.167,.762,{map:skin,bumpMap:skin,bumpScale:.133}));
    for(let z=-12;z<=end;z+=.484){
      const x=middle(z),y=lift(z);
      wood.push([x,y-.212,z,range(5.7,6.27),.241,.453,range(0,.5)<.25?0xde9a61:0xffdbb1,range(-.006,.006)]);
    }
    for(let z=-12;z<=end;z+=3.944){
      const x=middle(z),y=lift(z);
      for(const d of [-1,1]){
        const h=range(2.611,6.336);
        crags.push([x+d*range(8.23,9.554),y-3,z,range(3.043,4.173),h*2.26,range(2.372,4.911),0xa0d8ea,z,range(-.357,.357)]);
        wood.push([x+d*2.651,y-4.719,z,.258,11.29,.351,0xc1a798]);
        metal.push([x+d*2.651,y+.611,z,.342,.132,.411,0x718492]);
        lamps.push([x+d*2.651,y+.855,z,.314,.363,.338,0xffac46]);
      }
      wood.push([x,y-.423,z,6.616,.246,.361,0xf3be9b]);
    }
    const cube=new T.BoxGeometry();
    instances(cube,k.haze(k.timber(0x9c714e)),wood,true);
    instances(new T.DodecahedronGeometry(1,1),rocks,crags,true);
    instances(cube,m.iron,metal);instances(cube,k.haze(bulb(0xffffff)),lamps);
    const progress={value:0};
    const cord=mat(0xf8d093,.034,.746);
    cord.onBeforeCompile=shader=>{
      shader.uniforms.progress=progress;
      shader.vertexShader="varying vec3 rope;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nrope=vec3(-position.z,uv);");
      shader.fragmentShader="varying vec3 rope;uniform float progress;\n"+shader.fragmentShader.replace("#include <color_fragment>",`
        #include <color_fragment>
        float braid=.72+.22*cos(rope.x*58.-rope.z*25.13);
        diffuseColor.rgb*=braid*mix(.119,1.,smoothstep(progress-.13,progress,rope.x));`);
    };
    const course=(i,a,b,d)=>{
      const path=new T.CatmullRomCurve3(Array.from({length:24},(_,n)=>{
        const z=lerp(a,b,n/23);return point(forkX(z,i,d),lift(z)+.063,z);
      }));
      mesh(main,cord,new T.TubeGeometry(path,46,.116,10));
    };
    course(0,-9,fork(0),0);
    const switches=Array.from({length:14},(_,j)=>{
      const z=fork(j),x=middle(z);
      course(j,z+6.797,fork(j+1),0);
      const sign=group(main,x,lift(z),-z);
      cylinder(sign,m.iron,0,.085,0,.496,.227);
      ring(sign,m.brass,0,.179,0,.415,.044);
      const lever=group(sign,0,.236,0);
      box(lever,gold,0,0,-.535,.163,.119,1.172,.042);
      for(const d of [-1,1])box(lever,gold,d*.162,0,-.916,.127,.131,.532).rotation.y=d*.714;
      const ends=[-1,1].map(d=>{
        course(j,z,z+6.797,d);
        const at=z+3.398;
        const tile=group(main,forkX(at,j,d),lift(at)+.277,-at);
        const arrow=group(tile),cross=group(tile,0,.318,0);
        for(const h of [-1,1]){
          box(cross,wet,0,.178,0,.104,.974,.092).rotation.z=h*.785;
          box(arrow,green,h*.193,.52,0,.144,.661,.119).rotation.z=h*.762;
        }
        box(arrow,green,0,.284,0,.144,.85,.112);
        return {arrow,cross};
      });
      return {sign,lever,ends};
    });
    const powder=mat(0xd12724,.16,.374);
    const drums=charges.map(n=>{
      const z=fork(n)+6.89;
      const p=group(main,middle(z),lift(z),-z);
      cylinder(p,powder,0,.566,0,.565,1.124,.564,24);
      cylinder(p,m.walnut,0,1.122,0,.534,.053,.531,24);
      for(const y of [.157,.92])ring(p,m.iron,0,y,0,.561,.071);
      for(const d of [-1,1])box(p,lamp,0,.531,.579,.091,.651,.069).rotation.z=d*.785;
      return p;
    });
    const fire=group(),ember=blaze(k,fire,.851,1.247);
    const blast=group(),flash=blaze(k,blast,4.391,4.56);
    const pieces=Array.from({length:22},(_,j)=>({part:box(blast,j%3?powder:m.iron,0,0,0,.135,.641,.11),
      dx:range(-4.951,4.951),dy:range(1.62,6.263),dz:range(-4.321,1.726)}));
    const shine=new T.PointLight(0xff7621,1.396,4.391);main.add(shine);
    return (s,t)=>{
      const z=s.z,x=s.x,y=lift(z),a=k.focus;
      progress.value=z;
      switches.forEach(({sign,lever,ends},j)=>{
        sign.visible=Math.abs(fork(j)-z)<27;
        lever.visible=j===s.n;
        if(lever.visible)lever.rotation.y=-.692*s.side;
        ends.forEach(({arrow,cross},n)=>{
          const live=j>=s.n&&j<=s.n+1;
          arrow.visible=live&&s.route[j]===2*n-1;cross.visible=live&&!arrow.visible;
          arrow.position.y=.061*Math.sin(t*4.301);
        });
      });
      drums.forEach((drum,j)=>drum.visible=j>=s.done);
      fire.position.copy(point(x,y+.149,z));
      const burning=!s.rewind&&s.done<4&&s.mode!=="failed";
      ember(t,burning?1:0,-.342);shine.position.copy(fire.position);shine.position.y+=.653;
      shine.intensity=burning?2.312:0;
      const age=s.blastAge;
      blast.visible=s.blast>=0&&age<1.113;
      if(blast.visible){
        blast.position.copy(drums[s.blast].position);
        flash(t,clamp(1.125-age*1.273),.117);
        for(const {part,dx,dy,dz} of pieces){
          part.position.set(dx*age,.457+dy*age-age*age*7.371,dz*age);
          part.rotation.set(age*dy,age*dx,age*dz);
        }
      }
      const back=k.portrait?7.593:5.411;
      const from=point(lerp(middle(z-2)+.416*(x-middle(z)),x+2.326,a),y+lerp(4.127,1.652,a),z-lerp(back,3.436,a));
      const aim=point(lerp(middle(z+5),x,a),y+.241,z+lerp(3.747,.681,a));
      look(from,aim,.024*(x-middle(z)),k.portrait?63:56);
      k.burst(s,fire.position,.765);
    };
  }
  function flat(c,s){
    c.fillStyle="#664021";c.fillRect(-5,-9,10,18);
    for(const d of [-1,1]){
      c.beginPath();c.strokeStyle=s.side===d?"#ffcc38":"#c4d7ea";c.lineWidth=.241;
      for(let z=s.z-3;z<s.z+13;z+=.125)c.lineTo((forkX(z,s.n,d)-s.x)*1.42,5+s.z-z);
      c.stroke();
    }
    c.fillStyle="#ff7e17";c.beginPath();c.arc(0,5,.452,0,Math.PI*2);c.fill();
  }
  return {init,event,step,hud,build,flat,limit:54,night:true,mist:[0x064053,17,69],shadows:13,
    summary:s=>"폭약 4개 · 갈림길 "+s.n+"곳 통과"};
})();
if(typeof module!=="undefined")module.exports=game;
