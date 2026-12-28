(function () {
  const $ = id => document.getElementById(id);
  const api = window.RelayApi;
  const store = window.RelayLocalStore;
  const games = new Map(window.COMMUNITY_STAGE_REGISTRY.map(stage => [stage.id,stage]));
  const list = $("leaderboard-list");
  const status = $("leaderboard-status");
  const tabs = document.querySelectorAll("[data-period]");
  let latestRequest = 0;

  function row(rank, title, value, href) {
    const item = document.createElement("li");
    const number = document.createElement("b");
    const name = document.createElement(href ? "a" : "strong");
    const score = document.createElement("span");
    if (href) name.href = href;
    number.textContent = rank;
    name.textContent = title;
    score.textContent = value;
    item.append(number,name,score);
    return item;
  }

  const recent = store.readRuns();
  $("local-record").textContent = "내 최고 " + store.readBest() + "개";
  $("recent-status").textContent = recent.length ? "이 브라우저에서 끝낸 최근 도전입니다." : "도전을 마치면 최근 기록이 여기에 남습니다.";
  const date = new Intl.DateTimeFormat("ko-KR",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"});
  for (const run of recent) $("recent-list").append(row(run.score + "개",run.title,date.format(new Date(run.time))));

  async function show(period) {
    const requestId = ++latestRequest;
    for (const button of tabs) button.setAttribute("aria-pressed",String(button.dataset.period === period));
    list.replaceChildren();
    status.textContent = "기록을 불러오는 중…";
    try {
      const {enabled,entries} = await api.request("/v3/ranking?period=" + period);
      if (requestId !== latestRequest) return;
      $("rank-start").hidden = !enabled;
      status.textContent = !enabled ? "지금은 랭킹 등록이 닫혀 있습니다." :
        entries.length ? "통과 수가 같으면 공동 순위입니다." : "아직 등록된 기록이 없습니다. 첫 기록에 도전하세요.";
      list.replaceChildren(...entries.map(entry => row(entry.rank, "도전자 #" + entry.tag, entry.score + "개 통과")));
    } catch {
      if (requestId === latestRequest) status.textContent = "랭킹을 불러오지 못했습니다. 기간을 다시 선택해 주세요. 개인 기록은 아래에서 볼 수 있습니다.";
    }
  }
  for (const button of tabs) button.addEventListener("click",()=>show(button.dataset.period));
  show("today");

  window.RelayStats.render($("difficulty-status"), stats => {
    const rows = Array.from(stats.values()).filter(r=>r.attempts >= window.RelayStats.minimum && games.has(r.stage_id))
      .sort((a,b)=> a.clears/a.attempts - b.clears/b.attempts || b.attempts-a.attempts).slice(0,10);
    $("difficulty-status").textContent = rows.length ? "결과가 30회 이상 집계된 게임을 탈락률 순으로 보여 줍니다." : "결과가 30회 이상 쌓인 게임부터 공개합니다.";
    rows.forEach((r,i)=>{
      const game = games.get(r.stage_id);
      $("difficulty-list").append(row(i+1, game.title, "탈락 " + (100-Math.round(100*r.clears/r.attempts)) + "% · " + r.attempts.toLocaleString("ko-KR") + "회", window.RelayUI.playUrl(game,true)));
    });
  });

  let loadingArchive = false;
  $("archive").addEventListener("toggle",async () => {
    if (!$("archive").open || loadingArchive || $("archive-list").children.length) return;
    loadingArchive = true;
    $("archive-status").textContent = "기록을 불러오는 중…";
    try {
      const {entries} = await api.request("/v1/leaderboard?limit=10");
      $("archive-status").textContent = entries.length ? "검증 도입 전의 공개 기록입니다." : "과거 기록이 없습니다.";
      entries.forEach((e,i)=>$("archive-list").append(row(i+1,e.player_name || "익명",e.clear_count + "개 · " + Number(e.duration_sec).toFixed(1) + "초")));
    } catch { $("archive-status").textContent = "과거 기록을 불러오지 못했습니다. 이 항목을 닫았다가 다시 열어 주세요."; }
    finally { loadingArchive = false; }
  });
})();
