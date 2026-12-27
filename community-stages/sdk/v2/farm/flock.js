"use strict";

// +X is forward. The two sides alternate diagonal support while trotting.
function grazingAnimal(k,kind,variant=0){
  const {body,part,v,posePair}=athleteRig();
  const dog=kind==="dog",goat=kind==="goat",wool=!goat&&!dog;
  const milk=0xfff7df,ink=0x211f24,tan=0xc28548;
  const fur=dog?(variant%2?0x874731:0x292734):goat?[0xc98c50,0xffedd3,0xa77858][variant%3]:[0xd7c6b6,0xe3d3ba,0xdbbe98][variant%3];
  const face=wool?[0x492832,0x543934,0x352332][variant%3]:fur;
  const shoe=dog?milk:0x211e22,tag=dog?0xed3922:goat?0x0f7989:0xe3562b;
  const trunk=part(({pad,seam})=>{
    pad(fur,0,0,0,.471,dog?.187:.231,.223,-.031);
    pad(fur,-.308,.006,0,.232,.224,.213);
    pad(dog?milk:fur,.291,.039,0,.242,.278,.232,-.101);
    if(wool){
      for(let n=-1;n<=1;n++)for(let j=0;j<6;j++){
        const a=j*Math.PI/3+n*.18;
        pad(fur,n*.267,.168*Math.cos(a)+.035,.171*Math.sin(a),.247,.199,.172);
      }
      pad(milk,-.527,-.074,0,.082,.153,.094,-.486);
    }else{
      pad(dog?milk:fur,.398,.2,0,.159,.273,.173,-.437);
      if(goat)pad(milk,-.504,.151,0,.052,.13,.059,.847);
    }
    for(const d of [-1,1]){
      seam(tag,[[.291,.281,0],[.319,.208,d*.199],[.482,.008,d*.158],[.503,-.094,0]],.033);
      if(d>0)pad(0xf9ae1b,.473,-.137,0,.054,.062,.063);
    }
  });
  const head=part(({pad,seam})=>{
    pad(face,0,0,0,.23,.213,.214,.172);
    pad(face,.128,-.068,0,.198,.146,.149,-.359);
    pad(dog?milk:goat?0xddaf7a:0x9a6a61,.234,-.118,0,.139,.111,.124);
    pad(ink,.344,-.107,0,.047,.041,.058);
    if(dog)pad(milk,.176,.034,0,.071,.148,.054,-.289);
    if(wool)for(let j=-1;j<=1;j++)pad(fur,.026,.166,j*.111,.153,.107,.118);
    if(goat)pad(0x5c3c2d,.236,-.248,0,.036,.138,.049,-.179);
    for(const d of [-1,1]){
      pad(face,-.057,dog?.199:.073,d*(dog?.134:.237),dog?.086:.077,dog?.134:.061,dog?.056:.147,-.124);
      pad(dog?0xbd7859:0xde9285,-.009,dog?.249:.081,d*(dog?.148:.292),.039,.051,.046);
      pad(ink,.151,.023,d*.153,.049,.052,.039);
      pad(0xffffff,.176,.04,d*.175,.014,.015,.013);
      if(goat){
        for(let n=0;n<=21;n++){
          const a=n/21,b=a*1.791,r=.059-.052*a;
          pad(n%5===2?0x79553c:0x503528,-.351+.329*Math.cos(b),.15+.283*Math.sin(b),d*(.112+a*.036),r+.004,r+.004,r);
        }
      }
    }
  });
  const tail=dog?part(({pad})=>{
    pad(fur,-.19,.084,0,.291,.06,.066,-.522);
    pad(milk,-.393,.236,0,.123,.066,.064,-.813);
  }):null;
  const feet=[];
  for(const fore of [-1,1])for(const d of [-1,1]){
    const upper=part(({pad})=>{
      pad(wool?face:fur,0,.093,0,.077,.174,.071);
      if(!wool)pad(fur,0,.049,0,.106,.138,.085);
    });
    const shin=part(({pad})=>{
      pad(dog?milk:face,0,.093,0,.041,.138,.044);
      pad(shoe,0,.206,0,.059,.069,.052);
    });
    feet.push({d,fore,upper,shin});
  }
  function move(t,travel,speed=1,sit=0,graze=0){
    const p=travel*6.432+variant*1.827;
    const rate=Math.min(1,speed);
    const h=(dog?.543:goat?.637:.58)+.036*rate*Math.cos(p*2)+.006*Math.sin(3.957*t+variant)-sit*.142;
    trunk.position.y=h;trunk.rotation.z=sit*.472-graze*.126;
    head.position.set(.439-.065*sit+.032*graze,h+(wool?.146:.274)+.194*sit-.458*graze+.017*Math.cos(2*p),0);
    head.rotation.set(.026,.146*Math.sin(t*2.493+variant),-.06-.621*graze+.058*Math.sin(p*2));
    if(tail){
      tail.position.set(-.417,h-.196*sit,.012);
      tail.rotation.y=.454*Math.sin(10*t);tail.rotation.z=.157+sit*.462;
    }
    for(const {d,fore,upper,shin} of feet){
      const phase=fore*d,hx=fore*.289;
      const x=hx-.172*Math.sin(p)*phase*rate+.115*sit;
      const end=v(x,.065+.126*Math.max(0,-Math.cos(p)*phase)*rate,d*.142);
      const start=v(hx,h-.118+sit*fore*.111,d*.117);
      posePair(upper,shin,start,end,v(fore,0,0),.244,.217);
    }
  }
  k.main.add(body);
  k.contact(body,0,.009,0,2.221,1.526,.612);
  return {body,move};
}
