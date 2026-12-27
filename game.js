const COMMUNITY_STAGE_REGISTRY = window.COMMUNITY_STAGE_REGISTRY || [];
const home = window.RelayHome;
const byId = (id) => document.getElementById(id);
let relayFrameEl = byId("relay-frame");
const homeViewEl = byId("home-view");
const playViewEl = byId("play-view");
const stageFrameEl = byId("stage-frame");
const stageCoverEl = byId("stage-cover");
const runStageTitleEl = byId("run-stage-title");
const runStageCopyEl = byId("run-stage-copy");
const runClearCountEl = byId("run-clear-count");
const relayOverlayEl = byId("relay-overlay");
const relayOverlayTitleEl = byId("relay-overlay-title");
const relayOverlayCopyEl = byId("relay-overlay-copy");
const relayOverlayStatusEl = byId("relay-overlay-status");
const relayRestartBtn = byId("relay-restart");
const relaySecondaryActionBtn = byId("relay-secondary-action");
const relayShareActionBtn = byId("relay-share-action");
const resultLegsEl = byId("result-legs");
const startRelayBtn = byId("start-relay");
const courseCopyEl = byId("course-copy");

const STAGE_READY_TIMEOUT_MS = 20000;

const state = {
  runId: "",
  clearCount: 0,
  history: [],
  unavailableStageIds: [],
  currentStage: null,
  status: "idle",
  transitionTimer: 0,
  readyTimer: 0,
  overlayPrimaryAction: "restart",
  overlaySecondaryAction: "",
  runDurationSec: 0,
  stageMessageToken: "",
  dailyDateKey: "",
  dailyRoute: [],
  challengeId: "",
  todayChallengeId: "",
  rulesRevision: 1,
  courseReady: false,
  rankedWrites: false,
  outcome: null,
  failedStageTitle: "",
};

function prepareDailyRoute(catalog, rules) {
  const kstToday =
    window.RelayDailyV2?.getKstDateKey() ||
    "";
  const params = new URLSearchParams(window.location.search);
  const requested = window.RelayResultPolicy?.parseChallengeId(
    params.get("challenge") || "",
  );
  const publishedRevision = (rules && rules.revision) || 1;
  const revision = requested ? requested.revision : publishedRevision;
  const dateKey = requested ? requested.dateKey : kstToday;
  state.dailyDateKey = dateKey || kstToday;
  state.rulesRevision = publishedRevision;
  state.todayChallengeId =
    window.RelayResultPolicy?.buildChallengeId(kstToday, publishedRevision) ||
    "";
  if (catalog && window.RelayDailyV2) {
    try {
      const entries = catalog.entries || catalog;
      const effectiveRules = Object.assign({}, rules || {}, { revision });
      const recentByDay = window.RelayDailyV2.historyBefore(
        entries,
        dateKey,
        effectiveRules,
      );
      const challenge = window.RelayDailyV2.buildChallenge(
        entries,
        dateKey,
        effectiveRules,
        recentByDay,
      );
      state.challengeId = challenge.id;
      state.dailyRoute = challenge.stages.map(
        (stage) =>
          COMMUNITY_STAGE_REGISTRY.find((entry) => entry.id === stage.id) ||
          stage,
      );
      state.rankedWrites = false;
      return;
    } catch (error) {
      console.warn("daily_v2_fallback", error);
    }
  }
  state.challengeId = state.todayChallengeId || "";
  state.dailyRoute =
    COMMUNITY_STAGE_REGISTRY.slice(0, 5);
}

function formatDurationLabel(durationSec) {
  if (!Number.isFinite(durationSec) || durationSec <= 0) {
    return "0.0초";
  }
  return `${durationSec.toFixed(1)}초`;
}

function normalizeStagePath(path) {
  return path?.startsWith("./")
    ? `./community-stages/${path.slice(2)}`
    : `./community-stages/${path || ""}`;
}

function showView(name) {
  homeViewEl.hidden = name !== "home";
  playViewEl.hidden = name !== "play";
  relayOverlayEl.hidden = name !== "result";
  document.body.dataset.view = name;
  window.scrollTo({ top: 0, behavior: "instant" });
}

