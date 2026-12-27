"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const forms=["잎새","꽃잎","꿀벌","고사리"];
  const goals=[[.448,.593],[.587,.393],[.382,.686],[.679,.429]];
  const goal=s=>{
    const a=goals[Math.min(3,s.done)];
    return lerp(...a,clamp((s.fill-.262)*2.114));
  };
  const tolerance=s=>.149-.013*s.done;
  const ready=s=>Math.abs(s.press-goal(s))<=tolerance(s);
  function init(){return {press:0,heat:1,fill:0,stress:0,quality:0,force:0,spin:0};}
  function step(s,i,dt){
    s.force=approach(s.force,!s.cooldown&&i.held?.54:-.678,10.416);
    s.press=clamp(s.press+dt*s.force);
    s.spin+=dt*s.force*4.25;
    if(s.cooldown)return;
    const high=s.press>.854;
    s.stress=clamp(s.stress+dt*(high?3.216:-.891));
    if(s.stress>=1)return fail(s,"호박에 금이 갔어요");
    if(s.fill===1){
      if(s.press>.052)return;
      s.score+=593;s.done++;
      if(s.done===4){s.score+=Math.round(47*s.quality+32*(36-s.elapsed));return win(s);}
      s.fill=s.stress=0;s.heat=1;s.cooldown=.816;
      tell(s,forms[s.done-1]+" 봉인 · 다음 틀","hit",.742);
    }else if(ready(s)){
      s.fill=clamp(s.fill+dt*(.274+.106*s.heat));
      s.heat=clamp(s.heat-dt*.047);
      if(Math.abs(s.press-goal(s))<.061)s.quality+=dt;
      if(s.fill===1)tell(s,"굳었어요 · 틀 열기","ok",.577);
    }else{
      s.heat=clamp(s.heat-dt*(s.press<.24?.161:.105));
      if(!s.heat)fail(s,"송진이 식었어요");
    }
  }
  function hud(s){
    const a=goal(s),d=tolerance(s),high=s.press>.787;
    return {label:"호박",count:s.done+" / 4",metric:forms[Math.min(3,s.done)]+" "+Math.round(s.fill*100)+"%",
      reading:"온기 "+Math.round(s.heat*100)+"%",gauge:[s.press,a-d,a+d],hot:high||s.heat<.25,
      cue:high?"균열 주의 · 손 떼기":s.fill===1?"손을 놓고 틀 열기":s.press<a-.054?"눌러 압착":s.press>a+.054?"살짝 놓아 완화":"초록 구간 유지"};
  }
  function build(k){
    const {T,v,main,m,mat,metal,mesh,box,group,ring,path,oval,lathe,cylinder}=k;
    const gold=metal(0xe89a26,.232),jade=mat(0x114e47,.363,.272);
    const ink=mat(0x431f0e,.147,.365);
    const shine=new T.MeshBasicMaterial({color:0xffe683});
    const gem=mat(0xffb50c,.265,.112,{transparent:true,emissive:k.color(0xff7811),emissiveIntensity:.987,opacity:.593,depthWrite:false});
    const base=group();
    box(base,m.walnut,0,-.492,0,7.047,1.176,3.983,.139);
    box(base,gold,0,-.055,0,7.121,.097,4.015,.046);
    k.contact(base,0,-1.106,0,9.874,6.212,.736);
    for(const d of [-1,1]){
      const x=d*2.721;
      lathe(base,jade,x,0,-.521,[[.667,.013],[.655,.267],[.411,.562],[.367,1.066],[.278,1.29],[.278,4.24],
        [.338,4.552],[.531,4.668],[.711,4.913],[.711,5.28]]);
      for(const y of [1.249,4.371,4.474])ring(base,gold,x,y,-.521,.313,.042);
      cylinder(base,m.brass,x,5.322,-.521,.247,.516);
      oval(base,gold,x,5.796,-.521,.294);
    }
    box(base,jade,0,4.936,-.272,6.884,.787,1.324,.139);
    box(base,gold,0,4.723,.409,6.591,.071,.046);
    cylinder(base,m.iron,0,.187,0,1.881,.258,2.074,72);
    cylinder(base,m.brass,0,.405,0,1.668,.227,1.86,64);
    ring(base,m.steel,0,.538,0,1.582,.095);
    const head=group();
    cylinder(head,m.steel,0,.097,0,1.727,.195,1.794,72);
    cylinder(head,jade,0,.365,0,1.285,.379,1.735,72);
    cylinder(head,m.brass,0,.72,0,.406,.473,.849);
    const screw=group(head,0,.927,0);
    cylinder(screw,m.iron,0,1.928,0,.323,4.186);
    for(let j=0;j<21;j++)ring(screw,m.steel,0,.171*j,0,.348,.043).rotation.z=.085;
    ring(screw,m.ruby,0,3.765,0,1.761,.127);
    for(let j=0;j<3;j++)box(screw,m.brass,0,3.765,0,3.454,.103,.103).rotation.y=j*Math.PI/3;
    oval(screw,gold,1.743,3.929,0,.191);
    const resin=group(main,0,.564,0);
    const jewel=oval(resin,gem,0,1,0,1.197,1,1.197);
    const core=oval(resin,mat(0xff7b12,.29,.183,{emissive:k.color(0xd97410)}),0,1,-.276,1.039,.913,.837);
    for(let n=0;n<41;n++){
      const a=k.range(-1,1),r=k.range(.012,.042);
      oval(resin,shine,.916*Math.sin(a),1+k.range(-.527,.527),.931*Math.cos(a),r);
    }
    const objects=forms.map(()=>group(resin,0,1,.815));
    for(let j of [0,3]){
      const leaf=objects[j];
      leaf.rotation.z=j===0?-.438:.365;
      path(leaf,ink,[[-.041,-.813,.134],[0,.075,.142],[.037,.748,.093]],.041);
      const count=j===0?3:7;
      for(let d of [-1,1])for(let i=0;i<count;i++){
        const f=i/count;
        oval(leaf,j===0?jade:ink,d*.227*(1-f*.684),-.389+1.021*f,.168,
          j===0?.174:.069,(.426-.181*f)*(j===0?1:.883),.047).rotation.z=-d*(j?.877:.618);
      }
    }
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      oval(objects[1],m.ruby,Math.sin(a)*.4,Math.cos(a)*.4,.156,.151,.328,.046).rotation.z=-a;
    }
    oval(objects[1],ink,0,0,.211,.216);
    const bee=objects[2];
    bee.rotation.z=-.637;
    oval(bee,ink,0,0,.146,.249,.482,.216);
    oval(bee,m.coal,0,.455,.161,.189);
    for(let d of [-1,1]){
      oval(bee,m.cream,d*.377,.125,.123,.232,.449,.068).rotation.z=-d*.641;
      ring(bee,gold,0,d*.13,.161,.225,.051);
    }
    const fractures=Array.from({length:5},(_,n)=>{
      const x=(n-2)*.326;
      return path(resin,ink,[[x,1.75,.856],[x+.218,1.185,1.226],[x-.028,.815,1.191],[x+.081,.476,1]],.024);
    });
    const dial=group(base,0,4.917,.504);
    dialPlate(k,dial,0,0,0,.714,.317,gold);
    dialPlate(k,dial,0,0,.116,.627,.262,m.coal);
    const gauge=meter(k,dial,0,0,.257,1.091,.49);
    const medals=forms.map((_,j)=>{
      const x=(j-1.5)*1.498;
      bezel(k,base,x,-.542,2.047,.357,.059,gold);
      dialPlate(k,base,x,-.542,2.013,.34,.085,m.coal);
      return mesh(base,shine,new T.IcosahedronGeometry(.288),x,-.542,2.09);
    });
    return (s,t)=>{
      const idle=s.mode==="menu",press=idle?.341:s.press;
      const f=idle?.712:s.fill;
      k.look(v(idle?-4.338:.587,4.437,Math.max(idle?12.385:15.654,8.676/k.camera.aspect)),v(0,idle||k.portrait?2.866:3.714,0),0,52);
      const y=1.386-.584*press-.203*f;
      head.position.y=.564+2*y+.691*clamp(1-press/.31);
      screw.rotation.y=s.spin;
      const w=1/Math.sqrt(y);
      resin.scale.set(w,y,w);
      objects.forEach((g,j)=>g.visible=j===(idle?2:Math.min(3,s.done)));
      gauge(Math.round(100*f)+"%");
      jewel.material.emissiveIntensity=.269+.748*s.heat;
      core.material.color.copy(k.color(0xab3808)).lerp(k.color(0xffda35),f);
      fractures.forEach((g,j)=>g.visible=s.stress>.19*j+.01);
      medals.forEach((g,j)=>{
        g.visible=j<(idle?2:s.done);
        g.rotation.y=k.reduced?0:t*1.874+j;
      });
      k.burst(s,v(0,1.817,.618),.589);
    };
  }
  function flat(c,s){
    c.fillStyle="#eca743";c.beginPath();c.ellipse(0,1,1+s.press,1.647-s.press,0,0,Math.PI*2);c.fill();
    c.fillStyle="#c5d1d7";c.fillRect(-2,-2.976+s.press*2.054,4,.531);
    c.fillStyle="#ff4709";c.fillRect(-3,3,6*s.heat,.41);
  }
  return {init,step,hud,build,flat,goal,limit:36,shadows:9,summary:s=>"정밀 압착 "+s.quality.toFixed(1)+"초"};
})();
if(typeof module!=="undefined")module.exports=game;
