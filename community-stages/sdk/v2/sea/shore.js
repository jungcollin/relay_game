"use strict";

function headlands(k,{length=135,width=27,scale=1,mid=()=>0}={}){
  function floor(x,z){
    const dx=x-mid(z);
    const shore=width+Math.cos(z*.117+dx*.091)*2.38+1.448*Math.sin(z*.164);
    const d=Math.max(Math.abs(dx)-shore,.431*(z-length-42)+4*Math.sin(dx*.121));
    const ridges=1+.48*Math.sin(z*.154+.094*dx)+.34*Math.cos(dx*.181-z*.165)+.037*Math.sin(dx*1.841);
    const base=(Math.max(0,d+4)*.897+Math.min(4,Math.max(0,d+5))*.232)*ridges;
    return d<-4?-2.496:scale*(Math.min(26,base)*.764-1.966+.316*Math.cos(dx*1.256+z*.418));
  }
  landscape(k,{goal:length+37,mid,floor});
}
