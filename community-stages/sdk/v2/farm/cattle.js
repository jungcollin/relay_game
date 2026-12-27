"use strict";

function cattle(k,dairy=false){
  const {body,part,posePair,v}=athleteRig();
  const fur=dairy?0xfff3d7:0x9a4825,dark=dairy?0x27222a:0x592316;
  const ivory=0xffe8c0,pink=dairy?0xec9294:0x6a3c30,hoof=0x382524;
  const teat=(d,side=1)=>v(-.419+.075*d,-.592,.147*side);
  const barrel=part(({pad,box,seam})=>{
    pad(fur,0,0,0,.915,.512,.386);
    pad(fur,.698,.079,0,.53,.318,.295,.213);
    pad(dark,.525,.326,0,.36,.245,.302);
    pad(fur,-.589,.064,0,.435,.487,.362);
    pad(fur,.627,.025,0,.348,.475,.345);
    if(dairy){
      for(const d of [-1,1]){
        pad(dark,-.626,.093,.261*d,.315,.396,.12);
        pad(dark,-.101,.233,.254*d,.226,.213,.117,-.27);
        pad(dark,.473,.011,.159*d,.306,.431,.234,.31);
      }
      pad(pink,-.443,-.395,0,.262,.222,.263);
      for(const d of [-1,1])for(const e of [-1,1])pad(pink,...teat(d,e).toArray(),.047,.122,.045);
    }else{
      box(0x8f4828,.752,.437,0,.235,.183,1.524);
      for(const d of [-1,1]){
        seam(0x482014,[[.723,.413,d*.347],[.703,-.218,d*.342],[.697,-.433,d*.122],[.711,-.434,0]],.047);
        seam(0xf8b12b,[[.58,.337,d*.553],[.625,.56,d*.549],[.879,.56,d*.549],[.87,.38,d*.565],[.584,.38,d*.557]],.039);
      }
    }
    seam(0xb12111,[[.88,.43,0],[.888,.186,.294],[.91,-.117,.2],[.922,-.258,0],[.91,-.117,-.2],[.888,.186,-.294],[.88,.43,0]],.048);
    pad(0xf5b128,.92,-.353,0,.109,.122,.101);
  });
  const head=part(({pad,seam})=>{
    pad(dark,.12,0,0,.331,.293,.253,-.281);
    pad(fur,.257,-.136,0,.312,.215,.187,-.761);
    pad(pink,.436,-.283,0,.136,.14,.221,-.759);
    pad(ivory,.278,.072,0,.105,.217,.085,.464);
    for(const d of [-1,1]){
      pad(hoof,.53,-.234,d*.128,.044,.043,.032);
      pad(0x181315,.286,.046,d*.199,.045,.049,.035);
      pad(ivory,.304,.058,d*.221,.015,.015,.014);
      pad(dark,-.053,.117,d*.284,.194,.085,.154,.422);
      pad(pink,.002,.12,d*.34,.133,.046,.091,.417);
      const r=dairy?.269:.511;
      seam(ivory,[[.075,.176,d*.126],[.137,.314,d*.701*r],[.171,.419,d*r]],.057);
      seam(0x693b22,[[.171,.419,d*r],[.213,.538,d*r*1.033]],.026);
      if(!dairy)seam(0xd83519,[[.444,-.128,0],[.378,-.131,d*.19],[.276,-.221,d*.205],[.312,-.355,0]],.022);
    }
  });
  const tail=part(({pad,seam})=>{
    seam(fur,[[0,0,0],[-.126,-.312,0],[-.123,-.781,0]],.029);
    pad(dark,-.123,-.845,0,.051,.173,.061);
  });
  const legs=[];
  for(const d of [-1,1])for(const side of [-1,1]){
    const upper=part(({pad})=>{
      pad(fur,0,.117,0,d<0?.243:.161,.345,.138);
      pad(fur,0,.371,0,.119,.23,.102);
    });
    const lower=part(({pad})=>{
      pad(fur,0,.103,0,.091,.179,.103);
      pad(ivory,0,.354,0,.074,.183,.072);
    });
    const foot=part(({pad})=>{
      for(const e of [-1,1])pad(hoof,.032,0,.048*e,.117,.082,.051,.033);
    });
    legs.push({d,side,upper,lower,foot});
  }
  k.main.add(body);
  function walk(t,dist=0,feed=0){
    const q=dist*3.557,h=1.069+.021*Math.sin(2*q)+.009*Math.sin(t*2);
    barrel.position.y=h;
    head.position.set(1.017,h+.282+.054*Math.cos(q*2)-.293*feed,0);
    head.rotation.z=-.082+.074*Math.sin(q*2+.327)-feed*.644;
    head.rotation.y=.061*Math.sin(t*1.485);
    tail.position.set(-.96,h+.282,0);
    tail.rotation.set(.396*Math.sin(t*5.274),0,-.091+.098*Math.cos(3*t));
    for(const {d,side,upper,lower,foot} of legs){
      const a=q+(d*side>0?Math.PI:0)+.612*d;
      const ankle=v(dairy&&!dist?d*.77:d*.617-.302*Math.sin(a),.089+(dist ? .194*Math.max(0,-Math.cos(a)):0),side*.251);
      posePair(upper,lower,v(d*.57,h-.129,side*.23),ankle,v(d,0,0),.492,.483);
      foot.position.copy(ankle);
    }
  }
  function tip(d){
    barrel.updateWorldMatrix(true,false);
    const p=teat(d);
    p.y-=.115;
    return barrel.localToWorld(p);
  }
  return {body,walk,tip};
}
