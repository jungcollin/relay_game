const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { run } = require("../scripts/close_unsafe_prs");

const root = path.resolve(__dirname, "../..");

function closes(files, pull = {}) {
  const calls = [];
  const entries = files.map((file) => (typeof file === "string" ? { filename: file } : file));
  const closed = run({
    root,
    repo: "o/r",
    api(method, url, body) {
      if (method !== "GET") calls.push([method, url, body]);
      if (url.includes("?state=open")) return [{ number: 7 }];
      if (url.includes("/files?")) return entries;
      return [{ author_association: "NONE", changed_files: entries.length, ...pull }];
    },
  });
  assert.equal(calls.length, closed.length * 2);
  if (closed.length) {
    assert.deepEqual(calls[0], ["PATCH", "repos/o/r/pulls/7", { state: "closed" }]);
    assert.match(calls[1][2].body, /게임 폴더 밖/);
  }
  return closed.length === 1;
}

test("outside PRs that leave the game folder are closed", () => {
  const game = "community-stages/new-game/index.html";
  assert.equal(closes([game, "community-stages/new-game/img/a.png"]), false);
  assert.equal(closes([game, "community-stages/registry.js", "content/catalog.json"]), false);
  for (const file of [
    ".github/workflows/submission-policy.yml",
    ".github/new.yml",
    "package.json",
    "relay-tools/scripts/submission_policy.js",
    "game.js",
    "community-stages/play.html",
    "community-stages/sdk/v2/relay-sdk.js",
    "community-stages/vendor/three/three.min.js",
    { filename: "community-stages/new-game/a.js", previous_filename: ".github/workflows/verify.yml" },
  ]) assert.equal(closes([game, file]), true, JSON.stringify(file));
  assert.equal(closes([game], { changed_files: 5000 }), true, "목록이 잘린 PR");
  for (const association of ["CONTRIBUTOR", "FIRST_TIME_CONTRIBUTOR"]) {
    assert.equal(closes([".github/a.yml"], { author_association: association }), true);
  }
  assert.equal(closes([".github/a.yml"], { author_association: "OWNER" }), false);
});

test("no workflow can approve runs, approve reviews or merge", () => {
  const dir = path.join(root, ".github/workflows");
  for (const name of fs.readdirSync(dir)) {
    const text = fs.readFileSync(path.join(dir, name), "utf8");
    assert.doesNotMatch(text, /actions: write|contents: write|write-all|\/approve|--approve|pr merge|enableAutoMerge/i, name);
    assert.doesNotMatch(text, /^\s*(pull_request_target|issue_comment):/m, name);
    if (name !== "close-unsafe-prs.yml") assert.doesNotMatch(text, /workflow_run/, name);
    if (/pull-requests: write/.test(text)) {
      assert.equal(name, "close-unsafe-prs.yml");
      // workflow_run은 쓰기 권한으로 돈다. PR이 정한 값이나 결과물을 읽으면 안 된다.
      assert.deepEqual(text.match(/github\.event\.[\w.]+/g), ["github.event.workflow_run.event"]);
      assert.doesNotMatch(text, /download-artifact|gh run download/);
      assert.doesNotMatch(text, /^\s*pull_request:|pull_request\.head|refs\/pull|\n\s*ref:/m, name);
    }
  }
  const script = fs.readFileSync(path.join(root, "relay-tools/scripts/close_unsafe_prs.js"), "utf8");
  assert.doesNotMatch(script, /approve|merge|reviews/i);
});
