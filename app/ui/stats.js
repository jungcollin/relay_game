// 결과가 도착한 릴레이만 센다. 로딩 실패·연습·중도 이탈은 분모에서 뺀다.
(function () {
  const minimum = 30;
  let pending;
  function load() {
    return pending ||= window.RelayApi.request("/v3/games").then(({games}) =>
      new Map(games.map(row => [row.stage_id, row]))).catch(error => {
        pending = null;
        throw error;
      });
  }

  function label(row) {
    if (!row) return "집계된 기록 없음";
    const {attempts, clears, likes} = row;
    const passed = Math.round(100 * clears / attempts);
    return "도전 " + attempts.toLocaleString("ko-KR") + "회 · " +
      (attempts >= minimum ? "통과 " + passed + "% · 탈락 " + (100-passed) + "%" : "30회부터 통과율 공개") +
      " · 좋아요 " + likes.toLocaleString("ko-KR");
  }

  async function render(status, draw) {
    if (!pending) status.textContent = "통계를 불러오는 중…";
    let stats;
    try {
      stats = await load();
    } catch {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "text-link";
      retry.textContent = "통계 다시 불러오기";
      retry.onclick = () => render(status, draw);
      status.replaceChildren("통계를 불러오지 못했습니다. ", retry);
      return;
    }
    status.textContent = "";
    draw(stats);
  }

  function fill(container) {
    return render(container.querySelector("[data-stats-status]"), stats => {
      for (const node of container.querySelectorAll("[data-stage-stats]")) {
        node.textContent = label(stats.get(node.dataset.stageStats));
      }
    });
  }
  window.RelayStats = { fill, render, load, minimum, label };
})();
