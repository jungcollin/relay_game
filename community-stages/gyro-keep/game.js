"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const slabs=[[6.11,1.138,0],[12.045,0,-1.237],[17.92,-1.335,.296],[23.71,.319,1.314],[29.78,1.347,-.591],[33.27,-1.299,.74]];
  const crest=z=>1.44*Math.sin(z*.191)-.764*Math.sin(z*.271);
  const magnitude=s=>Math.hypot(s.u,s.v);
  function init(){return {u:.082,v:.073,du:0,dv:0,z:0,x:0,spin:0,perfect:0,steerX:0,steerY:0,drop:0};}
  function step(s,i,dt){
    if(s.drop){
      s.drop+=dt;
      if(s.drop>.583)fail(s,"팽이가 성벽 아래로 떨어졌어요");
      return;
    }
    s.z=Math.min(36,s.z+dt*(1.096+.288*s.z/36));
    const t=s.elapsed;
    s.steerX=i.drag?clamp((i.x-i.startX)*6.82,-1,1):i.ax;
    s.steerY=i.drag?clamp((i.y-i.startY)*11.75,-1,1):i.ay;
    const a=.219+.184*s.z/36;
    const kick=slabs[s.done];
    if(kick&&s.z>=kick[0]){
      s.du+=kick[1];s.dv+=kick[2];s.done++;s.feedback="hit";s.impact=1;
      s.cooldown=1.38;
    }
    s.du+=dt*(a*Math.sin(t*1.367)+s.u*1.326-s.du*1.997+.572*s.dv+s.steerX*3.731);
    s.dv+=dt*(a*Math.cos(t*.918)+s.v*1.326-s.dv*1.997-.572*s.du+s.steerY*3.731);
    s.u+=dt*s.du;s.v+=dt*s.dv;
    const tilt=magnitude(s);
    s.spin+=dt*(12.772-tilt*5.26);
    s.x=crest(s.z)+s.u*.331;
    if(tilt<.218)s.perfect+=dt;
    s.score=Math.floor(s.z*53+s.perfect*41);
    if(tilt>=1){s.drop=.001;s.feedback="miss";}
    else if(s.z>=36){s.score+=550;win(s);}
  }
  function hud(s){
    const kick=slabs[s.done];
    const hint=Math.abs(s.u)>Math.abs(s.v)?(s.u>0?"← 왼쪽":"오른쪽 →"):(s.v>0?"↑ 위쪽":"↓ 아래쪽");
    const tilt=magnitude(s);
    return {label:"성문까지",count:Math.ceil(36-s.z)+" m",metric:"기울기",reading:Math.round(tilt*63)+"°",
      gauge:[tilt,0,.218],hot:tilt>.646,
      cue:s.drop?"균형을 잃었어요":tilt>.223?"보정  "+hint:kick&&kick[0]-s.z<1.638?"요철 접근 · 충격 주의":"흰 점을 중앙에 유지하세요"};
  }
  function build(k){
    const {T,v,m,main,group,box,point,mesh,ring,lathe,cylinder,oval,metal,mat,camera,instances}=k;
    const wall=masonry(k),stone=wall(0xcc9e7d),sand=wall(0xf4c591);
    const flags=[],banner=(tint)=>mat(tint,.041,.712,{side:T.DoubleSide});
    const fabric=[banner(0xb21924),banner(0x037169)];
    const gold=metal(0xeab443),road=[],blocks=[],finish=crest(36);
    for(let n=-10;n<51;n++){
      const x=crest(n),a=-Math.atan((crest(n+1)-crest(n-1))*.5);
      road.push([x,-.198,n,3.624,.382,1.544,0xfff5ea,a]);
      blocks.push([x,-8.357,n,3.635,16.134,1.341,null,a]);
      for(const d of [-1,1]){
        const u=x+d*1.593;
        blocks.push([u,.13,n,.367,.431,1.34]);
        if(n%2)blocks.push([u,.559,n,.437,.527,.987]);
        if(n%6===0){
          cylinder(main,m.bronze,u,1.866,-n,.044,3.821);
          oval(main,gold,u,3.827,-n,.122);
          const flag=mesh(main,fabric[d===1?0:1],new T.PlaneGeometry(1.377,.855,12,2),u,3.135,-n);
          flags.push({flag,d,n});
        }
      }
    }
    instances(new T.BoxGeometry(),stone,blocks,true);
    instances(new T.BoxGeometry(),sand,road,true);
    for(let n=0;n<5;n++){
      const z=n*11+3;
      for(const d of [-1,1]){
        const x=d*(9.3+n%2*3.7);
        cylinder(main,stone,x,-7.8,-z,2.1,24,2.531,16);
        cylinder(main,m.enamel,x,6.117,-z,.034,4.446,2.5,12);
        cylinder(main,gold,x,3.987,-z,2.41,.331,2.281,12);
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4;
          box(main,m.walnut,x+2.087*Math.sin(a),2.083,-z+2.087*Math.cos(a),.508,1.741,.131).rotation.y=a;
        }
      }
    }
    for(const d of [-1,1]){
      cylinder(main,stone,finish+2.479*d,0,-37.36,1.316,12.39,1.39,12);
      cylinder(main,m.enamel,finish+2.479*d,7.825,-37.36,.031,3.39,1.521,12);
      box(main,m.ruby,finish+2.479*d,3.143,-36.035,.803,3.714,.063);
    }
    box(main,stone,finish,4.387,-37.36,5,1.381,1.438);
    ring(main,m.brass,finish,3.597,-36.627,1.413,.124,Math.PI).rotation.x=0;
    const paint=mat(0xe95711,.092,.563);
    slabs.forEach(([z,dx,dz])=>{
      const x=crest(z);
      box(main,paint,x,.058,-z,2.71,.158,.431,.049);
      for(let j=-2;j<=2;j++)box(main,m.brass,x+j*.535,.149,-z,.203,.018,.421).rotation.y=.362;
    });
    const carrier=competitor(k,{kit:0x056582,trim:0xffdc56,number:null,winter:true,helmet:true});
    const shadow=k.contact(main,0,.018,0,1.631,1.319,.705);
    const tray=group(),gimbal=group(tray,0,.082,0);
    cylinder(tray,m.iron,0,0,0,.426,.099);
    ring(tray,gold,0,.047,0,.42,.037);
    const rotor=group(gimbal);
    lathe(rotor,gold,0,0,0,[[0,0],[.053,.031],[.066,.19],[.336,.318],[.448,.341],
      [.462,.441],[.41,.518],[.174,.588],[.065,.598],[.064,.793],[0,.82]]);
    ring(rotor,m.ruby,0,.393,0,.437,.053);
    ring(rotor,m.enamel,0,.483,0,.396,.049);
    for(let n=0;n<4;n++){
      const a=n*Math.PI*.5;
      oval(rotor,m.cream,Math.sin(a)*.457,.399,Math.cos(a)*.457,.052);
    }
    main.add(camera);
    const level=group(camera,0,0,-3.11);
    const chalk=new T.MeshBasicMaterial({color:0xfff5cd}),ink=new T.MeshBasicMaterial({color:0x091a32});
    const red=new T.MeshBasicMaterial({color:0xff5932}),green=new T.MeshBasicMaterial({color:0x6effbb});
    dialPlate(k,level,0,0,0,1,.05,ink);
    bezel(k,level,0,0,.033,.971,.033,red);
    bezel(k,level,0,0,.04,.28,.036,green);
    for(const d of [-1,1]){
      box(level,chalk,d*.69,0,.04,.414,.022,.029);
      box(level,chalk,0,d*.69,.04,.022,.414,.029);
    }
    const dot=dialPlate(k,level,0,0,.08,.118,.052,chalk);
    return (s,t)=>{
      const idle=s.mode==="menu",time=idle&&!k.reduced?t:s.elapsed;
      for(const {flag,d,n} of flags){
        if(!(flag.visible=Math.abs(n-s.z)<21))continue;
        const attr=flag.geometry.attributes.position;
        for(let j=0;j<attr.count;j++){
          const u=(j%13)/12,swirl=6.61*u-time*4.36-.29*n;
          attr.setXYZ(j,d*u*1.373,(1-Math.floor(j/13))*(.449-.089*u)-.116*u+.062*u*Math.sin(swirl),.2*Math.sin(swirl)*u);
        }
        attr.needsUpdate=true;flag.geometry.computeVertexNormals();
      }
      const x=s.x,z=s.z,a=-Math.atan(crest(z+.5)-crest(z-.5));
      const bob=.522*s.impact;
      const height=slabs.some(([at])=>Math.abs(at-z)<.368)?.159:0;
      shadow.position.copy(point(x,height+.014,z));
      carrier.root.position.copy(point(x,height-.018+.067*bob,z));
      carrier.root.rotation.y=Math.PI/2+a;
      const stride=sprintPose(idle?0:z*2.029,4.27);
      if(idle)stride.legsAt=[[-.041,-.78,-.15],[.056,-.78,.15]];
      else for(const leg of stride.legsAt){leg[0]*=.607;leg[1]=-.79+(leg[1]+.79)*.518;leg[3]*=.542;}
      stride.h=.886+.033*Math.cos(z*8.117);stride.lean=.056;stride.twist=.017;
      stride.armsAt=[-1,1].map(d=>[.393,.871,d*.286]);
      stride.elbows=[-1,1].map(d=>[.433,.344,d*.364]);
      carrier.pose(stride);
      tray.position.copy(carrier.grip(0)).lerp(carrier.grip(1),.5);
      tray.position.y+=.041;
      gimbal.rotation.set(s.v*1.097,0,-s.u*1.097);
      gimbal.position.set(s.u*s.drop*4.8,.083-s.drop*s.drop*10.953,s.v*s.drop*3.64);
      rotor.rotation.y=s.spin+(idle?time*11.421:0);
      const dist=idle?5.47:Math.max(4.513,2.092/camera.aspect);
      const dir=a+(idle?.661:.19);
      k.look(point(x+Math.sin(dir)*dist,2.731+bob*.13,z-dist*Math.cos(dir)),point(x,1.598,z+1.11),s.u*.04);
      level.visible=s.mode==="running";
      level.position.set(-1.653*Math.min(camera.aspect*.572,.943),.584,-3.11);
      level.scale.setScalar(Math.min(.273,.443*camera.aspect));
      dot.position.set(s.u*.898,-s.v*.898,.08);
      k.burst(s,point(x,.227,z),.72);
    };
  }
  function flat(c,s){
    c.lineWidth=.381;c.strokeStyle="#ff8554";c.beginPath();c.arc(0,0,6,0,Math.PI*2);c.stroke();
    c.strokeStyle="#64ffad";c.beginPath();c.arc(0,0,1.333,0,Math.PI*2);c.stroke();
    c.fillStyle="#fff";c.beginPath();c.arc(s.u*6,s.v*6,.57,0,Math.PI*2);c.fill();
  }
  return {init,prepare:"흰 점이 기운 반대로 살짝 끌어요",step,hud,build,flat,limit:36,shadows:38,mist:[0xfacfaf,25,64],
    summary:s=>"충격 "+s.done+"회 · 중심 유지 "+s.perfect.toFixed(1)+"초"};
})();
if(typeof module!=="undefined")module.exports=game;