// 첫 게임의 그림이 그대로 커져 플레이 화면이 된다.
function transitionToPlay(update) {
  const source = homeViewEl.hidden
    ? null
    : byId("daily-route-list").querySelector(".media");
  if (!source || !document.startViewTransition || window.RelayUI.reduced) {
    update();
    return;
  }
  source.style.viewTransitionName = "stage";
  const transition = document.startViewTransition(() => {
    source.style.viewTransitionName = "";
    update();
    stageCoverEl.style.viewTransitionName = "stage";
  });
  transition.finished
    .catch(() => {})
    .finally(() => {
      stageCoverEl.style.viewTransitionName = "";
    });
}

function showResult({
  outcome,
  title,
  copy,
  buttonLabel = "처음부터 다시",
  buttonAction = "restart",
  secondaryButtonLabel = "",
  secondaryButtonAction = "",
  shareVisible = false,
  status = "",
}) {
  state.overlayPrimaryAction = buttonAction;
  state.overlaySecondaryAction = secondaryButtonAction;
  relayOverlayEl.dataset.outcome = outcome;
  relayOverlayTitleEl.textContent = title;
  relayOverlayCopyEl.textContent = copy;
  relayOverlayStatusEl.textContent = status;
  relayRestartBtn.textContent = buttonLabel;
  relaySecondaryActionBtn.textContent = secondaryButtonLabel;
  relaySecondaryActionBtn.hidden = !secondaryButtonLabel;
  relayShareActionBtn.hidden = !shareVisible;
  home.renderResultLegs(
    state.dailyRoute,
    state,
    window.LikesClient?.getCachedVotes() || {},
  );
  showView("result");
  relayOverlayEl.focus({ preventScroll: true });
}

function updateRunHeader() {
  runClearCountEl.textContent = `${state.clearCount} / ${state.dailyRoute.length || 5}`;
  home.renderRunLegs(state.dailyRoute, state);
  if (!state.currentStage) return;
  const creator = window.RelayUI.bylineHtml(state.currentStage, state.rules)
    ? `만든이 ${window.RelayUI.creatorOf(state.currentStage).name} · `
    : "";
  runStageTitleEl.textContent = state.currentStage.title;
  runStageCopyEl.textContent = creator + state.currentStage.clearCondition;
}

function clearTransitionTimer() {
  window.clearTimeout(state.transitionTimer);
  state.transitionTimer = 0;
}

function clearReadyTimer() {
  window.clearTimeout(state.readyTimer);
  state.readyTimer = 0;
}

function applyRunEvent(event) {
  const next = window.RelayRunState.reduce(
    {
      dailyRoute: state.dailyRoute,
      runId: state.runId,
      status: state.status,
      clearCount: state.clearCount,
      history: state.history,
      unavailableStageIds: state.unavailableStageIds,
      currentStage: state.currentStage,
      runDurationSec: state.runDurationSec,
      outcome: state.outcome,
      failedStageTitle: state.failedStageTitle,
    },
    event,
  );
  state.runId = next.runId;
  state.status = next.status;
  state.clearCount = next.clearCount;
  state.history = next.history;
  state.unavailableStageIds = next.unavailableStageIds;
  state.currentStage = next.currentStage;
  state.runDurationSec = next.runDurationSec;
  state.outcome = next.outcome;
  state.failedStageTitle = next.failedStageTitle;
  return next;
}

function currentTodayChallengeId() {
  return (
    state.todayChallengeId ||
    window.RelayResultPolicy?.buildChallengeId(
      window.RelayDailyV2?.getKstDateKey() || state.dailyDateKey,
      state.rulesRevision || 1,
    ) ||
    ""
  );
}

function resultStatusLine(outcome, extra = {}) {
  if (!window.RelayResultPolicy) return "";
  return window.RelayResultPolicy.resultCopy({
    challengeId: state.challengeId,
    todayChallengeId: currentTodayChallengeId(),
    outcome,
    rankedWritesEnabled: state.rankedWrites,
    technical: extra.technical === true || outcome === "incomplete",
  });
}

