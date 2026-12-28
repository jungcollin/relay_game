#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const { getGeneratedRegistrySource, loadAllStageMetas } = require("./stage_metadata");
const { buildCatalog } = require("./build_catalog");

const ROOT_FILES = [
  "index.html",
  "styles.css",
  "game.js",
  "make.html",
  "rank.html",
  "about.html",
  "privacy.html",
  "terms.html",
  "make.md",
  "robots.txt",
  "sitemap.xml",
  "CNAME",
  "favicon.ico",
  "favicon-16.png",
  "favicon-32.png",
  "apple-touch-icon.png",
  "icon-512.png",
];

const DOMAIN_FILES = [
  "app/domain/run-state.js",
  "app/domain/result-policy.js",
  "app/domain/gallery-filter.js",
  "app/domain/daily-v2.js",
  "app/infrastructure/api-client.js",
  "app/infrastructure/local-storage.js",
  "app/infrastructure/analytics.js",
];

const TREE_DIRS = ["app", "assets/media", "content"];

const REQUIRED_PATHS = [
  "index.html",
  "game.js",
  "styles.css",
  "app/domain/run-state.js",
  "app/infrastructure/api-client.js",
  "content/catalog.json",
  "content/reviews.json",
  "content/daily-rules.json",
  "content/events.json",
  "content/groups.json",
  "content/featured.json",
  "assets/media/index.js",
  "assets/media/one-life-relay.jpg",
  "make.html",
  "make.md",
  "community-stages/gallery.html",
  "community-stages/play.html",
  "community-stages/creators.html",
  "community-stages/registry.js",
  ".nojekyll",
  "CNAME",
];

const BINARY_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".mp3",
  ".wav",
  ".ogg",
  ".mp4",
  ".webm",
  ".pdf",
  ".zip",
]);

const SECRET_RE = /DATABASE_URL|SESSION_SIGNING_SECRET|BEGIN (?:RSA |OPENSSH )?PRIVATE KEY/;
const SECRET_SCAN_BYTES = 64 * 1024;
const FORBIDDEN_NAMES = new Set([
  ".env",
  ".env.local",
  ".env.production",
  "id_rsa",
  "id_ed25519",
  "Caddyfile",
  "docker-compose.yml",
  "compose.yml",
  "compose.yaml",
]);

function parseArgs(argv) {
  const result = {};
  for (let index = 2; index < argv.length; index += 1) {
    const token = argv[index];
    if (!token.startsWith("--")) continue;
    const key = token.slice(2);
    const next = argv[index + 1];
    if (!next || next.startsWith("--")) {
      result[key] = true;
      continue;
    }
    result[key] = next;
    index += 1;
  }
  return result;
}

function repoRootFrom(filePath) {
  return path.resolve(path.dirname(filePath), "../..");
}

function isInsideOrEqual(parent, child) {
  const relative = path.relative(path.resolve(parent), path.resolve(child));
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

function assertSafeOutputDirectory(repoRoot, outDir) {
  const resolvedRoot = path.resolve(repoRoot);
  const resolvedOut = path.resolve(outDir);
  if (isInsideOrEqual(resolvedOut, resolvedRoot)) {
    throw new Error("Pages output directory must not be the repository root or a parent of it");
  }
  const sources = [
    ...ROOT_FILES.map((relative) => path.join(resolvedRoot, relative)),
    ...DOMAIN_FILES.map((relative) => path.join(resolvedRoot, relative)),
    ...TREE_DIRS.map((relative) => path.join(resolvedRoot, relative)),
    path.join(resolvedRoot, "community-stages"),
  ];
  for (const source of sources) {
    if (isInsideOrEqual(resolvedOut, source) || isInsideOrEqual(source, resolvedOut)) {
      throw new Error("Pages output directory overlaps a source path");
    }
  }
}

function copyRegularFile(src, dest) {
  if (fs.lstatSync(src).isSymbolicLink()) {
    throw new Error(`Pages artifact source must not be a symlink: ${src}`);
  }
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function copyTreeWithoutSymlinks(src, dest) {
  const stat = fs.lstatSync(src);
  if (stat.isSymbolicLink()) {
    throw new Error(`Pages artifact source must not be a symlink: ${src}`);
  }
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const name of fs.readdirSync(src)) {
      copyTreeWithoutSymlinks(path.join(src, name), path.join(dest, name));
    }
    return;
  }
  if (!stat.isFile()) {
    throw new Error(`Pages artifact source has an unsupported file type: ${src}`);
  }
  copyRegularFile(src, dest);
}

