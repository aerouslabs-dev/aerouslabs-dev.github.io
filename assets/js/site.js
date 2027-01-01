(() => {
  const root = document.documentElement;
  const topbar = document.getElementById("topbar");
  const themeToggle = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const langToggle = document.getElementById("langToggle");
  const nav = document.getElementById("siteNav");
  const navLinks = Array.from(nav ? nav.querySelectorAll("a") : []);
  const navIndicator = document.getElementById("navIndicator");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Theme Toggle (Light default, Dark supported) ---------- */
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

  /* ---------- Sliding Nav Indicator & Scroll Spy ---------- */
  const moveIndicator = (link) => {
    if (!navIndicator || !link || !nav) return;
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    if (linkRect.width === 0) return;
    const x = linkRect.left - navRect.left + linkRect.width * 0.2;
    const w = Math.max(24, linkRect.width * 0.6);
    navIndicator.style.width = `${w.toFixed(1)}px`;
    navIndicator.style.transform = `translate3d(${x.toFixed(1)}px, 0, 0)`;
    navIndicator.style.opacity = "1";
    navLinks.forEach((a) => a.classList.toggle("is-active", a === link));
  };

  const setActiveNavById = (id) => {
    const target = navLinks.find((a) => a.getAttribute("href") === `#${id}`);
    if (target) moveIndicator(target);
  };

  if (navLinks.length > 0) {
    requestAnimationFrame(() => setActiveNavById("home"));
    window.addEventListener("resize", () => {
      const active = navLinks.find((a) => a.classList.contains("is-active")) || navLinks[0];
      moveIndicator(active);
    }, { passive: true });
  }

  /* ---------- Topbar Scroll State + Off-screen Animation Pause ---------- */
  const onScroll = () => {
    topbar?.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if ("IntersectionObserver" in window) {
    // Scroll reveal for cards & section headers
    const revealObs = new IntersectionObserver((entries, obs) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          obs.unobserve(e.target);
        }
      }
    }, { threshold: 0.14 });
    document.querySelectorAll(".reveal").forEach((el) => revealObs.observe(el));

    // Pause continuous looping animations inside off-screen sections
    const pauseObs = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!document.hidden) {
          e.target.classList.toggle("anim-paused", !e.isIntersecting);
        }
      }
    }, { threshold: 0.04 });
    document.querySelectorAll("[data-anim-scope]").forEach((el) => pauseObs.observe(el));

    // Scroll spy for nav indicator
    const sections = ["home", "features", "about", "download"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);
    const spyObs = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]?.target?.id) {
        setActiveNavById(visible[0].target.id);
      }
    }, { threshold: [0.25, 0.55] });
    sections.forEach((s) => spyObs.observe(s));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
  }

  document.addEventListener("visibilitychange", () => {
    document.querySelectorAll("[data-anim-scope]").forEach((el) => {
      el.classList.toggle("anim-paused", document.hidden);
    });
  });

  /* ---------- Subtle Scroll-linked Parallax (GPU transform only) ---------- */
  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
  if (!reducedMotion.matches && parallaxEls.length > 0) {
    let ticking = false;
    const updateParallax = () => {
      ticking = false;
      const y = window.scrollY;
      if (y > window.innerHeight * 1.3) return;
      for (const el of parallaxEls) {
        const speed = parseFloat(el.getAttribute("data-parallax")) || 0.1;
        el.style.transform = `translate3d(0, ${(y * speed).toFixed(1)}px, 0)`;
      }
    };
    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateParallax);
      }
    }, { passive: true });
  }

  /* ---------- Magnetic CTAs, Card Tilt & Press Ripple ---------- */
  const isTouch = window.matchMedia("(pointer: coarse)").matches;
  if (!isTouch && !reducedMotion.matches) {
    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.14;
        const y = (e.clientY - r.top - r.height / 2) * 0.18;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });

    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${(px * 5).toFixed(2)}deg) rotateX(${(-py * 5).toFixed(2)}deg) translate3d(0, -4px, 0)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  document.querySelectorAll(".btn, .nav-cta").forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      if (reducedMotion.matches) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const ink = document.createElement("span");
      ink.className = "ripple-ink";
      ink.style.width = `${size}px`;
      ink.style.height = `${size}px`;
      ink.style.left = `${e.clientX - r.left - size / 2}px`;
      ink.style.top = `${e.clientY - r.top - size / 2}px`;
      btn.appendChild(ink);
      ink.addEventListener("animationend", () => ink.remove(), { once: true });
    });
  });

  /* ---------- Interactive Screenshot / App Preview Carousel ---------- */
  const slides = Array.from(document.querySelectorAll(".screen-slide"));
  const tabs = Array.from(document.querySelectorAll(".showcase-tab"));
  const pauseBtn = document.getElementById("carouselPause");
  let activeSlide = 0;
  let carouselPaused = reducedMotion.matches;

  const setSlide = (idx) => {
    activeSlide = (idx + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("is-active", i === activeSlide));
    tabs.forEach((t, i) => {
      t.classList.toggle("is-active", i === activeSlide);
      t.setAttribute("aria-selected", String(i === activeSlide));
    });
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => setSlide(i));
  });

  pauseBtn?.addEventListener("click", () => {
    carouselPaused = !carouselPaused;
    pauseBtn.textContent = carouselPaused ? (lang === "bn" ? "চালান" : "Resume") : (lang === "bn" ? "থামান" : "Pause");
  });

  if (slides.length > 1) {
    setInterval(() => {
      if (!carouselPaused && !document.hidden) setSlide(activeSlide + 1);
    }, 4400);
  }

  /* ---------- EN / BN Language Toggle (delegates to shared assets/js/i18n.js) ---------- */
  let lang = "en";
  try {
    const savedLang = localStorage.getItem("ot-lang");
    if (savedLang === "bn" || savedLang === "en") lang = savedLang;
  } catch (_) {}

  langToggle?.addEventListener("click", () => {
    lang = document.documentElement.getAttribute("lang") === "bn" ? "en" : "bn";
    if (window.OpenToneI18n?.applyLanguage) {
      window.OpenToneI18n.applyLanguage(lang);
    } else {
      root.setAttribute("lang", lang);
    }
    const active = navLinks.find((a) => a.classList.contains("is-active")) || navLinks[0];
    if (active) requestAnimationFrame(() => moveIndicator(active));
  });
  if (langToggle) langToggle.dataset.i18nBound = "1";

  /* ---------- Release Data Sync (data/release.json -> GitHub API -> static v7.1.1) ---------- */
  const FALLBACK_RELEASE = {
    version: "7.1.1",
    tag: "v7.1.1",
    generation: 7,
    versionCode: 5001013,
    publishedAt: "2026-12-28T16:51:22Z",
    apkName: "OpenTone-7.1.1-release.apk",
    apkUrl: "https://github.com/aerouslabs-dev/OpenTone/releases/download/v7.1.1/OpenTone-7.1.1-release.apk",
    releaseUrl: "https://github.com/aerouslabs-dev/OpenTone/releases/tag/v7.1.1",
    sizeLabel: "147.6 MB",
    sha256: "eabdea7da0291e58ca22cc36959793820d46d6634be04790f33c3d7e588b3faa",
    changelog: "OpenTone 7.1.1 (versionCode 5001013 · Generation 7 · Stable)"
  };

  let currentSha = FALLBACK_RELEASE.sha256;
  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el && val !== undefined && val !== null && val !== "") el.textContent = String(val);
  };

  const formatDate = (iso) => {
    if (!iso) return "—";
    try {
      return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" }).format(new Date(iso));
    } catch (_) {
      return String(iso).slice(0, 10);
    }
  };

  const applyRelease = (rel) => {
    if (!rel || !rel.apkUrl) return;
    ["heroDownloadBtn", "dlPrimaryBtn", "headerCta"].forEach((id) => {
      const a = document.getElementById(id);
      if (a) a.href = id === "headerCta" ? "#download" : rel.apkUrl;
    });
    const relLink = document.getElementById("dlReleaseLink");
    if (relLink && rel.releaseUrl) relLink.href = rel.releaseUrl;

    setText("heroVersionNote", `OpenTone ${rel.version} · Generation ${rel.generation || 7} · ${rel.sizeLabel || "Android"} · GPL-3.0`);
    setText("dlVersion", `${rel.version} (Gen ${rel.generation || 7})`);
    setText("dlDate", formatDate(rel.publishedAt));
    setText("dlSize", rel.sizeLabel || "—");
    setText("dlCode", rel.versionCode ? String(rel.versionCode) : "—");
    setText("dlChangelog", rel.changelog || `OpenTone ${rel.version} stable release.`);

    const btnLabel = document.getElementById("dlPrimaryLabel");
    if (btnLabel) btnLabel.textContent = `Download OpenTone ${rel.version} APK`;

    if (rel.sha256 && /^[0-9a-f]{64}$/i.test(rel.sha256)) {
      currentSha = rel.sha256.toLowerCase();
      setText("dlSha", currentSha);
    } else {
      currentSha = "";
      setText("dlSha", "unverified");
    }

    const ld = document.getElementById("appJsonLd");
    if (ld) {
      try {
        const schema = JSON.parse(ld.textContent);
        schema.softwareVersion = rel.version;
        schema.downloadUrl = rel.apkUrl;
        ld.textContent = JSON.stringify(schema, null, 2);
      } catch (_) {}
    }
  };

  const copyShaBtn = document.getElementById("copyShaBtn");
  copyShaBtn?.addEventListener("click", async () => {
    if (!currentSha) return;
    try {
      await navigator.clipboard.writeText(currentSha);
      copyShaBtn.textContent = "Copied";
      setTimeout(() => { copyShaBtn.textContent = "Copy"; }, 1600);
    } catch (_) {}
  });

  // Android download button click-state parity (Download -> Preparing -> Downloading -> Download Ready)
  const dlPrimaryBtn = document.getElementById("dlPrimaryBtn");
  dlPrimaryBtn?.addEventListener("click", async (e) => {
    const url = dlPrimaryBtn.getAttribute("href");
    const labelEl = document.getElementById("dlPrimaryLabel");
    if (!url || !labelEl || dlPrimaryBtn.dataset.busy === "1") return;
    e.preventDefault();
    dlPrimaryBtn.dataset.busy = "1";
    const originalLabel = labelEl.textContent;
    const filename = url.split("/").pop() || "OpenTone-release.apk";

    labelEl.textContent = "Preparing…";
    try {
      const res = await fetch(url, { mode: "cors" });
      if (res.ok && res.body) {
        const total = Number(res.headers.get("Content-Length") || 0);
        const reader = res.body.getReader();
        const chunks = [];
        let received = 0;
        labelEl.textContent = total > 0 ? "Downloading… 0%" : "Downloading…";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          received += value.byteLength;
          if (total > 0) {
            labelEl.textContent = `Downloading… ${Math.round((received / total) * 100)}%`;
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
        labelEl.textContent = "Download Ready";
      } else {
        throw new Error("CORS fallback");
      }
    } catch (_) {
      labelEl.textContent = "Downloading…";
      const a = document.createElement("a");
      a.href = url;
      a.rel = "noopener";
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => { labelEl.textContent = "Download Ready"; }, 1600);
    } finally {
      setTimeout(() => {
        dlPrimaryBtn.dataset.busy = "0";
        labelEl.textContent = originalLabel;
      }, 3800);
    }
  });

  (async () => {
    try {
      const r = await fetch("data/release.json", { cache: "no-cache" });
      if (r.ok) {
        const data = await r.json();
        if (data && data.apkUrl && String(data.apkName || "").endsWith("-release.apk")) {
          applyRelease(data);
          return;
        }
      }
    } catch (_) {}
    try {
      const r = await fetch("https://api.github.com/repos/aerouslabs-dev/OpenTone/releases?per_page=20");
      if (r.ok) {
        const list = await r.json();
        const rel = Array.isArray(list)
          ? list.find(
              (item) =>
                item &&
                !item.draft &&
                !item.prerelease &&
                /^v\d/i.test(String(item.tag_name || "")) &&
                Array.isArray(item.assets) &&
                item.assets.some((a) => typeof a.name === "string" && a.name.endsWith("-release.apk") && !a.name.toLowerCase().includes("debug"))
            )
          : null;
        if (rel) {
          const asset = rel.assets.find((a) => typeof a.name === "string" && a.name.endsWith("-release.apk") && !a.name.toLowerCase().includes("debug"));
          if (asset) {
            const ver = String(rel.tag_name || "").replace(/^v/i, "");
            const digest = typeof asset.digest === "string" && asset.digest.startsWith("sha256:") ? asset.digest.slice(7) : "";
            const bodyText = String(rel.body || "").replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]*>/g, "").trim();
            applyRelease({
              version: ver,
              tag: rel.tag_name,
              generation: Number(ver.split(".")[0]) || 7,
              publishedAt: rel.published_at,
              apkName: asset.name,
              apkUrl: asset.browser_download_url,
              releaseUrl: rel.html_url,
              sizeLabel: asset.size ? `${(asset.size / (1024 * 1024)).toFixed(1)} MB` : "",
              sha256: digest,
              changelog: bodyText
            });
            return;
          }
        }
      }
    } catch (_) {}
    applyRelease(FALLBACK_RELEASE);
  })();
})();
