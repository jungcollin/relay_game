"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const forks=[
    [58,-1,39,74],[102,1,59,85],[146,-1,32,54],[188,1,66,87],[226,-1,39,58],[268,0,0,15]
  ];
  const mid=z=>3.73*Math.sin(z*.047)+1.256*Math.cos(z*.088);
  function track(z,lane){
    const d=forks.find(([f])=>z>f&&z<f+32&&f<268);
    return mid(z)+(d?(lane??d[1])*3.334*Math.sin((z-d[0])*Math.PI/32)**2:0);
  }
  function init(){return {speed:29,drive:0,selected:0,x:mid(0),z:0,exact:0,stopping:false};}
  function event(s,i,type){
    if(s.done>=5)return;
    const arrow=type==="key"?i.ax:type==="down"&&i.choice!==-1?i.choice-1:
      type==="up"&&!i.key&&i.choice<0&&i.hold<.196?(i.x<.5?-1:1):0;
    if(arrow){s.selected=arrow;s.feedback="switch";}
  }
  function step(s,i,dt){
    if(s.stopping){
      s.speed=approach(s.speed,0,5.352);
      s.z+=dt*s.speed*.178;
      if(s.speed<.132){s.speed=0;win(s);}
      return;
    }
    const power=i.ay<0||i.held&&(i.choice===1||i.choice<0&&(i.key||i.hold>=.196));
    s.drive=approach(s.drive,power?1:0,6.455);
    s.speed=clamp(s.speed+dt*(s.drive*45.451-(s.done===5?22:14.235)-s.speed*.052),s.done===5?7:22,100);
    s.z+=dt*(3.218+s.speed*.0796);
    s.x=track(s.z);
    const [at,lane,lo,hi]=forks[s.done];
    if(s.z<at)return;
    if(s.selected!==lane)return fail(s,s.selected?"폐쇄된 선로에 진입했어요":"분기 방향을 선택하지 않았어요");
    if(s.speed>hi+.499)return fail(s,lane?"제한 속도를 넘겼어요":"역 진입 속도가 너무 빨라요");
    if(s.speed<lo-.499)return fail(s,"부상 속도가 부족했어요");
    const precise=Math.abs(s.speed-(lo+hi)/2)<(hi-lo)*.183;
    if(precise)s.exact++;
    s.score+=precise?1610:1140;
    if(!lane){s.stopping=true;s.score+=Math.round((48-s.elapsed)*63);return;}
    s.done++;s.selected=0;
    tell(s,precise?"정밀 통과":"분기 통과","ok",.625);
  }
  function hud(s){
    const [at,lane,lo,hi]=forks[s.done];
    const need=s.selected!==lane;
    const speed=Math.round(s.speed);
    const action=need?(lane===-1?"← 왼쪽 탭":"오른쪽 탭 →"):speed<lo?"가속 꾹 누르기":speed>hi?"놓고 감속":"속도 유지";
    return {label:"분기",count:s.done+"/5",metric:(lane?lo+"–"+hi:"중앙역 ≤15")+" km/h",
      reading:speed+" km/h",gauge:[s.speed*.01,lo*.01,hi*.01],hot:at-s.z<14&&(need||speed<lo||speed>hi),
      cue:s.stopping?"중앙역 · 정차 중":action+"　"+Math.ceil(at-s.z)+" m",active:[s.selected<0,s.drive>.69,s.selected>0]};
  }
  function build(k){
    const {T,point,v,group,box,oval,mat,m,instances,haze,color,look}=k;
    nightTowers(k,356,14);
    const bed=[],lights=[],cube=new T.BoxGeometry();
    const mint=0x50ffff,pink=0xfe487d;
    for(let z=-22;z<314;z+=.75){
      const fork=forks.find(([at])=>z>=at-.75&&z<at+32&&at<268);
      for(const lane of fork?[-1,1]:[0]){
        const x=track(z,lane),to=track(z+.75,lane),az=-Math.atan2(to-x,.75);
        const d=Math.hypot(to-x,.75)+.105;
        const luminous=lane?(fork[1]===lane?mint:pink):0x4486ff;
        bed.push([(x+to)/2,-.318,z+.375,1.83,.636,d,0x202852,az]);
        for(const dir of [-1,1]){
          const side=(x+to)/2+dir*.772*Math.cos(az),f=z+.375+dir*.772*Math.sin(az);
          bed.push([side,.051,f,.224,.196,d,0x778197,az]);
          lights.push([side,.158,f,.123,.032,d,luminous,az]);
        }
        if((z+22)%3===0){
          lights.push([x,.021,z,1.25,.023,.107,0x81bcff,az]);
          if((z+22)%12===0)bed.push([x,-22,z,.761,43.5,.974,0x16234c]);
        }
      }
    }
    for(const [at,side] of forks.slice(0,5)){
      for(const dir of [-1,1]){
        const z=at+14,x=track(z,dir);
        for(const sign of [-1,1]){
          bed.push([x+sign*1.511,1.625,z,.247,3.79,.37,0x334472]);
          lights.push([x+sign*1.511,1.625,z-.194,.123,3.8,.044,side===dir?mint:pink]);
        }
        if(dir!==side){
          for(const sign of [-1,1])lights.push([x,1.584,z,3.529,.226,.138,pink,0,.701*sign]);
        }else{
          for(let j=-3;j<=3;j++)lights.push([track(z+j*1.24,dir),.041,z+j*1.24,.844,.043,.367,mint]);
        }
      }
    }
    for(let z=254;z<298;z+=2){
      for(const sign of [-1,1]){
        const x=mid(z)+sign*3.349;
        bed.push([x,-.421,z,4,1.453,2.173,0x506180],[x+sign*1.6,2,z,.336,5,.224,0x2b2753]);
        lights.push([x-sign*1.86,.326,z,.104,.084,2.173,0xffc561],
          [x,4.5,z,3.464,.112,1.751,0xb6ffff]);
        bed.push([x,4.76,z,4.35,.329,2.19,0x484a74]);
      }
    }
    instances(cube,haze(mat(0xe7efff,.236,.589)),bed,true);
    instances(cube,haze(new T.MeshBasicMaterial()),lights);
    const ice=mat(0xf2fbff,.315,.197),ink=mat(0x172253,.62,.145);
    const edge=mat(0x1f5de3,.445,.212);
    const led=new T.MeshBasicMaterial({color:color(mint)});
    const red=new T.MeshBasicMaterial({color:color(0xff2b69)});
    const cars=[0,1].map(j=>{
      const body=group();
      box(body,edge,0,.336,0,1.502,.586,3.774,.154);
      box(body,ice,0,.846,0,1.641,1.125,3.507,.281);
      box(body,ink,0,.977,0,1.655,.526,3.533,.192);
      const end=j?1:-1;
      oval(body,ice,0,.696,end*1.468,.817,.522,1.402);
      oval(body,ink,0,.985,end*1.252,.793,.421,1.195);
      box(body,ink,0,1.412,0,.762,.056,2.365,.021);
      for(const dir of [-1,1]){
        box(body,led,dir*.757,.402,0,.037,.086,3.423,.015);
        box(body,led,dir*.308,1.445,0,.059,.027,2.069);
        for(let r=-1;r<=1;r++)box(body,ice,dir*.815,.986,r*.864,.048,.513,.071);
        const eye=oval(body,j?red:led,dir*.361,.767,end*2.674,.219,.047,.066);
        eye.rotation.y=dir*end*.695;
      }
      for(let a=-3;a<=3;a++){
        box(body,m.steel,0,1.452,a*.145,.479,.016,.076);
      }
      const wash=box(body,led,0,.085,0,1.235,.081,3.34);
      return {body,wash};
    });
    return (s,t)=>{
      const {z,x}=s;
      const a=k.focus;
      for(let j=0;j<2;j++){
        const {body,wash}=cars[j],f=z-j*3.811;
        const yaw=-Math.atan2(track(f+1.6)-track(f-1.6),3.2);
        body.position.copy(point(track(f),.213+Math.sin(t*5+j)*.026,f));
        body.rotation.set(0,yaw,-.053*(track(f+4)+track(f-4)-track(f)*2));
        wash.scale.z=3.34+1.117*s.drive;
      }
      const back=k.portrait?13.556:12.169;
      const from=point(lerp(track(z-4)+(track(z-4)-track(z+3))*.634,x,a)+a*(s.stopping?1.718:k.portrait?7.416:7.7),lerp(4.16,2.994,a),z-lerp(back,s.stopping?8.566:k.portrait?12.65:7.261,a));
      const to=point(lerp(lerp(track(z+4),x,.36),track(z-2),a),.432,z+lerp(3.178,-2.591,a));
      look(from,to,-.032*(track(z+4)-x)*(1-a),lerp(58+6*s.speed*.01,k.portrait?67:49,a));
      k.burst(s,point(x,1,z),.547);
    };
  }
  function flat(c,s){
    c.fillStyle="#161837";c.fillRect(-5,-8,10,16);
    for(const side of [-1,1]){
      c.strokeStyle=side===s.selected?"#5eecff":"#ff619a";c.lineWidth=.271;c.beginPath();
      for(let z=-5;z<42;z+=.25)c.lineTo((track(z+s.z,side)-s.x)*.658,4-z*.283);
      c.stroke();
    }
    c.fillStyle="white";c.fillRect(-.491,3,.982,2.16);
  }
  return {init,event,step,hud,build,flat,forks,night:true,mist:[0x242459,29,132],shadows:15,
    choices:["← 분기","가속","분기 →"],limit:48,summary:s=>"분기 5회 통과 · 정밀 "+s.exact+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
