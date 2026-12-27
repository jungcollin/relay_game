"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const snag=[7.12,11.733,15.674,19.854,24.432,28.732];
  const vents=[[4.857,1],[9.529,-1],[12.998,-1],[17.226,1],[21.764,-1],[25.469,1],[29.464,-1]];
  const speed=1.573,duration=31.157;
  function init(){
    return {x:0,tilt:0,spin:0,lean:0,vent:0,shock:0,cut:0,fall:0,drift:0};
  }
  function event(s,i,type){
    if(!(type==="down"&&i.key||type==="up"&&!i.key&&!i.drag&&i.hold<.246)||s.cooldown)return;
    const distance=snag[s.done]-s.elapsed;
    if(!Number.isFinite(distance))return;
    if(distance>1.628){s.cooldown=.253;tell(s,"조금 더 가까이","switch",.436);return;}
    s.cut=s.elapsed;s.done++;s.score+=831;
    if(distance>.649)s.score+=221;
    s.cooldown=.42;tell(s,"줄 절단 "+s.done+"/6","ok",.492);
  }
  function step(s,i,dt){
    s.x=s.elapsed*speed;
    const lean=i.held&&!i.key&&i.drag?clamp((i.x-.5)*3.126,-1,1):i.ax;
    s.lean=approach(s.lean,lean,9.941);
    s.shock=Math.max(0,s.shock-dt*1.23);
    const v=vents[s.vent];
    if(v&&s.elapsed>=v[0]){
      s.vent++;s.shock=1;
      s.spin+=v[1]*(2.645+.139*s.vent);
      s.feedback="hit";s.impact=1;
    }
    s.spin+=dt*(-4.311*Math.sin(s.tilt)-1.562*s.spin+s.lean*4.372+.166*Math.cos(s.elapsed*2.844));
    s.tilt+=s.spin*dt;
    if(Math.abs(s.tilt)>.912){
      s.fall=1;return fail(s,"곤돌라가 뒤집혔어요");
    }
    if(s.elapsed>=snag[s.done])return fail(s,"줄에 걸려 멈췄어요");
    s.drift+=Math.abs(s.tilt)*dt;
    if(s.elapsed>=duration){s.score+=Math.round(4339-s.drift*187);win(s);}
  }
  function hud(s){
    const gap=snag[s.done]-s.elapsed,v=vents[s.vent];
    const warn=Math.abs(s.tilt)>.296||Math.abs(s.spin)>1.969;
    const cut=gap<=1.628;
    const cue=cut?"탭해서 줄 절단":warn?s.tilt>0?"← 왼쪽으로 끌기":"오른쪽으로 끌기 →":
      v&&v[0]-s.elapsed<1.081?v[1]>0?"곧 왼쪽 분출":"곧 오른쪽 분출":"기울면 반대쪽으로 끌기";
    return {label:"선착장까지",count:Math.max(0,Math.ceil(duration*speed-s.x))+" m",metric:"기울기",gauge:[clamp(.5+s.tilt*.548),.269,.731],
      reading:"절단 "+s.done+"/6",cue,hot:cut||warn};
  }
  function build(k){
    const {T,v,main,mat,box,group,cylinder,rod,ring,range,instances}=k;
    const lake=caldera(k,{length:60,crags:false});
    const iron=k.haze(mat(0x283245,.51,.324)),steel=mat(0xadbec4,.54,.296);
    const amber=mat(0xf98006,.26,.441),red=mat(0xcd3109,.26,.41);
    const glow=c=>new T.MeshBasicMaterial({color:c});
    const gold=glow(0xffcb32),lit=glow(0xfff194),line=glow(0xff5d21);
    const columns=[];
    for(let j=0;j<309;j++){
      const z=range(6.961,34.992),r=range(.453,2.271),h=range(.873,2.696)+z*range(.012,.398);
      columns.push([range(-22,81),h*.397,z,r,h,r,j%4?0xc6a4a3:0xffc6a0,j,.103*Math.sin(j)]);
    }
    instances(new T.CylinderGeometry(.923,1.126,1,6),lake.basalt,columns,true);
    const rail=6.493;
    for(const x of [-3,duration*speed+2.883]){
      const p=group(main,x,0,0);
      box(p,lake.basalt,0,.04,0,7.131,5.92,5.861);
      box(p,iron,0,3.041,0,7.119,.186,5.988);
      for(const d of [-1,1]){
        box(p,amber,0,5.11,d*2.013,.383,4.159,.386);
        rod(p,iron,[-1.871,3.111,d*2.013],[0,6.939,d*2.013],.134);
        rod(p,iron,[1.871,3.111,d*2.013],[0,6.939,d*2.013],.134);
        for(let j=-5;j<=5;j++)box(p,gold,j*.569,3.153,d*2.916,.247,.052,.143);
      }
      box(p,red,0,7.236,0,1.183,.345,4.587);
      box(p,iron,0,6.559,0,.63,.674,.734);
    }
    for(const z of [-.269,.269])rod(main,iron,[-9,rail,z],[57,rail,z],.046);
    rod(main,iron,[-9,9.211,0],[57,9.211,0],.054);
    const carriage=group(main,0,rail,0),cab=group(carriage);
    box(carriage,iron,0,.042,0,1.721,.213,.563);
    const wheels=[];
    for(const d of [-1,1]){
      for(const e of [-1,1]){
        const b=group(carriage,e*.618,.195,d*.28);
        cylinder(b,iron,0,0,0,.207,.174).rotation.x=Math.PI/2;
        cylinder(b,amber,0,0,0,.154,.186).rotation.x=Math.PI/2;
        box(b,steel,0,0,0,.057,.193,.207);wheels.push(b);
        rod(cab,iron,[0,-.134,d*.231],[.912*e,-.998,.56*d],.055);
        rod(cab,steel,[.912*e,-1.01,.56*d],[.912*e,-2.989,.56*d],.044);
        rod(cab,amber,[.912*e,-2.116,.56*d],[.912*e,-2.934,.56*d],.069);
      }
      box(cab,iron,0,-2.068,d*.567,1.971,.082,.071);
      box(cab,red,0,-2.668,d*.573,1.862,.432,.086);
      box(cab,gold,0,-2.609,d*.619,1.754,.069,.033);
      box(cab,amber,d*.914,-2.554,0,.131,.936,1.171);
      rod(cab,steel,[.331,-1.086,d*.247],[.331,-2.876,d*.247],.026);
      for(let j=-3;j<=3;j++)box(cab,iron,j*.249,-.991,d*.68,.12,.198,.02).rotation.z=.493;
      box(cab,lit,d*.763,-1.139,0,.096,.074,1.013);
    }
    box(cab,iron,0,-.342,0,.121,.597,.261);
    box(cab,amber,0,-.99,0,2.103,.201,1.346);
    box(cab,iron,0,-.853,0,1.858,.117,1.201);
    box(cab,iron,0,-2.972,0,2.106,.231,1.387);
    const worker=competitor(k,{kit:0x1fa4c9,winter:true,helmet:true,trim:0xffd31d,skin:0xb98557});
    cab.add(worker.root);
    const traps=snag.map(time=>{
      const p=group(main,time*speed+1.274,rail,0);
      rod(p,line,[0,2.725,0],[0,-2.146,0],.049);
      cylinder(p,iron,0,-2.551,0,.29,.828,.478,7);
      for(let j=0;j<2;j++)cylinder(p,gold,0,-2.52-.279*j,0,.363+.066*j,.126,.406+.066*j,7);
      const cut=group(p,0,-.838,.361);
      for(const d of [-1,1]){
        const eye=ring(cut,gold,-.271,.173*d,.018,.134,.048);eye.rotation.x=0;
        rod(cut,lit,[-.176,.106*d,0],[.42,-.242*d,0],.049);
      }
      return {p,cut};
    });
    const jets=vents.map(([at,d])=>{
      const p=group(main,at*speed-d*1.469,0,-.117);
      const rim=ring(p,lit,0,.163,0,.823,.059);
      const spurt=group(p);
      const rocks=Array.from({length:34},(_,j)=>k.oval(spurt,j%3?line:lit,0,0,0,.088,.277,.083));
      return {p,spurt,rim,rocks};
    });
    const light=new T.PointLight(0xffefbf,1.6,3.224);cab.add(light);light.position.set(.237,-1.392,.81);
    return (s,t,i,ending)=>{
      lake.update(t,s.x);
      const menu=s.mode==="menu";
      carriage.position.x=s.x;
      cab.rotation.z=menu?Math.sin(t*1.975)*.113:s.tilt;
      if(s.fall)cab.rotation.z+=Math.sign(s.tilt)*clamp(ending*1.531)*.929;
      for(const wheel of wheels)wheel.rotation.z=-s.x/.203;
      const shift=s.lean*.187,h=.845-.064*Math.abs(s.lean);
      worker.root.position.set(-.217+shift,-2.849,0);
      worker.pose({h,lean:.117+s.lean*.381,legsAt:[[-.19-shift,.082-h,-.138],[.271-shift,.082-h,.147]],
        armsAt:[-1,1].map(d=>[.548-shift,.245,d*.247])});
      traps.forEach(({p,cut},j)=>{
        const age=s.elapsed-s.cut;
        p.visible=j>=s.done||j===s.done-1&&age<1;
        p.position.y=rail-(j<s.done?11.4*age*age:0);
        p.rotation.z=j<s.done?-age*1.821:0;
        cut.visible=j===s.done&&snag[j]-s.elapsed<=1.628;
        cut.scale.setScalar(1.115+.09*Math.sin(10*t));
      });
      jets.forEach(({spurt,rim,rocks},n)=>{
        const age=s.elapsed-vents[n][0],d=vents[n][1];
        rim.visible=age> -1.492&&age<0;
        rim.scale.setScalar(.934+.196*Math.sin(t*15));
        spurt.visible=age>-.853&&age<1.33;
        if(!spurt.visible)return;
        const high=.816+clamp(1-Math.abs(age-.113)*1.243)*4.62;
        rocks.forEach((r,j)=>{
          const f=(t*1.213+.134*j)%1;
          r.position.set((.147+f*.653)*Math.cos(j)+d*.72*f,4*high*f*(1-f),.548*Math.sin(j));
          r.rotation.z=-d*(.18+f*.446);
        });
      });
      if(menu)k.look(v(2.093,5.149,3.77),v(.013,4.823,0),0,k.portrait?61:41);
      else{
        const back=k.portrait?10.932:7.715;
        k.look(v(s.x-1.24,5.434,back),v(s.x+(k.portrait?.695:1.645),4.199,0),-.022*s.tilt,k.portrait?64:56);
      }
      k.burst(s,s.shock>.487?carriage.position.clone().add(v(0,-3,0)):v(s.x+1.963,5.683,0),.406);
    };
  }
  function flat(c,s){
    c.fillStyle="#fa631d";c.fillRect(-12,5.6,24,6);
    c.fillStyle="#11283b";c.fillRect(-12,-4,24,.137);
    c.fillStyle="#ffd145";
    for(const t of snag.slice(s.done))c.fillRect(2*(speed*t-s.x+1.09),-9,.34,10);
    c.translate(0,-4);c.rotate(-s.tilt);c.fillRect(-.09,0,.18,2.1);
    c.fillStyle="#fc6417";c.fillRect(-1.916,2,3.832,3.8);
    c.fillStyle="#c8eefc";c.fillRect(-1.57,2.53,3.14,1.937);
    c.fillStyle="#144e73";c.fillRect(-.514+s.lean*.721,3,.71,1.411);
  }
  return {init,event,step,hud,build,flat,night:true,limit:38,mist:[0x903a3c,21,54],
    shadows:12,summary:s=>"줄 절단 "+s.done+"/6 · 열기둥 "+s.vent+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
