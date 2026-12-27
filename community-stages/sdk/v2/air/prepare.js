"use strict";

// Compile materials hidden from the menu camera before enabling the first touch.
function prepareCourse(renderer,scene,camera){
  delete scene.onAfterRender;
  renderer.compile(scene,camera);
}
