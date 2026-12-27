// 사이트 화면이 함께 쓰는 부품: 게임 장면, 만든이 표시, 문장 복사, 목록 데이터.
(function relaySiteUi(root) {
  "use strict";

  var base = new URL("../../", document.currentScript.src).href;
  var media = root.RELAY_MEDIA || { still: [], clips: [] };
  var stills = new Set(media.still);
  var clips = new Set(media.clips);
  var reduced = root.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = Boolean(navigator.connection && navigator.connection.saveData);

  var ICONS = {
    go: '<path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    close: '<path d="M5 5l14 14M19 5L5 19" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/>',
    back: '<path d="M14.5 5L7.5 12l7 7" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>',
    heart: '<path d="M12 20.5S3.5 15.3 3.5 9.3A4.6 4.6 0 0 1 12 6.8a4.6 4.6 0 0 1 8.5 2.5c0 6-8.5 11.2-8.5 11.2z"/>',
    down: '<path d="M7 4h9.6a2 2 0 0 1 1.9 1.4l2 6.5A2 2 0 0 1 18.600 14.500H14l.8 4.200a1.600 1.600 0 0 1-2.900 1.200L7.500 13.500M7 4H4v9.500h3.500"/>',
    save: '<path d="M6.500 3.500h11v17L12 16.300l-5.500 4.200z"/>',
  };

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }

  function icon(name) {
    return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + "</svg>";
  }

  function stillUrl(stage) {
    if (stills.has(stage.id)) return base + "assets/media/" + stage.id + ".webp";
    if (!stage.thumbnail) return "";
    if (root.RELAY_GAME_ORIGIN) return root.RelayRuntime.gameAsset(stage.thumbnail);
    return base + "community-stages/" + String(stage.thumbnail).replace(/^\.\/(community-stages\/)?/, "");
  }

  // clip: true면 녹화한 플레이 영상을 쓴다. tall은 세로로 긴 자리다.
  function mediaHtml(stage, options) {
    options = options || {};
    var still = escapeHtml(stillUrl(stage));
    var loading = options.eager ? "eager" : "lazy";
    if (options.clip && clips.has(stage.id) && !reduced && !saveData) {
      var file = base + "assets/media/" + stage.id + (options.tall ? "-t.mp4" : "-w.mp4");
      return '<video class="media" muted loop playsinline preload="none" poster="' + still + '" data-src="' + escapeHtml(file) + '" aria-hidden="true"></video>';
    }
    if (!still) return '<span class="media"></span>';
    return '<img class="media" src="' + still + '" alt="" loading="' + loading + '" decoding="async" onerror="this.style.visibility=\'hidden\'" />';
  }

  var watcher = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var video = entry.target;
      if (!entry.isIntersecting) return video.pause();
      if (!video.src) video.src = video.dataset.src;
      video.play().catch(function () {});
    });
  }, { rootMargin: "80px" });

  function playVideos(container) {
    container.querySelectorAll("video[data-src]").forEach(function (video) {
      watcher.observe(video);
    });
  }

  function creatorOf(stage) {
    return root.RelayRuntime.normalizeCreator(stage.creator);
  }

  function isHouse(stage, rules) {
    var github = String(creatorOf(stage).github || "").toLowerCase();
    return Boolean(github) && ((rules && rules.houseCreators) || []).includes(github);
  }

  function creatorUrl(creator) {
    var key = creator.github ? "github=" + encodeURIComponent(creator.github) : "name=" + encodeURIComponent(creator.name);
    return base + "community-stages/creators.html?" + key;
  }

  function initial(name) {
    return escapeHtml(Array.from(String(name || "?").trim())[0].toUpperCase());
  }

  // 운영자 게임과 이름을 밝히지 않은 게임에는 붙이지 않는다.
  function bylineHtml(stage, rules, link) {
    var creator = creatorOf(stage);
    if (isHouse(stage, rules) || creator.name === "Anonymous Creator") return "";
    var body = '<i aria-hidden="true">' + initial(creator.name) + "</i>" + escapeHtml(creator.name);
    return link
      ? '<a class="byline" href="' + escapeHtml(creatorUrl(creator)) + '">' + body + "</a>"
      : '<span class="byline">' + body + "</span>";
  }

  function playUrl(stage, practice) {
    return base + "community-stages/play.html?stage=" + encodeURIComponent(stage.id) + (practice ? "&mode=practice" : "");
  }

  function loadJson(name) {
    return fetch(base + "content/" + name + ".json")
      .then(function (response) { return response.ok ? response.json() : null; })
      .catch(function () { return null; });
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-copy-target]");
    if (!button) return;
    var target = document.getElementById(button.dataset.copyTarget);
    var status = document.getElementById(button.dataset.copyStatus);
    Promise.resolve()
      .then(function () { return navigator.clipboard.writeText(target.textContent); })
      .then(function () { status.textContent = "복사했습니다. AI 코딩 도구에 붙여 넣으세요."; })
      .catch(function () {
        root.getSelection().selectAllChildren(target);
        status.textContent = "자동 복사가 차단됐습니다. 선택한 문장을 직접 복사하세요.";
      });
  });

  root.RelayUI = {
    base: base,
    bylineHtml: bylineHtml,
    creatorOf: creatorOf,
    creatorUrl: creatorUrl,
    escapeHtml: escapeHtml,
    hasClip: function (stage) { return clips.has(stage.id); },
    icon: icon,
    initial: initial,
    isHouse: isHouse,
    loadJson: loadJson,
    mediaHtml: mediaHtml,
    playUrl: playUrl,
    playVideos: playVideos,
    reduced: reduced,
  };
})(window);
