"use strict";

// Stations run from stern to bow. Each point stores length, beam, keel height and gunwale.
function buildHull(k,stations,{color=0xf3f5f1,accent=0xf65a19,deck=k.m.wood,rim=k.m.cream,
    beam=.052,flat=.24,open=false,keel=0x121e35}={}){
  const {T,mat,group,triangles,path,box}=k;
  const body=group();
  const wet=mat(keel,.144,.276,{side:T.DoubleSide});
  const paint=mat(color,.126,.241,{side:T.DoubleSide}),stripe=mat(accent,.145,.267,{side:T.DoubleSide});
  function sheet(ma,a,b){
    const vertices=[],faces=[];
    for(const p of stations){
      const n=vertices.length;
      vertices.push(a(...p),b(...p));
      if(n>1)faces.push(n-2,n-1,n,n-1,n+1,n);
    }
    const panel=triangles(body,ma,vertices,faces);
    return panel;
  }
  const edge=(d,scale,f)=>((z,x,low,high)=>[x*d*scale,low+(high-low)*f,-z]);
  sheet(wet,edge(1,flat,0),edge(-1,flat,0));
  for(const d of [-1,1]){
    sheet(wet,edge(d,flat,0),edge(d,.845,.38));
    sheet(paint,edge(d,.845,.38),edge(d,.946,.774));
    sheet(stripe,edge(d,.946,.774),edge(d,.966,.846));
    sheet(paint,edge(d,.966,.846),edge(d,1,1));
    path(body,rim,stations.map(([z,x,,high])=>[d*x,high,-z]),beam);
  }
  if(!open){
    const top=deck.clone();top.side=T.DoubleSide;
    sheet(top,edge(-1,1,1),edge(1,1,1));
  }else{
    for(const [z,x,low,high] of stations.slice(1,-1)){
      box(body,deck,0,.39*high+.61*low,-z,x*1.518,.049,.147);
    }
  }
  for(const [z,x,low,high] of [stations[0],stations.at(-1)]){
    triangles(body,paint,[[x,high,-z],[-x,high,-z],[-x*.845,.38*high+.62*low,-z],
      [-x*flat,low,-z],[x*flat,low,-z],[x*.845,.38*high+.62*low,-z]],[[0,1,2],[0,2,3],[0,3,4],[0,4,5]]);
  }
  return body;
}

function paddle(k,length=2.187,tint=0xffac19,width=.088){
  const o=k.group();
  k.rod(o,k.m.coal,[0,0,0],[length*.885,0,0],.023);
  k.rod(o,k.m.leather,[0,0,0],[.276,0,0],.031);
  k.rod(o,k.m.cream,[length*.223,0,0],[length*.276,0,0],.03);
  const blade=k.group(o,length*.814);
  const mat=k.mat(tint,.188,.349);
  k.box(blade,mat,length*.069,0,0,length*.146,width*1.717,.041,.015);
  k.box(blade,k.m.cream,length*.153,0,0,length*.022,width*1.812,.042,.013);
  k.box(blade,mat,length*.178,0,0,length*.035,width*1.782,.043,.014);
  return {o,blade};
}
