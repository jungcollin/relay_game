"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const shells=[
    [.49,-2.87,"황금 국화"],[.734,2.86,"산호 고리"],[.347,.11,"비취 야자"],[.835,-3.45,"푸른 버들"],
    [.619,3.192,"은빛 별"],[.43,-2.774,"분홍 하트"],[.764,2.59,"비단꽃"],[.682,0,"오로라"]
  ];
  const altitude=p=>9.91+12.815*p;
  function init(){
    return {x:0,y:0,charge:0,charging:false,flight:0,peak:0,rest:0,stage:0,perfect:0,bursts:[],streak:0};
  }
  function result(s,reason){
    s.rest=reason?.856:1.129;
    if(reason){
      s.streak=0;
      if(++s.miss===3)return fail(s,"세 번째 점화에 실패했어요");
      return tell(s,reason,"miss",.791);
    }
    const exact=Math.abs(s.peak-s.flight)<.102&&Math.abs(s.charge-shells[s.done][0])<.065;
    s.bursts.push({x:s.x,y:s.y,t:s.elapsed,kind:s.done});
    if(exact)s.perfect++;
    s.streak++;s.score+=(exact?1320:873)+s.streak*79;
    s.done++;
    if(s.done===8)s.rest=2.581;
    tell(s,exact?"정점 점화 ×"+s.streak:"점화 성공","hit",.752);
  }
  function event(s,i,type){
    if(s.rest)return;
    if(!s.peak){
      if(type==="down"){s.charging=true;s.charge=0;}
      if(type==="up"&&s.charging){
        s.peak=1.529+.847*s.charge;
        s.charging=false;s.feedback="slide";
        s.x=shells[s.done][1];s.y=.7;
      }
    }else if(type==="down"){
      const offset=s.flight-s.peak;
      if(Math.abs(s.charge-shells[s.done][0])>band(s))return result(s,s.charge<shells[s.done][0]?"발사 높이 부족":"발사 높이 초과");
      if(Math.abs(offset)>windowAt(s))return result(s,offset<0?"너무 이른 점화":"점화가 늦었어요");
      result(s);
    }
  }
  const band=s=>.164-.009*s.done;
  const windowAt=s=>.369-.018*s.done-Math.abs(s.charge-shells[s.done][0])*.661;
  function step(s,i,dt){
    if(s.rest){
      s.rest=Math.max(0,s.rest-dt);
      if(!s.rest){
        if(s.done===8){s.score+=Math.round(43*(52-s.elapsed));return win(s);}
        s.charge=s.peak=s.flight=s.stage=s.y=0;
      }
      return;
    }
    if(s.charging){
      if(!i.held){s.charging=false;s.stage=s.charge=0;return;}
      s.stage+=dt*(.678+.039*s.done);
      s.charge=1-Math.abs(1-s.stage%2);
    }else if(s.peak){
      s.flight+=dt;
      const f=s.flight/s.peak;
      s.y=.7+altitude(s.charge)*f*(2-f);
      if(s.flight>s.peak+.572)result(s,"점화 시기를 놓쳤어요");
    }
  }
  function hud(s){
    const [target,,name]=shells[Math.min(7,s.done)];
    const t=s.flight-s.peak,allowed=s.rest||s.done>=8?0:windowAt(s);
    const launch=Math.abs(s.charge-target)<=band(s);
    const ready=s.done<8&&launch&&Math.abs(t)<=allowed;
    const cue=s.rest?"실수 "+s.miss+"/3":s.peak?ready?"지금 탭해 터뜨리세요":t>0?"하강 중":"상승 중":!s.charging?"꾹 눌러 발사 준비":launch?"지금 놓기":"초록 칸까지 계속 누르세요";
    return {label:"불꽃",count:s.done+"/8",metric:name,reading:s.peak?"점화":"발사",cue,hot:ready,
      gauge:s.rest?null:s.peak?[.5+t/2.15,.5-allowed/2.15,.5+allowed/2.15]:[s.charge,target-band(s),target+band(s)]};
  }
  const tones=[
    [0xffb138,0xfff2ae],[0xfe385f,0xffdb77],[0x00ffbc,0xefef75],[0x557afc,0x7cfbff],
    [0xffffff,0x7b95ff],[0xff276e,0xf08eff],[0xff6616,0xffdf51],[0x00ffc9,0xdd44ff]
  ];
  // The tail samples of one star share velocity and drag, but cool at different ages.
  function blooms(k){
    const {T,color,main,random,range}=k;
    const petals=281,steps=k.reduced?7:29;
    const coord=new Float32Array(petals*steps*3),rgb=new Float32Array(coord.length),data=new Float32Array(coord.length);
    const geometry=new T.BufferGeometry();
    for(const [name,buff] of [["position",coord],["tint",rgb],["star",data]]){
      geometry.setAttribute(name,new T.BufferAttribute(buff,3));
    }
    const uniforms={age:{value:0},radius:{value:1}};
    const film=new T.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        attribute vec3 tint,star;
        uniform float age,radius;
        varying vec3 rgb;
        void main(){
          float t=max(0.,age-star.x*star.y);
          float decay=(1.-exp(-1.29*t))*.775;
          vec3 p=position*decay;
          p.x+=.25*t*t;
          p.y-=1.64*t*t;
          vec4 view=modelViewMatrix*vec4(p,1.);
          gl_Position=projectionMatrix*view;
          float glow=pow(1.-star.x,1.65);
          float flame=(.76+.24*cos(star.z*29.+t*13.));
          float fade=1.-smoothstep(1.06*star.z,2.056*star.z,t);
          float hot=max(.0,1.-1.47*t);
          rgb=(tint+hot*hot*.58)*fade*glow*flame*step(.001,t);
          gl_PointSize=(.42+glow)*radius*(star.x==0.?14.:6.)*31./max(12.,-view.z);
        }`,
      fragmentShader:`
        varying vec3 rgb;
        void main(){
          vec2 uv=gl_PointCoord-.5;
          float d=dot(uv,uv);
          float l=exp(-d*167.)+.298*exp(-d*22.);
          gl_FragColor=vec4(rgb*l,1.);
        }`
    });
    const plume=new T.Points(geometry,film);
    plume.frustumCulled=false;main.add(plume);
    let last;
    function pattern(kind){
      const [a,b]=tones[kind].map(color);
      for(let j=0;j<petals;j++){
        const angle=j*2.39996323;
        const cos=Math.cos(angle),sin=Math.sin(angle);
        const z=1-(j+.5)*2/petals,plane=Math.sqrt(1-z*z);
        let dx=plane*cos,dy=plane*sin,dz=z;
        let speed=range(7.763,9.647),width=range(.291,.535);
        if(kind===1){
          dx=cos;dy=sin*(j%2?.791:.956);dz=sin*(j%2?-.612:.291);
          speed=range(8.324,8.54)*(j%3?1:.581);
        }else if(kind===2||kind===3){
          const strand=Math.floor(j/(kind===2?29:5))*2.393;
          dx=Math.sin(strand)+range(-.054,.054);
          dy=range(-.05,1.047);dz=Math.cos(strand);
          speed=range(5.897,8.271);width=range(.787,1.115);
          if(kind===2){dy+=.34;dx*=.927;}else dy-=.424;
        }else if(kind===4||kind===6){
          const shape=kind===4?Math.cos(5*angle):Math.sin(4*angle);
          dx=cos;dy=sin;dz=z*.53;
          speed*=kind===4?.588+.536*Math.pow((shape+1)*.5,3):.356+.696*Math.abs(shape);
        }else if(kind===5){
          dx=sin**3;dy=(13*cos-5*Math.cos(2*angle)-2*Math.cos(3*angle)-Math.cos(4*angle))/16;
          dz*=.17;speed=range(7.8,8.176);
        }else if(kind===7)speed*=j%3?1.185:.773;
        if(kind===0&&j%4===0)speed*=.544;
        const shade=a.clone().lerp(b,kind===7?(j%3?0:1):random());
        const cool=range(.737,1.201);
        for(let n=0;n<steps;n++){
          const at=(j*steps+n)*3;
          const q=n/steps;
          const drift=range(-.312,.312)*q;
          coord[at]=dx*speed+drift;coord[at+1]=dy*speed-drift;coord[at+2]=dz*speed;
          shade.toArray(rgb,at);
          data[at]=q;data[at+1]=width;data[at+2]=cool;
        }
      }
      for(const attr of Object.values(geometry.attributes))attr.needsUpdate=true;
      last=kind;
    }
    return (kind,x,y,z,age,size=1)=>{
      plume.visible=age>0&&age<3.26;
      if(!plume.visible)return;
      if(kind!==last)pattern(kind);
      plume.position.set(x,y,z);plume.scale.setScalar(size);
      uniforms.age.value=age;
      uniforms.radius.value=clamp(k.camera.view.fullHeight/637,.673,1.593);
    };
  }
  function build(k){
    const {T,color,main,group,ring,box,mesh,oval,v,look,range}=k;
    const shows=[blooms(k),blooms(k),blooms(k)];
    const lit=tint=>new T.MeshBasicMaterial({color:color(tint)});
    const white=lit(0xfff5bc),grass=lit(0x5dffb8),hot=lit(0xff9435),line=lit(0x9ab3ea);
    const guide=group(),rocket=group();
    const target=ring(guide,line,0,0,0,1,.027);target.rotation.x=0;
    const reticle=ring(guide,grass,0,0,0,1,.049);reticle.rotation.x=0;
    for(const sign of [-1,1]){
      box(guide,line,sign*1.292,0,0,.29,.073,.053);
      box(guide,line,0,sign*1.292,0,.073,.29,.053);
    }
    const flare=oval(rocket,white,0,0,0,.259);
    const trail=Array.from({length:127},(_,j)=>({
      delay:j*.0056,sway:range(-.45,.45),depth:range(-.372,.372),
      obj:mesh(main,j%3?hot:white,new T.IcosahedronGeometry(1,0))
    }));
    const rack=group();
    box(rack,lit(0x070c21),0,-.317,0,14.717,.824,1.882);
    const amber=lit(0xff9933),nav=lit(0x899bd1),slate=lit(0x17213a);
    for(const x of [-6.8,6.8]){
      box(rack,slate,x,.173,0,.72,.956,.993);
      box(rack,nav,x,.451,.273,.634,.163,.531);
      box(rack,amber,x,.614,.273,.114,.079,.561);
      box(rack,slate,x,.973,0,.063,.997,.092);
      box(rack,hot,x,1.477,0,.131,.127,.145);
    }
    for(let n=-12;n<=12;n++){
      const x=n*.553;
      box(rack,slate,x,.231,.931,.033,.451,.04);
      if(n%2===0)box(rack,white,x,.129,.953,.142,.056,.042);
    }
    box(rack,nav,0,.441,.933,14.032,.031,.037);
    box(rack,slate,0,-.418,.98,13.642,.131,.113);
    for(const [,x] of shells){
      box(rack,lit(0x384579),x,.261,0,.367,.846,.586);
      box(rack,hot,x,.594,0,.386,.069,.606);
    }
    const shimmer=new T.ShaderMaterial({
      uniforms:{time:{value:0},shine:{value:color(0xffab35)}},
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`
        varying vec2 st;
        void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
      `,fragmentShader:`
        uniform float time;
        uniform vec3 shine;
        varying vec2 st;
        void main(){
          float y=st.y*213.;
          float r=sin(y*.45-time*3.)+cos(y*1.22-time*2.)+cos(y*2.-st.x*6.+time*3.);
          float band=(st.x-.5)*3.+.173*r;
          float b=(.12+max(.0,sin(r*1.63)))*exp(-band*band*3.7);
          gl_FragColor=vec4(shine*b*st.y,1.);
        }
      `});
    const reflection=mesh(main,shimmer,new T.PlaneGeometry(15,9.12),0,-4.48,.49);
    return (s,t)=>{
      const idle=s.mode==="menu",a=k.focus;
      const [power,x]=shells[Math.min(7,s.done)];
      const y=altitude(power)+.7;
      const goal=band(s)*12.815;
      const good=Math.abs(power-s.charge)<band(s);
      const tall=k.portrait;
      const spread=clamp(k.camera.aspect*1.4,1,2.14);
      rack.scale.x=spread;
      const lens=lerp(tall?55:52,tall?52:49,a);
      look(v(0,10.423,35.634),v(0,10.423,0),0,lens);
      const recent=s.bursts.at(-1);
      const age=recent?s.elapsed-recent.t:7;
      const now=k.reduced?.59:t;
      reflection.position.x=idle?0:(recent?.x??0)*spread;
      shimmer.uniforms.shine.value.copy(color(tones[idle?0:recent?.kind??0][0])).multiplyScalar(idle?.623:clamp(1-age*.42));
      shimmer.uniforms.time.value=now;
      if(idle||s.mode==="cleared"){
        shows[0](s.mode==="cleared"?0:7,-3*spread,14,-.59,.75+.046*Math.sin(now*3),tall?.968:1.431);
        shows[1](1,4*spread,18,-1.45,.713+.112*Math.sin(now*2),tall?.731:1.337);
        shows[2](0,1*spread,9,0,.855+.179*Math.sin(now*2.47),tall?.817:1.284);
      }else{
        const final=recent?.kind===7;
        shows[0](recent?.kind??0,(recent?.x??0)*spread,recent?.y??0,0,age,tall?(final?1.09:.898):1.375);
        shows[1](0,-4.1*spread,12,-1,final?age-.42:0,tall?.597:1.046);
        shows[2](1,4.1*spread,14,-1,final?age-.727:0,tall?.564:1.002);
      }
      guide.visible=!s.rest&&!idle&&s.mode==="running";
      guide.position.set(x*spread,y,0);
      guide.scale.setScalar(goal);
      reticle.visible=good;
      reticle.scale.setScalar(s.peak?1+Math.min(.8,Math.abs(s.peak-s.flight)):.83);
      target.material=s.peak&&good?grass:line;
      const flight=!!s.peak;
      const active=guide.visible;
      rocket.visible=active;
      rocket.position.set(x*spread,flight?s.y:.93,0);
      flare.material=flight?white:hot;
      flare.scale.setScalar(flight?.239:.257+s.charge*.271);
      for(const {delay,sway,depth,obj} of trail){
        obj.visible=active&&flight&&s.flight>=delay;
        if(obj.visible){
          const f=(s.flight-delay)/s.peak;
          obj.position.set(x*spread+sway*delay,.7+altitude(s.charge)*f*(2-f)-delay*1.327,depth*delay);
          obj.scale.setScalar(.126*(1.02-delay*1.265));
        }
      }
    };
  }
  function flat(c,s){
    const [p,x]=shells[Math.min(7,s.done)];
    c.lineWidth=.093;c.strokeStyle="#66ffcd";c.fillStyle="#ffef84";
    c.beginPath();c.arc(x,6-.542*altitude(p),.917,0,Math.PI*2);c.stroke();
    c.beginPath();c.arc(x,6-.542*s.y,.196,0,Math.PI*2);c.fill();
  }
  return {init,event,step,hud,build,flat,shells,limit:52,night:true,horizon:.556,
    summary:s=>"불꽃 8송이 · 정점 점화 "+s.perfect+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
