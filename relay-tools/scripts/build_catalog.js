#!/usr/bin/env node

const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const daily = require("../../app/domain/daily-v2");
const { loadAllStageMetas } = require("./stage_metadata");

const FORBIDDEN_AUTHOR_FIELDS = [
  "dailyEligible",
  "officialEligible",
  "reviewStatus",
  "approved",
  "approvedAt",
  "debutOn",
  "debutNotBefore",
  "debutOrder",
];

function repoRootFrom(filePath) {
  return path.resolve(path.dirname(filePath), "../..");
}

function readJson(filePath) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (error) {
    throw new Error(
      `Failed to parse JSON: ${path.relative(process.cwd(), filePath)} (${error.message})`,
    );
  }
}

function canonicalStringify(value) {
  if (Array.isArray(value)) {
    return `[${value.map(canonicalStringify).join(",")}]`;
  }
  if (value && typeof value === "object") {
    const keys = Object.keys(value).sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalStringify(value[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

function catalogHash(catalog) {
  return crypto
    .createHash("sha256")
    .update(canonicalStringify(catalog))
    .digest("hex");
}

function assertNoAuthorApprovals(rawMeta, id) {
  for (const field of FORBIDDEN_AUTHOR_FIELDS) {
    if (Object.hasOwn(rawMeta, field)) {
      throw new Error(`Author metadata cannot set ${field}: ${id}`);
    }
  }
}

function gitPublishedAt(repoRoot, stageId) {
  const publishedPath = path.join(repoRoot, "content", "published-at.json");
  if (fs.existsSync(publishedPath)) {
    const map = readJson(publishedPath);
    if (map && map[stageId]) return map[stageId];
  }
  return null;
}

function loadReviews(repoRoot) {
  const filePath = path.join(repoRoot, "content", "reviews.json");
  if (!fs.existsSync(filePath)) {
    return { stages: {} };
  }
  return readJson(filePath);
}

// 철회된 검수 기록도 자리를 남겨 뒤 게임의 첫 소개일이 과거로 당겨지지 않게 한다.
function scheduleDebuts(stages, rules) {
  const queue = Object.entries(stages).filter(([, review]) => review?.approvedAt);
  const schedule = new Map();
  let day, slot = 0;
  queue.sort(([, a], [, b]) => String(a.approvedAt).localeCompare(String(b.approvedAt)));
  for (const [id, review] of queue) {
    const time = new Date(review.approvedAt);
    if (!Number.isFinite(time.getTime()) || time.toISOString() !== review.approvedAt) {
      throw new Error(`검수 합격 시각을 UTC ISO 형식으로 입력하세요 (${id})`);
    }
    const eligibleFrom = daily.addKstDays(daily.getKstDateKey(time), 1);
    const earliest = review.debutNotBefore ?? eligibleFrom;
    if (typeof earliest !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(earliest) ||
        earliest < eligibleFrom || daily.addKstDays(earliest, 0) !== earliest) {
      throw new Error(`debutNotBefore는 합격 다음 날 이후의 한국 날짜로 입력하세요 (${id})`);
    }
    // 배포가 늦어져도 합격 순서를 보존하고 뒤의 신작을 함께 이월한다.
    if (!day || earliest > day) {
      day = earliest;
      slot = 0;
    } else if (slot === rules.slotCount) {
      day = daily.addKstDays(day, 1);
      slot = 0;
    }
    schedule.set(id, { eligibleFrom, debutOn: day, debutOrder: slot++ });
  }
  return schedule;
}

function buildCatalog(repoRoot, options = {}) {
  const reviews = loadReviews(repoRoot);
  const rules = Object.keys(reviews.stages || {}).length
    ? readJson(path.join(repoRoot, "content", "daily-rules.json"))
    : daily.defaultRules();
  const schedule = scheduleDebuts(reviews.stages || {}, rules);
  const metas = loadAllStageMetas(repoRoot);
  const entries = metas.map((meta) => {
    const rawMeta = readJson(
      path.join(repoRoot, "community-stages", meta.id, "meta.json"),
    );
    assertNoAuthorApprovals(rawMeta, meta.id);
    const review =
      reviews.stages && reviews.stages[meta.id]
        ? reviews.stages[meta.id]
        : null;
    const debut = schedule.get(meta.id);
    if (review?.officialEligible && rules.eligibleStatuses.includes(review.status)) {
      if (!meta.creator.github || !review.mechanic?.trim()) {
        throw new Error(`릴레이 합격 게임에 GitHub 계정과 조작 방식이 필요합니다 (${meta.id})`);
      }
      if (daily.isCommunityEntry(meta, rules) !== Boolean(debut)) {
        throw new Error(`외부 게임 합격 시에만 approvedAt을 기록하세요 (${meta.id})`);
      }
    }
    const publishedAt =
      options.publishedAt?.[meta.id] || gitPublishedAt(repoRoot, meta.id);
    return {
      id: meta.id,
      title: meta.title,
      description: meta.description,
      genre: meta.genre,
      clearCondition: meta.clearCondition,
      failCondition: meta.failCondition,
      controls: meta.controls,
      creator: meta.creator,
      estimatedSeconds: meta.estimatedSeconds,
      thumbnail: meta.thumbnail,
      path: meta.path,
      publishedAt,
      review: review
        ? {
            status: review.status,
            officialEligible: review.officialEligible === true,
            practiceEligible: review.practiceEligible !== false,
            mechanic: review.mechanic,
            input: review.input,
            ...(debut || (review.eligibleFrom ? { eligibleFrom: review.eligibleFrom } : {})),
          }
        : null,
    };
  });

  entries.sort((left, right) => left.id.localeCompare(right.id));
  const catalog = {
    version: 1,
    generatedFrom: "meta.json + content/reviews.json",
    entries,
  };
  catalog.hash = catalogHash({
    version: catalog.version,
    entries: catalog.entries,
  });
  return catalog;
}

function writeCatalog(repoRoot, catalog) {
  const outPath = path.join(repoRoot, "content", "catalog.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(catalog, null, 2)}\n`);
  return outPath;
}

function checkCatalogSync(repoRoot) {
  const expected = buildCatalog(repoRoot);
  const filePath = path.join(repoRoot, "content", "catalog.json");
  const current = fs.existsSync(filePath)
    ? fs.readFileSync(filePath, "utf8")
    : "";
  const rendered = `${JSON.stringify(expected, null, 2)}\n`;
  return {
    ok: current === rendered,
    expected,
    filePath,
  };
}

function main() {
  const repoRoot = repoRootFrom(__filename);
  const checkOnly = process.argv.includes("--check");
  if (checkOnly) {
    const result = checkCatalogSync(repoRoot);
    if (!result.ok) {
      throw new Error(
        "content/catalog.json is out of date. Run node relay-tools/scripts/build_catalog.js",
      );
    }
    process.stdout.write(`${result.expected.hash}\n`);
    return;
  }
  const catalog = buildCatalog(repoRoot);
  writeCatalog(repoRoot, catalog);
  process.stdout.write(`${catalog.hash}\n`);
}

module.exports = {
  FORBIDDEN_AUTHOR_FIELDS,
  buildCatalog,
  catalogHash,
  checkCatalogSync,
  writeCatalog,
};

if (require.main === module) {
  main();
}
