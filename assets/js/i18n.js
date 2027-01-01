/* ==========================================================================
   OpenTone Shared i18n (English & Bangla) + Theme persistence across pages
   ========================================================================== */
(() => {
  const DICT = {
    bn: {
      // Shared nav & footer
      nav_home: "হোম",
      nav_features: "ফিচার",
      nav_about: "আমাদের সম্পর্কে",
      nav_download: "ডাউনলোড",
      nav_desktop: "ডেস্কটপ",
      nav_cta: "অ্যাপ নিন",
      footer_home: "হোম",
      footer_features: "ফিচার",
      footer_install: "ইনস্টল গাইড",
      footer_faq: "প্রশ্নোত্তর",
      footer_changelog: "পরিবর্তন তালিকা",
      footer_privacy: "গোপনীয়তা",
      footer_source: "সোর্স কোড",
      footer_telegram: "টেলিগ্রাম",
      lang_btn: "EN",

      // Hero
      hero_rule_pre: "একটি ",
      hero_rule_accent: "ওপেন",
      hero_rule_post: " অডিও অভিজ্ঞতা",
      hero_stream: "স্ট্রিম। আবিষ্কার।",
      hero_feel: "অনুভব।",
      hero_dl: "অ্যাপ ডাউনলোড",
      hero_explore: "ফিচার দেখুন",
      hl_1: "Media3 Float-PCM",
      hl_2: "সিঙ্কড লিরিক্স ও EQ",
      hl_3: "ওপেন সোর্স · GPL-3.0",
      hl_4: "অফলাইন ও লোকাল লাইব্রেরি",

      // Features
      feat_eyebrow: "OpenTone সোর্স থেকে নিশ্চিতকৃত",
      feat_title: "আপনার শোনার সব প্রয়োজন একসাথে",
      feat_sub: "নিচের প্রতিটি ফিচার OpenTone Android কোডবেসে বাস্তবে রয়েছে — কোনো ভুয়া দাবি বা ট্র্যাকার নেই।",
      feat_1_t: "Media3 Float-PCM ও DSP EQ",
      feat_1_d: "প্যারামেট্রিক ও ৫-ব্যান্ড ইকুয়ালাইজার প্রিসেট, Automix ক্রসফেড এবং বিট-পারফেক্ট USB DAC রাউটিং।",
      feat_2_t: "YouTube Music ও লোকাল ফাইল",
      feat_2_d: "অনলাইন ক্যাটালগের সাথে আপনার ফোনের MediaStore অডিও ফাইল একসাথে দ্রুত সার্চ ও প্লে করুন।",
      feat_3_t: "মাল্টি-প্রোভাইডার সিঙ্কড লিরিক্স",
      feat_3_d: "অটোমেটিক ফলব্যাক চেইন দিয়ে সময়-মেলানো লিরিক্স সংগ্রহ ও অফলাইনে ক্যাশ সংরক্ষণ।",
      feat_4_t: "৭টি শেয়ার কার্ড ও Story Studio",
      feat_4_d: "অ্যালবাম আর্টভিত্তিক QR প্লেক কার্ড এবং ক্রপ, Stack Blur ও বাংলা-সেফ টেক্সটসহ 1080×1920 স্টোরি এডিটর।",
      feat_5_t: "অফলাইন ডাউনলোড ও ব্যাকআপ",
      feat_5_d: "গান অফলাইনে রাখুন, M3U/CSV/Spotify/Apple প্লেলিস্ট ইমপোর্ট করুন এবং OpenToneFile দিয়ে ব্যাকআপ নিন।",
      feat_6_t: "থিম, Wrapped ও মোশন কন্ট্রোল",
      feat_6_d: "Light, Dark, Black Glass ও Automatic থিম, রিয়েল হিস্টোরি থেকে Wrapped এবং “Remove animations” টগল।",

      // Screenshots
      shot_eyebrow: "বাস্তব অ্যাপ স্ক্রিনশট",
      shot_title: "আপনার গানের সাথে মানানসই নকশা",
      shot_sub: "Android ডিভাইসে চলা OpenTone-এর বাস্তব স্ক্রিনশট — Home, Albums, Search, Journal, Library ও Settings।",
      shot_t1: "হোম ও রিসেন্ট ভিনাইল",
      shot_d1: "ব্যক্তিগত শুভেচ্ছা, ভিনাইল শেলফ, Wrapped ব্যানার, প্রিয় শিল্পী ও ফ্লোটিং মিনি-প্লেয়ার।",
      shot_t2: "টপ অ্যালবাম",
      shot_d2: "All, Popular, Recent ও Favorites ফিল্টারসহ র‍্যাংক করা অ্যালবাম তালিকা।",
      shot_t3: "সার্চ ও হিস্টোরি",
      shot_d3: "দ্রুত সার্চ বার, শিল্পী ও মুড চিপ এবং সাম্প্রতিক শোনা গানের তালিকা।",
      shot_t4: "লিসেনিং জার্নাল",
      shot_d4: "ডিভাইসের নিজস্ব স্ট্রিক ট্র্যাকার, প্লে/মিনিট পরিসংখ্যান ও ১২ সপ্তাহের হিটম্যাপ।",
      shot_t5: "লাইব্রেরি ও প্লেলিস্ট",
      shot_d5: "প্লেলিস্ট, অ্যালবাম, শিল্পী, লাইকড গান এবং লোকাল ফাইল ব্যবস্থাপনা।",
      shot_t6: "অডিও ও থিম সেটিংস",
      shot_d6: "ইকুয়ালাইজার, বাস বুস্ট, Automix, USB DAC, ক্রসফেড এবং Auto/Light/Dark/Black থিম।",

      // Download
      dl_eyebrow: "সরাসরি রিলিজ APK",
      dl_title: "Android-এর জন্য OpenTone নিন",
      dl_sub: "data/release.json → GitHub Releases API → স্ট্যাটিক v7.1.1 ফলব্যাক থেকে স্বয়ংক্রিয়ভাবে সিঙ্ক করা।",
      dl_latest: "সর্বশেষ স্টেবল রিলিজ",
      dl_req: "Android 10+ (minSdk 29, targetSdk 36) এর জন্য সাইন করা রিলিজ APK।",
      dl_l_ver: "ভার্সন",
      dl_l_date: "প্রকাশিত",
      dl_l_size: "APK আকার",
      dl_l_code: "ভার্সন কোড",
      dl_notes: "রিলিজ নোটস (টেক্সট)",

      // About & Credits
      about_eyebrow: "ব্র্যান্ড ও ডেভেলপার",
      about_title: "তৈরি করেছে Aerous Labs",
      about_sub: "OpenTone পরিচালিত হয় Aerous Labs-এর অধীনে এবং ডেভেলপ করেছেন Ahnaf Islam Rafi।",
      about_aerous_desc: "চিন্তাশীল, ওপেন-সোর্স Android টুল ও অডিও অভিজ্ঞতা তৈরিতে নিবেদিত স্বাধীন সফটওয়্যার ল্যাব — কোনো ট্র্যাকার বা বিজ্ঞাপন নেই।",
      about_dev_desc: "OpenTone (com.aerouslabs.opentone)-এর লিড ডেভেলপার, UI/UX ডিজাইনার এবং সিস্টেম আর্কিটেক্ট।",
      credits_eyebrow: "অ্যাপ ক্রেডিটস",
      credits_title: "OpenTone-এর পেছনের মানুষেরা",
      credits_sub: "Mahdi Al Jahin-এর জন্য ইনিশিয়াল অ্যাভাটার ব্যবহার করা হয়েছে; AI সহকারীদের স্পষ্টভাবে AI assistant হিসেবে চিহ্নিত করা হয়েছে।",

      // Install page
      inst_eyebrow: "ইনস্টল নির্দেশিকা",
      inst_title: "কীভাবে OpenTone ইনস্টল করবেন",
      inst_sub: "সরাসরি GitHub Release APK অথবা Orion Store থেকে নিরাপদে ইনস্টল করার ধাপগুলো অনুসরণ করুন।",
      inst_s1_t: "১. অফিসিয়াল APK ডাউনলোড করুন",
      inst_s1_d: "হোম পেজের Download বাটন অথবা GitHub Releases থেকে সর্বশেষ OpenTone-<version>-release.apk ফাইলটি নামিয়ে নিন।",
      inst_s2_t: "২. SHA-256 চেকসাম যাচাই করুন",
      inst_s2_d: "ফাইলটি অক্ষত ও অফিসিয়াল কিনা নিশ্চিত করতে ডাউনলোড কার্ডে দেখানো SHA-256 মানের সাথে মিলিয়ে দেখুন।",
      inst_s3_t: "৩. অজানা অ্যাপ ইনস্টল অনুমতি দিন",
      inst_s3_d: "প্রথমবার APK চালু করলে Android আপনার ব্রাউজার বা ফাইল ম্যানেজারের জন্য “Install unknown apps” চালু করতে বলবে।",
      inst_s4_t: "৪. অথবা Orion Store ব্যবহার করুন",
      inst_s4_d: "সহজ আপডেটের জন্য Orion Store-এ “OpenTone” খুঁজে সরাসরি ইনস্টল করতে পারেন (ইস্যু #5718 ও আপডেট #5830)।",

      // FAQ page
      faq_eyebrow: "সাধারণ প্রশ্নোত্তর",
      faq_title: "প্রায়শই জিজ্ঞাসিত প্রশ্ন",
      faq_sub: "OpenTone-এর ইনস্টলেশন, গোপনীয়তা, অডিও ফিচার এবং আপডেট সম্পর্কিত উত্তর।",
      faq_q1: "OpenTone কি সম্পূর্ণ ফ্রি এবং ওপেন সোর্স?",
      faq_a1: "হ্যাঁ। OpenTone GPL-3.0 লাইসেন্সে প্রকাশিত, কোনো বিজ্ঞাপন, সাবস্ক্রিপশন বা ট্র্যাকিং নেই।",
      faq_q2: "আমার শোনার হিস্টোরি কি সার্ভারে পাঠানো হয়?",
      faq_a2: "না। আপনার লিসেনিং জার্নাল, স্ট্রিক, প্লেলিস্ট এবং Wrapped ডেটা সম্পূর্ণভাবে আপনার ডিভাইসের Room/DataStore-এ থাকে।",
      faq_q3: "debug APK এবং release APK-এর মধ্যে পার্থক্য কী?",
      faq_a3: "সর্বদা *-release.apk ইনস্টল করুন — এটি দ্রুত, অপ্টিমাইজড এবং অফিসিয়াল কী দিয়ে সাইন করা।",
      faq_q4: "নতুন আপডেট এলে ডেটা কি মুছে যাবে?",
      faq_a4: "না। একই প্যাকেজ আইডি (com.aerouslabs.opentone) এবং রিলিজ কী ব্যবহার করায় ওভাররাইট ইনস্টল করলেই সব ডেটা সুরক্ষিত থাকে।",

      // Changelog page
      cl_eyebrow: "রিলিজ ইতিহাস",
      cl_title: "OpenTone পরিবর্তন তালিকা",
      cl_sub: "সর্বশেষ ভার্সনের নোট সরাসরি data/release.json থেকে পড়া হয়।",

      // Privacy page
      priv_eyebrow: "গোপনীয়তা নীতি",
      priv_title: "আপনার ডেটা আপনার কাছেই থাকে",
      priv_sub: "OpenTone কোনো বিজ্ঞাপন নেটওয়ার্ক, অ্যানালিটিক্স SDK বা ব্যক্তিগত ট্র্যাকার ব্যবহার করে না।",
      priv_1_t: "অন-ডিভাইস স্টোরেজ",
      priv_1_d: "আপনার প্লেলিস্ট, সেটিংস, ইকুয়ালাইজার প্রিসেট, জার্নাল ও Wrapped পরিসংখ্যান শুধুই আপনার ডিভাইসে সংরক্ষিত হয়।",
      priv_2_t: "অনলাইন স্ট্রিমিং ও লিরিক্স",
      priv_2_d: "আপনি যখন অনলাইন গান বা লিরিক্স খোঁজেন, তখন অ্যাপটি শুধু সেই প্রয়োজনীয় অনুরোধ সংশ্লিষ্ট মিউজিক বা লিরিক্স সার্ভারে পাঠায়।",
      priv_3_t: "শেয়ার লিংক ও App Links",
      priv_3_d: "গান শেয়ার করলে প্রাথমিক Cloudflare Worker বা ফলব্যাক GitHub Pages লিংক তৈরি হয়। /.well-known/assetlinks.json শুধুই Android App Links যাচাইয়ের জন্য ব্যবহৃত হয়।",
      priv_4_t: "ওয়েবসাইটে কোনো ট্র্যাকার নেই",
      priv_4_d: "এই ওয়েবসাইটটি শুধুই আপনার থিম ও ভাষার পছন্দ localStorage-এ সংরক্ষণ করে — কোনো কুকি বা থার্ড-পার্টি ট্র্যাকার নেই।",

      // Desktop page
      dt_eyebrow: "ডেস্কটপ রিলিজ (Windows ও Linux)",
      dt_title: "OpenTone ডেস্কটপ ইনস্টল করুন",
      dt_sub: "data/desktop-release.json এবং GitHub Releases (desktop-v*) থেকে সরাসরি সিঙ্ককৃত অফিশিয়াল ইনস্টলার ও SHA-256 চেকসাম।",
      dt_card_title: "সর্বশেষ স্ট্যাবল ডেস্কটপ বিল্ড",
      dt_card_sub: "Compose Multiplatform Desktop + libmpv/libvlc অডিও ইঞ্জিন, সিঙ্কড লিরিক্স, ৫-ব্যান্ড EQ এবং লোকাল লাইব্রেরি।",
      dt_sysreq: "সিস্টেম রিকোয়ারমেন্ট: Windows 10 বা পরবর্তী (৬৪-বিট) · Ubuntu 20.04+ / Debian 11+ (৬৪-বিট)",
      dt_steps_title: "প্ল্যাটফর্ম অনুযায়ী ইনস্টলেশন ধাপ",
      dt_s1_t: "Windows (.EXE কুইক ইনস্টলার)",
      dt_s1_d: "পার্সোনাল পিসির জন্য সবচেয়ে সহজ। ডাউনলোড করে চালু করলেই Start Menu ও Desktop শর্টকাট সহ ইনস্টল হবে।",
      dt_s2_t: "Windows (.MSI ইনস্টলার)",
      dt_s2_d: "স্ট্যান্ডার্ড Windows Installer প্যাকেজ — প্যাকেজ ম্যানেজার বা স্ক্রিপ্টেড ডিপ্লয়মেন্টের জন্য উপযুক্ত।",
      dt_s3_t: "Linux (.DEB প্যাকেজ)",
      dt_s3_d: "Ubuntu বা Debian-এ টার্মিনালে sudo apt install ./OpenTone-Desktop-<version>-linux.deb চালিয়ে ইনস্টল করুন।",
      dt_s4_t: "SHA-256 চেকসাম যাচাই",
      dt_s4_d: "ডাউনলোডের পর নিচের SHA-256 হ্যাশ বা GitHub Release-এর SHA256SUMS.txt ফাইলের সাথে মিলিয়ে নিশ্চিত হোন।",
      dt_cta_pill: "OpenTone ডেস্কটপ নিন",
      dt_hero_badge: "ডেস্কটপের জন্য উপলব্ধ",
      dt_hero_t1: "আপনার মিউজিক।",
      dt_hero_t2: "মোবাইলের বাইরে।",
      dt_hero_sub: "OpenTone শোনার অভিজ্ঞতা এবার আপনার ডেস্কটপে — গ্লাস ডিজাইন, সিঙ্কড লিরিক্স, ৫-ব্যান্ড EQ এবং মসৃণ কীবোর্ড কন্ট্রোল।",
      dt_choose_title: "আপনার প্ল্যাটফর্ম বেছে নিন",
      dt_recommended: "প্রস্তাবিত",
      dt_exe_title: "কুইক ইনস্টলার",
      dt_msi_title: "Windows ইনস্টলার",
      dt_deb_title: "Debian / Ubuntu",
      dt_dl_btn: "ডাউনলোড",
      dt_sha_label: "SHA-256",
      dt_copy: "কপি",
      dt_not_sure: "কোনটি নেবেন বুঝতে পারছেন না? ›",
      dt_sysreq_label: "সিস্টেম রিকোয়ারমেন্ট:",
      dt_sysreq_win: "Windows 10 বা পরবর্তী",
      dt_sysreq_linux: "Ubuntu 20.04+, Debian 11+",
      dt_sysreq_pkg: "প্রধান প্যাকেজ ম্যানেজারের সাথে সামঞ্জস্যপূর্ণ",
      dt_view_guide: "ইনস্টলেশন গাইড দেখুন →",
      dt_built_title: "আপনার ডেস্কটপের জন্য তৈরি",
      dt_feat_1: "নেটিভ ডেস্কটপ অভিজ্ঞতা",
      dt_feat_2: "কীবোর্ড-বান্ধব কন্ট্রোল",
      dt_feat_3: "আপনার মিউজিক লাইব্রেরি এক জায়গায়",
      dt_footer_notes: "রিলিজ নোটস",
      dt_footer_copy: "© 2026 Aerous Labs. OpenTone GPL-3.0 লাইসেন্সে প্রকাশিত।",
      dt_footer_privacy: "com.aerouslabs.opentone · কোনো ট্র্যাকিং নেই",
      dt_modal_title: "ডেস্কটপ ইনস্টলেশন গাইড",
      dt_modal_exe_t: "Windows — .EXE (বেশিরভাগ ব্যবহারকারীর জন্য প্রস্তাবিত)",
      dt_modal_exe_d: "৬৪-বিট .EXE কুইক ইনস্টলার ডাউনলোড করে চালু করুন। SmartScreen সতর্কতা দেখালে SHA-256 যাচাইয়ের পর More info → Run anyway নির্বাচন করুন।",
      dt_modal_msi_t: "Windows — .MSI (ম্যানেজড ইনস্টল)",
      dt_modal_msi_d: "সাইলেন্ট ডিপ্লয়মেন্ট বা IT-ম্যানেজড পিসির জন্য Windows Installer প্যাকেজ।",
      dt_modal_deb_t: "Linux — .DEB (Ubuntu 20.04+ / Debian 11+)",
      dt_modal_deb_d: "সকল ডিপেন্ডেন্সি ঠিকমতো ইনস্টল করতে টার্মিনালে চালান:",
      dt_modal_sha_t: "SHA-256 চেকসাম যাচাই",
      dt_modal_sha_p: "প্রকাশের তারিখ:",

      // 404
      err_title: "পৃষ্ঠাটি পাওয়া যায়নি",
      err_sub: "আপনি যে লিংকটি খুঁজছেন তা সরানো হয়েছে অথবা অস্তিত্ব নেই।",
      err_btn: "হোমে ফিরে যান"
    }
  };

  // Capture original English text once on first load
  const enCache = new WeakMap();
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    enCache.set(el, el.textContent);
  });

  const applyLanguage = (lang) => {
    const isBn = lang === "bn";
    document.documentElement.setAttribute("lang", isBn ? "bn" : "en");
    try { localStorage.setItem("ot-lang", isBn ? "bn" : "en"); } catch (_) {}

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (isBn && DICT.bn[key]) {
        el.textContent = DICT.bn[key];
      } else if (!isBn && enCache.has(el)) {
        el.textContent = enCache.get(el);
      }
    });

    const langBtn = document.getElementById("langToggle");
    if (langBtn) langBtn.textContent = isBn ? "EN" : "বাংলা";

    const rule = document.getElementById("heroRuleText");
    if (rule) {
      rule.textContent = "";
      if (isBn) {
        rule.append("একটি ");
        const em = document.createElement("em");
        em.textContent = "ওপেন";
        rule.append(em);
        rule.append(" অডিও অভিজ্ঞতা");
      } else {
        rule.append("AN ");
        const em = document.createElement("em");
        em.textContent = "OPEN";
        rule.append(em);
        rule.append(" AUDIO EXPERIENCE");
      }
    }
  };

  // Wire shared toggle on sub-pages (index.html already hooks site.js too)
  window.OpenToneI18n = { applyLanguage };

  let savedLang = "en";
  try {
    const stored = localStorage.getItem("ot-lang");
    if (stored === "bn" || stored === "en") savedLang = stored;
  } catch (_) {}

  document.addEventListener("DOMContentLoaded", () => {
    applyLanguage(savedLang);
    const btn = document.getElementById("langToggle");
    if (btn && !btn.dataset.i18nBound) {
      btn.dataset.i18nBound = "1";
      btn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("lang") === "bn" ? "bn" : "en";
        applyLanguage(cur === "en" ? "bn" : "en");
      });
    }
  });
})();
