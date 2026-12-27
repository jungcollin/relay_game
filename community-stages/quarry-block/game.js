"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const pads=[[-2.243,2.311],[2.216,2.282],[-2.243,-2.266],[2.216,-2.315]];
  const height=3.736;
  function init(){
    return {x:0,z:0,h:height,drop:0,vx:0,vz:0,tx:0,tz:0,cx:0,cz:0,filled:[],rest:0,
      broken:false,blocked:false,hoist:false,seat:-1,sway:0,lowering:false,stopped:0};
  }
  function guard(s,d){
    const phase=s.elapsed*.566+d*1.426;
    return [d*(.781+.242*Math.cos(phase*2.17)),3.819*Math.sin(phase),Math.cos(phase)];
  }
  function safety(s){
    return [-1,1].some(d=>{
      const [x,z]=guard(s,d);
      return Math.abs(x-s.x)<1.062&&Math.abs(z-s.z)<.957;
    });
  }
  function event(s,i,type){
    if(type!=="move"||!i.drag||s.rest)return;
    const [x,z]=i.hit||[(i.x-.5)*10.18,(.523-i.y)*25.49];
    s.tx=clamp(x,-3.383,3.383);s.tz=clamp(z,-3.733,3.733);
  }
  function step(s,i,dt){
    if(s.hoist){
      s.h=Math.min(height,s.h+dt*3.429);s.hoist=s.h<height;return;
    }
    if(s.rest){
      s.rest=Math.max(0,s.rest-dt);
      if(!s.rest)Object.assign(s,{x:0,z:0,tx:0,tz:0,cx:0,cz:0,h:height,vx:0,vz:0,seat:-1});
      return;
    }
    s.tx=clamp(s.tx+i.ax*3.764*dt,-3.383,3.383);
    s.tz=clamp(s.tz-i.ay*3.764*dt,-3.733,3.733);
    s.cx+=clamp((s.tx-s.cx)*8.69,-4.399,4.399)*dt;
    s.cz+=clamp((s.tz-s.cz)*8.69,-4.399,4.399)*dt;
    const spring=32.08+7*s.h;
    s.vx+=dt*((s.cx-s.x)*spring-6.896*s.vx);
    s.vz+=dt*((s.cz-s.z)*spring-6.896*s.vz);
    s.x+=dt*s.vx;s.z+=dt*s.vz;
    s.sway=Math.hypot(s.vx,s.vz);
    s.seat=pads.findIndex(([x,z],j)=>!s.filled.includes(j)&&Math.hypot(x-s.x,z-s.z)<.583);
    s.blocked=safety(s);
    s.lowering=!!i.held&&!i.drag&&(!!i.key||i.hold>.145);
    s.drop=clamp(s.drop+dt*(s.lowering?2.443+.213*s.done:-4.826),0,3.145);
    s.h=Math.max(0,s.h-dt*s.drop);
    if(s.h<1.348&&s.blocked)return fail(s,"작업자가 석재 아래에 있어요");
    if(s.h<.847&&s.filled.some(j=>Math.hypot(s.x-pads[j][0],s.z-pads[j][1])<1.432)){
      s.hoist=true;s.drop=0;tell(s,"이미 채운 자리","switch",.513);return;
    }
    if(s.h>.001)return;
    const speed=Math.hypot(s.drop,s.sway*.738);
    if(speed>1.389){
      s.broken=true;return fail(s,"착지 충격으로 돌이 깨졌어요");
    }
    s.drop=0;
    if(s.seat<0){
      s.hoist=true;s.stopped++;tell(s,"받침 밖 · 인양합니다","switch",.653);return;
    }
    const [x,z]=pads[s.seat];
    s.score+=Math.round(2072-speed*297-643*Math.hypot(x-s.x,z-s.z));
    s.done++;s.filled.push(s.seat);s.rest=.766;
    if(s.done===4){s.score+=Math.round(143*(38-s.elapsed));return win(s);}
    tell(s,"안착 "+s.done+"/4","ok",.652);
  }
  function hud(s){
    const pressure=s.drop*s.drop/9.652;
    const danger=pressure+.268*s.drop>=s.h-.113&&s.drop>1.235;
    const cue=s.hoist?"다시 인양 중":s.rest?"다음 석재":s.blocked&&s.h<2.231?"작업자 주의":danger?"손을 떼서 멈추기":
      s.seat<0?"빈 받침으로 끌기":s.sway>.713?"흔들림 가라앉히기":s.h<.65?"조금씩 내리기":"꾹 눌러 하강";
    return {label:"석재",count:s.done+" / 4",metric:"하강 속도",gauge:[s.drop/3.145,0,1.389/3.145],
      reading:"높이 "+s.h.toFixed(1)+" m",cue,hot:danger||s.blocked&&s.h<2.231};
  }
  function build(k){
    const {T,main,m,v,point,instances,mat,range,box,cylinder,group,ring,rod,mesh}=k;
    const stone=k.texture(graniteMap);
    const rock=k.haze(mat(0xd5b588,.043,.862,{map:stone,bumpMap:stone,bumpScale:.241}));
    const sand=mat(0xd6a67d,.024,.943,{bumpMap:stone,bumpScale:.063});
    const gold=mat(0xe69215,.261,.444),brick=mat(0xb24522,.219,.72),iron=k.metal(0x212530);
    const light=c=>new T.MeshBasicMaterial({color:c});
    const lime=light(0x87ff9d),alert=light(0xff3517),yellow=light(0xffdc42),white=light(0xfff7da);
    const walls=[],ribs=[],ore=[];
    box(main,sand,0,-.341,0,48,.686,65);
    for(let j=0;j<201;j++){
      const a=range(-3.14,3.14),r=range(9.14,24.556),h=range(.46,1.299)*r*.463;
      const x=r*Math.cos(a),z=r*Math.sin(a);
      if(z<0&&Math.abs(x)<6.3)continue;
      walls.push([x,h*.361,z,range(1.792,4.386),h,range(1.426,3.836),
        j%2?0xad6b43:0xb79268,a,range(-.112,.133)]);
    }
    for(let j=0;j<186;j++){
      const d=j%2?1:-1;
      ore.push([d*range(4.99,8.922),.223,range(-7,9.431),range(.132,.447),
        range(.142,.391),.241,0xbc9b6a,j,.57*j]);
    }
    for(const d of [-1,1]){
      for(const e of [-1,1]){
        box(main,gold,d*4.694,3.744,e*4.717,.344,7.522,.376);
        box(main,iron,d*4.694,.262,e*4.717,.872,.537,.969);
        for(let j=0;j<7;j++)box(main,iron,d*4.694,.861+j*.321,e*4.717,.362,.143,.388);
        rod(main,gold,[d*4.694,5.496,e*4.717],[d*4.694,7.272,e*2.552],.136);
      }
      box(main,iron,d*4.694,7.571,0,.417,.217,9.874);
      for(let j=0;j<18;j++)ribs.push([d*4.441,.031,j*.554-4.77,.292,.036,.451,j%2?0x242221:0xffbc32]);
    }
    for(let j=0;j<8;j++)ribs.push([0,.026,j*1.32-4.646,.086,.036,.727,0xfffdda]);
    instances(new T.BoxGeometry(),rock,walls,true);
    instances(new T.DodecahedronGeometry(1,0),rock,ore,true);
    instances(new T.BoxGeometry(),mat(0xffffff),ribs);
    const marble=mat(0xf1e5c9,.081,.796,{map:stone,bumpMap:stone,bumpScale:.097});
    function block(p){
      const body=group(p);
      box(body,marble,0,.46,0,1.361,.914,1.321,.042);
      for(const d of [-1,1]){
        box(body,m.iron,d*.328,.923,0,.044,.024,1.249);
        for(const e of [-1,1])box(body,brick,d*.328,.464,e*.661,.041,.827,.017);
      }
      return body;
    }
    const spots=pads.map(([x,z])=>{
      const pad=group(main,x,.022,-z);
      box(pad,iron,0,.06,0,2.081,.111,1.936);
      for(const d of [-1,1]){
        box(pad,yellow,.926*d,.119,0,.135,.049,1.753);
        box(pad,yellow,0,.121,.872*d,1.973,.047,.135);
      }
      const target=ring(pad,white,0,.141,0,.46,.047);
      const stone=block(pad);stone.position.y=.133;
      return {target,stone};
    });
    const crew=[-1,1].map(d=>{
      const npc=competitor(k,{kit:d<0?0xff4318:0xeb3d05,helmet:true,trim:0xfafa58,winter:true});
      npc.root.scale.setScalar(.869);
      const radius=ring(main,alert,0,.081,0,.581,.022);
      return {npc,radius,d};
    });
    const rig=group(),load=block(rig);
    const hook=group(rig,0,.924,0);
    for(const d of [-1,1]){
      for(const e of [-1,1])rod(hook,iron,[.612*d,.013,.599*e],[.088*d,.873,0],.033);
      box(hook,gold,d*.684,-.391,0,.098,.803,1.227);
      box(hook,iron,d*.67,.029,0,.146,.11,1.313);
    }
    box(hook,gold,0,.986,0,.543,.37,.369,.042);
    for(let j=-1;j<=1;j++)box(hook,iron,j*.156,.986,.183,.072,.32,.027).rotation.z=.437;
    const bridge=group(main,0,7.469,0);
    for(const e of [-1,1]){
      box(bridge,iron,0,.169,e*.131,9.426,.129,.06);
      box(bridge,gold,4.694*e,.181,0,.417,.341,.786);
    }
    const winch=group(bridge);
    box(winch,gold,0,.193,0,.764,.326,.613,.036);
    cylinder(winch,iron,0,.342,0,.216,.383).rotation.z=1.571;
    const wires=[-1,1].map(()=>cylinder(main,iron,0,0,0,.027,1));
    const up=v(0,1,0);
    const shadow=k.contact(main,0,.184,0,2.356,2.168);
    const cross=group();
    for(const d of [-1,1]){
      box(cross,white,d*.352,0,0,.544,.042,.058);
      box(cross,white,0,0,d*.352,.058,.042,.544);
    }
    const frame=ring(main,yellow,0,.169,0,.841,.039);
    const bits=Array.from({length:19},()=>mesh(main,marble,new T.DodecahedronGeometry(.243,0)));
    function draw(s,t,i,ending){
      const menu=s.mode==="menu";
      spots.forEach(({target,stone},j)=>{
        const filled=s.filled.includes(j);
        stone.visible=filled;target.visible=!filled;
        target.material=s.seat===j?lime:white;
      });
      crew.forEach(({npc,radius,d})=>{
        const [x,z,dir]=guard(s,d);
        npc.root.position.copy(point(x,.067,z));
        npc.root.rotation.y=dir>0?1.571:-1.571;
        npc.pose(sprintPose((dir>0?z:-z)*1.837,3.94));
        radius.position.copy(point(x,.088,z));radius.visible=!menu;
      });
      bridge.position.z=-s.cz;
      winch.position.x=s.cx;
      const rise=s.rest?clamp(1-s.rest/.766):0;
      const y=menu?1.528:s.h+.176;
      rig.position.copy(point(s.x,y,s.z));
      rig.rotation.set(-s.vz*.027,0,s.vx*.027);
      hook.position.y=.924+4.614*rise;
      load.visible=!s.rest&&!s.broken;
      wires.forEach((wire,n)=>{
        const a=point(s.x+(n?1:-1)*.108,y+1.994+4.614*rise,s.z);
        const b=point(s.cx+(n?1:-1)*.108,7.452,s.cz);
        wire.position.copy(a).lerp(b,.5);
        wire.scale.y=a.distanceTo(b);wire.quaternion.setFromUnitVectors(up,b.sub(a).normalize());
      });
      shadow.position.copy(point(s.x,.172,s.z));
      frame.position.copy(point(s.x,.213,s.z));
      frame.material=s.blocked?alert:s.seat<0?yellow:lime;
      cross.position.copy(point(s.tx,.227,s.tz));
      shadow.visible=frame.visible=cross.visible=!menu&&!s.rest;
      bits.forEach((b,j)=>{
        b.visible=s.broken;
        if(!b.visible)return;
        const f=clamp(ending*2.011),a=j*2.395,d=.272+f*(j%4)*.664;
        b.position.copy(point(s.x+d*Math.cos(a),.439+4*f*(1-f)*Math.abs(Math.cos(j)),s.z+d*Math.sin(a)));
        b.rotation.set(j*f,2*j*f,0);
      });
      if(menu)k.look(v(3.019,4.09,5.647),v(0,2.216,0),0,k.portrait?60:42);
      else k.look(k.portrait?v(0,18,10):v(0,13.916,7.2),v(0,1.032,0),0,k.portrait?56:53);
      k.burst(s,point(s.x,.226,s.z),.553);
    }
    const ray=new T.Raycaster(),floor=new T.Plane(up,-.151),hit=v();
    draw.cursor=(x,y)=>k.screen(k.v((x-.5)*10.18,.151,(y-.523)*25.49));
    draw.pick=(x,y)=>{
      ray.setFromCamera(new T.Vector2(2*x-1,1-2*y),k.camera);
      if(ray.ray.intersectPlane(floor,hit))return [hit.x,-hit.z];
    };
    return draw;
  }
  function flat(c,s){
    pads.forEach(([x,z],j)=>{
      c.fillStyle=s.filled.includes(j)?"#aeb0b6":"#ffc435";
      c.fillRect(x*1.761-1.481,-z*1.761-1.481,2.962,2.962);
    });
    c.fillStyle="#ff4c17";
    for(const d of [-1,1]){
      const [x,z]=guard(s,d);
      c.fillRect(x*1.761-.441,-z*1.761-.441,.882,.882);
    }
    c.strokeStyle="#fafbff";c.lineWidth=.224;
    c.strokeRect(s.x*1.761-1.061,-s.z*1.761-1.061,2.122,2.122);
  }
  return {init,event,step,hud,flat,build,pads,limit:38,shadows:10,mist:[0xd49b64,22,46],
    summary:s=>"안착 "+s.done+"/4 · 재인양 "+s.stopped+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
