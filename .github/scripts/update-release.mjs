#!/usr/bin/env node
/**
 * OpenTone release metadata updater & protected-file guard.
 * Zero external dependencies (Node 20+).
 *
 * Modes:
 *   node .github/scripts/update-release.mjs                # fetch + validate + update data/release.json
 *   node .github/scripts/update-release.mjs --verify-only  # verify protected files & current data/release.json only
 *   node .github/scripts/update-release.mjs --dry-run      # fetch + validate, print summary without writing
 */

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const REPO = "aerouslabs-dev/OpenTone";
const API_URL = `https://api.github.com/repos/${REPO}/releases?per_page=30`;
const RELEASE_JSON_PATH = path.resolve("data/release.json");
const DESKTOP_RELEASE_JSON_PATH = path.resolve("data/desktop-release.json");
const ORION_RECOMMENDED_KEYWORD = "-release.apk";

const PROTECTED_BASELINE = [
  {
    path: ".well-known/assetlinks.json",
    required: true,
    sha256: "54dfb65f699f1e55724e7bb24b4d7b2d2602facb5f46737084bead4f6b9e07d3",
  },
  {
    path: "s/index.html",
    required: true,
    sha256: "d7372c6e70225c66e4bec7fd1243f1c99d089ff4ebde3e8043a24b54ece2d34a",
  },
  {
    path: ".nojekyll",
    required: true,
    sha256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  },
  {
    path: "community.json",
    required: false,
    sha256: "37517e5f3dc66819f61f5a7bb8ace1921282415f10551d2defa5c3eb0985b570",
  },
];

const args = new Set(process.argv.slice(2));
const verifyOnly = args.has("--verify-only");
const dryRun = args.has("--dry-run");
const computeHash = args.has("--compute-hash");

function sha256Buffer(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function verifyProtectedFiles() {
  let ok = true;
  for (const entry of PROTECTED_BASELINE) {
    const abs = path.resolve(entry.path);
    if (!fs.existsSync(abs)) {
      if (entry.required) {
        console.error(`[PROTECTED] MISSING required file: ${entry.path}`);
        ok = false;
      } else {
        console.log(`[PROTECTED] Optional file not on this branch: ${entry.path}`);
      }
      continue;
    }
    const raw = fs.readFileSync(abs);
    const exactHash = sha256Buffer(raw);
    if (exactHash === entry.sha256) {
      console.log(`[PROTECTED] OK ${entry.path} (${exactHash.slice(0, 12)}…)`);
      continue;
    }
    // Windows checkouts may convert LF -> CRLF without modifying git blobs.
    const lfBuf = Buffer.from(raw.toString("utf8").replace(/\r\n/g, "\n"), "utf8");
    const lfHash = sha256Buffer(lfBuf);
    if (lfHash === entry.sha256) {
      console.log(`[PROTECTED] OK (CRLF normalized) ${entry.path} (${lfHash.slice(0, 12)}…)`);
    } else {
      console.error(`[PROTECTED] HASH MISMATCH ${entry.path}: got ${exactHash}, expected ${entry.sha256}`);
      ok = false;
    }
  }
  return ok;
}

function stripToPlainText(markdown) {
  if (!markdown || typeof markdown !== "string") return "";
  return markdown
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]*>/g, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\r\n/g, "\n")
    .trim();
}

function parseMeta(body, version, prev) {
  const text = String(body || "");
  let versionCode = null;
  let generation = null;

  // Prefer explicit marker: <!-- opentone-meta: versionCode=5001013 generation=7 -->
  const markerMatch = text.match(/<!--\s*opentone-meta:\s*([^>]+?)-->/i);
  if (markerMatch) {
    const vc = markerMatch[1].match(/versionCode\s*=\s*(\d+)/i);
    const gen = markerMatch[1].match(/generation\s*=\s*(\d+)/i);
    if (vc) versionCode = Number(vc[1]);
    if (gen) generation = Number(gen[1]);
  }

  if (versionCode === null) {
    const vcMatch = text.match(/versionCode\s+(\d+)/i);
    if (vcMatch) versionCode = Number(vcMatch[1]);
  }
  if (generation === null) {
    const genMatch = text.match(/Generation\s+(\d+)/i);
    if (genMatch) generation = Number(genMatch[1]);
  }
  if (generation === null && version) {
    const major = version.split(".")[0];
    if (/^\d+$/.test(major)) generation = Number(major);
  }
  if (versionCode === null && prev && prev.version === version && Number.isInteger(prev.versionCode)) {
    versionCode = prev.versionCode;
  }
  return { versionCode, generation };
}

