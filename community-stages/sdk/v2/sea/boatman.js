"use strict";

// The two hand positions on the pole drive the elbows, with both feet planted on the deck.
function boatman(k,role="canal"){
  const {T,v,body,part,posePair}=athleteRig();
  const canal=role==="canal";
  const cloth=canal?0xf9eee3:0xffaa22,pattern=canal?0x19335d:0x964123;
  const hair=0x3a2421,skin=canal?0xb06843:0x974d2c,slacks=0x132434,red=0xae1727;
  const hat=canal?0xedba63:0xd6ae64;
  const trunk=part(({cut,pad,seam})=>{
    const rings=[[-.123,.13,.111],[-.058,.182,.136],[.059,.161,.117],[.111,.157,.108,0,red],[.135,.176,.123]];
    for(let i=0;i<8;i++){
      const y=.148+i*.046;
      const w=.169+Math.max(0,y-.258)*.212;
      const c=i%2?cloth:pattern;
      rings.push([y,w,.132,-.015,c],[y+.044,w+.003,.133,-.014]);
    }
    rings.push([.525,.178,.121],[.561,.098,.09,-.014,pattern],[.576,.081,.076]);
    cut(slacks,rings,.012);
    pad(skin,0,.579,-.007,.067,.102,.066);
    if(!canal){
      for(const d of [-1,1])pad(0xff6221,d*.1,.352,-.094,.078,.191,.078);
      for(const y of [.237,.412])seam(slacks,[[-.169,y,-.103],[-.112,y,-.169],[.112,y,-.169],[.169,y,-.103]],.012);
    }
  });
  const head=part(({cut,pad,seam})=>{
    cut(skin,[[-.124,.023,.041,-.034],[-.089,.063,.082,-.011],[-.041,.086,.1],
      [.021,.092,.105],[.083,.084,.101],[.123,.048,.049],[.126,.012]]);
    pad(skin,0,-.017,-.103,.017,.024,.026);
    for(const d of [-1,1]){
      pad(skin,d*.091,-.004,0,.017,.031,.023);
      pad(hair,d*.039,.004,-.097,.012,.008,.008);
      seam(hair,[[d*.019,.026,-.106],[d*.037,.031,-.106],[d*.066,.026,-.083]],.0046);
      seam(hair,[[d*.081,.047,-.054],[d*.094,.023,.004],[d*.078,-.04,.044]],.013);
    }
    pad(hair,0,.019,.048,.092,.093,.078);
    seam(0x642a25,[[-.034,-.056,-.091],[0,-.063,-.102],[.034,-.056,-.091]],.004);
    cut(hat,[[.046,.019,.018],[.051,.187,.201],[.069,.202,.22],[.08,.201,.216],[.066,.109,.124],
      [.08,.12,.137,0,red],[.119,.116,.133],[.123,.113,.13,0,hat],[.175,.107,.125],[.181,.004,.005]],.008);
    for(let j=0;j<4;j++){
      const y=.129+j*.011;
      cut(0xbb833d,[[y,.114,.128],[y+.002,.115,.128]]);
    }
    for(const d of [-1,1])seam(red,[[.021,.084,.128],[d*.027,.039,.169],[d*.051,.011,.188],[d*.062,-.057,.161]],.012);
  });
  const limbs=[-1,1].map(d=>{
    const upper=part(({cut})=>cut(cloth,[[-.071,.003],[-.027,.071],[.012,.081],[.151,.071],[.181,.069,0.064,0,pattern],[.201,.067],[.212,.057,.057,0,skin],[.311,.044]]));
    const lower=part(({cut,pad})=>{
      cut(skin,[[-.021,.042],[.036,.053],[.198,.037],[.255,.033],[.287,.038]]);
      pad(skin,0,.316,0,.049,.058,.043);pad(skin,d*.033,.326,-.026,.021,.036,.027);
    });
    const thigh=part(({cut})=>cut(slacks,[[-.069,.046],[-.019,.102,.117],[.189,.091],[.375,.074],[.445,.064]]));
    const shin=part(({cut})=>cut(slacks,[[-.056,.056],[.017,.069],[.132,.081],[.336,.06],[.414,.066],[.431,.027]]));
    const boot=part(({pad})=>{
      pad(0x351d16,0,-.017,-.053,.074,.076,.144);
      pad(0x15111a,0,-.069,-.064,.076,.026,.158);
    });
    return {d,upper,lower,thigh,shin,boot};
  });
  function pose(left,right,lean,roll,low=.877){
    const hip=v(-.133*roll,low,0);
    trunk.position.copy(hip);
    trunk.rotation.set(-lean,-.361,roll);
    head.position.copy(v(0,.699,0).applyQuaternion(trunk.quaternion)).add(hip);
    head.rotation.set(-lean*.283,-.134,roll*.662);
    for(const {d,upper,lower,thigh,shin,boot} of limbs){
      const shoulder=v(d*.193,.473,0).applyQuaternion(trunk.quaternion).add(hip);
      const leg=v(.093*d,0,0).add(hip),ankle=v(d*.162,.096,d*.225);
      const arm=d<0?left:right;
      posePair(upper,lower,shoulder,arm,v(.751*d,-.814,.319),.306,.315);
      posePair(thigh,shin,leg,ankle,v(.174*d,0,-1),.421,.418);
      boot.position.copy(ankle);
    }
  }
  const pole=k.cylinder(body,k.timber(0xbf7641),0,0,0,.023,3.527,.033);
  function push(stride,turn,list,lift=0){
    const pitch=.543-1.121*stride;
    const axis=v(-.418+.092*turn,1,pitch).normalize();
    const top=v(.174,1.413+.081*lift,-.51+.191*stride);
    const lower=top.clone().addScaledVector(axis,-.508);
    pole.quaternion.setFromUnitVectors(v(0,1,0),axis);
    pole.position.copy(top).addScaledVector(axis,-1.292+.722*lift);
    pose(top,lower,.413-.343*stride,-.1-.122*list,.855-.085*Math.sin(stride*Math.PI));
  }
  return {body,push};
}
