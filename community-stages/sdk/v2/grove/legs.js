"use strict";

// The upper and lower sections meet at the moving knee. Feet stay low on the push stroke.
function walkingLeg(k,parent,material,accent,hip,thickness){
  const {cylinder,oval,v}=k;
  const upper=cylinder(parent,material,0,0,0,thickness,1,thickness*.81,9);
  const lower=cylinder(parent,material,0,0,0,thickness*.617,1,thickness*.949,9);
  const joint=oval(parent,accent,0,0,0,thickness*1.138);
  const toe=oval(parent,material,0,0,0,thickness*.829,thickness*.668,thickness*1.247);
  const axis=v(0,1,0),direction=v();
  function segment(node,a,b){
    direction.subVectors(b,a);
    node.position.lerpVectors(a,b,.5);
    node.scale.y=direction.length();
    node.quaternion.setFromUnitVectors(axis,direction.normalize());
  }
  return (knee,foot)=>{
    joint.position.copy(knee);toe.position.copy(foot);
    segment(upper,hip,knee);segment(lower,knee,foot);
  };
}
