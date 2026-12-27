"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const mazes=[
    ["###########","#S........#","#.#####.#.#","#.........#","#.#.#..####","#...#.....#","#...####..#","#.#.#.....#","#.#.#.##..#","#.....#..G#","###########"],
    ["###########","#S#.....#.#","#.###.#.#.#","#...#.#...#","##O.O.#####","#.#.#.....#","#...###.#.#","#.#...#.#.#","#.#.#..##.#","#........G#","###########"],
    ["###########","#S#.......#","#.#.###.#.#","#.#O#...#.#","#.#.#O#.#.#","#...#...#.#","#.#..##.#.#","#.......#.#","#.##.##.#.#","#...O...#G#","###########"]
  ];
  const radius=.296;
  function init(){return {x:1,z:1,u:0,v:0,vx:0,vz:0,sinking:0,stage:0};}
  function resolve(s,x,z){
    const dx=s.x-clamp(s.x,x-.5,x+.5),dz=s.z-clamp(s.z,z-.5,z+.5);
    const d=Math.hypot(dx,dz);
    if(d>=radius||!d)return;
    const nx=dx/d,nz=dz/d;
    s.x+=nx*(radius-d);s.z+=nz*(radius-d);
    const impact=Math.min(0,s.vx*nx+s.vz*nz);
    if(impact< -2.69){s.feedback="switch";s.miss++;}
    s.vx-=nx*impact*1.21;s.vz-=nz*impact*1.21;
  }
  function step(s,i,dt){
    if(s.sinking){
      s.sinking+=dt;
      if(s.sinking>.572)fail(s,"빨간 구멍에 빠졌어요");
      return;
    }
    if(s.cooldown)return;
    if(s.done!==s.stage)Object.assign(s,init(),{stage:s.done});
    const x=i.drag?clamp((i.x-i.startX)*6.491,-1,1):i.ax;
    const z=i.drag?clamp((i.y-i.startY)*10.594,-1,1):i.ay;
    const damping=x||z?2.544:6.726;
    s.u=approach(s.u,x,12.495);s.v=approach(s.v,z,12.495);
    s.vx+=dt*(16.377*s.u-damping*s.vx);
    s.vz+=dt*(16.377*s.v-damping*s.vz);
    s.x+=dt*s.vx;s.z+=dt*s.vz;
    const maze=mazes[s.stage];
    const col=Math.round(s.x),row=Math.round(s.z);
    for(let j=row-1;j<=row+1;j++)for(let k=col-1;k<=col+1;k++){
      if(maze[j]?.[k]==="#")resolve(s,k,j);
    }
    if(maze[row][col]==="O"&&Math.hypot(s.x-col,s.z-row)<.362){
      s.sinking=dt;s.feedback="miss";return;
    }
    if(Math.hypot(9-s.x,9-s.z)<.382){
      s.done++;s.score+=1000;s.cooldown=.856;tell(s,"미로 탈출 +1000","hit",.781);
      if(s.done===3){s.score+=Math.round((55-s.elapsed)*37);win(s);}
    }
  }
  function hud(s){
    const speed=Math.hypot(s.vx,s.vz);
    return {label:"탈출",count:s.done+" / 3",metric:"구슬 속도",reading:speed.toFixed(1)+" 칸/s",
      gauge:[speed/7],hot:speed>5.657,cue:s.sinking?"낙하":s.stage?"빨간 구멍을 피하세요":"초록 깃발 쪽으로 끌어 기울이세요"};
  }
  function build(k){
    const {T,m,group,mat,box,ring,cylinder,oval,v,camera}=k;
    const root=group(),stone=masonry(k);
    const decks=[m.walnut,stone(0xaecad3),mat(0x176052,.379,.334)];
    const paving=[stone(0xffdf9f),m.enamel,stone(0xacceaa)];
    const mint=new T.MeshBasicMaterial({color:0x50ffaf}),rim=new T.MeshBasicMaterial({color:0xff3d1d});
    const goal=group(root,4,0,4);
    cylinder(goal,m.enamel,0,.032,0,.426,.055);
    ring(goal,mint,0,.09,0,.364,.074);
    cylinder(goal,m.brass,-.278,.481,0,.037,.974);
    const flag=box(goal,mint,.022,.822,0,.58,.356,.037);
    const ball=group(root),polished=mat(0xe61d2a,.36,.182);
    oval(ball,polished,0,0,0,radius);
    ring(ball,m.cream,0,0,0,radius*.942,.03);
    ring(ball,m.brass,0,0,0,radius*.955,.018).rotation.x=0;
    const shade=k.contact(root,0,.053,0,1.021,1.016);
    const sets=mazes.map((maze,j)=>{
      const board=group(root),edge=decks[j];
      box(board,edge,0,-.952,0,11.47,.4,11.47,.157);
      box(board,m.brass,0,-.634,0,11.42,.274,11.42,.097);
      const surface=new T.Shape();
      surface.moveTo(-5.62,-5.62);surface.lineTo(5.62,-5.62);surface.lineTo(5.62,5.62);surface.lineTo(-5.62,5.62);surface.closePath();
      maze.forEach((row,n)=>{
        for(let i=0;i<row.length;i++){
          const z=n-5,x=i-5;
          if(row[i]==="#"){
            let end=i;
            while(row[end+1]==="#")end++;
            box(board,edge,(x+end-5)*.5,.265,z,end-i+.986,.552,.986,.056);
            i=end;
          }else if(row[i]==="O"){
            const circle=new T.Path();circle.absarc(x,-z,.398,0,2*Math.PI,false);surface.holes.push(circle);
            cylinder(board,m.coal,x,-.447,z,.411,.134);
            ring(board,rim,x,.033,z,.396,.046);
          }
        }
      });
      const top=k.mesh(board,paving[j],new T.ExtrudeGeometry(surface,{depth:.486,bevelEnabled:false}),0,-.476,0);
      top.rotation.x=-Math.PI/2;
      for(const d of [-1,1]){
        box(board,m.brass,5.521*d,.052,0,.115,.698,11.16,.043);
        box(board,m.brass,0,.052,5.521*d,11.16,.698,.115,.043);
        for(const e of [-1,1])cylinder(board,m.brass,5*d,.569,5*e,.21,.059,.21,6);
      }
      return board;
    });
    const spin=new T.Quaternion(),axis=v();
    let last=-1,prevX=0,prevZ=0;
    return (s,t)=>{
      const menu=s.mode==="menu",fade=menu&&!k.reduced?Math.sin(t*.724):0;
      sets.forEach((b,j)=>b.visible=j===s.stage);
      root.rotation.set(.227*s.v+fade*.084,menu?.219:0,-s.u*.228+fade*.081);
      if(!k.reduced&&s.cooldown)root.rotation.y=Math.sin(s.cooldown/.856*Math.PI)*.508;
      const sink=clamp(s.sinking*4),x=lerp(s.x,Math.round(s.x),sink),z=lerp(s.z,Math.round(s.z),sink);
      if(last!==s.stage||s.elapsed<.016)ball.quaternion.identity();
      else{
        axis.set(z-prevZ,0,prevX-x);
        const angle=axis.length()/radius;
        if(angle)ball.quaternion.premultiply(spin.setFromAxisAngle(axis.normalize(),angle));
      }
      last=s.stage;prevX=x;prevZ=z;
      ball.position.set(x-5,radius+.016-sink*sink*.536,z-5);
      ball.scale.setScalar(1-.65*sink);
      shade.position.set(x-5,.043,z-5);
      shade.visible=!s.sinking;
      flag.rotation.x=1.259;
      const h=menu?Math.max(17.665,16.11/camera.aspect):Math.max(18.369,13.222/camera.aspect);
      const pitch=menu?.459:.217;
      k.look(v(0,Math.cos(pitch)*h*.941,Math.sin(pitch)*h*.941),v());
      k.burst(s,v(4,.277,4),.72);
    };
  }
  function flat(c,s){
    c.translate(-5,-5);
    mazes[s.stage].forEach((row,z)=>[...row].forEach((tile,x)=>{
      c.fillStyle=tile==="#"?"#483b30":tile==="O"?"#fa5130":tile==="G"?"#41ffa6":"#edcb94";
      c.fillRect(x-.5,z-.5,1.01,1.01);
    }));
    c.beginPath();c.arc(s.x,s.z,radius,0,Math.PI*2);c.fillStyle="#507cff";c.fill();
  }
  return {init,step,hud,build,flat,limit:55,shadows:8,
    summary:s=>"미로 "+s.done+"개 탈출 · 강한 충돌 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
