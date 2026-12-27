"use strict";

// Local +Y points out of the arch. The inner and outer edges share radial joints.
function voussoir(k,radius,thickness,arc,depth,bevel=.032){
  const {T}=k;
  const shape=new T.Shape();
  const h=thickness/2-bevel;
  const corner=(radius-h)*Math.tan(arc/2)-bevel;
  const top=(radius+h)*Math.tan(arc/2)-bevel;
  shape.moveTo(-corner,-h);
  shape.lineTo(corner,-h);
  shape.lineTo(top,h);
  shape.lineTo(-top,h);
  shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:depth-2*bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:2});
  g.center();
  return g;
}

function masonry(k){
  const map=k.texture(limestoneMap);
  return tint=>k.mat(tint,.039,.815,{map,bumpMap:map,bumpScale:.058});
}
