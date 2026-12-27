"use strict";

const game = (() => {
  const {approach,inside,clamp,lerp,tell,fail,win} = typeof module!=="undefined" ? require("../sdk/v2/play") : Stage;
  const names=["연어","참치","새우","계란","오이","문어"];
  const counts=[1,2,1,2,2,3,2,3],gap=2.694;
  function newOrder(s){
    s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
    s.wanted=(s.wanted+1+Math.floor(s.seed/4294967296*5))%6;
    s.remaining=counts[s.done];s.clock=15;s.since=0;
  }
  function init(seed=Math.floor(Math.random()*4294967296)){
    const s={done:0,seed,wanted:0,since:0,clock:0,remaining:1,belt:0,dishes:[],taken:0,pickX:0,last:-1};
    newOrder(s);
    for(let j=0;j<9;j++)s.dishes.push({x:(j-4)*gap,type:(j+1+s.wanted)%6,gone:0});
    return s;
  }
  function event(s,i,type){
    if(type!=="down"||s.cooldown)return;
    const x=i.key?0:i.hit??(i.x-.5)*8.493;
    if(!Number.isFinite(x))return;
    const plate=s.dishes.find(q=>!q.gone&&Math.abs(q.x-x)<gap*.494);
    if(!plate)return;
    s.cooldown=.233;s.pickX=plate.x;s.last=plate.type;
    if(plate.type!==s.wanted){
      s.miss++;
      if(s.miss===3)fail(s,"다른 접시를 세 번 골랐어요");
      else tell(s,names[plate.type]+" · 주문과 달라요","hit",.61);
      return;
    }
    plate.gone=.001;s.taken++;s.remaining--;
    s.score+=355+Math.round(s.clock*13);
    if(s.remaining===0){
      s.done++;s.score+=244;
      if(s.done===8){win(s);return;}
      newOrder(s);
      tell(s,"주문 완료!","ok",.479);
    }else tell(s,s.remaining+"접시 더!","ok",.376);
  }
  function step(s,i,dt){
    s.clock-=dt;
    if(s.clock<=0){fail(s,"주문 시간이 지났어요");return;}
    const move=(2.082+s.done*.294)*dt;
    s.belt+=move;
    for(const dish of s.dishes){
      if(dish.gone)dish.gone+=dt;
      dish.x-=move;
      if(dish.x<-4.5*gap){
        dish.x+=9*gap;dish.gone=0;
        s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;
        let n=Math.floor(s.seed/4294967296*6);
        if(++s.since>=3)n=s.wanted;
        if(n===s.wanted)s.since=0;
        dish.type=n;
      }
    }
  }
  function hud(s){
    return {label:"주문 완료",count:s.done+" / 8",metric:"주문 "+Math.ceil(s.clock)+"초",reading:"오선택 "+s.miss+" / 3",
      cue:names[s.wanted]+" "+s.remaining+"접시 탭",hot:s.clock<4,gauge:[s.clock/15]};
  }
  function build(k){
    const {main,group,box,lathe,cylinder,mat,timber,m,ring,rod,oval,v,T}=k;
    const maple=timber(0xdf9653),nori=mat(0x122325,.103,.477),ink=mat(0x331822,.133,.261),paper=mat(0xfce2ae);
    const shell=new T.MeshStandardMaterial({vertexColors:true,color:0xe2dcd5,envMapIntensity:.474,roughness:.577});
    const tones=[0xd45b37,0x852d3c,0x196b8a,0xdca72c,0x34846c,0x563865];
    const platters=tones.map((col,j)=>{
      const {part,body}=athleteRig();
      part(({pad,box,cut,seam})=>{
        cut(col,[[.048,.001],[.048,.663],[.112,.835],[.249,1.169],[.272,1.175],[.285,1.153,1.153,0,0xf5dd9e],[.273,1.102],[.215,.764,.764,0,0xfff2d6],[.207,.001]]);
        if(j===4){
          cut(0x192627,[[.199,.713],[.822,.714],[.855,.66],[.851,.642,.642,0,0xfff4db],[.866,.001]]);
          for(let h=0;h<10;h++){
            const a=h*2.4,r=.137*Math.sqrt(h);
            pad(h%2?0x34944b:0x74bd31,Math.cos(a)*r,.879,Math.sin(a)*r,.189,.07,.136);
            pad(0xe6f893,Math.cos(a)*r,.92,Math.sin(a)*r,.132,.054,.105);
          }
          return;
        }
        pad(0xfff6dc,0,.443,0,.783,.259,.412);
        for(let h=0;h<36;h++){
          const a=h*.698,b=(h%4-1.511)*.582,r=Math.cos(b);
          pad(h%3?0xfef3dc:0xecdcc6,.722*r*Math.cos(a),.437+.214*Math.sin(b),.392*r*Math.sin(a),.109,.071,.057,a*.2);
        }
        if(j<2){
          const tone=j?0xbd1332:0xff6327;
          pad(tone,0,.697,0,.956,.183,.463);
          for(const d of [-1,1])pad(tone,d*.668,.62,0,.295,.127,.397,-d*.464);
          for(let n=-3;n<=3;n++){
            const x=n*.204;
            const stripe=[-.361,-.216,0,.236,.394].map(z=>{
              const a=x+.268*z;
              return [a,.69+.19*Math.sqrt(Math.max(.027,1-a*a/.93-z*z/.248)),z];
            });
            seam(j?0xfa7081:0xffcf91,stripe,j?.014:.026);
          }
        }
        if(j===2){
          for(let h=0;h<6;h++){
            const r=1-h*.07,x=-.649+h*.248;
            pad(0xff5e3e,x,.677,0,.245*r,.248*r,.438*r,-.236);
            pad(0xffdbbc,x+.058,.692,0,.211*r,.247*r,.431*r,-.195);
          }
          for(const d of [-1,1])pad(0xed4b27,.822,.746,.14*d,.324,.071,.166,.682);
        }
        if(j===3){
          box(0xffb80e,0,.783,0,1.569,.356,.845);
          for(let h=0;h<4;h++)pad(0xffda49,0,.961,h*.2-.305,.812,.074,.14);
          for(let h=0;h<3;h++)box(0xe98718,0,.67+.092*h,.424,1.543,.021,.01);
        }
        if(j===5){
          pad(0x7c2948,0,.676,0,.924,.168,.424);
          pad(0xf7ccd0,.037,.734,0,.881,.148,.361);
          for(let h=-3;h<=3;h++){
            pad(0x8b284a,h*.231,.777,.273,.167,.121,.132);
            pad(0xffb4ac,h*.231,.874,.279,.123,.063,.102);
            pad(0x8d3053,h*.231,.923,.279,.068,.037,.052);
          }
        }
      },shell);
      if(j===3||j===5){
        const top=j===3?1.039:.905;
        box(body,nori,0,(top+.213)/2,0,.318,top-.197,.901,.041);
      }
      return body;
    });
    const counter=group(main,0,-.49,0);
    box(counter,maple,0,-.116,0,32,.655,8,.104);
    box(counter,ink,0,.085,0,28,.648,2.94,.164);
    for(const d of [-1,1]){
      box(counter,m.brass,0,.24,d*1.481,29,.06,.115);
      box(counter,m.walnut,0,.458,d*1.382,29,.073,.153);
    }
    const slats=Array.from({length:53},(_,j)=>box(main,j%2?m.iron:m.steel,(j-26)*.454,-.053,0,.446,.093,2.532,.018));
    const serving=Array.from({length:9},()=>group());
    k.sun.intensity=1.064;k.skyLight.intensity=.677;
    const platform=group(main,0,1.196,-2.236);
    box(platform,ink,0,.462,0,5.079,1.586,.22,.087);
    box(platform,paper,0,.462,.127,4.851,1.353,.042,.017);
    const ticket=meter(k,platform,.817,.487,.155,2.612,.807,"#542720","#ffeac3");
    const sample=group(platform,-1.228,.435,.339);
    sample.rotation.x=.579;sample.scale.setScalar(.864);
    for(const d of [-1,1])cylinder(platform,m.walnut,d*1.916,-.852,0,.081,1.469);
    const marker=mat(0xffbb29,.17,.311,{emissive:k.color(0xe28b12)});
    const arrow=k.triangles(main,marker,[[-.237,-.22,1.95],[.237,-.22,1.95],[0,-.22,1.536]],[[0,1,2]]);
    for(let n=0;n<2;n++)rod(main,ink,[1.884+n*.227,-.165,2.34],[5.48+n*.198,-.154,3.413],.067);
    const sauce=group(main,-2.735,-.283,2.919);
    lathe(sauce,m.cream,0,0,0,[[0,0],[.481,.027],[.751,.251],[.711,.256],[.56,.129],[0,.06]]);
    cylinder(sauce,ink,0,.169,0,.596,.062);
    const swap=(o,j)=>{
      if(o.userData.kind===j)return;
      o.clear();o.userData.kind=j;o.add(platters[j].clone());
    };
    let span=1,ay=.51;
    function draw(s,t){
      const idle=s.mode==="menu";
      if(idle)k.look(v(1.51,3.995,k.portrait?8.476:5.361),v(.184,.683,0),-.037,54);
      else {
        const back=Math.max(5.636,7.438/k.camera.aspect);
        k.look(v(0,back*.488+.619,back*.887),v(0,.619,0),0,56);
      }
      const center=v(0,.58,0).project(k.camera);
      span=2/(v(1,.58,0).project(k.camera).x-center.x);ay=.5-center.y*.5;
      slats.forEach((o,j)=>o.position.x=(j-26)*.454-(s.belt%.908));
      const option=idle?0:s.wanted;
      swap(sample,option);
      ticket(s.remaining?names[option]+" × "+s.remaining:"영업 종료");
      serving.forEach((o,j)=>{
        const p=s.dishes[j],u=clamp(p.gone/.46),x=idle?(j-4)*gap:p.x;
        o.visible=u<1&&Math.abs(x)<Math.max(7,span/2+2);
        if(!o.visible)return;
        swap(o,idle?[3,5,2,4,0,2,1,3,4][j]:p.type);
        o.position.set(x*(1-u),1.58*Math.sin(Math.PI*u)+.018,-u*2.18);
        o.rotation.y=-.41+.163*Math.cos(j*3.67);o.rotation.x=.047+u*.217;
        o.scale.setScalar(1-u*u*.97);
      });
      arrow.visible=!idle;
      k.burst(s,v(s.pickX,.887,.201),.44);
    }
    draw.cursor=x=>[.5+(x-.5)*8.493/span,ay];
    draw.pick=(x,y)=>Math.abs(y-ay)<Math.max(.113,1.171*k.camera.aspect/span)?(x-.5)*span:NaN;
    return draw;
  }
  flat.cursor=x=>[(x-.5)*8.493,0];
  function flat(c,s){
    for(const p of s.dishes)if(!p.gone){
      c.fillStyle="#fff1b3";c.beginPath();c.arc(p.x,0,1.156,0,6.284);c.fill();
      c.fillStyle="#401e19";c.font=".68px sans-serif";c.textAlign="center";c.fillText(names[p.type],p.x,.179);
    }
  }
  return {init,event,step,hud,build,flat,limit:120,shadows:7,pickFlat:x=>x,summary:s=>"초밥 "+s.taken+"접시 · 오선택 "+s.miss+"회"};
})();
if(typeof module!=="undefined")module.exports=game;
