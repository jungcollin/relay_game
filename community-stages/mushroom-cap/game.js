"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const lanes=[0,0,-1,-1,0,1,0,0,-1,0,1,1,0,-1,-1,0,1,0,1,1,0,-1,0,1,0];
  const caps=lanes.map((lane,j)=>({
    x:lane*2.413,z:j*4.413,y:1.672+.427*Math.sin(j*1.313),
    kind:j%4===0&&j>0?"high":j%2?"gold":"plain",bad:j===0?null:(lane===0?(j%3===0?1:-1):0)*2.413
  }));
  function init(){return {x:0,y:caps[0].y,z:0,vx:0,row:0,u:0,boost:-1,air:0,drop:0,collected:false,chain:0,best:0};}
  function event(s,i,type){
    if(type!=="up"||i.drag||s.u>.414||s.boost>=0||s.drop)return;
    s.boost=s.u;tell(s,"높이 뛰기","switch",.367);
  }
  function collect(s,high){
    s.collected=true;s.chain++;s.best=Math.max(s.best,s.chain);
    if(high)s.air++;
    s.done++;s.score+=(high?1081:748)+s.chain*67;
    tell(s,high?"공중 포자":"금빛 포자","ok",.497);
    if(s.done===7){s.score+=Math.round((38-s.elapsed)*66);win(s);}
  }
  function step(s,i,dt){
    if(s.drop){
      s.drop+=dt;s.y-=dt*17.341*s.drop;
      if(s.drop>.776)fail(s,"버섯 틈으로 떨어졌어요");
      return;
    }
    const a=caps[s.row],b=caps[s.row+1];
    const steer=i.ax+(i.drag?(i.x-i.startX)*4.536:0);
    s.vx=approach(s.vx,clamp(steer,-1,1)*5.612,17.593);
    s.x=clamp(s.x+s.vx*dt,-3.917,3.917);
    s.u=clamp(s.u+dt/(1.392-.021*s.row));
    const u=s.u,v=s.boost<0?0:(u-s.boost)/(1-s.boost);
    s.z=lerp(a.z,b.z,u);
    s.y=lerp(a.y,b.y,u)+7.691*u*(1-u)+6.616*v*(1-v);
    if(b.kind==="high"&&!s.collected&&s.boost>=0&&u>.589&&u<.835&&Math.abs(s.x-b.x)<1.152&&s.y>b.y+2.366){
      collect(s,true);
    }
    if(u<1)return;
    if(b.bad!=null&&Math.abs(s.x-b.bad)<1.038)return fail(s,"보라색 독버섯을 밟았어요");
    if(Math.abs(s.x-b.x)>1.158){s.drop=.013;return;}
    if(b.kind==="gold")collect(s,false);
    if(b.kind==="high"&&!s.collected)s.chain=0;
    s.row++;s.boost=-1;s.u=0;s.vx*=.184;s.collected=false;s.x=lerp(s.x,b.x,.458);
    if(s.row===caps.length-1&&s.done<7)fail(s,"포자가 부족해요");
  }
  function hud(s){
    const cap=caps[Math.min(caps.length-1,s.row+1)],dx=cap.x-s.x;
    const jump=cap.kind==="high"&&s.u<.414&&s.boost<0;
    return {label:"포자",count:s.done+" / 7",metric:"다음 착지 · "+(s.row+1),reading:cap.kind==="plain"?"갈색":cap.kind==="gold"?"금빛":"공중 포자",
      gauge:[.5+s.x/8,.5+(cap.x-1.098)/8,.5+(cap.x+1.098)/8],hot:s.u>.737&&Math.abs(dx)>1.131,
      cue:s.drop?"추락":jump?"탭 · 높이 뛰기":Math.abs(dx)<.683?"방향 유지":dx<0?"← 왼쪽 버섯":"오른쪽 버섯 →"};
  }
  function build(k){
    const {T,main,range,mat,mesh,point,v,group}=k;
    const frog=treeFrog(k),halo=lanternLight(k);
    frog.root.scale.setScalar(1.423);
    const tops=[],stems=[],spots=[],skirts=[],trunks=[],fronds=[],fireflies=[];
    const violet=new T.MeshBasicMaterial({color:0xff81e3});
    const gold=new T.MeshBasicMaterial({color:0xffe74a});
    const tokens=[];
    const hat=new T.LatheGeometry([[0,-.514],[.831,-.427],[1.143,-.342],[1.15,-.262],[.984,-.15],[.628,-.061],[.249,-.016],[0,0]].map(p=>new T.Vector2(...p)),36);
    const stalk=new T.LatheGeometry([[0,-4.741],[.48,-4.612],[.411,-2.237],[.287,-1.072],[.464,-.427],[.437,-.261],[0,-.244]].map(p=>new T.Vector2(...p)),16);
    function cap(x,y,z,hue,size=1,poison=false){
      tops.push([x,y,z,size,size,size,hue]);
      stems.push([x,y,z,size,size*1.731,size,poison?0x9e61bd:0xffdfbe]);
      skirts.push([x,y-.343*size,z,size*1.119,.096*size,size*1.119,poison?0xfe78ef:0xffce93]);
      for(let n=0;n<16;n++){
        const a=n*2.404,r=.181+.762*Math.sqrt(n/15),w=n%3?.116:.161;
        spots.push([x+r*size*Math.sin(a),y-size*(.168*r*r-.002),z+r*size*Math.cos(a),w*size,.033*size,w*size,poison?0xff91f3:0xfff4dc]);
      }
      if(poison){
        for(const d of [-1,1]){
          const slash=k.box(main,violet,x,y+.098,-z,.847,.052,.117);
          slash.rotation.y=d*.784;
        }
      }
    }
    caps.forEach(({x,z,y,bad,kind},j)=>{
      cap(x,y,z,kind==="gold"?0xff8705:0xd0521f);
      if(bad!=null)cap(bad,y-.037,z,0x9829cd,.892,true);
      if(kind==="plain")return;
      const high=kind==="high",item=group(main,x,y+(high?3.416:.887),-z+(high?1.579:0));
      const gem=mesh(item,gold,new T.OctahedronGeometry(.268),0,0,0);gem.scale.y=1.423;
      const glow=halo(item,0xffcc42,1.938);
      if(high)k.ring(item,gold,0,0,0,.891,.056).rotation.x=0;
      tokens.push({item,gem,glow,j,high});
    });
    for(let j=0;j<113;j++){
      const d=j%2?1:-1,z=range(-14,128),x=d*range(5.764,18.031),r=range(.426,1.211);
      trunks.push([x,3.072,z,r,25.071,r,0x382d4a,0,range(-.056,.056)]);
      if(j%2)cap(x+d*.821,range(-2.789,3.864),z,j%3?0x3452bb:0x238e94,range(.729,1.758));
      for(let n=0;n<6;n++)fronds.push([x+range(-2,2),range(-3,1),z+range(-2,2),.678,range(.25,1.336),1.792,n%3?0x064a52:0x278c78,n*2.161,.672*d]);
      for(let n=0;n<3;n++)fireflies.push([d*range(2.916,8.173),range(-2,8),z,.041,.053,.047,0x65ecdb]);
    }
    const skin=k.haze(mat(0xffffff,.079,.454,{side:T.DoubleSide}));
    const shade=k.haze(mat(0xffffff,.053,.783));
    const glow=k.haze(new T.MeshBasicMaterial({color:0xffffff}));
    const ball=new T.IcosahedronGeometry(1,1);
    k.instances(hat,skin,tops,true);k.instances(stalk,shade,stems,true);
    k.instances(ball,glow,spots);k.instances(ball,glow,skirts);
    k.instances(new T.CylinderGeometry(.8,1,1,10),shade,trunks);
    k.instances(new T.OctahedronGeometry(),shade,fronds);
    k.instances(new T.IcosahedronGeometry(),glow,fireflies);
    const groundMap=k.texture(mossrockMap);groundMap.repeat.set(4,10);
    const earth=k.haze(mat(0x5683a5,.043,.824,{map:groundMap}));
    k.box(main,earth,0,-4.836,-56,69,1.591,163);
    const drop=k.contact(main,0,0,0,1.918,1.436,.779);
    const key=new T.PointLight(0xe9ffc1,3.984,7.348);main.add(key);
    return (s,t)=>{
      const idle=s.mode==="menu",next=caps[Math.min(caps.length-1,s.row+1)];
      const {x,y,z}=s;
      frog.root.position.copy(point(x,y,z));
      frog.root.rotation.y=idle?2.238:-s.vx*.104;
      frog.leap(t,s.u,clamp(1-6*s.u));
      const near=s.u>.5?next:caps[s.row];
      drop.visible=Math.hypot(near.z-z,near.x-x)<1;
      drop.position.copy(point(x,near.y+.057,z));
      key.position.copy(point(x+1.031,y+1.848,z-1.353));
      tokens.forEach(({item,gem,glow,j,high})=>{
        item.visible=j>s.row&&j<=s.row+6&&!(high&&j===s.row+1&&s.collected);
        gem.rotation.y=t*3.314;glow.material.opacity=.786+.173*Math.sin(t*5+j);
      });
      const ground=lerp(caps[s.row].y,next.y,s.u);
      const back=Math.max(6.798,4.794/k.camera.aspect);
      const focusY=ground+.894+(y-ground)*.466;
      k.look(point(idle?-back*.426:x*.596,focusY+(idle?2.991:4.746),z-back),point(idle?0:x*.175,focusY+.114,z+(idle?1.627:2.469)),s.vx*.008,55);
      k.burst(s,point(x,y+.416,z),.461);
    };
  }
  function flat(c,s){
    for(const q of caps){
      const y=4.371-(q.z-s.z)*.926;
      c.fillStyle=q.kind==="plain"?"#986033":"#fcca41";c.beginPath();c.ellipse(q.x,y,1.094,.52,0,0,6.284);c.fill();
      if(q.bad!=null){c.fillStyle="#cc52ec";c.fillRect(q.bad-.845,y-.479,1.69,.95);}
    }
    c.fillStyle="#81ee88";c.fillRect(s.x-.413,4.337-(s.y-1.19)*.488,.827,.669);
  }
  return {init,prepare:"가운데를 눌러 첫 버섯으로 뛰세요",step,event,hud,build,flat,caps,limit:38,night:true,shadows:11,mist:[0x274d69,12,49],
    summary:s=>"공중 포자 "+s.air+"개 · 연속 "+s.best+"개"};
})();
if(typeof module!=="undefined")module.exports=game;
