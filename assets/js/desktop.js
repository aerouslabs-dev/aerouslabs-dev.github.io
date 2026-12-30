(() => {
  const FALLBACK_TAG = "desktop-v1.0.0";
  const FALLBACK_VERSION = "1.0.0";

  const formatSize = (bytes) => {
    if (!bytes || bytes <= 0) return "";
    return `(${(bytes / (1024 * 1024)).toFixed(1)} MB)`;
  };

  const formatDate = (iso) => {
    if (!iso) return "Latest";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "Latest";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  const detectOsHint = () => {
    const p = (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || "").toLowerCase();
    const hintEl = document.getElementById("dtOsHint");
    const btnExe = document.getElementById("dtBtnExe");
    const btnDeb = document.getElementById("dtBtnDeb");
    if (p.includes("win")) {
      if (hintEl) hintEl.textContent = "Detected Windows — .EXE (Quick Installer) recommended";
    } else if (p.includes("linux") || p.includes("x11")) {
      if (hintEl) hintEl.textContent = "Detected Linux — .DEB package recommended";
      if (btnExe && btnDeb) {
        btnExe.classList.remove("btn-coral");
        btnExe.classList.add("btn-outline");
        btnDeb.classList.remove("btn-outline");
        btnDeb.classList.add("btn-coral");
      }
    }
  };

  const applyRelease = (rel) => {
    const version = rel.version || FALLBACK_VERSION;
    const tag = rel.tag || FALLBACK_TAG;
    const gen = rel.generation || 1;
    const releaseUrl = rel.releaseUrl || `https://github.com/aerouslabs-dev/OpenTone/releases/tag/${tag}`;
    const assets = Array.isArray(rel.installers)
      ? rel.installers
      : (Array.isArray(rel.assets) ? rel.assets : []);

    const verEl = document.getElementById("dtVersion");
    const tagEl = document.getElementById("dtTag");
    const dateEl = document.getElementById("dtDate");
    const relLink = document.getElementById("dtReleaseLink");

    if (verEl) verEl.textContent = `${version} (Gen ${gen})`;
    if (tagEl) tagEl.textContent = tag;
    if (dateEl) dateEl.textContent = formatDate(rel.publishedAt);
    if (relLink) relLink.href = releaseUrl;

    const map = [
      { ext: "exe", btn: "dtBtnExe", meta: "dtMetaExe", sha: "dtShaExe" },
      { ext: "msi", btn: "dtBtnMsi", meta: "dtMetaMsi", sha: "dtShaMsi" },
      { ext: "deb", btn: "dtBtnDeb", meta: "dtMetaDeb", sha: "dtShaDeb" },
    ];

    map.forEach(({ ext, btn, meta, sha }) => {
      const hit = assets.find((a) => String(a.name || "").toLowerCase().endsWith(`.${ext}`));
      const btnEl = document.getElementById(btn);
      const metaEl = document.getElementById(meta);
      const shaEl = document.getElementById(sha);
      if (hit) {
        const url = hit.url || hit.browser_download_url;
        const sizeBytes = Number(hit.sizeBytes || hit.size || 0);
        const digest = typeof hit.digest === "string" ? hit.digest.replace(/^sha256:/i, "") : (hit.sha256 || "");
        if (btnEl && url) btnEl.href = url;
        if (metaEl) metaEl.textContent = formatSize(sizeBytes);
        if (shaEl && digest) shaEl.textContent = digest;
      }
    });
  };

  document.querySelectorAll("[data-copy-sha]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const key = btn.getAttribute("data-copy-sha");
      const targetId = key === "exe" ? "dtShaExe" : key === "msi" ? "dtShaMsi" : "dtShaDeb";
      const text = document.getElementById(targetId)?.textContent?.trim();
      if (!text || text.startsWith("See ")) return;
      try {
        await navigator.clipboard.writeText(text);
        const prev = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => { btn.textContent = prev; }, 1600);
      } catch (_) {}
    });
  });

  const loadRelease = async () => {
    try {
      const res = await fetch("data/desktop-release.json", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data && data.tag) {
          applyRelease(data);
          return;
        }
      }
    } catch (_) {}

    try {
      const apiRes = await fetch("https://api.github.com/repos/aerouslabs-dev/OpenTone/releases?per_page=20");
      if (apiRes.ok) {
        const list = await apiRes.json();
        const hit = Array.isArray(list)
          ? list.find((r) => !r.draft && !r.prerelease && String(r.tag_name || "").startsWith("desktop-v"))
          : null;
        if (hit) {
          applyRelease({
            version: hit.tag_name.replace(/^desktop-v/, ""),
            tag: hit.tag_name,
            publishedAt: hit.published_at,
            releaseUrl: hit.html_url,
            assets: hit.assets,
          });
        }
      }
    } catch (_) {}
  };

  detectOsHint();
  loadRelease();
})();
