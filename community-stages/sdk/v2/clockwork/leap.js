"use strict";

function climbingPose(air,landing,run=0){
  const legsAt=[],armsAt=[];
  const lift=Math.sin(Math.PI*air);
  for(const d of [-1,1]){
    legsAt.push([d*(.14+.331*lift)-.08*landing,-.817+lift*(.291+d*.129)+.15*landing,.131*d,-.413*lift]);
    armsAt.push([.053+.18*lift-.321*lift*d,.02+.591*lift-.221*lift*d+.19*landing,d*(.33+.121*lift)]);
  }
  return {h:.907-.15*landing,lean:.092+.274*landing+.129*lift+.17*run,
    twist:-.319*lift,tilt:-.212,legsAt,armsAt};
}
