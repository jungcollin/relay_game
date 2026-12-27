const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const THREE = require("../../community-stages/vendor/three/three.min");

const sdk = { THREE };
vm.runInNewContext(fs.readFileSync(require.resolve("../../community-stages/sdk/v2/rigid"), "utf8"), sdk);

test("repeated parts stay attached to a moving parent without freezing controls", () => {
  const root = new THREE.Group();
  root.position.set(-3, 1, 8);
  const rail = new THREE.Group(), wheel = new THREE.Group();
  root.add(rail, wheel);
  rail.rotation.y = 0.7;
  const paint = new THREE.MeshStandardMaterial();
  const expected = [];
  for (let i = 0; i < 4; i++) {
    const part = new THREE.Mesh(new THREE.BoxGeometry(), paint);
    part.scale.set(2, 0.7, 0.51);
    part.position.x = i;
    part.castShadow = true;
    rail.add(part);
    wheel.add(part.clone());
    expected.push(part.getWorldPosition(new THREE.Vector3()));
  }
  sdk.batchRigid(root, { moving: [wheel] });
  const batch = root.children.find(child => child.isInstancedMesh);
  assert.equal(batch.count, 4);
  assert.equal(batch.material, paint);
  assert.equal(batch.castShadow, true);
  assert.equal(wheel.children.length, 4);
  root.position.z += 4;
  wheel.rotation.x += 0.51;
  root.updateMatrixWorld();
  expected.forEach((point, i) => {
    const pose = new THREE.Matrix4();
    batch.getMatrixAt(i, pose);
    const now = new THREE.Vector3().setFromMatrixPosition(pose).applyMatrix4(batch.matrixWorld);
    point.z += 4;
    assert.ok(point.distanceTo(now) < 1e-5);
  });
});

test("course sections return on retry and stay visible near a boundary", () => {
  const batches = [];
  const course = sdk.courseSections({
    scene: { fog: { far: 68 } },
    instances(g, m, items) {
      const batch = { z: items.map(row => row[2]) };
      batches.push(batch);
      return batch;
    },
  });
  const route = [-3, 0, 23, 24, 68, 130, 200];
  course.add(null, null, route.map(z => [0, 1, z]));
  for (const d of [0, 23, 24, 82, 131, 200, 0]) {
    course.show(d);
    const visible = batches.filter(b => b.visible).flatMap(b => b.z);
    assert.ok(visible.length < route.length);
    for (const z of route.filter(z => z >= d - 10 && z <= d + 68)) assert.ok(visible.includes(z));
  }
});
