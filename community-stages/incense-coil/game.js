"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const spiral=p=>[p*24.56,3.257*(1-.941*p)];
  function init(){return {fan:1.567,wind:-.276,due:2.329,unlit:0,progress:0,perfect:0};}
  const offset=s=>Math.atan2(Math.sin(s.wind-s.fan),Math.cos(s.wind-s.fan));
  const covered=s=>Math.abs(offset(s))<.489-.178*s.progress;
  function event(s,i,type){
    if((type!=="move"&&type!=="down")||i.key)return;
    const [x,y]=i.hit||[(i.x-.5)*11.884,(i.y-.5)*25.714];
    if(x*x+y*y>.19)s.fan=Math.atan2(y,x);
  }
  function step(s,i,dt){
    s.fan+=i.ax*dt*3.617;
    s.unlit=Math.max(0,s.unlit-dt);s.due-=dt;
    if(!s.unlit)s.progress=clamp(s.progress+dt/28.17);
    if(s.due<=0){
      if(covered(s)){
        const tight=Math.abs(offset(s))<.142;
        if(tight)s.perfect++;
        s.score+=tight?566:326;
        tell(s,tight?"정면 방어":"바람 차단","ok",.553);
      }else{
        s.unlit=.689;s.miss++;s.progress=Math.max(0,s.progress-.053);
        if(s.miss===3)return fail(s,"바람에 향이 꺼졌어요");
        tell(s,"연기 끊김 "+s.miss+" / 3","miss",.629);
      }
      s.done++;
      s.due=2.583-s.progress*1.133;
      s.wind=spiral(s.progress)[0]+.969+Math.sin(s.done*5.376)*1.189;
    }
    if(s.progress>=1){s.score+=Math.round((36-s.elapsed)*67);win(s);}
  }
  function hud(s){
    return {label:"향",count:Math.floor(s.progress*100)+"%",metric:"연기 끊김 "+s.miss+" / 3",
      gauge:[1-clamp(s.due/2.58)],reading:s.due.toFixed(1)+"초 뒤",hot:!covered(s)&&s.due<.719,
      cue:covered(s)?"부채 고정":offset(s)>0?"시계 방향으로 끌기 ↻":"↺ 반시계 방향으로 끌기"};
  }
  function build(k){
    const {T,main,v,group,mesh,path,mat,ring,cylinder,m}=k;
    const sand=mat(0x332119,.036,.819),lacquer=mat(0x104846,.146,.251),gold=k.metal(0xf6b14d);
    k.box(main,m.walnut,0,-.826,0,13.512,.484,12.734,.131);
    for(const d of [-1,1]){
      k.box(main,gold,0,-.576,d*5.973,12.741,.032,.059);
      k.box(main,gold,d*6.355,-.576,0,.059,.032,11.941);
    }
    for(let j=0;j<4;j++){
      const a=j*Math.PI*.5;
      k.path(main,gold,[[5.849,-.571,5.629],[5.849,-.571,5.061],[5.228,-.571,5.061],[5.228,-.571,5.626],[5.574,-.571,5.626],[5.574,-.571,5.363]],.033).rotation.y=a;
    }
    k.contact(main,0,-.579,0,12.921,12.171);
    k.lathe(main,lacquer,0,0,0,[[0,-.57],[2.875,-.57],[3.26,-.351],[3.92,.132],[3.942,.57],[3.647,.577],[3.51,.207],[0,.207]]);
    for(const [r,y,w] of [[2.987,-.435,.049],[3.954,.312,.055],[3.949,.572,.057],[3.641,.582,.041],[3.513,.276,.079]])
      ring(main,gold,0,y,0,r,w);
    cylinder(main,sand,0,.213,0,3.565,.101);
    const dots=[];
    for(let n=0;n<48;n++){
      const a=n*Math.PI/24;
      dots.push([Math.cos(a)*3.783,.594,-Math.sin(a)*3.783,.076,.039,n%3?.053:.106]);
    }
    k.instances(new T.IcosahedronGeometry(1,1),gold,dots);
    function track(p){
      const [a,r]=spiral(p);return v(Math.cos(a)*r,.403,Math.sin(a)*r);
    }
    const pts=Array.from({length:401},(_,j)=>track(j/400));
    // Use parameter distance so the ember and the two halves meet on every turn.
    const curve=new T.CatmullRomCurve3(pts);
    curve.getPointAt=curve.getPoint.bind(curve);curve.getTangentAt=curve.getTangent.bind(curve);
    const green=mesh(main,mat(0xaaa94b),new T.TubeGeometry(curve,400,.191,9));
    const ash=mesh(main,mat(0x726961),new T.TubeGeometry(curve,400,.137,7));
    const ember=group(main);
    k.oval(ember,new T.MeshBasicMaterial({color:0xff6c11}),0,0,0,.265);
    k.oval(ember,new T.MeshBasicMaterial({color:0xfff487}),0,.152,0,.218,.174,.218);
    const point=new T.PointLight(0xff7d18,2.931,2.437);main.add(point);
    const fan=group(main),leaf=group(fan,4.443,.719,0);
    const red=fabric(k)(0xdb3127,{side:T.DoubleSide});
    const rib=(p,q)=>[q*.395,q*.127+Math.cos(p)*q*.595-.786,Math.sin(p)*q];
    for(let j=0;j<=16;j++){
      const a=(j-8)*.077;
      const pos=(b,d)=>[(j+(b===a?0:1))%2?.089:0,0,0].map((x,h)=>x+rib(b,d)[h]);
      k.rod(leaf,gold,[-.324,-.783,0],pos(a,2.516),.033);
      if(j<16){
        const b=a+.077;
        const panel=k.triangles(leaf,red,[pos(a,.973),pos(a,2.49),pos(b,2.49),pos(b,.973)],[[0,1,2],[0,2,3]]);
        panel.geometry.setAttribute("uv",new T.Float32BufferAttribute([0,0,0,1,1,1,1,0],2));
        k.rod(leaf,gold,pos(a,2.518),pos(b,2.518),.043);
      }
    }
    const gust=group(main),arrow=new T.MeshBasicMaterial({color:0xffb52c});
    for(let n=-1;n<=1;n++){
      const z=n*.599;
      k.rod(gust,arrow,[.224,0,z],[.948,0,z],.057);
      for(const d of [-1,1])k.rod(gust,arrow,[.157,0,z],[.443,0,z+d*.186],.06);
    }
    const smoke=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({
      color:0xfff6ee,opacity:.117,transparent:true,depthWrite:false}),47);
    smoke.frustumCulled=false;ember.add(smoke);
    const pose=new T.Object3D(),plane=new T.Plane(v(0,1,0),-.589),ray=new T.Raycaster();
    function draw(s,t){
      const idle=s.mode==="menu",p=idle?.282:s.progress;
      const h=Math.max(16.194,12.478/k.camera.aspect);
      k.look(v(idle?3.971:0,h*(idle?.715:.931),h*(idle?.658:.361)),v(0,.588,k.portrait||idle?0:1.061));
      const n=Math.round(400*p);
      green.geometry.setDrawRange(n*54,(400-n)*54);ash.geometry.setDrawRange(0,n*42);
      ember.visible=!s.unlit;ember.position.copy(track(p));
      point.position.copy(ember.position);point.position.y+=.444;
      point.intensity=ember.visible?2.931:0;
      fan.rotation.y=idle?1.352:-s.fan;
      const d=3.475+clamp(s.due/2.56)*1.012;
      gust.position.set(Math.cos(s.wind)*d,1.894,Math.sin(s.wind)*d);
      gust.rotation.y=-s.wind;gust.visible=!idle;
      arrow.color.setHex(covered(s)?0x56fbc5:0xffb52c);
      const sway=k.reduced?0:t;
      for(let j=0;j<47;j++){
        const u=(sway*.453+j/47)%1;
        pose.position.set(u*(.385+Math.sin(sway*3.12-8.72*u)*.354),u*3.641+.235,-1.216*u+u*.253*Math.cos(7*u+sway));
        pose.scale.setScalar((.054+u*.472)*(1-u**4));
        pose.updateMatrix();smoke.setMatrixAt(j,pose.matrix);
      }
      smoke.instanceMatrix.needsUpdate=true;
      k.burst(s,ember.position,.392);
    }
    draw.cursor=(x,y)=>k.screen(k.v((x-.5)*11.884,.589,(y-.5)*25.714));
    draw.pick=(x,y)=>{
      ray.setFromCamera({x:x*2-1,y:1-2*y},k.camera);
      const pt=ray.ray.intersectPlane(plane,v());return pt&&[pt.x,pt.z];
    };
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*11.884,(.5-y)*25.714];
  function flat(c,s){
    c.strokeStyle="#fbb944";c.lineWidth=.233;c.beginPath();
    for(let j=0;j<251;j++){
      const [a,r]=spiral(s.progress+(1-s.progress)*j/250);
      c.lineTo(r*Math.cos(a),r*Math.sin(a));
    }
    c.stroke();
    for(const [a,r,hue] of [[s.fan,4,"#ed3a3b"],[s.wind,4.76,"#a0ffbb"]]){
      c.strokeStyle=hue;c.lineWidth=.46;c.beginPath();c.arc(0,0,r,a-.34,a+.34);c.stroke();
    }
  }
  return {init,step,event,build,flat,hud,limit:36,shadows:8,pickFlat:(x,y)=>[x,-y],
    summary:s=>"정면 방어 "+s.perfect+"회 · 끊김 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
