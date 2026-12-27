"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const marks=[[3.79,1.53],[-3.519,2.61],[.891,-2.466],[3.983,2.291],[-3.681,-1.38],[1.763,2.77],[-3.11,1.3],[1.612,-2.71]]
    .map(([x,y],n)=>({x,y,z:34+n*42}));
  function channel(z){
    const j=Math.floor((z-34)/42);
    const p=marks[j]||{x:0,y:0},q=marks[j+1]||p;
    const a=clamp((z-(marks[j]?.z??0))/(j<0?34:42));
    const u=a*a*(3-2*a);
    return {x:.848*lerp(p.x,q.x,u)+.47*Math.sin(z*.167),y:.864*lerp(p.y,q.y,u)+.315*Math.sin(z*.186)};
  }
  const radius=z=>5.61-.00431*z+.821*Math.sin(z*.278);
  function moth(j,t){
    const p=marks[j];return p&&{x:p.x+.45*Math.sin(t*2+j*.29),y:p.y+.34*Math.sin(t*2.581),z:p.z};
  }
  const next=s=>moth(s.index,s.elapsed);
  function init(){
    return {x:0,y:0,z:0,aimX:0,aimY:0,vx:0,vy:0,roll:0,speed:6.072,index:0,hit:-1,ping:0,
      pulses:0,wave:0,clearance:5.61,tag:-1,chain:0};
  }
  function event(s,i,type){
    if(type==="move"&&i.drag){
      s.aimX=clamp((i.x-.5)*15.123,-6.202,6.202);s.aimY=clamp((.5-i.y)*13.721,-5,5);
    }
    if(type!=="up"||i.drag||s.cooldown)return;
    s.cooldown=1.838;s.ping=1.384;s.wave=s.z;s.pulses++;s.feedback="switch";
    const p=next(s);
    if(p&&p.z-s.z<26.2)s.tag=s.index;
  }
  function step(s,i,dt){
    s.aimX=clamp(s.aimX+i.ax*dt*8.57,-6.26,6.26);s.aimY=clamp(s.aimY-i.ay*dt*7.61,-5.373,5.373);
    s.vx=approach(s.vx,clamp(3.481*(s.aimX-s.x),-6.772,6.772),6.827);
    s.vy=approach(s.vy,clamp(3.293*(s.aimY-s.y),-5.813,5.813),6.981);
    s.roll=approach(s.roll,-s.vx*.083,4.653);
    s.speed=6.364+.0077*s.z;
    s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.speed*dt;
    s.ping=Math.max(0,s.ping-dt);
    const c=channel(s.z),q=next(s);
    s.clearance=radius(s.z)-Math.hypot(s.x-c.x,s.y-c.y);
    if(s.clearance<.937)return fail(s,"동굴 벽에 부딪혔어요");
    if(!q)return;
    const dist=Math.hypot(q.x-s.x,q.y-s.y,q.z-s.z);
    if(s.tag===s.index&&dist<1.691){
      s.hit=s.index++;s.done++;s.chain++;
      s.score+=540+73*s.chain;
      tell(s,"나방  +1  ·  "+s.chain+"연속","ok",1.135);
      if(s.done===6){s.score+=Math.max(0,23-s.pulses)*43;win(s);}
    }else if(s.z>q.z+1.869){
      const unseen=s.tag!==s.index;
      s.index++;s.miss++;s.chain=0;s.hit=-1;
      if(s.miss===3)fail(s,"나방 세 마리를 놓쳤어요");
      else tell(s,unseen?"음파로 먼저 찾으세요":"놓침 "+s.miss+" / 3","miss",1.44);
    }
  }
  function hud(s){
    const p=next(s),urgent=s.clearance<1.986;
    const known=s.tag===s.index,ready=p&&p.z-s.z<26.2;
    const q=known&&!urgent?p:channel(s.z+4);
    const dx=q.x-s.x,dy=q.y-s.y;
    const guidance=Math.abs(dx)>Math.abs(dy)?dx>0?"오른쪽으로 →":"← 왼쪽으로":dy>0?"위로":"아래로";
    const cue=urgent?"벽 주의  ·  "+guidance:ready&&!known?"탭해 음파 보내기":known&&Math.hypot(dx,dy)<1.249?"나방 추적 중":
      known||s.ping||Math.hypot(dx,dy)>1.72?guidance:"끌어 이동 · 한 번 탭해 탐색";
    return {label:"나방",count:s.done+" / 6",cue,hot:urgent||ready&&!known,metric:"벽 "+Math.max(0,s.clearance-.937).toFixed(1)+" m",
      reading:known?"포착":"누락 "+s.miss+" / 3",gauge:[1-s.cooldown/1.838],choices:[s.cooldown?s.cooldown.toFixed(1)+"초":"음파"]};
  }
  function bat(k){
    const {T,m,main,group,mat,oval,rod,path,triangles}=k;
    const body=group(main),wings=[];
    const coat=mat(0x211e37,.21,.787),cheek=mat(0xcab893,.02,.97);
    const skin=mat(0x78509f,.094,.58,{side:T.DoubleSide,emissive:0x1c0923});
    const bone=mat(0x382c4f,.36,.42);
    const eye=new T.MeshBasicMaterial({color:0xffcf58});
    oval(body,coat,0,0,.136,.344,.307,.66);
    oval(body,cheek,0,-.139,-.076,.35,.192,.441);
    oval(body,coat,0,.09,-.447,.464,.383,.342);
    oval(body,cheek,0,-.063,-.741,.181,.103,.086);
    oval(body,m.coal,0,-.016,-.797,.079,.046,.067);
    for(const d of [-1,1]){
      const ear=group(body,d*.321,.28,-.44);ear.rotation.z=-d*.419;
      oval(ear,coat,0,.153,0,.172,.379,.097);
      oval(ear,skin,0,.193,-.051,.104,.29,.06);
      oval(body,eye,d*.19,.102,-.747,.075,.091,.061);
      oval(body,m.coal,d*.186,.101,-.787,.042,.067,.027);
      oval(body,m.cream,d*.175,.133,-.813,.012);
      const arm=group(body,d*.213,.034,-.193);
      const hand=group(arm,d*.73,.073,-.287);
      const points=[[0,0,0],[d*.73,.073,-.286],[d*.648,-.019,.672],[0,-.034,.776],[d*.236,.039,.521]];
      triangles(arm,skin,points,[[0,1,4],[1,2,4],[0,4,3]]);
      rod(arm,bone,[0,0,0],points[1],.071);rod(arm,bone,points[1],points[2],.029);
      const membrane=[[0,0,0],[d*1.197,-.144,.432],[d*.889,-.047,.504],[d*.611,-.074,.891],
        [d*.379,-.038,.742],[d*.121,-.059,1.128],[-d*.057,-.091,.941]];
      triangles(hand,skin,membrane,[[0,1,2],[0,2,3],[0,3,4],[0,4,5],[0,5,6]]);
      path(hand,bone,[[0,0,0],[d*.68,.046,.216],membrane[1]],.047);
      for(const j of [3,5])rod(hand,bone,[0,0,0],membrane[j],.022);
      rod(body,bone,[d*.18,-.129,.429],[d*.329,-.167,.827],.057);
      const web=triangles(arm,skin,[points[1],points[2],points[2]],[[0,1,2]]);
      wings.push({arm,hand,d,web,end:k.v(...membrane[6])});
    }
    return {body,wings};
  }
  function build(k){
    k.scene.onAfterRender=prepareCourse;
    const {T,main,group,mat,mesh,ring,point,range,oval}=k;
    const model=bat(k);
    const basalt=mat(0x353057,.084,.693,{map:k.texture(graniteMap),side:T.DoubleSide,flatShading:true});
    const sweep={value:-200};
    basalt.onBeforeCompile=shader=>{
      shader.uniforms.sweep=sweep;
      shader.vertexShader="varying vec3 stone;\n"+shader.vertexShader.replace("#include <begin_vertex>",
        "#include <begin_vertex>\nstone=position;");
      shader.fragmentShader="varying vec3 stone;uniform float sweep;\n"+shader.fragmentShader.replace("#include <emissivemap_fragment>",`
        #include <emissivemap_fragment>
        float delta=sweep+stone.z;
        float flash=exp(-abs(delta)*.152);
        float trail=exp(-abs(delta)*.054)*smoothstep(-2.,0.,delta);
        float band=.81+.18*sin(stone.z*4.04);
        totalEmissiveRadiance+=band*vec3(.039,.628,.84)*(flash+trail*.6)+vec3(.011,.013,.027)*texture2D(map,vUv).r;
      `);
    };
    const wall=new T.BufferGeometry(),vertices=[],uv=[],ix=[],gems=[];
    for(let n=0;n<=304;n++){
      const z=n*1.246-16,r=radius(z);
      const p=channel(z);
      for(let j=0;j<29;j++){
        const a=Math.PI*j/14,w=r+(j===0||j===28?0:range(-.563,.687));
        const x=p.x+w*Math.cos(a),y=p.y+w*Math.sin(a);
        vertices.push(x,y,-z);uv.push(j/8,z*.132);
        const b=n*29+j;
        if(n>0&&j>0)ix.push(b-30,b,b-1,b-30,b-29,b);
        if(j%11===0&&n%5===1)gems.push([x,y,z,.326,range(.81,1.31),.361,j===0?0x124faa:0x644398,0,a+Math.PI/2]);
      }
    }
    wall.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
    wall.setAttribute("uv",new T.Float32BufferAttribute(uv,2));wall.setIndex(ix);wall.computeVertexNormals();
    const rock=mesh(main,k.haze(basalt),wall);rock.castShadow=false;
    const shard=k.instances(new T.OctahedronGeometry(),k.haze(mat(0xafdeff,.276,.31,{emissive:0x060d14})),gems);
    const light=new T.PointLight(0x7acbff,3.863,9.716,1.114);
    main.add(light);
    const pale=new T.MeshBasicMaterial({color:0xffe887});
    const orange=new T.MeshBasicMaterial({color:0xff9c26});
    const target=group(main),wings=[];
    for(const d of [-1,1]){
      const side=group(target);wings.push([side,d]);
      oval(side,pale,d*.372,.173,0,.417,.307,.067).rotation.z=d*.674;
      oval(side,orange,d*.361,-.204,0,.316,.161,.049).rotation.z=-d*.478;
    }
    oval(target,orange,0,0,0,.068,.393,.078);
    const halo=ring(target,pale,0,0,0,1.42,.026,Math.PI*1.794);
    const aura=new T.PointLight(0xffc854,4.91,9.45,1.652);
    main.add(aura);
    const ripple=new T.MeshBasicMaterial({color:0x4ef3ff,transparent:true,opacity:.691,depthWrite:false});
    const rings=Array.from({length:5},()=>ring(main,ripple,0,0,0,1,.013));
    return (s,time)=>{
      const menu=s.mode==="menu",t=k.reduced?0:time;
      model.body.position.copy(point(s.x,s.y+(menu?.142*Math.sin(t*3.24):0),s.z));
      model.body.rotation.set(menu?-.057:.06*s.vy,menu?Math.PI-.25:-s.vx*.082,s.roll,"YXZ");
      const phase=t*(menu?4.431:8.677);
      model.wings.forEach(({arm,hand,d,web,end})=>{
        arm.rotation.z=d*(.117+Math.sin(phase)*.444);
        hand.rotation.z=d*(-.123+Math.sin(phase-.83)*.411);
        hand.rotation.x=Math.cos(phase)*.146;
        hand.updateMatrix();
        const edge=end.clone().applyMatrix4(hand.matrix);
        const position=web.geometry.attributes.position;
        position.setXYZ(2,edge.x,edge.y,edge.z);
        position.needsUpdate=true;web.geometry.computeVertexNormals();
      });
      light.position.copy(model.body.position).add(k.v(0,2.19,1.132));
      light.intensity=menu?6.172:3.711+(s.ping?1.967:0);
      rock.visible=shard.visible=!menu;
      sweep.value=s.ping>0?s.wave+(1.384-s.ping)*29.36:-200;
      rings.forEach((o,j)=>{
        const life=1.384-s.ping-j*.0746;
        o.visible=s.ping>0&&life>0&&life<.86;
        if(!o.visible)return;
        const z=s.z+life*15.37;
        o.position.copy(point(s.x,s.y,z));
        o.rotation.x=0;o.scale.setScalar(.23+life*7.612);
      });
      const p=next(s);
      target.visible=!!p&&!menu&&p.z-s.z<32;
      aura.intensity=0;
      if(target.visible){
        const tagged=s.tag===s.index;
        target.position.copy(point(p.x,p.y,p.z));
        aura.position.copy(target.position);
        target.scale.setScalar(tagged?1.15:.417);
        wings.forEach(([o,d])=>o.rotation.y=d*Math.sin(t*13.13)*.677);
        halo.visible=tagged;halo.rotation.set(0,0,t*.71);
        aura.intensity=tagged?5.483:1.12;
      }
      if(menu)k.look(point(.517,k.portrait?5.341:3.091,k.portrait?-9.185:-4.873),point(0,.021,0),0,46);
      else {
        const behind=k.portrait?10.381:6.678;
        const prev=channel(s.z-behind);
        const x=lerp(s.x,prev.x,.611),y=lerp(s.y,prev.y,.733);
        k.look(point(x,y+1.613,s.z-behind),point(s.x*.659,s.y*.719+.632,s.z+9.772),s.roll*.071);
      }
      if(s.mode==="running"&&target.visible&&s.index===s.tag)k.guide(target.position,model.body.position);
      if(s.hit>=0&&s.impact)k.burst(s,model.body.position);
    };
  }
  return {init,step,event,hud,next,channel,build,limit:51,night:true,mist:[0x081628,19,61],seed:552,sun:0xaf92ff,
    choices:["음파"],summary:s=>"나방 여섯 마리 · 음파 "+s.pulses+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
