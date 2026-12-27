"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const lap=250,goal=lap*2;
  const lanes=[-1.467,-.405,.675,1.443,-2.219,-4.191];
  const paceDistance=t=>13.636*t+.043*t*t;
  const rank=s=>s.pack.slice(0,5).filter(r=>r.z>s.z).length+1;
  const blend=(n,a,b)=>{const t=clamp((n-a)/(b-a));return t*t*(3-2*t);};
  function packAt(t){
    const z=paceDistance(t),race=blend(z,227,291);
    return lanes.map((lane,j)=>{
      const offset=3.62+j*2.572;
      const charge=j===5?0:clamp((z-255-j*7)/225);
      const x=lerp(.855*Math.sin(z*.047+j*.527)-.487+.309*Math.sin(z*.071+j*.584),lane,j===5?blend(z,210,254):race);
      const kick=(j<4?33-j*3:14)*charge*charge;
      return {x,z:z+offset+kick+(j===5?Math.max(0,z-240)*.17:0),pacer:j===5};
    });
  }
  function init(){
    return {x:1.182,z:0,speed:13.636,vx:0,pack:packAt(0),reserve:.219,wake:false,burst:false,
      best:0,drafted:0,warning:false,lap:1,boost:0,rank:6};
  }
  function step(s,i,dt){
    const paced=paceDistance(s.elapsed)<235;
    const dir=i.held&&i.drag?clamp((i.x-i.startX)*5.633,-1,1):i.ax;
    s.vx=approach(s.vx,dir*2.831,9.19);
    s.x=clamp(s.x+dt*s.vx,-2.513,2.513);
    s.pack=packAt(s.elapsed);
    const tow=s.pack.slice(0,5).find(r=>Math.abs(r.x-s.x)<.714&&r.z-s.z>1.767&&r.z-s.z<7.261);
    s.wake=!!tow;
    if(!i.held)s.spent=false;
    if(!s.reserve)s.spent=true;
    s.burst=!s.spent&&i.held&&!i.drag&&i.hold>.172&&s.reserve>0;
    s.reserve=clamp(s.reserve+dt*(s.burst?-.118:s.wake?.067:-.00693));
    if(s.wake&&!s.burst)s.drafted+=dt;
    const cruise=13.636+.086*s.elapsed;
    const coast=tow?clamp((tow.z-s.z-3.561)*.769,-1.17,1.4):(paced?-.196:-.564);
    const target=cruise+(s.burst?5.738:coast)-Math.abs(s.vx)*.167;
    s.speed=approach(s.speed,target,s.burst?.953:1.426);
    s.z+=dt*s.speed;
    s.boost=approach(s.boost,s.burst?1:0,7.712);
    s.best=Math.max(s.best,s.speed);
    s.warning=false;
    if(paced&&s.z>s.pack[5].z)return fail(s,"페이서를 추월했어요");
    for(const r of s.pack){
      if(r.pacer&&!paced)continue;
      const d=Math.abs(r.x-s.x),gap=Math.abs(r.z-s.z);
      if(d<.516&&gap<1.673)return fail(s,"옆 선수와 휠이 겹쳤어요");
      if(d<.765&&gap<2.611)s.warning=true;
    }
    const pos=rank(s);
    if(s.lap===1&&s.z>=lap){
      s.lap=2;tell(s,"마지막 바퀴","switch",1.146);
    }else if(s.rank>pos&&s.lap===2)tell(s,pos+"위 진입","hit",.633);
    s.rank=pos;s.done=pos===1?1:0;
    s.score=Math.round(s.z*7+s.drafted*139+(6-pos)*543);
    if(s.z>=goal){
      if(pos===1)win(s);else fail(s,pos+"위로 들어왔어요");
    }
  }
  function hud(s){
    const chase=s.pack[0].x>s.x?"오른쪽":"왼쪽";
    const cue=s.warning?"휠 간격 주의":s.burst?"스프린트":s.lap===1?
      (s.wake?"뒤에 붙으면 체력이 차요":chase+"으로 끌어 선수 뒤로"):s.rank===1?"선두를 지키세요":
      Math.abs(s.x)<2?"빈 주행선으로 이동":"길게 눌러 스프린트";
    return {label:"순위",count:s.rank+"위 / 6",cue,hot:s.wake||s.warning||s.burst,
      metric:Math.max(0,Math.ceil(goal-s.z))+" m 남음",reading:Math.round(s.speed*3.6)+" km/h  ·  체력 "+Math.round(s.reserve*100)+"%",
      gauge:[s.reserve]};
  }
  const radius=24.882,line=125-Math.PI*radius;
  function circuit(d){
    const dist=((d+line/2)%lap+lap)%lap;
    const s=dist%125,sign=dist<125?1:-1;
    const turn=Math.max(0,(s-line)/radius);
    const bend=blend(s<line?Math.min(s,line-s):-Math.min(125-s,s-line),-14,14);
    return {x:sign*Math.cos(turn)*radius,z:sign*(line/2-Math.min(s,line)-Math.sin(turn)*radius),
      angle:turn+(sign===1?0:Math.PI),bank:.649-.496*bend};
  }
  function build(k){
    const {T,v,group,mat,color,m,box,mesh,ring,oval,cylinder,rod}=k;
    function road(x,d,y=0){
      const p=circuit(d),u=x*Math.cos(p.bank)-y*Math.sin(p.bank);
      return v(p.x+Math.cos(p.angle)*u,x*Math.sin(p.bank)+y*Math.cos(p.bank),p.z-Math.sin(p.angle)*u);
    }
    function align(node,x,d,y=0){
      const p=circuit(d);
      node.position.copy(road(x,d,y));
      node.rotation.set(-p.bank,Math.PI/2+p.angle,0,"YXZ");
    }
    function strip(x1,x2,h1,h2,material,repeats){
      const positions=[],indices=[],uv=[];
      for(let n=0;n<=640;n++){
        const d=n/640;
        positions.push(...road(x1,d*lap,h1).toArray(),...road(x2,d*lap,h2).toArray());
        uv.push(d*repeats,0,d*repeats,1);
        const i=2*n;if(i)indices.push(i-2,i-1,i,i-1,i+1,i);
      }
      const g=new T.BufferGeometry();
      g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
      g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
      g.setIndex(indices);g.computeVertexNormals();
      material.side=T.DoubleSide;
      const o=mesh(k.main,material,g);o.castShadow=false;
    }
    function print(w,h,paint){
      const c=document.createElement("canvas");c.width=w;c.height=h;paint(c.getContext("2d"));
      const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;
      return t;
    }
    const boards=print(2048,1536,c=>{
      for(let j=0;j<96;j++){
        const y=j*16,first=k.random()*953;
        c.fillStyle="#966240";c.fillRect(0,y,2048,16);
        for(let a=first-1030;a<2048;a+=1030){
          c.fillStyle=["#e5b77b","#edc088","#e6b77b","#dbad6e","#f5c994","#eac190"][Math.floor(k.random()*6)];
          c.fillRect(a+1,y+1,1029,15);
          for(let i=0;i<9;i++){
            c.fillStyle=k.random()>.5?"#ffefbc39":"#80452117";
            c.fillRect(a+k.random()*419,y+2+k.random()*12,k.random()*629,k.random()+.45);
          }
        }
      }
      for(const [y,h,ink] of [[0,72,"#216cb8"],[251,13,"#1780c5"],[664,5,"#20345d"],
        [1160,22,"#d6222f"],[1387,13,"#162a48"],[1440,96,"#3194df"]]){
        c.fillStyle=ink;c.fillRect(0,y,2048,h);
      }
    });
    strip(-3.282,3.282,0,0,mat(0xe4d7c3,.05,.492,{map:boards,bumpMap:boards,bumpScale:.0018}),24);
    const adverts=print(2048,192,c=>{
      c.translate(2048,0);c.scale(-1,1);
      c.fillStyle="#062035";c.fillRect(0,0,2048,192);
      c.font="italic 900 137px Arial";c.fillStyle="#fff637";c.fillText("K E I R I N",40,145);
      c.fillStyle="#e9f7ff";c.fillText("R E L A Y",1102,145);
      c.transform(1,0,-.391,1,0,0);
      for(let j=0;j<3;j++){c.fillStyle=["#ff3046","#ffe731","#20c6dd"][j];c.fillRect(859+j*65,6,38,180);}
    });
    strip(3.254,3.269,0,1.047,mat(0xffffff,0,.56,{map:adverts}),23);
    strip(3.141,3.342,1.053,1.061,m.steel,1);
    strip(-5.07,-3.28,0,0,mat(0x1893b3),1);
    strip(-5.11,-4.996,.799,0,m.enamel,1);
    strip(-5.53,-4.95,.754,.825,m.cream,1);
    box(k.main,mat(0x11457a),0,-3.754,0,39,.526,73);
    const crowd=k.texture(workshopMap);
    crowd.repeat.set(1,.125);crowd.offset.set(0,.493);
    const tribune=new T.MeshBasicMaterial({map:crowd,side:T.DoubleSide});
    const seats=[],faces=[],uv=[];
    for(let j=0;j<=448;j++){
      const p=circuit(lap*j/448);
      for(const [u,h] of [[4.8,1.006],[12.611,8.37]]){
        seats.push(p.x+u*Math.cos(p.angle),h,p.z-u*Math.sin(p.angle));
        uv.push(6*j/448,h>4?1:0);
      }
      const i=j*2;
      if(j)faces.push(i-2,i-1,i,i-1,i+1,i);
    }
    const stands=new T.BufferGeometry();
    stands.setAttribute("position",new T.Float32BufferAttribute(seats,3));
    stands.setAttribute("uv",new T.Float32BufferAttribute(uv,2));
    stands.setIndex(faces);
    mesh(k.main,tribune,stands).castShadow=false;
    const floor=mat(0x1d4069);
    strip(-13.262,-5.077,-3.569,0,floor,1);
    const finish=group();align(finish,0,0,.014);
    box(finish,m.cream,0,0,0,.767,.004,6.47);
    for(let n=-8;n<=8;n++){
      box(finish,m.coal,n%2?.188:-.188,.004,n*.376,.376,.004,.376);
    }
    const arch=mat(0x1557b8);
    for(const d of [-1,1])box(finish,arch,0,2.853,d*3.788,.77,5.95,.483);
    box(finish,arch,0,5.456,0,.674,1.302,8.038);
    const sign=group(finish,-.354,5.444,0);sign.rotation.y=-Math.PI/2;
    banners(k,sign,"FINISH   /   500 M",0,0,0,6.51,1.101,"#1644a3","#ffffff");
    k.sun.intensity=1.156;k.skyLight.intensity=.848;k.rim.intensity=.652;
    const start=mat(0x16212b,.29,.319),tire=mat(0x12131a,.096,.855);
    const spokes=new T.LineBasicMaterial({color:0xa7acb6});
    const disc=mat(0x112236,.277,.312);
    const stripe=new T.TorusGeometry(.212,.029,8,10,.467);
    function cycle(kit,trim,number,index){
      const skin=[0xd69466,0xaa5636,0xe6a478,0x88422d,0x8b4b31,0xd79468,0xc2865e][index];
      const athlete=competitor(k,{kit,trim,number,skin,helmet:true});
      const node=athlete.root;
      const frame=mat(kit,.318,.207),paint=mat(trim,.136,.251);
      const wheels=[];
      for(const end of [-.457,.558]){
        const wheel=group(node,end,.339,0);wheels.push(wheel);
        ring(wheel,tire,0,0,0,.323,.017).rotation.x=0;
        ring(wheel,disc,0,0,0,.296,.022).rotation.x=0;
        ring(wheel,paint,0,0,0,.313,.0038).rotation.x=0;
        if(end<0){
          cylinder(wheel,disc,0,0,0,.281,.028,.281,52).rotation.x=Math.PI/2;
          for(const d of [-1,1])for(let n=0;n<3;n++){
            const mark=mesh(wheel,n===2?frame:paint,stripe,0,0,d*.019);
            mark.rotation.set(0,0,Math.PI*.755*n);
          }
        }else{
          const points=[];
          for(let a=0;a<18;a++){
            points.push(v(),v(Math.cos(a*.3491)*.287,Math.sin(a*.3491)*.287,0));
          }
          wheel.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(points),spokes));
        }
        cylinder(wheel,m.iron,0,0,0,.035,.117).rotation.x=Math.PI/2;
      }
      rod(node,frame,[0,.311,0],[-.134,.811,0],.031);
      rod(node,frame,[0,.311,0],[.419,.665,0],.033);
      rod(node,start,[-.128,.769,0],[-.194,1.022,0],.019);
      rod(node,paint,[-.131,.794,0],[.377,.802,0],.024);
      rod(node,start,[.421,.667,0],[.356,.866,0],.027);
      oval(node,tire,-.157,1.018,0,.144,.027,.063);
      rod(node,frame,[.351,.865,0],[.513,.926,0],.02);
      rod(node,tire,[.513,.926,-.211],[.513,.926,.211],.017);
      for(const d of [-1,1]){
        rod(node,frame,[.558,.339,d*.054],[.411,.695,d*.026],.021);
        rod(node,start,[-.457,.339,d*.052],[-.137,.768,d*.028],.016);
        rod(node,paint,[-.457,.339,d*.052],[0,.311,d*.048],.016);
        k.path(node,tire,[[.508,.926,d*.209],[.589,.934,d*.22],[.627,.882,d*.221],
          [.591,.799,d*.222],[.494,.782,d*.218]],.017);
      }
      rod(node,m.iron,[-.464,.371,.058],[0,.411,.058],.005);
      rod(node,m.iron,[-.464,.303,.058],[0,.213,.058],.005);
      const crank=group(node,0,.311,0);
      ring(crank,m.iron,0,0,.058,.092,.009).rotation.x=0;
      cylinder(crank,disc,0,0,.054,.083,.009).rotation.x=Math.PI/2;
      for(const d of [-1,1]){
        rod(crank,m.steel,[0,0,d*.072],[d*.166,0,d*.072],.013);
        rod(crank,start,[d*.166,0,d*.074],[d*.166,0,d*.169],.016);
      }
      return (x,z,boost,steer=0)=>{
        align(node,x,z,.012);
        const bank=circuit(z).bank;
        node.rotation.x=-bank*.93+steer*.066;
        const a=-.846*z+index*2.09;
        crank.rotation.z=a;
        for(const wheel of wheels)wheel.rotation.z=-z/.339;
        const h=1.116+boost*.061+.009*Math.cos(a*2);
        athlete.pivot.position.x=-.169+boost*.048;
        athlete.pose({h,lean:1.018+boost*.157,tilt:-.012,twist:Math.cos(a)*.061,
          armsAt:[-1,1].map(d=>[.598-athlete.pivot.position.x,.858-h,d*.219]),
          legsAt:[-1,1].map(d=>[.166*d*Math.cos(a)-athlete.pivot.position.x-.081,
            .404+.166*d*Math.sin(a)-h,d*.125,-.136+.153*Math.sin(a)*d])});
      };
    }
    const crew=[[0xffe01f,0x18192b,1],[0xfa1331,0xffffff,8],[0x0463ff,0xd6ff1a,12],
      [0x2de3b4,0x112c4a,42],[0xac4bff,0xffffff,9],[0xff6b00,0x242232,5],[0x101221,0xffffff,0]]
      .map(([kit,trim,n],j)=>cycle(kit,trim,n,j));
    const roadPaint=new T.MeshBasicMaterial({color:0x35ffdb,transparent:true,opacity:.781});
    const chevrons=Array.from({length:6},()=>{
      const arrow=group();
      for(const d of [-1,1])box(arrow,roadPaint,0,0,d*.177,.093,.013,.412).rotation.y=d*.526;
      return arrow;
    });
    const flash=group();
    const beams=new T.MeshBasicMaterial({color:0xf9ffbb,transparent:true,opacity:.44});
    for(const d of [-1,1])for(let i=0;i<27;i++){
      box(flash,beams,k.range(-9,19),k.range(.071,4.603),k.range(2.82,6.722)*d,k.range(.539,3.806),.016,.013);
    }
    return(s,t)=>{
      const menu=s.mode==="menu",d=s.z+(menu&&!k.reduced?(t*.3)%12:0);
      const x=menu?-.628:s.x;
      crew[0](x,d,s.boost,s.vx);
      s.pack.forEach((r,j)=>crew[j+1](r.x,r.z+d-s.z,clamp((r.z-287)/199)));
      const tow=s.pack[0];
      roadPaint.color.set(s.wake?0x1fffc9:0xffffff);
      chevrons.forEach((a,j)=>{
        a.visible=!menu&&tow.z-s.z>1.92&&tow.z-s.z<19.46;
        if(a.visible)align(a,tow.x,tow.z-2.331-j*.737,.026);
      });
      align(flash,s.x,d);
      flash.visible=!k.reduced&&s.boost>.14;
      beams.opacity=s.boost*.415;
      if(menu){
        const a=k.camera.aspect;
        const back=Math.max(2.417,1.894/a);
        const from=road(x+back*.797,d+back*.747,1.376);
        k.look(from,road(x,d+.119,.747),-.044,42);
      }else{
        const follow=k.portrait?4.591:3.876;
        const from=road(x*.88,d-follow,2.266+s.boost*.26);
        const target=road(x*.741,d+4.013,1.044);
        k.look(from,target,circuit(d).bank*.318,57+s.boost*4);
        const aim=road(x,d,.815).project(k.camera),view=k.camera.view;
        view.offsetX+=view.fullWidth*(aim.x-.083*x)*.46;
        view.offsetY-=view.fullHeight*(aim.y+.271)*.426;
        k.camera.updateProjectionMatrix();
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#cc8f53";c.fillRect(-5,-11,10,25);
    for(const x of [-4.1,-2.3,2.3,4.1]){
      c.fillStyle="#c3253a";c.fillRect(x,-11,.081,24);
    }
    const draw=(p,hue)=>{
      const y=3.844-(p.z-s.z)*.817,x=p.x*1.376;c.fillStyle="#10141b";
      c.fillRect(x-.097,y-.865,.194,1.73);
      c.fillStyle=hue;c.beginPath();c.ellipse(x,y,.473,.644,0,0,7);c.fill();
      c.fillStyle="#fff";c.fillRect(x-.228,y-.345,.456,.128);
    };
    for(const r of s.pack)draw(r,r.pacer?"#111":"#1e54cd");
    draw(s,"#ffe321");
  }
  return {init,step,hud,build,flat,circuit,packAt,limit:49,shadows:19,
    summary:s=>"최고 "+(s.best*3.6).toFixed(1)+" km/h · 드래프트 "+s.drafted.toFixed(1)+"초"};
})();
if(typeof module!=="undefined")module.exports=game;
