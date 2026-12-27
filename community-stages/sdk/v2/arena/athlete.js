"use strict";

// Poses are specified in a side view, positive X along the runway and +Z toward the stands.
function competitor(k,options={}){
  const {T,v,body,shell,part,posePair}=athleteRig();
  const {kit=0xe72437,trim=0xffc42e,shorts=0x172343,skin=0xae5d3c,number=24,
    build=1,helmet=false,mask=false,dive=false,ponytail=false,winter=false}=options;
  const ink=0x112138,hair=0x241824,white=0xf9fcff;
  const dark=mask?white:shorts,shoe=mask?kit:trim;
  const root=k.group(),pivot=k.group(root);
  pivot.add(body);
  body.rotation.y=-Math.PI/2;
  const bodyPoint=(x,y,z=0)=>v(z,y,-x);
  const local=v();
  const core=part(({pad,cut,seam})=>{
    pad(dark,0,.009,0,.17*build,.124,.129);
    cut(dark,[[-.048,.164*build,.119],[-.023,.184*build,.134],[.076,.167*build,.124],
      [.11,.156*build,.113],[.12,.162*build,.119,0,kit],[.21,.159*build,.114],
      [.303,.18*build,.126,-.005],[.384,.198*build,.143,-.013],[.422,.211*build,.143,-.009],
      [.467,.216*build,.136],[.491,.201*build,.126],[.539,.101,.088],[.549,.088,.073]]);
    for(const d of [-1,1]){
      seam(trim,[[d*.153*build,.124,.031],[d*.173*build,.292,.018],[d*.201*build,.378,-.041],[d*.178*build,.449,-.079]],.016);
      seam(dark,[[d*.15*build,.15,.06],[d*.166*build,.316,.062],[d*.205*build,.425,.009]],.012);
    }
    cut(trim,[[.499,.121,.113],[.524,.108,.088],[.536,.095,.084],[.541,.08,.076]]);
    if(!mask)pad(skin,0,.548,-.006,.068,.119,.077);
    if(winter){
      cut(kit,[[.041,.161*build,.135],[.087,.197*build,.147],[.27,.21*build,.159],
        [.32,.213*build,.162,0,trim],[.359,.219*build,.162,0,kit],[.452,.234*build,.156],
        [.495,.181*build,.13],[.525,.119,.12],[.564,.11,.107]],.019);
      seam(dark,[[0,.109,-.156],[0,.311,-.179],[0,.449,-.17],[0,.553,-.113]],.011);
      pad(dark,0,.307,.159,.172*build,.217,.118);
      pad(kit,0,.289,.203,.141*build,.182,.093);
      pad(trim,0,.348,.291,.116,.027,.015);
      for(const d of [-1,1])seam(dark,[[d*.124,.152,-.116],[d*.137,.391,-.139],
        [d*.133,.493,-.106],[d*.136,.509,.102],[d*.076,.351,.259]],.024);
    }
  });
  const face=part(({pad,cut,seam})=>{
    if(mask){
      pad(white,0,-.062,.013,.119,.153,.127);
      pad(ink,0,.024,-.019,.125,.158,.146);
      cut(white,[[-.073,.116,.123,.006],[-.045,.121,.135,.007]]);
      pad(0x172439,0,.021,-.082,.118,.145,.109);
      for(let j=-5;j<=5;j++){
        const y=j*.024,r=Math.sqrt(1-(y/.15)**2);
        seam(0x516279,[[.104*r,y,-.117],[.058*r,y,-.082-.095*r],[0,y,-.082-.111*r],
          [-.058*r,y,-.082-.095*r],[-.104*r,y,-.117]],.0024);
      }
      for(const d of [-1,1])seam(trim,[[d*.092,-.086,.063],[d*.113,.033,.01],[d*.085,.138,-.033]],.014);
      return;
    }
    cut(skin,[[-.11,.016,.039,-.046],[-.101,.051,.061,-.037],[-.074,.071,.079,-.025],
      [-.039,.085,.098,-.012],[.002,.092,.109],[.061,.091,.104],[.082,.084,.099],[.118,.029,.049]]);
    pad(skin,0,-.031,-.107,.021,.031,.021);
    seam(0x632f2c,[[-.028,-.065,-.099],[0,-.065,-.106],[.027,-.063,-.101]],.0034);
    for(const d of [-1,1]){
      pad(skin,d*.089,-.013,0,.017,.029,.018);
      seam(hair,[[d*.011,.026,-.106],[d*.041,.034,-.103],[d*.067,.029,-.086]],.0058);
      pad(ink,d*.041,.002,-.097,.042,.026,.019,-d*.175);
      pad(0x236a9d,d*.04,.004,-.101,.038,.021,.02,-d*.175);
      pad(0x96edfa,d*.035,.011,-.109,.031,.011,.013,-d*.187);
      seam(ink,[[d*.069,.009,-.093],[d*.097,.016,-.016],[d*.092,.004,.027]],.007);
    }
    pad(ink,0,.006,-.111,.024,.006,.007);
    if(helmet||dive){
      cut(kit,[[.013,.096,.117],[.024,.109,.126,.007],[.035,.111,.129,.011],
        [.102,.097,.131,helmet?.024:.006],[.136,.065,.111,.014],[.155,0,0]]);
      for(const d of [-1,1])seam(trim,[[d*.086,.053,.088],[d*.067,.12,.079],[d*.047,.137,-.044],[d*.074,.052,-.087]],.009);
    }else{
      pad(hair,0,.082,.016,.107,.079,.127);
      pad(hair,0,.012,.062,.088,.077,.064);
      for(let j=0;j<16;j++){
        const a=j*2.4,r=Math.sqrt(j/16);
        pad(hair,Math.sin(a)*r*.084,.138-.055*r,.021+Math.cos(a)*r*.11,.037,.038,.043);
      }
      if(ponytail){
        pad(hair,0,.119,.123,.064,.069,.066);
        seam(hair,[[0,.125,.123],[0,.152,.216],[0,.067,.291],[0,.032,.331]],.048);
        pad(trim,0,.142,.17,.061,.057,.014);
      }
      cut(trim,[[.038,.107,.122,.009],[.064,.108,.132,.009]]);
    }
  },shell);
  const arms=[],legs=[];
  for(const d of [-1,1]){
    const skinArm=winter?kit:mask?white:skin;
    const shoulder=part(({cut,pad})=>{
      cut(skinArm,[[-.07,.004],[-.048,.054],[.016,.079*build,.081],[.08,.077*build],
        [.16,.061*build,.067],[.245,.046*build],[.298,.049],[.339,0]]);
      if(helmet||mask)pad(kit,0,.043,0,.087,.135,.087);
      if(winter){
        cut(kit,[[-.061,.034],[.042,.103],[.184,.092],[.235,.086,0.09,0,trim],[.27,.089,0.09,0,kit],[.316,.071],[.329,0]],.027);
        pad(kit,0,.296,0,.086,.087,.086);
      }
    });
    const forearm=part(({cut,pad})=>{
      cut(skinArm,[[-.031,.003],[0,.049],[.069,.056*build],[.131,.048],[.221,.033],[.249,.032],
        [.266,.038],[.279,.031]]);
      if(!dive)cut(trim,[[.195,.04,.042],[.236,.041,.042]]);
      pad(skinArm,0,.305,0,.041,.069,.047);
      pad(skinArm,-d*.024,.307,-.031,.024,.038,.024);
      if(mask)pad(kit,0,.224,0,.062,.092,.069);
      if(winter){
        cut(kit,[[-.016,.071],[.024,.088],[.169,.078],[.247,.063,0.064,0,dark],[.267,.056]],.022);
        pad(dark,0,.304,0,.059,.086,.061);
      }
    });
    arms.push({shoulder,forearm});
    const thigh=part(({cut,seam})=>{
      cut(winter?dark:mask?white:skin,[[.164,.072*build,.083],[.217,.081*build,.094],
        [.248,.081,.099,.007],[.327,.069,.078],[.419,.058,.066],[.466,0]]);
      cut(dark,[[-.09,0],[-.084,.059,.079],[-.037,.096*build,.12],[.043,.108*build,.128],
        [.14,.103*build,.121],[.214,.096*build,.111],[.225,.092*build,.107,0,kit],[.243,.091*build,.106]]);
      seam(trim,[[d*.091*build,-.018,-.038],[d*.107*build,.059,-.028],[d*.094*build,.208,-.016]],.009);
      if(winter)cut(dark,[[-.081,.043],[.019,.107*build],[.233,.111],[.394,.092],[.443,.087]],.019);
    });
    const shin=part(({cut})=>{
      cut(mask?white:skin,[[-.053,0],[-.021,.055,.063],[0,.063,.071],[.06,.058,.059],
        [.132,.062*build,.072,-.019],[.209,.058,.066,-.021],[.278,.041,.051,-.013],
        [.374,.036,.047],[.427,.035,.039],[.45,.009]]);
      if(!dive){
        cut(white,[[.302,.049,.056,-.009],[.33,.044,.054],[.395,.043,.053],[.436,.043,.05]]);
        cut(kit,[[.33,.046,.057],[.353,.046,.057]]);
      }
      if(winter)cut(dark,[[-.014,.088],[.081,.1],[.253,.081],[.291,.084,0.084,0,trim],[.326,.084,0.084,0,ink],[.422,.081]],.017);
    });
    const foot=part(({pad,seam,box})=>{
      if(dive){pad(skin,0,-.031,-.065,.053,.054,.139);return;}
      pad(shoe,0,-.015,-.055,.058,.062,.139);
      pad(shoe,0,-.039,-.131,.064,.038,.088);
      pad(ink,0,-.061,-.079,.062,.025,.142);
      pad(white,0,-.054,-.078,.065,.021,.143);
      for(let n=0;n<4;n++)box(white,0,.032-n*.009,-.046-n*.025,.081,.013,.011);
      seam(dark,[[d*.049,.014,.034],[d*.061,-.017,-.066],[d*.057,-.026,-.142]],.009);
    },shell);
    legs.push({thigh,shin,foot});
  }
  if(!dive&&!mask&&!winter&&number!==null){
    const canvas=document.createElement("canvas");
    canvas.width=240;canvas.height=176;
    const g=canvas.getContext("2d");
    g.fillStyle="#fbfdf7";g.fillRect(0,0,240,176);
    g.fillStyle="#112245";g.fillRect(0,0,240,42);
    g.textAlign="center";g.fillStyle="white";g.font="900 italic 28px sans-serif";
    g.fillText("R E L A Y",120,32);
    g.fillStyle="#10204b";g.font="italic 900 134px Arial";g.fillText(String(number).padStart(2,"0"),111,162);
    const bib=new T.CanvasTexture(canvas);bib.encoding=T.sRGBEncoding;
    for(const d of [-1,1]){
      const geometry=new T.PlaneGeometry(.241,.17,16,4);
      const p=geometry.attributes.position;
      for(let n=0;n<p.count;n++)p.setZ(n,.161-p.getX(n)**2*1.63+.071*p.getY(n));
      geometry.computeVertexNormals();
      const badge=k.mesh(core,k.mat(0xffffff,0,.642,{map:bib}),geometry,0,.327,-.009);
      badge.rotation.y=d===1?0:Math.PI;
    }
  }
  const palms=[v(),v()],ankles=[v(),v()];
  const position=(source,into)=>into.copy(bodyPoint(...source));
  function pose({h=.913,lean=.112,twist=0,turn=0,tilt=0,legsAt,armsAt,elbows,knees}={}){
    pivot.position.y=h;
    core.rotation.set(-lean,twist,0,"XYZ");
    face.position.copy(local.set(0,.649,-.043).applyQuaternion(core.quaternion));
    face.rotation.set(-lean*.31+tilt,turn,0,"YXZ");
    for(let n=0;n<2;n++){
      const d=n*2-1,hip=v(d*.089*build,0,0),leg=legs[n],arm=arms[n];
      const shoulder=local.set(d*.213*build,.454,-.006).applyQuaternion(core.quaternion);
      const hand=position(armsAt?.[n]||[.063,-.083,d*.296],palms[n]);
      const elbow=bodyPoint(...(elbows?.[n]||[-.62,-1,d*.44]));
      const ankle=position(legsAt?.[n]||[d*.174,.086-h,d*.145],ankles[n]);
      const knee=bodyPoint(...(knees?.[n]||[1,.116,d*.042]));
      const handDist=shoulder.distanceTo(hand);
      if(handDist>.663)hand.lerp(shoulder,1-.663/handDist);
      const footDist=hip.distanceTo(ankle);
      if(footDist>.907)ankle.lerp(hip,1-.907/footDist);
      posePair(arm.shoulder,arm.forearm,shoulder,hand,elbow,.296,.317);
      posePair(leg.thigh,leg.shin,hip,ankle,knee,.418,.431);
      leg.foot.position.copy(ankle);leg.foot.rotation.set(legsAt?.[n]?.[3]||0,legsAt?.[n]?.[4]||0,0);
    }
    return pivot;
  }
  function point(locations,n){
    body.updateWorldMatrix(true,false);
    return body.localToWorld(locations[n].clone());
  }
  function grip(n){return point(palms,n);}
  function ankle(n){return point(ankles,n);}
  pose();
  return {root,pivot,pose,grip,ankle};
}

// Each foot passes beneath the pelvis once, then folds before the next ground contact.
function sprintPose(metres,speed=8) {
  const p=metres/3.673*2*Math.PI;
  const h=.91+.047*Math.cos(p*2);
  const lean=.247+.182*Stage.clamp(1-speed/7.3);
  const legsAt=[],armsAt=[];
  for(const d of [-1,1]){
    const u=Math.sin(p)*d,a=Math.cos(p)*d;
    const lift=Math.max(a,0);
    const back=Math.max(-u,0);
    const x=.46*u-.21*lift;
    const ankle=Math.max(.087-h,-Math.sqrt(.847**2-x*x));
    legsAt.push([x,ankle+lift*(.312+back*.199)+.167*back,.116*d,-.877*back-.897*lift]);
    const swing=Math.max(-u,0);
    armsAt.push([.266-.351*u,.128+.43*swing-.166*u,.218*d]);
  }
  return {h,lean,twist:-.319*Math.sin(p),legsAt,armsAt};
}
