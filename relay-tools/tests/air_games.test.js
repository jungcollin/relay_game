const { checkStages } = require("./stage_inputs");

const drivers = {
  "solstice-glider": (s, { i, move }) => {
    const game = require("../../community-stages/solstice-glider/game");
    const mark = game.next(s);
    const far = mark.z - s.z > 33;
    const x = .5 + (far ? 0 : mark.offset) / 28, y = .5 - ((far ? 8.73 : mark.h) - 6.5) / 29;
    if (!i.held || Math.abs(x - i.x) + Math.abs(y - i.y) > .01) move(x, y);
  },
  "dune-skimmer": (s, { i, move }) => {
    const g = require("../../community-stages/dune-skimmer/game");
    const p = g.next(s);
    const dx = (p.z - s.z < 33 ? p.x : g.mid(s.z + 12)) - s.x;
    const x = Math.max(.16, Math.min(.84, .5 + dx * .037 - s.vx * .008));
    const y = s.breach >= 0 && s.breach < 3 ? .8 : .18;
    if (!i.held || i.y !== y || Math.abs(i.x - x) > .055) move(x, y);
  },
  "dust-devil": (s, { i, move }) => {
    const aim = s.exit ? (15 - s.x) * .28 - s.vx * .089 : (s.band - s.r) * .82 - s.vr * .073 + .17;
    const x = .5 + Math.min(1, Math.max(-1, aim)) / 3.78;
    const y = s.exit && s.y < 31.71 ? .8 : .35;
    if (!i.held || i.y !== y || Math.abs(i.x - x) > .065) move(x, y);
  },
  "airship-ballast": (s, { i, move, hold }) => {
    const p = require("../../community-stages/airship-ballast/game").next(s);
    const turn = (p.x - s.x - s.vx * .39) * .56 - s.wind * .218;
    const lift = (p.y - s.y - s.vy * .683) * .59 - (s.gas - s.sand) * .53;
    const x = .5 + Math.min(1, Math.max(-1, turn)) / 3.44;
    const y = .5 - Math.min(1, Math.max(-1, lift)) / 3.51;
    if (!i.held || Math.abs(x - i.x) + Math.abs(y - i.y) > .078) move(x, y);
  },
  "weather-sonde": (s, { i, hold, tap }) => {
    if (s.burst > .14 || s.y > 19 && s.vy > .27) hold(true);
    else if (i.held) hold(false);
    else if (s.y < 18.33 && s.vy < .57 && !s.cooldown) tap();
    else if (s.vy < -.07 && s.y < 20) tap();
  },
  "cloud-scoop": (s, { i, move, hold }) => {
    const g = require("../../community-stages/cloud-scoop/game");
    const p = s.carry === -1 ? g.sheep(s, s.done) : g.pen;
    if (s.cooldown) return;
    if (i.held && g.d(p, s) < .045 && (s.carry !== -1 || g.nearby(s, true) < 0)) hold(false);
    else if (!i.held || g.d(i, p) > .057) move(p.x, p.y);
  },
  "parachute-drop": (s, { i, move, hold, tap }) => {
    const c = s.cargo;
    if (s.wait > 0) hold(false);
    else if (!c) {
      if ((s.target - s.x) * s.dir < 4.5 + 1.7 * s.wind * s.dir) tap();
    } else if (c.open) {
      const aim = (s.target - c.x - .481 * c.vx) * .88 - s.wind;
      const x = .5 + Math.max(-1, Math.min(1, aim / 1.92)) / 3;
      if (!i.held || Math.abs(x - i.x) > .076) move(x, .55);
    }
  },
  "crane-lift": (s, { i, move, hold, choice }) => {
    const g = require("../../community-stages/crane-lift/game");
    const p = g.next(s);
    if (s.fold !== (g.upcoming(s) - s.z < 6) && !s.cooldown) {
      hold(false);
      choice(0);
    }
    if (Math.abs(s.aim - p.x) > .01) move(.5 + p.x / 15.4, .437);
  },
  "ribbon-kite": (s, { i, move, hold }) => {
    const p = require("../../community-stages/ribbon-kite/game").next(s);
    const x = .5 + (p.x - .36 * s.wind) / 23.3, y = .5 + (10.351 - p.y) / 23.5;
    if (s.tension > .873) hold(false);
    else if (!i.held || Math.abs(x - i.x) + Math.abs(y - i.y) > .055) move(x, y);
  },
  "organ-flight": (s, { i, move, hold, choice }) => {
    const p = require("../../community-stages/organ-flight/game").next(s);
    if (s.wait > 0 && s.aligned) {
      hold(false);
      choice(0);
    } else if (!s.dash) {
      const x = .5 + p.x / 13.6, y = .5 - p.y / 11.35;
      if (!i.held || Math.abs(x - i.x) + Math.abs(y - i.y) > .047) move(x, y);
    }
  },
  "needle-canyon": (s, { i, move, hold }) => {
    const p = require("../../community-stages/needle-canyon/game").next(s);
    const x = .5 + (p?.x || 0) / 14.03;
    if (p && Math.abs(p.x - s.aim) > .01) move(x, .53);
    else hold(s.rain > 0 && s.rain < 1.03, x, .56);
  },
  "echo-sonar": (s, { i, hold, choice, move }) => {
    const g = require("../../community-stages/echo-sonar/game");
    const m = g.next(s);
    if (m.z - s.z < 23 && s.tag !== s.index && !s.cooldown) {
      hold(false);
      choice(0);
    }
    const p = m.z - s.z < 12 ? m : g.channel(s.z + 3);
    const x = .5 + p.x / 15.123, y = .5 - p.y / 13.721;
    if (!i.held || Math.abs(x - i.x) + Math.abs(y - i.y) > .054) move(x, y);
  },
  "falcon-dive": (s, { i, hold, move }) => {
    const p = require("../../community-stages/falcon-dive/game").next(s);
    const x = .5 + p.x / 17.426;
    if (s.pull || p.z - s.z > s.reach + 1.2) hold(false);
    else if (!i.held) hold(true, x, .57);
    else if (Math.abs(x - i.x) > .027) move(x, .57);
  },
  "owl-silent": (s, { i, move, hold, choice }) => {
    const g = require("../../community-stages/owl-silent/game");
    const p = g.next(s);
    const light = g.lights.find(q => q.z > s.z + 3);
    if (!s.dive && Math.abs(p.z - s.z - s.reach) < .56) {
      hold(false);
      choice(0);
    } else {
      const x = .5 + (p.z - s.z < 16 ? p.x : light.x) / 18.2;
      if (!i.held || Math.abs(x - i.x) > .042) move(x, .45);
    }
  },
  "raven-mail": (s, { i, hold }) => {
    if (s.delay > 0 || s.flight >= 0) return;
    const g = require("../../community-stages/raven-mail/game");
    const p = g.raven(s, s.travel + .4);
    if (!i.held && s.age > 1.36 && Math.abs(p.x) < 3) hold(true, .5 + (p.x - s.wind) / 17.33, .5 - p.y / 12.46);
    else if (i.hold >= .39) hold(false);
  },
  "pigeon-loft": (s,{move,hold,tap,i})=>{
    const p = s.flock.find(b => b?.follow && !b.landing) || s.flock.find(b => b && !b.landing);
    if (!p || s.flock.some(b => b?.landing)) return;
    if (!p.follow) move(.5 + p.x/18,.5 - p.z/18);
    else if (Math.hypot(p.x, p.z+3.94) < 1.8 && !s.cooldown) {
      hold(false);
      tap(.5,.72);
    } else if (!i.held || Math.abs(s.z+3.94) > .2) move(.5,.5+3.94/18);
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
