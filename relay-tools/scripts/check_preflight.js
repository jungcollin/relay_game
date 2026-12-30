// 공개나 PR 생성은 하지 않는다. 현재 커밋의 GitHub Actions 결과만 확인한다.
const { execFileSync } = require("node:child_process");
const { setTimeout: delay } = require("node:timers/promises");
const repo = "jungcollin/relay_game";
const required = ["verify / tests", "verify / pages-artifact", "policy / relay-policy", "review / relay-pr-review"];

function checkResult(run, jobs, branch, sha) {
  if (!run || run.event !== "push" || run.path !== ".github/workflows/preflight.yml" ||
      run.head_branch !== branch || run.head_sha !== sha || run.conclusion !== "success") {
    throw Error("현재 브랜치와 커밋의 사전 검사 성공 기록이 없습니다.");
  }
  for (const name of required) {
    const job = jobs.find((item) => item.name === name);
    if (!job || job.head_sha !== sha || job.conclusion !== "success") {
      throw Error(name + " 검사에 성공하지 못했습니다.");
    }
  }
}

async function main() {
  const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
  const api = (path) => JSON.parse(execFileSync("gh", ["api", "repos/" + repo + "/" + path], { encoding: "utf8" }));
  const branch = git("branch", "--show-current");
  const sha = git("rev-parse", "HEAD");
  if (!branch.startsWith("preflight/")) throw Error("preflight/로 시작하는 작업 브랜치에서 실행하세요.");
  // 푸시 직후 GitHub가 실행을 등록하는 동안만 재조회한다. 실패한 검사를 재실행하지 않는다.
  let run;
  for (let attempt = 0; !run && attempt < 7; attempt++) {
    if (attempt) await delay(5000);
    const runs = api("actions/runs?event=push&head_sha=" + sha + "&branch=" + encodeURIComponent(branch));
    run = runs.workflow_runs.find((r) => r.path === ".github/workflows/preflight.yml");
  }
  if (!run) throw Error("이 커밋의 사전 검사가 없습니다. 원격 브랜치와 Actions 시작 여부를 확인하세요.");
  if (run.status !== "completed") {
    execFileSync("gh", ["run", "watch", String(run.id), "--repo", repo, "--interval", "10", "--exit-status"], { stdio: "inherit" });
  }
  const base = "actions/runs/" + run.id;
  checkResult(api(base), api(base + "/jobs").jobs, branch, sha);
  if (git("branch", "--show-current") !== branch || git("rev-parse", "HEAD") !== sha ||
      api("git/ref/heads/" + branch.split("/").map(encodeURIComponent).join("/")).object.sha !== sha) {
    throw Error("검사 중 브랜치 또는 커밋이 바뀌었습니다. 다시 확인하세요.");
  }
  const mainSha = api("git/ref/heads/main").object.sha;
  if (git("merge-base", mainSha, sha) !== mainSha) {
    throw Error("최신 main을 작업 브랜치에 반영하고 새 커밋으로 검사하세요.");
  }
  console.log("PASS", branch, sha, run.html_url);
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

module.exports = { checkResult };
