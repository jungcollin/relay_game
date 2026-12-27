const test = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { syncRegistry } = require("../scripts/stage_metadata");
const { checkSubmission } = require("../scripts/submission_policy");

const game = { slug: "my-scales" };

test("external submissions include one game and only deterministic shared changes", t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "relay-git-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", ["-c", "user.email=test@example.org", "-c",
    "user.name=Test", "-c", "commit.gpgsign=false", ...args], { cwd: root, encoding: "utf8" }).trim();
  const write = (name, data) => fs.writeFileSync(path.join(root, name), data);
  const source = "community-stages/scale-balance";
  fs.cpSync(path.resolve(__dirname, "../..", source), path.join(root, source), { recursive: true });
  fs.mkdirSync(path.join(root, "content"));
  write("content/published-at.json", "{}\n");
  git("init", "-q");
  git("add", ".");
  git("commit", "-qm", "base");
  const base = git("rev-parse", "HEAD");
  const commit = () => {
    git("add", ".");
    git("commit", "-qm", "submission");
    return git("rev-parse", "HEAD");
  };
  const target = path.join(root, "community-stages", game.slug);
  fs.cpSync(path.join(root, source), target, { recursive: true });
  const meta = JSON.parse(fs.readFileSync(path.join(target, "meta.json"), "utf8"));
  write("community-stages/my-scales/meta.json", JSON.stringify({ ...meta, id: game.slug, title: "나의 저울", creator: { name: "Guest", github: "guest" } }));
  const direct = commit();
  write("content/published-at.json", '{\n  "my-scales": "2026-09-10T00:00:00+09:00"\n}\n');
  const { buildCatalog, writeCatalog } = require("../scripts/build_catalog");
  syncRegistry(root);
  writeCatalog(root, buildCatalog(root));
  const published = commit();
  write("community-stages/my-scales/game.js", "throw new Error('never run me')");
  const custom = commit();
  write("community-stages/registry.js", "alert(1)");
  const changed = commit();
  git("checkout", "-q", "--detach", base);
  git("checkout", published, "--", "community-stages/my-scales");
  const folderOnly = commit();
  git("checkout", "-q", "--detach", changed);
  git("checkout", published, "--", "community-stages/registry.js");
  write("content/reviews.json", "{}");
  const extra = commit();
  git("checkout", "-q", "--detach", base);
  const check = sha => {
    const clone = fs.mkdtempSync(path.join(os.tmpdir(), "relay-base-"));
    try {
      fs.cpSync(root, clone, { recursive: true });
      return checkSubmission(clone, sha);
    } finally {
      fs.rmSync(clone, { recursive: true, force: true });
    }
  };
  for (const sha of [direct, published, custom, folderOnly]) assert.equal(check(sha), game.slug);
  assert.throws(() => check(changed), /registry/);
  assert.throws(() => check(extra), /게임/);
  git("checkout", "-q", "--detach", base);
  write("README.md", "다른 PR이 먼저 병합됨");
  commit();
  assert.equal(check(folderOnly), game.slug);
  assert.throws(() => check(published), /게임 폴더만/);
  git("checkout", "-q", "--detach", folderOnly);
  write("community-stages/my-scales/key.js", 'const key = "ghp_' + "a1B2".repeat(9) + '"');
  const leaked = commit();
  fs.rmSync(path.join(root, "community-stages/my-scales/key.js"));
  const removedLater = commit();
  git("checkout", "-q", "--detach", base);
  for (const sha of [leaked, removedLater]) {
    assert.throws(() => check(sha), (error) => /GitHub 토큰/.test(error.message) && !error.message.includes("a1B2"));
  }
  git("checkout", "-q", "--detach", direct);
  assert.throws(() => check(custom), /이미 사용/);
});

test("PR tooling never grants approval, merges or triggers a deployment", () => {
  const read = file => fs.readFileSync(path.resolve(__dirname, "../..", file), "utf8");
  const workflow = read(".github/workflows/submission-policy.yml");
  assert.match(workflow, /contents: read/);
  assert.match(workflow, /ref: .*pull_request.base.sha/);
  // GitHub가 공개 저장소에서 막는 이벤트다. 쓰면 필수 검사가 시작되지 않아 모든 외부 PR이 멈춘다.
  assert.doesNotMatch(workflow, /^\s*pull_request_target:/m);
  assert.match(workflow, /^  relay-policy:$/m);
  assert.doesNotMatch(workflow, /: write|GH_TOKEN|secrets\.|npm ci|github\.event\.pull_request\.head\.ref/);
  assert.match(read(".github/CODEOWNERS"), /^\* @jungcollin/m);
});

test("private data is found without flagging ordinary game code", () => {
  const { findPrivateData } = require("../scripts/private_data");
  const found = (text, name = "game.js") => findPrivateData(name, Buffer.from(text)).join();
  assert.equal(found("-----BEGIN " + "PRIVATE KEY-----"), "개인키");
  assert.equal(found('"sk-' + 'proj-' + "aB3".repeat(12) + '"'), "AI 서비스 키");
  assert.equal(found('"AIza' + "aB3d5".repeat(7) + '"'), "Google 키");
  assert.equal(found('"AKIA' + "ABCDEFGHIJKLMNOP" + '"'), "AWS 키");
  assert.equal(found('{"password":"' + 'hunter2hunter2"}', "config.json"), "비밀번호나 키로 보이는 값");
  assert.equal(found("// 010-1234-5678"), "휴대폰 번호");
  assert.equal(found("// /Users/hong/Documents/x"), "내 컴퓨터의 폴더 이름");
  for (const plain of [
    'let password = ""; const key = "ArrowLeft"; token = makeToken();',
    '<input type="password" placeholder="비밀번호">',
    "const score = 010123; // 100-200-3000",
    'img.src = "data:image/png;base64,' + "AKIAABCDEFGHIJKLMNOP".repeat(4) + '"',
  ]) assert.equal(found(plain), "", plain);
  const photo = (tag) => Buffer.concat([
    Buffer.from([0xff, 0xd8, 0xff, 0xe1, 0, 40]),
    Buffer.from("Exif\0\0II*\0\x08\0\0\0\x01\0", "latin1"),
    Buffer.from([...tag, 4, 0, 1, 0, 0, 0, 26, 0, 0, 0, 0, 0, 0, 0]),
  ]);
  assert.deepEqual(findPrivateData("photo.jpg", photo([0x25, 0x88])), ["사진의 위치 정보"]);
  assert.deepEqual(findPrivateData("photo.jpg", photo([0x12, 0x01])), []);
});
