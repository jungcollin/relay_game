"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const pods=[[-3.842,32.13,1.927],[7.605,94.6,-.367],[-7.494,157.341,-1.564],[4.146,218.819,11.415],[-2.271,283.691,-10.232]];
  const init=()=>({x:0,y:11.112,z:0,vx:0,vy:-1.97,roll:0,open:0,launched:false,lifts:0,
    lead:32.13,offset:3.842,ready:false});
  function event(s,i,type){
    if(type!=="up"||i.drag||s.cooldown||s.launched)return;
    if(s.ready){
      s.vy=Math.sqrt(13.182*(14.316-s.y));s.launched=true;s.lifts++;s.open=1;s.score+=577;
      tell(s,"상승 · 금빛 조각으로","switch",1.162);s.cooldown=.313;
    }else{
      s.open=.321;s.cooldown=.281;
      tell(s,"숨기둥 안에서 탭","switch",.519);
    }
  }
  function step(s,i,dt){
    const [x,z,prize]=pods[s.done];
    const steer=i.held&&i.drag?clamp((i.x-i.startX)*5.812,-1,1):i.ax;
    s.vx=approach(s.vx,steer*6.367,4.897);
    s.roll=approach(s.roll,-steer*.76,4.786);
    s.z+=dt*8.948;
    s.x+=dt*s.vx;
    s.open=Math.max(0,s.open-.576*dt);
    s.vy=Math.max(-2.107,s.vy-6.591*dt);
    s.y+=s.vy*dt;
    s.lead=z-s.z;s.offset=x-s.x;
    s.ready=!s.launched&&Math.abs(s.lead)<5.981&&Math.abs(s.offset)<2.914&&s.y<10.783;
    if(s.y<.429)return fail(s,"바다에 빠졌어요");
    if(Math.abs(s.lead)<2.267&&Math.abs(s.offset)<5.785&&s.y<1.812)return fail(s,"고래 등에 부딪혔어요");
    if(s.lead< -6.124&&!s.launched)return fail(s,"숨기둥을 놓쳤어요");
    if(s.z>z+17.138){
      if(Math.abs(s.x-prize)>2.621||Math.abs(s.y-13.581)>2.784)return fail(s,"용연향이 손에서 멀어졌어요");
      s.score+=Math.round(1188-156*Math.abs(s.x-prize));s.done++;s.launched=false;
      tell(s,"용연향 · "+s.done+" / 5");
      if(s.done===5)win(s);
    }
  }
  function hud(s){
    const [x,z,tx]=pods[Math.min(s.done,4)],gap=(s.launched?tx:x)-s.x;
    const cue=s.ready?"지금 탭 · 망토 펼치기":s.launched?"금빛 조각으로 활강":Math.abs(gap)<1.381?"물기둥 앞에서 탭":gap>0?"오른쪽 물기둥까지 끌기 →":"← 왼쪽 물기둥까지 끌기";
    return {count:s.done+" / 5",label:"용연향",cue,hot:s.ready,
      metric:"고도 "+s.y.toFixed(1)+" m",reading:(s.launched?"조각 ":"숨기둥 ")+Math.max(0,Math.round(z-s.z+(s.launched?17.138:0)))+" m",gauge:[s.y/16,.168,.853]};
  }
  function cape(k){
    const {T,m,mat,group,v,mesh,box,oval,rod,ring}=k;
    const flyer=group(),foil=group(flyer,0,.614,-.153);
    const red=mat(0xde2914,.057,.359),yellow=mat(0xffb218,.116,.26),blue=mat(0x193652,.072,.483);
    const cloth=new T.PlaneGeometry(1,1,48,14);
    const p=cloth.attributes.position,uv=cloth.attributes.uv;
    const colors=new T.BufferAttribute(new Float32Array(p.count*3),3);
    for(let j=0;j<p.count;j++){
      const a=Math.abs(2*uv.getX(j)-1),u=uv.getY(j);
      const tint=u<.096||a>.941?m.cream.color:a>.73&&a<.786||u>.861?yellow.color:red.color;
      colors.setXYZ(j,tint.r,tint.g,tint.b);
    }
    cloth.setAttribute("color",colors);
    const panel=mesh(foil,mat(0xffffff,.022,.532,{vertexColors:true,side:T.DoubleSide}),cloth);
    panel.frustumCulled=false;
    const threads=[];
    for(const d of [-1,1]){
      const hand=[d*.473,.41,-.139];
      rod(flyer,blue,[d*.156,.116,0],[d*.37,.186,-.084],.091);
      rod(flyer,yellow,[d*.37,.186,-.084],hand,.078);
      oval(flyer,m.leather,...hand,.093,.087,.117);
      rod(flyer,m.leather,[d*.202,.011,.052],[d*.203,-.491,.192],.029);
      const leg=group(flyer,d*.112,-.452,.044);
      rod(leg,blue,[0,0,0],[d*.104,-.367,.063],.12);
      rod(leg,blue,[d*.104,-.361,.061],[d*.165,-.712,.228],.094);
      box(leg,m.walnut,d*.168,-.741,.212,.199,.197,.379,.056);
      box(leg,yellow,d*.168,-.701,.271,.214,.086,.332,.027);
      for(const a of [.417,.934]){
        const cord=mooring(k,m.walnut,.012,6);flyer.add(cord.obj);
        threads.push({cord,hand:v(...hand),a:a*d,leg,d});
      }
    }
    oval(flyer,yellow,0,-.126,0,.268,.423,.213);
    oval(flyer,m.walnut,0,.292,-.041,.213,.241,.216);
    oval(flyer,blue,0,.359,-.028,.249,.188,.251);
    ring(flyer,red,0,.34,-.031,.249,.031);
    box(flyer,m.leather,0,-.165,.212,.363,.421,.226,.066);
    box(flyer,m.cream,0,-.129,.331,.298,.053,.019);
    return (s,t)=>{
      flyer.position.copy(k.point(s.x,s.y,s.z));
      flyer.rotation.set(.134-.251*s.open,-s.vx*.064,s.roll,"YXZ");
      const spread=.863+.434*s.open;
      function vertex(q,a,u){
        const span=Math.abs(a);
        return q.set(a*2.366*spread,.911-.926*a*a+.234*Math.sin(Math.PI*u)+
          .039*Math.sin(a*38+t*5.116)*u,-.547+span*.361+u*(1.677-.798*span)+.257*Math.abs(Math.sin(9.42478*a))*u**3);
      }
      const q=v();
      for(let j=0;j<p.count;j++){
        vertex(q,uv.getX(j)*2-1,uv.getY(j));
        p.setXYZ(j,q.x,q.y,q.z);
      }
      p.needsUpdate=true;cloth.computeVertexNormals();
      for(const {cord,hand,a,leg,d} of threads){
        cord.lay(hand,vertex(q,a,.272).add(foil.position),.018);
        leg.rotation.x=-.221+d*.173*Math.sin(t*4.267);
      }
    };
  }
  function humpback(k){
    const {T,v,group,mat,m,oval,mesh,path}=k;
    const whale=group(),skin=mat(0x144068,.116,.237,{bumpMap:m.leather.bumpMap,bumpScale:.061});
    const silver=mat(0xb8d4d9,.057,.331),edge=mat(0x071c33,.116,.31);
    const shape=[[-12.56,.189,-.267],[-11.663,.493,-.681],[-10.145,.717,-.763],
      [-8.298,1.034,-.747],[-5.48,1.519,-.565],[-3.42,1.885,-.26],[-1.647,2.061,-.232],
      [.634,2.064,-.297],[2.164,1.85,-.211],[3.541,1.468,-.178],[4.331,1.103,-.257],
      [4.819,.548,-.357],[4.916,.039,-.357]];
    const g=new T.CylinderGeometry(1,1,1,36,shape.length-1,true),p=g.attributes.position;
    const tint=[];
    shape.forEach(([x,r,y],j)=>{
      for(let n=0;n<=36;n++){
        const a=n*Math.PI/18,q=Math.cos(a);
        const col=q<-.225?silver.color:q>.188?skin.color:edge.color;
        col.toArray(tint,tint.length);p.setXYZ(j*37+n,x,y+r*q,-r*Math.sin(a)*1.146);
      }
    });
    g.setAttribute("color",new T.Float32BufferAttribute(tint,3));g.computeVertexNormals();
    mesh(whale,mat(0xffffff,.046,.244,{bumpMap:m.leather.bumpMap,bumpScale:.081,vertexColors:true,side:T.DoubleSide}),g);
    const tail=group(whale,-12.23,-.463,0);
    for(const d of [-1,1]){
      const fluke=oval(tail,skin,-1.111,.062,1.621*d,1.093,.179,2.239);
      fluke.rotation.y=-.361*d;
      oval(whale,silver,-2.63,-.734,d*3.016,1.016,.239,3.174).rotation.y=-d*.762;
      oval(whale,m.coal,1.199,.106,d*2.259,.144,.144,.113);
      oval(whale,m.cream,1.203,.147,d*2.346,.046);
      path(whale,edge,[[.837,.065,2.35*d],[2.66,.167,1.99*d],[4.136,.256,1.114*d],[4.813,.09,.12*d]],.047);
      oval(whale,m.coal,.024,1.751,.189*d,.228,.091,.083);
      for(let i=0;i<8;i++)oval(whale,silver,2.998-i*.412,1.155+.557*Math.sin(i*.273),d*.766,.098,.069,.093);
    }
    oval(whale,skin,-6.574,.917,0,.746,.327,.173).rotation.z=-.674;
    return {whale,tail};
  }
  function build(k){
    const {T,main,m,point,mat,group,ring,mesh,oval,range}=k;
    const sea=swells(k,{hue:0x123966,opacity:.81,chop:.377,gloss:.292,pace:.855});
    const soar=cape(k);
    const blue=new T.MeshBasicMaterial({color:0x75eaff}),mint=new T.MeshBasicMaterial({color:0x48ff89});
    const amber=mat(0xff9805,.281,.126,{emissive:0xff7d05,emissiveIntensity:.613});
    const gold=new T.MeshBasicMaterial({color:0xffdb32});
    const ringlet=ring(main,blue,0,0,0,2.976,.139);ringlet.rotation.x=0;
    const crags=[];
    for(let j=0;j<109;j++){
      const r=range(3.721,14.121);
      crags.push([(j%2?1:-1)*range(37,93),-2.784,range(49,412),r,range(2.63,13.849),r*.732,
        j%3===0?0x353860:0x5b4e71,j,range(-.184,.382)]);
    }
    k.instances(new T.DodecahedronGeometry(1,0),k.haze(mat(0xf2e4d3,.043,.691)),crags);
    const vapor=document.createElement("canvas");vapor.width=vapor.height=64;
    const paint=vapor.getContext("2d"),radial=paint.createRadialGradient(32,32,0,32,32,32);
    radial.addColorStop(0,"#ffffff");radial.addColorStop(.484,"rgba(200,245,255,.57)");
    radial.addColorStop(1,"rgba(156,236,255,0)");
    paint.fillStyle=radial;paint.fillRect(0,0,64,64);
    const fog=new T.CanvasTexture(vapor);
    const herd=pods.map(([x,z,tx],j)=>{
      const {whale,tail}=humpback(k);
      const shard=group(main,tx,13.581,-z-17.138);
      const jewel=mesh(shard,amber,new T.OctahedronGeometry(1.136));
      jewel.scale.y=1.49;
      ring(shard,gold,0,0,0,2.017,.116).rotation.x=0;
      for(let n=0;n<7;n++){
        const a=n*.8976;
        oval(shard,m.cream,1.771*Math.sin(a),1.771*Math.cos(a),0,.084);
      }
      const halo=ring(main,new T.MeshBasicMaterial({color:0xd2f9ff,transparent:true,opacity:.534}),x,0,-z,2.634,.157);
      const nose=group(main,x,2.014,-z);
      const water=new T.BufferGeometry(),arr=new T.BufferAttribute(new Float32Array(1192*3),3);
      water.setAttribute("position",arr);
      const spout=new T.Points(water,new T.PointsMaterial({color:0xc4faff,map:fog,size:.397,transparent:true,
        depthWrite:false,opacity:.303,blending:T.AdditiveBlending}));
      spout.frustumCulled=false;spout.renderOrder=4;nose.add(spout);
      const seed=Array.from({length:arr.count},()=>[range(0,1),range(0,6.284),range(.824,1.221),range(.782,2.137)]);
      const foam=sprayEmitter(k,114,0xffeebe);
      return (s,t)=>{
        const gap=z-s.z,distance=Math.abs(gap);
        whale.visible=distance<97;shard.visible=j>=s.done&&distance<85;
        nose.visible=halo.visible=distance<73;
        if(!whale.visible){foam(t,x,0,z,1,1,0);return;}
        const breathe=.271*Math.sin(t*2.28+j);
        const up=clamp((77-gap)/42)*clamp((gap+17)/9);
        whale.position.set(x,breathe+.294-(1-up)*3.319,-z);
        whale.rotation.set(0,j%2?2.782:.189,breathe*.143,"YXZ");
        tail.rotation.z=-.382+.452*Math.cos(t*2.694+j);
        halo.position.y=sea.height(x,z)+.241;
        halo.scale.setScalar(.884+.478*(.5+.5*Math.sin(t*4)));
        foam(t,x,1.697+breathe,z,.397,2.338,up*1.655);
        jewel.rotation.y=t*2.191;
        shard.position.y=13.581+.264*Math.cos(t*1.94+j);
        if(!nose.visible)return;
        const blast=up*(.889+.129*Math.sin(t*3.977+j));
        nose.scale.set(1,blast,1);
        const age=k.reduced?0:t;
        seed.forEach(([b,a,r,w],id)=>{
          const u=(b+age*.887)%1;
          const h=id%3===0?4*u*(1.196-u)*6.118*r:7.116*u*r;
          const size=(.148+u*u*(id%3===0?1.862:1.142))*w;
          arr.setXYZ(id,Math.cos(a)*size,h,Math.sin(a)*size);
        });
        arr.needsUpdate=true;
      };
    });
    return (s,t)=>{
      const menu=s.mode==="menu";
      const p=menu?{...s,x:-1.624,y:4.713,z:24.281,roll:-.256}:s;
      const [x,z,tx]=pods[Math.min(4,s.done)];
      sea.water(p.x,p.z,t);
      soar(p,t);
      for(const swim of herd)swim(p,t);
      ringlet.visible=!menu&&!s.launched&&s.done<5;
      ringlet.position.copy(point(x,4.127,z));ringlet.material=s.ready?mint:blue;
      if(menu){
        const back=Math.max(13.71,12.31/k.camera.aspect);
        k.look(point(-3.841+back*.641,7.028,26-back*.694),point(-4.641,4.107,27.728),-.021,49);
      }else{
        k.follow(s,{span:6.731,back:8.681,rise:.256,up:-.021,lead:9.024,bank:.064,swing:.431});
        k.guide(s.launched?point(tx,13.581,z+17.138):ringlet.position,point(s.x,s.y,s.z));
      }
      k.burst(s,point(p.x,p.y,p.z),1);
    };
  }
  function flat(c,s){
    c.fillStyle="#194e73";c.fillRect(-17,6.21,34,7);
    const [x,z,tx]=pods[Math.min(s.done,4)];
    const gap=z-s.z+(s.launched?17.138:0);
    const u=clamp(((s.launched?tx:x)-s.x)*.814,-9,9);
    c.fillStyle=s.launched?"#ffcf31":s.ready?"#34ff71":"#e5fcff";
    c.fillRect(u-1.213,-3.243,2.426,s.launched?2.168:9.32);
    c.fillStyle="#001e37";c.textAlign="center";c.font="bold 1px sans-serif";c.fillText(Math.round(gap)+" m",u,-3.767);
    c.translate(0,6-s.y*.68);c.rotate(-s.roll);
    c.fillStyle="#f35025";c.fillRect(-2.217,-.256,4.434,.646);
    c.fillStyle="#ffd721";c.fillRect(-.278,.443,.556,1.229);
  }
  return {init,prepare:"왼쪽으로 끌어 물기둥에 맞추세요",step,event,hud,build,flat,pods,limit:48,horizon:.628,mist:[0xffcf9b,48,137],shadows:25,
    summary:s=>"숨기둥 "+s.lifts+"개 · 용연향 "+s.done+"개"};
})();
if(typeof module!=="undefined")module.exports=game;