function validateGameOrigin(origin) {
  if (!origin || !/^https:\/\/[a-z0-9.-]+$/.test(origin) ||
      new URL(origin).origin !== origin || origin === "https://relay.collinworks.dev") {
    throw new Error("Set GAME_ORIGIN to the separate HTTPS game site, without a trailing slash");
  }
}

// published-at.json에 없는 게임은 main에 병합된 시각을 게시 시각으로 쓴다.
function mergedAt(repoRoot) {
  const git = (...args) => execFileSync("git", args, { cwd: repoRoot, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  const known = JSON.parse(fs.readFileSync(path.join(repoRoot, "content/published-at.json"), "utf8"));
  const dates = {};
  try {
    if (git("rev-parse", "--is-shallow-repository").trim() === "true") return dates;
    for (const { id } of loadAllStageMetas(repoRoot)) {
      if (known[id]) continue;
      const date = git("log", "--first-parent", "-m", "--diff-filter=A", "-1", "--format=%cI", "--", `community-stages/${id}/meta.json`).trim();
      if (date) dates[id] = date;
    }
  } catch {
    // git 기록이 없으면 게시 시각을 비워 둔다.
  }
  return dates;
}

function buildPagesSite(repoRoot, outDir, { gameOrigin, gamesOnly = false } = {}) {
  const resolvedRoot = path.resolve(repoRoot);
  const resolvedOut = path.resolve(outDir);
  assertSafeOutputDirectory(resolvedRoot, resolvedOut);
  fs.rmSync(resolvedOut, { recursive: true, force: true });
  fs.mkdirSync(resolvedOut, { recursive: true });

  const stages = path.join(resolvedRoot, "community-stages");
  const target = path.join(resolvedOut, "community-stages");
  if (gamesOnly) {
    for (const entry of fs.readdirSync(stages, { withFileTypes: true })) {
      if (entry.isDirectory() || /^(registry\.js|relay-runtime\.js|.*\.css)$/.test(entry.name)) {
        copyTreeWithoutSymlinks(path.join(stages, entry.name), path.join(target, entry.name));
      }
    }
    fs.writeFileSync(path.join(target, "registry.js"), getGeneratedRegistrySource(resolvedRoot));
    fs.writeFileSync(path.join(resolvedOut, "_headers"), [
      "/*",
      "  Content-Security-Policy: sandbox allow-scripts allow-pointer-lock; default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors https://relay.collinworks.dev",
      "  Referrer-Policy: no-referrer",
      "  X-Content-Type-Options: nosniff",
      "  Permissions-Policy: camera=(), microphone=(), geolocation=()",
      "",
    ].join("\n"));
    fs.writeFileSync(path.join(resolvedOut, "revision.txt"), process.env.CF_PAGES_COMMIT_SHA || "local");
    fs.writeFileSync(path.join(resolvedOut, "404.html"), "Not found");
    return resolvedOut;
  }
  for (const relative of ROOT_FILES) {
    copyRegularFile(path.join(resolvedRoot, relative), path.join(resolvedOut, relative));
  }
  for (const relative of TREE_DIRS) {
    copyTreeWithoutSymlinks(path.join(resolvedRoot, relative), path.join(resolvedOut, relative));
  }
  if (gameOrigin) {
    validateGameOrigin(gameOrigin);
    for (const entry of fs.readdirSync(stages, { withFileTypes: true })) {
      if (entry.isFile() || entry.name === "sdk" || entry.name === "vendor") {
        copyTreeWithoutSymlinks(path.join(stages, entry.name), path.join(target, entry.name));
      }
    }
    fs.writeFileSync(path.join(target, "registry.js"), getGeneratedRegistrySource(resolvedRoot));
    fs.appendFileSync(path.join(target, "registry.js"), "\nwindow.RELAY_GAME_ORIGIN = " + JSON.stringify(gameOrigin) + ";\n");
  } else {
    copyTreeWithoutSymlinks(stages, target);
    fs.writeFileSync(path.join(target, "registry.js"), getGeneratedRegistrySource(resolvedRoot));
  }
  // 게임 폴더만 병합해도 목록에 나오도록 배포할 때마다 새로 만든다.
  fs.writeFileSync(
    path.join(resolvedOut, "content", "catalog.json"),
    `${JSON.stringify(buildCatalog(resolvedRoot, { publishedAt: mergedAt(resolvedRoot) }), null, 2)}\n`,
  );
  fs.writeFileSync(path.join(resolvedOut, ".nojekyll"), "");
  return resolvedOut;
}

function walkFiles(dir, files = [], root = dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const relative = path.relative(root, full).split(path.sep).join("/");
    if (entry.isSymbolicLink() || fs.lstatSync(full).isSymbolicLink()) {
      throw new Error(`Pages artifact contains a symlink: ${relative}`);
    }
    if (entry.isDirectory()) {
      walkFiles(full, files, root);
    } else if (entry.isFile()) {
      files.push(full);
    } else {
      throw new Error(`Pages artifact contains an unsupported file type: ${relative}`);
    }
  }
  return files;
}

function looksBinary(buffer) {
  return buffer.includes(0);
}

function assertPagesArtifact(outDir, gamesOnly = false) {
  if (!fs.existsSync(outDir)) {
    throw new Error(`Pages artifact is missing: ${outDir}`);
  }

  for (const relative of gamesOnly ? ["_headers", "revision.txt", "community-stages/relay-runtime.js"] : REQUIRED_PATHS) {
    if (!fs.existsSync(path.join(outDir, relative))) {
      throw new Error(`Pages artifact is missing ${relative}`);
    }
  }


  for (const filePath of walkFiles(outDir)) {
    const relative = path.relative(outDir, filePath).split(path.sep).join("/");
    const base = path.basename(filePath);
    if (FORBIDDEN_NAMES.has(base) || relative.includes("/.env")) {
      throw new Error(`Pages artifact contains a forbidden path: ${relative}`);
    }

    const ext = path.extname(filePath).toLowerCase();
    if (BINARY_EXTENSIONS.has(ext)) {
      continue;
    }
    const sample = fs.readFileSync(filePath).subarray(0, SECRET_SCAN_BYTES);
    if (looksBinary(sample)) {
      continue;
    }
    if (SECRET_RE.test(sample.toString("utf8"))) {
      throw new Error(`Pages artifact contains a secret-like value in ${relative}`);
    }
  }
}

function main() {
  const args = parseArgs(process.argv);
  const repoRoot = repoRootFrom(__filename);
  const outDir = path.resolve(repoRoot, args.out || "_site");
  const gamesOnly = Boolean(args["games-only"]);
  const gameOrigin = args["host-only"] ? process.env.GAME_ORIGIN : undefined;
  if (args["host-only"]) validateGameOrigin(gameOrigin);
  if (!args["check-only"]) buildPagesSite(repoRoot, outDir, { gameOrigin, gamesOnly });
  assertPagesArtifact(outDir, gamesOnly);
  process.stdout.write(`${path.relative(repoRoot, outDir) || outDir}\n`);
}

module.exports = {
  ROOT_FILES,
  DOMAIN_FILES,
  REQUIRED_PATHS,
  assertSafeOutputDirectory,
  buildPagesSite,
  assertPagesArtifact,
};

if (require.main === module) {
  main();
}