function formatBytesMB(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function computeRemoteSha256(url) {
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) throw new Error(`HTTP ${res.status} downloading ${url}`);
  const hash = crypto.createHash("sha256");
  const reader = res.body.getReader();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    hash.update(value);
  }
  return hash.digest("hex");
}

function readPrevious() {
  if (!fs.existsSync(RELEASE_JSON_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(RELEASE_JSON_PATH, "utf8"));
  } catch (err) {
    console.warn(`[WARN] Could not parse existing data/release.json: ${err.message}`);
    return null;
  }
}

export function selectReleases(releases) {
  const stable = Array.isArray(releases)
    ? releases.filter((r) => r && !r.draft && !r.prerelease && typeof r.tag_name === "string")
    : [];

  const android = stable.find(
    (r) =>
      /^v\d/i.test(r.tag_name) &&
      Array.isArray(r.assets) &&
      r.assets.some((a) => typeof a?.name === "string" && a.name.endsWith("-release.apk") && !a.name.toLowerCase().includes("debug"))
  ) || null;

  const desktop = stable.find(
    (r) =>
      /^desktop-v\d/i.test(r.tag_name) &&
      Array.isArray(r.assets) &&
      r.assets.some((a) => typeof a?.name === "string" && /\.(exe|msi|deb)$/i.test(a.name))
  ) || null;

  return { android, desktop };
}

async function fetchReleasesPaginated(headers, maxPages = 5) {
  const collected = [];
  for (let page = 1; page <= maxPages; page++) {
    const res = await fetch(`${API_URL}&page=${page}`, { headers });
    if (!res.ok) throw new Error(`GitHub API returned HTTP ${res.status}`);
    const batch = await res.json();
    if (!Array.isArray(batch) || batch.length === 0) break;
    collected.push(...batch);
    const { android, desktop } = selectReleases(collected);
    if (android && desktop) break;
    if (batch.length < 30) break;
  }
  return collected;
}

