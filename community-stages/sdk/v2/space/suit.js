"use strict";

// Body faces local +Z. Upper arms, elbows, hips and knees rotate at their joints.
function spaceSuit(k,accent=0xe85b21){
  const {T,m,box,rod,group,oval,mat,ring,path,cylinder,color}=k;
  const root=group(),helmet=group(root,0,.945,.048);
  const suit=mat(0xe7e2d7,.054,.68);
  const trim=mat(accent,.146,.531);
  const seal=mat(0x1d2634,.178,.481);
  const panel=mat(0xb8c0c9,.162,.59);
  const visor=mat(0xb86724,.731,.122,{envMapIntensity:2.368});
  const visorRim=mat(0xf4ba51,.611,.223);
  const light=new T.MeshBasicMaterial({color:color(0x8cffee)});
  const eyeLamp=new T.MeshBasicMaterial({color:color(0xfff9e1)});
  oval(helmet,visor,0,.081,.26,.438,.41,.299);
  oval(helmet,suit,0,.094,0,.539,.557,.504);
  oval(helmet,seal,0,.1,.203,.474,.471,.323);
  path(helmet,visorRim,[[-.402,.114,.383],[-.337,.312,.416],[0,.449,.396],[.337,.312,.416],[.402,.114,.383]],.017);
  ring(root,seal,0,.611,.023,.466,.092);
  ring(root,panel,0,.562,.023,.504,.052);
  box(root,suit,0,.081,0,.937,1.046,.676,.172);
  oval(root,suit,0,-.324,0,.464,.347,.379);
  box(root,seal,0,-.248,.019,.96,.126,.695,.051);
  const pack=group(root,0,.193,-.451);
  box(pack,panel,0,.062,0,.96,1.278,.49,.094);
  box(pack,seal,0,.002,-.244,.83,.939,.088,.032);
  box(pack,suit,0,.092,-.296,.711,.662,.1,.044);
  box(pack,trim,0,-.226,-.35,.641,.139,.025);
  box(pack,suit,0,-.419,-.265,.824,.164,.073);
  for(let n=0;n<3;n++)box(pack,seal,0,.182+n*.061,-.352,.5,.027,.028);
  rod(pack,m.steel,[-.354,.623,-.113],[-.411,1.287,-.133],.017);
  oval(pack,light,-.412,1.298,-.134,.035);
  box(root,panel,0,.256,.362,.672,.392,.222,.049);
  box(root,seal,0,.282,.476,.533,.229,.026);
  box(root,light,-.106,.305,.491,.219,.058,.021);
  for(let n=0;n<3;n++)oval(root,n?trim:light,.061+n*.068,.233,.501,.021);
  const limbs=[];
  for(const d of [-1,1]){
    const ear=group(helmet,d*.51,.068,0);ear.rotation.z=-d*1.571;
    cylinder(ear,seal,0,0,0,.174,.098);
    cylinder(ear,panel,0,.059,0,.128,.106);
    cylinder(ear,trim,0,.112,0,.081,.023);
    box(helmet,seal,d*.294,.502,.205,.16,.138,.221,.04);
    box(helmet,eyeLamp,d*.294,.502,.321,.122,.078,.024,.011);
    cylinder(pack,seal,d*.469,.09,0,.116,.792);
    path(root,panel,[[d*.467,.324,-.431],[d*.482,-.239,-.293],[d*.477,-.26,.214],[d*.319,-.024,.341]],.05);
    oval(root,seal,d*.302,-.01,.36,.09);
    oval(root,trim,d*.302,-.01,.406,.065);
    const arm=group(root,d*.542,.364,0);
    oval(arm,suit,0,-.173,0,.215,.352,.245);
    ring(arm,trim,0,-.144,0,.208,.036);
    ring(arm,panel,0,-.369,0,.173,.042);
    const elbow=group(arm,0,-.49,0);
    oval(elbow,seal,0,0,0,.171,.175,.184);
    oval(elbow,suit,0,-.224,.008,.192,.279,.209);
    ring(elbow,trim,0,-.393,0,.154,.044);
    ring(elbow,seal,0,-.467,0,.145,.038);
    oval(elbow,suit,0,-.565,.01,.153,.166,.146);
    for(let n=0;n<4;n++)oval(elbow,panel,(n-1.5)*.062,-.674,.059,.046,.09,.083);
    oval(elbow,suit,-d*.127,-.552,.114,.063,.118,.068).rotation.x=-.466;
    const hip=group(root,d*.262,-.424,0);
    oval(hip,suit,0,-.216,.006,.236,.388,.284);
    box(hip,panel,d*.134,-.258,.167,.206,.254,.171,.027);
    ring(hip,trim,0,-.39,0,.221,.034);
    const knee=group(hip,0,-.521,0);
    oval(knee,seal,0,.007,0,.219,.203,.239);
    oval(knee,panel,0,-.037,.17,.181,.212,.112);
    oval(knee,suit,0,-.307,0,.214,.328,.237);
    ring(knee,seal,0,-.512,0,.168,.045);
    box(knee,panel,0,-.632,.082,.413,.292,.573,.086);
    box(knee,seal,0,-.779,.096,.432,.088,.597,.042);
    limbs.push({d,arm,elbow,hip,knee});
  }
  function pose(t,work=0,travel=0){
    const a=t*1.853;
    helmet.rotation.y=.189*Math.sin(a*.56);
    helmet.rotation.x=work*.137+.077*Math.cos(a*.57);
    for(const {d,arm,elbow,hip,knee} of limbs){
      const step=Math.sin(a*1.67)*travel*d,wave=Math.sin(a+d*.82);
      arm.rotation.z=d*(.464+.197*wave+work*.159);
      arm.rotation.x=-.116+step*.463-work*(1.165+.273*wave);
      elbow.rotation.x=-.537+.185*wave-.561*work;
      hip.rotation.x=-.427+.151*wave-step*.448;
      hip.rotation.z=d*(.161+.038*wave);
      knee.rotation.x=.542+.159*wave-.22*step;
    }
  }
  function stance(bend){
    const flex=.233+.733*bend;
    for(const {hip,knee} of limbs){
      hip.rotation.set(-flex,0,0);
      knee.rotation.x=flex;
    }
    return .424+.521*Math.cos(flex)+.823;
  }
  return {root,pose,stance};
}
