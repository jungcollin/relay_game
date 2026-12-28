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
const rankedMode = new URLSearchParams(location.search).get("ranked") === "1";
let rankedRun = null;
let rankDecision = null;
let rankStatus = "";
const startRelayBtn = byId("start-relay");
const STAGE_READY_TIMEOUT_MS = 20000;
const state = window.RelayRunState.emptyRun([]);
const targetParam = new URLSearchParams(location.search).get("beat");
const target = !rankedMode && /^(0|[1-9][0-9]{0,8})$/.test(targetParam) ? Number(targetParam) : null;
let firstStageId;
let best = window.RelayLocalStore.readBest();
let initialBest = best;
let saved = true;

function displayBest() {
  byId("personal-best").textContent = "내 최고 " + best + "개" + (saved ? "" : " · 이 탭에서만");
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

function showResult({
  outcome,
  title,
  copy,
  buttonLabel = "다시 도전",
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
  byId("result-record").textContent = status;
  relayOverlayStatusEl.textContent = "";
  relayRestartBtn.textContent = buttonLabel;
  relaySecondaryActionBtn.textContent = secondaryButtonLabel;
  relaySecondaryActionBtn.hidden = !secondaryButtonLabel;
  relayShareActionBtn.hidden = !shareVisible;
  home.renderResultLegs(
    COMMUNITY_STAGE_REGISTRY,
    state.status === "await-advance" ? { ...state, currentStage: null } : state,
    window.LikesClient?.getCachedVotes() || {},
  );
  showView("result");
  relayOverlayEl.focus({ preventScroll: true });
}

function updateRunHeader() {
  runClearCountEl.textContent = state.clearCount + "개 통과";
  byId("run-record").textContent = target !== null && state.clearCount <= target
    ? "목표 " + (target + 1) + "개" : "내 최고 " + best + "개";
  if (rankedMode) byId("run-record").textContent = rankedRun ? "랭킹 도전" : "일반 도전";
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
  Object.assign(state, window.RelayRunState.reduce(state, event));
}

let visitId;
let pendingAnalytics = Promise.resolve();

function trackEvent(name, payload) {
  if (
    !window.RelayAnalytics ||
    !window.RelayApi ||
    !window.RelayApi.features ||
    !window.RelayApi.features.events
  )
    return;
  if (!window.crypto?.randomUUID || window.RelayLocalStore?.isAnalyticsOptedOut()) return;
  visitId ||= window.crypto.randomUUID();
  const event = window.RelayAnalytics.normalizeEvent(
    Object.assign(
      {
        visit_id: visitId,
        source: window.RelayAnalytics.sourceFrom(window.location.search),
        name,
      },
      payload || {},
    ),
  );
  if (!window.RelayAnalytics.shouldSend(event, { optOut: false })) return;
  // 첫 방문의 세션 발급을 한 번만 하고, 도전 순서대로 보낸다.
  pendingAnalytics = pendingAnalytics.then(() => {
    if (window.RelayLocalStore?.isAnalyticsOptedOut()) return;
    return window.RelayApi.request("/v1/events", {
      method: "POST",
      auth: true,
      body: event,
    });
  }).catch(() => {});
}

function showTerminalResult(failure) {
  const score = state.clearCount;
  const record = score > initialBest ? "개인 신기록!" : "";
  const challenge = target === null ? "" : score > target
    ? "친구의 기록을 넘었습니다!" : "친구의 기록은 " + target + "개입니다.";
  const status = [rankStatus, challenge, record, "내 최고 " + best + "개", saved ? "" : "이 탭에서만 유지됩니다."].filter(Boolean).join(" · ");
  const failed = state.status === "gameover";
  const reason = [failure?.reason, failure?.tip]
    .filter((value) => typeof value === "string" && value.trim())
    .map((value) => value.trim().slice(0, 140)).join(" · ");
  const title = failed ? state.currentStage.title + "에서 멈췄습니다." : "더 열 수 있는 게임이 없습니다.";
  showResult({
    outcome: state.outcome,
    title: score + "개 연속 통과",
    copy: [title, reason, "플레이 시간 " + formatDurationLabel(state.runDurationSec)].filter(Boolean).join(" "),
    secondaryButtonLabel: failed ? "이 게임 연습하기" : "",
    secondaryButtonAction: failed ? "practice-failed" : "",
    shareVisible: true,
    status,
  });
}

function continueCurrentRun() {
  applyRunEvent({ type: "continue", assignedId: rankedRun?.stage });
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
    history: state.history.slice(-4),
    previousStageId: state.history[state.history.length - 1] || null,
    relayToken: state.stageMessageToken,
  }) + (rankedRun ? "&ranked=1" : "");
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
  if (rankedRun) {
    rankedRun = null;
    rankStatus = "로딩 오류로 랭킹 제외";
  }
  applyRunEvent({ type: "load-failed", stageId: state.currentStage.id });
  trackEvent("stage_invalid", { stage_id: state.currentStage.id, technical: true });
  updateRunHeader();
  showResult({
    outcome: "load-failed",
    title: `${title} 게임이 열리지 않습니다`,
    copy: rankedMode ? "건너뛰면 기록을 유지한 채 일반 도전으로 계속합니다. 랭킹에 등록하려면 새로 도전하세요." : "목숨과 기록은 그대로입니다. 이 게임을 건너뛰고 계속할 수 있습니다.",
    buttonLabel: "다음 게임으로",
    buttonAction: "skip-stage",
    secondaryButtonLabel: "새로 도전",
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
  rankDecision?.(false);
  rankDecision = null;
  clearTransitionTimer();
  clearReadyTimer();
  state.stageMessageToken = "";
  state.status = "idle";
  state.runId = "";
  rankedRun = null;
  state.currentStage = null;
  state.history = [];
  state.clearCount = 0;
  mountFrame("");
}

function goHome() {
  resetRun();
  best = Math.max(best, window.RelayLocalStore.readBest());
  displayBest();
  showView("home");
  startRelayBtn.focus({ preventScroll: true });
}

async function startNewRun() {
  if (!state.pool.length || !["idle", "gameover", "incomplete", "load-error"].includes(state.status)) return;
  clearTransitionTimer();
  clearReadyTimer();
  state.stageMessageToken = "";
  initialBest = best = Math.max(best, window.RelayLocalStore.readBest());
  const runId = makeRunId();
  rankedRun = null;
  rankStatus = "";
  if (rankedMode) {
    state.runId = runId;
    state.status = "starting";
    showView("home");
    startRelayBtn.disabled = true;
    byId("course-copy").textContent = "오늘의 순서를 확인하고 있습니다…";
    try {
      const run = await window.RelayApi.request("/v3/runs", {method:"POST", auth:true});
      if (state.runId !== runId) return;
      if (!state.pool.some(stage => stage.id === run.stage)) throw Error();
      rankedRun = run;
      byId("course-copy").textContent = rankedCopy;
    } catch {
      state.status = "idle";
      byId("course-copy").textContent = "랭킹 도전을 시작하지 못했습니다. 다시 시도하거나 무작위 도전을 선택하세요.";
      return;
    } finally {
      startRelayBtn.disabled = false;
    }
  }
  applyRunEvent({ type: "begin-run", runId, previousId: firstStageId, assignedId: rankedRun?.stage });
  firstStageId = state.currentStage.id;
  trackEvent("run_start");
  if (!window.history.state?.relay) window.history.pushState({ relay: true }, "");
  loadStage(state.currentStage);
}

function makeRunId() {
  return `run-${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
}

function matchesResult(result, body) {
  const finished = body.mode === "failed";
  return result?.finished === finished && result.score === body.score + (finished ? 0 : 1) &&
    (finished ? result.stage === null : state.pool.some(item => item.id === result.stage));
}

async function verifyStage(mode, { moves }) {
  const current = rankedRun;
  const body = { id: current.id, stage: state.currentStage.id, score: current.score, mode, moves };
  const noScore = mode === "failed" && current.score === 0;
  let uncertain = false;
  while (rankedRun === current && Array.isArray(moves) && moves.length <= 6000) {
    let result;
    // 같은 조작으로만 재전송한다. 일반 POST 요청에는 재시도를 적용하지 않는다.
    for (let attempt = 0; attempt < 2; attempt++) {
      runStageTitleEl.textContent = uncertain ? "저장된 기록 확인 중…" : "기록 확인 중…";
      try {
        result = await window.RelayApi.request("/v3/results", {
          method: "POST", auth: true, body, timeoutMs: 5000,
        });
        if (matchesResult(result, body)) break;
      } catch (error) {
        if (error?.status >= 400 && error.status < 500 && error.status !== 408) break;
      }
      if (rankedRun !== current || noScore) break;
      uncertain = true;
    }
    if (rankedRun !== current) return;
    if (noScore) {
      rankStatus = "1개 이상 통과하면 랭킹에 등록됩니다";
      return;
    }
    if (!matchesResult(result, body) && uncertain) {
      try {
        result = await window.RelayApi.request("/v3/runs/" + current.id, { auth: true, timeoutMs: 4000 });
      } catch { /* 저장 여부를 단정할 수 없다. */ }
      if (rankedRun !== current) return;
    }
    if (matchesResult(result, body)) {
      if (result.finished) {
        rankStatus = "랭킹 등록 완료 · #" + current.tag;
      } else {
        rankedRun = { ...current, stage: result.stage, score: result.score };
      }
      return;
    }
    if (!uncertain) break;
    const failed = mode === "failed";
    showResult({
      outcome: "rank-pending",
      title: state.clearCount + "개 연속 통과",
      copy: failed ? "랭킹 등록 여부를 확인하지 못했습니다. 연결되면 다시 확인하세요."
        : "통과 기록이 저장됐는지 확인하지 못했습니다. 일반 도전으로 계속하면 랭킹에서 제외됩니다.",
      buttonLabel: "랭킹 다시 확인",
      buttonAction: "retry-rank",
      secondaryButtonLabel: failed ? "결과 보기" : "일반 도전으로 계속",
      secondaryButtonAction: "leave-rank",
    });
    const retry = await new Promise(resolve => { rankDecision = resolve; });
    if (rankedRun !== current) return;
    if (!retry) break;
    showView("play");
  }
  rankedRun = null;
  rankStatus = uncertain ? "랭킹 등록 여부를 확인하지 못했습니다" : "검증을 마치지 못해 개인 기록만 남겼습니다";
}

async function handleStageCleared(payload = {}) {
  if (state.status !== "playing") return;
  const stageId = state.currentStage?.id;
  applyRunEvent({
    type: "stage-cleared",
    stageId,
    durationSec: payload.durationSec,
  });
  if (state.status !== "await-advance") {
    return;
  }
  if (state.clearCount > best) {
    best = state.clearCount;
    saved = window.RelayLocalStore.saveBest(best);
    displayBest();
  }
  trackEvent("stage_clear", { stage_id: stageId });
  if (state.clearCount === 5) trackEvent("streak_five");
  clearReadyTimer();
  const verifying = Boolean(rankedRun);
  if (verifying) {
    const runId = state.runId;
    await verifyStage("cleared",payload);
    if (state.runId !== runId) return;
  }
  updateRunHeader();
  runStageTitleEl.textContent = `${state.currentStage.title} 통과`;
  clearTransitionTimer();
  const fallback = verifying && !rankedRun;
  if (fallback) {
    showView("play");
    runStageTitleEl.textContent = "검증 중단 · 일반 도전으로 계속합니다";
    rankStatus = "검증 중단 · 개인 기록만 저장";
  }
  state.transitionTimer = window.setTimeout(continueCurrentRun, fallback ? 1800 : 260);
}

async function handleStageFailed(payload = {}) {
  if (state.status !== "playing") return;
  applyRunEvent({
    type: "stage-failed",
    stageId: state.currentStage?.id,
    durationSec: payload.durationSec,
  });
  if (state.status !== "gameover") {
    return;
  }
  window.RelayLocalStore.recordRun(state.clearCount, state.currentStage.title);
  trackEvent("stage_fail", { stage_id: state.currentStage?.id, streak: state.clearCount });
  clearTransitionTimer();
  clearReadyTimer();
  if (rankedRun) {
    const runId = state.runId;
    await verifyStage("failed",payload);
    if (state.runId !== runId) return;
  }
  mountFrame("");
  showTerminalResult(payload);
}

async function shareChallengeLink() {
  const score = state.clearCount;
  const url = new URL("./", location.href);
  url.searchParams.set("beat", score);
  const text = score ? "한 목숨으로 " + score + "개 연속 통과! 제 기록을 넘어 보세요." : "목숨은 단 하나. 몇 게임까지 살아남을 수 있나요?";
  if (navigator.share) {
    try {
      await navigator.share({ title: "One Life Relay", text, url: url.href });
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(text + " " + url.href);
    relayOverlayStatusEl.textContent = "도전장과 링크를 복사했습니다.";
  } catch {
    relayOverlayStatusEl.textContent = text + " " + url.href;
  }
}

function performResultAction(action) {
  if (action === "retry-rank" || action === "leave-rank") {
    rankDecision?.(action === "retry-rank");
    rankDecision = null;
    return;
  }
  if (action === "skip-stage") {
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
    if (state.status !== "loading") return;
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

relayOverlayEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-like]");
  if (!button || button.disabled) return;
  const liked = button.getAttribute("aria-pressed") === "true";
  const id = button.dataset.like;
  const update = (pressed, pending) => {
    for (const copy of relayOverlayEl.querySelectorAll("[data-like]")) {
      if (copy.dataset.like !== id) continue;
      copy.disabled = pending;
      copy.setAttribute("aria-pressed", String(pressed));
    }
  };
  update(!liked, true);
  relayOverlayStatusEl.textContent = "";
  window.LikesClient.castVote(id, 1).then(() => {
    update(!liked, false);
  }).catch(() => {
    update(liked, false);
    relayOverlayStatusEl.textContent = "좋아요를 저장하지 못했습니다. 잠시 후 다시 눌러 주세요.";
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

const rankedCopy = "같은 순서로 도전합니다. 게임 조작을 서버에서 재현하고 통과 수와 익명 번호를 공개합니다.";

async function bootHome() {
  home.renderScenes(COMMUNITY_STAGE_REGISTRY);
  displayBest();
  if (rankedMode) {
    byId("rank-label").hidden = byId("normal-run").hidden = false;
    byId("course-copy").textContent = rankedCopy;
    startRelayBtn.firstChild.textContent = "랭킹 도전 시작 ";
  } else if (target !== null) {
    byId("course-copy").textContent = "친구의 기록 " + target + "개. 한 목숨으로 " + (target + 1) + "개에 도전하세요.";
  }
  const [catalog, rules, eventsData, featured] = await Promise.all(
    ["catalog", "daily-rules", "events", "featured"].map(window.RelayUI.loadJson),
  );
  const stages = COMMUNITY_STAGE_REGISTRY;
  const daily = window.RelayDailyV2;
  const today = daily.getKstDateKey();
  state.rules = rules;
  const entries = catalog?.entries || [];
  const eligible = new Set(daily.eligiblePool(entries, rules, today).map((entry) => entry.id));
  state.pool = stages.filter((stage) => eligible.has(stage.id));
  if (!state.pool.length) {
    byId("course-copy").textContent = "릴레이 목록을 불러오지 못했습니다. 새로고침해 주세요.";
    startRelayBtn.hidden = true;
    byId("reload-relay").hidden = false;
  } else {
    startRelayBtn.disabled = false;
    trackEvent("home_view");
  }
  let recommendations = [];
  if (state.pool.length && rules) {
    try {
      const history = daily.historyBefore(entries, today, rules);
      const course = daily.buildChallenge(entries, today, rules, history);
      recommendations = course.stages.map((item) => stages.find((stage) => stage.id === item.id)).filter(Boolean);
    } catch (error) {
      console.warn("추천 게임을 편성하지 못했습니다.", error);
    }
  }
  byId("today").hidden = !recommendations.length;
  home.renderCourse(recommendations, rules);
  home.renderMaker(recommendations, stages, rules);
  home.renderEvent(eventsData, stages);
  home.renderWall(stages, recommendations, featured?.stageIds, rules, today);
}

redirectOldLinks();
if (window.history.state?.relay) window.history.replaceState(null, "");
document.body.dataset.view = "home";
bootHome();