function trackEvent(name, payload) {
  if (
    !window.RelayAnalytics ||
    !window.RelayApi ||
    !window.RelayApi.features ||
    !window.RelayApi.features.events
  )
    return;
  if (window.RelayLocalStore?.isAnalyticsOptedOut()) return;
  const event = window.RelayAnalytics.normalizeEvent(
    Object.assign(
      {
        name,
        challenge_id: state.challengeId,
      },
      payload || {},
    ),
  );
  if (!window.RelayAnalytics.shouldSend(event, { optOut: false })) return;
  window.RelayApi.request("/v1/events", {
    method: "POST",
    auth: true,
    body: event,
  }).catch(() => {});
}

function showTerminalResult(failure) {
  const total = state.dailyRoute.length || 5;
  const played = `누적 플레이 시간은 ${formatDurationLabel(state.runDurationSec)}입니다.`;
  if (state.status === "complete") {
    showResult({
      outcome: "all-clear",
      title: "다섯 게임을 모두 통과했습니다",
      copy: `목숨 하나로 오늘의 릴레이를 완주했습니다. ${played}`,
      shareVisible: true,
      status: resultStatusLine("all-clear"),
    });
    return;
  }

  if (state.status === "incomplete") {
    showResult({
      outcome: "incomplete",
      title: "여기까지 달렸습니다",
      copy: `${total}게임 중 ${state.clearCount}게임을 통과했습니다. 열리지 않은 게임이 있어 완주로 치지 않습니다. ${played}`,
      shareVisible: true,
      status: resultStatusLine("incomplete", { technical: true }),
    });
    return;
  }

  if (state.status === "gameover") {
    const reason =
      typeof failure?.reason === "string"
        ? failure.reason.trim().slice(0, 55)
        : "";
    const hint =
      typeof failure?.tip === "string" ? failure.tip.trim().slice(0, 90) : "";
    const cause = reason && hint ? `${reason}. ${hint} ` : "";
    showResult({
      outcome: "failed",
      title: `${state.failedStageTitle || "이번 게임"}에서 멈췄습니다`,
      copy: `${cause}${total}게임 중 ${state.clearCount}게임을 통과했습니다. 목숨은 하나라서 이번 도전은 여기까지입니다. ${played}`,
      secondaryButtonLabel: "이 게임 연습하기",
      secondaryButtonAction: "practice-failed",
      shareVisible: true,
      status: resultStatusLine("failed"),
    });
  }
}

function continueCurrentRun() {
  applyRunEvent({ type: "continue" });
  updateRunHeader();
  if (state.status === "loading" && state.currentStage) {
    loadStage(state.currentStage);
    return;
  }
  showTerminalResult();
}

function buildStageUrl(stage) {
  const basePath = normalizeStagePath(stage.path);
  if (!window.RelayRuntime) {
    return basePath;
  }
  return window.RelayRuntime.buildStageUrl(basePath, {
    runId: state.runId,
    clearCount: state.clearCount,
    history: state.history,
    previousStageId: state.history[state.history.length - 1] || null,
    relayToken: state.stageMessageToken,
  });
}

// 새 iframe으로 바꿔 끼워 게임마다 방문 기록이 쌓이지 않게 한다.
function mountFrame(url) {
  const next = relayFrameEl.cloneNode(false);
  if (url) next.src = url;
  else next.removeAttribute("src");
  next.addEventListener("error", handleStageLoadTimeout);
  relayFrameEl.replaceWith(next);
  relayFrameEl = next;
}

function handleStageLoadTimeout() {
  if (!state.currentStage || state.status !== "loading") {
    return;
  }

  clearReadyTimer();
  const { title } = state.currentStage;
  applyRunEvent({ type: "load-failed", stageId: state.currentStage.id });
  updateRunHeader();
  showResult({
    outcome: "load-failed",
    title: `${title} 게임이 열리지 않습니다`,
    copy: "이번 도전에서는 이 게임을 빼고 다음 게임으로 넘어갈 수 있습니다. 완주로는 치지 않습니다.",
    buttonLabel: "다음 게임으로",
    buttonAction: "skip-stage",
    secondaryButtonLabel: "처음부터 다시",
    secondaryButtonAction: "restart",
  });
}

