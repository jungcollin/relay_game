"use strict";

// Keep the entire course playable on devices where WebGL is unavailable.
function flatGlacier(canvas) {
  let ctx=canvas.getContext("2d");
  if(!ctx) {
    const layer=document.createElement("canvas");
    layer.style.pointerEvents="none";
    canvas.after(layer);
    ctx=layer.getContext("2d");
  }
  let w,h;
  const mountain = new Image();
  mountain.src=iceMaps.alpine;
  function resize() {
    const dpr=Math.min(devicePixelRatio,2);
    w=canvas.clientWidth;
    h=canvas.clientHeight;
    ctx.canvas.width=w*dpr;
    ctx.canvas.height=h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
  }
  function render(s,t) {
    ctx.fillStyle="#80aaca";
    ctx.fillRect(0,0,w,h);
    if(mountain.naturalWidth) ctx.drawImage(mountain,0,0,w,h*.43);
    const size=Math.min(w*.061,h*.098);
    const scale=d=>1/(1+Math.max(-4,d-s.z)*.123);
    const x=(a,d)=>w*.5+size*scale(d)*(a-s.x*.4);
    const y=d=>h*(.35+.44*scale(d));
    function strip(from,to,l,r,fill){
      if(to<s.z-3||from>s.z+74)return;
      ctx.fillStyle=fill;
      ctx.beginPath();
      ctx.moveTo(x(l,from),y(from)); ctx.lineTo(x(r,from),y(from));
      ctx.lineTo(x(r,to),y(to));ctx.lineTo(x(l,to),y(to));ctx.fill();
    }
    ctx.fillStyle="#deeffc";ctx.fillRect(0,h*.35,w,h*.65);
    strip(s.z-4,s.z+72,-6,6,"#6fa9c7");
    for(let d=Math.floor(s.z/3)*3;d<s.z+68;d+=3) for(const side of [-1,1]){
      strip(d,d+1.8,side*5.72,side*6,"white");
    }
    for(const r of RiftRun.rifts) {
      strip(r.start,r.end,r.left,r.right,"#042339");
      strip(r.start-.36,r.start,r.left,r.right,"#ff4d21");
    }
    for(const [d,a] of RiftRun.gates) if(d>s.z && d<s.z+74){
      const k=size*scale(d);
      for(const side of [-1,1]) {
        ctx.fillStyle="#132739";
        ctx.fillRect(x(a+side*RiftRun.gateRadius,d),y(d),.08*k,-1.8*k);
        ctx.fillStyle="#ffb425";
        ctx.fillRect(x(a+side*RiftRun.gateRadius,d),y(d)-1.8*k,.65*k*side,.63*k);
      }
    }
    ctx.save();
    ctx.translate(x(s.x,s.z),y(s.z)-size*s.y);
    ctx.scale(size,size);
    ctx.rotate(-s.vx*.036);
    ctx.fillStyle="#17304c";ctx.lineCap="round";ctx.strokeStyle="#15273c";ctx.lineWidth=.185;
    for(const side of [-1,1]){
      ctx.beginPath();ctx.moveTo(.115*side,-.83);
      ctx.lineTo((.27+.19*Math.sin(t*6)*side)*side,-.05);ctx.stroke();
      ctx.beginPath();ctx.moveTo(0,-1.19);ctx.lineTo(.56*side,-.8+.22*side*Math.cos(t*6));ctx.stroke();
    }
    ctx.fillStyle="#ff511a";ctx.fillRect(-.29,-1.36,.58,.66);
    ctx.beginPath();ctx.arc(0,-1.55,.21,0,2*Math.PI);ctx.fill();
    ctx.fillStyle="white";ctx.fillRect(-.21,-1.18,.42,.15);
    ctx.restore();
  }
  return {resize,render,loaded:mountain.decode()};
}
