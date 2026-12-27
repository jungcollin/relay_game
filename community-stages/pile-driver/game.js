"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const piles=[[0,0],[1.35,5.117],[-.814,10.378],[.93,15.127],[-1.437,20.313]];
  const fall=.508;
  function init(){
    return {x:-.92,z:-2.179,vx:0,vz:0,list:0,spin:0,depth:0,hammer:0,hoist:0,head:0,strikes:0,hits:0,
      wake:0,boat:0,px:-.92,pz:-2.179,error:2.365,cap:.843,dx:.92,dz:2.179};
  }
  function event(s,i,type){
    if(s.hammer||s.hoist)return;
    if(type==="down"&&i.key||type==="up"&&!i.key&&!i.drag&&i.hold<.243){
      if(!s.strikes&&!s.warned&&s.error>s.cap){
        s.warned=true;
        return tell(s,"먼저 끌어 맞춘 뒤 ‘낙하’가 뜨면 누르세요","switch",1.6);
      }
      s.hammer=fall;s.feedback="switch";
    }
  }
  function step(s,i,dt){
    const n=s.done;
    const t=s.elapsed;
    const horizontal=i.drag?(i.x-i.startX)*5.9:i.ax;
    const power=i.drag?(i.startY-i.y)*7.1:-i.ay;
    const thrust=clamp(horizontal,-1,1);
    s.boat=(t%8.968-4.484)*6.925;
    s.wake=Math.exp(-Math.pow((s.boat-6)*.294,2))*Math.cos(t*2.477);
    const tide=(.216+.102*n)*Math.sin(t*.771)+s.wake*(.666+.159*n);
    const flow=.286+.094*n+.139*Math.sin(t*1.426);
    s.vx=approach(s.vx,thrust*3.182+tide,2.882);
    s.vz=approach(s.vz,clamp(power,-1,1)*3.347-flow,2.637);
    s.x=clamp(s.x+dt*s.vx,-4.625,4.625);s.z=clamp(s.z+dt*s.vz,-4.24,24.457);
    const force=thrust*9.527+s.wake*8.318+Math.sin(t*1.821)*1.961;
    s.spin+=dt*((force-s.list)*5.321-s.spin*3.574);
    s.list+=dt*s.spin;
    if(Math.abs(s.list)>12)return fail(s,"기울기 한계 12도를 넘었어요");
    const [x,z]=piles[n];
    const lead=s.hammer||fall;
    // Integrate the damped velocity with neutral controls for the drop indicator.
    s.px=s.x+tide*lead+(s.vx-tide)*(1-Math.exp(-2.882*lead))/2.882;
    s.pz=s.z-flow*lead+(s.vz+flow)*(1-Math.exp(-2.637*lead))/2.637;
    s.cap=.843-.069*n;s.dx=x-s.px;s.dz=z-s.pz;
    s.error=Math.hypot(s.dx,s.dz);
    if(s.hoist>0){
      s.hoist=Math.max(0,s.hoist-dt);
      s.head=clamp(s.hoist/.872);
    }
    if(!s.hammer)return;
    s.hammer=Math.max(0,s.hammer-dt);
    s.head=(1-s.hammer/fall)**2;
    if(s.hammer)return;
    const gap=Math.hypot(x-s.x,z-s.z);
    s.strikes++;s.spin+=(s.x-x)*18;
    if(gap>s.cap)return fail(s,"해머가 말뚝 머리를 빗나갔어요");
    const center=gap<s.cap*.517;
    s.depth+=center?.613:.411;s.hoist=1.063;
    s.score+=center?779:385;
    if(center)s.hits++;
    if(s.depth>=1){
      s.depth=0;s.done++;
      tell(s,"말뚝 "+s.done+"/5 · 고정","hit",.854);
      if(s.done===5){s.score+=Math.round((48-t)*84);return win(s);}
    }else tell(s,"한 번 더","hit",.525);
  }
  function hud(s){
    const ready=s.error<s.cap-.071;
    const steer=Math.abs(s.dz)>Math.abs(s.dx)?(s.dz>0?"↑ 위로 끌기":"↓ 아래로 끌기"):s.dx>0?"→ 오른쪽으로 끌기":"← 왼쪽으로 끌기";
    const cue=s.hammer?"낙하":s.hoist?"해머 인양":Math.abs(s.list)>8?"선체 균형":ready?"탭 · 낙하":steer+" "+s.error.toFixed(1)+" m";
    return {label:"말뚝",count:s.done+"/5",gauge:[.5+s.list/24,.184,.816],metric:"선체 기울기",
      reading:Math.abs(s.list).toFixed(1)+"°",cue,hot:Math.abs(s.list)>8||ready&&!s.hoist};
  }
  function build(k){
    const {T,group,box,cylinder,rod,ring,m,mat,color,look,point,main}=k;
    const water=swells(k,{hue:0x087288,chop:.137,flow:.427,pace:1.182,gloss:.306});
    const paint=mat(0xed8d10,.24,.368),gray=mat(0x253849,.346,.366),red=mat(0xbd2b16,.236,.396);
    const warm=new T.MeshBasicMaterial({color:color(0xffc813)});
    const green=new T.MeshBasicMaterial({color:color(0x28f9a2)});
    const ivory=new T.MeshBasicMaterial({color:color(0xfffbe8)});
    const hull=group(),tower=group();
    box(hull,red,0,.121,4.915,6.74,1.402,6.743,.173);
    box(hull,gray,0,.641,4.915,6.791,.536,6.774,.106);
    box(hull,m.steel,0,.935,4.915,6.764,.137,6.743);
    const house=wheelhouse(k,hull,-1.768,1,6.508,2.078);
    for(const d of [-1,1]){
      winch(k,hull,d*1.626,1.012,3.633,paint);
      rod(hull,m.coal,[d*1.626,1.613,3.633],[0,6.137,.076],.037);
      railing(k,hull,[[d*3.244,1,1.713],[d*3.244,1,3.32],[d*3.244,1,5.47],[d*3.244,1,8.09]],.74,paint);
      for(let j=0;j<4;j++)ring(hull,m.coal,3.493*d,.621,2.544+1.448*j,.348,.155).rotation.z=Math.PI/2;
      for(let j=0;j<13;j++)box(hull,j%2?m.coal:paint,d*(.137+.254*j),.625,1.496,.169,.475,.056).rotation.z=d*.478;
      box(tower,paint,.854*d,3.66,.718,.174,5.7,.288,.034);
      box(tower,m.steel,.739*d,3.71,.548,.087,5.559,.093);
      rod(tower,gray,[d*.854,1.12,2.863],[d*.854,5.516,.718],.136);
      for(let j=0;j<7;j++)box(tower,m.coal,.85*d,1.366+j*.657,.718,.193,.212,.317);
    }
    box(tower,paint,0,6.428,.33,2.068,.357,1.22,.073);
    box(tower,m.iron,0,1.179,1.694,2.267,.433,2.179,.084);
    cylinder(tower,gray,0,6.701,0,.354,.282).rotation.z=Math.PI/2;
    const head=group();
    cylinder(head,gray,0,.573,0,.52,1.034,.52,20);
    for(const y of [.106,.773])cylinder(head,paint,0,y,0,.537,.134,.537,20);
    cylinder(head,m.steel,0,.019,0,.436,.152);
    cylinder(head,red,0,1.116,0,.358,.16);
    const suspension=cylinder(main,m.coal,0,0,0,.035,1);
    const piles3=piles.map(([x,z],n)=>{
      const p=group(main,x,0,-z);
      const radius=.843-.069*n;
      cylinder(p,red,0,-2,0,radius*.844,4);
      cylinder(p,m.steel,0,-.264,0,radius*.957,.282);
      cylinder(p,gray,0,-.107,0,radius,.207);
      const edge=ring(p,warm,0,.012,0,radius-.049,.052);
      ring(p,ivory,0,.014,0,radius*.417,.031);
      return {p,edge};
    });
    const sight=group();
    const outline=ring(main,new T.MeshBasicMaterial({color:color(0xffc313),depthTest:false,depthWrite:false}),0,0,0,1,.043);
    outline.renderOrder=14;
    const draw=(width,paint)=>{
      ring(sight,paint,0,0,0,.217,width);
      for(let n=0;n<4;n++){
        const arm=group(sight);arm.rotation.y=n*Math.PI/2;
        box(arm,paint,.411,0,0,.259,width*1.491,width*1.884);
      }
    };
    draw(.047,ivory);
    sight.traverse(o=>{
      if(!o.material)return;
      o.material=ivory.clone();o.material.depthTest=false;o.material.depthWrite=false;o.renderOrder=17;
    });
    const spray=sprayEmitter(k,130);
    const swift=buildHull(k,[[-1.473,.639,-.372,.554],[.24,.627,-.318,.556],[1.192,.419,-.217,.696],[1.85,.013,.36,.73]],{color:0xff5f23});
    box(swift,m.cream,0,.821,.307,1.07,.589,1.13,.074);
    box(swift,gray,0,1.031,.262,1.071,.243,1.195,.068);
    const beacons=Array.from({length:14},(_,j)=>markerBuoy(k,j%2?0xe63416:0xffaf14,true));
    return (s,t)=>{
      const a=k.focus;
      const lane=9.134+Math.floor(s.elapsed/8.968)*7.812;
      const travel=s.mode==="menu"?-6.33:s.boat;
      water.water(travel,lane,t,6.8,Math.PI/2,.784,12.32,1.335);
      water.float(swift,travel,lane,Math.PI/2,.063);
      beacons.forEach((b,j)=>water.float(b,(j%2?1:-1)*6.281,Math.floor(j/2)*5.2-4,0,.18));
      const x=s.x,z=s.z;
      water.float(hull,x,z,0,0,2.218,2.661);
      hull.rotation.z=s.list*.017453;
      house.rotation.y=t*.713;
      tower.position.copy(point(x,hull.position.y,z));
      const f=clamp(s.done-(s.hoist>.75&&s.depth===0?1:0),0,4);
      for(const [n,{p,edge}] of piles3.entries()){
        p.position.y=n<s.done?.294-1.5*clamp((z-piles[n][1])*.696):1.346-(n===s.done?.889*s.depth:0);
        edge.material=n<s.done?green:n===s.done?warm:m.iron;
      }
      const cap=piles3[f].p.position.y;
      const height=lerp(4.814+hull.position.y,cap+.049,s.head);
      head.position.copy(point(x,height,z));
      suspension.scale.y=6.536-height-1.1;
      suspension.position.copy(point(x,6.536-suspension.scale.y/2,z));
      sight.position.copy(point(s.px,piles3[Math.min(4,s.done)].p.position.y+.098,s.pz));
      const active=piles3[Math.min(4,s.done)];
      outline.position.copy(active.p.position);outline.position.y+=.012;
      outline.visible=s.mode==="running";outline.scale.setScalar(s.cap-.047);
      sight.visible=s.mode==="running"&&!s.hoist;
      spray(t,x,.31,z,.674,-1,1.568*s.impact);
      const back=k.portrait?6.846:4.913;
      const from=point(x+lerp(.147,9.423,a),lerp(9.368,4.362,a),z+lerp(-back,6.979,a));
      const to=point(x+clamp(s.dx*.43,-1.333,1.333)*(1-a),lerp(1.128,2.747,a),z+lerp(1.445,-1.164,a));
      look(from,to,-s.list*.003,lerp(57,k.portrait?68:51,a));
      k.burst(s,head.position,.57);
    };
  }
  function flat(c,s){
    const [x,z]=piles[Math.min(4,s.done)];
    c.fillStyle="#155c72";c.fillRect(-8,-9,16,18);
    c.lineWidth=.137;
    for(const [a,b,r,col] of [[x,z,s.cap,"#ffd942"],[s.px,s.pz,.219,"white"]]){
      c.strokeStyle=col;c.beginPath();c.arc((a-s.x)*1.59,3-(b-s.z)*1.59,r*1.59,0,Math.PI*2);c.stroke();
    }
  }
  return {init,event,step,hud,build,flat,limit:48,shadows:14,sparks:0xffb124,
    summary:s=>"말뚝 5본 · 정타 "+s.hits+"/"+s.strikes+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
