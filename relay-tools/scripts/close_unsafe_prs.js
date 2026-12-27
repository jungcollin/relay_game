#!/usr/bin/env node
// 외부인의 PR이 게임 폴더 밖을 건드리면 댓글을 남기고 닫는다. 파일 이름만 보고 PR의 코드는 받지 않는다.
//   GH_TOKEN=... GITHUB_REPOSITORY=owner/name node relay-tools/scripts/close_unsafe_prs.js [--dry-run]
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const TRUSTED = ["OWNER", "MEMBER", "COLLABORATOR"];
const GENERATED = ["community-stages/registry.js", "content/catalog.json", "content/published-at.json"];
const COMMENT = "게임 폴더 밖의 파일이 바뀌어 자동으로 닫았습니다. `community-stages/<게임 이름>/` 폴더 하나만 담아 새 PR을 보내 주세요. 안내: https://relay.collinworks.dev/make.md";

function isGameFile(root, file) {
  const [top, folder, ...rest] = file.split("/");
  if (top !== "community-stages" || !rest.length || !/^[a-z0-9-]+$/.test(folder)) return false;
  // 이미 있는 폴더인데 meta.json이 없으면 sdk나 vendor 같은 공용 폴더다.
  const local = path.join(root, top, folder);
  return !fs.existsSync(local) || fs.existsSync(path.join(local, "meta.json"));
}

function shouldClose(root, pull, files) {
  if (TRUSTED.includes(pull.author_association)) return false;
  // 목록이 잘렸으면 못 본 파일이 있다는 뜻이다.
  if (files.length < pull.changed_files) return true;
  return files
    .flatMap((file) => [file.filename, file.previous_filename].filter(Boolean))
    .some((file) => !GENERATED.includes(file) && !isGameFile(root, file));
}

function run({ root, repo, api, dryRun }) {
  const closed = [];
  for (const { number } of api("GET", `repos/${repo}/pulls?state=open&base=main&per_page=100`)) {
    const [pull] = api("GET", `repos/${repo}/pulls/${number}`);
    if (!shouldClose(root, pull, api("GET", `repos/${repo}/pulls/${number}/files?per_page=100`))) continue;
    closed.push(number);
    if (dryRun) continue;
    api("PATCH", `repos/${repo}/pulls/${number}`, { state: "closed" });
    api("POST", `repos/${repo}/issues/${number}/comments`, { body: COMMENT });
  }
  return closed;
}

function ghApi(method, url, body) {
  const args = ["api", "--method", method, url];
  if (method === "GET") args.push("--paginate", "--slurp");
  if (body) args.push("--input", "-");
  const output = execFileSync("gh", args, { encoding: "utf8", input: body && JSON.stringify(body), maxBuffer: 1e8 });
  return method === "GET" ? JSON.parse(output).flat() : null;
}

if (require.main === module) {
  const closed = run({
    root: path.resolve(__dirname, "../.."),
    repo: process.env.GITHUB_REPOSITORY,
    api: ghApi,
    dryRun: process.argv.includes("--dry-run"),
  });
  process.stdout.write(`닫은 PR: ${closed.map((number) => `#${number}`).join(", ") || "없음"}\n`);
}

module.exports = { run };
