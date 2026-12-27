"use strict";

// Wing and tail fans share a profile. The wrist and shoulder flap independently.
function flightBird(k,species) {
  const {T,main,m,mat,group,mesh,oval,path,rod,ring,color}=k;
  const styles={
    falcon:[0x2c3441,0x566275,0xb8ac99,0xf7ddac,0x181e2c,0xffaf27],
    owl:[0xaa7651,0xc69c62,0xe5c796,0xf9eddb,0x633321,0xfaad2e],
    raven:[0x0e182b,0x293654,0x28203e,0x161f38,0x081322,0x3e526e],
    pigeon:[0x626b8a,0xbac0d3,0x7988a8,0xdfdbdb,0x384258,0xd57b71]
  };
  const owl=species==="owl",raven=species==="raven",pigeon=species==="pigeon",falcon=species==="falcon";
  const palette=styles[species],base=palette.map(n=>color(n));
  const [dark,upper,light,belly,tip,bill]=palette.map((c,n)=>mat(c,n===5?.23:.08,n===5?.41:.682));
  const body=group(main),head=group(body,0,owl?.131:.078,pigeon?-.63:-.682);
  const eye=mat(0x0d0d14,.256,.112),iris=mat(raven?0x497aa2:0xfaa61b,.047,.221);
  const iridescent=pigeon?mat(0x23766b,.587,.243):dark;
  const pectoral=oval(body,upper,0,0,.086,.414,.381,.899);
  pectoral.rotation.x=.094;
  oval(body,belly,0,-.123,-.061,.392,.32,.748);
  oval(body,iridescent,0,.037,-.428,.386,.373,.425);
  oval(head,dark,0,0,0,owl?.553:.36,owl?.522:.354,owl?.449:.369);
  if(pigeon)oval(head,mat(0x6d507d,.349,.326),0,-.167,.169,.377,.231,.265);
  const hook=raven?.747:pigeon?.499:.591;
  const jaw=group(head,0,-.041,owl?-.145:0);
  const beak=raven?tip:bill;
  oval(jaw,beak,0,0,-.383,.132,.094,.191);
  path(jaw,beak,[[0,.03,-.342],[0,.016,-.445],[0,-.091,-hook],[0,falcon?-.19:-.117,-hook+.011]],.059,7);
  oval(jaw,tip,0,-.088,-.422,.104,.039,.161);
  const tail=group(body,0,.031,.671);
  const featherMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,side:T.DoubleSide});
  function fan(parent,quills){
    const v=[],cs=[],idx=[];
    for(const [root,end,width,hue,accent] of quills){
      const dx=end[0]-root[0],dz=end[2]-root[2],len=Math.hypot(dx,dz);
      const n=v.length/3;
      for(let j=0;j<=9;j++){
        const t=j/9;
        const span=width*(.176+.874*Math.sin(.077+t*Math.PI*.934)**.538);
        const band=(j>6?accent:owl&&j===4?0:hue);
        for(const d of [-1,0,1]){
          const dev=d*span;
          v.push(root[0]+dx*t+dz/len*dev,root[1]+(end[1]-root[1])*t+.071*Math.sin(t*Math.PI)-Math.abs(d)*.037,root[2]+dz*t-dx/len*dev);
          const c=base[band],luma=(.884+.084*(d+1))*(.831+.044*(j%4));
          cs.push(c.r*luma,c.g*luma,c.b*luma);
        }
        if(j===0)continue;
        const b=n+j*3;
        idx.push(b-3,b-2,b,b-2,b+1,b,b-2,b-1,b+1,b-1,b+2,b+1);
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute("position",new T.Float32BufferAttribute(v,3));
    geometry.setAttribute("color",new T.Float32BufferAttribute(cs,3));
    geometry.setIndex(idx);geometry.computeVertexNormals();
    return mesh(parent,featherMat,geometry);
  }
  const rudder=[];
  for(let j=-5;j<=5;j++){
    const r=j/5;
    rudder.push([[r*.167,0,-.367],[r*(raven?.33:.477),-.063-.076*r*r,(owl?.67:1.068)-r*r*.193],.091,1,4]);
  }
  fan(tail,rudder);
  const wings=[],claws=[];
  for(const d of [-1,1]){
    if(owl){
      oval(head,light,d*.191,.026,-.296,.331,.379,.176);
      oval(head,belly,d*.191,.056,-.345,.275,.303,.168);
      oval(head,tip,d*.391,.337,-.026,.099,.293,.121).rotation.z=-d*.534;
    }else if(falcon){
      oval(head,belly,d*.221,-.112,-.049,.173,.187,.237);
      oval(head,tip,d*.24,-.044,-.225,.087,.221,.121).rotation.x=-.084;
      oval(head,tip,d*.21,.17,-.242,.163,.059,.097).rotation.z=d*.281;
    }
    const u=.214,w=owl?-.483:-.291,r=owl?.129:.081;
    oval(head,iris,d*u,.073,w,r*1.25,r*1.222,r*.616);
    oval(head,eye,d*u,.068,w-.033,r,r*1.047,r*.653);
    oval(head,m.cream,d*(u-.028),.099,w-r*.836-.018,r*.248);
    const upperArm=group(body,d*.283,.114,-.259);
    const hand=group(upperArm,d*.89,.013,-.237);
    const inner=[],primary=[];
    const breadth=owl?1.21:falcon?.869:1;
    for(let j=0;j<11;j++){
      const u=j/10;
      inner.push([[d*u*.898,.026,-.206*u],[d*(.026+.977*u),-.089,(.829-.269*u)*breadth],.143,j%2?0:1,4]);
      inner.push([[d*u*.862,.13,-.113-u*.143],[d*(.043+.98*u),-.011,.59*breadth-u*.246],.112,j%3?1:2,0]);
    }
    for(let j=0;j<12;j++){
      const u=j/11;
      const span=owl?1.26:raven?1.577:pigeon?1.214:1.587;
      const a=1.606-1.41*u;
      const l=span*(.63+.46*Math.sin(u*2.082))*(1-(owl?.231:.137)*u**6);
      primary.push([[d*.187*u,0,.091],[d*l*Math.cos(a),-.131-u*.146,l*Math.sin(a)*breadth+.196*u],.137+.018*u,j%3?0:1,4]);
      primary.push([[0,.091,.092],[d*l*Math.cos(a)*.752,.029-u*.171,l*Math.sin(a)*.661*breadth+.085*u],.158,1,pigeon?4:j%3?0:2]);
    }
    fan(upperArm,inner);fan(hand,primary);
    oval(upperArm,upper,d*.374,.04,-.013,.674,.132,.298).rotation.y=.226*d;
    oval(hand,upper,d*.424,.021,.122,.742,.113,.197).rotation.y=-.24*d;
    const coverts=[];
    for(let j=0;j<8;j++){
      const u=j/8;
      coverts.push([[d*(u*.818-.027),.126,-.155-u*.19],[d*(u*.91+.106),.113-u*.047,.312-u*.136],.097,1,j%3?0:2]);
    }
    fan(upperArm,coverts);
    const foot=group(body,d*.191,-.232,.193);
    rod(foot,light,[0,0,0],[0,-.18,.264],.097);
    rod(foot,bill,[0,-.18,.264],[0,-.313,.416],.043);
    for(let j=-1;j<=1;j++)rod(foot,bill,[0,-.313,.416],[j*.067,-.314,.565],.018);
    wings.push({upperArm,hand,d});claws.push(foot);
  }
  function pose(t,beat=1,tuck=0,grab=0){
    const a=(k.reduced?0:t)*(pigeon?11.467:raven?7.943:owl?5.781:7.673);
    for(const {upperArm,hand,d} of wings){
      upperArm.rotation.set(.067*beat*Math.cos(a),d*(.083-tuck*.986),d*(.164+beat*.623*Math.sin(a)),"YXZ");
      hand.rotation.set(.095*Math.sin(a),-d*(.069+tuck*.27),d*(-.168+beat*.47*Math.sin(a-.946)),"YXZ");
    }
    for(const leg of claws)leg.rotation.x=.33+grab*1.52;
    tail.rotation.x=-.031+beat*.132*Math.cos(a)+tuck*.26;
    tail.scale.x=1-tuck*.539+grab*.481;
    head.rotation.x=.041*beat*Math.cos(a)-grab*.32;
    head.rotation.y=k.reduced?0:Math.sin(t*2.44)*.064;
  }
  return {body,pose,head};
}
