"use strict";

function treeFrog(k){
  const {T,mat,group,oval,path,range,v}=k;
  const lime=mat(0x7ab830,.067,.327,{bumpMap:k.m.leather.bumpMap,bumpScale:.009});
  const back=mat(0x238049,.052,.317);
  const belly=mat(0xffebad,.061,.492);
  const toe=mat(0xf29c31,.051,.351);
  const pupil=mat(0x081123,.121,.127),copper=mat(0xf27c18,.227,.223);
  const shine=new T.MeshBasicMaterial({color:0xffffe8});
  const root=group(),hip=group(root);
  const trunk=oval(hip,lime,0,.214,.078,.291,.206,.423);
  oval(hip,belly,0,.146,.035,.262,.161,.383);
  for(let j=0;j<11;j++){
    const x=range(-.191,.191),z=range(-.099,.286);
    oval(hip,back,x,.209+.206*Math.sqrt(1-(x/.291)**2-((z-.078)/.423)**2),z,range(.021,.048),.017,range(.021,.048));
  }
  const head=group(hip,0,.289,-.247);
  oval(head,lime,0,.054,-.047,.358,.197,.312);
  const throat=oval(head,belly,0,-.061,-.047,.332,.144,.289);
  path(head,back,[[-.237,-.008,-.256],[-.122,-.064,-.323],[0,-.071,-.336],[.122,-.064,-.323],[.237,-.008,-.256]],.009);
  const eyes=[],legs=[];
  const axis=v(0,1,0),delta=v();
  function bone(node,from,to,r){
    delta.subVectors(to,from);
    node.position.copy(from).lerp(to,.5);
    node.scale.set(r,delta.length()*.551,r*.872);
    node.quaternion.setFromUnitVectors(axis,delta.normalize());
  }
  for(const d of [-1,1]){
    const eye=group(head,.224*d,.183,-.122);
    oval(eye,back,0,0,.041,.157,.169,.157);
    oval(eye,copper,.019*d,.014,-.032,.138,.136,.128);
    oval(eye,pupil,.027*d,.019,-.144,.078,.099,.042);
    oval(eye,shine,.004*d,.067,-.179,.027,.029,.014);
    oval(eye,shine,.063*d,.003,-.179,.011);
    oval(head,back,.082*d,.081,-.348,.014,.012,.009);
    eyes.push(eye);
    path(hip,belly,[[.314*d,.322,-.236],[.286*d,.249,-.062],[.291*d,.193,.092],[.223*d,.142,.327]],.024);
    for(const rear of [true,false]){
      const upper=oval(root,rear?lime:back,0,0,0,1);
      const lower=oval(root,lime,0,0,0,1);
      const ankle=group(root);
      oval(ankle,lime,0,0,0,.087,.043,.112);
      for(let n=-1;n<=1;n++){
        const finger=group(ankle);finger.rotation.y=n*.661+(rear?Math.PI:0);
        oval(finger,toe,0,0,-.098,.021,.021,.121);
        oval(finger,toe,0,0,-.211,.043,.026,.048);
      }
      legs.push({rear,d,upper,lower,ankle});
    }
  }
  function leap(t,a,land){
    const stretch=Math.sin(Math.PI*a),bend=(1-stretch)*land;
    hip.position.y=.027+.087*stretch-.069*bend;
    hip.rotation.x=.256*Math.sin(a*6.284);
    head.rotation.x=.077*Math.sin(t*3.861)-.19*bend;
    trunk.scale.y=.206+.007*Math.cos(t*6.396);
    throat.scale.y=.144+.009*Math.sin(t*6.166);
    for(const eye of eyes)eye.scale.y=.984-.88*Math.max(0,1-13*Math.abs((t%3.357)-1.6));
    for(const {rear,d,upper,lower,ankle} of legs){
      const start=v(d*(rear?.163:.227),hip.position.y+.196,rear?.24:-.181);
      const joint=rear?v(d*(.389-.072*stretch),.146+.127*stretch,-.012+.617*stretch)
        :v(d*.366,.14+.132*stretch,-.128-.261*stretch);
      const end=rear?v(d*.329,.059+.137*stretch,.394+.586*stretch)
        :v(d*(.303-.019*stretch),.045+.14*stretch,-.371-.287*stretch);
      bone(upper,start,joint,rear?.138:.073);bone(lower,joint,end,rear?.078:.062);
      ankle.position.copy(end);
      ankle.rotation.x=stretch*(rear?-.407:.456);
    }
  }
  return {root,leap};
}
