"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const names=["달항아리","꽃병","물병"];
  // Cross sections from the foot to the lip, in workbench coordinates.
  const shapes=[
    [.36,.57,.71,.795,.847,.86,.835,.796,.737,.63,.49,.302,.277,.287],
    [.42,.518,.527,.49,.437,.357,.28,.227,.203,.22,.26,.334,.42,.465],
    [.49,.57,.583,.61,.679,.721,.693,.641,.449,.254,.191,.171,.169,.196],
  ];
  function target(s) {
    const p=Math.min(s.done,2),u=s.growth*12;
    const j=Math.min(12,Math.floor(u)),r=lerp(shapes[p][j],shapes[p][j+1],u-j);
    const center=.174+r*.623;
    const w=.134-.018*p;
    return [center-w,center+w];
  }
  function init(){return {pressure:.09,growth:0,stress:0,turn:0,heat:.89,quality:0,phase:"inflate"};}
  function step(s,i,dt){
    s.turn+=dt*(i.held?2.37:1.28);
    if(s.cooldown){
      s.pressure=approach(s.pressure,0,4);
      s.heat=approach(s.heat,0,3);
      return;
    }
    if(s.phase==="set"){
      if(s.done===3){win(s);return;}
      s.growth=s.stress=0;
      s.phase="inflate";
    }
    const band=target(s);
    s.pressure=clamp(s.pressure+(i.held?.413:-.271)*dt);
    const balanced=inside(s.pressure,band);
    s.heat=approach(s.heat,.91-s.growth*.77,1.8);
    s.stress=clamp(s.stress+dt*(s.pressure>band[1]+.133?1.59:-.56));
    if(balanced) {
      s.growth=clamp(s.growth+dt/(7.86+s.done*.49));
      const err=Math.abs((band[1]+band[0])*.5-s.pressure);
      s.quality+=dt*(1-clamp(err/.16));
      if(s.growth>=1){
        s.done++;
        s.score+=420+Math.round(s.quality*34);
        s.cooldown=1.56;
        s.phase="set";
        s.quality=0;
        tell(s,names[s.done-1]+" 완성","ok",1.4);
      }
    } else if(s.stress>=1) {
      s.miss++;
      s.phase="set";s.cooldown=.91;s.quality=0;
      tell(s,"유리가 깨졌어요","miss");
      if(s.miss>=3)fail(s,"세 점이 깨졌어요");
    }
  }
  function hud(s,i){
    const band=target(s);
    const cue=s.phase==="set"?"":s.pressure<band[0]?"길게 눌러 바람을 넣으세요":s.pressure>band[1]?"손을 떼세요":"짧게 눌렀다 떼며 유지하세요";
    return {label:names[Math.min(2,s.done)],count:s.done+" / 3",metric:"공기 압력",gauge:[s.pressure,...band],
      cue,hot:s.pressure>band[1],reading:"성형 "+Math.round(s.growth*100)+"%  ·  파손 "+s.miss+" / 3"};
  }
  function build(k){
    const {T,m,group,main,mat,ring,cylinder,box,vase,color}=k;
    const base=k.pedestal(main,0,0,1.092);
    k.contact(main,0,0,0,3.47,2.57);
    cylinder(base,m.iron,0,.305,0,.857,.106);
    ring(base,m.brass,0,.34,0,.854,.019);
    k.bolts(base,.801,.365,16);
    const work=group(main,0,.365,0);
    const glass=new T.MeshPhysicalMaterial({color:color(0x51dacf),side:T.DoubleSide,roughness:.105,
      metalness:.29,transparent:true,opacity:.69,depthWrite:false,clearcoat:1,envMapIntensity:2.28});
    glass.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace("#include <output_fragment>",`
        vec3 R=reflect(-normalize(vViewPosition),normal);
        float edge=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.7);
        float strip=1.-smoothstep(.055,.094,abs(R.x+.7));
        strip+=.76*(1.-smoothstep(.013,.034,abs(R.x+.56)));
        strip+=.64*(1.-smoothstep(.017,.036,abs(R.x-.8)));
        float windowLight=strip*smoothstep(-.5,.12,R.y)*smoothstep(-.8,.12,R.z);
        outgoingLight=outgoingLight*.67+vec3(1.,.973,.87)*(edge*.32+windowLight);
        diffuseColor.a=clamp(diffuseColor.a*.65+edge*.52+windowLight*.69,.2,1.);
        #include <output_fragment>
      `);
    };
    const baseRim=ring(work,m.brass,0,.025,0,1,.021);
    const upper=ring(work,m.brass,0,2.3,0,1,.029);
    const hose=group(main,0,2.55,0);
    cylinder(hose,m.steel,0,1.5,0,.07,3);
    cylinder(hose,m.brass,0,.005,0,.139,.126,.101);
    cylinder(hose,m.coal,0,.245,0,.098,.306);
    hose.children.forEach(part=>part.castShadow=false);
    const vessels=[[0x39c4c1,1.78],[0x2195d0,2.31],[0x559b59,2.03]];
    const shelf=group(main);
    const mini=vessels.map(([hex,h],j)=>{
      const item=group(shelf,(j-1)*.85-1.66,0,-.36);
      item.scale.setScalar(.397);
      const done=mat(hex,.23,.15,{transparent:true,opacity:.84,side:T.DoubleSide});
      vase(item,done,0,0,0,shapes[j].map((r,q)=>[r,q*h/13]));
      ring(item,m.brass,0,h,0,shapes[j].at(-1),.025);
      return item;
    });
    const segments=64,rows=52,vertices=[],index=[];
    for(let j=0;j<=rows;j++)for(let a=0;a<=segments;a++){
      vertices.push(0,0,0);
      if(a&&j){
        const b=vertices.length/3-1,c=b-segments-1;
        index.push(c-1,c,b-1,c,b,b-1);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
    g.setIndex(index);
    const shape=k.mesh(work,glass,g);shape.frustumCulled=false;
    const ribbon=mat(0xfbd29c,.36,.26,{transparent:true,opacity:.86});
    const stripes=[.200,.239,.74,.76].map(()=>ring(work,ribbon,0,0,0,1,.011));
    const sparkle=mat(0xffffff,.09,.25,{transparent:true,opacity:.45});
    const bubbles=Array.from({length:27},()=>({a:k.random()*Math.PI*2,q:k.random(),obj:k.oval(work,sparkle,0,0,0,.008+k.random()*.016)}));
    const p=g.attributes.position;
    return (s,t)=>{
      const idle=s.mode==="menu";
      const j=idle?0:Math.min(2,Math.max(0,s.done-(s.phase==="set"&&s.stress<1?1:0)));
      const u=idle?.99:s.growth;
      const temp=idle?.03:s.heat;
      const h=.43+(vessels[j][1]-.43)*u;
      work.rotation.y=k.reduced?0:idle?t*.44:s.turn;
      glass.color.copy(color(vessels[j][0])).lerp(color(0xff9d3e),temp);
      glass.emissive.setRGB(.64,.106,.014).multiplyScalar(temp*temp*2);
      glass.opacity=.74+.21*temp;
      const radius=q=>{
        const row=clamp(q)*13;
        const l=Math.min(12,Math.floor(row));
        const r=lerp(shapes[j][l],shapes[j][l+1],row-l);
        const blob=.179+Math.sin(q*Math.PI)*.115;
        return lerp(blob,r,clamp(u*1.29+.12-q*.39))+
          Math.sin(q*3.14)*s.pressure*.035;
      };
      for(let row=0;row<=rows;row++){
        const q=row/rows,r=radius(q);
        for(let a=0;a<=segments;a++){
          const theta=2*Math.PI*a/segments;
          const flute=r*(1+.024*Math.sin(theta*12+q*4)+.075*s.stress*Math.cos(theta*3+q*5));
          p.setXYZ(row*(segments+1)+a,Math.sin(theta)*flute,q*h,Math.cos(theta)*flute);
        }
      }
      p.needsUpdate=true;
      g.computeVertexNormals();
      for(const b of bubbles){
        const r=radius(b.q)*.976;
        b.obj.position.set(Math.sin(b.a)*r,b.q*h,Math.cos(b.a)*r);
      }
      upper.scale.setScalar(radius(1));upper.position.y=h;
      baseRim.scale.setScalar(radius(0));
      stripes.forEach((o,n)=>{
        const q=[.2,.239,.74,.76][n];
        o.scale.setScalar(radius(q)*1.021);o.position.y=q*h;
      });
      hose.position.y=.37+h+(s.phase==="set"?.85:0);
      hose.visible=!idle&&s.mode==="running";
      mini.forEach((v,n)=>v.visible=n<j);
      k.scatter(s.stress>=1?s.impact:0,0,1.4,0);
      work.visible=s.stress<1;
    };
  }
  function flat(ctx,s){
    const p=Math.min(s.done,2);
    ctx.scale(.55+s.growth,.47+.82*s.growth);ctx.fillStyle="rgba(92,235,218,.8)";
    ctx.beginPath();
    for(let j=0;j<=13;j++)ctx.lineTo(shapes[p][j],1-j/6.5);
    for(let j=13;j>=0;j--)ctx.lineTo(-shapes[p][j],1-j/6.5);
    ctx.closePath();ctx.fill();
  }
  return {limit:68,width:4.08,aim:1.31,angle:.217,light:"day",init,step,hud,build,flat,
    summary:s=>"유리병 세 점 · 파손 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
