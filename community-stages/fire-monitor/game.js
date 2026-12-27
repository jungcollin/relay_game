"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const bays=[[-2.84,4.126],[2.84,7.774],[2.84,4.126],[-2.84,7.774]];
  const init=()=>({x:0,y:5.95,tx:0,ty:5.95,pressure:.113,jet:0,focus:-1,urgent:0,water:0,
    fires:bays.map(([x,y],n)=>({x,y,heat:.781-n*.082,spread:14.2+8.55*n}))});
  function step(s,i,dt){
    if(i.held&&!i.key){
      s.tx=i.hit?.x??(i.x-.5)*13.6;
      s.ty=i.hit?.y??5.95+(.5-i.y)*29.45;
    }else{
      s.tx+=i.ax*dt*6;s.ty-=i.ay*dt*6;
    }
    s.tx=clamp(s.tx,-5.333,5.333);s.ty=clamp(s.ty,2.431,9.591);
    s.x=approach(s.x,s.tx,6);s.y=approach(s.y,s.ty,6);
    s.pressure=clamp(s.pressure+(i.held?.208:-.284)*dt);
    if(s.pressure>=1)return fail(s,"압력이 높아 호스가 터졌어요");
    s.jet=clamp((s.pressure-.175)*2.611);
    s.water+=dt*s.jet;
    s.focus=-1;
    let shortest=Infinity;
    for(const [n,f] of s.fires.entries()){
      if(!f.heat)continue;
      const dist=Math.hypot(f.x-s.x,f.y-s.y+Math.max(0,.505-s.pressure)*6.771);
      const force=clamp((1.968-dist)/1.116)*s.jet;
      if(force>.18)s.focus=n;
      f.heat=clamp(f.heat+dt*(.014-force*.149));
      f.spread-=dt*(1-1.317*force);
      if(f.spread<=0)return fail(s,"불이 옆 창고로 번졌어요");
      if(f.heat&&f.spread<shortest){shortest=f.spread;s.urgent=n;}
      if(!f.heat){
        s.done++;s.score+=Math.round(1470+Math.min(f.spread,17)*42);
        tell(s,s.done+"번째 불길 진압");
        if(s.done===4)return win(s);
      }
    }
  }
  function hud(s){
    const f=s.fires[s.urgent],hit=s.focus>=0;
    const cue=s.pressure>.842?"손을 떼 압력 낮추기":s.pressure<.428?"꾹 눌러 펌프 가동":
      hit?"열기 "+Math.ceil(s.fires[s.focus].heat*100)+"%":"표적의 불길에 조준";
    return {label:"화재 진압",count:s.done+" / 4",cue,hot:s.pressure>.842||hit,
      metric:"수압 "+Math.round(s.pressure*100)+"%",gauge:[s.pressure,.485,.864],reading:"확산까지 "+Math.ceil(f.spread)+"초"};
  }
  function build(k){
    const {T,main,v,mesh,group,mat,box,cylinder,ring,m,rod,oval}=k;
    const {rubber,asphalt,paint,lamp,crane,load}=seaport(k);
    const sea=swells(k,{hue:0x0e283f,chop:.191,gloss:.296});
    const red=mat(0xed2710,.212,.298),tin=mat(0x585962,.39,.534);
    box(main,asphalt,0,.4,-21,64,3.156,13);
    box(main,paint,0,1.86,-14.477,58,.158,.109);
    for(let j=-8;j<=8;j++){
      ring(main,rubber,j*2.971,.732,-14.463,.518,.119).rotation.x=0;
      cylinder(main,m.iron,j*2.971,2.013,-15,.156,.45);
    }
    box(main,tin,0,6.317,-21.27,13.393,8.799,8.26);
    for(let j=-23;j<=23;j++)box(main,m.iron,j*.28,6.317,-17.112,.062,8.788,.099);
    for(const d of [-1,1]){
      const roof=box(main,m.iron,d*3.457,11.192,-21.384,7.316,.167,9.588);
      roof.rotation.z=-d*.173;
      box(main,paint,d*6.413,6.22,-16.923,.182,8.486,.225);
      box(main,lamp,d*5.856,9.827,-16.948,.397,.109,.181);
      crane(main,d*14.61,2,-24,1.078);
      for(let j=0;j<7;j++)load(main,d*(8.11+j*2.234),2,-17.964,2.104,j);
    }
    const clock={value:0};
    const fires=bays.map(([x,y],n)=>{
      box(main,m.iron,x,y,-16.986,4.967,3.201,.38);
      box(main,rubber,x,y,-16.737,4.659,2.902,.194);
      for(const d of [-1,1])box(main,m.steel,x+1.073*d,y,-16.594,.131,2.93,.122);
      box(main,asphalt,x,y-1.426,-16.505,5.159,.19,.75);
      const ma=new T.ShaderMaterial({
        transparent:true,depthWrite:false,uniforms:{time:clock,heat:{value:1},seed:{value:n*7.6}},
        vertexShader:`varying vec2 st;
          void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader:`varying vec2 st;uniform float heat,time,seed;
          float hash(vec2 p){return fract(sin(dot(p,vec2(75.12,137.43)))*5322.57);}
          float noise(vec2 p){
            vec2 f=fract(p),i=floor(p);f=f*f*(3.-2.*f);
            return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                       mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
          }
          void main(){
            float t=time*2.34+seed;
            vec2 uv=st;
            vec2 q=uv*vec2(7.,4.)-vec2(seed,t);
            float f=noise(q)*.55+.32*noise(q*2.51+vec2(0.,t))+.13*noise(q*5.25);
            float x=abs(uv.x-.5+(f-.5)*uv.y*.29)*2.;
            float taper=1.-smoothstep(.66,.99,x);
            float flame=(1.19*f+.135-.42*x*x)*taper-uv.y/(.37+.56*heat)-.09;
            float smoke=smoothstep(.23,.72,f)*.48*taper*smoothstep(.06,.38,uv.y)*(1.-smoothstep(.52,.99,uv.y));
            vec3 c=mix(vec3(.082,.068,.089),vec3(.94,.079,.003),smoothstep(-.05,.078,flame));
            c=mix(c,vec3(1.,.617,.026),smoothstep(.071,.288,flame));
            c=mix(c,vec3(1.,1.,.78),smoothstep(.237,.526,flame));
            gl_FragColor=vec4(c,max(smoothstep(-.045,.09,flame),smoke)*smoothstep(0.,.061,uv.y)*smoothstep(0.,.072,heat));
          }`});
      const column=mesh(main,ma,new T.PlaneGeometry(5.388,5.629),x,y+1.232,-16.139);
      const light=new T.PointLight(0xff5520,1,6.242);
      light.position.set(x,y-.473,-15.676);main.add(light);
      const bar=box(main,lamp,x,y-1.563,-15.898,1,.096,.061);
      return {column,light,bar};
    });
    const ice=new T.MeshBasicMaterial({color:0x9dfaff}),gold=new T.MeshBasicMaterial({color:0xffd146});
    const focus=group(),target=group();
    for(const x of [-1,1])for(const y of [-1,1]){
      box(focus,gold,x*1.801,y*1.241,0,.536,.11,.061);
      box(focus,gold,x*2.018,y*1.038,0,.106,.465,.063);
    }
    ring(target,ice,0,0,0,.417,.058).rotation.x=0;
    oval(target,ice,0,0,0,.059);
    const boat=buildHull(k,[[-3.815,2.159,-.882,1.538],[1.753,2.143,-.787,1.528],
      [3.981,1.469,-.428,1.875],[5.427,.149,-.11,1.954]],{color:0xef2811,accent:0xe9e5c6,rim:m.cream,deck:tin});
    const streams=[-1,1].map(d=>{
      railing(k,boat,[[d*2.07,1.542,3.215],[d*2.013,1.545,-1.752],[d*1.39,1.93,-3.946],[d*.141,1.944,-5.351]],.53);
      const base=group(boat,d*1.118,1.496,0);
      cylinder(base,red,0,.31,0,.279,.676,.432);
      cylinder(base,m.steel,0,.17,0,.435,.151);
      cylinder(base,m.brass,0,.656,0,.313,.163);
      for(const a of [-1,1]){
        box(base,red,a*.218,.949,0,.146,.692,.315,.053);
        rod(base,m.brass,[a*.225,1.184,0],[a*.371,1.184,0],.145);
      }
      const gun=group(base,0,1.184,0);
      for(const [z,r,l,ma] of [[0,.208,1.014,red],[-.517,.227,.11,m.cream],[-.753,.144,.453,m.brass],[-.989,.136,.168,rubber]]){
        cylinder(gun,ma,0,0,z,r,l).rotation.x=Math.PI/2;
      }
      ring(gun,m.iron,0,0,.517,.236,.031).rotation.x=0;
      const jet=mooring(k,new T.MeshBasicMaterial({color:0xb8efff,transparent:true,opacity:.849}),.076);
      return {gun,jet,d,spray:sprayEmitter(k,126,0xcef4ff)};
    });
    const render=(s,t)=>{
      const h=Math.max(15.127,13.6/k.camera.aspect),dist=20.33;
      const bz=4.33-3.27*dist/(h*.304);
      sea.water(0,0,t);
      boat.position.set(0,.089*Math.sin(t*2.04),bz);
      boat.rotation.z=.028*Math.sin(t*1.75);
      clock.value=k.reduced?s.elapsed:t;
      fires.forEach(({column,light,bar},j)=>{
        const f=s.fires[j];
        column.visible=bar.visible=!!f.heat;
        column.material.uniforms.heat.value=f.heat;
        light.intensity=f.heat*(2.447+.344*Math.sin(t*13+j));
        bar.scale.x=3.784*f.heat;
        bar.position.x=f.x-1.892+bar.scale.x*.5;
      });
      const f=s.fires[s.urgent];
      focus.visible=s.mode==="running";
      focus.position.set(f.x,f.y,-15.833);
      target.visible=focus.visible;target.position.set(s.x,s.y,-15.935);
      const menu=s.mode==="menu";
      const jet=menu?.971:s.jet;
      const goal=v(menu?-2.839:s.x,(menu?4.146:s.y)-Math.max(0,.505-s.pressure)*(menu?0:6.771),-15.962);
      for(const {gun,d,spray,jet:line} of streams){
        const a=gun.getWorldPosition(v());
        const end=goal.clone();end.x+=.126*d;
        const arc=.799+(1-jet)*1.141;
        const aim=end.clone();aim.y+=4*arc;
        gun.lookAt(a.clone().multiplyScalar(2).sub(aim));
        gun.updateWorldMatrix(true,false);
        const muzzle=gun.localToWorld(v(0,0,-1.051));
        line.obj.visible=jet>.016;
        if(line.obj.visible){
          line.obj.material.opacity=.834*jet;
          line.lay(muzzle,end,-arc);
        }
        spray(t,end.x,end.y,-end.z,.136,2.306,jet*1.318);
      }
      k.look(v(0,5.95,4.33),v(0,5.95,-16),0,Math.atan(h*.5/dist)*114.592);
    };
    render.cursor=(x,y)=>{
      const h=Math.max(15.127,13.6/k.camera.aspect);
      return [.5+(x-.5)*13.6/(h*k.camera.aspect),.5+(y-.5)*29.45/h];
    };
    render.pick=(x,y)=>{
      const h=Math.max(15.127,13.6/k.camera.aspect);
      return {x:(x-.5)*h*k.camera.aspect,y:5.95+(.5-y)*h};
    };
    return render;
  }
  flat.cursor=(x,y)=>[(x-.5)*13.6,(.5-y)*29.45];
  function flat(c,s){
    c.fillStyle="#172d3f";c.fillRect(-6,-4.2,12,8.4);
    for(const f of s.fires){
      c.fillStyle=f.heat?"#ff6d23":"#475364";c.fillRect(f.x-2,5.95-f.y-1.38,4,2.76);
      c.fillStyle="#ffde63";c.fillRect(f.x-2,5.95-f.y+1,4*f.heat,.232);
    }
    const f=s.fires[s.urgent];
    c.strokeStyle="#ffda37";c.lineWidth=.1;c.strokeRect(f.x-2,5.95-f.y-1.38,4,2.76);
    c.strokeStyle="#7bf6ff";c.beginPath();c.arc(s.x,5.95-s.y,.378,0,Math.PI*2);c.stroke();
    for(const d of [-1,1]){
      c.beginPath();c.moveTo(2*d,7);c.lineTo(s.x,5.95-s.y);c.lineWidth=.22*s.jet;c.stroke();
    }
  }
  return {init,step,hud,build,flat,pickFlat:(x,y)=>({x,y:5.95+y}),limit:64,night:true,shadows:19,
    summary:s=>"진화 완료 · 방수량 "+Math.round(s.water*362)+" L"};
})();
if(typeof module!=="undefined")module.exports=game;
