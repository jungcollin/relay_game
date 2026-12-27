"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const finish=114;
  const mid=z=>1.943*Math.sin(z*.127)+.763*Math.sin(.341*z-.176);
  const width=z=>2.326+.313*Math.sin(z*.129+.143);
  const shoals=[[22,1],[42,-1],[60,1],[77,1],[99,-1]];
  const height=(x,z)=>{
    let sand=0;
    for(const [d,k] of shoals){
      sand=Math.max(sand,clamp((x-mid(z))*k*.533+.389)*clamp(1.12-((d-z)*.235)**2));
    }
    return sand*.738+.211*Math.pow(Math.abs(x-mid(z))/width(z),2);
  };
  const tide=t=>1.492-t*.02;
  const init=()=>({x:0,z:0,v:.37,angle:0,stride:0,thrust:0,depth:1.492,least:2});
  function step(s,i,dt){
    const turn=i.held&&!i.key?clamp((i.x-i.startX)*5.41,-1,1):i.ax;
    const push=i.held&&s.depth>.31;
    s.thrust=approach(s.thrust,push?1:0,6.328);
    s.stride=(s.stride+dt*(.233+s.thrust*.527))%1;
    const pull=clamp(Math.sin(Math.PI*s.stride*1.502))*s.thrust;
    const slow=clamp((s.depth-.32)*2.092);
    s.angle=approach(s.angle,turn*.783,2.773+pull*.89);
    s.v=approach(s.v,.379+pull*6.782*slow,1.433);
    s.z+=Math.cos(s.angle)*s.v*dt;
    s.x+=(Math.sin(s.angle)*s.v+.276*Math.cos(s.z*.245))*dt;
    s.depth=tide(s.elapsed)-height(s.x,s.z);
    s.least=Math.min(s.depth,s.least);
    if(Math.abs(s.x-mid(s.z))>width(s.z))return fail(s,"뿌리에 배가 끼었어요");
    if(s.depth<.30)return fail(s,"모래톱에 걸렸어요");
    s.score=Math.round(s.z*83+Math.max(0,57-s.elapsed)*28);
    if(s.z>=finish){s.done=1;win(s);}
  }
  function channel(z){
    let x=mid(z);
    for(const [d,k] of shoals)x-=.876*k*clamp(1.143-((z-d)/6.12)**2);
    return x;
  }
  function hud(s){
    const side=channel(s.z+4)-s.x;
    return {label:"남은 거리",count:Math.max(0,Math.ceil(finish-s.z))+" m",
      cue:s.depth<.563?"얕아요 · 모래톱에서 벗어나세요":s.thrust<.18?"길게 눌러 저으세요":
        Math.abs(side)>1.24?(side>0?"오른쪽 물길":"왼쪽 물길"):"",
      metric:"수심 "+Math.floor(s.depth*100)+" cm",reading:"썰물 "+Math.round(tide(s.elapsed)*100)+" cm",
      gauge:[s.depth/1.492,.386,1],hot:s.depth<.563};
  }
  function build(k){
    const {T,v,group,mat,m,box,range,instances,mesh}=k;
    const sea=swells(k,{hue:0x086159,pace:.763,chop:.068,gloss:.179,opacity:.824});
    const trunks=[],roots=[],branches=[],leaves=[];
    const shades=[0x2c5621,0x638529,0x8fad32,0x458536,0x589c3b];
    const limb=new T.TubeGeometry(new T.CatmullRomCurve3([v(),v(.072,.352,.132),
      v(.371,.765,.073),v(.789,.85,-.051),v(1,1,0)]),10,1,6,false);
    const points=limb.attributes.position;
    for(let j=0;j<points.count;j++){
      const u=limb.attributes.uv.getX(j);
      const a=limb.parameters.path.getPointAt(u);
      const p=v().fromBufferAttribute(points,j).sub(a).multiplyScalar(.031+.053*u).add(a);
      points.setXYZ(j,p.x,p.y,p.z);
    }
    limb.computeVertexNormals();
    for(let j=-4;j<42;j++)for(const d of [-1,1]){
      const z=j*2.833+range(-.5,.5);
      const x=mid(z)+(width(z)+.543)*d;
      const r=range(1.924,2.932),h=range(4.683,7.514),b=range(.223,.445);
      const shade=j%3?0x9b6843:0x8d6246;
      trunks.push([x+d*r,.39+h/2,z,b,h,b,shade,j,d*.026]);
      for(let n=-4;n<=4;n++){
        const a=n*.352+range(-.117,.117);
        const size=r*range(.647,1.054);
        const px=x+d*r-d*size*Math.cos(a),pz=z-size*Math.sin(a);
        const high=range(1.203,3.368);
        roots.push([px,-.316,pz,size,high,size,n%3?0xa45f3e:0x775138,(d>0?0:Math.PI)+d*a]);
        if(n%2){
          roots.push([px+d*.135,-.216,pz+d*.365,size*.487,high*.681,size*.423,0xb58342,
            (d>0?0:Math.PI)+d*a+.332]);
        }
        if(k.random()>.42)leaves.push([px+d*.316,.277,pz,.754,.576,1,shades[n+4>>1],range(-.66,.66),range(-1.3,1.3)]);
      }
      for(let n=-2;n<=2;n++){
        const f=d*(n+.261)*.756;
        branches.push([x+d*r,h-.721,z,2.371,1.617,2.371,0x754224,f]);
        for(let q=0;q<12;q++){
          leaves.push([x+d*r+2.315*Math.cos(f)+range(-1.5,1.5),h+range(.211,2.142),
            z+2.315*Math.sin(f)+range(-1.3,1.3),range(1.423,2.526),range(1,2.43),1,shades[q%5],range(0,6.28),range(-.5,.5)]);
        }
      }
    }
    const bark=k.texture(graniteMap);bark.repeat.set(2,.479);
    const wood=k.haze(new T.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:.046,roughness:.773}));
    instances(new T.CylinderGeometry(.671,1.217,1,10),wood,trunks,true);
    const grove=courseSections(k);
    grove.add(limb,wood,roots.concat(branches),true);
    const foliage=document.createElement("canvas");foliage.width=foliage.height=256;
    const c=foliage.getContext("2d");
    for(let j=0;j<209;j++){
      const a=range(0,6.28),r=range(2,121);
      const x=128+r*Math.cos(a),y=129+r*Math.sin(a);
      const g=Math.floor(range(119,252)-y*.19);
      c.fillStyle="rgb("+g+","+Math.min(g+13,255)+","+Math.floor(g*.736)+")";
      c.beginPath();c.ellipse(x,y,range(8,21),range(3,10),a+range(-.84,.84),0,7);c.fill();
    }
    const brush=new T.CanvasTexture(foliage);brush.encoding=T.sRGBEncoding;
    const leaf=new T.MeshLambertMaterial({map:brush,alphaTest:.5,side:T.DoubleSide});
    instances(new T.PlaneGeometry(1,1),k.haze(leaf),leaves,true);
    const coords=[],indices=[],colors=[];
    for(let z=-21;z<144;z+=.263)for(let j=0;j<31;j++){
      const x=mid(z)+(j-15)*.277,q=height(x,z),n=coords.length;
      coords.push([x,q,-z]);
      const tone=k.color(0x104a41).lerp(k.color(0xffd96a),clamp(q*1.918));
      colors.push(tone.r,tone.g,tone.b);
      if(n>30&&j)indices.push([n-32,n-31,n],[n-32,n,n-1]);
    }
    const sand=k.triangles(k.main,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),coords,indices);
    sand.geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    sand.castShadow=false;
    const guide=Array.from({length:16},(_,j)=>{
      const dot=k.ring(k.main,new T.MeshBasicMaterial({color:0x94ffff,transparent:true,depthWrite:false,opacity:.846}),0,0,0,.246,.034);
      dot.renderOrder=5;
      return {dot,z:j*7+5};
    });
    const layers=shoals.map(([z,d])=>{
      const b=group();
      for(let n=0;n<31;n++){
        const offset=d*range(.659,3.106);
        k.oval(b,k.m.wood,offset,range(.435,.712)*Math.min(1,Math.abs(offset)*.596),range(-2.07,2.077),.176,.238,.326);
      }
      batchRigid(b,{small:true});
      b.position.set(mid(z),0,-z);
      return b;
    });
    const boat=buildHull(k,[[-2.588,.327,-.088,.373],[-2.064,.446,-.167,.366],[-.643,.523,-.235,.324],
      [1.456,.398,-.143,.384],[2.341,.218,.034,.541],[2.779,.021,.183,.774]],
      {color:0xc94a13,accent:0xf6c36f,rim:m.walnut,deck:m.wood,open:true,beam:.04,flat:.727});
    box(boat,k.m.walnut,0,.079,0,.716,.128,4.009,.044);
    box(boat,m.wood,0,.25,1.566,.798,.112,.764);
    box(boat,m.wood,0,.251,-.826,.837,.114,.417);
    for(const d of [-1,1]){
      const p=group(boat,.217*d,.119,-.237);
      k.cylinder(p,m.wood,0,.172,0,.207,.304,.136);
      for(let n=0;n<6;n++)k.ring(p,m.cream,0,.042+n*.054,0,.147+.012*n,.014);
      for(let n=0;n<7;n++){
        k.oval(p,n%2?m.ruby:m.enamel,.103*Math.cos(n),.328+n%2*.077,.102*Math.sin(n),.077);
      }
    }
    const guideMan=boatman(k,"guide");boat.add(guideMan.body);
    guideMan.body.position.set(-.091,.305,1.527);
    const end=markerBuoy(k,0xff9517);
    const exitX=mid(finish);
    k.cylinder(end,m.cream,0,1.231,0,.033,2.19);
    box(end,m.ruby,.396,1.981,0,.816,.442,.086);
    return(s,t)=>{
      const menu=s.mode==="menu",d=s.z,angle=menu?-.167:s.angle;
      grove.show(d);
      sea.water(s.x,d,t,s.v,angle,.431,6,1.36);
      sea.float(boat,s.x,d,angle,.026,1.471,.423);
      sea.float(end,exitX-2.241,finish);
      const level=tide(s.elapsed);
      sand.position.y=-level+.11;
      for(const group of layers)group.position.y=-level+.15;
      for(const {dot,z} of guide){
        const x=channel(z);dot.visible=!menu&&z-d>1&&z-d<24;
        dot.position.set(x,sea.height(x,z)+.051,-z);
      }
      const row=menu?.365:s.stride;
      guideMan.push(row<.667?row*1.5:3*(1-row),angle,0,row<.667?0:Math.sin(Math.PI*(row-.667)*3)*.76);
      if(menu){
        const b=Math.max(3.312,1.918/k.camera.aspect);
        k.look(v(-.373*b,1.119+.172*b,-.961*b),v(0,1.157,.949),0,51);
      }else{
        const back=k.portrait?7.661:6.686;
        const follow=lerp(s.x,mid(d-back),.615);
        const at=lerp(s.x,mid(d+5.133),.578);
        k.look(k.point(follow,3.032,d-back),k.point(at,1.273,d+4.156),angle*.058,59);
      }
    };
  }
  function flat(c,s){
    c.fillStyle="#483825";c.fillRect(-12,-12,24,24);
    c.translate(-s.x,3.516);
    for(let d=-9;d<17;d+=.113){
      const z=d+s.z,r=width(z);
      c.fillStyle="#136453";c.fillRect(mid(z)-r,-d,r*2,.128);
      c.fillStyle="#88e5cc";c.fillRect(channel(z)-.134,-d,.268,.109);
    }
    c.translate(s.x,0);c.rotate(s.angle);
    c.fillStyle="#fc6b38";c.fillRect(-.434,-1.246,.868,2.492);
  }
  return {init,step,hud,build,flat,channel,mid,height,tide,limit:60,shadows:11,horizon:.552,
    mist:[0x77c5b2,17,76],summary:s=>"하구 도착 · 최저 수심 "+Math.floor(s.least*100)+" cm"};
})();
if(typeof module!=="undefined")module.exports=game;
