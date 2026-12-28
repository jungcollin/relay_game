(function relayRunStateFactory(root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.RelayRunState = api;
})(typeof window !== "undefined" ? window : null, function createRelayRunState() {
  "use strict";

  function cloneStage(stage) {
    if (!stage) return null;
    return {
      id: stage.id,
      title: stage.title,
      path: stage.path,
      creator: stage.creator,
      genre: stage.genre,
      clearCondition: stage.clearCondition,
      supportsPortrait: stage.supportsPortrait === true,
    };
  }

  function emptyRun(pool) {
    return {
      pool: pool || [],
      remaining: [],
      runId: "",
      status: "idle",
      clearCount: 0,
      history: [],
      unavailableStageIds: [],
      currentStage: null,
      runDurationSec: 0,
      outcome: null,
    };
  }

  function addDuration(state, durationSec) {
    var value = Number(durationSec);
    if (!Number.isFinite(value) || value <= 0) return state.runDurationSec;
    return Number((state.runDurationSec + value).toFixed(1));
  }

  function continueRun(state, previousId, assignedId) {
    var remaining = state.remaining;
    if (!remaining.length) {
      remaining = state.pool.filter((stage) => !state.unavailableStageIds.includes(stage.id));
    }
    if (!remaining.length) {
      return Object.assign({}, state, { currentStage: null, status: "incomplete", outcome: "incomplete" });
    }
    // 새 바퀴의 첫 게임과 직전 게임이 겹치지 않게 한다.
    var last = previousId || state.history.at(-1);
    var choices = remaining.length > 1 ? remaining.filter((stage) => stage.id !== last) : remaining;
    var next = assignedId
      ? state.pool.find((stage) => stage.id === assignedId)
      : choices[Math.floor(Math.random() * choices.length)];
    return Object.assign({}, state, {
      remaining: remaining.filter((stage) => stage.id !== next.id),
      currentStage: cloneStage(next),
      status: "loading",
    });
  }

  function beginRun(state, runId, previousId, assignedId) {
    var next = emptyRun(state.pool);
    next.runId = runId;
    return continueRun(next, previousId, assignedId);
  }

  function reduce(state, event) {
    event = event || {};
    var type = event.type;
    var stageId = event.stageId;

    if (type === "begin-run") {
      return beginRun(state, event.runId || "", event.previousId, event.assignedId);
    }

    if (type === "stage-ready") {
      if (state.status !== "loading" || !state.currentStage || stageId !== state.currentStage.id) {
        return state;
      }
      return Object.assign({}, state, {
        status: "playing",
        currentStage: Object.assign({}, state.currentStage, event.meta || {}),
      });
    }

    if (type === "stage-cleared") {
      if (state.status !== "playing" || !state.currentStage || stageId !== state.currentStage.id) {
        return state;
      }
      var history = state.history.concat(stageId);
      return Object.assign({}, state, {
        history: history,
        clearCount: state.clearCount + 1,
        runDurationSec: addDuration(state, event.durationSec),
        status: "await-advance",
      });
    }

    if (type === "stage-failed") {
      if (state.status !== "playing" || !state.currentStage || stageId !== state.currentStage.id) {
        return state;
      }
      return Object.assign({}, state, {
        runDurationSec: addDuration(state, event.durationSec),
        status: "gameover",
        outcome: "failed",
      });
    }

    if (type === "load-failed") {
      if (state.status !== "loading" || !state.currentStage || stageId !== state.currentStage.id) {
        return state;
      }
      return Object.assign({}, state, {
        status: "load-error",
        unavailableStageIds: state.unavailableStageIds.concat(stageId),
      });
    }

    if (type === "continue") {
      if (state.status !== "await-advance" && state.status !== "load-error") {
        return state;
      }
      return continueRun(state, null, event.assignedId);
    }

    return state;
  }

  function isCurrentStageMessage(state, message, expectedToken) {
    if (!message || message.channel !== "one-life-relay-stage") return false;
    if (!expectedToken || message.token !== expectedToken) return false;
    if (!message.payload || typeof message.payload !== "object") return false;
    var payloadStageId = message.type === "ready" ? message.payload.id : message.payload.stageId;
    return Boolean(state.currentStage && payloadStageId === state.currentStage.id);
  }

  function isTypingTarget(target) {
    if (!target || typeof target !== "object") return false;
    var tag = String(target.tagName || "").toUpperCase();
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    if (target.isContentEditable) return true;
    return false;
  }

  function isInteractiveTarget(target) {
    var node = target;
    var hops = 0;
    while (node && hops < 12) {
      if (isTypingTarget(node)) return true;
      var tag = String(node.tagName || "").toUpperCase();
      if (tag === "BUTTON" || tag === "A" || tag === "SUMMARY" || tag === "LABEL") return true;
      var role = "";
      if (typeof node.getAttribute === "function") {
        role = String(node.getAttribute("role") || "");
      } else if (node.role) {
        role = String(node.role);
      }
      if (role === "button" || role === "link") return true;
      node = node.parentElement || node.parentNode || null;
      hops += 1;
    }
    return false;
  }

  function shouldAcceptOverlayShortcut(options) {
    options = options || {};
    if (options.overlayHidden) return false;
    if (options.modalOpen) return false;
    if (isInteractiveTarget(options.target)) return false;
    return true;
  }

  return {
    emptyRun: emptyRun,
    beginRun: beginRun,
    reduce: reduce,
    isCurrentStageMessage: isCurrentStageMessage,
    isTypingTarget: isTypingTarget,
    isInteractiveTarget: isInteractiveTarget,
    shouldAcceptOverlayShortcut: shouldAcceptOverlayShortcut,
  };
});
