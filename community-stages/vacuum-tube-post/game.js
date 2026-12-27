"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const stops=[12.2,2.9,15.6,5.17,14.88];
  const mass=[1,1.256,1.624,1.165,1.75];
  const line=y=>.787*Math.sin(y*.514)+.264*Math.cos(.882*y);
  function init(){
    return {y:1.23,v:0,pressure:0,gate:0,dock:0,broken:false,accel:0,brake:0};
  }
  function finish(s,broken){
    s.broken=broken;s.dock=1.046;
    s.pressure=s.v=0;s.gate=0;
    if(broken){
      if(++s.miss===3)return fail(s,"소포 세 개가 파손됐어요");
      return tell(s,"충돌 · 파손 "+s.miss+"/3","miss",1);
    }
    s.score+=Math.round(1180+610*clamp(1-Math.abs(s.y-stops[s.done])/.81));
    s.done++;
    tell(s,"배송 성공 "+s.done+"/5","ok",.955);
  }
  function step(s,i,dt){
    if(s.dock>0){
      s.dock=Math.max(0,s.dock-dt);
      if(!s.dock){
        if(s.done===5){s.score+=Math.round((52-s.elapsed)*57);return win(s);}
        s.y=stops[s.done-1]??1.23;s.broken=false;
      }
      return;
    }
    const control=i.held?(i.choice<0?(i.y<.5?1:-1):i.choice? -1:1):-i.ay;
    s.pressure=approach(s.pressure,control,9.731);
    s.accel=4.618/mass[s.done];
    s.v=clamp(s.v+dt*(s.pressure*s.accel-.442*s.v),-6.876,6.876);
    s.y+=dt*s.v;
    s.brake=Math.abs(s.v)*.182+s.v*s.v/(2*(s.accel+.277*Math.abs(s.v)));
    if(s.y<=0||s.y>=18){
      s.y=clamp(s.y,0,18);
      if(Math.abs(s.v)>2.473)return finish(s,true);
      s.v*=-.321;
    }
    const distance=Math.abs(stops[s.done]-s.y);
    const near=distance<.939-.079*s.done;
    if(near&&Math.abs(s.v)>3.642)return finish(s,true);
    s.gate=clamp(s.gate+dt*(near&&Math.abs(s.v)<=1.3?1.837:-2.792));
    if(s.gate>=1)finish(s,false);
  }
  function hud(s){
    const idx=Math.min(s.done,4);
    const delta=stops[idx]-s.y;
    const slow=s.v*delta>0&&Math.abs(delta)<s.brake+.527;
    const cue=s.gate>0?"수취 중 "+Math.round(100*s.gate)+"%":slow?(s.v>0?"↓ 내리기를 눌러 감속":"↑ 올리기를 눌러 감속"):
      (delta>0?"↑ 올리기 꾹 ":"↓ 내리기 꾹 ")+Math.abs(delta).toFixed(1)+" m · "+Math.round(mass[idx]*4)+" kg";
    return {label:"배송",count:s.done+"/5",metric:"파손 "+s.miss+"/3",gauge:[(s.v+7)/14,5.7/14,8.3/14],
      reading:Math.abs(s.v).toFixed(1)+" m/s",cue,hot:slow,active:s.pressure>.26?0:s.pressure<-.26?1:-1};
  }
  function build(k){
    const {T,mat,box,cylinder,point,ring,mesh,group,main,m,v,color,look}=k;
    nightTowers(k,111,8.291,-8);
    const glass=mat(0x61ccfe,.228,.168,{transparent:true,opacity:.147,depthWrite:false,side:T.DoubleSide});
    const side=mat(0x353b74,.322,.426),plastic=mat(0xe1efff,.285,.261);
    const copper=mat(0xff823c,.219,.272);
    const emissive=tint=>new T.MeshBasicMaterial({color:color(tint)});
    const cyan=emissive(0x87e3ff),mint=emissive(0x28ffa3),red=emissive(0xff3b67);
    const tube=(rad,material,dx=0,dz=0)=>{
      const curve=new T.CatmullRomCurve3(Array.from({length:81},(_,j)=>{
        const y=j*.25-1;return v(line(y)+dx,y,dz);
      }));
      return mesh(main,material,new T.TubeGeometry(curve,100,rad,rad>.2?28:6));
    };
    tube(.65,glass).castShadow=false;
    const slope=y=>-Math.atan((line(y+.01)-line(y-.01))*50);
    for(const sign of [-1,1]){
      tube(.081,m.steel,sign*.611,-.379);
      tube(.025,cyan,sign*.572,-.292);
      tube(.134,side,sign*1.033,-.693);
      const y=9+sign*9.771;
      const cap=group(main,line(y),y,0);cap.rotation.z=slope(y);
      cylinder(cap,side,0,0,0,.793,.391);
      for(const dir of [-1,1])cylinder(cap,red,0,dir*.117,0,.797,.054);
      box(cap,m.steel,0,-sign*.135,0,1.966,.153,.591,.06);
    }
    for(let j=0;j<30;j++){
      const y=j*.621,x=line(y);
      const anchor=group(main,x,y,0);anchor.rotation.z=slope(y);
      if(j%3===0){
        ring(anchor,m.steel,0,0,0,.677,.034);
        box(anchor,m.iron,0,0,-.67,2.227,.146,.311);
      }
      box(anchor,cyan,.732,0,0,j%3?.093:.244,.043,.063);
    }
    const receive=group();
    const markers=[];
    const bay=group(receive,0,0,-.82);
    box(bay,side,0,0,0,1.99,1.918,.283,.118);
    for(const dir of [-1,1]){
      const rim=group(receive,0,dir,0);
      ring(rim,m.iron,0,0,0,.793,.117);
      ring(rim,mint,0,0,0,.893,.049);
      markers.push(rim);
      box(receive,mint,dir*.94,0,-.092,.089,1.365,.171);
      for(const d of [-1,1]){
        box(receive,mint,dir*1.437,d*.144,0,.404,.106,.097,d===1?.026:.019).rotation.z=dir*d*.663;
      }
    }
    const envelope=group(receive,-2.108,.02,-.015);
    box(envelope,plastic,0,0,0,.76,.519,.118,.051);
    for(const dir of [-1,1])box(envelope,side,dir*.177,.045,.067,.427,.037,.02).rotation.z=dir*.656;
    const parcel=group();
    cylinder(parcel,copper,0,0,0,.437,1.025);
    cylinder(parcel,m.cream,0,.079,0,.442,.493);
    box(parcel,side,0,.046,.433,.412,.083,.042);
    for(const dir of [-1,1]){
      cylinder(parcel,plastic,0,dir*.527,0,.476,.169,.476,24);
      ring(parcel,side,0,dir*.466,0,.449,.058);
      ring(parcel,cyan,0,dir*.623,0,.315,.031);
      cylinder(parcel,m.steel,0,dir*.617,0,.289,.075);
      box(parcel,copper,dir*.24,0,.351,.044,.782,.076);
    }
    const air=Array.from({length:38},(_,j)=>{
      const a=2.4*j;return {obj:box(main,cyan,0,0,0,.03,.19,.029),dx:Math.sin(a)*.526,dz:Math.cos(a)*.526};
    });
    return (s,t)=>{
      const idx=clamp(s.done-(s.dock&&!s.broken?1:0),0,4);
      const y=s.y,x=line(y),u=stops[idx],a=k.focus;
      parcel.position.set(x,y,s.broken?0:-Math.pow(clamp(1-s.dock),2)*1.904*(s.dock?1:0));
      parcel.rotation.z=slope(y);
      parcel.rotation.y=.27*Math.sin(y);
      parcel.scale.setScalar(s.dock?clamp(s.dock*1.478,.001,1):1);
      receive.position.set(line(u),u,0);
      receive.rotation.z=slope(u);
      for(const rim of markers)rim.position.y=Math.sign(rim.position.y)*(.939-.079*idx);
      mint.color.copy(color(0x34ffbd)).lerp(color(0xffed7e),s.gate);
      for(const [n,{obj,dx,dz}] of air.entries()){
        const h=(n*.477+y*.717+20)%18;
        obj.position.set(line(h)+dx,h,dz);
        obj.rotation.z=slope(h);
        obj.visible=Math.abs(s.pressure)>.23&&Math.abs(y-h)>.736;
        obj.scale.y=.064+.442*Math.abs(s.pressure);
      }
      const anticipation=s.dock?clamp((.664-s.dock)*1.72):0;
      const delta=lerp(u,stops[s.done]??u,anticipation);
      const target=clamp((delta-y)*.42,-3.045,2.24);
      const aim=lerp(clamp(y+target,2.68,14.74),y+1.262,a);
      const wide=k.portrait;
      const back=lerp(wide?14.674:11.133,wide?7.274:5.814,a);
      look(v(-1.875+3.567*a,aim+1.637,back),v(x*.41-.163,aim,0),0,55);
      k.burst(s,v(x,y,.372),.652);
    };
  }
  function flat(c,s){
    const idx=Math.min(4,s.done);
    c.lineWidth=.089;c.strokeStyle="#97e1ff";c.fillStyle="#16224e";
    c.fillRect(-1,-7,2,14);c.strokeRect(-1,-7,2,14);
    c.strokeStyle="#64ffc3";c.strokeRect(-1.197,6.33-stops[idx]*.746,2.394,.822);
    c.fillStyle="#ffab34";c.fillRect(-.61,6.145-s.y*.746,1.22,1.242);
  }
  return {init,step,hud,build,flat,stops,choices:["↑ 올리기","↓ 내리기"],limit:52,night:true,mist:[0x182041,32,94],
    summary:s=>"배송 5건 · 파손 "+s.miss+"건"};
})();
if(typeof module!=="undefined")module.exports=game;
