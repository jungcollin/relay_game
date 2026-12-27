// 홈의 그림: 오늘의 다섯 게임, 오늘의 만든이, 행사, 게임 벽. 진행 로직은 game.js가 맡는다.
(function relayHomeUi(root) {
  "use strict";

  var ui = root.RelayUI;
  var esc = ui.escapeHtml;
  var narrow = root.matchMedia("(max-width: 700px)");
  var $ = function (id) { return document.getElementById(id); };

  function renderCourse(route, rules) {
    var list = $("daily-route-list");
    list.innerHTML = route.map(function (stage, index) {
      var byline = ui.bylineHtml(stage, rules);
      return '<li><a class="leg" href="' + esc(ui.playUrl(stage, true)) + '" aria-label="' + (index + 1) + "번째 게임 " + esc(stage.title) + ' 연습하기">' +
        ui.mediaHtml(stage, { clip: true, tall: !narrow.matches, eager: true }) +
        '<span class="leg-caption">' + byline + "<b>" + esc(stage.title) + "</b><span>" + esc(stage.clearCondition) + "</span></span></a></li>";
    }).join("");
    ui.playVideos(list);
    var baton = $("baton");
    var grow = 1.9;
    Array.from(list.children).forEach(function (item, index) {
      ["pointerenter", "focusin"].forEach(function (type) {
        item.addEventListener(type, function () {
          baton.style.width = ((index + grow) / (route.length - 1 + grow)) * 100 + "%";
        });
      });
    });
    list.addEventListener("pointerleave", function () { baton.style.width = ""; });
  }

  // 오늘 릴레이에 외부 만든이의 게임이 있을 때만 나온다.
  function renderMaker(route, stages, rules) {
    var section = $("maker-section");
    var today = route.find(function (stage) {
      return root.RelayDailyV2.isCommunityEntry({ creator: ui.creatorOf(stage) }, rules);
    });
    section.hidden = !today;
    if (!today) return;
    var creator = ui.creatorOf(today);
    var others = stages.filter(function (stage) {
      return stage.id !== today.id && ui.creatorOf(stage).github === creator.github;
    }).sort(function (a, b) { return Number(ui.hasClip(b)) - Number(ui.hasClip(a)); });
    var shown = others.length ? others.slice(0, 2) : [today];
    section.innerHTML = '<div class="maker-games">' + shown.map(function (stage) {
      return '<a href="' + esc(ui.playUrl(stage)) + '" aria-label="' + esc(stage.title) + ' 플레이">' +
        ui.mediaHtml(stage, { clip: true }) + '<span class="plate">' + esc(stage.title) + "</span></a>";
    }).join("") + '</div><div class="maker-text"><span class="avatar" aria-hidden="true">' + ui.initial(creator.name) + "</span>" +
      '<h2 id="maker-title">오늘의 만든이 ' + esc(creator.name) + "</h2><p>오늘 릴레이의 " + ["첫", "두", "세", "네", "다섯"][route.indexOf(today)] + " 번째 게임 ‘" + esc(today.title) + "’의 만든이입니다." +
      (others.length ? " 다른 게임 " + others.length + "개도 바로 해 볼 수 있습니다." : "") + "</p>" +
      '<a class="ghost" href="' + esc(ui.creatorUrl(creator)) + '">만든이 페이지</a></div>';
    ui.playVideos(section);
  }

  function renderEvent(eventsData, stages) {
    var section = $("event-section");
    var event = root.RelayEvents && root.RelayEvents.selectActiveEvent(eventsData);
    var games = event ? root.RelayEvents.resolveEventStages(event, stages) : [];
    section.hidden = !games.length;
    if (!games.length) return;
    $("event-title").textContent = event.title;
    $("event-description").textContent = event.description || "";
    $("event-period").textContent = root.RelayEvents.formatPeriod(event, "ko-KR");
    $("event-stage-list").innerHTML = games.map(function (stage) {
      return '<li class="card"><a class="card-link" href="' + esc(ui.playUrl(stage)) + '"><div class="card-picture">' + ui.mediaHtml(stage) +
        '</div><div class="card-text"><b>' + esc(stage.title) + "</b><p>" + esc(stage.clearCondition) + "</p></div></a></li>";
    }).join("");
  }

  // 큰 칸 12개와 작은 칸 60개로 12열 9행(좁으면 8열 12행, 4열 24행)을 빈칸 없이 채운다.
  function renderWall(stages, route, featured, rules, dateKey) {
    var byId = new Map(stages.map(function (stage) { return [stage.id, stage]; }));
    var today = new Set(route.map(function (stage) { return stage.id; }));
    var guests = stages.filter(function (stage) {
      return root.RelayDailyV2.isCommunityEntry({ creator: ui.creatorOf(stage) }, rules);
    }).slice(-6).reverse();
    var pick = guests.concat((featured || []).map(function (id) { return byId.get(id); }))
      .filter(function (stage) { return stage && !today.has(stage.id); });
    var used = new Set(today);
    var big = pick.filter(function (stage) { return !used.has(stage.id) && used.add(stage.id); });
    var rest = stages.filter(function (stage) { return !used.has(stage.id); });
    while (big.length < 12 && rest.length) big.push(rest.shift());
    big = big.slice(0, 12);
    var step = 11;
    var cursor = Array.from(dateKey || "").reduce(function (sum, char) { return sum + char.charCodeAt(0); }, 0);
    var seen = new Set();
    var nextSmall = function () {
      for (var tries = 0; tries < rest.length; tries += 1) {
        cursor = (cursor + step) % rest.length;
        if (!seen.has(cursor)) { seen.add(cursor); return rest[cursor]; }
        cursor += 1;
      }
      return null;
    };
    var tile = function (stage, className, options) {
      if (!stage) return "";
      return '<a class="' + className + '" href="' + esc(ui.playUrl(stage)) + '" aria-label="' + esc(stage.title) + ' 플레이">' +
        ui.mediaHtml(stage, options) + '<span class="plate">' + esc(stage.title) + (options ? ui.bylineHtml(stage, rules) : "") + "</span></a>";
    };
    var html = "";
    big.forEach(function (stage, index) {
      html += tile(stage, "big", { clip: true });
      for (var i = 0; i < [3, 5, 4][index % 3]; i += 1) html += tile(nextSmall(), "");
    });
    for (var i = 0; i < 12; i += 1) html += tile(nextSmall(), "wide-only");
    var wall = $("game-wall");
    wall.innerHTML = html;
    ui.playVideos(wall);
    $("all-stages").firstChild.textContent = stages.length.toLocaleString("ko-KR") + "개 모두 보기 ";
  }

  function renderRunLegs(route, state) {
    $("run-legs").innerHTML = route.map(function (stage, index) {
      var status = state.history.includes(stage.id) ? "cleared" : state.currentStage && state.currentStage.id === stage.id ? "playing" : "";
      var label = { cleared: "통과", playing: "진행 중" }[status] || "대기";
      return '<li class="' + status + '"><span aria-hidden="true">' + (index + 1) + '</span><span class="sr-only">' + esc(stage.title) + " " + label + "</span></li>";
    }).join("");
  }

  function renderResultLegs(route, state, votes) {
    var list = $("result-legs");
    var failedId = state.status === "gameover" && state.currentStage ? state.currentStage.id : "";
    list.style.setProperty("--done", String(state.history.length + (failedId ? 0.5 : 0)));
    list.innerHTML = route.map(function (stage, index) {
      var cleared = state.history.includes(stage.id);
      var status = cleared ? "cleared" : stage.id === failedId ? "failed" : "waiting";
      var label = { cleared: "통과", failed: "실패", waiting: state.unavailableStageIds.includes(stage.id) ? "열리지 않음" : "도전 전" }[status];
      var liked = votes[stage.id] === 1;
      return '<li class="' + status + '">' + ui.mediaHtml(stage, { eager: true }) + "<div><b>" + (index + 1) + ". " + esc(stage.title) + "</b><em>" + label + "</em></div>" +
        (status === "waiting" ? "" : '<button type="button" class="heart" data-like="' + esc(stage.id) + '" aria-pressed="' + liked + '" aria-label="' + esc(stage.title) + ' 좋아요">' + ui.icon("heart") + "</button>") + "</li>";
    }).join("");
  }

  root.RelayHome = {
    renderCourse: renderCourse,
    renderEvent: renderEvent,
    renderMaker: renderMaker,
    renderResultLegs: renderResultLegs,
    renderRunLegs: renderRunLegs,
    renderWall: renderWall,
  };
})(window);
