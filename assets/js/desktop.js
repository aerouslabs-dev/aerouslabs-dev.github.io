(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const langToggle = document.getElementById("dtLangToggle");
  const langLabel = document.getElementById("dtLangLabel");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Theme Toggle ---------- */
  const sunSvg = `<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>`;
  const moonSvg = `<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>`;

  const applyTheme = (mode) => {
    root.setAttribute("data-theme", mode);
    try { localStorage.setItem("ot-theme", mode); } catch (_) {}
    if (themeIcon) themeIcon.innerHTML = mode === "dark" ? sunSvg : moonSvg;
    if (themeToggle) themeToggle.setAttribute("aria-pressed", String(mode === "dark"));
  };

  let initTheme = "light";
  try {
    const saved = localStorage.getItem("ot-theme");
    if (saved === "dark" || saved === "light") initTheme = saved;
  } catch (_) {}
  applyTheme(initTheme);

  themeToggle?.addEventListener("click", () => {
    applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  /* ---------- Language Toggle (EN / BN) ---------- */
  const I18N = {
    en: {
      nav_home: "Home",
      nav_features: "Features",
      nav_about: "About",
      nav_download: "Download",
      nav_cta: "Get OpenTone Desktop",
      hero_badge: "AVAILABLE FOR DESKTOP",
      hero_title_1: "Your music.",
      hero_title_2: "Beyond mobile.",
      hero_sub: "Bring the OpenTone listening experience to your desktop.",
      choose_platform: "Choose your platform",
      exe_title: "Quick Installer",
      msi_title: "Windows Installer",
      deb_title: "Debian / Ubuntu",
      btn_download: "Download",
      not_sure: "? Not sure which one? ›",
      sysreq_label: "System requirements:",
      view_guide: "View installation guide →",
      built_for_desktop: "Built for your desktop",
      feat_native: "Native desktop experience",
      feat_keys: "Keyboard-friendly controls",
      feat_library: "Your music library in one place",
    },
    bn: {
      nav_home: "হোম",
      nav_features: "ফিচারসমূহ",
      nav_about: "সম্পর্কে",
      nav_download: "ডাউনলোড",
      nav_cta: "OpenTone ডেস্কটপ নিন",
      hero_badge: "ডেস্কটপের জন্য উপলব্ধ",
      hero_title_1: "আপনার মিউজিক।",
      hero_title_2: "মোবাইলের বাইরেও।",
      hero_sub: "আপনার ডেস্কটপে নিয়ে আসুন OpenTone শোনার অভিজ্ঞতা।",
      choose_platform: "আপনার প্ল্যাটফর্ম বেছে নিন",
      exe_title: "কুইক ইনস্টলার",
      msi_title: "উইন্ডোজ ইনস্টলার",
      deb_title: "ডেবিয়ান / উবুন্টু",
      btn_download: "ডাউনলোড",
      not_sure: "? কোনটি নেবেন বুঝতে পারছেন না? ›",
      sysreq_label: "সিস্টেম রিকোয়ারমেন্ট:",
      view_guide: "ইনস্টলেশন গাইড দেখুন →",
      built_for_desktop: "আপনার ডেস্কটপের জন্য তৈরি",
      feat_native: "নেটিভ ডেস্কটপ অভিজ্ঞতা",
      feat_keys: "কীবোর্ড-বান্ধব কন্ট্রোল",
      feat_library: "আপনার পুরো মিউজিক লাইব্রেরি এক জায়গায়",
    },
  };

  let curLang = "en";
  try {
    const savedLang = localStorage.getItem("ot-lang");
    if (savedLang === "bn" || savedLang === "en") curLang = savedLang;
  } catch (_) {}

  const applyLang = (lang) => {
    curLang = lang;
    try { localStorage.setItem("ot-lang", lang); } catch (_) {}
    const dict = I18N[lang] || I18N.en;
    document.querySelectorAll("[data-dt-i18n]").forEach((el) => {
      const k = el.getAttribute("data-dt-i18n");
      if (dict[k]) el.textContent = dict[k];
    });
    if (langLabel) langLabel.textContent = lang === "bn" ? "English" : "বাংলা";
  };
  applyLang(curLang);
  langToggle?.addEventListener("click", () => applyLang(curLang === "en" ? "bn" : "en"));

  /* ---------- OS Detector ---------- */
  const detectOs = () => {
    const platform = (navigator.userAgentData?.platform || navigator.platform || navigator.userAgent || "").toLowerCase();
    if (platform.includes("win")) return "windows";
    if (platform.includes("linux") || platform.includes("x11")) return "linux";
    return "unknown";
  };

  const detectedOs = detectOs();
  const osHint = document.getElementById("dtOsHint");
  if (detectedOs === "windows") {
    document.querySelectorAll('.dt-platform-card[data-platform="windows"]').forEach((c) => c.classList.add("is-os-match"));
    if (osHint) osHint.textContent = "Detected Windows — .EXE (Quick Installer) or .MSI recommended";
  } else if (detectedOs === "linux") {
    document.querySelectorAll('.dt-platform-card[data-platform="linux"]').forEach((c) => c.classList.add("is-os-match"));
    if (osHint) osHint.textContent = "Detected Linux — .DEB package recommended";
  }

  /* ---------- Dynamic Release Fetch (data/desktop-release.json + GitHub API fallback) ---------- */
  const FALLBACK_TAG = "desktop-v1.0.0";
  const FALLBACK_VERSION = "1.0.0";
  const FALLBACK_ASSETS = {
    exe: {
      name: `OpenTone-Desktop-${FALLBACK_VERSION}-windows.exe`,
      url: `https://github.com/aerouslabs-dev/OpenTone/releases/download/${FALLBACK_TAG}/OpenTone-Desktop-${FALLBACK_VERSION}-windows.exe`,
      sizeBytes: 0,
      sha256: "",
    },
    msi: {
      name: `OpenTone-Desktop-${FALLBACK_VERSION}-windows.msi`,
      url: `https://github.com/aerouslabs-dev/OpenTone/releases/download/${FALLBACK_TAG}/OpenTone-Desktop-${FALLBACK_VERSION}-windows.msi`,
      sizeBytes: 0,
      sha256: "",
    },
    deb: {
      name: `OpenTone-Desktop-${FALLBACK_VERSION}-linux.deb`,
      url: `https://github.com/aerouslabs-dev/OpenTone/releases/download/${FALLBACK_TAG}/OpenTone-Desktop-${FALLBACK_VERSION}-linux.deb`,
      sizeBytes: 0,
      sha256: "",
    },
  };

  let activeRelease = {
    version: FALLBACK_VERSION,
    tag: FALLBACK_TAG,
    releaseUrl: `https://github.com/aerouslabs-dev/OpenTone/releases/tag/${FALLBACK_TAG}`,
    assets: { ...FALLBACK_ASSETS },
  };

  const formatSize = (bytes) => {
    if (!bytes || bytes <= 0) return "64-bit package";
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB • 64-bit`;
  };

  const renderRelease = (rel) => {
    activeRelease = rel;
    const summaryEl = document.getElementById("dtReleaseSummary");
    const notesLink = document.getElementById("dtReleaseNotesLink");
    const sumsLink = document.getElementById("dtSumsLink");
    const modalVer = document.getElementById("dtModalVer");
    const shaList = document.getElementById("dtShaList");

    if (summaryEl) summaryEl.textContent = `OpenTone Desktop v${rel.version} · Gen 1`;
    if (notesLink) notesLink.href = rel.releaseUrl;
    if (sumsLink) sumsLink.href = rel.releaseUrl;
    if (modalVer) modalVer.textContent = rel.version;

    ["exe", "msi", "deb"].forEach((ext) => {
      const metaEl = document.querySelector(`[data-asset-meta="${ext}"]`);
      const asset = rel.assets[ext];
      if (metaEl && asset) {
        metaEl.textContent = `v${rel.version} • ${formatSize(asset.sizeBytes)}`;
      }
    });

    if (shaList) {
      shaList.innerHTML = "";
      ["exe", "msi", "deb"].forEach((ext) => {
        const asset = rel.assets[ext];
        if (!asset) return;
        const row = document.createElement("div");
        row.className = "dt-sha-row";
        const title = document.createElement("strong");
        title.textContent = asset.name;
        const code = document.createElement("code");
        code.textContent = asset.sha256 || "See SHA256SUMS.txt on GitHub Release";
        row.appendChild(title);
        row.appendChild(code);
        shaList.appendChild(row);
      });
    }
  };

  const parseAssetsList = (assetsArray, version, tag) => {
    const pick = (ext) => {
      const hit = (assetsArray || []).find((a) => String(a.name || "").toLowerCase().endsWith(`.${ext}`));
      if (!hit) return FALLBACK_ASSETS[ext];
      const digest = typeof hit.digest === "string" ? hit.digest.replace(/^sha256:/i, "") : (hit.sha256 || "");
      return {
        name: hit.name,
        url: hit.browser_download_url || hit.url,
        sizeBytes: Number(hit.sizeBytes || hit.size || 0),
        sha256: digest,
      };
    };
    return {
      version,
      tag,
      releaseUrl: `https://github.com/aerouslabs-dev/OpenTone/releases/tag/${tag}`,
      assets: { exe: pick("exe"), msi: pick("msi"), deb: pick("deb") },
    };
  };

  const loadDesktopRelease = async () => {
    try {
      const res = await fetch("data/desktop-release.json", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data && data.tag) {
          const assets = Array.isArray(data.assets) ? data.assets : [];
          renderRelease(parseAssetsList(assets, data.version || FALLBACK_VERSION, data.tag));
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
          const ver = hit.tag_name.replace(/^desktop-v/, "");
          renderRelease(parseAssetsList(hit.assets, ver, hit.tag_name));
        }
      }
    } catch (_) {}
  };

  renderRelease(activeRelease);
  loadDesktopRelease();

  /* ---------- Interactive Download Button States ---------- */
  document.querySelectorAll("[data-download-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-download-btn");
      const asset = activeRelease.assets[key];
      if (!asset || !asset.url || btn.dataset.busy === "1") return;

      btn.dataset.busy = "1";
      const label = btn.querySelector(".dt-btn-label");
      const arrow = btn.querySelector(".dt-btn-arrow");
      const originalLabel = label ? label.textContent : "Download";

      if (label) label.textContent = "Preparing...";
      setTimeout(() => {
        if (label) label.textContent = "Downloading...";
        const a = document.createElement("a");
        a.href = asset.url;
        a.download = asset.name;
        a.rel = "noopener noreferrer";
        document.body.appendChild(a);
        a.click();
        a.remove();

        setTimeout(() => {
          btn.classList.add("is-ready");
          if (arrow) arrow.textContent = "✓";
          if (label) label.textContent = "Download Ready";
          setTimeout(() => {
            btn.classList.remove("is-ready");
            if (arrow) arrow.textContent = "↓";
            if (label) label.textContent = originalLabel;
            btn.dataset.busy = "0";
          }, 3500);
        }, 650);
      }, 350);
    });
  });

  /* ---------- Laptop Screen Auto-Advancing Cards ---------- */
  const mockCards = Array.from(document.querySelectorAll("#dtMockCards .dt-mock-card"));
  const mockTitle = document.getElementById("dtMockTrackTitle");
  const mockArtist = document.getElementById("dtMockTrackArtist");
  const mockMeta = [
    ["Sunset Echo", "OpenTone Mix"],
    ["Night Drive", "Synthwave"],
    ["Acoustic Air", "Unplugged"],
    ["Ocean Drift", "Lo-Fi Beats"],
    ["Late Hours", "Indie Chill"],
  ];
  let mockIdx = 0;
  if (!reducedMotion.matches && mockCards.length > 0) {
    setInterval(() => {
      mockCards.forEach((c) => c.classList.remove("is-focus"));
      mockIdx = (mockIdx + 1) % mockCards.length;
      mockCards[mockIdx].classList.add("is-focus");
      if (mockTitle) mockTitle.textContent = mockMeta[mockIdx][0];
      if (mockArtist) mockArtist.textContent = mockMeta[mockIdx][1];
    }, 3200);
  }

  /* ---------- Scroll Reveals ---------- */
  if ("IntersectionObserver" in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    document.querySelectorAll(".dt-reveal, .dt-reveal-scale").forEach((el) => obs.observe(el));
  } else {
    document.querySelectorAll(".dt-reveal, .dt-reveal-scale").forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Floating Particles Canvas ---------- */
  const canvas = document.getElementById("dtParticlesCanvas");
  if (canvas && !reducedMotion.matches) {
    const ctx = canvas.getContext("2d");
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });
    const dots = Array.from({ length: 18 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: 2 + Math.random() * 4,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.15 - Math.random() * 0.25,
      a: 0.08 + Math.random() * 0.14,
    }));
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const d of dots) {
        d.x += d.vx;
        d.y += d.vy;
        if (d.y < -10) d.y = canvas.height + 10;
        if (d.x < -10) d.x = canvas.width + 10;
        if (d.x > canvas.width + 10) d.x = -10;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(249, 87, 28, ${d.a})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Installation Guide Modal ---------- */
  const backdrop = document.getElementById("dtModalBackdrop");
  const openModal = () => {
    if (!backdrop) return;
    backdrop.hidden = false;
    backdrop.setAttribute("aria-hidden", "false");
  };
  const closeModal = () => {
    if (!backdrop) return;
    backdrop.hidden = true;
    backdrop.setAttribute("aria-hidden", "true");
  };
  document.getElementById("dtGuideBtn")?.addEventListener("click", openModal);
  document.getElementById("dtNotSureBtn")?.addEventListener("click", openModal);
  document.getElementById("dtFooterGuideBtn")?.addEventListener("click", openModal);
  document.getElementById("dtModalClose")?.addEventListener("click", closeModal);
  backdrop?.addEventListener("click", (e) => {
    if (e.target === backdrop) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
})();
