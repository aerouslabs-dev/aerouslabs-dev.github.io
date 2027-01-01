/* ==========================================================================
   OpenTone Desktop Download Page — Data Binding, Real Click States & Motion
   ========================================================================== */
(() => {
  const FALLBACK_VERSION = "2.0.0";
  const FALLBACK_TAG = "desktop-v2.0.0";
  const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const formatSize = (bytes) => {
    if (!bytes || bytes <= 0) return "";
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const formatDate = (iso) => {
    if (!iso) return "Latest";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "Latest";
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  // ---------- 1. Theme toggle parity ----------
  const themeBtn = document.getElementById("dtThemeToggle");
  const savedTheme = localStorage.getItem("opentone_theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    document.documentElement.setAttribute("data-theme", savedTheme);
  }
  if (themeBtn) {
    const syncThemeAria = () => {
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      themeBtn.setAttribute("aria-pressed", String(dark));
    };
    syncThemeAria();
    themeBtn.addEventListener("click", () => {
      const dark = document.documentElement.getAttribute("data-theme") === "dark";
      const next = dark ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("opentone_theme", next);
      syncThemeAria();
    });
  }

  // ---------- 2. OS Detection ----------
  const detectOs = () => {
    const p = (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || "").toLowerCase();
    const cardExe = document.getElementById("dtCardExe");
    const cardMsi = document.getElementById("dtCardMsi");
    const cardDeb = document.getElementById("dtCardDeb");
    if (p.includes("win")) {
      cardExe?.classList.add("is-recommended");
      cardMsi?.classList.add("is-recommended");
    } else if (p.includes("linux") || p.includes("x11")) {
      cardDeb?.classList.add("is-recommended");
    }
  };

  // ---------- 3. Release Data Binding (data/desktop-release.json -> GitHub API) ----------
  const applyRelease = (rel) => {
    const version = rel.version || FALLBACK_VERSION;
    const tag = rel.tag || FALLBACK_TAG;
    const gen = rel.generation || 2;
    const releaseUrl = rel.releaseUrl || `https://github.com/aerouslabs-dev/OpenTone/releases/tag/${tag}`;
    const assets = Array.isArray(rel.installers)
      ? rel.installers
      : (Array.isArray(rel.assets) ? rel.assets : []);

    document.querySelectorAll("[data-dt-version]").forEach((el) => {
      el.textContent = `v${version} · Gen ${gen}`;
    });
    const relLink = document.getElementById("dtFooterReleaseNotes");
    if (relLink) relLink.href = releaseUrl;
    const modalDate = document.getElementById("dtModalDate");
    if (modalDate) modalDate.textContent = formatDate(rel.publishedAt);
    const modalNotes = document.getElementById("dtModalNotes");
    if (modalNotes && rel.changelog) modalNotes.textContent = String(rel.changelog);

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
        if (btnEl && url) {
          btnEl.dataset.downloadUrl = url;
          btnEl.dataset.filename = hit.name || `OpenTone-Desktop-${version}.${ext}`;
          btnEl.href = url;
        }
        if (metaEl) metaEl.textContent = `Latest stable · 64-bit${sizeBytes ? ` · ${formatSize(sizeBytes)}` : ""}`;
        if (shaEl && digest) shaEl.textContent = digest;
      }
    });

    const debCmd = document.getElementById("dtDebCmd");
    if (debCmd) {
      const debAsset = assets.find((a) => String(a.name || "").toLowerCase().endsWith(".deb"));
      if (debAsset?.name) debCmd.textContent = `sudo apt install ./${debAsset.name}`;
    }
  };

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
            changelog: hit.body || "",
          });
        }
      }
    } catch (_) {}
  };

  // ---------- 4. Honest Download Click States ----------
  document.querySelectorAll("[data-dl-ext]").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      const url = btn.dataset.downloadUrl || btn.getAttribute("href");
      const filename = btn.dataset.filename || "OpenTone-Desktop-installer";
      const ext = btn.getAttribute("data-dl-ext");
      if (!url || btn.dataset.busy === "1") return;

      e.preventDefault();
      btn.dataset.busy = "1";
      const labelEl = btn.querySelector(".dt-dl-label");
      const statusEl = document.getElementById(`dtStatus${ext}`);
      const barEl = document.getElementById(`dtProgress${ext}`);
      const fillEl = barEl?.querySelector("span");

      const setState = (label, status, indeterminate = false, pct = null) => {
        if (labelEl) labelEl.textContent = label;
        if (statusEl) statusEl.textContent = status;
        if (barEl && fillEl) {
          if (indeterminate) {
            barEl.classList.add("is-active", "is-indeterminate");
            fillEl.style.width = "";
          } else if (pct !== null) {
            barEl.classList.add("is-active");
            barEl.classList.remove("is-indeterminate");
            fillEl.style.width = `${Math.max(0, Math.min(100, pct))}%`;
          } else {
            barEl.classList.remove("is-active", "is-indeterminate");
            fillEl.style.width = "0%";
          }
        }
      };

      setState("Preparing…", "Connecting to GitHub Releases…", true);

      try {
        const res = await fetch(url, { mode: "cors" });
        if (res.ok && res.body) {
          const total = Number(res.headers.get("Content-Length") || 0);
          const reader = res.body.getReader();
          const chunks = [];
          let received = 0;

          setState("Downloading…", total > 0 ? "0% received" : "Streaming download…", total <= 0, total > 0 ? 0 : null);
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            received += value.byteLength;
            if (total > 0) {
              const pct = Math.round((received / total) * 100);
              setState("Downloading…", `${pct}% (${formatSize(received)} / ${formatSize(total)})`, false, pct);
            } else {
              setState("Downloading…", `${formatSize(received)} received`, true);
            }
          }

          const blobUrl = URL.createObjectURL(new Blob(chunks));
          const a = document.createElement("a");
          a.href = blobUrl;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(blobUrl), 6000);
          setState("Download Ready", "Saved via browser download manager", false, 100);
        } else {
          throw new Error("CORS fallback");
        }
      } catch (_) {
        // Honest fallback: trigger native browser download without faking a percentage bar
        setState("Downloading…", "Opening direct browser download…", true);
        const a = document.createElement("a");
        a.href = url;
        a.rel = "noopener";
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => {
          setState("Download Ready", "Check your browser Downloads bar", false, null);
        }, 1800);
      } finally {
        setTimeout(() => {
          btn.dataset.busy = "0";
          if (labelEl) labelEl.textContent = "Download";
        }, 4200);
      }
    });
  });

  // ---------- 5. SHA-256 Copy ----------
  document.querySelectorAll("[data-copy-sha]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-copy-sha");
      const text = document.getElementById(targetId)?.textContent?.trim();
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        const prev = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => { btn.textContent = prev; }, 1600);
      } catch (_) {}
    });
  });

  // ---------- 6. Installation Guide Modal ----------
  const modalBackdrop = document.getElementById("dtInstallModal");
  const openModal = () => {
    if (!modalBackdrop) return;
    modalBackdrop.classList.add("is-open");
    modalBackdrop.setAttribute("aria-hidden", "false");
  };
  const closeModal = () => {
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove("is-open");
    modalBackdrop.setAttribute("aria-hidden", "true");
  };
  document.querySelectorAll("[data-open-guide]").forEach((el) => el.addEventListener("click", openModal));
  document.getElementById("dtModalClose")?.addEventListener("click", closeModal);
  modalBackdrop?.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // ---------- 7. Scroll Reveal (IntersectionObserver, once per section) ----------
  const revealEls = document.querySelectorAll("[data-reveal]");
  if (REDUCED_MOTION || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    revealEls.forEach((el) => io.observe(el));
  }

  // ---------- 8. Laptop album card auto-cycler (starts at 1.4s) ----------
  const albumTiles = Array.from(document.querySelectorAll(".dt-album-tile"));
  if (albumTiles.length > 0 && !REDUCED_MOTION) {
    let idx = 0;
    albumTiles[0].classList.add("is-active");
    setTimeout(() => {
      setInterval(() => {
        albumTiles[idx].classList.remove("is-active");
        idx = (idx + 1) % albumTiles.length;
        albumTiles[idx].classList.add("is-active");
      }, 2400);
    }, 1400);
  }

  // ---------- 9. Cursor-responsive ambient glow & parallax ----------
  if (!REDUCED_MOTION) {
    const backdrop = document.querySelector(".dt-backdrop");
    window.addEventListener("pointermove", (e) => {
      if (!backdrop) return;
      const rx = (e.clientX / window.innerWidth - 0.5) * 26;
      const ry = (e.clientY / window.innerHeight - 0.5) * 20;
      backdrop.style.setProperty("--px", `${rx.toFixed(1)}px`);
      backdrop.style.setProperty("--py", `${ry.toFixed(1)}px`);
      backdrop.style.setProperty("--cx", `${e.clientX}px`);
      backdrop.style.setProperty("--cy", `${e.clientY}px`);
    }, { passive: true });
  }

  // ---------- 10. Subtle Floating Canvas Particles ----------
  const canvas = document.getElementById("dtParticles");
  if (canvas && !REDUCED_MOTION) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0;
    const resize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    const dots = Array.from({ length: 18 }, (_, i) => ({
      x: (i * 97) % (w || 1200),
      y: (i * 67) % (h || 800),
      r: 2 + (i % 4),
      vx: (i % 2 === 0 ? 1 : -1) * (0.14 + (i % 3) * 0.06),
      vy: -0.16 - (i % 3) * 0.05,
      a: 0.14 + (i % 4) * 0.05,
    }));
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      dots.forEach((d) => {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < -10) d.y = h + 10;
        if (d.x < -10) d.x = w + 10;
        if (d.x > w + 10) d.x = -10;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(249, 87, 28, ${d.a})`;
        ctx.fill();
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  detectOs();
  loadRelease();
})();