function loadStage(stage) {
  clearReadyTimer();
  updateRunHeader();
  stageFrameEl.dataset.fit =
    stage.supportsPortrait === true ? "full" : "wide";
  stageFrameEl.dataset.loading = "true";
  stageCoverEl.innerHTML = `${window.RelayUI.mediaHtml(stage, { eager: true })}<p>${window.RelayUI.escapeHtml(stage.title)} 여는 중…</p>`;
  stageCoverEl.hidden = false;
  state.stageMessageToken = makeStageMessageToken();
  if (playViewEl.hidden) showView("play");
  mountFrame(buildStageUrl(stage));
  state.readyTimer = window.setTimeout(
    handleStageLoadTimeout,
    STAGE_READY_TIMEOUT_MS,
  );
}

function resetRun() {
  clearTransitionTimer();
  clearReadyTimer();
  state.stageMessageToken = "";
  state.status = "idle";
  state.currentStage = null;
  state.history = [];
  state.clearCount = 0;
  mountFrame("");
}

function goHome() {
  resetRun();
  showView("home");
  startRelayBtn.focus({ preventScroll: true });
}

function startNewRun() {
  if (!state.courseReady || !state.dailyRoute.length) return;
  clearTransitionTimer();
  clearReadyTimer();
  state.stageMessageToken = "";
  applyRunEvent({ type: "begin-run", runId: makeRunId() });
  trackEvent("run_start", { challenge_id: state.challengeId });
  // 휴대폰의 뒤로 가기는 사이트를 떠나지 않고 홈으로 돌아온다.
  if (!window.history.state?.relay) window.history.pushState({ relay: true }, "");
  if (state.status === "loading" && state.currentStage) {
    transitionToPlay(() => loadStage(state.currentStage));
    return;
  }
  showTerminalResult();
}

