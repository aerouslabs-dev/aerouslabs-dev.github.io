import fs from "node:fs";
import path from "node:path";

export const ALLOWED_HOSTS = new Set([
  "aerouslabs-dev.github.io",
  "opentone-share-worker.opentone-share-worker.workers.dev",
]);
export const MAX_SONGS = 25;
export const MAX_TITLE_LEN = 60;
export const MAX_TOKEN_LEN = 4096;

const SONG_ID_RE = /^(?:[a-z]+:)?[a-zA-Z0-9_-]{4,32}$/;
const BASE64URL_RE = /^[A-Za-z0-9\-_]+={0,2}$/;

function sanitizeText(value, maxLen) {
  return String(value ?? "")
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

/**
 * Extracts the first matching HTTPS OpenTone album share URL from an issue body.
 */
export function extractAlbumUrl(body) {
  const text = String(body ?? "");
  const matches = text.match(/https:\/\/[^\s<>)"'`]+/gi) ?? [];
  for (const candidate of matches) {
    const cleaned = candidate.replace(/[.,;!?]+$/, "");
    let parsed;
    try {
      parsed = new URL(cleaned);
    } catch {
      continue;
    }
    const host = parsed.hostname.toLowerCase();
    const pathname = parsed.pathname;
    const isSharePath = pathname === "/s" || pathname === "/s/";
    if (
      parsed.protocol === "https:" &&
      ALLOWED_HOSTS.has(host) &&
      isSharePath &&
      parsed.searchParams.has("album")
    ) {
      return parsed;
    }
  }
  return null;
}

/**
 * Extracts an optional safe HTTPS cover image URL attached in the GitHub issue body.
 */
export function extractOptionalCoverUrl(body) {
  const text = String(body ?? "");
  const imgMatch =
    text.match(/!\[[^\]]*]\((https:\/\/[^\s)]+)\)/i) ??
    text.match(/https:\/\/(?:github\.com\/user-attachments\/assets|user-images\.githubusercontent\.com)\/[^\s<>)"'`]+/i);
  if (!imgMatch) return null;
  const candidate = imgMatch[1] ?? imgMatch[0];
  try {
    const u = new URL(candidate);
    if (u.protocol !== "https:") return null;
    const host = u.hostname.toLowerCase();
    if (
      host === "github.com" ||
      host === "user-images.githubusercontent.com" ||
      host === "raw.githubusercontent.com"
    ) {
      return u.toString();
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Decodes and validates the `?album=<base64url>` payload matching OpenTone's `ShareLink.kt`.
 */
export function decodeAlbumToken(rawToken) {
  const token = String(rawToken ?? "").trim();
  if (!token) return { ok: false, error: "The `album` query parameter is empty." };
  if (token.length > MAX_TOKEN_LEN) {
    return { ok: false, error: "The album share token is too large." };
  }
  let unescaped = token;
  try {
    unescaped = decodeURIComponent(token);
  } catch {
    return { ok: false, error: "The `album` parameter is not valid URL-encoding." };
  }
  if (!BASE64URL_RE.test(unescaped)) {
    return { ok: false, error: "The `album` parameter must be valid base64url text." };
  }
  const normalized = unescaped.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (normalized.length % 4)) % 4;
  let decoded;
  try {
    const buf = Buffer.from(normalized + "=".repeat(padLen), "base64");
    decoded = buf.toString("utf8");
  } catch {
    return { ok: false, error: "Could not base64url-decode the album payload." };
  }
  if (decoded.includes("\uFFFD") || decoded.includes("\u0000")) {
    return { ok: false, error: "Decoded album payload contains invalid UTF-8 bytes." };
  }

  const lines = decoded.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.length < 2) {
    return { ok: false, error: "Album payload must contain a title followed by at least 1 online song ID." };
  }

  const title = sanitizeText(lines[0], MAX_TITLE_LEN);
  if (!title) {
    return { ok: false, error: "Album title inside the share link is empty." };
  }

  const rawIds = lines.slice(1);
  if (rawIds.length > MAX_SONGS) {
    return {
      ok: false,
      error: `Album contains ${rawIds.length} songs, which exceeds the maximum of ${MAX_SONGS} online songs.`,
    };
  }

  const songIds = [];
  const seen = new Set();
  for (const id of rawIds) {
    if (id.toLowerCase().startsWith("local:")) {
      return { ok: false, error: `Local device track IDs are not allowed (\`${id}\`).` };
    }
    if (!SONG_ID_RE.test(id)) {
      return { ok: false, error: `Malformed song ID in album payload: \`${id.slice(0, 40)}\`.` };
    }
    if (!seen.has(id)) {
      seen.add(id);
      songIds.push(id);
    }
  }
  if (songIds.length === 0) {
    return { ok: false, error: "No valid online song IDs found in the album payload." };
  }

  return { ok: true, token: unescaped.replace(/=+$/, ""), title, songIds };
}

/**
 * Validates an entire GitHub issue submission against existing `community.json` entries.
 */
export function validateAndMerge({
  issueNumber,
  issueTitle,
  issueBody,
  issueAuthor,
  existingEntries,
}) {
  const num = Number(issueNumber);
  if (!Number.isInteger(num) || num <= 0) {
    return { status: "invalid", message: "Invalid issue number." };
  }
  const url = extractAlbumUrl(issueBody);
  if (!url) {
    return {
      status: "invalid",
      message:
        "Could not find a valid OpenTone album share link.\n\n" +
        "Please include a link matching:\n" +
        "`https://aerouslabs-dev.github.io/s/?album=<base64url>`",
    };
  }

  const decoded = decodeAlbumToken(url.searchParams.get("album"));
  if (!decoded.ok) {
    return {
      status: "invalid",
      message: `Submission rejected: ${decoded.error}\n\nEdit this issue with a fresh link from **Share album** in OpenTone (max ${MAX_SONGS} online songs).`,
    };
  }

  const entries = Array.isArray(existingEntries) ? [...existingEntries] : [];
  const existingByToken = entries.find(
    (e) => e && e.shareToken === decoded.token && Number(e.issueNumber) !== num,
  );
  if (existingByToken) {
    return {
      status: "duplicate",
      message: `This album share link is already published in \`community.json\` (entry \`${existingByToken.id || existingByToken.title}\`). No duplicate entry was created.`,
    };
  }

  // Deduplicate by issue number so re-editing updates the existing entry cleanly.
  const songKey = decoded.songIds.join(",");
  const existingBySongs = entries.find(
    (e) => e && Array.isArray(e.songIds) && e.songIds.join(",") === songKey && Number(e.issueNumber) !== num,
  );
  if (existingBySongs) {
    return {
      status: "duplicate",
      message: `An album with the exact same tracklist is already published (\`${existingBySongs.title}\`). No duplicate entry was created.`,
    };
  }

  const coverUrl = extractOptionalCoverUrl(issueBody);
  const entry = {
    id: `issue-${num}`,
    title: decoded.title,
    creator: sanitizeText(issueAuthor || "Community", 40) || "Community",
    ...(coverUrl ? { coverUrl } : {}),
    songIds: decoded.songIds,
    issueNumber: num,
    shareToken: decoded.token,
  };

  const prevIdx = entries.findIndex(
    (e) => e && (Number(e.issueNumber) === num || e.id === `issue-${num}`),
  );
  if (prevIdx >= 0) {
    entries[prevIdx] = entry;
  } else {
    entries.push(entry);
  }

  const branch = `community/issue-${num}`;
  return {
    status: "ok",
    branch,
    entry,
    entries,
    prTitle: `[Community Album] ${decoded.title} (#${num})`,
    prBody:
      `Automated Community Album submission from #${num} by @${entry.creator}.\n\n` +
      `- **Title:** ${entry.title}\n` +
      `- **Songs:** ${entry.songIds.length} online track(s)\n` +
      `- **Cover:** ${coverUrl ? coverUrl : "Collage of song covers"}\n\n` +
      `Review before merging into \`main\`. Merging closes #${num} automatically.\n\n` +
      `Closes #${num}`,
    message:
      `Thanks @${entry.creator}! Your album **${entry.title}** (${entry.songIds.length} online songs) passed validation and has been queued for maintainer review.`,
  };
}

function writeOutput(key, value) {
  const outFile = process.env.GITHUB_OUTPUT;
  const text = String(value ?? "");
  if (!outFile) return;
  const delim = `EOF_${Math.random().toString(16).slice(2)}`;
  fs.appendFileSync(outFile, `${key}<<${delim}\n${text}\n${delim}\n`, "utf8");
}

function runSelfTest() {
  const makeToken = (lines) =>
    Buffer.from(lines.join("\n"), "utf8")
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  const assert = (cond, msg) => {
    if (!cond) throw new Error(`SELF-TEST FAILED: ${msg}`);
  };

  // 1. Valid submission on GitHub Pages host
  const okTok = makeToken(["Late Night", "ytm:dQw4w9WgXcQ", "ytm:9bZkp7q19f0"]);
  const okRes = validateAndMerge({
    issueNumber: 7,
    issueTitle: "[Community Album] Late Night",
    issueBody: `Share link: https://aerouslabs-dev.github.io/s/?album=${okTok}`,
    issueAuthor: "tester",
    existingEntries: [],
  });
  assert(okRes.status === "ok", "valid Pages link should pass");
  assert(okRes.branch === "community/issue-7", "branch name mismatch");
  assert(okRes.entries.length === 1 && okRes.entry.songIds.length === 2, "entry count mismatch");

  // 2. Valid submission on Worker host
  const workerRes = validateAndMerge({
    issueNumber: 8,
    issueTitle: "[Community Album] Road Trip",
    issueBody: `https://opentone-share-worker.opentone-share-worker.workers.dev/s?album=${makeToken(["Road Trip", "ytm:abc12345"])}`,
    issueAuthor: "driver",
    existingEntries: [],
  });
  assert(workerRes.status === "ok", "valid Worker link should pass");

  // 3. Re-edit same issue deduplicates by issue number
  const reEdit = validateAndMerge({
    issueNumber: 7,
    issueTitle: "[Community Album] Late Night v2",
    issueBody: `https://aerouslabs-dev.github.io/s/?album=${makeToken(["Late Night v2", "ytm:dQw4w9WgXcQ"])}`,
    issueAuthor: "tester",
    existingEntries: okRes.entries,
  });
  assert(reEdit.status === "ok" && reEdit.entries.length === 1 && reEdit.entry.title === "Late Night v2", "re-edit should update existing issue entry");

  // 4. Duplicate token from a different issue is rejected
  const dupRes = validateAndMerge({
    issueNumber: 9,
    issueTitle: "[Community Album] Copy",
    issueBody: `https://aerouslabs-dev.github.io/s/?album=${okTok}`,
    issueAuthor: "other",
    existingEntries: okRes.entries,
  });
  assert(dupRes.status === "duplicate", "duplicate token should be rejected");

  // 5. Wrong host is rejected
  const badHost = validateAndMerge({
    issueNumber: 10,
    issueTitle: "[Community Album] Phish",
    issueBody: `https://evil.example.com/s/?album=${okTok}`,
    issueAuthor: "x",
    existingEntries: [],
  });
  assert(badHost.status === "invalid", "wrong host should be rejected");

  // 6. Malformed base64 / missing tracks rejected
  const noTracks = validateAndMerge({
    issueNumber: 11,
    issueTitle: "[Community Album] Empty",
    issueBody: `https://aerouslabs-dev.github.io/s/?album=${makeToken(["Only Title"])}`,
    issueAuthor: "x",
    existingEntries: [],
  });
  assert(noTracks.status === "invalid", "missing tracks should be rejected");

  // 7. Exceeding 25 songs rejected
  const tooManyIds = Array.from({ length: 26 }, (_, i) => `ytm:song_${i + 100}`);
  const overLimit = validateAndMerge({
    issueNumber: 12,
    issueTitle: "[Community Album] Too Big",
    issueBody: `https://aerouslabs-dev.github.io/s/?album=${makeToken(["Too Big", ...tooManyIds])}`,
    issueAuthor: "x",
    existingEntries: [],
  });
  assert(overLimit.status === "invalid", "over 25 songs should be rejected");

  // 8. Local track ID rejected
  const localBad = validateAndMerge({
    issueNumber: 13,
    issueTitle: "[Community Album] Local",
    issueBody: `https://aerouslabs-dev.github.io/s/?album=${makeToken(["Local Mix", "local:123456"])}`,
    issueAuthor: "x",
    existingEntries: [],
  });
  assert(localBad.status === "invalid", "local track IDs should be rejected");

  console.log("All 8 community-album self-tests passed.");
}

if (process.argv.includes("--self-test")) {
  runSelfTest();
  process.exit(0);
}

const communityPath = path.resolve(process.cwd(), "community.json");
const existingEntries = fs.existsSync(communityPath)
  ? JSON.parse(fs.readFileSync(communityPath, "utf8"))
  : [];

const result = validateAndMerge({
  issueNumber: process.env.ISSUE_NUMBER,
  issueTitle: process.env.ISSUE_TITLE,
  issueBody: process.env.ISSUE_BODY,
  issueAuthor: process.env.ISSUE_AUTHOR,
  existingEntries,
});

if (result.status === "ok") {
  fs.writeFileSync(communityPath, JSON.stringify(result.entries, null, 2) + "\n", "utf8");
  writeOutput("status", "ok");
  writeOutput("branch", result.branch);
  writeOutput("pr_title", result.prTitle);
  writeOutput("pr_body", result.prBody);
  writeOutput("message", result.message);
} else {
  writeOutput("status", result.status);
  writeOutput("message", result.message);
}
console.log(`Result: ${result.status}`);
