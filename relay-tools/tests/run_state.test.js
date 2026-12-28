const test = require("node:test");
const assert = require("node:assert/strict");
const RelayRunState = require("../../app/domain/run-state.js");

// 첫 후보를 뽑아 각 상태 전이를 재현한다.
test.beforeEach((t) => t.mock.method(Math, "random", () => 0));

const route = [
  { id: "a", title: "A" },
  { id: "b", title: "B" },
  { id: "c", title: "C" },
  { id: "d", title: "D" },
  { id: "e", title: "E" },
];

function playThrough(state, stageId) {
  state = RelayRunState.reduce(state, { type: "stage-ready", stageId });
  state = RelayRunState.reduce(state, { type: "stage-cleared", stageId, durationSec: 1.2 });
  return RelayRunState.reduce(state, { type: "continue" });
}

test("begin-run loads the first remaining stage", () => {
  const started = RelayRunState.reduce(RelayRunState.emptyRun(route), { type: "begin-run", runId: "run-1" });
  assert.equal(started.runId, "run-1");
  assert.equal(started.status, "loading");
  assert.equal(started.currentStage.id, "a");
  assert.equal(started.clearCount, 0);
});

test("portrait support follows the individual stage across relay transitions", () => {
  const mixed = [{ ...route[0], supportsPortrait: true }, route[1]];
  const run = RelayRunState.reduce(RelayRunState.emptyRun(mixed), { type: "begin-run", runId: "mixed" });
  assert.equal(run.currentStage.supportsPortrait, true);
  assert.equal(playThrough(run, "a").currentStage.supportsPortrait, false);
});

test("cleared and failed events apply only once from playing", () => {
  let state = RelayRunState.reduce(RelayRunState.emptyRun(route), { type: "begin-run", runId: "run-1" });
  state = RelayRunState.reduce(state, { type: "stage-ready", stageId: "a" });
  const cleared = RelayRunState.reduce(state, { type: "stage-cleared", stageId: "a", durationSec: 2 });
  const clearedAgain = RelayRunState.reduce(cleared, { type: "stage-cleared", stageId: "a", durationSec: 9 });
  assert.equal(cleared.status, "await-advance");
  assert.equal(cleared.clearCount, 1);
  assert.equal(cleared.runDurationSec, 2);
  assert.equal(clearedAgain.runDurationSec, 2);
  assert.deepEqual(clearedAgain.history, ["a"]);

  let failed = RelayRunState.reduce(state, { type: "stage-failed", stageId: "a", durationSec: 3, stageTitle: "A" });
  const failedAgain = RelayRunState.reduce(failed, { type: "stage-failed", stageId: "a", durationSec: 8, stageTitle: "A" });
  const clearAfterFail = RelayRunState.reduce(failed, { type: "stage-cleared", stageId: "a", durationSec: 8 });
  assert.equal(failed.status, "gameover");
  assert.equal(failed.outcome, "failed");
  assert.equal(failedAgain.runDurationSec, 3);
  assert.equal(clearAfterFail.status, "gameover");
});

test("old stage ids and ready/fail during the wrong status are ignored", () => {
  let state = RelayRunState.reduce(RelayRunState.emptyRun(route), { type: "begin-run", runId: "run-1" });
  const ignoredReady = RelayRunState.reduce(state, { type: "stage-ready", stageId: "b" });
  assert.equal(ignoredReady.status, "loading");
  state = RelayRunState.reduce(state, { type: "stage-ready", stageId: "a" });
  const ignoredClear = RelayRunState.reduce(state, { type: "stage-cleared", stageId: "b", durationSec: 4 });
  assert.equal(ignoredClear.status, "playing");
  assert.equal(ignoredClear.clearCount, 0);
});

test("모든 게임이 열리지 않으면 점수 없이 중단한다", () => {
  let state = RelayRunState.reduce(RelayRunState.emptyRun(route), { type: "begin-run", runId: "run-1" });
  for (let i = 0; i < route.length; i += 1) {
    assert.equal(state.status, "loading");
    state = RelayRunState.reduce(state, { type: "load-failed", stageId: state.currentStage.id });
    assert.equal(state.status, "load-error");
    state = RelayRunState.reduce(state, { type: "continue" });
  }
  assert.equal(state.status, "incomplete");
  assert.equal(state.outcome, "incomplete");
  assert.equal(state.clearCount, 0);
  assert.notEqual(state.status, "complete");
});

