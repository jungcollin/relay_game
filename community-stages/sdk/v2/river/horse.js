"use strict";

// The horse faces +X. Diagonal pairs share the same contact phase in a trot.
function harnessHorse(k){
  const {v,body,part,posePair}=athleteRig();
  const brown=0x844424,dark=0x2c1816,cream=0xffefcf,tack=0x442b26;
  const barrel=part(({pad,seam})=>{
    pad(brown,0,0,0,.833,.361,.308,-.067);
    pad(brown,-.579,.016,0,.413,.405,.349);
    pad(brown,.558,.033,0,.393,.423,.321);
    pad(brown,.788,.471,0,.684,.273,.241,.986);
    pad(dark,.638,.618,0,.535,.118,.153,.998);
    for(const d of [-1,1]){
      seam(tack,[[-.812,.017,d*.306],[-.318,-.096,d*.285],[.253,-.097,d*.311],[.764,.054,d*.28]],.038);
      seam(0xe5b961,[[.494,.411,0],[.66,.279,.308*d],[.863,.087,d*.259],[.942,-.074,0]],.053);
      seam(tack,[[.032,.361,0],[.037,.275,d*.232],[.039,.058,d*.311],[.026,-.253,d*.246],[0,-.344,0]],.047);
    }
  });
  const head=part(({pad,seam})=>{
    pad(brown,.152,-.097,0,.367,.197,.173,-.673);
    pad(0x492a1f,.414,-.274,0,.149,.134,.143,-.561);
    pad(cream,.352,-.087,0,.21,.041,.056,-.72);
    for(const d of [-1,1]){
      pad(brown,-.062,.178,d*.077,.051,.144,.044,.099);
      pad(0x1a0c06,.196,-.014,d*.167,.041,.039,.024);
      pad(dark,.49,-.24,d*.119,.046,.026,.021);
      seam(tack,[[-.011,.15,d*.071],[-.018,-.015,d*.164],[.316,-.243,d*.161],[.455,-.34,d*.114]],.018);
      seam(tack,[[.455,-.144,0],[.392,-.188,d*.122],[.292,-.321,d*.127],[.255,-.348,0]],.026);
    }
  });
  const tail=part(({pad})=>{
    pad(dark,-.134,-.356,0,.112,.453,.103,-.316);
    pad(dark,-.231,-.637,0,.116,.273,.105,-.237);
  });
  const legs=[];
  for(const d of [-1,1])for(const side of [-1,1]){
    const upper=part(({pad})=>{
      pad(brown,0,.166,0,d<0?.179:.123,.381,.121);
      pad(brown,0,.424,0,.089,.229,.087);
    });
    const shin=part(({pad})=>{
      pad(dark,0,.224,0,.063,.319,.061);
      pad(cream,0,.418,0,.067,.119,.068);
    });
    const hoof=part(({pad})=>pad(dark,.029,0,0,.119,.086,.093,.061));
    legs.push({d,side,upper,shin,hoof});
  }
  k.main.add(body);
  function trot(t,distance){
    const q=distance*2.788,h=1.147+.041*Math.cos(q*2)+.006*Math.sin(3.1*t);
    barrel.position.y=h;
    head.position.set(1.042,h+.897+.048*Math.cos(2*q+.117),0);
    head.rotation.z=.067*Math.sin(2*q+.273)-.054;
    tail.position.set(-.943,h+.229,0);tail.rotation.z=-.244+.123*Math.cos(7.67*t);
    tail.rotation.x=.135*Math.sin(5.43*t);
    for(const {d,side,upper,shin,hoof} of legs){
      const a=q+(d*side>0?Math.PI:0);
      const x=d*.594-.386*Math.sin(a);
      const ankle=v(x,.089+.239*Math.max(0,-Math.cos(a)),side*.229);
      posePair(upper,shin,v(d*.581,h-.111,side*.214),ankle,v(d,0,0),.567,.529);
      hoof.position.copy(ankle);
    }
  }
  return {body,trot};
}
