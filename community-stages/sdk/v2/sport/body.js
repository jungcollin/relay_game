"use strict";

function athleteRig(){
  const T = THREE;
  const v = (x, y, z) => new T.Vector3(x, y, z);
  const body = new T.Group();
  const fabric = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
  const shell = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.27, metalness: 0.2 });
  const tau = Math.PI * 2;

  // Bake all the details on each rigid bone into a single draw call.
  function part(build, material = fabric) {
    const positions = [], colors = [], indices = [];
    function surface(geometry, color, x = 0, y = 0, z = 0, rot = 0) {
      geometry.rotateZ(rot).translate(x, y, z);
      const pos = geometry.attributes.position;
      const start = positions.length / 3;
      const c = new T.Color(color).convertSRGBToLinear();
      for (let i = 0; i < pos.count; i++) {
        positions.push(pos.getX(i), pos.getY(i), pos.getZ(i));
        colors.push(c.r, c.g, c.b);
      }
      for (const i of geometry.index.array) indices.push(start + i);
      geometry.dispose();
    }
    function pad(color, x, y, z, w, h, d, rot = 0) {
      surface(new T.SphereGeometry(1, 16, 10).scale(w, h, d), color, x, y, z, rot);
    }
    function box(color, x, y, z, w, h, d, rot = 0) {
      surface(new T.BoxGeometry(w, h, d), color, x, y, z, rot);
    }
    function seam(color, points, radius) {
      surface(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => v(...p))), 12, radius, 5, false), color);
    }
    // Each ring describes height, half-width, depth, offset and the color of a garment panel.
    function cut(color, rings, folds = 0) {
      const N = 28;
      let cloth = color;
      const c = new T.Color();
      for (let j = 0; j < rings.length; j++) {
        const [y, w, d = w, offset = 0, panel] = rings[j];
        if (panel) cloth = panel;
        const start = positions.length / 3;
        for (let k = 0; k < N; k++) {
          const a = k * tau / N;
          const ripple = folds * (Math.sin(a * 4 + j * 1.3) + Math.cos(a * 7 - j * 2.8)) * 0.5;
          positions.push(Math.sin(a) * w * (1 + ripple), y + ripple * 0.09, offset + Math.cos(a) * d * (1 + ripple));
          c.setHex(typeof cloth === "function" ? cloth(a, y) : cloth).convertSRGBToLinear();
          c.multiplyScalar(1 + ripple * 1.6);
          colors.push(c.r, c.g, c.b);
          if (j) {
            const i = start + k, next = start + (k + 1) % N;
            indices.push(i - N, next - N, i, i, next - N, next);
          }
        }
      }
    }
    build({ pad, box, cut, seam });
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    g.computeVertexNormals();
    const mesh = new T.Mesh(g, material);
    mesh.castShadow = true;
    body.add(mesh);
    return mesh;
  }

  const side = v(), normal = v(), line = v(), bend = v(), joint = v(), delta = v();
  const basis = new T.Matrix4();
  function align(mesh, start, end, length) {
    mesh.position.copy(start);
    delta.subVectors(end,start);
    mesh.scale.y = delta.length()/length;
    delta.normalize();
    normal.set(1,0,0).cross(delta).normalize();
    side.crossVectors(delta,normal);
    mesh.quaternion.setFromRotationMatrix(basis.makeBasis(side,delta,normal));
  }
  function posePair(proximal, distal, start, end, pole, a, b) {
    line.subVectors(end,start);
    const d = line.length();
    line.normalize();
    const span = (a*a - b*b + d*d) / (2*d);
    bend.copy(pole).addScaledVector(line,-line.dot(pole)).normalize();
    joint.copy(start).addScaledVector(line,span).addScaledVector(bend,Math.sqrt(Math.max(0,a*a-span*span)));
    align(proximal,start,joint,a);
    align(distal,joint,end,b);
  }

  return {T,v,body,tau,shell,part,posePair};
}
