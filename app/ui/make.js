// 게임 만들기 화면의 예시 그림
(function relayMake() {
  "use strict";

  var ui = window.RelayUI;
  var stages = new Map((window.COMMUNITY_STAGE_REGISTRY || []).map(function (stage) { return [stage.id, stage]; }));
  var fill = function (id, html) {
    var box = document.getElementById(id);
    box.innerHTML = html;
    ui.playVideos(box);
  };
  var picture = function (id, options, className, label) {
    return '<div class="' + (className || "") + '">' + ui.mediaHtml(stages.get(id), options) + (label ? '<span class="plate">' + label + "</span>" : "") + "</div>";
  };
  fill("benefit-relay", picture("gondola-pole", { clip: true }, "mine", "내 게임") +
    ["amber-press", "moth-lamp", "constellation-herd", "well-bucket"].map(function (id) { return picture(id, {}, "others"); }).join(""));
  fill("benefit-maker", picture("weather-sonde", { clip: true }, "", "오늘의 만든이"));
  fill("benefit-name", ["windmill-set", "treasure-dive", "slalom-canoe"].map(function (id) {
    return picture(id, { clip: true }, "", window.RelayUI.escapeHtml(stages.get(id).title) + " · 내 이름");
  }).join(""));
})();
