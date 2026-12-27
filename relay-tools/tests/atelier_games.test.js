const { checkStages } = require("./stage_inputs");

const drivers = {
  "forge-strike": (s, { tap, hold, i }, { gauge: [v, a, b] }) => {
    if (s.phase === "forge" && !s.cooldown && v > .73 && v < b)
      tap(.5 + (-.99 + [2, 1, 3, 0, 4, 5][s.done] * .407) / 5.36, .475);
    if (s.phase === "cool") hold(i.held ? v < b - .065 : v < a + .064);
  },
  "iron-quench": (s, { hold }, { gauge: [v, a, b] }) => {
    if (s.phase === "heat" && v > .71) return hold(true);
    if (s.phase === "dip" && v >= (a + b) / 2) hold(false);
  },
  "glass-blowing": (s, { hold, i }, { gauge: [v, a, b] }) => {
    hold(!s.cooldown && (i.held ? v < b - .06 : v < a + .064));
  },
  "bellows-heart": (s, { tap }) => { if (s.left < .08) tap(); },
  "damascus-fold": (s, { i, hold, tap, move }) => {
    if (s.phase === "heat") hold(!s.cooldown && s.heat < .749);
    else if (s.phase === "fold") tap();
    else if (s.phase === "work" && !s.cooldown) move(i.x > .5 ? .34 : .66, .51);
    else if (s.phase === "temper") hold(i.held ? s.heat < .58 : s.heat < .49);
  },
  "kiln-orbit": (s, { i, move }) => {
    if (!i.held || Math.abs(s.spin - 1.24) > .27)
      move(Math.max(.57, Math.min(.79, (i.held ? i.x : .58) + (1.24 - s.spin) * .065)), .55);
  },
  "celadon-crack": (s, { hold, move, i }, { gauge: [, a, b] }) => {
    if (s.phase === "cool") {
      const aim = (a + b) / 2 / (.83 + .21 * s.heat);
      if (Math.abs(aim - s.damper) > .044) move(.49, .5 + (.5 - aim) / 1.53);
    } else hold(s.phase === "inspect" && !i.drag);
  },
  "star-mold": (s, { i, hold, move }) => {
    const j = s.fill.findIndex(v => v < 1);
    if (j < 0) return hold(false);
    const a = j * Math.PI * .4, x = .5 + Math.sin(a) * .209, y = .5 - Math.cos(a) * .141;
    if (!i.held || Math.abs(x - i.x) + Math.abs(y - i.y) > .02) move(x, y);
  },
  "meteor-anvil": (s, { i, move, tap, hold }) => {
    if (s.phase === "fall" && (!i.held || Math.hypot(s.tx - s.aimX, s.tz - s.aimZ) > .13))
      move(.5 + s.tx / 5.06, .5 + s.tz / 5.74);
    else if (s.phase === "strike") {
      if (i.held) hold(false);
      else if (s.temp < .65) tap();
    }
  },
  "boiler-band": (s, { choice }, { gauge: [v, a, b] }) => {
    if (s.elapsed % .41 >= .101) return;
    const delta = (a + b) / 2 - v - s.flow * .223;
    const want = delta > .096 ? 1 : delta > .041 ? 0 : delta < -.11 ? 3 : delta < -.041 ? 2 : -1;
    const n = s.open.findIndex((open, j) => open && j !== want);
    if (n >= 0) choice(n);
    else if (want >= 0 && !s.open[want]) choice(want);
  },
  "blast-charge": (s, { choice, move, i, hold }, { choices }) => {
    if (s.cooldown) return hold(false);
    const q = choices.slice(0, 3).map(c => +c.at(-1));
    const n = (s.heat < .52 ? [0, 1, 2] : [1, 0, 2]).find(n => q[n]);
    if (i.held && i.choice === 3) return;
    if (i.held) return hold(false);
    if (n == null && s.heat > .52 && s.heat < .66) return hold(true, .5, .5, 3);
    const air = Math.min(.94, Math.max(.19, .57 + (.58 - s.heat) * 2.58));
    if (Math.abs(air - s.air) > .15) move(.52, .5 + (.5 - air) / 1.61);
    else if (s.skip < 0 && n != null) choice(n);
  },
  "rotary-kiln": (s, { i, hold, move }) => {
    const fast = s.stone < .215 || s.fire === 1;
    if ((s.goal > .48) !== fast) move(fast ? .74 : .254, .484);
    else hold(i.held ? s.fuel < .805 : s.fuel < .511);
  },
  "whiskey-cut": (s, { i, hold, move, choice }, { gauge: [v, a, b] }) => {
    if (i.held) hold(false);
    else if (s.done !== s.cut) choice(s.done);
    else if (Math.abs(s.heat - (a + b) / 2) > .036) move(.49, .5 + (.5 - (a + b) / 2) / 1.58);
  },
  "farrier-nail": (s, { i, hold, tap, move }) => {
    if (s.cooldown) return;
    if (s.phase === "seat" && Math.abs(s.angle - s.target) > .058)
      move(.5 + (s.target - .5) / 1.72, .53);
    else if (i.held) hold(false);
    else if (s.phase === "nail" && s.timing > .658) tap();
  },
};

if (require.main === module) checkStages(drivers);
module.exports = drivers;
