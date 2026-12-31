(function galleryBootstrap() {
  "use strict";

  var ui = window.RelayUI;
  var esc = ui.escapeHtml;
  var filter = window.RelayGalleryFilter;
  var store = window.RelayLocalStore;
  var $ = function (id) { return document.getElementById(id); };
  var gridEl = $("gallery-grid");
  var groupsEl = $("gallery-groups");
  var moreEl = $("gallery-more");
  var emptyEl = $("gallery-empty");
  var searchEl = $("gallery-search");
  var sortEl = $("gallery-sort");
  var sortToggle = sortEl.querySelector("summary");
  var sortOptions = Array.from(sortEl.querySelectorAll("button"));
  var feedbackEl = $("gallery-feedback");

  var PAGE_SIZE = 60;
  var SORT_KEY = "olr-gallery-sort-v2";
  var VIEW_KEY = "olr-gallery-view";
  var entries = window.COMMUNITY_STAGE_REGISTRY || [];
  var params = filter.readSearchParams(window.location.search);
  var state = {
    q: params.q,
    genre: params.genre,
    group: params.group,
    fav: params.fav,
    event: params.event,
    sort: params.sort || localStorage.getItem(SORT_KEY) || "pick",
    limit: PAGE_SIZE,
  };
  var rules = null;
  var groups = {};
  var event = null;
  var scores = {};
  var featuredIds = [];

  if (!sortOptions.some(function (option) { return option.value === state.sort; })) state.sort = "pick";

  function guestIds() {
    return entries.filter(function (entry) { return ui.bylineHtml(entry, rules); }).map(function (entry) { return entry.id; });
  }

  // 분류는 하나만 고른다. 저장한 게임과 행사도 같은 줄에 둔다.
  function chips() {
    var list = [{ key: "", label: "전체" }];
    if (event) list.push({ key: "event", label: event.title });
    list.push({ key: "saved", label: "저장한 게임" }, { key: "maker", label: "만든이 게임" });
    Object.keys(groups).forEach(function (name) { list.push({ key: "group:" + name, label: name }); });
    return list;
  }

  function activeChip() {
    if (state.fav) return "saved";
    if (state.event) return "event";
    if (state.group === "maker") return "maker";
    if (state.group) return "group:" + state.group;
    return "";
  }

  function selectChip(key) {
    state.fav = key === "saved";
    state.event = key === "event";
    state.group = key === "maker" ? "maker" : key.indexOf("group:") === 0 ? key.slice(6) : "";
    state.genre = "";
    state.limit = PAGE_SIZE;
  }

  function renderChips() {
    var active = activeChip();
    var left = groupsEl.scrollLeft;
    groupsEl.innerHTML = chips().map(function (chip) {
      return '<button type="button" data-chip="' + esc(chip.key) + '" aria-pressed="' + (chip.key === active) + '">' + esc(chip.label) + "</button>";
    }).join("");
    groupsEl.scrollLeft = left;
  }

  function cardHtml(entry) {
    var saved = store.isFavorite(entry.id);
    return '<li class="card"><a class="card-link" href="' + esc(ui.playUrl(entry)) + '"><div class="card-picture">' + ui.mediaHtml(entry) +
      '</div><div class="card-text"><b>' + esc(entry.title) + "</b><p>" + esc(entry.clearCondition) + "</p></div></a>" +
      ui.bylineHtml(entry, rules, true) +
      '<button type="button" class="save-button" data-save="' + esc(entry.id) + '" aria-pressed="' + saved + '" aria-label="' + esc(entry.title) + ' 저장">' + ui.icon("save") + "</button></li>";
  }

  function visibleEntries() {
    var ids = null;
    if (state.group === "maker") ids = guestIds();
    else if (state.group) ids = groups[state.group] || [];
    return filter.applyFilters(entries, {
      q: state.q,
      genre: state.genre,
      ids: ids,
      fav: state.fav,
      favorites: store.readFavorites(),
      event: state.event && Boolean(event),
      eventIds: event ? event.stageIds : [],
      sort: state.sort,
      scores: scores,
      guestIds: guestIds(),
      featuredIds: featuredIds,
    });
  }

  function render() {
    var list = visibleEntries();
    $("gallery-count").textContent = list.length.toLocaleString("ko-KR");
    gridEl.innerHTML = list.slice(0, state.limit).map(cardHtml).join("");
    emptyEl.hidden = list.length > 0;
    emptyEl.textContent = state.fav && !state.q
      ? "저장한 게임이 없습니다. 게임 그림 아래의 책갈피를 누르면 여기에 모입니다."
      : "조건에 맞는 게임이 없습니다. 검색어를 지우거나 다른 분류를 골라 보세요.";
    moreEl.hidden = list.length <= state.limit;
    renderChips();
  }

  function update() {
    window.history.replaceState(null, "", window.location.pathname + filter.writeSearchParams(state));
    render();
  }

  searchEl.value = state.q;
  searchEl.addEventListener("input", function () {
    state.q = searchEl.value;
    state.limit = PAGE_SIZE;
    update();
  });
  function showSort() {
    sortOptions.forEach(function (option) {
      option.setAttribute("aria-pressed", String(option.value === state.sort));
      if (option.value === state.sort) $("sort-label").textContent = option.textContent;
    });
  }
  function closeSort() {
    sortEl.open = false;
    sortToggle.focus({ preventScroll: true });
  }
  showSort();
  sortOptions.forEach(function (option) {
    option.addEventListener("click", function () {
      closeSort();
      state.sort = option.value;
      showSort();
      localStorage.setItem(SORT_KEY, state.sort);
      update();
    });
  });
  sortEl.addEventListener("keydown", function (key) {
    if (key.key === "Escape" && sortEl.open) return closeSort();
    if (key.key !== "ArrowDown" && key.key !== "ArrowUp") return;
    key.preventDefault();
    sortEl.open = true;
    var index = sortOptions.indexOf(key.target);
    var step = key.key === "ArrowDown" ? 1 : -1;
    if (index < 0) sortEl.querySelector('[aria-pressed="true"]').focus();
    else sortOptions[(index + step + sortOptions.length) % sortOptions.length].focus();
  });
  ["pointerdown", "focusin"].forEach(function (type) {
    document.addEventListener(type, function (event) {
      // iOS Safari는 버튼 탭 도중 클릭보다 먼저 본문으로 초점을 옮긴다.
      if (type === "focusin" && event.target.tabIndex < 0) return;
      if (sortEl.open && !sortEl.contains(event.target)) sortEl.open = false;
    });
  });
  groupsEl.addEventListener("click", function (clicked) {
    var button = clicked.target.closest("[data-chip]");
    if (!button) return;
    selectChip(button.dataset.chip);
    update();
    groupsEl.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
  });
  moreEl.addEventListener("click", function () {
    var shown = gridEl.children.length;
    state.limit += PAGE_SIZE;
    render();
    gridEl.children[shown].querySelector("a").focus({ preventScroll: true });
  });
  gridEl.addEventListener("click", function (clicked) {
    var button = clicked.target.closest("[data-save]");
    if (!button) return;
    var result = store.toggleFavorite(button.dataset.save);
    button.setAttribute("aria-pressed", String(Boolean(result.active)));
    if (state.fav) render();
  });

  // 게임을 하고 돌아오면 보던 자리에서 이어 본다.
  window.addEventListener("pagehide", function () {
    sessionStorage.setItem(VIEW_KEY, JSON.stringify({ url: window.location.search, limit: state.limit, y: window.scrollY }));
  });
  var saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(VIEW_KEY)); } catch { saved = null; }
  var returning = performance.getEntriesByType("navigation")[0]?.type === "back_forward" || /\/play\.html/.test(document.referrer);
  if (saved && returning && saved.url === window.location.search) state.limit = saved.limit || PAGE_SIZE;
  else saved = null;

  Promise.all(["catalog", "daily-rules", "events", "groups", "featured"].map(ui.loadJson)).then(function (loaded) {
    var catalog = loaded[0];
    rules = loaded[1];
    featuredIds = (loaded[4] && loaded[4].stageIds) || [];
    groups = (loaded[3] && loaded[3].groups) || {};
    if (catalog) {
      var byId = new Map(catalog.entries.map(function (entry) { return [entry.id, entry]; }));
      entries = entries.map(function (entry) {
        var extra = byId.get(entry.id) || {};
        return Object.assign({}, entry, { publishedAt: extra.publishedAt, review: extra.review });
      });
    }
    event = window.RelayEvents.selectActiveEvent(loaded[2]) ||
      (state.event ? window.RelayEvents.selectLatestEvent(loaded[2]) : null);
    if (!event) state.event = false;
    render();
    if (saved) window.scrollTo({ top: saved.y, behavior: "instant" });
  });

  window.LikesClient.fetchVoteScores().then(function (votes) {
    votes.forEach(function (value, id) { scores[id] = value.score; });
    if (state.sort === "popular") render();
  }).catch(function () {
    if (state.sort === "popular") feedbackEl.textContent = "인기 순서를 불러오지 못해 이름순으로 보여 드립니다.";
  });
})();
