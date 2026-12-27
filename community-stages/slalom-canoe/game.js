"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const gates=[[-2.42,15],[1.83,29],[3.41,44,true],[-1.12,57],[-3.617,69],
    [.632,82,true],[3.641,96],[-1.277,108],[-3.145,122,true],[1.163,137]];
  const goal=s=>gates[Math.min(9,s.done)];
  const margin=s=>1.807-.033*s.done;
  function init(){
    return {x:0,z:0,vx:0,v:4.245,tilt:0,pull:0,side:1,braced:false,eddy:false,reverse:false,
      angle:0,clean:0,pressure:0};
  }
  function event(s,i,type){
    if(type==="down"&&!i.key)s.side=i.x<.5?-1:1;
    const key=type==="key"&&i.ax;
    if(key)s.side=i.ax;
    if(!key&&(type!=="up"||i.hold>=.28||i.key))return;
    if(s.cooldown>0||s.reverse)return;
    s.cooldown=.255;s.pull=1;
    s.vx=clamp(s.vx+3.194*s.side,-4.156,4.156);
    s.tilt+=.269*s.side;s.feedback="hit";
    s.v+=.374;
  }
  function step(s,i,dt){
    const [x,z,up]=goal(s),diff=x-s.x;
    s.braced=i.held&&i.hold>.227;
    s.pressure=approach(s.pressure,s.braced?1:0,9.11);
    s.pull=Math.max(0,s.pull-dt*2.096);
    if(up&&s.z>=z-.584&&Math.abs(diff)<margin(s))s.eddy=true;
    if(s.eddy&&s.z>z+.7&&s.braced&&!s.reverse){
      s.reverse=true;s.feedback="switch";
    }
    const brace=s.pressure;
    const current=.693*Math.sin(.183*s.z)+.433*Math.sin(.623*s.z-.4);
    s.vx=approach(s.vx,current*(1-brace),1.73+3.53*brace);
    s.x+=s.vx*dt;
    const flow=s.reverse?(s.braced?-3.094:1.62):s.eddy?1.713:4.376+current*.423;
    s.v=approach(s.v,flow-(s.eddy?0:brace*1.986),s.reverse?4.262:2.67);
    s.z+=s.v*dt;
    s.tilt=approach(s.tilt,.132*s.vx+.106*Math.sin(s.z*.923),1.26+5*brace);
    s.angle=approach(s.angle,Math.atan2(s.vx,6.234),6.32);
    if(Math.abs(s.x)>5.818)return fail(s,"물가의 바위에 닿았어요");
    if(Math.abs(s.tilt)>1)return fail(s,"급류에 뒤집혔어요");
    if(Math.abs(z-s.z)<.445&&Math.abs(s.x-x)>margin(s))return fail(s,"게이트를 벗어났어요");
    if(up&&s.z>z+4.261)return fail(s,"역류를 놓쳤어요");
    if(up?(!s.reverse||s.z>z):s.z<z)return;
    const offset=Math.abs(s.x-x);
    if(offset<.434)s.clean++;
    s.done++;
    s.eddy=s.reverse=false;
    s.score+=Math.round(928-offset*235+(up?434:0));
    if(s.done>=gates.length)win(s);
    else tell(s,up?"역류 통과":"통과","ok",.639);
  }
  function hud(s){
    const [x,z,up]=goal(s);
    const dir=x-s.x-s.vx*.444;
    const cue=s.eddy?(s.reverse?"계속 눌러 거슬러 가세요":"길게 눌러 물을 짚으세요"):
      Math.abs(s.tilt)>.754?"길게 눌러 균형 잡기":Math.abs(dir)<.616?(up?"빨간 문 · 길게 누를 준비":"직진"):
      dir>0?"오른쪽 탭":"왼쪽 탭";
    return {label:"게이트",count:s.done+" / 10",cue,hot:s.eddy,metric:up?"역류 ↑":"순류 ↓",
      reading:"기울기 "+Math.round(s.tilt*49)+"°",gauge:[.5+s.tilt*.5,.237,.763]};
  }
  function build(k){
    const {T,m,v,mat,group,cylinder,oval,rod,box}=k;
    const sea=swells(k,{chop:.182,pace:1.239,hue:0x085d55,gloss:.32,flow:-.729,foam:1.39});
    const river=sea.ocean.material;
    const shaderForWater=river.onBeforeCompile;
    const eddies=gates.filter(g=>g[2]).map(([x,z])=>new T.Vector2(x,-z-1.324));
    river.onBeforeCompile=function(shader,renderer){
      shaderForWater.call(this,shader,renderer);
      shader.uniforms.eddies={value:eddies};
      shader.fragmentShader="uniform vec2 eddies[3];\n"+shader.fragmentShader.replace("#include <emissivemap_fragment>",`
        #include <emissivemap_fragment>
        vec2 ripples=xz+vec2(.133*waveTime,waveTime*2.554);
        float whirl=0.;
        for(int j=0;j<3;j++){
          vec2 r=xz-eddies[j];
          float radius=length(r);
          float weight=1.-smoothstep(1.33,3.536,radius);
          whirl+=weight*max(0.,sin(13.1*radius+2.*atan(r.y,r.x)+waveTime*5.13+(a-b)*4.8));
          ripples+=weight*vec2(-r.y,r.x)*.792;
        }
        float streak=texture2D(noiseField,ripples*vec2(.009,.0036)+vec2(a,b)*.046).r;
        float swell=texture2D(noiseField,uv*vec2(.0031,.00247)+vec2(b,a)*.007).r;
        float shore=smoothstep(4.,8.,abs(xz.x));
        float crest=smoothstep(.011,.174,wavePoint.y+1.142*(swell-.517));
        float white=smoothstep(.048,.192,streak-.584+crest*.156+shore*.07+whirl*.221);
        float body=mix(.48,1.31,clamp(.5+.174*crest+(swell-.515)*4.86,0.,1.));
        diffuseColor.rgb*=body;
        totalEmissiveRadiance+=vec3(.74,.96,1.)*min(.78,white*.67+.19*whirl);
      `);
    };
    headlands(k,{length:170,width:12.84,scale:1.163});
    const orange=mat(0xfc3713,.147,.194),blue=mat(0x071c43,.235,.29),gold=mat(0xffdf17,.099,.287);
    const hull=buildHull(k,[[-1.918,.036,.132,.237],[-1.288,.219,-.085,.219],[-.73,.318,-.204,.263],
      [-.15,.381,-.191,.298],[.603,.327,-.139,.281],[1.291,.184,-.076,.25],[1.924,.012,.184,.331]],
      {color:0xff6818,deck:orange,beam:.017,accent:0xfffa11,rim:gold});
    for(const d of [-1,1]){
      k.path(hull,blue,[[d*.083,.298,-1.486],[d*.197,.29,-.814],[d*.268,.307,-.369],
        [d*.253,.273,.741],[d*.092,.239,1.389]],.041);
    }
    k.contact(hull,0,.109,0,1.438,4.453,.53);
    oval(hull,blue,0,.292,0,.336,.083,.536);
    const athlete=competitor(k,{kit:0x044eb6,shorts:0x0b2040,trim:0xe5fd12,number:16,skin:0xd88949,helmet:true});
    hull.add(athlete.root);athlete.root.rotation.y=Math.PI/2;
    const bar=group(hull);
    rod(bar,m.coal,[-1.072,0,0],[1.072,0,0],.026);
    for(const d of [-1,1]){
      box(bar,gold,d*1.044,0,0,.477,.177,.055,.025);
      box(bar,blue,d*1.132,0,0,.049,.181,.063,.012);
    }
    const woods=[],white=[];
    for(let j=0;j<270;j++){
      const h=k.range(.194,1.123),d=j%2?1:-1;
      const z=k.range(-11,158);
      const x=d*k.range(7.54,13.482);
      woods.push([x,-.246,z,k.range(.776,1.341),h*1.381,k.range(1.112,1.857),0xcecebc,k.random()*6.281]);
      for(let f=0;f<6;f++)white.push([x+k.range(-1.34,.761),k.range(-.034,.123),z+k.range(-.856,1.917),
        k.range(.126,.416),.137,k.range(.13,.499),0xe2f6ff]);
    }
    k.instances(new T.DodecahedronGeometry(1),new T.MeshLambertMaterial({map:k.texture(graniteMap)}),woods,true);
    const froth=k.instances(new T.IcosahedronGeometry(.763),new T.MeshBasicMaterial({transparent:true,opacity:.756}),white);
    const red=mat(0xed1d22),green=mat(0x00a876);
    const poles=gates.map(([x,z,up],j)=>{
      const groupGate=group(k.main,x,0,-z);
      const tone=up?red:green;
      const span=margin({done:j})+.461;
      rod(groupGate,m.iron,[-14,4.33,0],[14,4.33,0],.014);
      for(const d of [-1,1]){
        const post=group(groupGate,span*d,0,0);
        cylinder(post,m.cream,0,1.456,0,.091,2.561);
        cylinder(post,m.iron,0,3.415,0,.015,1.843);
        for(let n=0;n<5;n++)cylinder(post,tone,0,.316+.523*n,0,.094,.264);
        if(d<0)banners(k,post,String(j+1),0,3,.022,.891,.643,up?"#b71015":"#00755d","#ffffff");
        if(up)for(const a of [-1,1]){
          box(post,red,a*.184,2.121,.083,.496,.144,.074).rotation.z=a*-.702;
        }
      }
      return groupGate;
    });
    const splash=sprayEmitter(k,130),edge=sprayEmitter(k,58,0xa1f8ff);
    return(s,t)=>{
      const menu=s.mode==="menu";
      const theta=menu?.441:s.angle;
      sea.water(s.x,s.z,t,s.v,theta,.337,8.514,.723);
      sea.float(hull,s.x,s.z,theta,.049,1.234,.31);
      const pull=menu?.751:s.pull;
      hull.rotation.z+=s.tilt*.436;
      bar.position.set(0,.741,-.333-(pull-.53)*.39);
      bar.rotation.set(.103,(.484-pull)*s.side*.754,-s.side*(.173+.566*Math.sin(pull*Math.PI)+.404*s.pressure),"YXZ");
      const hands=[-1,1].map(d=>{
        const p=v(d*.419,0,0).applyQuaternion(bar.quaternion).add(bar.position);
        return [-p.z,p.y-.375,p.x];
      });
      athlete.pose({h:.375,lean:.223+.318*pull,twist:-.536*s.side*(pull-.38),armsAt:hands,
        legsAt:[-1,1].map(d=>[.755,-.267,d*.128]),knees:[[0,-1,-.11],[0,-1,.11]]});
      for(let j=0;j<poles.length;j++)poles[j].visible=j>=s.done;
      froth.position.y=k.reduced?0:Math.sin(t*5.827)*.081;
      splash(t,s.x+.858*theta,.089,s.z+1.127,.214,4.68,.929);
      edge(t,s.x,.039,s.z,.971,3.219,Math.sin(pull*Math.PI)+s.pressure*.61,s.side);
      if(menu){
        const b=Math.max(3.144,1.844/k.camera.aspect);
        k.look(v(b*.286,1.311,-b*.889),v(0,.446,.187),0,47);
      }else{
        const e=s.pressure;
        const h=k.portrait?4.439:3.642;
        const from=k.point(s.x*.737+e*.494,h+e*.814,s.z-(k.portrait?7.771:6.811));
        k.look(from,k.point(s.x*.669,.345,s.z+3.713),s.tilt*.096,57);
        const [x,z]=goal(s);k.guide(k.point(x,.715,z),hull.position);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#148e96";c.fillRect(-10,-12,20,24);
    c.translate(0,4.735);c.scale(.837,.642);
    for(const [x,z,up] of gates)for(const d of [-1,1]){
      c.fillStyle=up?"#e53026":"#59ed81";
      c.fillRect(x-s.x+d*2-.133,s.z-z-.881,.266,1.661);
    }
    c.rotate(s.angle);c.fillStyle="#ff6117";c.beginPath();c.ellipse(0,0,.638,2.063,0,0,7);c.fill();
    c.fillStyle="#181f43";c.fillRect(-1.311,-.11,2.61,.222);
  }
  return {init,prepare:"화면 왼쪽을 한 번 누르세요",event,step,hud,build,flat,goal,margin,limit:61,horizon:.635,shadows:16,
    summary:s=>"게이트 10개 · 정중앙 "+s.clean+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
