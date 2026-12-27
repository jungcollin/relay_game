"use strict";

const RiftRun = (() => {
  // Distances are measured along the ice, independent of the chase camera.
  const goal = 560;
  const edge = 5.4;
  const flight = 0.87;
  const step = 1 / 120;
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const rifts = [
    // Start, end, left and right edges. A full-width break needs a jump.
    [54, 69, -1.55, 1.55],
    [102, 105.4, -6, 6],
    [145, 160, -6, 0.6],
    [193, 209, -0.4, 6],
    [240, 244.1, -6, 6],
    [278, 297, -2, 2],
    [323, 340, -6, 1.1],
    [368, 372.6, -6, 6],
    [407, 424, -1.2, 6],
    [450, 466, -6, 1.2],
    [488, 493, -6, 6],
    [524, 529, -6, 6],
  ].map(([start, end, left, right]) => ({
    start, end, left, right, gap: left < -edge && right > edge,
  }));
  const gates = [
    [25, -1.6], [62, -3.2], [88, 0.4], [119, 2.6], [154, 3.3],
    [178, 0.6], [201, -3.4], [259, -1.1], [287, 3.6], [333, 3.7],
    [353, 0], [389, -2.4], [418, -3.6], [459, 3.5], [510, 0], [549, -2.8],
  ];
  const gateRadius = 1.32;

  function newRun() {
    return {
      mode: "menu", elapsed: 0, z: 0, x: 0, y: 0, vx: 0, speed: 10.7,
      air: 0, land: 0, grace: 0, spin: 0, spinAt: 0, rotation: 0,
      gate: 0, passed: 0, next: 0, points: 0, combo: 0, best: 0, boost: 0,
      notice: "", noticeTime: 0, hit: "", airGap: false,
    };
  }

  function cue(s) {
    const r = rifts[s.next];
    if (!r || s.mode !== "running") return "";
    if (s.gate === 0) {
      const dx = gates[0][1] - s.x;
      if (Math.abs(dx) < gateRadius * .7) return "깃발 사이로 직진";
      return dx < 0 ? "← 왼쪽 깃발로 끌기" : "오른쪽으로 살짝 →";
    }
    const d = r.start - s.z;
    if (d > s.speed * 2.2) return "";
    if (r.gap) {
      if (s.air) return "";
      return (r.end - s.z) < s.speed * (flight - 0.05) ? "지금 점프" : "점프 준비";
    }
    if (s.x > r.right + 0.45 || s.x < r.left - 0.45) return "";
    if (r.left < -edge) return "오른쪽 →";
    if (r.right > edge) return "← 왼쪽";
    return "← 양옆으로 →";
  }

  function jump(s) {
    if (s.mode !== "running") return;
    if (!s.air) {
      s.air = step;
      s.land = 0;
      s.grace = 0;
      s.spin = 0;
      s.airGap = false;
      s.hit = "jump";
    } else if (!s.spin && s.air > 0.08 && s.air < 0.42) {
      s.spin = s.vx < -0.1 ? -1 : 1;
      s.spinAt = s.air;
      s.hit = "spin";
    }
  }

  function reward(s, label, value) {
    s.combo++;
    s.best = Math.max(s.best, s.combo);
    const bonus = value * Math.min(5, s.combo);
    s.points += bonus;
    s.boost = Math.min(2.2, s.boost + 1.15);
    s.notice = label + "  +" + bonus.toLocaleString("ko-KR");
    s.noticeTime = 1.15;
    s.hit = "bonus";
  }

  function tick(s, steer) {
    if (s.mode !== "running") return;
    const dt = step;
    s.elapsed += dt;
    s.noticeTime = Math.max(0, s.noticeTime - dt);
    s.land = Math.max(0, s.land - dt);
    s.boost = Math.max(0, s.boost - dt * 0.43);
    s.speed = 10.7 + s.z / goal * 3.5 + s.boost;
    s.vx += (clamp(steer, -1, 1) * 8.4 - s.vx) * (s.air ? 5 : 13) * dt;
    s.x = clamp(s.x + s.vx * dt, -edge, edge);
    if (Math.abs(s.x) === edge) s.vx = 0;
    s.z = Math.min(goal, s.z + dt * s.speed);

    const r = rifts[s.next];
    const over = r && s.z >= r.start && s.z <= r.end &&
      s.x > r.left - 0.22 && s.x < r.right + 0.22;

    if (s.air) {
      if (over && r.gap) s.airGap = true;
      s.air += dt;
      const t = s.air / flight;
      s.y = 4.6 * t * (1 - t);
      if (s.spin) {
        const u = clamp((s.air - s.spinAt) / (flight - s.spinAt - 0.055), 0, 1);
        s.rotation = s.spin * u * u * (3 - 2 * u) * Math.PI * 2;
      }
      if (t >= 1) {
        s.air = s.rotation = s.y = 0;
        s.land = 0.3;
        s.hit = "land";
        if (!over && s.airGap) reward(s, s.spin ? "360° 회전" : "균열 통과", s.spin ? 300 : 100);
        s.spin = 0;
      }
    }

    if (r && s.z > r.end) s.next++;
    // Allow a late take-off but never a second jump after landing inside a rift.
    s.grace = over && !s.air ? s.grace + dt : 0;
    if (s.grace > 0.075 || (s.grace && s.land > 0)) {
      s.mode = "failed";
      s.hit = "fall";
      return;
    }
    const gate = gates[s.gate];
    if (gate && s.z >= gate[0]) {
      if (Math.abs(s.x - gate[1]) < gateRadius) {
        s.passed++;
        reward(s, "깃발 통과", 50);
      } else {
        s.combo = 0;
      }
      s.gate++;
    }
    if (s.z >= goal) {
      s.mode = "cleared";
      s.hit = "finish";
    }
  }

  return { goal, edge, flight, step, clamp, rifts, gates, gateRadius, newRun, cue, jump, tick };
})();
if (typeof module !== "undefined") module.exports = RiftRun;
