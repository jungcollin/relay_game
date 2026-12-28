// 만든이 목록과 만든이 한 사람의 게임 모음
(function relayCreators() {
  "use strict";

  var ui = window.RelayUI;
  var esc = ui.escapeHtml;
  var main = document.getElementById("main-content");
  var params = new URLSearchParams(window.location.search);
  var github = (params.get("github") || "").toLowerCase();
  var name = params.get("name") || "";
  var PAGE_SIZE = 48;
  var LEAD = 5;

  Promise.all(["catalog", "daily-rules", "featured"].map(ui.loadJson)).then(function (loaded) {
    var byId = new Map(((loaded[0] && loaded[0].entries) || []).map(function (entry) { return [entry.id, entry]; }));
    var rules = loaded[1];
    var featured = new Set((loaded[2] && loaded[2].stageIds) || []);
    var stages = (window.COMMUNITY_STAGE_REGISTRY || []).map(function (stage) {
      return Object.assign({}, stage, { publishedAt: (byId.get(stage.id) || {}).publishedAt || "" });
    }).sort(function (a, b) {
      return Number(featured.has(b.id)) - Number(featured.has(a.id)) || Number(ui.hasClip(b)) - Number(ui.hasClip(a)) || b.publishedAt.localeCompare(a.publishedAt);
    });
    if (github || name) renderMaker(stages.filter(function (stage) {
      var creator = ui.creatorOf(stage);
      return github ? String(creator.github || "").toLowerCase() === github : creator.name === name;
    }), rules);
    else renderList(stages, rules);
  });

  // 한 계정이 여러 이름을 썼으면 가장 많이 쓴 이름을 보여 준다.
  function mainCreator(stages) {
    var counts = new Map();
    stages.forEach(function (stage) {
      var creator = ui.creatorOf(stage);
      counts.set(creator.name, (counts.get(creator.name) || 0) + 1);
    });
    var best = Array.from(counts).sort(function (a, b) { return b[1] - a[1]; })[0][0];
    return { name: best, github: ui.creatorOf(stages[0]).github };
  }

  function renderList(stages, rules) {
    var makers = new Map();
    stages.forEach(function (stage) {
      var creator = ui.creatorOf(stage);
      if (creator.name === "Anonymous Creator") return;
      var key = creator.github ? "github:" + creator.github.toLowerCase() : "name:" + creator.name;
      if (!makers.has(key)) makers.set(key, { stages: [], house: ui.isHouse(stage, rules) });
      makers.get(key).stages.push(stage);
    });
    var list = Array.from(makers.values()).sort(function (a, b) {
      return Number(a.house) - Number(b.house) || b.stages.length - a.stages.length;
    });
    main.innerHTML = '<div class="list-head"><h1>만든이 <b>' + list.length + '</b></h1><a class="ghost" href="' + esc(ui.base) + 'make.html">게임 만들기</a></div>' +
      '<ul class="maker-list">' + list.map(function (item) {
        var creator = mainCreator(item.stages);
        return '<li><a href="' + esc(ui.creatorUrl(creator)) + '"><span class="avatar" aria-hidden="true">' + ui.initial(creator.name) + "</span><b>" + esc(creator.name) + "</b><span>게임 " + item.stages.length + "개</span></a></li>";
      }).join("") + "</ul>";
  }

  function stats(stage) {
    return '<p data-stage-stats="' + esc(stage.id) + '"></p>';
  }

  function renderMaker(stages) {
    if (!stages.length) {
      main.innerHTML = '<div class="prose"><h1>만든이를 찾을 수 없습니다</h1><p>주소가 바뀌었거나 공개된 게임이 없습니다.</p><a class="cta" href="./creators.html">만든이 모두 보기</a></div>';
      return;
    }
    var creator = mainCreator(stages);
    var limit = PAGE_SIZE;
    document.title = creator.name + " — One Life Relay";
    main.innerHTML = '<div class="maker-head"><span class="avatar" aria-hidden="true">' + ui.initial(creator.name) + "</span><div><h1>" + esc(creator.name) + "</h1><p>게임 " + stages.length.toLocaleString("ko-KR") + '개</p><p role="status" data-stats-status></p></div>' +
      (creator.github ? '<a class="ghost" href="https://github.com/' + encodeURIComponent(creator.github) + '" target="_blank" rel="noopener noreferrer">GitHub 보기</a>' : "") +
      '</div><div class="maker-works">' + stages.slice(0, LEAD).map(function (stage) {
        return '<article><a href="' + esc(ui.playUrl(stage)) + '"><div class="work-picture">' + ui.mediaHtml(stage, { clip: true }) + "</div><h2>" + esc(stage.title) + "</h2></a><p>" + esc(stage.clearCondition) + "</p>" + stats(stage) + "</article>";
      }).join("") + '</div><ul id="maker-rest" class="card-grid"></ul><button id="maker-more" class="more-button" type="button">더 보기</button>';
    ui.playVideos(main);
    var rest = stages.slice(LEAD);
    var more = document.getElementById("maker-more");
    function renderRest() {
      document.getElementById("maker-rest").innerHTML = rest.slice(0, limit).map(function (stage) {
        return '<li class="card"><a class="card-link" href="' + esc(ui.playUrl(stage)) + '"><div class="card-picture">' + ui.mediaHtml(stage) + '</div><div class="card-text"><b>' + esc(stage.title) + "</b><p>" + esc(stage.clearCondition) + "</p>" + stats(stage) + "</div></a></li>";
      }).join("");
      window.RelayStats.fill(main);
      more.hidden = rest.length <= limit;
    }
    more.addEventListener("click", function () { limit += PAGE_SIZE; renderRest(); });
    renderRest();
  }
})();
