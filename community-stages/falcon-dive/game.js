"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const goal=623,mid=()=>0;
  const floor=(x,z)=>.869*Math.sin(z*.086)+.51*Math.cos(x*.219+z*.073)
    +clamp((Math.abs(x)-8)/13.7)*(4.99+3.61*Math.sin(z*.087+x*.092)+1.41*Math.cos(z*.233)+.079*Math.abs(x));
  const spots=[-2.37,3.482,-3.986,1.987,-4.469,3.739,-2.721,3.13];
  function rabbit(j,t){
    const base=spots[j];if(base==null)return;
    const x=base+(1.093+.122*j)*Math.sin(t*(.87+j*.069)+j*1.378);
    const z=63.424+j*77.916;
    return {x,y:floor(x,z)+.357+.176*Math.abs(Math.sin(t*5.613)),z};
  }
  const next=s=>rabbit(s.index,s.elapsed);
  function init(){
    return {x:0,y:floor(0,0)+11.63,z:0,vx:0,vy:0,alt:11.63,aim:0,roll:0,dive:false,tuck:0,
      pull:0,speed:11.846,index:0,hit:-1,streak:0,peak:0,reach:22};
  }
  function step(s,i,dt){
    const prey=next(s);
    if(s.pull>0){
      if(!i.held)s.pull=0;
      else if((s.pull-=dt)<=0)return fail(s,"제때 날개를 펴지 못했어요");
    }
    s.dive=i.held&&s.pull<=0;
    const cruise=11.831+.673*s.index;
    if(i.ax)s.aim=clamp(s.aim+dt*8.25*i.ax,-6.7,6.7);
    else if(i.held&&!i.key)s.aim=clamp((i.x-.5)*17.426,-6.741,6.741);
    else if(!s.dive)s.aim=approach(s.aim,prey.x*.416,1.27);
    const target=i.key&&s.dive&&!i.ax?prey.x:s.aim;
    const adjust=s.dive?lerp(target,prey.x,.174):target;
    s.vx=approach(s.vx,clamp((adjust-s.x)*3.687,-8.11,8.11),5.179);
    s.x+=s.vx*dt;s.roll=approach(s.roll,-s.vx*.083,4.774);
    s.tuck=approach(s.tuck,s.dive?1:0,4.762);
    if(s.dive)s.vy=Math.max(-11.849,s.vy-10.114*dt);
    else if(s.pull<=0)s.vy=approach(s.vy,Math.min(7.39,(11.63-s.alt)*2.823),6.682);
    else s.vy=0;
    s.speed=cruise+Math.max(0,-s.vy)*.354;
    s.z+=dt*s.speed;s.alt+=dt*s.vy;
    s.y=floor(s.x,s.z)+s.alt;
    s.reach=cruise*1.413+4.539;
    if(s.alt<.781)return fail(s,"땅에 부딪혔어요");
    if(s.dive&&s.alt<2.41){
      const distance=Math.hypot(s.x-prey.x,(s.z-prey.z)*.618);
      if(distance<1.912-s.index*.064){
        const exact=Math.abs(s.x-prey.x)<.687;
        s.streak=exact?s.streak+1:0;
        s.peak=Math.max(s.streak,s.peak);
        s.pull=.586;s.vy=0;
        s.hit=s.index++;s.done++;s.score+=734+s.streak*173;
        tell(s,s.done===5?"포획 성공":"잡았어요  ·  손을 떼세요","ok",.933);
        if(s.done===5)win(s);
        return;
      }
    }
    if(s.z>prey.z+4.693){
      s.index++;s.streak=0;s.miss++;s.hit=-1;
      if(s.miss===4)fail(s,"마지막 토끼가 달아났어요");
      else tell(s,"놓침  "+s.miss+" / 4","miss",1.21);
    }
  }
  function hud(s){
    const p=next(s),away=p?p.z-s.z:0;
    const urgent=s.pull>0||s.dive&&s.alt<1.958;
    const go=!s.dive&&Math.abs(away-s.reach)<2.761;
    const cue=urgent?"손을 떼서 날개 펴기":s.dive?p&&Math.abs(p.x-s.x)>1.239?(s.x<p.x?"오른쪽으로 →":"← 왼쪽으로"):"낚아채기":
      go?"지금 길게 누르세요":away<s.reach?"다음 기회를 노리세요":"토끼를 따라 좌우로 끌기";
    return {label:"사냥",count:s.done+" / 5",metric:Math.round(s.speed*3.6)+" km/h",reading:"지상 "+s.alt.toFixed(1)+" m",
      gauge:[1-away/78,1-(s.reach+2.761)/78,1-(s.reach-2.761)/78],cue,hot:urgent||go};
  }
  function build(k){
    const {T,main,mat,oval,group,point,ring,m,range,instances}=k;
    landscape(k,game);
    const hawk=flightBird(k,"falcon");
    const shadow=k.contact(main,0,0,0,5.349,2.873,.616);
    const buns=spots.map((_,j)=>{
      const body=group(main);
      k.contact(body,0,-.334,0,1.23,1.641,.7);
      oval(body,m.cream,0,.027,0,.269,.254,.486);
      oval(body,m.cream,0,.227,-.419,.23,.233,.24);
      oval(body,m.cream,0,.094,.421,.155);
      for(const d of [-1,1]){
        oval(body,m.cream,d*.173,-.044,.198,.17,.226,.232);
        oval(body,m.cream,d*.127,.508,-.334,.086,.296,.066).rotation.x=.351;
        oval(body,m.coal,d*.145,.297,-.571,.043);
        oval(body,m.cream,d*.134,-.182,-.191,.077,.084,.151);
      }
      return body;
    });
    const light=new T.MeshBasicMaterial({color:0xffe670});
    const hoop=ring(main,light,0,0,0,1.836,.07);
    const pulse=ring(main,light,0,0,0,1.345,.037,Math.PI*1.55);
    const flowers=[],stalks=[];
    for(let n=0;n<1614;n++){
      const x=range(-9.81,9.81),z=range(-7,goal),y=floor(x,z);
      const size=range(.042,.132);
      flowers.push([x,y+.293,z,size,size*.766,size,n%3===0?0xe45739:0xfff2bb]);
      stalks.push([x,y+.13,z,.023,.34,.024,0x5d7523,0,range(-.29,.29)]);
    }
    instances(new T.OctahedronGeometry(),k.haze(new T.MeshLambertMaterial()),flowers);
    instances(new T.ConeGeometry(1,1,4),k.haze(new T.MeshLambertMaterial()),stalks);
    return (s,time)=>{
      const menu=s.mode==="menu",t=k.reduced?0:time;
      const p=menu?{...s,x:0,y:14.71+.229*Math.sin(t*2),z:46.1,roll:-.211}:s;
      const prey=next(s);
      hawk.body.position.copy(point(p.x,p.y,p.z));
      hawk.body.rotation.set(Math.atan2(p.vy,p.speed),-.048*p.vx,p.roll,"YXZ");
      hawk.pose(t,menu?.382:!s.dive&&s.alt<9?.88:.116,s.tuck,clamp(1-s.alt*.183));
      const g=floor(s.x,s.z);
      shadow.position.set(s.x,g+.134,-s.z);shadow.visible=!menu;
      shadow.rotation.x=-Math.PI/2+Math.atan(floor(s.x,s.z+1)-g);
      shadow.rotation.y=-Math.atan(floor(s.x+1,s.z)-g);
      buns.forEach((body,j)=>{
        const r=rabbit(j,s.elapsed);
        body.visible=!menu&&r.z-s.z<89&&j>=s.index;
        body.position.copy(point(r.x,r.y,r.z));
        body.rotation.set(Math.sin(t*8.21)*.19,Math.cos(s.elapsed*(.87+j*.069)+j*1.378)>0?-1.456:1.486,0);
      });
      hoop.visible=pulse.visible=!menu&&!!prey&&!s.pull;
      if(hoop.visible){
        hoop.position.copy(point(prey.x,prey.y-.076,prey.z));
        pulse.position.copy(hoop.position);pulse.rotation.z=t*2.716;
        const dy=prey.z-s.z-s.reach;
        light.color.setHex(Math.abs(dy)<2.761||s.dive?0xff593c:0xfff7b2);
      }
      if(menu){
        const back=k.portrait?13.962:7.291;
        k.look(point(back*.57,p.y+back*.494,p.z+back*.793),hawk.body.position,0,44);
      }else{
        const back=k.portrait?14.167:7.864;
        const eye=point(p.x*.761+back*.382*s.tuck,p.y+back*(.654+.217*s.tuck),p.z-back);
        const aim=point(p.x*.726,lerp(p.y,0,.384),p.z+10.723-6.522*s.tuck);
        k.look(eye,aim,s.roll*.124,59+s.tuck*6.147);
        if(prey&&s.mode==="running"&&!s.pull&&prey.z-s.z>11)k.guide(point(prey.x,prey.y,prey.z),hawk.body.position);
      }
      if(s.hit>=0&&s.impact)k.burst(s,hawk.body.position);
    };
  }
  return {init,step,hud,build,next,floor,mid,goal,limit:54,seed:309,mist:[0xbddee5,39,142],
    summary:s=>"토끼 다섯 마리 · 최고 "+s.peak+"연속 명중"};
})();
if(typeof module!=="undefined")module.exports=game;
