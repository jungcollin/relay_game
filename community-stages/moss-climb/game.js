"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const steps=[-.316,.462,-.109,-.821,-.216,.493,1.142,.469,-.236];
  const line=j=>j*.647;
  const dry=s=>.841-.053*s.done;
  const wait=s=>1.056+.677*Math.sin(s.done*3.623+s.miss*7.628)**2;
  const can=s=>s.age>=wait(s)&&s.age<wait(s)+dry(s);
  function init(){return {x:steps[0],y:0,age:-.258,from:0,move:0,grip:1,fall:0,mantle:0,perfect:0};}
  function slip(s,early){
    s.miss++;s.grip=clamp(s.grip-(early?.294:.241));s.age=-.383;
    tell(s,early?"젖은 이끼 · 미끄러짐":"손을 놓쳤어요","miss",.632);
    if(!s.grip)s.fall=.01;
  }
  function event(s,i,type){
    if(type!=="down"||s.fall||s.move||s.mantle)return;
    if(!can(s)){slip(s,true);return;}
    const perfect=Math.abs((s.age-wait(s))/dry(s)-.5)<.214;
    s.grip=clamp(s.grip+(perfect?.158:.067));s.from=s.done;s.done++;s.move=.766;
    if(perfect)s.perfect++;
    s.score+=perfect?917:617;
    tell(s,perfect?"단단한 지지":"턱 잡기","ok",.494);
  }
  function step(s,i,dt){
    if(s.fall){
      s.fall+=dt;s.y-=14.316*s.fall*dt;
      if(s.fall>.663)fail(s,"손이 미끄러져 떨어졌어요");
    }else if(s.mantle){
      s.mantle=clamp(s.mantle+dt*.706);
      const a=s.mantle;
      s.y=line(8)+1.469*a*a*(3-2*a);
      if(a===1){s.score+=Math.round(s.grip*1752+(38-s.elapsed)*50);win(s);}
    }else if(s.move){
      s.move=Math.max(0,s.move-dt);
      const f=1-s.move/.766,e=f*f*(3-2*f);
      s.x=lerp(steps[s.from],steps[s.done],e);
      s.y=line(s.from)+.647*e+.115*Math.sin(f*Math.PI);
      if(s.move===0){
        s.age=0;
        if(s.done===8)s.mantle=.001;
      }
    }else{
      const before=s.age;s.age+=dt;
      if(before<wait(s)&&s.age>=wait(s))s.feedback="switch";
      if(s.age>=wait(s)+dry(s))slip(s,false);
    }
  }
  function hud(s){
    return {label:"고도",count:s.done+" / 8",metric:"악력",reading:Math.ceil(s.grip*100)+"%",gauge:[s.grip],
      hot:s.grip<.36,cue:s.mantle?"정상에 올라서는 중":s.fall?"미끄러짐":s.move?"올라가는 중":can(s)?"지금 탭해서 잡기":"물방울이 걷히면 탭"};
  }
  function build(k){
    const {main,T,v,mat,m,range,mesh,box,group}=k;
    const map=k.texture(mossrockMap);
    const stone=mat(0xe3ecdb,.022,.646,{map,bumpMap:map,bumpScale:.087});
    const cliff=new T.BoxGeometry(4.109,14.73,2.746,30,83,5);
    const pos=cliff.attributes.position,uv=cliff.attributes.uv;
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j);
      if(z>1.32)pos.setZ(j,z+.074*Math.sin(15*y+x*.544)+.063*Math.sin(9*x+6*y));
      pos.setX(j,x+Math.tanh(x)*.123*Math.cos(y*3.73));
      uv.setY(j,uv.getY(j)*3.213);
    }
    cliff.computeVertexNormals();
    const top=line(8)+1.467;
    mesh(main,stone,cliff,0,top-7.365,-1.391);
    const blocks=[];
    for(let j=0;j<113;j++){
      const y=range(-6.776,top-.267);
      blocks.push([(j%2?1:-1)*range(1.586,2.447),y,range(.346,1.332),range(.336,.891),range(.214,.638),range(.64,1.067),null,range(-.554,.417),range(-.314,.317)]);
    }
    k.instances(new T.DodecahedronGeometry(1,1),stone,blocks,true);
    const falls=mat(0x8be3f2,.086,.287,{transparent:true,opacity:.576,depthWrite:false});
    const water=group(main);
    for(let j=0;j<17;j++){
      const x=j<13?-2.337-j*.157:2.527+(j-13)*.147;
      const spill=k.cylinder(water,falls,x,top-7.958,-.916,.137,16.48,.206,9);
      spill.rotation.z=Math.sin(j*1.274)*.021;
    }
    const forest=palms(k);
    for(let j=0;j<38;j++)forest.tree((j%2?1:-1)*range(4.542,13.127),-13.338,range(12.823,24.173),range(8.774,19.351));
    forest.bake();
    const moss=mat(0x87a342,.036,.721),sandstone=mat(0xf7ce85,.023,.821);
    const holds=steps.map((x,j)=>{
      const ledge=mesh(main,sandstone,new T.DodecahedronGeometry(1,1),x,line(j)+1.421,.08);
      ledge.scale.set(.316,.126,.211);ledge.rotation.z=.224*Math.cos(j*9.621);
      const cap=mesh(main,moss,new T.IcosahedronGeometry(1,1),x,line(j)+1.503,.069);
      cap.scale.set(.309,.054,.217);
      for(const d of [-1,1]){
        const foothold=mesh(main,stone,new T.IcosahedronGeometry(1,1),x+d*.181,line(j)+.11,.034);
        foothold.scale.set(.229,.094,.188);
      }
      return ledge;
    });
    const pole=group(main,1.312,top,-.684);
    k.cylinder(pole,m.wood,0,.984,0,.039,1.978);
    k.triangles(pole,mat(0xff5525,0,.831,{side:T.DoubleSide}),[[0,1.328,0],[0,1.945,0],[-.991,1.686,.112]],[[0,1,2]]);
    const flow=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({
      color:0xb2edf5,transparent:true,opacity:.477,depthWrite:false}),641);
    main.add(flow);flow.frustumCulled=false;
    const pose=new T.Object3D(),drops=Array.from({length:flow.count},(_,j)=>[j<421?range(-4.475,-2.356):range(2.518,3.115),range(0,16),range(-1.25,.011),range(.012,.075)]);
    const racer=competitor(k,{helmet:true,kit:0xfa5022,trim:0xffea72,shorts:0x132948,winter:true});
    racer.root.rotation.y=Math.PI/2;
    const wet=new T.MeshBasicMaterial({color:0x62d7ff}),lime=new T.MeshBasicMaterial({color:0x8eff4c}),white=new T.MeshBasicMaterial({color:0xffffff});
    const aim=group(main);
    const ring=k.ring(aim,wet,0,0,0,.338,.037);ring.rotation.x=0;
    const guide=k.ring(aim,white,0,0,0,.341,.017);guide.rotation.x=0;
    const drip=Array.from({length:9},()=>k.oval(aim,wet,0,0,0,.017,.058,.017));
    return (s,t)=>{
      const idle=s.mode==="menu",p=s.mantle,f=s.move?1-s.move/.766:1;
      const y=s.y,x=s.x,climb=clamp((p-.718)*3.643);
      const side=steps[s.done]<steps[s.done-1]?-1:1;
      const reach=Math.sin(Math.PI*f),grip=1-clamp(s.fall*3);
      const h=.691+climb*.226-.124*Math.sin(p*3.142);
      racer.root.position.set(x,y,.494-climb*1.319+s.fall);
      racer.pose({h,lean:.117+.384*Math.sin(p*3.142),tilt:.21*(1-p),twist:-side*.267*reach,
        armsAt:[-1,1].map(d=>{
          const upper=d===side;
          const latch=s.move&&!upper?clamp((.89-f)*3.814):0;
          const up=upper?.796+.112*reach:lerp(.773,line(s.from)+1.441-y-h,latch);
          return [lerp(.317+.093*reach,.12,climb),lerp(up*grip-.497*Math.sin(p*3.142),-.072,climb),lerp(d*(.132+reach*.25+s.fall*.658),steps[s.from]-x+d*.072,latch)];
        }),
        elbows:[-1,1].map(d=>[-.088,.166,d*.726]),
        legsAt:[-1,1].map(d=>[lerp(.153-.095*reach,d*.156,climb),.243-h-.151*climb+.094*reach*d*side+.198*Math.sin(Math.PI*p),d*(.252-.122*climb)]),
        knees:[-1,1].map(d=>[.276,.044,d*.68])});
      const to=Math.max(y,line(s.done)-.147)+1.516-.583*p;
      const away=Math.max(4.479,3.782/k.camera.aspect);
      k.look(v(x+.532+(idle?2.229:.269)*away*.317,to-.204+p*1.616,away),v(x*.821,to,0),0,53);
      const j=Math.min(8,s.done+1),ok=can(s);
      aim.visible=!idle&&!s.move&&!s.fall&&!s.mantle;
      aim.position.copy(holds[j].position);aim.position.z=.356;
      ring.material=ok?lime:wet;
      guide.scale.setScalar(1+clamp((wait(s)-s.age)/1.433)*1.08);
      drip.forEach((drop,n)=>{
        const u=(t*1.764+n*.381)%1;
        drop.visible=!ok;drop.position.set(.263*Math.sin(n*12.814),-.082-u*u*.761,.15);
      });
      drops.forEach(([x,y,z,w],j)=>{
        pose.position.set(x,top-(y+(k.reduced?0:t)*(4.31+32*w))%16,z);
        pose.scale.set(w,w*(3+(j%6)*.894),w);pose.updateMatrix();flow.setMatrixAt(j,pose.matrix);
      });
      flow.instanceMatrix.needsUpdate=true;
      k.burst(s,holds[s.done].position,.163);
    };
  }
  function flat(c,s){
    c.fillStyle="#334525";c.fillRect(-5,-8,10,16);
    steps.forEach((x,j)=>{
      c.fillStyle=j===s.done+1?(can(s)?"#baff77":"#55d5ff"):"#d9b577";
      c.fillRect(x*2-.676,(s.y-line(j))*2-.714,1.352,.289);
    });
    c.fillStyle="#ff7031";c.fillRect(2*s.x-.434,0,.868,2.031);
  }
  return {init,step,event,hud,build,flat,wait,limit:38,shadows:6,mist:[0xc4ecda,11,38],
    summary:s=>"단단한 지지 "+s.perfect+"회 · 미끄러짐 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
