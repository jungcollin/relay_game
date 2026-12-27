"use strict";

function spaceJet(k,split=false){
  const {T,m,group,cylinder,box,mat,color,oval,lathe,ring,mesh,rod}=k;
  const body=group(),glow=starGlow(k);
  const trim=mat(split?0xb01d68:0xdb3421,.304,.39);
  const shell=mat(split?0x262443:0xc3cdd9,.28,.339);
  const glass=mat(split?0x803498:0x105672,.43,.095,{envMapIntensity:4.25});
  const light=split?0xff62fc:0x40f8ff;
  const strip=new T.MeshBasicMaterial({color:color(light)});
  const hot=new T.MeshBasicMaterial({color:0xffffff});
  const heat=new T.MeshBasicMaterial({color:color(light),transparent:true,
    blending:T.AdditiveBlending,opacity:.518,depthWrite:false});
  const nose=lathe(body,shell,0,0,0,[[0,-1.96],[.072,-1.83],[.339,-.86],[.481,-.22],[.53,.48],[.39,1.34],[0,1.4]],14);
  nose.rotation.x=Math.PI/2;nose.scale.z=.59;
  for(const side of [-1,1]){
    rod(body,trim,[side*.044,.041,-1.884],[side*.26,.154,-.75],.022);
    box(body,m.iron,side*.379,.083,-.013,.057,.075,.779).rotation.y=side*.172;
  }
  oval(body,m.iron,0,.172,-.492,.338,.239,.83);
  oval(body,glass,0,.228,-.521,.308,.247,.751);
  oval(body,trim,0,.219,.332,.26,.207,.581);
  box(body,m.iron,0,.288,.761,.34,.059,.591,.026);
  for(let j=0;j<5;j++)box(body,m.steel,0,.327,.58+j*.091,.273,.022,.027);
  const jets=[];
  function foil(parent,finish,section,extent,offset=0){
    const plan=new T.Shape(section.map(([x,z])=>new T.Vector2(x,-z)));
    const part=mesh(parent,finish,new T.ExtrudeGeometry(plan,{depth:extent,bevelEnabled:true,
      bevelThickness:.008,bevelSize:.011,bevelSegments:1}),0,offset,0);
    part.rotation.x=-Math.PI/2;
    return part;
  }
  for(const d of [-1,1]){
    const wing=group(body,0,-.066,.129);
    wing.rotation.z=d*(split?.214:-.086);
    const point=split?-1.316:.787;
    foil(wing,shell,[[d*.23,-1.152],[d*1.995,point],[d*2.173,point+.373],[d*1.634,1.177],[d*.25,.982]],.083);
    foil(wing,trim,[[d*1.41,split?-1.18:.177],[d*1.58,split?-1.19:.363],[d*1.773,1.086],[d*1.571,1.141]],.018,.087);
    foil(wing,m.iron,[[d*.28,.93],[d*.992,.406],[d*1.41,1.213],[d*.566,1.11]],.112);
    for(let j=0;j<3;j++){
      const x=(1.14+.061*j)*d;
      box(wing,m.steel,x,.098,.473,.023,.027,.611).rotation.y=d*.044;
    }
    const tip=group(wing,1.969*d,.09,point+.21);
    box(tip,trim,0,0,0,.161,.131,.693,.049);
    box(tip,strip,0,.062,.181,.104,.062,.181);
    rod(tip,m.iron,[0,0,-.371],[0,0,-.854],.023);
    glow(tip,light,.49).position.y=.105;
    const fin=group(wing,d*.913,.034,0);
    fin.rotation.z=d*(split?1.214:.973);
    foil(fin,trim,[[0,-.083],[d*.618,.736],[d*.621,1.167],[0,.97]],.044);
    foil(fin,strip,[[d*.438,.554],[d*.554,.749],[d*.554,1.098],[d*.438,1.069]],.059);
    const nacelle=group(body,d*.66,-.044,.375);
    nacelle.rotation.x=Math.PI/2;
    lathe(nacelle,shell,0,0,0,[[0,-1.197],[.198,-1.128],[.229,-.8],[.274,.24],[.242,.881],[0,.881]],12);
    ring(nacelle,trim,0,-.604,0,.214,.032);
    ring(nacelle,m.iron,0,.507,0,.264,.051);
    cylinder(nacelle,m.iron,0,.893,0,.26,.37,.219,14);
    ring(nacelle,m.steel,0,1.04,0,.233,.021);
    ring(nacelle,strip,0,1.088,0,.194,.022);
    cylinder(nacelle,hot,0,1.088,0,.129,.07);
    const plume=group(nacelle,0,1.109,0);
    oval(plume,hot,0,.209,0,.112,.412,.112);
    cylinder(plume,heat,0,.778,0,.001,1.57,.211,12);
    glow(plume,light,1.776,.963).position.y=.213;
    jets.push(plume);
  }
  const streaks=jets.map(engine=>{
    const buffer=new T.BufferGeometry();
    const vertices=new T.BufferAttribute(new Float32Array(108),3);
    buffer.setAttribute("position",vertices);
    const faces=[];
    for(let j=0;j<34;j+=2)faces.push(j,j+1,j+2,j+1,j+3,j+2);
    buffer.setIndex(faces);
    const vapour=new T.MeshBasicMaterial({color:color(light),transparent:true,side:T.DoubleSide,
      depthWrite:false,blending:T.AdditiveBlending});
    const trail=mesh(k.main,vapour,buffer);
    trail.frustumCulled=false;
    const samples=[],nozzle=k.v();
    return (t,throttle)=>{
      engine.getWorldPosition(nozzle);
      if(k.focus||k.reduced||k.dt>.15||t<samples[0]?.t)samples.length=0;
      if(samples[0]?.t!==t)samples.unshift({t,p:nozzle.clone()});
      if(samples.length>18)samples.pop();
      trail.visible=samples.length>1&&!k.focus&&!k.reduced;
      if(!trail.visible)return;
      vapour.opacity=Math.min(.76,.124*throttle*throttle);
      samples.forEach(({t:age,p},idx)=>{
        const r=.085*Math.max(0,1-(t-age)*3.62)*(1-idx/17);
        vertices.setXYZ(idx*2,p.x-r,p.y,p.z);vertices.setXYZ(idx*2+1,p.x+r,p.y,p.z);
      });
      buffer.setDrawRange(0,6*(samples.length-1));vertices.needsUpdate=true;
    };
  });
  return {body,fly(t,throttle){
    jets.forEach((p,j)=>p.scale.y=.471+(.73+.12*Math.sin(61*t+j))*throttle);
    for(const streak of streaks)streak(t,throttle);
  }};
}

function flightReticle(k){
  const {T,group,ring,m}=k;
  const aim=group();
  const ready=new T.MeshBasicMaterial({color:k.color(0x4fffee)});
  const normal=new T.MeshBasicMaterial({color:k.color(0xffdf59)});
  const edge=ring(aim,m.iron,0,0,-.004,.181,.032);
  const cross=ring(aim,normal,0,0,0,.181,.021);
  edge.rotation.x=cross.rotation.x=0;
  return (p,good)=>{
    aim.position.copy(p);aim.visible=!k.focus;
    cross.material=good?ready:normal;
  };
}
