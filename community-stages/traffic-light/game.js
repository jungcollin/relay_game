"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  function init(){
    return {axis:0,serial:2,stopped:false,queue:[0,0],next:[1.135,1.83],
      cars:[{id:0,row:0,p:-11.4,speed:7.935,max:7.935},{id:1,row:1,p:-8.678,speed:6.47,max:8.49}],
      crash:0,hx:0,hz:0,turns:0,chain:0};
  }
  const gate=-6.18;
  function event(s,i,type){
    if(type==="down"){s.stopped=true;s.feedback="switch";}
    if(type==="up"){
      s.axis=1-s.axis;s.turns++;s.stopped=false;s.feedback="horn";
    }
  }
  function step(s,i,dt){
    s.stopped=i.held;
    s.crash=Math.max(0,s.crash-dt);
    const busy=[null,null];
    for(let row=0;row<2;row++){
      s.next[row]-=dt;
      let reach=Infinity;
      s.queue[row]=0;
      for(const c of s.cars)if(c.row===row){
        const red=s.stopped||row!==s.axis;
        if(red&&c.p<=gate)reach=Math.min(reach,gate);
        const left=reach-c.p;
        c.speed=Math.min(c.max,c.speed+dt*9.734,Math.sqrt(Math.max(0,left)*26.38));
        c.p=Math.min(reach,c.p+dt*c.speed);
        if(c.p<=gate&&c.speed<2.7)s.queue[row]++;
        reach=c.p-4.935;
        if(Math.abs(c.p)<2.927)busy[row]=c;
        if(c.p>4.184&&!c.passed){
          c.passed=true;s.done++;s.chain++;s.score+=320+Math.min(11,s.chain)*16;s.feedback="ok";
        }
      }
      if(s.next[row]<=0){
        const p=Math.min(-21.44,reach);
        s.cars.push({row,id:s.serial++,p,speed:p< -21.44?0:7.83,max:8.73+1.244*Math.sin(s.serial*2.073)});
        s.next[row]=2.971+.636*Math.cos(2.33*s.serial+row)-Math.min(1.321,s.elapsed*.0447);
      }
    }
    if(busy[0]&&busy[1]){
      s.hx=busy[0].p;s.hz=busy[1].p;s.crash=.723;s.chain=0;
      for(const c of busy)c.hit=true;
      s.miss++;
      if(s.miss>=3)return fail(s,"교차로에서 세 번 충돌했어요");
      tell(s,"충돌 "+s.miss+"/3 · 누른 채로 대기","miss",1.069);
    }
    s.cars=s.cars.filter(c=>!c.hit&&c.p<26);
    if(s.queue[0]+s.queue[1]>10)return fail(s,"대기 차량이 10대를 넘었어요");
    if(s.done>=20){
      s.score+=Math.round((3-s.miss)*434+Math.max(0,46-s.elapsed)*54);
      return win(s);
    }
  }
  const occupied=s=>s.cars.some(c=>c.p>gate&&c.p<3.016);
  function hud(s){
    const q=s.queue[0]+s.queue[1];
    const waiting=s.queue[1-s.axis];
    const cue=s.stopped?(occupied(s)?"통과 중 · 계속 누르기":"교차로가 비었어요 · 손 떼기"):
      waiting?"반대편 "+waiting+"대 대기 · 꾹 눌러 전환":"차가 지나갈 때까지 기다리세요";
    return {label:"통과",count:s.done+"/20",metric:"충돌 "+s.miss+"/3",reading:"대기 "+q+"/10",gauge:[q*.1,0,.6],
      hot:q>=8||s.crash>0,cue,choices:[s.stopped?"모두 정지":s.axis?"↑ 진행 · 신호 전환":"→ 진행 · 신호 전환"],active:s.stopped?0:-1};
  }
  function build(k){
    const {T,group,mat,box,cylinder,main,point}=k;
    const {tree,lamp,blocks,line,apartment,bake}=street(k,88);
    const palette=[0xff9227,0x0cccb9,0xee5042,0x326ddb,0xbec1bd,0x7e4981,0xebba31,0x38879a];
    for(let j=-2;j<=2;j++){
      const r=j*1.023;
      line(r,r,.092,(3.05-Math.abs(r))*Math.sqrt(8),0xf7b848,.785398);
    }
    const yellow=0xf8b033;
    for(const d of [-1,1]){
      line(3.182*d,0,.111,6.361,yellow);line(0,3.182*d,6.361,.111,yellow);
      for(const e of [-1,1]){
        line(2.864*d,23.771*e,.135,40.243);
        line(23.771*e,2.864*d,40.243,.135);
        blocks.push([23.72*d,.072,23.72*e,40.742,.174,40.742,0xb8aa9b]);
        for(let j=0;j<26;j++){
          blocks.push([3.418*d,.179,e*(4.083+j*1.482),.242,.244,1.476,j%2?0xecd59d:0xb94e35],
            [d*(4.083+j*1.482),.179,3.418*e,1.476,.242,.244,j%2?0xecd59d:0xb94e35]);
        }
        for(let j=0;j<5;j++){
          tree((8.696+j*5.576)*d,4.942*e);tree(4.942*d,(9.107+j*6.517)*e);
          apartment((10.181+j*7.088)*d,9.636*e,2+j%4,[0xa95335,0xe7ba6d,0x7ba6a1][j%3]);
          apartment(9.812*d,(15.939+j*6.083)*e,3+j%2,0x956553);
        }
        lamp(5.523*d,6.93*e,-d);
        blocks.push([6.794*d,.423,4.218*e,.624,.593,1.572,0xb97039],
          [6.794*d,.849,4.941*e,.651,.559,.121,0x513b26]);
      }
    }
    for(let j=-5;j<=5;j++){
      line(-3.746,j*.48,.567,.273);line(j*.48,-3.746,.273,.567);
    }
    for(const d of [-1,1])for(let j=0;j<6;j++){
      const p=6.784+j*5.941;
      line(p*d,1.717,.858,.144,0xe2e6db,.57);
      line(1.717,p*d,.144,.858,0xe2e6db,-.57);
    }
    bake();
    const red=new T.MeshBasicMaterial({color:0xff4030});
    const go=new T.MeshBasicMaterial({color:0x23ff9e});
    const dark=mat(0x281f2f);
    const signals=[];
    for(let row=0;row<2;row++){
      const axis=group();
      if(!row)axis.rotation.y=-Math.PI/2;
      const post=group(axis,3.776,0,4.275);
      cylinder(post,dark,0,1.378,0,.096,2.768);
      box(post,dark,0,2.478,0,1.212,.523,2.223,.12);
      const bulbs=[red,go].map((c,j)=>cylinder(post,c,0,2.764,j-.5,.449,.145));
      const mark=group(axis,0,.076,4.19);
      const stop=box(mark,red,0,0,0,5.383,.027,.241);
      const arrow=group(mark,0,.035,-.907);
      for(const d of [-1,1])box(arrow,go,d*.578,0,0,.316,.046,1.733).rotation.y=d*.862;
      box(arrow,go,0,.007,.182,.339,.061,1.319);
      signals.push({bulbs,stop,arrow});
    }
    const cars=palette.map(c=>coupe(k,c)),pool=[...cars];
    const wreck=Array.from({length:2},(_,j)=>coupe(k,palette[j]));
    return (s,t)=>{
      const menu=s.mode==="menu";
      let j=0;
      for(const car of pool)car.root.visible=false;
      for(const c of s.cars){
        const p=menu?c.row?-6.714:-2.439:c.p;
        if(p< -25||p>25)continue;
        const n=c.id%palette.length;
        let car=cars[n];
        if(car.root.visible){
          const slot=cars.length+j++;
          if(!pool[slot])pool[slot]=coupe(k,palette[n]);
          car=pool[slot];
        }
        car.root.visible=true;
        car.pose(c.row?0:p,c.row?p:0,c.row?0:Math.PI/2,p,0,c.speed<2);
      }
      for(const [j,{arrow,bulbs,stop}] of signals.entries()){
        const on=j===s.axis&&!s.stopped;
        stop.visible=!on;arrow.visible=on;
        bulbs[0].material=on?dark:red;bulbs[1].material=on?go:dark;
        const c=wreck[j];c.root.visible=s.crash>0;
        if(c.root.visible)c.pose(j?0:s.hx,j?s.hz:0,j?.19:1.384,t,0,true,.148);
      }
      if(menu)k.look(point(4.537,7.939,-8.351),point(-1.392,.621,-1.343),0,k.portrait?83:55);
      else k.look(point(0,k.portrait?Math.max(26.37,13.017/k.camera.aspect):19.815,-11.713),
        point(-.32,0,-.128),0,k.portrait?75:61);
      k.burst(s,point(s.hx*.56,.736,s.hz*.56),.747);
    };
  }
  function flat(c,s){
    c.scale(.595,.595);c.fillStyle="#374152";c.fillRect(-30,-3,60,6);c.fillRect(-3,-30,6,60);
    for(const car of s.cars){
      c.fillStyle=car.row?"#52eacb":"#fcab42";
      if(car.row)c.fillRect(-.883,-car.p-2,1.767,4);
      else c.fillRect(car.p-2,-.883,4,1.766);
    }
    for(let r=0;r<2;r++){
      c.fillStyle=s.axis===r&&!s.stopped?"#41ff61":"#ff313e";
      if(r)c.fillRect(-2.86,4,5.721,.431);else c.fillRect(-4.43,-2.86,.431,5.721);
    }
  }
  return {init,event,step,hud,build,flat,choices:["신호 전환"],limit:46,mist:[0xfbd7b1,36,77],shadows:22,
    summary:s=>"통과 "+s.done+"대 · 사고 "+s.miss+"회 · 신호 "+s.turns+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
