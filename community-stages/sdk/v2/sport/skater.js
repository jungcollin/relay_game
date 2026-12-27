"use strict";

function makeSkater(sport="ice") {
  const {T,v,body,tau,shell,part,posePair} = athleteRig();
  const [orange,gold,ink,navy,team,bibNo]={
    ice:[0xfc4914,0xff8b23,0x111c2b,0x213348,"R I F T","07"],
    slalom:[0xef153d,0xffce3e,0x191e4a,0x4053ae,"A L P I N E","21"],
    sled:[0xffbd26,0xfc5d17,0x163e47,0x166763,"N O R T H","15"],
    jump:[0x095fdd,0xc4ff31,0x121c33,0x162f90,"F L I G H T","32"],
    luge:[0x00dcaa,0xe2f350,0x16183c,0x443e78,"P O L A R","05"],
  }[sport];
  const skis=sport==="slalom"||sport==="jump";
  const snow = 0xfff8e8, carbon = 0x0d1420, chrome = 0xb3cdde;
  const jacket = part(({ cut, pad, seam }) => {
    pad(ink, 0, -0.032, 0.002, 0.178, 0.12, 0.137);
    cut(carbon, [
      [-0.043,0.152,0.114],[-0.04,0.214,0.173],[-0.019,0.215,0.175],
      [-0.016,0.221,0.182,0,orange],[0.033,0.226,0.183],[0.08,0.2,0.163],
      [0.09,0.199,0.154],[0.124,0.184,0.134],[0.14,0.192,0.145],
      [0.185,0.176,0.128],[0.202,0.181,0.137],[0.232,0.181,0.131],
      [0.32,0.208,0.153,-0.006],[0.423,0.236,0.159,-0.011],
      [0.46,0.24,0.152,-0.01],[0.469,0.239,0.149,-0.01,ink],
      [0.501,0.226,0.139],[0.549,0.168,0.112],[0.585,0.079,0.079],
    ], 0.047);
    for (const side of [-1, 1]) {
      seam(0xcf3511, [[side*0.16,0.05,0.092],[side*0.122,0.2,0.101],[side*0.156,0.344,0.1],[side*0.219,0.485,0.042]], 0.005);
      seam(gold, [[side*0.135,0.12,0.093],[side*0.14,0.16,0.094],[side*0.15,0.19,0.086]],0.005);
    }
    // Rolled collar and windproof hood.
    if(sport==="ice"||sport==="sled")pad(sport==="ice"?0xcc2e0f:gold,0,0.5,0.092,0.158,0.093,0.097);
    cut(orange,[[0.476,0.111,0.091],[0.508,0.154,0.147,0.039],[0.563,0.147,0.127,0.026],[0.577,0.118,0.13,0,ink],[0.615,0.087,0.108]],0.06);
    seam(ink, [[0,0.01,-0.156],[0,0.17,-0.136],[0,0.39,-0.171],[0,0.54,-0.125]],0.007);
  });

  const bib = document.createElement("canvas");
  bib.width = 384; bib.height = 276;
  const paint = bib.getContext("2d");
  paint.fillStyle = "#fbf6e7"; paint.fillRect(0, 0, 384, 276);
  paint.fillStyle = "#162539"; paint.fillRect(0,0,384,62);
  paint.textAlign = "center"; paint.fillStyle = "#fff6e4";
  paint.font = "900 italic 42px sans-serif"; paint.fillText(team,192,47);
  paint.fillStyle = "#101c2e"; paint.font = "italic 1000 240px Arial, sans-serif";
  paint.fillText(bibNo,181,258);
  const bibMap = new T.CanvasTexture(bib);
  bibMap.encoding = T.sRGBEncoding;
  const bibGeo = new T.PlaneGeometry(0.26, 0.188, 16, 6);
  const b = bibGeo.attributes.position;
  for (let i = 0; i < b.count; i++) b.setZ(i,0.159 - b.getX(i)**2 * 1.66 + b.getY(i)*0.045);
  bibGeo.computeVertexNormals();
  const number = new T.Mesh(bibGeo, new T.MeshStandardMaterial({ map: bibMap, roughness: 0.78 }));
  number.position.y = 0.325;
  jacket.add(number);

  const head = part(({ pad, cut, seam, box }) => {
    pad(carbon, 0,-0.054,0,0.08,0.099,0.088);
    pad(ink,0,0.027,-0.019,0.103,0.139,0.116);
    cut(carbon, [
      [-0.031,0.093,0.109],[0.003,0.121,0.153,0.003],[0.011,0.124,0.158],
      [0.014,0.125,0.159,0,snow],[0.026,0.126,0.16],[0.029,0.127,0.16,0,orange],
      [0.068,0.132,0.16],[0.105,0.124,0.151],[0.14,0.098,0.127],[0.164,0.053,0.075],[0.174,0,0],
    ]);
    pad(0x0d1723,0,0.012,-0.113,0.119,0.062,0.061);
    pad(0xe96d1b,0,0.013,-0.12,0.114,0.049,0.059);
    pad(0xffdb76,0,0.024,-0.13,0.112,0.021,0.054);
    for (const side of [-1,1]) {
      pad(ink,side*0.1,-0.021,0.009,0.024,0.051,0.05);
      seam(ink,[[side*0.058,0.056,0.146],[side*0.054,0.124,0.112],[side*0.044,0.165,0.003],[side*0.044,0.144,-0.102]],0.009);
      pad(carbon,side*0.104,0.102,0.046,0.017,0.015,0.059);
    }
    box(carbon,0,0.03,0.158,0.072,0.032,0.013);
    box(snow,0,0.031,0.166,0.045,0.007,0.004);
  },shell);

  const legs = [], arms = [];
  for (const s of [-1,1]) {
    const outer = a => s*Math.sin(a)>0.62 ? navy : ink;
    const thigh = part(({cut,seam}) => {
      cut(outer,[
        [-0.063,0.018],[-0.032,0.089,0.11],[0,0.099,0.132],[0.091,0.111,0.124],
        [0.165,0.108,0.117],[0.254,0.094,0.102],[0.34,0.079,0.084],
        [0.376,0.085,0.084],[0.395,0.077,0.076],[0.435,0.08,0.074],[0.475,0.056],[0.495,0],
      ],0.045);
      seam(orange,[[s*0.102,0.05,-0.033],[s*0.109,0.143,-0.024],[s*0.093,0.247,-0.018],[s*0.078,0.35,0]],0.006);
    });
    const shin = part(({cut,pad})=>{
      cut(carbon,[
        [-0.066,0],[-0.043,0.074],[0,0.084,0.09],[0.066,0.079,0.085],
        [0.08,0.076,0.078,0,outer],[0.117,0.077,0.082,0.003],[0.157,0.072,0.079,0.005],
        [0.237,0.059,0.071],[0.298,0.057,0.058],[0.302,0.058,0.058,0,snow],
        [0.324,0.057,0.057],[0.327,0.059,0.059,0,orange],[0.36,0.056,0.057],
        [0.366,0.058,0.058,0,ink],[0.418,0.05],[0.45,0.035],
      ],0.028);
      pad(0x384552,0,0,0.048,0.069,0.08,0.05);
    });
    const boot = part(({ pad, box, seam })=>{
      pad(carbon,0,0,0.003,0.068,0.089,0.079);
      pad(ink,0,-0.035,-0.058,0.072,0.068,0.161);
      pad(0x38445a,0,-0.066,-0.059,0.073,0.042,0.155);
      box(carbon,0,-0.091,-0.048,0.115,0.022,0.25);
      if(sport==="ice"){
        for (const z of [0.038,-0.141]) box(gold,0,-0.113,z,0.044,0.048,0.038);
        box(chrome,0,-0.143,-0.044,0.015,0.04,0.43);
        box(0x687e88,0,-0.128,-0.048,0.024,0.013,0.422);
      }else if(skis){
        const length=sport==="jump"?2.63:1.95;
        const tail=length*.412;
        box(ink,0,-.15,tail-length/2,.108,.027,length);
        box(gold,0,-.133,tail-length/2,.105,.012,length);
        for(const z of [-.213,.106])box(0x313347,0,-.094,z,.108,.082,.099);
        box(orange,0,-.125,tail-.28,.11,.008,.376);
        box(ink,0,-.123,tail-.098,.11,.012,.053);
        for(const x of [-.039,0,.039]){
          seam(gold,[[x,-.137,tail-length+.12],[x,-.132,tail-length],[x,-.065,tail-length-.115],[x,.028,tail-length-.174]],.021);
        }
      }
      seam(snow,[[s*0.063,-0.017,0.013],[s*0.074,-0.034,-0.09],[s*0.039,-0.04,-0.193]],0.007);
      for (let i=0;i<4;i++) box(0x8794a5,0,0.023-i*0.007,-0.068-i*0.025,0.093,0.008,0.009);
    },shell);
    legs.push({ s, thigh, shin, boot });

    const sleeve = part(({cut,pad})=>{
      cut(ink,[[-0.092,0],[-0.063,0.071],[-0.01,0.095],[0.043,0.091],[0.046,0.093,0.093,0,orange],
        [0.131,0.082],[0.148,0.085],[0.159,0.082,0.082,0,snow],[0.18,0.081],
        [0.184,0.081,0.081,0,orange],[0.216,0.076],[0.272,0.069],[0.29,0.076],[0.325,0.066],[0.361,0.026]],0.05);
      pad(orange,s*0.076,0.066,0,0.018,0.043,0.044);
    });
    const forearm = part(({cut,pad})=>{
      cut(orange,[[-0.056,0],[-0.032,0.062],[0.01,0.073],[0.075,0.071],[0.111,0.063],
        [0.138,0.072],[0.154,0.063],[0.192,0.064],[0.216,0.06],[0.22,0.059,0.059,0,ink],
        [0.25,0.057],[0.275,0.046]],0.057);
      pad(ink,0,0.304,0,0.051,0.081,0.064);
      pad(navy,0,0.361,-0.013,0.044,0.052,0.055);
      pad(carbon,-s*0.035,0.32,-0.054,0.028,0.052,0.028);
    });
    arms.push({ s, sleeve, forearm });
  }

  function pose(state, time) {
    const idle = state.mode === "menu";
    const glide = idle ? 0.51 : 1;
    const phase = idle ? 1.46 : state.z * 0.46 + 0.61;
    const air = Math.sin(Math.PI * state.air / RiftRun.flight);
    const tuck = air * air;
    const stroke = (1 - air) * glide;
    const sway = -Math.cos(phase) * stroke;
    const turn = state.vx / 8.4;
    const land = Math.sin(state.land * Math.PI / 0.3);
    const hip = v(0.103*sway + 0.096*turn,0.817 - 0.105*land + 0.035*Math.sin(2*phase)*stroke + 0.11*(1-glide) - 0.08*tuck,0);
    jacket.position.copy(hip);
    jacket.rotation.set(-0.71 - 0.21*land + 0.28*tuck + 0.44*(1-glide) + Math.sin(time*2)*0.018,
      0.28*Math.cos(phase-0.36)*stroke - 0.24*turn,-0.14*sway-0.36*turn,"ZXY");
    jacket.updateMatrix();
    head.position.set(0,0.70,-0.04).applyMatrix4(jacket.matrix);
    head.rotation.set(-0.094-0.23*tuck,-0.31*turn-0.11*sway,-0.18*turn-0.052*sway,"YXZ");
    body.rotation.y = state.rotation - turn * 0.23;
    for (let i=0;i<2;i++) {
      const { s, thigh, shin, boot } = legs[i];
      const { sleeve, forearm } = arms[i];
      const p = (phase / tau + i/2) % 1;
      const kick = (1 - Math.cos(tau*p)) / 2;
      const lift = p>0.54 ? Math.sin(Math.PI*(p-0.54)/0.46) : 0;
      const ankle = v(s*(0.103+0.405*kick*stroke+0.056*tuck), 0.163 + 0.162*lift*stroke + (0.16-s*0.043)*tuck,
        (0.445*kick - 0.17)*stroke + (0.052+s*0.038)*tuck + s*0.168*(1-glide));
      posePair(thigh,shin,hip.clone().add(v(s*0.1,0,0)),ankle,v(0.26*s,-0.1,-1),0.446,0.444);
      boot.position.copy(ankle);
      boot.rotation.set(-0.34*lift*stroke - 0.49*tuck,-s*(0.14+0.32*kick*stroke),-turn*0.22,"YXZ");
      const shoulder = v(s*0.22,0.462,0).applyMatrix4(jacket.matrix);
      const drive = Math.cos(phase-0.36)*s*stroke;
      const spread = state.spin ? -0.19*tuck : 0.32*air;
      const hand = shoulder.clone().add(v(s*(0.19 + 0.12*stroke + spread - 0.18*Math.abs(drive)),
        -0.38+0.24*Math.abs(drive)+0.35*air-0.1*(1-glide)+0.1*s*turn,
        -0.495*drive - (state.spin ? 0.315*tuck : 0.08*air) - s*(1-glide)*0.27));
      posePair(sleeve,forearm,shoulder,hand,v(s*0.32,0.03,1),0.315,0.265);
    }
  }

  const poles=sport==="slalom" ? legs.map(()=>part(({seam,pad})=>{
    seam(0x191a35,[[0,.1,0],[0,-.04,0],[0,-.12,0]],.02);
    seam(gold,[[0,-.08,0],[0,-.32,.37],[0,-.7,1]],.011);
    pad(ink,0,-.65,.917,.054,.021,.059);
  },shell)):[];

  function downhill(state,time){
    const turn=state.lean, rest=state.mode==="menu";
    const air=sport==="jump" ? Math.min(1,state.y/2.7):0;
    const telemark=state.split||0;
    const low=(state.tuck||0)*(1-air);
    const luge=sport==="luge", sled=sport==="sled";
    const bounce=.017*Math.sin(time*(rest?1.7:6.2));
    const crouch=Math.abs(turn)*.132+low*.193;
    const hips=v(turn*(skis?.275:.044),luge?.292:sled?.427:.838-crouch+.09*air+bounce,luge?.058:sled?.149:.09+low*.067);
    jacket.position.copy(hips);
    jacket.rotation.set(luge?1.27+state.brake*.18:sled?-.29-state.slide*.255:-.56-.62*low-.49*air+.24*telemark,
      -.108*turn,turn*(luge?-.18:sled?-.48:-.25),"ZXY");
    jacket.updateMatrix();
    head.position.set(0,.695,-.037).applyMatrix4(jacket.matrix);
    head.rotation.set(luge?.72:-.058-.15*air,-.285*turn,-.248*turn);
    for(let i=0;i<2;i++){
      const {s,thigh,shin,boot}=legs[i],{sleeve,forearm}=arms[i];
      let foot,hand;
      const shoulder=v(s*.216,.462,0).applyMatrix4(jacket.matrix);
      if(skis){
        foot=v(s*(.162+.179*air+.044*Math.abs(turn)),.163+air*.151,
          -.07+turn*s*.11-s*Math.sign(turn)*telemark*.29+.708*air);
        boot.rotation.set(air*.055,-s*air*.224,-turn*.21,"YXZ");
        hand=shoulder.clone().add(v(s*(.242+.142*air+.23*telemark),-.278+turn*s*.116+.134*air,
          -.26+.24*low+.38*air));
        if(poles.length) poles[i].position.copy(hand);
      }else{
        foot=v(.151*s,luge?.34:.23,luge?-.754:-.635);
        boot.rotation.set(1.12-(state.brake||0)*.29,0,0);
        hand=luge?v(s*(.217+state.brake*.12),.235,-.008):v(s*.195,.514,-.408);
      }
      posePair(thigh,shin,hips.clone().add(v(.092*s,0,0)),foot,skis?v(.14*s,-.1,-1):v(.076*s,1,-.1),.446,.444);
      boot.position.copy(foot);
      posePair(sleeve,forearm,shoulder,hand,v(.36*s,-.45,.82),.315,.265);
    }
  }
  return { body, pose:sport==="ice"?pose:downhill, boots: legs.map(l => l.boot) };
}