async function main() {
  if (!verifyProtectedFiles()) {
    process.exitCode = 1;
    return;
  }

  if (verifyOnly) {
    const current = readPrevious();
    if (!current || !current.version || !String(current.apkName || "").endsWith("-release.apk")) {
      console.error("[VERIFY] data/release.json is missing or invalid.");
      process.exitCode = 1;
      return;
    }
    console.log(`[VERIFY] data/release.json OK: ${current.tag} (${current.apkName})`);
    return;
  }

  const prev = readPrevious();
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": "OpenTone-Release-Updater/1.0",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  let allReleases;
  try {
    allReleases = await fetchReleasesPaginated(headers);
  } catch (err) {
    console.warn(`[WARN] Failed to fetch releases (${err.message}); keeping previous data/release.json.`);
    return;
  }

  const { android: release, desktop: desktopRelease } = selectReleases(allReleases);

  // Desktop releases (desktop-v*) are tracked separately in data/desktop-release.json
  // and must never replace the Android release in data/release.json.
  if (desktopRelease && !dryRun) {
    const dAssets = Array.isArray(desktopRelease.assets) ? desktopRelease.assets : [];
    const installers = dAssets
      .filter((a) => typeof a?.name === "string" && /\.(exe|msi|deb)$/i.test(a.name))
      .map((a) => ({
        name: a.name,
        url: a.browser_download_url,
        sizeBytes: Number(a.size) || 0,
        sha256: typeof a.digest === "string" && a.digest.startsWith("sha256:") ? a.digest.slice(7).toLowerCase() : null,
      }));
    if (installers.length > 0) {
      const dVer = desktopRelease.tag_name.replace(/^desktop-v/i, "");
      const desktopPayload = {
        schemaVersion: 1,
        appName: "OpenTone Desktop",
        version: dVer,
        tag: desktopRelease.tag_name,
        generation: Number(dVer.split(".")[0]) || 1,
        publishedAt: desktopRelease.published_at || null,
        releaseUrl: desktopRelease.html_url,
        installers,
        changelog: stripToPlainText(desktopRelease.body),
      };
      fs.writeFileSync(DESKTOP_RELEASE_JSON_PATH, `${JSON.stringify(desktopPayload, null, 2)}\n`, "utf8");
      console.log(`[DESKTOP] Synced data/desktop-release.json for ${desktopRelease.tag_name}.`);
    }
  }

  if (!release || release.draft || release.prerelease || !release.tag_name) {
    console.warn("[WARN] Latest release is draft/prerelease or empty; keeping previous data/release.json.");
    return;
  }

  const assets = Array.isArray(release.assets) ? release.assets : [];
  const releaseApk = assets.find(
    (a) => typeof a?.name === "string" && a.name.endsWith("-release.apk") && !a.name.toLowerCase().includes("debug")
  );
  if (!releaseApk) {
    console.warn(`[WARN] No *-release.apk asset found on ${release.tag_name}; keeping previous data/release.json.`);
    return;
  }

  const debugApk = assets.find(
    (a) => typeof a?.name === "string" && a.name.toLowerCase().includes("debug") && a.name.endsWith(".apk")
  );

  const tag = String(release.tag_name);
  const version = tag.replace(/^v/i, "");
  const expectedName = `OpenTone-${version}-release.apk`;
  const { versionCode, generation } = parseMeta(release.body, version, prev);

  let sha256 = null;
  let sha256Source = "unverified";
  if (typeof releaseApk.digest === "string" && releaseApk.digest.startsWith("sha256:")) {
    sha256 = releaseApk.digest.slice("sha256:".length).toLowerCase();
    sha256Source = "github-digest";
  } else if (computeHash) {
    sha256 = await computeRemoteSha256(releaseApk.browser_download_url);
    sha256Source = "computed-in-workflow";
  } else if (prev && prev.apkName === releaseApk.name && /^[0-9a-f]{64}$/i.test(prev.sha256 || "")) {
    sha256 = prev.sha256.toLowerCase();
    sha256Source = prev.sha256Source || "preserved";
  }

  const orionWarnings = [];
  if (releaseApk.name !== expectedName) {
    orionWarnings.push(`Asset name "${releaseApk.name}" differs from expected pattern "${expectedName}".`);
  }
  const currentOrionKeyword = prev?.orionStore?.releaseKeyword || "apk";
  if (debugApk && currentOrionKeyword === "apk") {
    orionWarnings.push(
      `Orion-Data submission #5718 uses releaseKeyword "apk", which can match ${debugApk.name} when both debug and release APKs are attached.`
    );
  }
  if (prev?.orionStore?.warnings) {
    for (const w of prev.orionStore.warnings) {
      if (!orionWarnings.includes(w) && (w.includes("icon URL") || w.includes("promo screenshot"))) {
        orionWarnings.push(w);
      }
    }
  }

  const next = {
    schemaVersion: 1,
    appName: "OpenTone",
    packageId: "com.aerouslabs.opentone",
    version,
    tag,
    generation,
    versionCode,
    channel: "Stable",
    publishedAt: release.published_at || prev?.publishedAt || null,
    apkName: releaseApk.name,
    apkUrl: releaseApk.browser_download_url,
    latestFallbackUrl: `https://github.com/${REPO}/releases/latest/download/${releaseApk.name}`,
    releaseUrl: release.html_url || `https://github.com/${REPO}/releases/tag/${tag}`,
    sizeBytes: Number(releaseApk.size) || 0,
    sizeLabel: formatBytesMB(Number(releaseApk.size) || 0),
    sha256,
    sha256Source,
    changelog: stripToPlainText(release.body),
    updatedAt: prev?.updatedAt || new Date().toISOString(),
    orionStore: {
      issue: prev?.orionStore?.issue || "https://github.com/RookieEnough/Orion-Data/issues/5718",
      status: prev?.orionStore?.status || "live",
      releaseKeyword: currentOrionKeyword,
      recommendedKeyword: ORION_RECOMMENDED_KEYWORD,
      warnings: orionWarnings,
    },
  };

  // Compare ignoring updatedAt so unchanged releases create zero churn.
  const comparable = (obj) => {
    if (!obj) return "";
    const copy = { ...obj };
    delete copy.updatedAt;
    return JSON.stringify(copy);
  };

  if (comparable(prev) === comparable(next)) {
    console.log(`[UPDATE] No changes detected (${tag} · ${releaseApk.name}).`);
  } else {
    next.updatedAt = new Date().toISOString();
    if (dryRun) {
      console.log("[DRY-RUN] Would update data/release.json:");
      console.log(JSON.stringify(next, null, 2));
    } else {
      fs.mkdirSync(path.dirname(RELEASE_JSON_PATH), { recursive: true });
      fs.writeFileSync(RELEASE_JSON_PATH, `${JSON.stringify(next, null, 2)}\n`, "utf8");
      console.log(`[UPDATE] Wrote data/release.json for ${tag} (${releaseApk.name}).`);
    }
  }

  for (const w of orionWarnings) {
    console.warn(`[ORION WARNING] ${w}`);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
if (isMain) {
  main().catch((err) => {
    console.error(`[ERROR] ${err.message}`);
    process.exitCode = 1;
  });
}