function makeRunId() {
  return `run-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

function handleStageCleared(payload = {}) {
  const stageId = state.currentStage?.id;
  applyRunEvent({
    type: "stage-cleared",
    stageId,
    durationSec: payload.durationSec,
    stageTitle: payload.stageTitle,
  });
  if (state.status !== "await-advance") {
    return;
  }
  trackEvent("stage_clear", { stage_id: stageId });
  clearReadyTimer();
  updateRunHeader();
  runStageTitleEl.textContent = `${state.currentStage.title} 통과`;
  clearTransitionTimer();
  state.transitionTimer = window.setTimeout(continueCurrentRun, 260);
}

function handleStageFailed(payload = {}) {
  applyRunEvent({
    type: "stage-failed",
    stageId: state.currentStage?.id,
    durationSec: payload.durationSec,
    stageTitle: payload.stageTitle || state.currentStage?.title,
  });
  if (state.status !== "gameover") {
    return;
  }
  trackEvent("stage_fail", { stage_id: state.currentStage?.id });
  clearTransitionTimer();
  clearReadyTimer();
  mountFrame("");
  showTerminalResult(payload);
}

function shareChallengeLink() {
  const challengeId = state.challengeId;
  if (!challengeId) return;
  const url = `${window.location.origin}${window.location.pathname}?challenge=${encodeURIComponent(challengeId)}`;
  const done = (ok) => {
    relayOverlayStatusEl.textContent = ok
      ? "코스 링크를 복사했습니다. 이 링크는 기록의 진위 증명이 아닙니다."
      : url;
  };
  if (!navigator.clipboard?.writeText) {
    done(false);
    return;
  }
  navigator.clipboard.writeText(url).then(
    () => done(true),
    () => done(false),
  );
}

function performResultAction(action) {
  if (action === "skip-stage") {
    trackEvent("stage_invalid", {
      stage_id: state.currentStage?.id,
      technical: true,
    });
    continueCurrentRun();
    return;
  }

  if (action === "practice-failed") {
    if (state.currentStage) {
      window.location.href = window.RelayUI.playUrl(state.currentStage, true);
    }
    return;
  }

  if (
    state.status === "complete" ||
    state.status === "gameover" ||
    state.status === "incomplete"
  ) {
    trackEvent("run_retry", { outcome: state.outcome });
  }
  startNewRun();
}

function makeStageMessageToken() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  const bytes = new Uint8Array(24);
  window.crypto.getRandomValues(bytes);
  return Array.from(bytes, (value) => value.toString(16).padStart(2, "0")).join(
    "",
  );
}

const stageMessageHandlers = {
  ready(meta = {}) {
    applyRunEvent({ type: "stage-ready", stageId: meta.id });
    if (state.status !== "playing") {
      return;
    }
    clearReadyTimer();
    updateRunHeader();
    stageFrameEl.dataset.loading = "false";
    stageCoverEl.hidden = true;
    relayFrameEl.focus({ preventScroll: true });
    trackEvent("stage_ready", { stage_id: meta.id });
  },
  cleared(payload = {}) {
    handleStageCleared(payload);
  },
  failed(payload = {}) {
    handleStageFailed(payload);
  },
};

window.addEventListener("message", (event) => {
  const message = event.data;
  if (
    event.source !== relayFrameEl?.contentWindow ||
    !message ||
    message.token !== state.stageMessageToken
  )
    return;
  if (
    !window.RelayRunState.isCurrentStageMessage(
      {
        currentStage: state.currentStage,
      },
      message,
      state.stageMessageToken,
    )
  )
    return;
  stageMessageHandlers[message.type]?.(message.payload);
});

window.__relayHostDebug = {
  startNewRun,
  handleStageCleared,
  handleStageFailed,
  handleStageLoadTimeout,
};

startRelayBtn.addEventListener("click", startNewRun);
relayRestartBtn.addEventListener("click", () =>
  performResultAction(state.overlayPrimaryAction),
);
relaySecondaryActionBtn.addEventListener("click", () =>
  performResultAction(state.overlaySecondaryAction || "restart"),
);
relayShareActionBtn.addEventListener("click", shareChallengeLink);
for (const id of ["leave-relay", "relay-home"]) {
  byId(id).addEventListener("click", () => {
    if (window.history.state?.relay) window.history.back();
    else goHome();
  });
}
window.addEventListener("popstate", () => {
  if (homeViewEl.hidden) goHome();
  else if (window.history.state?.relay) window.history.back();
});

resultLegsEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-like]");
  if (!button || button.disabled) return;
  const liked = button.getAttribute("aria-pressed") === "true";
  button.disabled = true;
  button.setAttribute("aria-pressed", String(!liked));
  relayOverlayStatusEl.textContent = "";
  window.LikesClient.castVote(button.dataset.like, 1)
    .catch(() => {
      button.setAttribute("aria-pressed", String(liked));
      relayOverlayStatusEl.textContent =
        "좋아요를 저장하지 못했습니다. 잠시 후 다시 눌러 주세요.";
    })
    .finally(() => {
      button.disabled = false;
    });
});

window.addEventListener("keydown", (event) => {
  // 플레이 중에는 방향키와 스페이스가 바깥 화면을 움직이지 않게 한다.
  if (
    !playViewEl.hidden &&
    [" ", "ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"].includes(event.key) &&
    event.target.closest?.("button, a") == null
  ) {
    event.preventDefault();
  }
  if (
    event.key === "Enter" &&
    window.RelayRunState.shouldAcceptOverlayShortcut({
      overlayHidden: relayOverlayEl.hidden,
      modalOpen: false,
      target: event.target,
    })
  ) {
    event.preventDefault();
    performResultAction(state.overlayPrimaryAction);
  }
});

function redirectOldLinks() {
  if (window.location.hash === "#leaderboard") window.location.replace("./rank.html");
}

async function bootDailyChallenge() {
  const [catalog, rules, eventsData, featured] = await Promise.all(
    ["catalog", "daily-rules", "events", "featured"].map(
      window.RelayUI.loadJson,
    ),
  );
  state.rules = rules;
  prepareDailyRoute(catalog, rules);
  const stages = COMMUNITY_STAGE_REGISTRY;
  home.renderCourse(state.dailyRoute, rules);
  home.renderMaker(state.dailyRoute, stages, rules);
  home.renderEvent(eventsData, stages);
  home.renderWall(
    stages,
    state.dailyRoute,
    featured?.stageIds,
    rules,
    state.dailyDateKey,
  );
  if (state.challengeId !== state.todayChallengeId) {
    courseCopyEl.textContent = `${state.dailyDateKey.replaceAll("-", ".")} 코스입니다. 한 번 실패하면 처음부터 다시 시작합니다.`;
  }
  state.courseReady = Boolean(state.dailyRoute.length);
  startRelayBtn.disabled = !state.courseReady;
}

redirectOldLinks();
if (window.history.state?.relay) window.history.replaceState(null, "");
document.body.dataset.view = "home";
bootDailyChallenge();