test("건너뛴 게임은 다음 바퀴에도 제외하고 직전 게임을 연달아 내지 않는다", () => {
  let state = RelayRunState.beginRun(RelayRunState.emptyRun(route), "run-1");
  for (const stage of route.slice(0, 4)) state = playThrough(state, stage.id);
  state = RelayRunState.reduce(state, { type: "load-failed", stageId: "e" });
  state = RelayRunState.reduce(state, { type: "continue" });
  assert.equal(state.clearCount, 4);
  for (let i = 0; i < 10; i++) {
    assert.notEqual(state.currentStage.id, "e");
    assert.notEqual(state.currentStage.id, state.history.at(-1));
    state = playThrough(state, state.currentStage.id);
  }
  assert.equal(state.clearCount, 14);
});

test("검수된 게임을 중복 없이 모두 통과해도 도전과 기록이 이어진다", () => {
  const daily = require("../../app/domain/daily-v2.js");
  const rules = require("../../content/daily-rules.json");
  const pool = daily.eligiblePool(require("../../content/catalog.json").entries, rules, daily.getKstDateKey());
  assert.ok(pool.length > 5);
  let state = RelayRunState.beginRun(RelayRunState.emptyRun(pool), "run-1");
  const ids = new Set();
  for (let i = 0; i < pool.length; i++) {
    ids.add(state.currentStage.id);
    state = playThrough(state, state.currentStage.id);
  }
  assert.equal(ids.size, pool.length);
  assert.equal(state.status, "loading");
  assert.equal(state.clearCount, pool.length);
  assert.notEqual(state.currentStage.id, state.history.at(-1));
  state = playThrough(state, state.currentStage.id);
  assert.equal(state.clearCount, pool.length + 1);
  assert.equal(state.history.length, pool.length + 1);
});

test("바로 재도전하면 첫 게임을 바꾸고 통과 기록을 초기화한다", () => {
  const state = RelayRunState.beginRun(RelayRunState.emptyRun(route), "run-2", "a");
  assert.equal(state.currentStage.id, "b");
  assert.equal(state.clearCount, 0);
  assert.ok(state.remaining.some((item) => item.id === "a"));
});

test("isCurrentStageMessage rejects other tokens and stage ids", () => {
  let state = RelayRunState.reduce(RelayRunState.emptyRun(route), { type: "begin-run", runId: "run-1" });
  const token = "token-a";
  assert.equal(
    RelayRunState.isCurrentStageMessage(state, {
      channel: "one-life-relay-stage",
      type: "ready",
      token,
      payload: { id: "a" },
    }, token),
    true,
  );
  assert.equal(
    RelayRunState.isCurrentStageMessage(state, {
      channel: "one-life-relay-stage",
      type: "cleared",
      token: "other",
      payload: { stageId: "a" },
    }, token),
    false,
  );
  assert.equal(
    RelayRunState.isCurrentStageMessage(state, {
      channel: "one-life-relay-stage",
      type: "failed",
      token,
      payload: { stageId: "b" },
    }, token),
    false,
  );
});

test("overlay Enter is ignored while typing, in a modal, or on another control", () => {
  assert.equal(RelayRunState.shouldAcceptOverlayShortcut({ overlayHidden: true }), false);
  assert.equal(RelayRunState.shouldAcceptOverlayShortcut({
    overlayHidden: false,
    modalOpen: true,
    target: { tagName: "DIV" },
  }), false);
  assert.equal(RelayRunState.shouldAcceptOverlayShortcut({
    overlayHidden: false,
    modalOpen: false,
    target: { tagName: "INPUT" },
  }), false);
  assert.equal(RelayRunState.shouldAcceptOverlayShortcut({
    overlayHidden: false,
    modalOpen: false,
    target: { tagName: "TEXTAREA" },
  }), false);
  assert.equal(RelayRunState.shouldAcceptOverlayShortcut({
    overlayHidden: false,
    modalOpen: false,
    target: { tagName: "DIV", isContentEditable: true },
  }), false);
  assert.equal(RelayRunState.shouldAcceptOverlayShortcut({
    overlayHidden: false,
    modalOpen: false,
    target: { tagName: "BUTTON" },
  }), false);
  assert.equal(RelayRunState.shouldAcceptOverlayShortcut({
    overlayHidden: false,
    modalOpen: false,
    target: { tagName: "A" },
  }), false);
  assert.equal(RelayRunState.shouldAcceptOverlayShortcut({
    overlayHidden: false,
    modalOpen: false,
    target: { tagName: "SPAN", parentElement: { tagName: "BUTTON" } },
  }), false);
  assert.equal(RelayRunState.shouldAcceptOverlayShortcut({
    overlayHidden: false,
    modalOpen: false,
    target: { tagName: "DIV" },
  }), true);
});
