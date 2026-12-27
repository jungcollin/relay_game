"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  function init(){
    return {bins:[0,0,0],chute:0,turn:0,aim:0,belt:0,jam:0,dust:0,spin:0,
      even:0,flow:0,warning:false};
  }
  function event(s,i,type){
    const d=type==="key"?i.ax:type==="up"&&i.hold<.232?1:0;
    if(!d||s.turn>0)return;
    s.chute=(s.chute+d+3)%3;s.turn=.326;s.feedback="switch";
  }
  function step(s,i,dt){
    s.belt=clamp(s.belt+dt*(i.held&&i.hold>.177?.695:-.359));
    s.spin+=s.belt*dt;
    if(s.elapsed>5.4){
      s.jam=clamp(s.jam+dt*(s.belt<.193?.65:-.871));
      if(s.jam>=1)return fail(s,"벨트가 멎었어요");
    }
    s.turn=Math.max(0,s.turn-dt);
    s.aim=approach(s.aim,s.chute,11.679);
    s.flow=s.belt*(.099+.013*Math.sin(1.267*s.spin)+.019*Math.sin(.491*s.spin));
    if(!s.turn)s.bins[s.chute]+=s.flow*dt;
    const high=Math.max(...s.bins),low=Math.min(...s.bins);
    s.done=s.bins.filter(n=>n>=.8).length;
    if(high>1){
      s.dust+=dt;
      if(s.dust>.634)return fail(s,"사일로에서 곡식이 넘쳤어요");
    }else if(s.done===3&&high-low<=.15){
      s.score+=Math.round(121*(48-s.elapsed)+1194);return win(s);
    }
    if(high-low<=.15&&!s.turn)s.even+=s.flow*dt;
    s.score=Math.round(1923*s.bins.reduce((a,b)=>a+b,0)+724*s.even);
    if(high>.917&&s.bins[s.chute]>.917&&!s.warning){s.warning=true;s.feedback="horn";}
    if(s.bins[s.chute]<=.917)s.warning=false;
  }
  function hud(s){
    const labels=s.bins.map(n=>Math.min(100,Math.floor(n*100)));
    const spread=Math.max(...s.bins)-Math.min(...s.bins);
    const cue=s.dust?"분진 경보":s.jam>.058||s.belt<.246?"길게 눌러 가동":
      s.bins[s.chute]>.888?"넘치기 직전 · 탭":s.bins[s.chute]-Math.min(...s.bins)>.15?"탭해서 통 바꾸기":
      s.turn?"슈트 회전 중":(s.chute+1)+"번 통 채우는 중";
    return {label:"1번 · 2번 · 3번",count:labels.join("·")+"%",metric:"벨트 속도",gauge:[s.belt,.193,1],
      reading:"편차 "+Math.ceil(100*spread)+"%",hot:!!(s.jam||s.warning||s.dust),cue};
  }
  function build(k){
    const {T,group,main,box,mesh,mat,point,v,ring,rod,m,cylinder,range}=k;
    const yard=pasture(k,{edge:7.07,length:16});
    yard.fence(-14,7.2,14,7.2);
    yard.bake();
    barn(k,-8.325,8.104,0xb14537).rotation.y=.547;
    barn(k,9.94,8.224,0x185452).rotation.y=-.713;
    const golden=mat(0xd8973c,.029,.84,{bumpMap:m.leather.bumpMap,bumpScale:.115});
    const steel=k.metal(0x889399,.441),ochre=mat(0xd5581d,.276,.381);
    const cyan=new T.MeshBasicMaterial({color:0x79ffb2}),red=new T.MeshBasicMaterial({color:0xff3b15});
    const white=new T.MeshBasicMaterial({color:0xffe3af}),black=k.metal(0x1d3039);
    const lined=[],rails=[];
    steel.side=T.DoubleSide;
    const bins=[-1,0,1].map((d,j)=>{
      const x=d*2.463;
      const bay=group(main,x,0,0);
      const shade=[m.ruby,m.enamel,ochre][j];
      cylinder(bay,m.iron,0,.364,0,1.158,.722,1.083);
      cylinder(bay,black,0,.719,0,.94,.068);
      const shell=new T.CylinderGeometry(1.031,1.031,3.392,46,1,true,1.053,4.177);
      mesh(bay,steel,shell,0,2.431,0);
      mesh(bay,mat(0x9ce7f6,.561,.175,{transparent:true,opacity:.109,depthWrite:false}),new T.CylinderGeometry(1.053,1.053,3.298,28,1,true,-1.053,2.106),0,2.431,0);
      const grain=cylinder(bay,golden,0,.724,0,.985,1);
      const pile=cylinder(bay,golden,0,.886,0,.041,.187,.981);
      for(let n=0;n<14;n++){
        const a=n*4.177/13+1.053;
        rails.push([x+1.067*Math.sin(a),2.434,-1.067*Math.cos(a),.046,3.397,.083,0x929898,a]);
      }
      for(let n=0;n<=11;n++){
        const hoop=ring(bay,n%3===0?shade:steel,0,.746+n*.304,0,1.034,n%3===0?.057:.018,4.178);
        hoop.rotation.z=-.517;
      }
      ring(bay,cyan,0,3.223,0,1.057,.026);
      ring(bay,shade,0,4.147,0,1.061,.089);
      const signal=ring(bay,white,0,4.392,0,.966,.057);
      const rim=new T.CylinderGeometry(.822,1.144,.278,44,1,true);
      mesh(bay,shade,rim,0,4.364,0);
      for(let n=0;n<j+1;n++)box(bay,m.cream,(n-j*.5)*.157,.402,1.182,.091,.388,.061);
      k.contact(bay,0,.018,0,3.878,3.914);
      return {grain,pile,signal};
    });
    for(const d of [-1,1]){
      for(const z of [-1,1])box(main,m.iron,d*.471,3.772,z*.514-1.875,.164,7.557,.156);
      box(main,ochre,d*.553,7.411,-1.873,.137,.984,1.376,.04);
      for(let n=0;n<8;n++)lined.push([.48*d,.481+n*.891,1.833,.144,1.327,.081,0xbb5625,1.571,d*(n%2?-.782:.782)]);
    }
    box(main,m.coal,0,4.147,-1.251,.622,6.842,.154);
    const wheels=[],buckets=[];
    for(const y of [.754,7.527]){
      const gear=group(main,0,y,-1.823);
      cylinder(gear,m.iron,0,0,0,.548,1.156).rotation.z=1.57;
      for(const d of [-1,1]){
        cylinder(gear,m.brass,.577*d,0,0,.273,.191).rotation.z=1.57;
        box(gear,m.iron,.68*d,0,0,.063,.316,.081);
      }
      wheels.push(gear);
    }
    for(let j=0;j<9;j++){
      const p=group(main,0,1,-1.156);
      box(p,steel,0,0,0,.644,.326,.417);
      box(p,golden,0,.163,0,.556,.103,.328);
      buckets.push(p);
    }
    for(const d of [-1,1]){
      rod(main,steel,[d*.611,6.826,-1.828],[d*3.145,.062,-2.761],.098);
      box(main,m.brass,d*.581,7.879,-1.386,.072,.603,.097);
    }
    box(main,ochre,0,8.171,-1.774,1.488,.159,1.556);
    k.instances(new T.BoxGeometry(),k.metal(0xffffff),rails.concat(lined),true);
    const chute=group();
    box(chute,steel,0,0,0,.69,1,.107);
    for(const d of [-1,1])box(chute,ochre,d*.348,0,.136,.079,1,.289);
    const chaff=new T.InstancedMesh(new T.IcosahedronGeometry(.038,0),golden,157);
    main.add(chaff);chaff.frustumCulled=false;
    const start=v(0,7.456,-1.072),end=v(),up=v(0,1,0);
    const fly=Array.from({length:chaff.count},()=>[range(-.237,.237),range(-.084,.23),range(0,1)]);
    const pose=new T.Object3D();
    return (s,t)=>{
      const menu=s.mode==="menu";
      const spin=menu?t*.619:s.spin,aim=menu?.21:s.aim;
      const x=(aim-1)*2.463;
      end.set(x,4.791,-.118);
      chute.position.copy(start).lerp(end,.5);
      chute.scale.y=start.distanceTo(end);
      chute.quaternion.setFromUnitVectors(up,start.clone().sub(end).normalize());
      wheels.forEach(g=>g.rotation.x=-spin*4.113);
      buckets.forEach((p,n)=>p.position.y=.451+((n/9+spin*.317)%1)*6.938);
      let surface=0;
      bins.forEach(({grain,pile,signal},j)=>{
        const f=menu?[.568,.326,.731][j]:Math.min(1,s.bins[j]);
        grain.scale.y=.01+f*3.121;grain.position.y=.721+f*1.56;
        pile.position.y=grain.position.y+grain.scale.y*.5+.076;
        pile.visible=f>.013;
        if(j===s.chute)surface=pile.position.y;
        signal.visible=j===s.chute||f>.7999;
        signal.material=f>.917?red:f>=.8?cyan:white;
      });
      chaff.visible=menu||(!s.turn&&s.belt>.017);
      if(chaff.visible){
        fly.forEach(([a,b,u],j)=>{
          const f=(u+spin*1.793)%1;
          pose.position.lerpVectors(start,end,Math.min(1,f*1.439));
          pose.position.x+=a;pose.position.z+=.184+b;
          if(f>.695)pose.position.y=lerp(4.791,surface,(f-.695)/.305);
          pose.updateMatrix();chaff.setMatrixAt(j,pose.matrix);
        });
        chaff.instanceMatrix.needsUpdate=true;
      }
      const back=Math.max(11.787,8.716/k.camera.aspect);
      if(menu)k.look(v(6.953,6.232,k.portrait?14.671:10.973),v(-.108,3.608,0),0,k.portrait?58:44);
      else k.look(v(x*.366,back*.315+4.687,back),v(0,3.921,-.648),0,53);
    };
  }
  function flat(c,s){
    s.bins.forEach((f,n)=>{
      c.fillStyle=n===s.chute?"#ffe7ae":"#6f7e82";
      c.fillRect(n*4-5.63,-3.3,3.2,7.3);
      c.fillStyle="#f39518";c.fillRect(n*4-5.36,3.774,2.763,-6.9*f);
    });
  }
  return {init,event,step,build,flat,hud,limit:48,shadows:14,mist:[0xf2bf8e,19,56],
    summary:s=>s.bins.map(n=>Math.min(100,Math.floor(100*n))+"%").join(" · ")};
})();
if(typeof module!=="undefined")module.exports=game;
