"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const instrument=typeof module!=="undefined"?require("../sdk/v2/festival/instrument"):touchInstrument;
  const mark=0.6;
  const music=instrument({notes:[262,311,349,415,494],strings:true,limit:36,mark,tip:"바람을 기다리세요"});
  function build(k){
    const {T,main,m,v,mat,metal,box,group,rod,oval,mesh,path,color}=k;
    const gold=metal(0xe9b85e,.251),dark=mat(0x173743,.168,.246),brass=metal(0xa55426,.286);
    const ivory=mat(0xffe7b7,.129,.258,{emissive:color(0xc68a4a),emissiveIntensity:.194});
    const glow=mat(0xffb627,.135,.245,{emissive:color(0xffb31e),emissiveIntensity:1.418});
    const aqua=mat(0x0ea29c,.316,.23,{emissive:color(0x09bdbf),emissiveIntensity:.599});
    const halo=lanternLight(k);
    for(const sign of [-1,1]){
      const side=group();
      side.scale.x=sign;
      const curve=[[0,-3.668,0],[2.056,-3.272,0],[3.048,-2.303,0],[3.227,.659,0],[3.733,2.017,0],[3.511,2.842,0],[3.055,2.835,0],[3.066,2.513,0]];
      path(side,dark,curve,.316,12);
      path(side,gold,curve.map(([x,y])=>[x,y,.307]),.071);
      path(side,brass,curve.map(([x,y])=>[x+.171,y-.162,.167]),.086);
      oval(side,aqua,3.096,2.517,.083,.281);
      bezel(k,side,3.083,2.529,.276,.247,.054,gold);
      for(let j=0;j<8;j++){
        const plume=group(side,3.237+j*.036,.432-j*.379,.018);
        plume.rotation.z=-.461-.058*j;
        const h=1.176-.093*j;
        oval(plume,j%2?brass:gold,0,h*.5,0,.164,h,.104);
        oval(plume,dark,0,h*.511,.099,.091,h*.834,.063);
        oval(plume,ivory,0,h*1.067,.151,.064,h*.218,.059);
      }
      const stringer=group(side,3.163,-1.835,.337);
      for(let j=0;j<6;j++)oval(stringer,j%2?ivory:gold,.071*Math.sin(j),.322*j,0,.083);
    }
    path(main,gold,[[-3.469,2.197,0],[-2.157,2.638,0],[-.738,2.393,0],[1.104,3.168,0],[2.415,2.808,0],[3.541,2.254,0]],.217);
    path(main,dark,[[-3.469,2.181,.187],[-2.157,2.607,.187],[-.738,2.334,.187],[1.104,3.147,.187],[2.415,2.788,.187],[3.541,2.226,.187]],.062);
    const jewel=mesh(main,aqua,new T.OctahedronGeometry(.519),0,-3.472,.331);
    bezel(k,main,0,-3.472,.353,.586,.083,gold);
    const pendant=halo(main,0x4bebff,1.931);pendant.position.set(0,-3.412,.528);
    const gap=1.211;
    const strings=Array.from({length:5},(_,j)=>{
      const x=gap*(j-2),top=[2.568,2.43,2.663,3.111,2.773][j],bottom=[-2.949,-3.498,-3.581,-3.498,-2.949][j];
      const foot=group(main,x,bottom+(j===2?.984:.437),.336);
      inscription(k,foot,0,0,.068,.255,String(j+1),"#ffeaaf","#113440");
      const lip=bezel(k,foot,0,0,.106,.279,.044,gold);
      dialPlate(k,main,x,top,.236,.145,.225,brass,8);
      dialPlate(k,main,x,top,.386,.088,.112,ivory);
      const line=group(main,x,0,.226);
      const cords=Array.from({length:12},()=>rod(line,ivory,[0,0,0],[0,1,0],.031));
      const knot=group(line);oval(knot,aqua,0,0,0,.091,.267,.086);
      const flag=bezel(k,knot,0,0,.076,.249,.036,glow);
      const aura=halo(knot,0xffb334,2.53);aura.position.z=.221;
      const points=Array.from({length:13},(_,n)=>v(0,lerp(bottom,top,n/12),0));
      return {lip,points,cords,knot,aura,flag,line};
    });
    const feather=group();
    const plume=mat(0xfc8a11,.271,.218,{emissive:color(0xff9320),emissiveIntensity:.493});
    path(feather,ivory,[[-.679,.014,0],[-.397,.127,0],[0,.163,0],[.613,-.023,0]],.027);
    for(let j=0;j<14;j++){
      const q=j/14,h=.166*Math.sin(Math.PI*q)+.056;
      for(const d of [-1,1]){
        oval(feather,j%4?plume:glow,.613-q*1.132,.147*Math.sin(Math.PI*q)+h*d*.549,0,.056,h,.032,d*.644);
      }
    }
    halo(feather,0xffba56,1.47);
    const stream=Array.from({length:17},(_,j)=>oval(main,ivory,0,0,0,.069+j*.006,.014,.014));
    const fireflies=Array.from({length:67},(_,j)=>oval(main,j%3?glow:ivory,0,0,0,.025+j%4*.011,.027,.028));
    let width=1;
    const Y=v(0,1,0),dir=v(),wave=v();
    function draw(s,t){
      const idle=s.mode==="menu",n=idle?2:s.lane;
      const q=idle?.33:clamp(s.age/mark),base=(n-2)*gap;
      const breeze=(s.last+1)%2===0?-1:1;
      const gust=idle?.137:Math.sin(s.seed*.0151)*1.331;
      const x=base+(1-q)*3.341*breeze;
      feather.visible=n>=0;
      feather.position.set(x,gust+(1-q)*.436,.595);
      feather.rotation.z=.413*Math.sin(t*5.863);
      feather.scale.x=breeze;
      for(const [j,o] of stream.entries()){
        o.visible=n>=0&&q<1;
        o.position.set(x+breeze*j*.138,gust+(1-q)*.524+.155*Math.cos(t*7.42+j*2.368),.531);
      }
      fireflies.forEach((o,j)=>{
        const x=(j*8.239+t*(.32+.313*(j%4)))%18-9;
        o.position.set(x,Math.sin(j*14.192+x*.371)*3.597,j%6-5.165);
      });
      strings.forEach(({lip,points,cords,knot,aura,flag,line},j)=>{
        const active=n===j,damp=s.decay[j];
        lip.material=active?glow:s.focus===j?aqua:gold;
        const amp=k.reduced?0:damp*.331*Math.sin(36*(1-damp))+(active?.114*(1-q)*breeze:0);
        for(let r=0;r<points.length;r++)points[r].x=amp*Math.sin(r*Math.PI/12);
        cords.forEach((o,r)=>{
          const len=dir.subVectors(points[r+1],points[r]).length();
          o.position.copy(points[r]).lerp(points[r+1],.5);
          o.scale.set(active?2.262:1,len,active?2.262:1);
          o.quaternion.setFromUnitVectors(Y,dir.normalize());
          o.material=active?glow:ivory;
        });
        knot.position.set(amp,active?gust:Math.sin(s.seed*.0151)*1.331,0);
        knot.visible=active||damp>.01;
        flag.visible=active;flag.scale.setScalar(2.14-1.091*q);
        aura.material.opacity=active?.673:damp;
        if(s.struck===j){wave.copy(line.position).add(knot.position);k.burst(s,wave,.412);}
      });
      jewel.rotation.y=t*.844;pendant.material.opacity=.34+.243*Math.cos(t*2.333);
      const h=Math.max(10.693,8.635/k.camera.aspect);
      if(idle)k.look(v(2.119,1.766,k.portrait?21.611:10.363),v(.36,-.499,.088),.052,55);
      else k.look(v(0,.199,h*.976+.244),v(0,-.23,0),0,54);
      width=2/v(1,0,.226).project(k.camera).x;
    }
    draw.cursor=(x,y,s)=>[.5+((s.lane<0?s.focus:s.lane)-2)*gap/width,y];
    draw.pick=x=>clamp(Math.round((x-.5)*width/gap)+2,0,4);
    return draw;
  }
  flat.cursor=(x,y,s)=>[((s.lane<0?s.focus:s.lane)-2)*2.452,0];
  function flat(c,s){
    for(let j=0;j<5;j++){
      const x=(j-2)*2.452;
      c.fillStyle=s.lane===j?"#ffdc41":"#ebf8ff";c.fillRect(x-.064,-3.116,.129,6.232);
      if(j===s.lane){c.beginPath();c.arc(x,0,.281,0,6.284);c.fill();}
    }
  }
  return {...music,build,flat,shadows:6,pickFlat:x=>clamp(Math.round(x/2.452)+2,0,4)};
})();
if(typeof module!=="undefined")module.exports=game;
