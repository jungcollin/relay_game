"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  // The original three layouts, frozen so replays keep the same wind and rocks.
  const charts=[
    ["112111","020#11","31#202","#32012","23301F"],
    ["2012#31","2102012","13#0322","311313F","232333#","330013#"],
    ["1310223","0330#2#","12##031","#121113","1131333","022221F"]
  ];
  function board(round){
    const map=charts[round],cols=map[0].length,start=round===2?28:0;
    return {grid:Array.from(map.join(""),c=>c==="#"?-1:c==="F"?4:+c),cols,rows:map.length,
      start,cursor:start,from:start,to:start,u:0,slow:false,flying:false,steps:0,turns:0,
      stars:[[3,17],[15,11],[31,40]][round].slice(),saved:0};
  }
  function init(){return {...board(0),landed:false,starsTotal:0,spin:-1,flash:0};}
  function xy(s,idx){
    return [idx%s.cols-(s.cols-1)/2,(s.rows-1)/2-Math.floor(idx/s.cols)];
  }
  function next(s){
    const dir=s.grid[s.from],j=s.from+[-s.cols,1,s.cols,-1][dir];
    if(s.grid[j]==null||s.grid[j]===-1||Math.abs(j%s.cols-s.from%s.cols)>1){
      s.miss++;s.flying=false;s.slow=false;s.saved=0;s.cooldown=.874;
      tell(s,"충돌 "+s.miss+" / 3","hit",.617);
      if(s.miss===3)fail(s,"종이비행기가 세 번 부딪혔어요");
      return;
    }
    s.to=j;s.u=0;
  }
  function event(s,i,type){
    if(s.cooldown)return;
    if(type==="key"){
      const x=clamp(s.cursor%s.cols+i.ax,0,s.cols-1);
      const y=clamp(Math.floor(s.cursor/s.cols)+i.ay,0,s.rows-1);
      s.cursor=y*s.cols+x;return;
    }
    if(type!=="down")return;
    if(i.choice===0||i.key==="Enter"){
      if(!s.flying){
        s.from=s.start;s.steps=0;s.flying=true;s.feedback="slide";next(s);
      }
      return;
    }
    if(!i.key){
      const [x,y]=i.hit||[(i.x-.5)*7.89,(.5-i.y)*17.074];
      const col=Math.floor(x+s.cols/2),row=Math.floor(s.rows/2-y);
      if(col<0||col>=s.cols||row<0||row>=s.rows)return;
      s.cursor=col+row*s.cols;
    }
    const index=s.cursor;
    if(s.grid[index]===4||s.grid[index]===-1)return;
    s.grid[index]=(s.grid[index]+1)%4;s.turns++;
    s.spin=index;s.flash=.223;s.feedback="switch";
  }
  function step(s,i,dt){
    s.flash=Math.max(0,s.flash-dt);
    if(s.cooldown)return;
    if(s.landed){Object.assign(s,board(s.done));s.landed=false;return;}
    if(!s.flying){s.from=s.to=s.start;return;}
    s.slow=i.held&&i.choice===0;
    s.u+=dt*(s.slow?.769:1.862+s.done*.264);
    if(s.u<1)return;
    s.from=s.to;s.u=0;s.steps++;
    const j=s.stars.indexOf(s.from);
    if(j>=0&&!(s.saved&(1<<j))){
      s.saved|=1<<j;tell(s,"별 획득","ok",.37);
    }
    if(s.grid[s.from]===4){
      const stars=(s.saved&1)+(s.saved>>1);
      s.starsTotal+=stars;s.done++;s.flying=false;s.slow=false;s.landed=true;
      s.score+=Math.max(572,1996-s.turns*49-s.steps*19)+stars*673;
      tell(s,"배달 성공","ok",.841);s.cooldown=.943;
      if(s.done===3){s.score+=Math.round((105-s.elapsed)*26);win(s);}
      return;
    }
    next(s);
  }
  function hud(s){
    return {label:"배달",count:s.done+" / 3",cue:!s.flying?"타일을 눌러 길을 잇고 출발하세요":"충돌 "+s.miss+" / 3　·　회전 "+s.turns+"회",
      hot:s.miss===2,active:s.slow?[true]:[false],choices:[s.flying?"눌러 감속":"출발"]};
  }
  function build(k){
    const {T,group,main,mat,m,mesh,v,range,ring}=k;
    const cloud=cloudBank(k,Array.from({length:33},(_,n)=>{
      const w=range(2.73,8.123);
      return [(n%2?1:-1)*range(4.14,13.141),range(-8.46,6.831),range(3,9),w,w*.516,1];
    }));
    const halo=lanternLight(k);
    const blue=mat(0x114f67,.173,.309),sea=mat(0x147e86,.186,.314),dark=mat(0x0a304b,.468,.384);
    const chalk=new T.MeshBasicMaterial({color:0xe8fffa}),gold=new T.MeshBasicMaterial({color:0xffdb39});
    const tile=new T.CylinderGeometry(.474,.436,.241,8).rotateY(Math.PI/8).rotateX(Math.PI/2);
    const rim=new T.CylinderGeometry(.487,.462,.133,8).rotateY(Math.PI/8).rotateX(Math.PI/2);
    const arrow=new T.Shape();
    arrow.moveTo(0,.317);
    for(const [x,y] of [[.236,.059],[.179,.004],[.053,.127],[.058,-.274],[-.058,-.274],[-.053,.127],[-.179,.004],[-.236,.059],[0,.317]])arrow.lineTo(x,y);
    const vane=new T.ExtrudeGeometry(arrow,{depth:.039,bevelSize:.016,bevelThickness:.012,bevelSegments:1});
    const rock=new T.DodecahedronGeometry(.389),slate=mat(0x56324b,.134,.819);
    const peak=new T.ConeGeometry(.383,.528,6).rotateX(.917);
    const cells=Array.from({length:42},(_,j)=>{
      const root=group(main),stroke=mesh(root,m.brass,rim,0,0,-.172);
      const body=mesh(root,j%2?blue:sea,tile,0,0,-.121);
      const pointer=mesh(root,chalk,vane);
      const boulder=mesh(root,slate,rock,0,0,.047);
      boulder.rotation.set(j,2.653*j,j*.568);
      const marker=mesh(root,m.iron,peak,0,.132,.127);
      return {root,stroke,body,pointer,boulder,marker};
    });
    const cursor=ring(main,gold,0,0,.078,.435,.034);cursor.rotation.x=0;
    const finish=group(main);
    ring(finish,m.brass,0,0,.047,.398,.076).rotation.x=0;
    ring(finish,gold,0,0,.111,.358,.025).rotation.x=0;
    halo(finish,0xffaa29,1.263).material.opacity=.749;
    const badge=new T.Shape();
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5,d=j%2?.089:.197;
      badge[j?"lineTo":"moveTo"](Math.sin(a)*d,Math.cos(a)*d);
    }
    const star=new T.ExtrudeGeometry(badge,{depth:.06,bevelSize:.018,bevelThickness:.014,bevelSegments:1});
    const stars=[0,1].map(()=>mesh(main,gold,star));
    const jet=group(main);
    for(const d of [-1,1]){
      const points=[[0,.569,0],[d*.452,-.391,.117],[d*.056,-.269,0],[0,-.38,-.226],[d*.394,-.34,.127]];
      k.triangles(jet,mat(d<0?0xf4fff9:0xd1e6ff,.039,.357,{side:T.DoubleSide}),points,[[0,1,2]]);
      k.triangles(jet,mat(0x4775af,.071,.317,{side:T.DoubleSide}),points,[[0,2,3]]);
      k.triangles(jet,mat(0xff321b,.071,.42,{side:T.DoubleSide}),points,[[0,1,4]]);
      k.rod(jet,m.ruby,points[0],points[1],.018);
    }
    let width=7.89,height=17.074;
    function draw(s,t){
      const idle=s.mode==="menu";
      width=Math.max(7.89,k.camera.aspect*9.78);
      height=width/k.camera.aspect;
      if(idle)k.look(v(2.672,-3.513,k.portrait?15.297:7.767),v(),-.114,46);
      else k.look(v(0,0,height/1.06342),v());
      cloud.position.x=.578*Math.sin(t*.321);
      cells.forEach(({root,stroke,body,pointer,boulder,marker},j)=>{
        const d=s.grid[j];root.visible=d!=null;
        if(!root.visible)return;
        const [x,y]=xy(s,j);
        root.position.set(x,y,0);
        boulder.visible=marker.visible=d===-1;
        pointer.visible=d>=0&&d!==4;
        body.material=d<0?dark:j===s.start?m.ruby:(j+Math.floor(j/s.cols))%2?blue:sea;
        stroke.material=j===s.cursor?gold:m.brass;
        pointer.rotation.z=-d*Math.PI/2+(k.reduced?0:s.spin===j?1.571*(s.flash/.223)**2:0);
        if(s.cursor===j)cursor.position.set(x,y,.092);
        if(d===4)finish.position.set(x,y,.06);
      });
      stars.forEach((star,j)=>{
        const [x,y]=xy(s,s.stars[j]);
        star.visible=!(s.saved&(1<<j));
        star.position.set(x+.303,y+.257,.237);star.rotation.z=.175*Math.sin(3*t);
      });
      const a=xy(s,s.from),b=xy(s,s.to),f=s.flying?s.u:0;
      const ready=!s.flying&&!s.landed&&!s.cooldown;
      const x=lerp(a[0],b[0],f),y=lerp(a[1],b[1],f);
      if(idle){
        jet.position.set(.47,-.571,2.342);jet.scale.setScalar(k.portrait?2.736:2.415);
        jet.rotation.set(.147,.336,-.95+.046*Math.sin(t*2));
      }else{
        jet.position.set(x-(ready?.222:0),y+(ready?.381:0),.393+.276*Math.sin(f*Math.PI));
        jet.scale.setScalar(ready?.569:.879);
        const yaw=s.flying?Math.atan2(a[0]-b[0],b[1]-a[1]):-Math.PI*s.grid[s.from]/2;
        jet.rotation.set(.169*Math.cos(f*6.28),.337*Math.sin(f*6.28),yaw,"ZXY");
        if(s.impact)k.burst(s,jet.position,.304);
      }
    }
    draw.cursor=(x,y)=>[.5+(x-.5)*7.89/width,.5+(y-.5)*17.074/height];
    draw.pick=(x,y)=>[(x-.5)*width,(.5-y)*height];
    return draw;
  }
  flat.cursor=(x,y)=>[(x-.5)*7.89,(.5-y)*17.074];
  function flat(c,s){
    c.font=".651px system-ui";c.textAlign="center";
    s.grid.forEach((d,j)=>{
      const [x,y]=xy(s,j);
      c.fillStyle=j===s.cursor?"#903b1d":"#113b53";c.fillRect(x-.456,-y-.456,.912,.912);
      c.fillStyle="#fff2a3";c.fillText(d<0?"◆":"↑→↓←◎"[d],x,.184-y);
    });
    const [x,y]=xy(s,s.from);
    c.fillStyle="#ff812f";c.fillRect(x-.379,-y-.421,.232,.232);
  }
  return {init,step,event,hud,xy,build,flat,limit:105,pickFlat:(x,y)=>[x,y],choices:["출발"],shadows:6,
    summary:s=>"별 "+s.starsTotal+" / 6 · 충돌 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
