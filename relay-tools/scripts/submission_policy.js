const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { STAGE_SLUG_RE, MAX_STAGE_SLUG_LENGTH, syncRegistry } = require("./stage_metadata");
const { findPrivateData } = require("./private_data");
const { buildCatalog, writeCatalog } = require("./build_catalog");

// Run in a disposable checkout of the trusted base. Never check out or import PR code.
function checkSubmission(root, sha) {
  if (!/^[a-f0-9]{40}$/.test(sha)) throw new Error("Invalid PR head");
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" });
  const mergeBase = git("merge-base", "HEAD", sha).trim();
  const dates = "content/published-at.json";
  const generated = ["community-stages/registry.js", "content/catalog.json", dates];
  const files = git("diff", "--no-renames", "--name-only", "-z", mergeBase, sha).split("\0").slice(0, -1);
  // 지운 파일도 커밋 기록에 남아 공개되므로 PR의 모든 커밋을 본다.
  for (const line of git("rev-list", "--objects", mergeBase + ".." + sha).split("\n")) {
    const [hash, name] = [line.slice(0, 40), line.slice(41)];
    if (!name || git("cat-file", "-t", hash).trim() !== "blob") continue;
    const found = findPrivateData(name, execFileSync("git", ["cat-file", "blob", hash], { cwd: root, maxBuffer: 1e8 }));
    if (found.length) {
      throw new Error("공개하면 안 되는 내용이 있습니다: " + JSON.stringify(name) + " (" + found.join(", ") + "). 키라면 지금 바로 폐기하세요. 이 PR은 닫고 새 브랜치에서 다시 만드세요.");
    }
  }
  // 게임 폴더만 낸 PR은 다른 게임이 먼저 병합돼도 다시 낼 필요가 없다.
  if (files.some(file => generated.includes(file)) && mergeBase !== git("rev-parse", "HEAD").trim()) {
    throw new Error("목록 파일을 빼고 게임 폴더만 제출하거나, 최신 upstream/main을 반영하고 목록을 다시 생성하세요.");
  }
  const submitted = files.filter(file => !generated.includes(file));
  const slug = submitted[0]?.split("/")[1];
  if (!slug || !STAGE_SLUG_RE.test(slug) || slug.length > MAX_STAGE_SLUG_LENGTH || slug in Object.prototype) {
    throw new Error("게임 폴더 하나만 제출하세요.");
  }
  const dir = "community-stages/" + slug;
  if (fs.existsSync(path.join(root, dir))) throw new Error("이미 사용 중인 게임 ID입니다.");
  const assets = /^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-][a-zA-Z0-9._-]*\.(?:js|css|json|png|jpe?g|webp|gif|mp3|wav|ogg|woff2?|glb)$/;
  for (const file of submitted) {
    const local = file.slice(dir.length + 1);
    if (!file.startsWith(dir + "/") || (local !== "index.html" && !assets.test(local)) ||
        !git("ls-tree", sha, "--", file).startsWith("100644 blob ")) {
      throw new Error("한 게임의 일반 코드와 에셋만 제출할 수 있습니다.");
    }
  }
  for (const name of ["index.html", "meta.json", "thumbnail.png"]) {
    if (!submitted.includes(dir + "/" + name)) throw new Error("필수 파일 누락: " + name);
  }
  function read(file, max) {
    const ref = sha + ":" + file;
    if (Number(git("cat-file", "-s", ref)) > max) throw new Error("파일 크기 초과: " + file);
    return git("cat-file", "blob", ref);
  }
  fs.mkdirSync(path.join(root, dir));
  const meta = read(dir + "/meta.json", 16384);
  const { creator, thumbnail } = JSON.parse(meta);
  if (creator?.avatar || (thumbnail && !["thumbnail.png", "./thumbnail.png", "./" + slug + "/thumbnail.png"].includes(thumbnail))) {
    throw new Error("외부 아바타 없이 기본 thumbnail.png를 사용하세요.");
  }
  fs.writeFileSync(path.join(root, dir, "meta.json"), meta);
  fs.writeFileSync(path.join(root, dir, "thumbnail.png"), "");
  const map = JSON.parse(fs.readFileSync(path.join(root, dates), "utf8"));
  if (Object.hasOwn(map, slug)) throw new Error("이미 게시된 게임입니다.");
  if (files.includes(dates)) {
    const stamp = JSON.parse(read(dates, 512000))[slug];
    if (typeof stamp !== "string" || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\+09:00$/.test(stamp) ||
        !(Date.parse(stamp) <= Date.now())) throw new Error("게시 시각 오류");
    map[slug] = stamp;
    const sorted = Object.fromEntries(Object.entries(map).sort(([a], [b]) => a.localeCompare(b)));
    fs.writeFileSync(path.join(root, dates), JSON.stringify(sorted, null, 2) + "\n");
  }
  syncRegistry(root);
  const catalog = buildCatalog(root);
  if (catalog.entries.find(entry => entry.id === slug)?.review !== null) throw new Error("검수 정보 충돌");
  writeCatalog(root, catalog);
  // 목록 파일은 배포할 때 다시 만든다. 함께 제출했다면 내용이 정확해야 한다.
  if (!files.some(file => generated.includes(file))) return slug;
  for (const file of generated) {
    const hash = git("hash-object", "--no-filters", file).trim();
    if (git("ls-tree", sha, "--", file).trim() !== "100644 blob " + hash + "\t" + file) {
      throw new Error("자동 생성 파일이 일치하지 않습니다: " + file);
    }
  }
  return slug;
}

if (require.main === module) {
  if (process.env.GITHUB_ACTIONS !== "true") throw new Error("Run only in a disposable CI checkout");
  checkSubmission(process.cwd(), process.env.PR_HEAD);
}
module.exports = { checkSubmission };
