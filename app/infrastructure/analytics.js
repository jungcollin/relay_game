(function relayAnalyticsFactory(root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.RelayAnalytics = api;
})(typeof window !== "undefined" ? window : null, function createRelayAnalytics() {
  "use strict";

  var NAMES = {
    home_view: true,
    run_start: true,
    streak_five: true,
    stage_ready: true,
    stage_clear: true,
    stage_fail: true,
    stage_invalid: true,
    run_retry: true,
  };

  var METRICS = {
    start_rate: { numerator: ["run_start"], denominator: ["home_view"], notes: "홈을 연 방문 중 한 번 이상 도전한 비율." },
    clear_rate: { numerator: ["stage_clear"], denominator: ["stage_ready"], notes: "기술 오류는 분모에서 제외한다." },
    fail_rate: { numerator: ["stage_fail"], denominator: ["stage_ready"], notes: "난이도 실패만 포함한다." },
    invalid_rate: { numerator: ["stage_invalid"], denominator: ["run_start"], notes: "로드 실패·무효는 난이도 실패와 섞지 않는다." },
    retry_rate: { numerator: ["run_retry"], denominator: ["run_start"], notes: "결과에서 다시 도전한 횟수." },
  };

  function isAllowedName(name) {
    return Object.hasOwn(NAMES, name);
  }

  function sourceFrom(search) {
    var source = new URLSearchParams(search).get("utm_source")?.toLowerCase();
    if (!source) return "untagged";
    return /^(instagram|threads|youtube|tiktok|x|facebook|reddit|discord|kakao|naver|github)$/.test(source) ? source : "other";
  }

  function normalizeEvent(event) {
    event = event || {};
    if (!isAllowedName(event.name)) return null;
    return {
      name: event.name,
      visit_id: event.visit_id,
      streak: event.name === "stage_fail" ? event.streak : undefined,
      source: event.source,
      stage_id: typeof event.stage_id === "string" ? event.stage_id : undefined,
      challenge_id: typeof event.challenge_id === "string" ? event.challenge_id : undefined,
      outcome: typeof event.outcome === "string" ? event.outcome : undefined,
      technical: event.technical === true,
    };
  }

  function shouldSend(event, options) {
    options = options || {};
    if (options.optOut) return false;
    if (options.internalTest) return false;
    return Boolean(normalizeEvent(event));
  }

  function compute(metricsName, events) {
    var spec = METRICS[metricsName];
    if (!spec) return { numerator: 0, denominator: 0, value: null };
    var rows = (events || []).filter(function (event) {
      return event && !event.internalTest;
    });
    var numerator = 0;
    var denominator = 0;
    var visits = new Set();
    var started = new Set();
    for (var row of rows) {
      if (metricsName === "start_rate") {
        if (!row.visit_id) continue;
        if (row.name === "home_view") visits.add(row.visit_id);
        if (row.name === "run_start" && visits.has(row.visit_id)) started.add(row.visit_id);
      } else {
        if (spec.numerator.includes(row.name)) numerator++;
        if (spec.denominator.includes(row.name)) denominator++;
      }
    }
    if (metricsName === "start_rate") {
      numerator = started.size;
      denominator = visits.size;
    }
    return {
      numerator: numerator,
      denominator: denominator,
      value: denominator ? numerator / denominator : null,
    };
  }

  return {
    NAMES: Object.keys(NAMES),
    METRICS: METRICS,
    sourceFrom: sourceFrom,
    isAllowedName: isAllowedName,
    normalizeEvent: normalizeEvent,
    shouldSend: shouldSend,
    compute: compute,
  };
});
