"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const arches=[[1.172,16],[-2.053,33],[-.314,49],[2.187,65],[-1.021,83]];
  const moored=[[3.618,7],[-3.56,23],[3.73,37],[-3.643,56],[3.629,75]];
  const next=s=>arches[Math.min(4,s.done)];
  const init=()=>({x:0,z:0,v:.596,angle:0,tilt:0,stroke:0,effort:0,steer:0,recover:0,pushes:0});
  function step(s,i,dt){
    const before=s.stroke;
    if(!i.held||s.recover>0){
      if(before>0&&s.recover===0){
        s.recover=.584*before+.107;s.pushes++;s.feedback="switch";
      }
      s.recover=Math.max(0,s.recover-dt);
      s.stroke=s.recover?Math.max(0,before-1.87*dt):0;
      s.effort=0;
      s.tilt=approach(s.tilt,0,3.732);
      s.steer=approach(s.steer,0,4.133);
    }else{
      s.steer=approach(s.steer,i.key?i.ax:clamp((i.x-i.startX)*5.491,-1,1),11.167);
      s.stroke=clamp(before+dt*.938);
      s.effort+=dt;
      const force=before<1?.716+Math.sin(s.stroke*Math.PI)*.881:0;
      if(before===0)s.feedback="slide";
      s.angle=approach(s.angle,.488*s.steer,force*2.651);
      s.v+=dt*force*1.868*(1-.259*Math.abs(s.steer));
      s.tilt+=dt*(.256+.449*Math.abs(s.steer)+Math.max(0,s.effort-1.063)*2.174);
    }
    s.angle*=Math.exp(-dt*.522);
    s.v=clamp(s.v*Math.exp(-dt*.548),0,3.868);
    s.x+=Math.sin(s.angle)*dt*s.v;
    s.z+=Math.cos(s.angle)*dt*s.v;
    if(s.tilt>=1)return fail(s,"삿대에 기대다 넘어졌어요");
    if(Math.abs(s.x)+1.774*Math.abs(s.angle)>4.581)return fail(s,"운하 벽에 부딪혔어요");
    for(const [x,z] of moored){
      if(Math.abs(s.x-x)<1.219&&Math.abs(s.z-z)<3.512)return fail(s,"정박한 배에 닿았어요");
    }
    const [x,z]=next(s);
    const offset=Math.abs(x-s.x);
    if(Math.abs(s.z-z)<1.66&&offset>1.991)return fail(s,"다리 기둥에 닿았어요");
    if(s.z>=z+1.49){
      s.done++;s.score+=Math.round(1387-offset*411+s.v*207);
      if(s.done===5)win(s);
      else tell(s,"다리 통과","ok",.722);
    }
  }
  function hud(s){
    const [x,z]=next(s),dir=x-s.x-2.79*s.angle;
    const cue=s.effort>.896||s.tilt>.689?"지금 손을 떼세요":s.recover?"삿대 회수":
      (Math.abs(dir)<.545?"앞":dir<0?"왼쪽":"오른쪽")+"으로 밀기";
    return {label:"다리",count:s.done+" / 5",metric:"기울기 "+Math.round(s.tilt*51)+"°",
      reading:s.v.toFixed(1)+" m/s",cue,hot:s.effort>.896||s.tilt>.689,gauge:[s.tilt,0,.629]};
  }
  function build(k){
    const {T,m,mesh,box,group,rod,oval,path,mat,v}=k;
    const sea=swells(k,{hue:0x0b4653,chop:.082,gloss:.221,pace:.686,foam:.51});
    const ivory=mat(0xf8dcae,.053,.741),black=mat(0x0a1522,.209,.247);
    const gold=k.metal(0xf4c76e,.28),seat=mat(0x9b1029,.013,.533);
    const brass=mat(0x896233,.44,.32),tiles=mat(0x9f3625,.02,.653);
    const hull=buildHull(k,[[-3.443,.033,.071,.907],[-2.967,.199,-.092,.583],
      [-1.942,.462,-.202,.441],[0,.531,-.292,.311],[1.885,.411,-.162,.333],[2.994,.158,-.013,.623],
      [3.506,.009,.14,.956]],{color:0x101925,keel:0x39091d,accent:0xffd387,deck:black,beam:.019,rim:gold});
    for(let j=0;j<8;j++)box(hull,m.wood,0,.364,-1.282+j*.281,.785,.054,.248);
    for(const z of [.713,-.885]){
      box(hull,seat,0,.508,z,.796,.184,.493,.078);
      box(hull,seat,0,.721,z+.186,.762,.473,.119,.053).rotation.x=.154;
      for(const d of [-1,1]){
        box(hull,gold,.411*d,.609,z,.05,.219,.531,.019);
        oval(hull,gold,d*.351,.978,z+.223,.068);
      }
      for(let j=-2;j<=2;j++)oval(hull,gold,j*.138,.81,z+.111,.019);
    }
    k.contact(hull,0,.052,0,2.159,7.624,.493);
    box(hull,m.wood,0,.464,2.146,.612,.056,.621);
    path(hull,m.steel,[[0,.217,-3.5],[0,.881,-3.513],[0,1.226,-3.688],[0,1.451,-3.579],[0,1.518,-3.379]],.049);
    for(let j=0;j<5;j++)box(hull,m.steel,0,.659+j*.117,-3.639,.061,.051,.287,.018);
    const sailor=boatman(k);
    hull.add(sailor.body);sailor.body.position.set(-.062,.499,2.133);
    const boats=moored.map(([x,z],n)=>{
      const boat=buildHull(k,[[-1.837,.528,-.166,.43],[.367,.602,-.249,.422],[1.521,.303,-.136,.579],[1.994,.033,-.038,.695]],
        {color:n%2?0x136666:0x2769b5,accent:0xfa3316,deck:ivory,rim:m.walnut});
      for(const d of [-1,1])box(boat,m.wood,0,.621,d*.644,1.076,.084,.424);
      return {x,z,boat};
    });
    const blocks=document.createElement("canvas");blocks.width=blocks.height=512;
    const paint=blocks.getContext("2d");
    paint.fillStyle="#9e8471";paint.fillRect(0,0,512,512);
    for(let row=0;row<10;row++)for(let j=-1;j<5;j++){
      const n=187+Math.floor(k.random()*63);
      paint.fillStyle="rgb("+n+","+(n-9)+","+(n-21)+")";
      paint.fillRect(j*128+(row%2)*64+1,row*51.2+1,126,49);
    }
    for(let i=0;i<23000;i++){
      paint.fillStyle=k.random()<.6?"#44190014":"#fff9e51c";
      paint.fillRect(k.random()*512,k.random()*512,k.random()*6,k.random()*6);
    }
    const wall=new T.CanvasTexture(blocks);wall.encoding=T.sRGBEncoding;
    wall.wrapS=wall.wrapT=T.RepeatWrapping;wall.repeat.setScalar(.431);
    const stonework=[0xd8bea5,0xbd6449,0xe08c64,0xaea8a7,0xf5d898].map(c=>
      mat(c,.027,.71,{map:wall,bumpMap:wall,bumpScale:.04}));
    const portals=arches.map(([x,z],index)=>{
      const arch=group(k.main,x,0,-z);
      const stone=stonework[index];
      const shape=new T.Shape();
      shape.moveTo(-9,-.639);shape.lineTo(-2.579,-.639);shape.lineTo(-2.579,1.539);
      shape.bezierCurveTo(-2.474,5.164,2.474,5.164,2.579,1.539);
      shape.lineTo(2.579,-.639);shape.lineTo(9,-.639);shape.lineTo(9,2.739);
      shape.quadraticCurveTo(0,7.729,-9,2.739);shape.closePath();
      mesh(arch,stone,new T.ExtrudeGeometry(shape,{depth:2.391,bevelThickness:.066,bevelSize:.066,bevelSegments:2}),0,0,-1.194);
      for(const d of [-1,1]){
        const side=d*2.413;
        box(arch,brass,side,.596,1.317,.151,.673,.167);
        k.cylinder(arch,m.iron,side,1.193,1.386,.038,1.018);
        oval(arch,mat(0xffdb7d,0,.25,{emissive:k.color(0xffb947),emissiveIntensity:2}),side,1.817,1.381,.107,.21,.107);
        box(arch,black,side,2.059,1.383,.294,.072,.233,.016);
        path(arch,m.cream,[[d*2.593,-.237,1.242],[d*2.651,1.832,1.242],[d*2.377,2.958,1.242],
          [d*1.421,3.983,1.242],[0,4.357,1.242]],.138);
      }
      for(let j=-11;j<=11;j++){
        const px=j*.54,py=5.31-.031*px*px;
        k.cylinder(arch,ivory,px,py+.383,1.014,.067,.912,.114,9);
      }
      const line=Array.from({length:13},(_,n)=>[n-6,6.177-.031*(n-6)**2,1.014]);
      path(arch,ivory,line,.101);
      box(arch,m.cream,0,4.756,1.248,.498,.69,.174,.045);
      return arch;
    });
    const facade=k.texture(porticoMap);
    const houses=[],posts=[],roof=[],porch=[];
    for(const d of [-1,1])for(let j=0;j<11;j++){
      const x=d*k.range(5.332,6.784),z=j*11.101-13.834;
      const h=k.range(8.391,14.364);
      houses.push([x+d*2.04,h*.5-.297,z,4.083,h,11.17,
        [0xffeade,0xe5ad9f,0xfbd492,0xc7d1cb,0xdeb485,0xfde9b7][Math.floor(k.random()*6)]]);
      roof.push([x+d*2.056,h-.294,z,4.535,.593,11.219,0xbc492b]);
      for(let n=-1;n<=1;n++){
        porch.push([x-d*.316,h*.376-.366,z+n*2.041,.729,.16,2.135,0xe7d7c5]);
        porch.push([x-d*.316,h*.376+.41,z+n*2.041,.726,.079,2.135,0xeddcbe]);
        for(let p=-3;p<=3;p++)porch.push([x-d*.638,h*.376,z+n*2.041+p*.271,.094,.733,.054,0x18233a]);
        posts.push([d*4.951,.687,z+n*3.154,.145,2.538,.145,n===0?0x99222c:0x543c28]);
        posts.push([d*4.951,1.908,z+n*3.154,.164,.226,.164,0xf7ecdb]);
      }
      for(let p=0;p<6;p++)porch.push([x-d*.308,p*.086,z-1.947,.957-p*.118,.101,1.496,0xba9b7b]);
      if(j%3===0){
        k.cylinder(k.main,m.iron,x-d*.668,2.26,-z,.036,4.476);
        k.rod(k.main,m.iron,[x-d*.673,4.429,-z],[x-d*1.414,4.429,-z],.044);
        oval(k.main,mat(0xffcd67,.018,.241,{emissive:k.color(0xff8740),emissiveIntensity:1.772}),x-d*1.359,4.114,-z,.171,.308,.171);
      }
    }
    k.instances(new T.BoxGeometry(),k.haze(mat(0xffffff,.026,.621,{map:facade,bumpMap:facade,bumpScale:.053})),houses,true);
    k.instances(new T.BoxGeometry(),tiles,roof,true);
    k.instances(new T.BoxGeometry(),k.haze(new T.MeshStandardMaterial()),porch,true);
    k.instances(new T.CylinderGeometry(1,1,1,14),k.haze(new T.MeshStandardMaterial()),posts,true);
    k.skyLight.intensity=.489;k.sun.intensity=1.149;k.rim.intensity=.273;
    return(s,t)=>{
      const menu=s.mode==="menu",turn=menu?.071:s.angle;
      sea.water(s.x,s.z,t,s.v,turn,.436,7.857,1.639);
      sea.float(hull,s.x,s.z,turn,.018,2.633,.418);
      hull.rotation.z-=.119*s.tilt+.042*s.steer;
      boats.forEach(({boat,x,z})=>sea.float(boat,x,z,Math.PI+.071,.018,1.472,.442));
      const stroke=menu?.452:s.stroke;
      sailor.push(stroke,s.steer,s.tilt,s.recover?Math.sin(stroke*Math.PI)*.614:0);
      if(menu){
        const b=Math.max(3.45,1.925/k.camera.aspect);
        k.look(v(b*.763,1.727+b*.069,2.066-b*.747),v(-.027,1.252,1.635),0,44);
      }else{
        const p=k.portrait;
        const back=p?9.677:7.549;
        const eye=k.point(s.x*.847-turn*1.158,p?3.295:2.769,s.z-back);
        k.look(eye,k.point(s.x+.871*turn,1.061,s.z+5.341),-.048*s.steer,54);
        const [x,z]=next(s);
        k.guide(k.point(x,1.316,z),hull.position);
      }
      portals.forEach((b,j)=>b.visible=menu||s.z<arches[j][1]+(k.portrait?8.1:6.22));
    };
  }
  function flat(c,s){
    c.fillStyle="#995c38";c.fillRect(-9,-12,18,24);
    c.fillStyle="#196477";c.fillRect(-4.993,-12,9.986,24);
    const y=z=>3.251-(z-s.z)*.654;
    for(const [x,z] of arches)for(const d of [-1,1]){
      c.fillStyle="#ffdfa2";c.fillRect(x+2.486*d,y(z),d*7.235,.866);
    }
    for(const [x,z] of [...moored,[s.x,s.z]]){
      c.fillStyle=x===s.x?"#201627":"#d5c39f";
      c.beginPath();c.ellipse(x,y(z),.593,x===s.x?2.459:1.361,x===s.x?s.angle:0,0,7);c.fill();
    }
    c.fillStyle="yellow";c.fillRect(s.x-.27,4.274,.548,.478);
  }
  return {init,step,hud,build,flat,next,limit:81,horizon:.618,shadows:17,sun:0xffcc8d,
    summary:s=>"다리 5개 · 삿대질 "+s.pushes+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
