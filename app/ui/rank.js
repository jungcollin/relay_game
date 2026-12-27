// 과거 공개 기록
(function relayRank() {
  "use strict";

  var statusEl = document.getElementById("leaderboard-status");
  var listEl = document.getElementById("leaderboard-list");

  function order(a, b) {
    return b.clear_count - a.clear_count ||
      Number(Boolean(b.finished_all_clear)) - Number(Boolean(a.finished_all_clear)) ||
      (Number.isFinite(a.duration_sec) ? a.duration_sec : Infinity) - (Number.isFinite(b.duration_sec) ? b.duration_sec : Infinity) ||
      new Date(a.created_at || 0) - new Date(b.created_at || 0);
  }

  function row(entry, index) {
    var item = document.createElement("li");
    var date = new Date(entry.created_at);
    [
      ["b", String(index + 1)],
      ["b", entry.player_name || "익명"],
      ["span", [entry.clear_count + "게임 통과", (Number(entry.duration_sec) || 0).toFixed(1) + "초",
        Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("ko-KR", { year: "numeric", month: "numeric", day: "numeric" }).format(date)].filter(Boolean).join(" · ")],
    ].forEach(function (cell) {
      var el = document.createElement(cell[0]);
      el.textContent = cell[1];
      item.append(el);
    });
    return item;
  }

  window.RelayApi.request("/v1/leaderboard?limit=50").then(function (payload) {
    var entries = ((payload && payload.entries) || []).sort(order).slice(0, 10);
    statusEl.textContent = entries.length ? "저장된 상위 기록입니다." : "저장된 기록이 없습니다.";
    listEl.hidden = !entries.length;
    listEl.replaceChildren.apply(listEl, entries.map(row));
  }).catch(function () {
    statusEl.textContent = "지금은 기록을 불러올 수 없습니다. 게임은 정상적으로 할 수 있습니다.";
  });
})();
