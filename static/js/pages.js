/**
 * prosnobd All Public, Student, Course, Mock Test OMR, Affiliate & Legal Pages + SPA Router
 */
(function () {
  const App = window.ProsnoApp;
  const UI = window.ProsnoUI;
  const esc = (s) => App.escape(s);

  const ROUTE_TO_CAT = {
    "/scholarship": { slug: "scholarship", sub: "" },
    "/ssc": { slug: "ssc-test-paper", sub: "" },
    "/hsc": { slug: "hsc-test-paper", sub: "" },
    "/test-papers/ssc": { slug: "ssc-test-paper", sub: "" },
    "/test-papers/hsc": { slug: "hsc-test-paper", sub: "" },
    "/university-admission": { slug: "university-admission", sub: "" },
    "/govt-job/bcs": { slug: "bcs", sub: "" },
    "/govt-job/bank-job": { slug: "bank-job", sub: "" },
    "/govt-job/teacher": { slug: "teacher", sub: "" },
    "/govt-job/judge": { slug: "judge", sub: "" },
    "/govt-job/engineer": { slug: "engineer", sub: "" },
    "/govt-job/bpsc": { slug: "bpsc", sub: "" },
    "/govt-job/police-nsi": { slug: "police-nsi", sub: "" },
    "/govt-job/police-and-nsi": { slug: "police-nsi", sub: "" },
    "/govt-job/police-nsi/police": { slug: "police-nsi", sub: "police" },
    "/govt-job/nbr": { slug: "nbr", sub: "" },
    "/govt-job/power-sector": { slug: "power-sector", sub: "" },
    "/govt-job/acc": { slug: "acc", sub: "" },
  };

  let omrTimerHandle = null;
  let omrVisHandler = null;
  let campusCarouselTimer = null;

  function clearCampusCarousel() {
    if (campusCarouselTimer) { clearInterval(campusCarouselTimer); campusCarouselTimer = null; }
  }

  function clearOmrListeners() {
    if (omrTimerHandle) { clearInterval(omrTimerHandle); omrTimerHandle = null; }
    if (omrVisHandler) { document.removeEventListener("visibilitychange", omrVisHandler); omrVisHandler = null; }
    App.state.activeExamMode = false;
  }

  function formatCountdown(isoDate) {
    const diff = new Date(isoDate).getTime() - Date.now();
    if (diff <= 0) return "Expired";
    const days = Math.floor(diff / 86400000);
    const hrs = Math.floor((diff % 86400000) / 3600000);
    return `${days} days, ${hrs} hrs remaining`;
  }

  function formatHMS(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return h > 0 ? `${pad(h)}:${pad(m)}:${pad(r)}` : `${pad(m)}:${pad(r)}`;
  }

  window.ProsnoPages = {
    // ================= 1. HOMEPAGE (ALL 7 MENUBAR SECTIONS — 4 HORIZONTAL SPLIT CARDS EACH) =================
    async renderHome() {
      const data = await App.api("/api/homepage");
      const sec = data.sections;

      const renderSplitCard = (item, badgeStyle = "badge-emerald", isCourse = false, isDailyRot = false) => {
        const bullets = (item.bullets && item.bullets.length >= 2)
          ? item.bullets.slice(0, 2)
          : [
              item.subtitle || item.institution || "Updated 2026 Syllabus & Solutions",
              isCourse ? `Instant Access • ${App.formatBDT(item.price)}` : "View-Only Protected PDF & OMR",
            ];
        const badgeText = isDailyRot
          ? `${item.category_badge} • ${item.rotation_mode === "pinned" ? "📌 Pinned" : "🔄 Daily BST"}`
          : (item.category_badge || (isCourse ? "Career Course" : "prosnobd"));
        const thumbTag = isCourse
          ? App.formatBDT(item.price)
          : (item.rotation_mode === "pinned" ? "📌 Pinned" : "🔄 Today's Pick");

        return `
        <a href="${esc(item.url)}" data-link="${esc(item.url)}" class="split-card">
          <div class="split-card-thumb">
            <img src="${esc(item.photocard_image)}" alt="${esc(item.title)}" loading="lazy" />
            <span class="split-thumb-tag">${esc(thumbTag)}</span>
          </div>
          <div class="split-card-content">
            <div class="split-card-top">
              <span class="badge ${badgeStyle}">${esc(badgeText)}</span>
            </div>
            <h3 class="split-card-title">${esc(item.title)}</h3>
            <ul class="split-bullets">
              <li><span class="chk">✓</span><span>${esc(bullets[0])}</span></li>
              <li><span class="chk">✓</span><span>${esc(bullets[1])}</span></li>
            </ul>
            <div class="split-card-action">
              <span class="btn-view-details">View Details →</span>
            </div>
          </div>
        </a>`;
      };

      const renderDedicatedSection = ({ id, icon, title, bnBadge, subtitle, viewAllUrl, viewAllLabel, items, badgeStyle, adSlotId, isCourse = false, isDailyRot = true, extraTopHtml = "" }) => `
        <section id="${esc(id)}" class="content-section">
          <div class="section-header">
            <div>
              <h2 class="section-title">${icon} ${esc(title)} <span class="badge ${badgeStyle}">${esc(bnBadge)}</span></h2>
              <p class="section-subtitle">${esc(subtitle)}</p>
            </div>
            ${viewAllUrl
              ? `<a href="${esc(viewAllUrl)}" data-link="${esc(viewAllUrl)}" class="btn btn-outline btn-sm">${esc(viewAllLabel || "View All →")}</a>`
              : `<button class="btn btn-outline btn-sm" onclick="ProsnoUI.toggleDropdown('govt-job')">All 10 Categories ▾</button>`}
          </div>
          ${extraTopHtml}
          <div class="grid-2x2-split">
            ${(items || []).map(it => renderSplitCard(it, badgeStyle, isCourse, isDailyRot)).join("")}
          </div>
        </section>
        ${UI.renderAdSlot(adSlotId)}
      `;

      const dailyRotationStrip = `
        <div class="rotation-strip">
          <span>🔄 12:00 AM BST Daily Subject &amp; Photocard Rotation Active (Day #${data.bst_day_index} • ${esc(data.bst_date)})</span>
          <span>⏱️ Next Automatic Refresh in <strong>${formatHMS(data.seconds_until_rotation)}</strong></span>
        </div>`;

      return `
      <section class="hero-banner">
        <div class="container hero-inner">
          <div class="hero-pill">🇧🇩 Bangladesh's View-Only Question Bank &amp; Live OMR Portal • ${esc(data.bst_date)} (${esc(data.bst_time)})</div>
          <h1 class="hero-title">পরীক্ষার স্মার্ট প্রস্তুতি এখন এক প্ল্যাটফর্মে — prosnobd</h1>
          <p class="hero-sub">
            Scholarship Exam (Class 5 &amp; 8), SSC, HSC, Admission Test, SSC &amp; HSC Test Paper, সকল ১০টি Govt. Job ক্যাটাগরি, ক্যারিয়ার কোর্স এবং লাইভ OMR মক টেস্ট—নিরাপদ ভিউ-অনলি PDF ও তাৎক্ষণিক অ্যাক্সেস।
          </p>
          <div class="hero-cta-row">
            <a href="/govt-job/bcs" data-link="/govt-job/bcs" class="btn btn-accent">💼 Explore Govt. Jobs</a>
            <button type="button" class="btn btn-outline" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.4);" onclick="ProsnoUI.openMockTestPackagesModal()">📝 Live OMR Mock Test (30% Sub Off)</button>
            <a href="/others/courses" data-link="/others/courses" class="btn btn-outline" style="background:rgba(255,255,255,0.12);color:#fff;border-color:rgba(255,255,255,0.4);">💻 Career Courses</a>
          </div>
        </div>
      </section>

      <div class="container" style="padding-top:14px;">
        ${dailyRotationStrip}

        ${renderDedicatedSection({
          id: "section-scholarship",
          icon: "🎓",
          title: "Scholarship Exam (Class 5 & 8)",
          bnBadge: "বৃত্তি পরীক্ষা",
          subtitle: "Row 1: 2 Different Class 5 Subjects • Row 2: 2 Different Class 8 Subjects — Rotates daily across all 5 subjects",
          viewAllUrl: "/scholarship/class-5",
          viewAllLabel: "Class 5 & 8 →",
          items: sec.scholarship,
          badgeStyle: "badge-emerald",
          adSlotId: "home-after-scholarship",
          isDailyRot: true,
        })}

        ${renderDedicatedSection({
          id: "section-ssc",
          icon: "📗",
          title: "SSC",
          bnBadge: "Common • Science • Commerce • Arts",
          subtitle: "1 card per group — Subject & photocard rotate automatically every day at 12:00 AM BST",
          viewAllUrl: "/ssc/common-subjects/2026",
          viewAllLabel: "SSC Board Bank →",
          items: sec.ssc,
          badgeStyle: "badge-royal",
          adSlotId: "home-after-ssc",
          isDailyRot: true,
        })}

        ${renderDedicatedSection({
          id: "section-hsc",
          icon: "📙",
          title: "HSC",
          bnBadge: "Common • Science • Commerce • Arts",
          subtitle: "1 card per group — Subject & photocard rotate automatically every day at 12:00 AM BST",
          viewAllUrl: "/hsc/common-subjects/2026",
          viewAllLabel: "HSC Board Bank →",
          items: sec.hsc,
          badgeStyle: "badge-amber",
          adSlotId: "home-after-hsc",
          isDailyRot: true,
        })}

        ${renderDedicatedSection({
          id: "section-admission",
          icon: "🏛️",
          title: "University Admission",
          bnBadge: "General • Engineering • Medical • Agricultural",
          subtitle: "1 card per university cluster (Named by University + Year) — Rotates daily at 12:00 AM BST",
          viewAllUrl: "/admission-test/general-universities/dhaka-university",
          viewAllLabel: "Explore Universities →",
          items: sec.admission,
          badgeStyle: "badge-emerald",
          adSlotId: "home-after-admission",
          isDailyRot: true,
        })}

        ${renderDedicatedSection({
          id: "section-ssc-test-paper",
          icon: "📘",
          title: "SSC Test Paper",
          bnBadge: "Common • Science • Commerce • Arts",
          subtitle: "1 card per group — Rotates daily across all subjects and deep-links straight to Questions & PDFs",
          viewAllUrl: "/test-paper/ssc-test-paper",
          viewAllLabel: "SSC Test Paper Hub →",
          items: sec.ssc_test_paper,
          badgeStyle: "badge-royal",
          adSlotId: "home-after-ssc-test-paper",
          isDailyRot: true,
        })}

        ${renderDedicatedSection({
          id: "section-hsc-test-paper",
          icon: "📕",
          title: "HSC Test Paper",
          bnBadge: "Common • Science • Commerce • Arts",
          subtitle: "1 card per group — Rotates daily across all subjects and deep-links straight to Questions & PDFs",
          viewAllUrl: "/test-paper/hsc-test-paper",
          viewAllLabel: "HSC Test Paper Hub →",
          items: sec.hsc_test_paper,
          badgeStyle: "badge-amber",
          adSlotId: "home-after-hsc-test-paper",
          isDailyRot: true,
        })}

        ${renderDedicatedSection({
          id: "section-govt-job",
          icon: "💼",
          title: "Govt. Job",
          bnBadge: "BCS • Bank Job • Teacher • Police",
          subtitle: "1 card per category — Rotates daily to the next Question/Page & matching photocard at 12:00 AM BST",
          viewAllUrl: null,
          items: sec.govt_job,
          badgeStyle: "badge-emerald",
          adSlotId: "home-after-govt-job",
          isDailyRot: true,
        })}

        ${renderDedicatedSection({
          id: "section-others",
          icon: "🚀",
          title: "Others",
          bnBadge: "Career Courses & Mock Test",
          subtitle: "Web Development with AI, Cyber security, Python & Microsoft Office — Enroll → Form → Pay → Instant Access",
          viewAllUrl: "/others/courses",
          viewAllLabel: "All 10 Courses →",
          items: sec.others,
          badgeStyle: "badge-amber",
          adSlotId: "home-after-others",
          isCourse: true,
          isDailyRot: false,
        })}
      </div>

      ${this._renderSuccessStoriesBand(data.success_stories || [])}`;
    },

    _renderSuccessStoriesBand(stories) {
      if (!stories || !stories.length) return "";
      this._homeStories = stories;
      return `
      <section id="section-success-stories" class="success-stories-band" aria-label="Student Success Stories">
        <h2 class="success-stories-heading">
          Experiences and success stories<br/>of high-achieving students!
        </h2>
        <div class="stories-carousel-shell">
          <button type="button" class="stories-nav-arrow prev" aria-label="Scroll stories left" onclick="ProsnoPages.scrollStories(-1)">‹</button>
          <div id="stories-track" class="stories-track">
            ${stories.map((st, idx) => `
              <button type="button" class="story-portrait-card" onclick="ProsnoPages.openStoryModal(${idx})" aria-label="Watch story of ${esc(st.student_name)}">
                <img src="${esc(st.thumbnail_url || ("/api/story-poster/" + st.id))}" alt="${esc(st.student_name)}" loading="lazy" />
                <div class="story-play-ring">
                  <div class="story-play-inner">
                    <div class="story-play-triangle"></div>
                  </div>
                </div>
                <div class="story-bottom-scrim">
                  <div class="story-student-name">${esc(st.student_name)}</div>
                  <div class="story-student-inst">${esc(st.institution)}</div>
                </div>
              </button>
            `).join("")}
          </div>
          <button type="button" class="stories-nav-arrow next" aria-label="Scroll stories right" onclick="ProsnoPages.scrollStories(1)">›</button>
        </div>
      </section>`;
    },

    scrollStories(dir) {
      const track = document.getElementById("stories-track");
      if (!track) return;
      track.scrollBy({ left: dir * 480, behavior: "smooth" });
    },

    openStoryModal(index) {
      const st = (this._homeStories || [])[index];
      if (!st) return;
      const vid = (st.video_url || "").trim();
      let playerHtml = "";
      const ytMatch = vid.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
      if (ytMatch) {
        playerHtml = `<iframe src="https://www.youtube.com/embed/${esc(ytMatch[1])}?autoplay=1" style="width:100%;aspect-ratio:16/9;border:none;border-radius:14px;" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
      } else if (/\.(mp4|webm)(\?|$)/i.test(vid)) {
        playerHtml = `<video src="${esc(vid)}" controls autoplay playsinline controlsList="nodownload" style="width:100%;max-height:60vh;border-radius:14px;background:#000;"></video>`;
      } else {
        playerHtml = `
        <div style="position:relative;border-radius:14px;overflow:hidden;background:#09090b;color:#fff;padding:24px 20px;text-align:center;border:1px solid rgba(255,255,255,0.12);">
          <img src="${esc(st.thumbnail_url || ("/api/story-poster/" + st.id))}" alt="${esc(st.student_name)}"
               style="width:130px;height:185px;object-fit:cover;border-radius:14px;margin:0 auto 14px;border:2px solid #22c55e;" />
          <span class="badge badge-amber" style="margin-bottom:8px;">★ ${esc(st.badge || "High Achiever")}</span>
          <p style="font-size:1rem;line-height:1.65;color:#f8fafc;max-width:460px;margin:6px auto 0;">
            “${esc(st.achievement_quote || "prosnobd helped me stay consistent and achieve my exam goal!")}”
          </p>
        </div>`;
      }

      const root = document.getElementById("modal-root");
      root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box" style="max-width:580px;background:#0b0f19;color:#fff;border:1px solid rgba(255,255,255,0.14);">
          <button class="modal-close" style="background:rgba(255,255,255,0.15);color:#fff;" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
          <span class="badge badge-emerald">🎬 Student Success Story</span>
          <h2 style="margin:6px 0 2px;color:#fff;">${esc(st.student_name)}</h2>
          <p style="margin:0 0 14px;font-size:0.84rem;color:#94a3b8;">${esc(st.institution)}</p>
          ${playerHtml}
        </div>
      </div>`;
      UI.decorateBrandMentions(root);
    },

    // ================= 2. CATEGORY PAGES (SCHOLARSHIP, SSC/HSC, UNI, ALL 10 GOVT JOBS + POLICE) =================
    async renderCategory(catSlug, subFilter = "") {
      const qs = subFilter ? `?sub=${encodeURIComponent(subFilter)}` : "";
      const data = await App.api(`/api/category/${catSlug}${qs}`);
      const cat = data.category;
      const docs = data.documents;
      const mocks = data.mock_tests;

      return `
      <div class="container" style="padding-top:18px;">
        <div class="panel" style="background:linear-gradient(135deg,#022c22,#065f46);color:#fff;border:none;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:14px;">
            <div style="max-width:650px;">
              <div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;flex-wrap:wrap;">
                <span class="badge badge-amber">${esc(cat.bn_name)}</span>
                ${subFilter === "police" ? `<span class="badge badge-royal">Police Sub-Category</span>` : ""}
                <span class="badge badge-emerald">Validity: ${esc(cat.validity_label)}</span>
              </div>
              <h1 style="margin:0 0 8px;font-size:clamp(1.4rem,3vw,2rem);">${esc(subFilter === "police" ? "Police (Police & NSI)" : cat.name)} Question Bank &amp; PDFs</h1>
              <p style="margin:0;opacity:0.9;font-size:0.92rem;">${esc(cat.description)}</p>
            </div>
            <div style="background:rgba(255,255,255,0.12);padding:14px 16px;border-radius:14px;min-width:240px;">
              <div style="font-size:0.78rem;color:#fef08a;font-weight:700;">FULL CATEGORY SUBSCRIPTION</div>
              <div style="font-size:1.5rem;font-weight:800;margin:4px 0;">${App.formatBDT(cat.subscription_price)} <small style="font-size:0.78rem;font-weight:500;">/ ${esc(cat.validity_label)}</small></div>
              ${cat.has_category_subscription ? `
                <div class="badge badge-emerald" style="margin-top:4px;">✓ Active Subscriber (All PDFs Unlocked + 30% Off Mock Test)</div>
              ` : `
                <button class="btn btn-accent btn-block btn-sm" style="margin-top:8px;"
                        onclick="ProsnoUI.openCheckoutModal({itemType:'category_sub', itemKey:'${esc(cat.slug)}'})">
                  Unlock All ${esc(cat.name)} PDFs
                </button>
              `}
            </div>
          </div>

          ${cat.slug === "police-nsi" ? `
            <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap;">
              <a href="/govt-job/police-nsi" data-link="/govt-job/police-nsi" class="btn btn-sm ${!subFilter ? "btn-accent" : "btn-ghost"}">All Police &amp; NSI</a>
              <a href="/govt-job/police-nsi/police" data-link="/govt-job/police-nsi/police" class="btn btn-sm ${subFilter === "police" ? "btn-accent" : "btn-ghost"}">👮 Police Sub-Category</a>
            </div>` : ""}
        </div>

        <!-- QUESTIONS & VIEW-ONLY PDFs SECTION -->
        <section id="questions-pdfs" class="content-section">
          <div class="section-header">
            <div>
              <h2 class="section-title">📄 Questions &amp; Protected View-Only PDFs</h2>
              <p class="section-subtitle">All PDFs open strictly inside prosnobd's watermarked HTML5 canvas viewer (No Download / No Print)</p>
            </div>
            <span class="badge badge-slate">${docs.length} Papers Available</span>
          </div>

          <div style="display:flex;flex-direction:column;gap:12px;">
            ${docs.map(d => `
              <div id="doc-${esc(d.slug)}" class="doc-row-card">
                <img class="doc-thumb" src="${esc(d.photocard_image)}" alt="${esc(d.title)}" />
                <div style="flex:1;min-width:0;">
                  <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px;">
                    <span class="badge ${d.is_paid ? "badge-amber" : "badge-emerald"}">${d.is_paid ? "PRO VIEW-ONLY PDF" : "FREE PREVIEW PDF"}</span>
                    <span class="badge badge-slate">${esc(d.year)} • ${esc(d.institution)}</span>
                    ${d.is_pinned ? `<span class="badge badge-royal">📌 Pinned Featured</span>` : ""}
                  </div>
                  <h3 style="margin:2px 0 4px;font-size:1.05rem;">${esc(d.title)}</h3>
                  <p style="margin:0 0 8px;font-size:0.84rem;color:var(--ink-500);">${esc(d.subtitle || "")}</p>
                  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
                    ${d.can_view ? `
                      <button class="btn btn-primary btn-sm" onclick="ProsnoUI.openProtectedPDF({documentId:${d.id}})">
                        👁️ Open View-Only PDF
                      </button>
                    ` : `
                      <button class="btn btn-primary btn-sm" onclick="ProsnoUI.openCheckoutModal({itemType:'category_sub', itemKey:'${esc(cat.slug)}'})">
                        🔒 Subscribe ${esc(cat.name)} (${App.formatBDT(cat.subscription_price)})
                      </button>
                      <button class="btn btn-outline btn-sm" onclick="ProsnoUI.openCheckoutModal({itemType:'document', itemKey:'${esc(d.slug)}'})">
                        Unlock Single Paper (${App.formatBDT(d.price || 149)})
                      </button>
                    `}
                  </div>
                </div>
              </div>
            `).join("")}
          </div>
        </section>

        ${UI.renderAdSlot("category-after-questions")}

        <!-- MATCHING CATEGORY MOCK TEST CALLOUT -->
        <section class="content-section">
          <div class="panel" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;background:linear-gradient(90deg,#ecfdf5,#eff6ff);">
            <div>
              <span class="badge badge-emerald">${cat.has_category_subscription ? "🎉 30% Subscriber Discount Active!" : "30% OFF for Active Subscribers"}</span>
              <h3 style="margin:6px 0 4px;">${esc(cat.name)} Live OMR Mock Test Package (${mocks.length} Tests)</h3>
              <p style="margin:0;font-size:0.85rem;color:var(--ink-700);">
                Regular: ${App.formatBDT(cat.mock_test_price)} ${cat.has_category_subscription ? `→ <strong>Your 30% Off Price: ${App.formatBDT(cat.mock_discounted_price)}</strong>` : ""}
              </p>
            </div>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-primary" onclick="ProsnoUI.openMockTestPackagesModal()">
                Explore ${esc(cat.name)} Mock Test →
              </button>
            </div>
          </div>
        </section>

        ${UI.renderAdSlot("category-after-mock-callout")}
        ${UI.renderStaffMockTestSection(cat.slug, "category:" + cat.slug + (subFilter ? "/" + subFilter : ""), subFilter || cat.name)}
      </div>`;
    },

    // ================= 2B. SCHOLARSHIP CLASS 5 & CLASS 8 MULTI-PAGE VIEW (5 SUBJECT SECTIONS) =================
    _renderSubjectSplitDocCard(d, catSlug, catName, catSubPrice, badgeLabel) {
      const isPayable = !!(d.is_paid || Number(d.price || 0) > 0);
      const canOpen = !!d.can_view && (!isPayable || !!App.state.user);
      const actionBtn = canOpen
        ? `<button type="button" class="btn-view-details" style="border:none;cursor:pointer;" onclick="ProsnoUI.openProtectedPDF({documentId:${d.id}})">👁️ Open View-Only PDF</button>`
        : `<button type="button" class="btn-view-details" style="border:none;cursor:pointer;" onclick="ProsnoUI.openCheckoutModal({itemType:'category_sub', itemKey:'${esc(catSlug)}'})">🔒 Subscribe to Open PDF (${App.formatBDT(catSubPrice || d.price || 149)})</button>`;

      return `
      <div id="doc-${esc(d.slug)}" class="split-card" style="cursor:default;">
        <div class="split-card-thumb">
          <img src="${esc(d.photocard_image)}" alt="${esc(d.title)}" loading="lazy" />
          <span class="split-thumb-tag">${isPayable ? (canOpen ? "✓ UNLOCKED PDF" : "🔒 SUBSCRIPTION") : "FREE PDF"}</span>
        </div>
        <div class="split-card-content">
          <div class="split-card-top">
            <span class="badge badge-emerald">${esc(badgeLabel)}</span>
            <span class="badge badge-slate">${esc(d.board || d.institution || "All Boards")} • ${esc(d.year || "2026")}</span>
          </div>
          <h3 class="split-card-title">${esc(d.title)}</h3>
          <ul class="split-bullets">
            <li><span class="chk">✓</span><span>${esc(d.subtitle || "Verified Question Paper & Solutions")}</span></li>
            <li><span class="chk">✓</span><span>Protected In-Browser View-Only PDF</span></li>
          </ul>
          <div class="split-card-action">
            ${actionBtn}
          </div>
        </div>
      </div>`;
    },

    async renderScholarshipClassPage(clsSlug) {
      const data = await App.api(`/api/scholarship/${clsSlug}`);
      const ci = data.class_info;
      const cat = data.category;
      const sections = data.sections;

      return `
      <div class="container" style="padding-top:18px;">
        <div class="panel" style="background:linear-gradient(135deg,#022c22,#065f46);color:#fff;border:none;margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;">
            <div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                <span class="badge badge-amber">${esc(ci.bn)}</span>
                <span class="badge badge-emerald">5 Dedicated Subjects</span>
              </div>
              <h1 style="margin:0 0 6px;font-size:clamp(1.4rem,3.2vw,2.05rem);">${esc(ci.title)}</h1>
              <p style="margin:0;opacity:0.9;font-size:0.9rem;">Organized cleanly into Bangla, English, Math, Science &amp; BGS with view-only protected PDFs.</p>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end;">
              <div class="year-pill-track" style="background:rgba(0,0,0,0.22);">
                <a href="/scholarship/class-5" data-link="/scholarship/class-5" class="year-pill-tab ${clsSlug === "class-5" ? "active" : ""}">Class 5</a>
                <a href="/scholarship/class-8" data-link="/scholarship/class-8" class="year-pill-tab ${clsSlug === "class-8" ? "active" : ""}">Class 8</a>
              </div>
              ${cat.has_category_subscription
                ? `<span class="badge badge-emerald">✓ Active Scholarship Subscriber</span>`
                : `<button class="btn btn-accent btn-sm" onclick="ProsnoUI.openCheckoutModal({itemType:'category_sub', itemKey:'scholarship'})">Unlock All Scholarship PDFs (${App.formatBDT(cat.subscription_price)})</button>`}
            </div>
          </div>
        </div>

        <div class="filter-toolbar">
          <div style="font-size:0.84rem;font-weight:700;color:var(--ink-700);">⚡ Quick Subject Jump (5 Subjects):</div>
          <input id="subj-filter-input" class="form-control" style="max-width:260px;padding:7px 12px;" placeholder="Filter questions by keyword..."
                 oninput="ProsnoPages.filterSubjectCards(this.value)" />
        </div>

        <div class="subject-jump-bar">
          ${sections.map((s, idx) => `
            <a href="#subj-${esc(s.slug)}" class="subject-jump-pill" onclick="event.preventDefault(); document.getElementById('subj-${esc(s.slug)}').scrollIntoView({behavior:'smooth'});">
              <span>${idx + 1}. ${esc(s.name)}</span>
              <span class="badge badge-emerald">${s.documents.length}</span>
            </a>
          `).join("")}
        </div>

        ${sections.map((s, idx) => `
          <section id="subj-${esc(s.slug)}" class="subject-section-block">
            <div class="subject-section-head">
              <h2><span class="subject-index-num">${idx + 1}</span> ${esc(s.name)}</h2>
              <span class="badge badge-slate">${s.documents.length} Paper${s.documents.length === 1 ? "" : "s"}</span>
            </div>
            ${s.documents.length ? `
              <div class="grid-2x2-split">
                ${s.documents.map(d => this._renderSubjectSplitDocCard(d, "scholarship", "Scholarship", cat.subscription_price, ci.name + " • " + s.name.split(" ")[0])).join("")}
              </div>
            ` : `
              <div class="empty-subject-card">
                <span>📄 New <strong>${esc(ci.name)} — ${esc(s.name)}</strong> question papers &amp; PDFs will appear here automatically once uploaded by Admin/Editor.</span>
              </div>
            `}
          </section>
          ${UI.renderAdSlot(`scholarship-after-${clsSlug}-${s.slug}`)}
        `).join("")}

        ${UI.renderStaffMockTestSection("scholarship", "scholarship:" + clsSlug, ci.name)}
      </div>`;
    },

    // ================= 2C. SSC & HSC 8 DEDICATED GROUP PAGES WITH PILL YEAR TABS =================
    async renderBoardExamPage(level, grpSlug, reqYear = "") {
      const params = new URLSearchParams(window.location.search);
      const boardFilter = params.get("board") || "All Boards";
      const qs = new URLSearchParams();
      if (reqYear) qs.set("year", reqYear);
      if (boardFilter && boardFilter !== "All Boards") qs.set("board", boardFilter);
      const data = await App.api(`/api/board-exam/${level}/${grpSlug}?${qs.toString()}`);

      const grp = data.group;
      const cat = data.category;
      const activeYear = data.active_year;
      const years = data.available_years;
      const sections = data.sections;
      const shortYr = (y) => String(y).slice(-2);
      const totalDocs = sections.reduce((acc, s) => acc + s.documents.length, 0);

      const groupLinks = [
        { slug: "common-subjects", label: "Common Subjects" },
        { slug: "science", label: "Science" },
        { slug: "commerce", label: "Commerce" },
        { slug: "arts", label: "Arts" },
      ];

      return `
      <div class="container" style="padding-top:18px;">
        <!-- Dark Contrasting Pill-Bar Header (ssc,hsc year.png style) -->
        <div class="year-hero-banner">
          <h1 class="level-gradient-title">${esc(data.level_label)}</h1>
          <div class="year-group-sub">${esc(grp.name)} (${esc(grp.bn)}) • ${sections.length} Dedicated Subjects</div>

          <div class="year-pill-track" role="tablist" aria-label="Select Exam Year">
            ${years.map(y => {
              const href = `/${level}/${grpSlug}/${y}${boardFilter !== "All Boards" ? "?board=" + encodeURIComponent(boardFilter) : ""}`;
              return `<a href="${href}" data-link="${href}" role="tab" aria-selected="${y === activeYear ? "true" : "false"}"
                         class="year-pill-tab ${y === activeYear ? "active" : ""}">
                        ${esc(data.level_label)} ${esc(shortYr(y))}
                      </a>`;
            }).join("")}
          </div>

          <div style="margin-top:16px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
            ${groupLinks.map(g => `
              <a href="/${level}/${g.slug}/${activeYear}" data-link="/${level}/${g.slug}/${activeYear}"
                 class="btn btn-sm ${g.slug === grpSlug ? "btn-accent" : "btn-ghost"}"
                 style="${g.slug === grpSlug ? "" : "background:rgba(255,255,255,0.1);color:#e2e8f0;border-color:rgba(255,255,255,0.16);"}">
                ${esc(g.label)}
              </a>
            `).join("")}
          </div>
        </div>

        <!-- Board Filter + Keyword Filter + Subscription CTA -->
        <div class="filter-toolbar">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <label style="font-size:0.83rem;font-weight:700;color:var(--ink-700);">🏛️ Education Board:</label>
            <select class="form-control" style="width:auto;min-width:175px;padding:7px 10px;"
                    onchange="ProsnoApp.navigate('/${level}/${grpSlug}/${activeYear}' + (this.value === 'All Boards' ? '' : '?board=' + encodeURIComponent(this.value)))">
              ${data.boards.map(b => `<option value="${esc(b)}" ${b === data.active_board ? "selected" : ""}>${esc(b)}</option>`).join("")}
            </select>
            <span class="badge badge-emerald">${esc(data.level_label)} ${esc(activeYear)} • ${totalDocs} Paper${totalDocs === 1 ? "" : "s"}</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <input id="subj-filter-input" class="form-control" style="max-width:220px;padding:7px 12px;" placeholder="Search subjects/papers..."
                   oninput="ProsnoPages.filterSubjectCards(this.value)" />
            ${cat.has_category_subscription
              ? `<span class="badge badge-emerald">✓ Active ${esc(data.level_label)} Subscriber</span>`
              : `<button class="btn btn-primary btn-sm" onclick="ProsnoUI.openCheckoutModal({itemType:'category_sub', itemKey:'${esc(cat.slug)}'})">Unlock All ${esc(data.level_label)} (${App.formatBDT(cat.subscription_price)})</button>`}
          </div>
        </div>

        <!-- Quick Subject Jump Pills -->
        <div class="subject-jump-bar">
          ${sections.map((s, idx) => `
            <a href="#subj-${esc(s.slug)}" class="subject-jump-pill" onclick="event.preventDefault(); document.getElementById('subj-${esc(s.slug)}').scrollIntoView({behavior:'smooth'});">
              <span>${idx + 1}. ${esc(s.name)}</span>
              ${s.documents.length ? `<span class="badge badge-emerald">${s.documents.length}</span>` : ""}
            </a>
          `).join("")}
        </div>

        <!-- All Exact Subject Sections in Sequence -->
        ${sections.map((s, idx) => `
          <section id="subj-${esc(s.slug)}" class="subject-section-block">
            <div class="subject-section-head">
              <h2><span class="subject-index-num">${idx + 1}</span> ${esc(s.name)}</h2>
              <span class="badge badge-slate">${esc(data.level_label)} ${esc(shortYr(activeYear))} • ${s.documents.length} Paper${s.documents.length === 1 ? "" : "s"}</span>
            </div>
            ${s.documents.length ? `
              <div class="grid-2x2-split">
                ${s.documents.map(d => this._renderSubjectSplitDocCard(d, cat.slug, cat.name, cat.subscription_price, `${data.level_label} ${shortYr(activeYear)} • ${s.name.split("(")[0].trim()}`)).join("")}
              </div>
            ` : `
              <div class="empty-subject-card">
                <span>📄 No <strong>${esc(data.level_label)} ${esc(activeYear)} — ${esc(s.name)}</strong> (${esc(data.active_board)}) papers uploaded yet. Admins &amp; Editors can publish directly into this section.</span>
              </div>
            `}
          </section>
          ${UI.renderAdSlot(`board-after-${level}-${grpSlug}-${s.slug}`)}
        `).join("")}

        ${UI.renderStaffMockTestSection(cat.slug, level + ":" + grpSlug + ":" + activeYear, grp.name)}
      </div>`;
    },

    filterSubjectCards(query) {
      const q = (query || "").trim().toLowerCase();
      document.querySelectorAll(".subject-section-block").forEach((sec) => {
        if (!q) {
          sec.style.display = "";
          sec.querySelectorAll(".split-card").forEach(c => c.style.display = "");
          return;
        }
        const headMatch = (sec.querySelector("h2")?.textContent || "").toLowerCase().includes(q);
        let anyCard = false;
        sec.querySelectorAll(".split-card").forEach(c => {
          const hit = headMatch || (c.textContent || "").toLowerCase().includes(q);
          c.style.display = hit ? "" : "none";
          if (hit) anyCard = true;
        });
        sec.style.display = (headMatch || anyCard) ? "" : "none";
      });
    },

    // ================= 2D. DEDICATED ADMISSION TEST UNIVERSITY PAGES (CAMPUS CAROUSEL + UNIT SECTIONS) =================
    async renderAdmissionUniversityPage(uniSlug) {
      const params = new URLSearchParams(window.location.search);
      const yr = params.get("year") || "";
      const qs = yr && yr !== "All" ? `?year=${encodeURIComponent(yr)}` : "";
      const data = await App.api(`/api/admission/${uniSlug}${qs}`);
      const uni = data.university;
      const slides = data.slides || [];
      const sections = data.sections || [];
      const cat = data.category;
      const totalDocs = sections.reduce((acc, s) => acc + s.documents.length, 0);

      // Schedule carousel autoplay after DOM paints
      setTimeout(() => this._initCampusCarousel(slides.length), 60);

      return `
      <div class="container" style="padding-top:18px;">
        <!-- Animated Iconic Campus Showcase Carousel -->
        <div id="campus-carousel" class="campus-carousel" onmouseenter="ProsnoPages._pauseCampusCarousel(true)" onmouseleave="ProsnoPages._pauseCampusCarousel(false)">
          <div class="campus-counter-pill" id="campus-counter">Slide 1 / ${slides.length}</div>
          ${slides.map((sl, idx) => `
            <div class="campus-slide ${idx === 0 ? "active" : ""}" data-slide="${idx}">
              <img src="${esc(sl.image_url)}" alt="${esc(sl.title)}" />
              <div class="campus-slide-overlay">
                <span class="campus-slide-badge">🏛️ ${esc(uni.short_name)} • ${esc(uni.group_name)}</span>
                <h1 class="campus-slide-title">${esc(sl.title)}</h1>
                <p class="campus-slide-caption">${esc(sl.caption)}</p>
              </div>
            </div>
          `).join("")}
          <button type="button" class="campus-nav-btn prev" aria-label="Previous slide" onclick="ProsnoPages._stepCampusSlide(-1)">‹</button>
          <button type="button" class="campus-nav-btn next" aria-label="Next slide" onclick="ProsnoPages._stepCampusSlide(1)">›</button>
          <div class="campus-dots-bar">
            ${slides.map((sl, idx) => `
              <button type="button" class="campus-dot ${idx === 0 ? "active" : ""}" title="${esc(sl.title)}"
                      aria-label="Go to slide ${idx + 1}" onclick="ProsnoPages._goCampusSlide(${idx})"></button>
            `).join("")}
          </div>
        </div>

        <!-- University Title & Session/Filter Bar -->
        <div class="filter-toolbar">
          <div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:1.1rem;color:var(--ink-900);">${esc(uni.name)}</strong>
              <span class="badge badge-emerald">${esc(uni.bn)}</span>
              <span class="badge badge-slate">${sections.length} Unit${sections.length === 1 ? "" : "s"} • ${totalDocs} Paper${totalDocs === 1 ? "" : "s"}</span>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <select class="form-control" style="width:auto;min-width:130px;padding:7px 10px;"
                    onchange="ProsnoApp.navigate('${esc(uni.route)}' + (this.value === 'All' ? '' : '?year=' + encodeURIComponent(this.value)))">
              <option value="All" ${data.active_year === "All" ? "selected" : ""}>All Sessions</option>
              ${data.years.map(y => `<option value="${esc(y)}" ${y === data.active_year ? "selected" : ""}>Session ${esc(y)}</option>`).join("")}
            </select>
            <input id="subj-filter-input" class="form-control" style="max-width:200px;padding:7px 12px;" placeholder="Filter units/papers..."
                   oninput="ProsnoPages.filterSubjectCards(this.value)" />
            ${cat.has_category_subscription
              ? `<span class="badge badge-emerald">✓ Active Admission Subscriber</span>`
              : `<button class="btn btn-primary btn-sm" onclick="ProsnoUI.openCheckoutModal({itemType:'category_sub', itemKey:'university-admission'})">Unlock All Admission (${App.formatBDT(cat.subscription_price)})</button>`}
          </div>
        </div>

        ${sections.length > 1 ? `
          <div class="subject-jump-bar">
            ${sections.map((s, idx) => `
              <a href="#subj-${esc(s.slug)}" class="subject-jump-pill" onclick="event.preventDefault(); document.getElementById('subj-${esc(s.slug)}').scrollIntoView({behavior:'smooth'});">
                <span>${idx + 1}. ${esc(s.name.split("(")[0].trim())}</span>
                ${s.documents.length ? `<span class="badge badge-emerald">${s.documents.length}</span>` : ""}
              </a>
            `).join("")}
          </div>` : ""}

        <!-- Exact Unit / Faculty / Paper Sections in Sequence -->
        <div id="questions-pdfs">
        ${sections.map((s, idx) => `
          <section id="subj-${esc(s.slug)}" class="subject-section-block">
            <div class="subject-section-head">
              <h2><span class="subject-index-num">${idx + 1}</span> ${esc(s.name)}</h2>
              <span class="badge badge-slate">${s.documents.length} Paper${s.documents.length === 1 ? "" : "s"}</span>
            </div>
            ${s.documents.length ? `
              <div class="grid-2x2-split">
                ${s.documents.map(d => this._renderSubjectSplitDocCard(d, "university-admission", "University Admission", cat.subscription_price, `${uni.short_name} • ${s.name.split("(")[0].trim()}`)).join("")}
              </div>
            ` : `
              <div class="empty-subject-card">
                <span>📄 New <strong>${esc(uni.short_name)} — ${esc(s.name)}</strong> question papers &amp; PDFs will appear here automatically once uploaded by Admin/Editor.</span>
              </div>
            `}
          </section>
          ${UI.renderAdSlot(`admission-after-${uni.slug}-${s.slug}`)}
        `).join("")}
        </div>

        ${UI.renderStaffMockTestSection("university-admission", "admission:" + uni.slug, uni.short_name)}
      </div>`;
    },

    _initCampusCarousel(total) {
      clearCampusCarousel();
      this._campusState = { idx: 0, total, paused: false };
      if (total <= 1) return;
      campusCarouselTimer = setInterval(() => {
        if (this._campusState && !this._campusState.paused) {
          this._stepCampusSlide(1);
        }
      }, 4500);
    },

    _pauseCampusCarousel(flag) {
      if (this._campusState) this._campusState.paused = flag;
    },

    _stepCampusSlide(delta) {
      if (!this._campusState || !this._campusState.total) return;
      const next = (this._campusState.idx + delta + this._campusState.total) % this._campusState.total;
      this._goCampusSlide(next);
    },

    _goCampusSlide(index) {
      if (!this._campusState) return;
      this._campusState.idx = index;
      const root = document.getElementById("campus-carousel");
      if (!root) { clearCampusCarousel(); return; }
      root.querySelectorAll(".campus-slide").forEach((el, i) => el.classList.toggle("active", i === index));
      root.querySelectorAll(".campus-dot").forEach((el, i) => el.classList.toggle("active", i === index));
      const ctr = document.getElementById("campus-counter");
      if (ctr) ctr.textContent = `Slide ${index + 1} / ${this._campusState.total}`;
    },

    // ================= 2E. 3-LEVEL TEST PAPER PAGES (LEVEL OVERVIEW / GROUP PAGE / SUBJECT 4-SECTION Q&A PAGE) =================
    async renderTestPaperRoute(parts) {
      const apiPath = "/api/test-paper/" + parts.join("/");
      const data = await App.api(apiPath);
      const cat = data.category;

      // 1. Level Overview Hub (/test-paper/ssc-test-paper or /test-paper/hsc-test-paper)
      if (data.mode === "level_overview") {
        const lvl = data.level;
        const cardImgs = {
          "common-subjects": lvl.slug === "ssc-test-paper" ? "/static/images/cards/ssc-common.png" : "/static/images/cards/hsc-common.png",
          "science": lvl.slug === "ssc-test-paper" ? "/static/images/cards/tp-ssc-sci.png" : "/static/images/cards/tp-hsc-sci.png",
          "commerce": lvl.slug === "ssc-test-paper" ? "/static/images/cards/tp-ssc-bus.png" : "/static/images/cards/hsc-bus.png",
          "arts": lvl.slug === "ssc-test-paper" ? "/static/images/cards/ssc-hum.png" : "/static/images/cards/tp-hsc-hum.png",
        };
        return `
        <div class="container" style="padding-top:18px;">
          <div class="panel" style="background:linear-gradient(135deg,#022c22,#065f46);color:#fff;border:none;margin-bottom:16px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;">
              <div>
                <span class="badge badge-amber">${esc(lvl.bn)} • Top ${lvl.level_code === "SSC" ? "Schools" : "Colleges"}</span>
                <h1 style="margin:6px 0 6px;font-size:clamp(1.45rem,3.2vw,2.05rem);">${esc(lvl.name)} Hub</h1>
                <p style="margin:0;opacity:0.9;font-size:0.9rem;">Select your group below to explore subject-wise Creative Questions, MCQs &amp; Verified Answers from top ${lvl.level_code === "SSC" ? "schools" : "colleges"} across Bangladesh.</p>
              </div>
              <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end;">
                <div class="year-pill-track" style="background:rgba(0,0,0,0.22);">
                  <a href="/test-paper/ssc-test-paper" data-link="/test-paper/ssc-test-paper" class="year-pill-tab ${lvl.slug === "ssc-test-paper" ? "active" : ""}">SSC Test Paper</a>
                  <a href="/test-paper/hsc-test-paper" data-link="/test-paper/hsc-test-paper" class="year-pill-tab ${lvl.slug === "hsc-test-paper" ? "active" : ""}">HSC Terst Paper</a>
                </div>
                ${cat.has_category_subscription
                  ? `<span class="badge badge-emerald">✓ Active ${esc(lvl.level_code)} Subscriber</span>`
                  : `<button class="btn btn-accent btn-sm" onclick="ProsnoUI.openCheckoutModal({itemType:'category_sub', itemKey:'${esc(cat.slug)}'})">Unlock All ${esc(lvl.name)} (${App.formatBDT(cat.subscription_price)})</button>`}
              </div>
            </div>
          </div>

          <section class="content-section">
            <div class="section-header">
              <div>
                <h2 class="section-title">📂 Select Group (4 Dedicated Groups)</h2>
                <p class="section-subtitle">Click any group card to open all subject pages with Creative Questions, MCQ &amp; Answers</p>
              </div>
            </div>
            <div class="grid-2x2-split">
              ${data.groups.map(g => `
                <a href="${esc(g.route)}" data-link="${esc(g.route)}" class="split-card">
                  <div class="split-card-thumb">
                    <img src="${esc(cardImgs[g.slug])}" alt="${esc(g.name)}" />
                    <span class="split-thumb-tag">${g.subject_count} Subjects</span>
                  </div>
                  <div class="split-card-content">
                    <div class="split-card-top">
                      <span class="badge badge-emerald">${esc(lvl.name)}</span>
                      <span class="badge badge-slate">${g.paper_count} Paper${g.paper_count === 1 ? "" : "s"}</span>
                    </div>
                    <h3 class="split-card-title">${esc(g.name)}</h3>
                    <ul class="split-bullets">
                      <li><span class="chk">✓</span><span>${esc(g.subjects_preview.join(", "))}${g.subject_count > 4 ? "..." : ""}</span></li>
                      <li><span class="chk">✓</span><span>Creative Questions, MCQ &amp; Verified Answers</span></li>
                    </ul>
                    <div class="split-card-action">
                      <span class="btn-view-details">View Details →</span>
                    </div>
                  </div>
                </a>
              `).join("")}
            </div>
          </section>

          ${UI.renderAdSlot("category-after-header")}

          <section class="content-section">
            <div class="section-header">
              <div>
                <h2 class="section-title">🏫 Recently Uploaded ${esc(lvl.name)}s</h2>
                <p class="section-subtitle">Latest test exam papers across prominent ${lvl.level_code === "SSC" ? "schools" : "colleges"} in Bangladesh</p>
              </div>
              <span class="badge badge-slate">${data.recent_documents.length} Recent Papers</span>
            </div>
            ${data.recent_documents.length ? `
              <div class="grid-2x2-split">
                ${data.recent_documents.map(d => this._renderSubjectSplitDocCard(d, cat.slug, cat.name, cat.subscription_price, `${d.institution || lvl.name}`)).join("")}
              </div>
            ` : `<div class="empty-subject-card">No test papers uploaded yet for ${esc(lvl.name)}.</div>`}
          </section>

          ${UI.renderAdSlot("category-after-questions")}
          ${UI.renderStaffMockTestSection(cat.slug, "test-paper:" + lvl.slug, lvl.name)}
        </div>`;
      }

      // 2. Group Page (/test-paper/<level>/<group>)
      if (data.mode === "group_overview") {
        const lvl = data.level;
        const grp = data.group;
        return `
        <div class="container" style="padding-top:18px;">
          <div class="panel" style="background:linear-gradient(135deg,#0f172a,#065f46);color:#fff;border:none;margin-bottom:16px;">
            <div class="tp-breadcrumb">
              <a href="${esc(lvl.route)}" data-link="${esc(lvl.route)}">${esc(lvl.name)}</a>
              <span>›</span>
              <span>${esc(grp.name)}</span>
            </div>
            <h1 style="margin:4px 0 6px;font-size:clamp(1.4rem,3vw,2rem);">${esc(lvl.name)} — ${esc(grp.name)}</h1>
            <p style="margin:0;opacity:0.9;font-size:0.88rem;">${esc(grp.bn)} • Choose any of the ${data.subjects.length} dedicated subject pages below.</p>
          </div>

          <section class="content-section">
            <div class="section-header">
              <h2 class="section-title">📚 Dedicated Subject Pages (${data.subjects.length} Subjects)</h2>
            </div>
            <div class="grid-auto">
              ${data.subjects.map((s, idx) => `
                <a href="${esc(s.route)}" data-link="${esc(s.route)}" class="panel" style="display:flex;align-items:center;justify-content:space-between;gap:10px;transition:transform 0.16s,border-color 0.16s;" onmouseover="this.style.borderColor='#059669'" onmouseout="this.style.borderColor='var(--border)'">
                  <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                    <span class="subject-index-num">${idx + 1}</span>
                    <div style="min-width:0;">
                      <strong style="display:block;font-size:0.94rem;">${esc(s.name)}</strong>
                      <small style="color:var(--ink-500);">CQ • MCQ • CQ(Ans) • MCQ(Ans)</small>
                    </div>
                  </div>
                  <span class="badge badge-emerald">${s.paper_count} →</span>
                </a>
              `).join("")}
            </div>
          </section>

          ${UI.renderAdSlot("category-after-header")}

          <section class="content-section">
            <div class="section-header">
              <h2 class="section-title">📄 Recent ${esc(grp.name)} Test Papers</h2>
            </div>
            ${data.recent_documents.length ? `
              <div class="grid-2x2-split">
                ${data.recent_documents.map(d => this._renderSubjectSplitDocCard(d, cat.slug, cat.name, cat.subscription_price, d.institution || grp.name)).join("")}
              </div>
            ` : `<div class="empty-subject-card">Upload a test paper under ${esc(lvl.name)} → ${esc(grp.name)} to display it here automatically.</div>`}
          </section>

          ${UI.renderAdSlot("category-after-questions")}
          ${UI.renderStaffMockTestSection(cat.slug, "test-paper:" + lvl.slug + "/" + grp.slug, grp.name)}
        </div>`;
      }

      // 3. Dedicated Subject Page (/test-paper/<level>/<group>/<subject>) with Top Banner + Exact 4 Q&A Sections!
      const lvl = data.level;
      const grp = data.group;
      const subj = data.subject;
      const qaSecs = data.qa_sections || [];

      return `
      <div class="container" style="padding-top:18px;">
        <!-- Dedicated Subject Top Banner / Image Section -->
        <div class="tp-subject-banner">
          <img src="${esc(subj.banner_url)}" alt="${esc(subj.name)}" />
          <div class="tp-subject-banner-overlay">
            <div class="tp-breadcrumb">
              <a href="${esc(lvl.route)}" data-link="${esc(lvl.route)}">${esc(lvl.name)}</a>
              <span>›</span>
              <a href="${esc(grp.route)}" data-link="${esc(grp.route)}">${esc(grp.name)}</a>
              <span>›</span>
              <span>${esc(subj.name)}</span>
            </div>
            <h1 style="margin:0;font-size:clamp(1.35rem,3vw,2.05rem);font-weight:900;">${esc(subj.name)}</h1>
          </div>
        </div>

        <!-- Quick 4-Section Jump Links + Filter -->
        <div class="filter-toolbar">
          <div class="subject-jump-bar" style="margin-bottom:0;">
            ${qaSecs.map((sec, idx) => `
              <a href="#sec-${esc(sec.slug)}" class="subject-jump-pill" onclick="event.preventDefault(); document.getElementById('sec-${esc(sec.slug)}').scrollIntoView({behavior:'smooth'});">
                <span>${idx + 1}. ${esc(sec.name)}</span>
                <span class="badge badge-emerald">${sec.documents.length}</span>
              </a>
            `).join("")}
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <input id="subj-filter-input" class="form-control" style="max-width:200px;padding:7px 12px;" placeholder="Filter by school/year..."
                   oninput="ProsnoPages.filterSubjectCards(this.value)" />
            ${cat.has_category_subscription
              ? `<span class="badge badge-emerald">✓ Active Subscriber</span>`
              : `<button class="btn btn-primary btn-sm" onclick="ProsnoUI.openCheckoutModal({itemType:'category_sub', itemKey:'${esc(cat.slug)}'})">Unlock All (${App.formatBDT(cat.subscription_price)})</button>`}
          </div>
        </div>

        <!-- Exact 4 Question & Answer Sections in Sequence -->
        <div id="questions-pdfs">
        ${qaSecs.map((sec, idx) => `
          <section id="sec-${esc(sec.slug)}" class="subject-section-block">
            <div class="subject-section-head">
              <h2><span class="subject-index-num">${idx + 1}</span> ${esc(sec.name)}</h2>
              <span class="badge badge-slate">${sec.documents.length} Paper${sec.documents.length === 1 ? "" : "s"}</span>
            </div>
            ${sec.documents.length ? `
              <div class="grid-2x2-split">
                ${sec.documents.map(d => this._renderSubjectSplitDocCard(d, cat.slug, cat.name, cat.subscription_price, `${sec.name} • ${d.institution || "Top School"}`)).join("")}
              </div>
            ` : `
              <div class="empty-subject-card">
                <span>📄 New <strong>${esc(subj.name)} — ${esc(sec.name)}</strong> PDFs uploaded by Admin/Editor will automatically appear here.</span>
              </div>
            `}
          </section>
          ${UI.renderAdSlot(`tp-after-${lvl.slug}-${subj.slug}-${sec.slug}`)}
        `).join("")}
        </div>

        ${UI.renderStaffMockTestSection(cat.slug, "test-paper:" + lvl.slug + "/" + grp.slug + "/" + subj.slug, subj.name)}
      </div>`;
    },

    // ================= 2F. DEDICATED GOVT. JOB MULTI-LEVEL SUB-PAGES (144 BCS / BANK / TEACHER PAGES) =================
    async renderGovtJobSubPage(pageKey) {
      const data = await App.api(`/api/govt-job-page/${pageKey}`);
      const pg = data.page;
      const cat = data.category;
      const docs = data.documents || [];

      return `
      <div class="container" style="padding-top:18px;">
        <!-- Dedicated Top Banner / Image Section -->
        <div class="tp-subject-banner">
          <img src="${esc(pg.banner_url)}" alt="${esc(pg.title)}" />
          <div class="tp-subject-banner-overlay">
            <div class="tp-breadcrumb">
              ${(pg.breadcrumbs || []).map((b, i, arr) => {
                const sep = i < arr.length - 1 ? `<span>›</span>` : "";
                return (b.url && i < arr.length - 1)
                  ? `<a href="${esc(b.url)}" data-link="${esc(b.url)}">${esc(b.label)}</a>${sep}`
                  : `<span>${esc(b.label)}</span>${sep}`;
              }).join("")}
            </div>
            <h1 style="margin:0;font-size:clamp(1.3rem,3vw,1.95rem);font-weight:900;">${esc(pg.title)}</h1>
          </div>
        </div>

        <!-- Quick Search / Filter Bar + Category Subscription CTA -->
        <div class="filter-toolbar">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span class="badge badge-emerald">${esc(cat.name)}</span>
            <span class="badge badge-slate">${docs.length} Paper${docs.length === 1 ? "" : "s"} Available</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <input id="subj-filter-input" class="form-control" style="max-width:230px;padding:7px 12px;" placeholder="Filter by batch, year, bank..."
                   oninput="ProsnoPages.filterSubjectCards(this.value)" />
            ${cat.has_category_subscription
              ? `<span class="badge badge-emerald">✓ Active ${esc(cat.name)} Subscriber</span>`
              : `<button class="btn btn-primary btn-sm" onclick="ProsnoUI.openCheckoutModal({itemType:'category_sub', itemKey:'${esc(cat.slug)}'})">Unlock All ${esc(cat.name)} (${App.formatBDT(cat.subscription_price)})</button>`}
          </div>
        </div>

        <!-- 1 Dedicated Content Section -->
        <section id="questions-pdfs" class="subject-section-block">
          <div class="subject-section-head">
            <h2><span class="subject-index-num">📄</span> ${esc(pg.section_title)}</h2>
            <span class="badge badge-slate">View-Only Protected PDFs</span>
          </div>
          ${docs.length ? `
            <div class="grid-2x2-split">
              ${docs.map(d => this._renderSubjectSplitDocCard(d, cat.slug, cat.name, cat.subscription_price, d.institution || d.subject || cat.name)).join("")}
            </div>
          ` : `
            <div class="empty-subject-card">
              <span>📄 New <strong>${esc(pg.title)}</strong> question papers &amp; PDFs uploaded by Admin/Editor will appear here automatically.</span>
            </div>
          `}
        </section>

        ${UI.renderAdSlot("category-after-questions")}
        ${UI.renderStaffMockTestSection(cat.slug, "govt-job:" + pg.page_key, pg.title)}
      </div>`;
    },

    // ================= 3. OTHERS -> COURSES LIST (COURSE 1 - COURSE 10) & RICH COURSE DETAIL =================
    async renderCoursesList() {
      const data = await App.api("/api/courses");
      const courses = data.courses || [];
      return `
      <div class="container" style="padding-top:18px;">
        <!-- Top Banner / Image Section -->
        <div class="course-hero-dark" style="padding:26px 24px;">
          <div class="tp-breadcrumb" style="margin-bottom:8px;">
            <a href="/" data-link="/">Home</a>
            <span>›</span>
            <span>Others</span>
            <span>›</span>
            <span>Courses</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:14px;">
            <div style="max-width:680px;">
              <span class="badge badge-amber">🎓 ${courses.length} Career &amp; Job Preparation Courses</span>
              <h1 style="margin:8px 0 6px;font-size:clamp(1.45rem,3.4vw,2.15rem);">prosnobd Skill &amp; Career Courses</h1>
              <p style="margin:0;color:#cbd5e1;font-size:0.9rem;">
                Interactive video lessons, live problem-solving classes, view-only PDF handbooks, and verified certificates. Click <strong>Learn More</strong> on any course to view its full syllabus and enroll.
              </p>
            </div>
            <input id="course-filter-input" class="form-control" style="max-width:250px;background:rgba(255,255,255,0.95);"
                   placeholder="Search courses..." oninput="ProsnoPages.filterCourseCards(this.value)" />
          </div>
        </div>

        <!-- 10 Editable Course Sections (Horizontal Split-Card Layout matching courses.png) -->
        <div id="courses-grid-wrap" class="grid-2x2-split">
          ${courses.map((c, idx) => {
            const feats = (c.features && c.features.length)
              ? c.features.slice(0, 3)
              : ["Live & Recorded Classes", "Weekly Model Tests & Solution Sheets", "Verified Completion Certificate"];
            return `
            <a href="/others/courses/${esc(c.slug)}" data-link="/others/courses/${esc(c.slug)}" class="split-card course-split-item">
              <div class="split-card-thumb">
                <img src="${esc(c.photocard_image)}" alt="${esc(c.title)}" loading="lazy" />
                <span class="split-thumb-tag">${c.is_enrolled ? "✓ ENROLLED" : App.formatBDT(c.price)}</span>
              </div>
              <div class="split-card-content">
                <div class="split-card-top">
                  <span class="badge badge-emerald">${esc(c.badge || "Online Batch")}</span>
                  <span class="badge badge-slate">Course ${idx + 1} • ${esc(c.duration)}</span>
                </div>
                <h2 class="split-card-title">${esc(c.title)}</h2>
                <ul class="split-bullets">
                  ${feats.map(f => `<li><span class="chk">✓</span><span>${esc(f)}</span></li>`).join("")}
                </ul>
                <div class="split-card-action">
                  <span class="btn-view-details">${c.is_enrolled ? "Continue Course →" : "Learn More →"}</span>
                </div>
              </div>
            </a>`;
          }).join("")}
        </div>

        ${UI.renderAdSlot("courses-after-grid")}
      </div>`;
    },

    filterCourseCards(q) {
      const term = (q || "").trim().toLowerCase();
      document.querySelectorAll(".course-split-item").forEach(el => {
        el.style.display = (!term || (el.textContent || "").toLowerCase().includes(term)) ? "" : "none";
      });
    },

    async renderCourseDetail(slug) {
      const data = await App.api(`/api/courses/${slug}`);
      const c = data.course;
      const site = App.state.site || {};
      const pct = Math.round((c.completed_lessons.length / Math.max(1, c.syllabus.length)) * 100);
      const outcomes = (c.outcomes && c.outcomes.length) ? c.outcomes : [
        "Master core practical skills with real-world Bangladeshi job & exam projects",
        "Solve full past questions and timed model tests with step-by-step guidance",
        "Earn a verifiable prosnobd Digital Certificate upon completing all lessons",
      ];
      const faqs = (c.faqs && c.faqs.length) ? c.faqs : [
        { q: "কোর্সটি কতদিন অ্যাক্সেস করতে পারব?", a: `ভর্তির তারিখ থেকে ${c.validity_label || "1 year"} পর্যন্ত সম্পূর্ণ কোর্স ও পিডিএফ অ্যাক্সেস থাকবে।` },
        { q: "পেমেন্ট করার পর কীভাবে ক্লাস শুরু করব?", a: "বিকাশ, নগদ, রকেট বা কার্ডে পেমেন্ট ভেরিফাই হওয়ার সাথে সাথেই এই কোর্স পেজে সব ভিডিও ও রিসোর্স আনলক হয়ে যাবে।" },
        { q: "কোর্স শেষে কি সার্টিফিকেট পাব?", a: "হ্যাঁ, সব লেসন সম্পন্ন করলে অটোমেটিক ভেরিফায়েবল প্রোফাইল সার্টিফিকেট (Verify Certificate পোর্টালে যাচাইযোগ্য) আনলক হবে।" },
      ];
      const reqs = (c.requirements && c.requirements.length) ? c.requirements : [
        "Stable internet connection (Wi-Fi or Mobile Data)",
        "Smartphone, Tablet, Laptop, or Desktop Browser",
      ];
      const thumbSet = [
        c.photocard_image,
        "/static/images/cards/course-ai.png",
        "/static/images/cards/course-python.png",
        "/static/images/cards/course-office.png",
      ];

      return `
      <div class="container" style="padding-top:18px;">
        <!-- 1. DARK HERO SECTION (video_1.mp4 style) -->
        <div class="course-hero-dark">
          <div class="tp-breadcrumb" style="margin-bottom:10px;">
            <a href="/" data-link="/">Home</a><span>›</span>
            <a href="/others/courses" data-link="/others/courses">Courses</a><span>›</span>
            <span>${esc(c.title)}</span>
          </div>
          <div class="course-hero-grid">
            <div>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px;">
                <span class="badge badge-amber">${esc(c.badge || "Online Batch")}</span>
                <span class="badge badge-emerald">⭐ ${c.rating || 4.9} (${c.review_count || 120}+ Reviews)</span>
                <span class="badge badge-slate">${esc(c.level)} • ${esc(c.duration)}</span>
              </div>
              <h1 style="margin:0 0 10px;font-size:clamp(1.45rem,3.3vw,2.2rem);line-height:1.25;">${esc(c.title)}</h1>
              <p style="margin:0 0 14px;color:#cbd5e1;font-size:0.94rem;line-height:1.65;">${esc(c.description)}</p>
              <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:0.84rem;color:#a7f3d0;font-weight:600;">
                <span>👨‍🏫 ${esc(c.instructor)}</span>
                <span>👥 ${(c.enrolled_count || 350).toLocaleString()} Students</span>
                <span>🔒 View-Only PDF Handbook</span>
              </div>
            </div>

            <!-- Right: Featured Preview Video Player + Clickable Thumbnail Strip -->
            <div>
              ${(() => {
                const previewLesson = (c.syllabus || []).find(m => m.is_preview);
                const heroPlayAction = c.is_enrolled
                  ? `ProsnoUI.openPrivateVideoModal('${esc(c.slug)}', ${(c.syllabus[0] && c.syllabus[0].id) || 1})`
                  : (previewLesson
                      ? `ProsnoUI.openPrivateVideoModal('${esc(c.slug)}', ${previewLesson.id})`
                      : `ProsnoPages.openCoursePreviewVideo('${esc(c.title)}')`);
                return `
              <div class="course-preview-box" onclick="${heroPlayAction}">
                <img id="course-hero-preview-img" src="${esc(c.photocard_image)}" alt="${esc(c.title)}" />
                <div class="course-preview-play">
                  <div class="course-preview-play-circle">▶</div>
                  <span style="background:rgba(2,6,23,0.78);padding:4px 12px;border-radius:999px;font-size:0.78rem;font-weight:700;">
                    ${c.is_enrolled ? "Play Lesson 1 (Unlocked)" : (previewLesson ? "Watch Free Preview Lesson" : "Watch Course Preview Video")}
                  </span>
                </div>
              </div>`;
              })()}
              <div class="course-thumb-strip">
                ${thumbSet.map((img, i) => `
                  <button type="button" class="course-thumb-item ${i === 0 ? "active" : ""}"
                          onclick="document.getElementById('course-hero-preview-img').src='${esc(img)}'; document.querySelectorAll('.course-thumb-item').forEach(b=>b.classList.remove('active')); this.classList.add('active');">
                    <img src="${esc(img)}" alt="Preview ${i + 1}" />
                  </button>
                `).join("")}
              </div>
            </div>
          </div>
        </div>

        <!-- 2. TWO-COLUMN MAIN CONTENT + STICKY RIGHT SIDEBAR -->
        <div class="course-detail-layout">
          <!-- LEFT MAIN CONTENT -->
          <div style="min-width:0;">
            <!-- Sticky Horizontal Tab Navigation -->
            <div class="course-sticky-tabs" role="navigation" aria-label="Course Sections">
              <button type="button" class="course-tab-link active" onclick="ProsnoPages.scrollCourseSec('cd-instructors', this)">Course instructors</button>
              <button type="button" class="course-tab-link" onclick="ProsnoPages.scrollCourseSec('cd-layout', this)">How the course is laid out</button>
              <button type="button" class="course-tab-link" onclick="ProsnoPages.scrollCourseSec('cd-learn', this)">What you will learn</button>
              <button type="button" class="course-tab-link" onclick="ProsnoPages.scrollCourseSec('cd-details', this)">Course details</button>
              <button type="button" class="course-tab-link" onclick="ProsnoPages.scrollCourseSec('cd-content', this)">Content preview</button>
              <button type="button" class="course-tab-link" onclick="ProsnoPages.scrollCourseSec('cd-cert', this)">Course certificate</button>
              <button type="button" class="course-tab-link" onclick="ProsnoPages.scrollCourseSec('cd-req', this)">Requirements</button>
              <button type="button" class="course-tab-link" onclick="ProsnoPages.scrollCourseSec('cd-pay', this)">Payment process</button>
              <button type="button" class="course-tab-link" onclick="ProsnoPages.scrollCourseSec('cd-faq', this)">FAQs</button>
            </div>

            <!-- Section 1: Course Instructors -->
            <section id="cd-instructors" class="panel" style="margin-bottom:10px;">
              <h2 style="margin:0 0 12px;font-size:1.15rem;">👨‍🏫 Course instructors</h2>
              <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap;">
                <div style="width:62px;height:62px;border-radius:50%;background:linear-gradient(135deg,#047857,#0f766e);color:#fff;font-weight:900;font-size:1.35rem;display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                  ${esc((c.instructor || "P").slice(0, 1).toUpperCase())}
                </div>
                <div>
                  <strong style="font-size:1.02rem;display:block;">${esc(c.instructor)}</strong>
                  <div style="font-size:0.86rem;color:var(--brand-700);font-weight:700;">${esc(c.instructor_role || "Lead Instructor")}</div>
                  <div style="font-size:0.82rem;color:var(--ink-500);">${esc(c.instructor_org || "prosnobd Academy")}</div>
                </div>
              </div>
            </section>
            ${UI.renderAdSlot("course-after-instructors")}

            <!-- Section 2: How the course is laid out (2x2 grid) -->
            <section id="cd-layout" class="panel" style="margin-bottom:10px;">
              <h2 style="margin:0 0 12px;font-size:1.15rem;">🧭 How the course is laid out</h2>
              <div class="course-layout-grid">
                <div class="course-layout-card">
                  <span style="font-size:1.5rem;">🎬</span>
                  <div><strong>${c.video_count || 32}+ Recorded HD Lessons</strong><p style="margin:3px 0 0;font-size:0.82rem;color:var(--ink-500);">Structured step-by-step modules streamed via signed private embeds.</p></div>
                </div>
                <div class="course-layout-card">
                  <span style="font-size:1.5rem;">📝</span>
                  <div><strong>${c.quiz_count || 12} Chapter Quizzes &amp; Model Tests</strong><p style="margin:3px 0 0;font-size:0.82rem;color:var(--ink-500);">Instant auto-scoring with detailed Bangla &amp; English explanations.</p></div>
                </div>
                <div class="course-layout-card">
                  <span style="font-size:1.5rem;">🔴</span>
                  <div><strong>${c.live_classes || 8} Live Problem-Solving Classes</strong><p style="margin:3px 0 0;font-size:0.82rem;color:var(--ink-500);">Direct Q&amp;A sessions with instructors to clear doubts every week.</p></div>
                </div>
                <div class="course-layout-card">
                  <span style="font-size:1.5rem;">📘</span>
                  <div><strong>Protected View-Only PDF Handbook</strong><p style="margin:3px 0 0;font-size:0.82rem;color:var(--ink-500);">Read lecture sheets &amp; solved notes securely inside the browser viewer.</p></div>
                </div>
              </div>
            </section>
            ${UI.renderAdSlot("course-after-layout")}

            <!-- Section 3: What you will learn -->
            <section id="cd-learn" class="panel" style="margin-bottom:10px;">
              <h2 style="margin:0 0 12px;font-size:1.15rem;">🎯 What you will learn by doing the course</h2>
              <div style="border:1px solid var(--border);border-radius:12px;padding:14px;background:#f8fafc;">
                <ul class="split-bullets" style="gap:9px;font-size:0.88rem;">
                  ${outcomes.map(o => `<li><span class="chk">✓</span><span>${esc(o)}</span></li>`).join("")}
                </ul>
              </div>
            </section>
            ${UI.renderAdSlot("course-after-learn")}

            <!-- Section 4: Course details accordion -->
            <section id="cd-details" class="panel course-accordion" style="margin-bottom:10px;">
              <h2 style="margin:0 0 12px;font-size:1.15rem;">📋 Course details</h2>
              <details open><summary>Course Overview</summary><div class="acc-body">${esc(c.description)}</div></details>
              <details><summary>Who is this course for &amp; Prerequisites?</summary><div class="acc-body">Designed for Bangladeshi students and job seekers aiming to build practical career skills and exam readiness. No prior advanced background required.</div></details>
              <details><summary>Expected Learning Outcomes</summary><div class="acc-body">${outcomes.map(o => `• ${esc(o)}`).join("<br/>")}</div></details>
              <details><summary>Instructor Bio &amp; Mentorship</summary><div class="acc-body">${esc(c.instructor)} (${esc(c.instructor_role || "Senior Instructor")}, ${esc(c.instructor_org || "prosnobd Academy")}) brings real-world mentoring and structured problem-solving walkthroughs.</div></details>
              <details><summary>Final Words &amp; Support</summary><div class="acc-body">Once enrolled, you are redirected straight back here with every video lesson and view-only PDF handbook unlocked immediately.</div></details>
            </section>
            ${UI.renderAdSlot("course-after-details")}

            <!-- Section 5: Content preview (Expandable chapters + Unlocked Lessons + See more / আরও দেখুন) -->
            <section id="cd-content" class="panel course-accordion" style="margin-bottom:10px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
                <h2 style="margin:0;font-size:1.15rem;">🎬 Content preview &amp; Course Lessons</h2>
                ${c.is_enrolled ? `<span class="badge badge-emerald">✓ Full Access Unlocked (${pct}%)</span>` : `<span class="badge badge-slate">Private Signed Embeds</span>`}
              </div>
              <div id="course-modules-list">
                ${c.syllabus.map((m, idx) => {
                  const done = c.completed_lessons.includes(m.id);
                  const hiddenAttr = idx >= 3 ? `data-extra-mod="1" style="display:none;"` : "";
                  return `
                  <details ${idx === 0 ? "open" : ""} ${hiddenAttr}>
                    <summary>
                      <span>${done ? "✅" : "🎬"} Module ${idx + 1}: ${esc(m.title)}</span>
                      <span class="badge badge-slate" style="margin-left:auto;margin-right:8px;">${esc(m.duration)}</span>
                    </summary>
                    <div class="acc-body" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                      <span>${esc(m.description || "Private signed video lesson with view-only handbook notes.")}</span>
                      ${c.is_enrolled ? `
                        <button class="btn btn-primary btn-sm" onclick="ProsnoUI.openPrivateVideoModal('${esc(c.slug)}', ${m.id})">▶ Watch Lesson</button>
                      ` : (m.is_preview ? `
                        <button class="btn btn-primary btn-sm" onclick="ProsnoUI.openPrivateVideoModal('${esc(c.slug)}', ${m.id})">▶ Free Preview</button>
                      ` : `<button class="btn btn-outline btn-sm" onclick="ProsnoPages.openCourseEnrollForm('${esc(c.slug)}', '${esc(c.title)}')">🔒 Enroll to Unlock</button>`)}
                    </div>
                  </details>`;
                }).join("")}
              </div>
              ${c.syllabus.length > 3 ? `
                <button type="button" class="btn btn-ghost btn-sm" style="margin-top:6px;"
                        onclick="document.querySelectorAll('[data-extra-mod]').forEach(el=>el.style.display=el.style.display==='none'?'block':'none'); this.textContent=this.textContent.includes('আরও')?'Show less':'See more / আরও দেখুন';">
                  See more / আরও দেখুন
                </button>` : ""}
            </section>
            ${UI.renderAdSlot("course-after-content")}

            <!-- Section 6: Course certificate -->
            <section id="cd-cert" class="panel" style="margin-bottom:10px;">
              <h2 style="margin:0 0 12px;font-size:1.15rem;">🏆 Course certificate</h2>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;align-items:center;">
                <ul class="split-bullets" style="font-size:0.86rem;gap:8px;">
                  <li><span class="chk">✓</span><span>Add directly to your CV &amp; LinkedIn profile</span></li>
                  <li><span class="chk">✓</span><span>Unique Certificate ID verifiable on Prosnobd Verify Certificate portal</span></li>
                  <li><span class="chk">✓</span><span>Auto-issued when all course modules are marked complete</span></li>
                </ul>
                <div class="cert-preview-card">
                  <div style="font-size:0.72rem;letter-spacing:0.12em;color:#fbbf24;font-weight:800;">PROSNOBD OFFICIAL CERTIFICATE</div>
                  <div style="font-size:1rem;font-weight:900;margin:6px 0;">${esc(c.title)}</div>
                  <div style="font-size:0.76rem;color:#cbd5e1;">Awarded to Enrolled Graduate • Verified Digital Credential</div>
                  ${c.certificate_earned ? `<div class="badge badge-amber" style="margin-top:8px;">🎉 Earned by You!</div>` : ""}
                </div>
              </div>
            </section>
            ${UI.renderAdSlot("course-after-cert")}

            <!-- Section 7: Requirements -->
            <section id="cd-req" class="panel" style="margin-bottom:10px;">
              <h2 style="margin:0 0 10px;font-size:1.15rem;">💻 Course requirements</h2>
              <ul class="split-bullets" style="font-size:0.86rem;gap:7px;">
                ${reqs.map(r => `<li><span class="chk">✓</span><span>${esc(r)}</span></li>`).join("")}
              </ul>
            </section>
            ${UI.renderAdSlot("course-after-req")}

            <!-- Section 8: Payment process -->
            <section id="cd-pay" class="panel" style="margin-bottom:10px;">
              <h2 style="margin:0 0 8px;font-size:1.15rem;">💳 Payment process</h2>
              <p style="margin:0 0 10px;font-size:0.86rem;color:var(--ink-600);">
                Click <strong>Enroll</strong> → fill your student details → pay securely via <strong>bKash, Nagad, Rocket, or Card</strong>. Access unlocks instantly and redirects you straight back to this course page.
              </p>
              <button type="button" class="btn btn-outline btn-sm" onclick="ProsnoPages.openPaymentWalkthroughModal()">▶ Watch Payment Process Guide</button>
            </section>
            ${UI.renderAdSlot("course-after-pay")}

            <!-- Section 9: FAQs -->
            <section id="cd-faq" class="panel course-accordion" style="margin-bottom:10px;">
              <h2 style="margin:0 0 12px;font-size:1.15rem;">❓ Frequently Asked Questions</h2>
              ${faqs.map((f, idx) => `
                <details ${idx === 0 ? "open" : ""} ${idx >= 2 ? 'data-extra-faq="1" style="display:none;"' : ""}>
                  <summary>${esc(f.q)}</summary>
                  <div class="acc-body">${esc(f.a)}</div>
                </details>
              `).join("")}
              ${faqs.length > 2 ? `
                <button type="button" class="btn btn-ghost btn-sm" style="margin-top:6px;"
                        onclick="document.querySelectorAll('[data-extra-faq]').forEach(el=>el.style.display=el.style.display==='none'?'block':'none'); this.textContent=this.textContent==='See all'?'Show fewer':'See all';">
                  See all
                </button>` : ""}
            </section>
          </div>

          <!-- RIGHT STICKY SIDEBAR CARD -->
          <aside class="course-sticky-sidebar">
            <div class="panel" style="border:2px solid #a7f3d0;">
              ${c.is_enrolled ? `
                <span class="badge badge-emerald" style="margin-bottom:8px;">✓ Active Enrollment</span>
                <div style="font-size:0.9rem;font-weight:800;color:var(--brand-800);margin-bottom:6px;">Progress: ${pct}% Complete</div>
                <div style="height:8px;background:#d1fae5;border-radius:99px;overflow:hidden;margin-bottom:12px;">
                  <div style="width:${pct}%;height:100%;background:#059669;"></div>
                </div>
                <button class="btn btn-primary btn-block" style="margin-bottom:8px;" onclick="ProsnoUI.openPrivateVideoModal('${esc(c.slug)}', ${(c.syllabus[0] && c.syllabus[0].id) || 1})">
                  ▶ Continue Video Lessons
                </button>
                <button class="btn btn-outline btn-block btn-sm" onclick="ProsnoUI.openProtectedPDF({courseSlug:'${esc(c.slug)}'})">
                  📖 Open View-Only Handbook PDF
                </button>
              ` : `
                <div style="display:flex;align-items:baseline;justify-content:space-between;margin-bottom:10px;">
                  <span style="font-size:0.82rem;color:var(--ink-500);font-weight:700;">Course Fee</span>
                  <strong style="font-size:1.75rem;color:var(--brand-700);">${App.formatBDT(c.price)}</strong>
                </div>
                <button class="btn btn-primary btn-block" style="padding:12px;font-size:0.98rem;" onclick="ProsnoPages.openCourseEnrollForm('${esc(c.slug)}', '${esc(c.title)}')">
                  Enroll Now →
                </button>
              `}

              <hr style="border:none;border-top:1px solid var(--border);margin:14px 0;" />
              <strong style="font-size:0.92rem;color:var(--ink-900);">এই কোর্সে যা থাকছে</strong>
              <ul class="course-include-list">
                <li><span>👥</span><span><strong>${(c.enrolled_count || 350).toLocaleString()}+</strong> Students Enrolled</span></li>
                <li><span>🎬</span><span><strong>${c.video_count || 32}</strong> HD Recorded Video Lessons</span></li>
                <li><span>📝</span><span><strong>${c.quiz_count || 12}</strong> Quizzes &amp; Model Tests</span></li>
                <li><span>🔴</span><span><strong>${c.live_classes || 8}</strong> Live Problem-Solving Classes</span></li>
                <li><span>📘</span><span>View-Only PDF Lecture Sheets &amp; Assignments</span></li>
                <li><span>⏱️</span><span>Access Validity: <strong>${esc(c.validity_label || "1 year")}</strong></span></li>
              </ul>
            </div>

            <!-- Support / Helpline Strip -->
            <div class="panel" style="background:#f8fafc;padding:12px 14px;font-size:0.83rem;">
              <div style="font-weight:800;color:var(--ink-900);margin-bottom:3px;">📞 Need Help with Enrollment?</div>
              <div style="color:var(--ink-600);">Call Helpline: <strong style="color:var(--brand-700);">${esc(site.helpline_number || "+880 1700-000999")}</strong></div>
              <div style="color:var(--ink-500);font-size:0.78rem;">Email: ${esc(site.support_email || "support@prosnobd.com")}</div>
            </div>
          </aside>
        </div>

        ${UI.renderAdSlot("course-detail-after-resources")}
      </div>`;
    },

    scrollCourseSec(id, btnEl) {
      document.querySelectorAll(".course-tab-link").forEach(b => b.classList.remove("active"));
      if (btnEl) btnEl.classList.add("active");
      const target = document.getElementById(id);
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    },

    openCoursePreviewVideo(title) {
      document.getElementById("modal-root").innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box" style="max-width:640px;">
          <button class="modal-close" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
          <span class="badge badge-emerald">🎬 Free Course Preview</span>
          <h3 style="margin:6px 0 12px;">${esc(title)}</h3>
          <div style="aspect-ratio:16/9;background:linear-gradient(135deg,#022c22,#0f172a);border-radius:14px;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:24px;">
            <div style="font-size:2.8rem;margin-bottom:8px;">▶️</div>
            <strong>Course Orientation &amp; Syllabus Preview</strong>
            <p style="font-size:0.84rem;color:#a7f3d0;max-width:440px;margin:6px 0 0;">
              Enroll in this course to unlock all full-length private signed HD lessons, live problem-solving classes, and the view-only PDF handbook.
            </p>
          </div>
        </div>
      </div>`;
    },

    openPaymentWalkthroughModal() {
      document.getElementById("modal-root").innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box" style="max-width:560px;">
          <button class="modal-close" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
          <span class="badge badge-emerald">💳 Step-by-Step Payment Walkthrough</span>
          <h3 style="margin:6px 0 10px;">How to Enroll &amp; Pay on prosnobd</h3>
          <ol style="margin:0 0 14px;padding-left:20px;line-height:1.8;font-size:0.88rem;color:var(--ink-700);">
            <li>Click the green <strong>Enroll Now</strong> button on the course page.</li>
            <li>Verify your Full Name (for your Certificate), Mobile Number, and Email.</li>
            <li>Choose <strong>bKash, Nagad, Rocket, or Card</strong> and apply any affiliate coupon code.</li>
            <li>Accept the Terms &amp; Conditions and click <strong>Pay &amp; Unlock Instantly</strong>.</li>
            <li>You are automatically redirected straight back to this course page with all videos &amp; PDFs unlocked!</li>
          </ol>
          <button class="btn btn-primary btn-block" onclick="document.getElementById('modal-root').innerHTML=''">Got It!</button>
        </div>
      </div>`;
    },

    openCourseEnrollForm(slug, title) {
      const u = App.state.user;
      if (!u) {
        App.toast("Please log in first to enroll in this course.", "error");
        UI.openAuthModal("login");
        return;
      }
      const root = document.getElementById("modal-root");
      root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <button class="modal-close" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
          <span class="badge badge-emerald">Step 1 of 2 • Enrollment Form</span>
          <h2 style="margin:6px 0 4px;">Enroll: ${esc(title)}</h2>
          <p style="margin:0 0 12px;font-size:0.84rem;color:var(--ink-500);">Confirm your student details before proceeding to the Payment Gateway.</p>
          <div class="form-group"><label class="form-label">Student Full Name (for Certificate)</label><input id="ef-name" class="form-control" value="${esc(u.full_name)}" /></div>
          <div class="form-group"><label class="form-label">Mobile Number</label><input id="ef-mobile" class="form-control" value="${esc(u.mobile)}" /></div>
          <div class="form-group"><label class="form-label">Email Address</label><input id="ef-email" class="form-control" value="${esc(u.email)}" /></div>
          <button class="btn btn-primary btn-block" onclick="ProsnoPages.proceedCoursePayment('${esc(slug)}')">
            Continue to Payment Gateway →
          </button>
        </div>
      </div>`;
    },

    proceedCoursePayment(slug) {
      const enrollForm = {
        full_name: document.getElementById("ef-name").value.trim(),
        mobile: document.getElementById("ef-mobile").value.trim(),
        email: document.getElementById("ef-email").value.trim(),
      };
      UI.openCheckoutModal({ itemType: "course", itemKey: slug, enrollForm });
    },

    // ================= 4. POST-PAYMENT MULTI-OPTION MOCK TEST SEARCH PORTAL & 4-PHASE OMR ENGINE =================
    async renderMockTestSearchPage() {
      const params = new URLSearchParams(window.location.search);
      const selectedCat = params.get("category") || "bcs";
      const initSubj = params.get("subject_post") || "";
      const initNo = params.get("exam_no") || "";
      const allCats = App.state.categories || [];
      const u = App.state.user;

      if (!u) {
        return `
        <div class="container" style="padding:36px 14px;max-width:560px;text-align:center;">
          <div class="panel">
            <span class="badge badge-emerald">📝 prosnobd Mock Test Portal</span>
            <h1 style="margin:8px 0 6px;font-size:1.5rem;">Choose a Mock Test Package to Continue</h1>
            <p style="color:var(--ink-600);font-size:0.88rem;margin:0 0 16px;">
              Select your desired Mock Test package or sign in to access the 3-Bar Multi-Option Mock Test Search Portal &amp; Live OMR Engine.
            </p>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
              <button class="btn btn-primary" onclick="ProsnoUI.openMockTestPackagesModal()">Select Mock Test Package</button>
              <a href="/login" data-link="/login" class="btn btn-outline">Student Login</a>
            </div>
          </div>
        </div>`;
      }

      let searchData = null;
      let lockedInfo = null;
      try {
        const qs = new URLSearchParams({ category: selectedCat, subject_post: initSubj, exam_no: initNo });
        searchData = await App.api(`/api/mock-test/search?${qs.toString()}`);
      } catch (err) {
        if (err.status === 402 && err.data && err.data.code === "MOCK_SUB_REQUIRED") {
          lockedInfo = err.data;
        } else if (err.status === 423) {
          UI.openDeviceChangeModal(err.message);
          return `<div class="container" style="padding:36px 14px;"><div class="panel">Device locked. Please submit a device-change request.</div></div>`;
        } else {
          return `<div class="container" style="padding:36px 14px;"><div class="panel">Error: ${esc(err.message)}</div></div>`;
        }
      }

      const suggestions = (searchData && searchData.suggestions) || [];
      const results = (searchData && searchData.results) || [];
      const catObj = allCats.find(c => c.slug === selectedCat) || { name: selectedCat, slug: selectedCat };

      return `
      <div class="container" style="padding-top:18px;">
        <div class="panel" style="background:linear-gradient(135deg,#0f172a,#064e3b);color:#fff;border:none;margin-bottom:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;">
            <div>
              <span class="badge badge-amber">🎯 100% MCQ Live OMR Engine • Instant Merit Rank &amp; Mistake Bank</span>
              <h1 style="margin:8px 0 4px;font-size:clamp(1.35rem,3vw,1.95rem);">Mock Test Multi-Option Search Portal</h1>
              <p style="margin:0;font-size:0.86rem;opacity:0.9;">
                Filter hidden Mock Test records by <strong>Category</strong>, <strong>Subject/Post</strong>, and <strong>Exam No</strong> — or launch a rapid 12-min 20-Q Quick Quiz.
              </p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-accent btn-sm" onclick="ProsnoUI.openMockTestPackagesModal()">📋 All Mock Packages</button>
              ${!lockedInfo ? `
                <button type="button" class="btn btn-primary btn-sm" style="background:#16a34a;" onclick="ProsnoPages.startQuickQuiz('${esc(selectedCat)}')">
                  ⚡ 20-Q Quick Quiz (12m)
                </button>` : ""}
            </div>
          </div>
        </div>

        <!-- EXACT 3-BAR MULTI-OPTION SEARCH FORM -->
        <div class="panel" style="margin-bottom:16px;">
          <form onsubmit="event.preventDefault(); ProsnoPages.runMockTestSearch();" class="mock-search-bar-grid">
            <div>
              <label class="form-label" for="ms-cat">1. Category (Dropdown)</label>
              <select id="ms-cat" class="form-control" onchange="ProsnoPages.onMockSearchCategoryChange(this.value)">
                ${allCats.map(c => `<option value="${esc(c.slug)}" ${c.slug === selectedCat ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="form-label" for="ms-subj">2. Subject / Post (Autocomplete)</label>
              <input id="ms-subj" class="form-control" list="ms-subj-list" value="${esc(initSubj)}" placeholder="e.g., Physics, Preliminary, Senior Officer..." />
              <datalist id="ms-subj-list">
                ${suggestions.map(s => `<option value="${esc(s)}"></option>`).join("")}
              </datalist>
            </div>
            <div>
              <label class="form-label" for="ms-no">3. Exam No</label>
              <input id="ms-no" class="form-control" value="${esc(initNo)}" placeholder="e.g., 1, 01, 46th" />
            </div>
            <div>
              <button type="submit" class="btn btn-primary" style="height:42px;width:100%;">🔍 Search Exams</button>
            </div>
          </form>
        </div>

        ${lockedInfo ? `
          <div class="panel" style="border:2px solid #fbbf24;background:#fffbeb;text-align:center;padding:26px;">
            <span class="badge badge-danger">🔒 Active Mock Test Subscription Required</span>
            <h2 style="margin:8px 0 6px;">Unlock ${esc(lockedInfo.package_name)} Mock Test Package</h2>
            <p style="margin:0 0 14px;color:var(--ink-700);font-size:0.9rem;">
              Switching to <strong>${esc(lockedInfo.package_name)}</strong> requires an active Mock Test subscription for this category.
              ${lockedInfo.has_regular_subscription
                ? `<br/><span style="color:var(--brand-700);font-weight:800;">🎉 Existing ${esc(lockedInfo.package_name)} Subscriber Detected — Automatic 30% Discount Applied (৳${lockedInfo.base_price} → ৳${lockedInfo.discounted_price})!</span>`
                : `Package Price: <strong>${App.formatBDT(lockedInfo.base_price)}</strong>.`}
            </p>
            <button type="button" class="btn btn-primary" onclick="ProsnoUI.openCheckoutModal({itemType:'mock_package', itemKey:'${esc(lockedInfo.category_slug)}'})">
              Unlock ${esc(lockedInfo.package_name)} Now (${App.formatBDT(lockedInfo.discounted_price)}) →
            </button>
          </div>
        ` : `
          <!-- Phase 04 Test Modes: Past Paper Mock Tests + 20-Q Quick Quiz (NO Weekly Friday Live Model Test) -->
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin:14px 0 10px;">
            <div>
              <span class="badge badge-emerald">✓ Active ${esc(catObj.name)} Mock Subscription</span>
              <strong style="margin-left:8px;font-size:1.02rem;">${results.length} Matching Past Paper Mock Test${results.length === 1 ? "" : "s"}</strong>
            </div>
            <button type="button" class="btn btn-outline btn-sm" onclick="ProsnoPages.startQuickQuiz('${esc(selectedCat)}')">
              ⚡ Launch 20-Q Quick Quiz Generator (12-Min Rapid Drill)
            </button>
          </div>

          ${results.length ? `
            <div class="grid-auto">
              ${results.map(t => `
                <div class="panel" style="display:flex;flex-direction:column;gap:8px;">
                  <div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap;">
                    <span class="badge badge-emerald">${esc(t.exam_mode || "100% MCQ")}</span>
                    <span class="badge badge-slate">Exam #${esc(t.exam_no || "1")}</span>
                  </div>
                  <h3 style="margin:0;font-size:1rem;">${esc(t.title)}</h3>
                  <p style="margin:0;font-size:0.82rem;color:var(--ink-500);">${esc(t.subject_post || catObj.name)} • ${esc(t.subtitle || "")}</p>
                  <div style="font-size:0.8rem;color:var(--ink-700);">
                    ⏱️ ${t.duration_minutes}m &nbsp;•&nbsp; 🎯 ${t.total_marks} Marks &nbsp;•&nbsp; ➖ Neg: ${t.negative_marking} &nbsp;•&nbsp; ✅ Pass: ${t.pass_threshold_percent}%
                  </div>
                  <div style="margin-top:auto;padding-top:8px;display:flex;gap:8px;">
                    <button class="btn btn-primary btn-sm" style="flex:1;" onclick="ProsnoPages.startMockExam('${esc(t.slug)}')">
                      ▶ Start OMR Exam
                    </button>
                    <button class="btn btn-ghost btn-sm" onclick="ProsnoPages.viewLeaderboard('${esc(t.slug)}')">🏆 Merit List</button>
                  </div>
                </div>
              `).join("")}
            </div>
          ` : `
            <div class="panel" style="text-align:center;color:var(--ink-500);padding:28px;">
              No Mock Tests matched your filter (Category: <strong>${esc(catObj.name)}</strong>${initSubj ? ", Subject/Post: " + esc(initSubj) : ""}${initNo ? ", Exam No: " + esc(initNo) : ""}). Try clearing Subject/Post or Exam No, or start a 20-Q Quick Quiz!
            </div>
          `}
        `}

        ${UI.renderAdSlot("mock-landing-after-packages")}
      </div>`;
    },

    async onMockSearchCategoryChange(newCatSlug) {
      // Immediate server-side subscription check on category switch
      try {
        await App.api(`/api/mock-test/search?category=${encodeURIComponent(newCatSlug)}`);
        App.navigate(`/others/mock-test/search?category=${encodeURIComponent(newCatSlug)}`);
      } catch (err) {
        if (err.status === 402 && err.data && err.data.code === "MOCK_SUB_REQUIRED") {
          App.toast(`${err.data.package_name} requires a Mock Test subscription${err.data.has_regular_subscription ? " (30% subscriber discount applied!)" : ""}.`, "info");
          UI.openCheckoutModal({ itemType: "mock_package", itemKey: newCatSlug });
        } else {
          App.toast(err.message, "error");
        }
      }
    },

    runMockTestSearch() {
      const cat = document.getElementById("ms-cat").value;
      const subj = document.getElementById("ms-subj").value.trim();
      const no = document.getElementById("ms-no").value.trim();
      const qs = new URLSearchParams({ category: cat });
      if (subj) qs.set("subject_post", subj);
      if (no) qs.set("exam_no", no);
      App.navigate(`/others/mock-test/search?${qs.toString()}`);
    },

    async startQuickQuiz(categorySlug) {
      try {
        const data = await App.api(`/api/mock-tests/quick-quiz?category=${encodeURIComponent(categorySlug)}`);
        this._launchOmrSession(data, true);
      } catch (err) {
        if (err.status === 401) { App.toast(err.message, "error"); UI.openAuthModal("login"); }
        else if (err.status === 402) {
          App.toast(err.message, "error");
          UI.openCheckoutModal({ itemType: "mock_package", itemKey: categorySlug });
        } else if (err.status === 423) UI.openDeviceChangeModal(err.message);
        else App.toast(err.message, "error");
      }
    },

    async startMockExam(slug) {
      try {
        const data = await App.api(`/api/mock-tests/${slug}/start`);
        this._launchOmrSession(data, false);
      } catch (err) {
        if (err.status === 401) { App.toast(err.message, "error"); UI.openAuthModal("login"); }
        else if (err.status === 402 && err.data && err.data.category_slug) {
          App.toast(err.message, "error");
          UI.openCheckoutModal({ itemType: "mock_package", itemKey: err.data.category_slug });
        } else if (err.status === 423) {
          UI.openDeviceChangeModal(err.message);
        } else {
          App.toast(err.message, "error");
        }
      }
    },

    _launchOmrSession(data, isQuickQuiz = false) {
      clearOmrListeners();
      App.state.activeExamMode = true; // Strictly ZERO ads during timed OMR exam!

      const mt = data.mock_test;
      const qs = data.questions || [];
      const lsKey = "prosnobd_omr_" + mt.slug;
      let saved = {};
      if (!isQuickQuiz) {
        try { saved = JSON.parse(localStorage.getItem(lsKey) || "{}"); } catch (_) {}
      }

      const state = {
        slug: mt.slug,
        isQuickQuiz,
        answers: saved.answers || {},
        remaining: typeof saved.remaining === "number" && saved.remaining > 0 ? saved.remaining : mt.duration_minutes * 60,
        totalSeconds: mt.duration_minutes * 60,
        tabSwitches: saved.tabSwitches || 0,
        omrLockMode: !!saved.omrLockMode,
      };

      const persist = () => { if (!isQuickQuiz) localStorage.setItem(lsKey, JSON.stringify(state)); };
      const isBanglaText = (txt) => /[\u0980-\u09FF]/.test(txt || "");

      const appEl = document.getElementById("app");
      const renderOMR = () => {
        const answeredCount = Object.keys(state.answers).length;
        appEl.innerHTML = `
        <div class="container" style="padding:18px 14px 48px;max-width:900px;" oncontextmenu="return false;">
          <div class="omr-topbar">
            <div style="min-width:0;">
              <div style="font-size:0.73rem;color:#fef08a;font-weight:700;">🔒 100% MCQ FOCUS OMR • ZERO ADS • AUTO-SAVE ON • NEG: −${mt.negative_marking} • PASS: ${mt.pass_threshold_percent || 40}%</div>
              <strong style="font-size:0.98rem;">${esc(mt.title)}</strong>
            </div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="badge badge-slate">Answered: <span id="omr-ans-cnt">${answeredCount}</span>/${qs.length}</span>
              <button type="button" id="omr-lock-btn" class="omr-lock-pill ${state.omrLockMode ? "active" : ""}"
                      onclick="ProsnoPages._toggleOmrLockMode()" title="Real OMR Lock Mode prevents changing an answer once bubbled">
                ${state.omrLockMode ? "🔒 Real OMR Lock: ON" : "🔓 Real OMR Lock: OFF"}
              </button>
              <span class="badge badge-amber" id="omr-tab-badge">Tabs: ${state.tabSwitches}</span>
              <span class="omr-timer" id="omr-timer-txt">${formatHMS(state.remaining)}</span>
              <button type="button" class="btn btn-primary btn-sm" style="background:#16a34a;" onclick="ProsnoPages._submitOmrExam()">SUBMIT</button>
            </div>
          </div>

          ${qs.map(q => {
            const sel = state.answers[String(q.index)];
            const hasSel = sel !== undefined && sel !== null;
            const lockedQ = state.omrLockMode && hasSel;
            const bnLetters = ["ক", "খ", "গ", "ঘ"];
            const enLetters = ["A", "B", "C", "D"];
            const useBn = isBanglaText(q.q) || q.opts.some(isBanglaText);
            return `
            <div class="omr-question-card" data-qcard="${q.index}">
              <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">
                <div style="font-weight:700;font-size:0.98rem;">Q${q.index + 1}. ${esc(q.q)}</div>
                ${lockedQ ? `<span class="badge badge-amber" style="flex-shrink:0;">🔒 Locked</span>` : ""}
              </div>
              <div class="omr-options-grid">
                ${q.opts.map((opt, oi) => `
                  <button type="button" class="omr-opt-btn ${sel === oi ? "selected" : ""} ${lockedQ ? "locked" : ""}"
                          data-qi="${q.index}" data-oi="${oi}"
                          onclick="ProsnoPages._selectOmrOpt(${q.index}, ${oi})">
                    <span class="omr-bubble">${useBn ? bnLetters[oi] : enLetters[oi]}</span>
                    <span>${esc(opt)}</span>
                  </button>
                `).join("")}
              </div>
            </div>`;
          }).join("")}

          <div class="panel" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
            <button class="btn btn-ghost" onclick="ProsnoPages._cancelOmrExam()">Exit Exam</button>
            <button class="btn btn-primary" onclick="ProsnoPages._submitOmrExam()">✅ Submit OMR Sheet &amp; View Scorecard</button>
          </div>
        </div>`;
      };

      this._omrActive = { state, lsKey, mt, qs, persist, renderOMR };
      renderOMR();

      omrVisHandler = () => {
        if (document.hidden && this._omrActive) {
          state.tabSwitches += 1;
          persist();
          const b = document.getElementById("omr-tab-badge");
          if (b) b.textContent = "Tabs: " + state.tabSwitches;
          App.toast("⚠️ Anti-Cheating Warning: Tab switch logged (" + state.tabSwitches + ").", "error");
        }
      };
      document.addEventListener("visibilitychange", omrVisHandler);

      omrTimerHandle = setInterval(() => {
        state.remaining -= 1;
        persist();
        const tEl = document.getElementById("omr-timer-txt");
        if (tEl) tEl.textContent = formatHMS(state.remaining);
        if (state.remaining <= 0) {
          clearOmrListeners();
          ProsnoPages._submitOmrExam(true);
        }
      }, 1000);
    },

    _toggleOmrLockMode() {
      if (!this._omrActive) return;
      const { state, persist, renderOMR } = this._omrActive;
      state.omrLockMode = !state.omrLockMode;
      persist();
      renderOMR();
      App.toast(state.omrLockMode ? "🔒 Real OMR Lock Mode ON: Answered bubbles cannot be changed." : "🔓 Real OMR Lock Mode OFF.", "info");
    },

    _selectOmrOpt(qi, oi) {
      if (!this._omrActive) return;
      const { state, persist } = this._omrActive;
      const key = String(qi);
      if (state.omrLockMode && state.answers[key] !== undefined) {
        App.toast("🔒 Real OMR Lock Mode is active — this answer bubble is permanently locked.", "error");
        return;
      }
      state.answers[key] = oi;
      persist();
      document.querySelectorAll(`.omr-opt-btn[data-qi="${qi}"]`).forEach(btn => {
        const isSel = Number(btn.dataset.oi) === oi;
        btn.classList.toggle("selected", isSel);
        if (state.omrLockMode) btn.classList.add("locked");
      });
      const cnt = document.getElementById("omr-ans-cnt");
      if (cnt) cnt.textContent = Object.keys(state.answers).length;
    },

    _cancelOmrExam() {
      clearOmrListeners();
      this._omrActive = null;
      window.renderRoute();
    },

    async _submitOmrExam(autoTimeUp = false) {
      if (!this._omrActive) return;
      const { state, lsKey, mt, qs } = this._omrActive;
      clearOmrListeners();
      this._omrActive = null;

      try {
        let res = null;
        if (state.isQuickQuiz) {
          let correct = 0, wrong = 0, skipped = 0;
          const mpq = Number(mt.marks_per_question || 1);
          const neg = Number(mt.negative_marking || 0);
          const review = qs.map((q) => {
            const sel = state.answers[String(q.index)];
            let isCorrect = false;
            if (sel === undefined || sel === null) skipped += 1;
            else if (Number(sel) === Number(q.ans)) { correct += 1; isCorrect = true; }
            else wrong += 1;
            return { index: q.index, q: q.q, opts: q.opts, selected: sel, correct: q.ans, is_correct: isCorrect, exp: q.exp || "" };
          });
          const negDeducted = Number((wrong * neg).toFixed(2));
          const totalMarks = Number((qs.length * mpq).toFixed(2));
          const score = Number(Math.max(0, (correct * mpq) - negDeducted).toFixed(2));
          const scorePct = totalMarks ? Number(((score / totalMarks) * 100).toFixed(1)) : 0;
          const passPct = Number(mt.pass_threshold_percent || 40);
          res = {
            score, total_marks: totalMarks, correct, wrong, skipped,
            negative_marks_deducted: negDeducted,
            accuracy_percent: (correct + wrong) ? Number(((correct / (correct + wrong)) * 100).toFixed(1)) : 0,
            score_percent: scorePct,
            pass_threshold_percent: passPct,
            passed: scorePct >= passPct,
            merit_rank: 1, total_candidates: 1, tab_switches: state.tabSwitches, review,
          };
        } else {
          res = await App.api(`/api/mock-tests/${mt.slug}/submit`, {
            method: "POST",
            body: JSON.stringify({
              answers: state.answers,
              tab_switches: state.tabSwitches,
              time_taken_seconds: Math.max(1, state.totalSeconds - state.remaining),
            }),
          });
          localStorage.removeItem(lsKey);
        }

        App.toast(autoTimeUp ? "⏱️ Time's up! Auto-submitted." : "✅ OMR Scored! Wrong answers added to Mistake Bank.", "success");
        this._lastScoreReview = res.review || [];

        document.getElementById("app").innerHTML = `
          ${UI.renderHeader("/others/mock-test/search")}
          <div class="container" style="padding-top:20px;max-width:920px;">
            <!-- Phase 03 Instant Scorecard & Live Leaderboard -->
            <div class="panel" style="background:linear-gradient(135deg,#064e3b,#0f172a);color:#fff;border:none;margin-bottom:18px;">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px;">
                <span class="badge badge-amber">🏆 Live Merit Rank: #${res.merit_rank} / ${res.total_candidates || 1} Candidates</span>
                <span class="score-pass-badge ${res.passed ? "pass" : "fail"}">${res.passed ? "✅ PASS" : "❌ FAIL"} (Threshold: ${res.pass_threshold_percent}%)</span>
              </div>
              <h1 style="margin:4px 0 6px;font-size:clamp(1.6rem,3.6vw,2.3rem);">Score: ${res.score} / ${res.total_marks} <small style="font-size:0.95rem;opacity:0.85;">(${res.score_percent}%)</small></h1>
              <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:0.88rem;opacity:0.95;">
                <span>✅ Correct: <strong>${res.correct}</strong></span>
                <span>❌ Wrong: <strong>${res.wrong}</strong> (Negative Deducted: <strong>−${res.negative_marks_deducted}</strong>)</span>
                <span>⏭️ Skipped: <strong>${res.skipped}</strong></span>
                <span>🎯 Accuracy: <strong>${res.accuracy_percent}%</strong></span>
                <span>⚠️ Tab Switches: <strong>${res.tab_switches}</strong></span>
              </div>
              <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;">
                <a href="/dashboard" data-link="/dashboard" class="btn btn-accent btn-sm">📌 View My Wrong Answers (Mistake Bank)</a>
                <a href="/others/mock-test/search?category=${esc(mt.category_slug)}" data-link="/others/mock-test/search?category=${esc(mt.category_slug)}" class="btn btn-outline btn-sm" style="color:#fff;border-color:#fff;background:transparent;">Back to Mock Test Search</a>
              </div>
            </div>

            <!-- Filterable All / Correct / Incorrect Answer Review + Expandable Solution Box -->
            <div class="panel">
              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
                <h2 style="margin:0;font-size:1.15rem;">📊 Answer Review &amp; Solution Sheet</h2>
                <div class="review-filter-bar" style="margin-bottom:0;">
                  <button type="button" class="btn btn-primary btn-sm" data-rf="all" onclick="ProsnoPages._filterScoreReview('all', this)">All (${res.review.length})</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-rf="correct" onclick="ProsnoPages._filterScoreReview('correct', this)">✅ Correct (${res.correct})</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-rf="incorrect" onclick="ProsnoPages._filterScoreReview('incorrect', this)">❌ Incorrect / Skipped (${res.wrong + res.skipped})</button>
                </div>
              </div>
              <div id="score-review-list">
                ${this._renderScoreReviewItems(res.review, "all")}
              </div>
            </div>
          </div>
          ${UI.renderFooter()}`;
        UI.bindGlobalSearch();
        UI.decorateBrandMentions(document.getElementById("app"));
      } catch (err) {
        App.toast(err.message, "error");
        window.renderRoute();
      }
    },

    _renderScoreReviewItems(items, filter) {
      const filtered = (items || []).filter(r => {
        if (filter === "correct") return r.is_correct;
        if (filter === "incorrect") return !r.is_correct;
        return true;
      });
      if (!filtered.length) return `<p style="color:var(--ink-500);">No questions in this filter.</p>`;
      return filtered.map(r => `
        <div style="padding:12px 14px;border:1px solid ${r.is_correct ? "#86efac" : "#fecaca"};background:${r.is_correct ? "#f0fdf4" : "#fef2f2"};border-radius:12px;margin-bottom:10px;">
          <div style="font-weight:700;font-size:0.95rem;">Q${r.index + 1}. ${esc(r.q)}</div>
          <div style="font-size:0.84rem;margin-top:5px;">
            Your Answer: <strong>${r.selected !== null && r.selected !== undefined ? esc(r.opts[r.selected]) : "Skipped"}</strong> &nbsp;|&nbsp;
            Correct Answer: <strong style="color:#065f46;">${esc(r.opts[r.correct])}</strong>
          </div>
          <details style="margin-top:8px;">
            <summary style="cursor:pointer;font-size:0.82rem;font-weight:700;color:var(--brand-700);">💡 View Explanation &amp; Solution Box</summary>
            <div class="solution-box">
              <strong>Solution:</strong> ${esc(r.exp || ("The correct option is " + r.opts[r.correct] + "."))}
            </div>
          </details>
        </div>
      `).join("");
    },

    _filterScoreReview(filter, btnEl) {
      document.querySelectorAll("[data-rf]").forEach(b => {
        b.classList.toggle("btn-primary", b === btnEl);
        b.classList.toggle("btn-ghost", b !== btnEl);
      });
      const box = document.getElementById("score-review-list");
      if (box) box.innerHTML = this._renderScoreReviewItems(this._lastScoreReview || [], filter);
    },

    async viewLeaderboard(slug) {
      try {
        const res = await App.api(`/api/mock-tests/${slug}/leaderboard`);
        document.getElementById("modal-root").innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-box" style="max-width:600px;">
            <button class="modal-close" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
            <h2 style="margin:0 0 10px;">🏆 Merit Rankings — ${esc(res.title)}</h2>
            ${res.leaderboard.length ? `
              <div class="table-wrap"><table class="data-table">
                <thead><tr><th>Rank</th><th>Student</th><th>District</th><th>Score</th><th>Time</th></tr></thead>
                <tbody>
                  ${res.leaderboard.map(r => `
                    <tr>
                      <td><strong>#${r.rank}</strong></td>
                      <td>${esc(r.full_name)}</td>
                      <td>${esc(r.district || "-")}</td>
                      <td><strong>${r.score}/${r.total_marks}</strong></td>
                      <td>${formatHMS(r.time_taken_seconds)}</td>
                    </tr>
                  `).join("")}
                </tbody>
              </table></div>
            ` : `<p style="color:var(--ink-500);">No submissions yet. Be the first to rank #1!</p>`}
          </div>
        </div>`;
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ================= 5. STUDENT DASHBOARD (/dashboard) =================
    async renderDashboard() {
      if (!App.state.user) {
        return `<div class="container" style="padding:40px 14px;text-align:center;">
          <div class="panel" style="max-width:460px;margin:0 auto;">
            <h2>Login Required</h2>
            <p>Please log in to view your Student Dashboard, active subscriptions, courses, and mistake bank.</p>
            <button class="btn btn-primary" onclick="ProsnoUI.openAuthModal('login')">Login / Register</button>
          </div>
        </div>`;
      }
      const d = await App.api("/api/dashboard");
      const u = d.user;

      return `
      <div class="container" style="padding-top:18px;">
        <div class="panel" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:18px;">
          <div>
            <span class="badge badge-emerald">${esc(u.role.toUpperCase())}</span>
            <h1 style="margin:4px 0 2px;font-size:1.5rem;">Welcome, ${esc(u.full_name)}</h1>
            <div style="font-size:0.84rem;color:var(--ink-500);">
              📧 ${esc(u.email)} &nbsp;•&nbsp; 📱 ${esc(u.mobile)} &nbsp;•&nbsp; 🎟️ Voucher Balance: <strong>${App.formatBDT(u.voucher_balance)}</strong>
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            ${d.affiliate && d.affiliate.status === "approved" ? `
              <a href="/affiliate/dashboard" data-link="/affiliate/dashboard" class="btn btn-accent btn-sm">🤝 Affiliate Dashboard</a>
            ` : `<a href="/affiliate" data-link="/affiliate" class="btn btn-outline btn-sm">🤝 Join Affiliate Program</a>`}
            <button class="btn btn-ghost btn-sm" onclick="ProsnoUI.openDeviceChangeModal('Submit a device-change request to transfer your subscription to a new device.')">📱 Request Device Change</button>
            <button class="btn btn-ghost btn-sm" title="Switch local browser fingerprint to test Single-Device Lock" onclick="ProsnoPages.testDeviceLock()">🧪 Simulate 2nd Device</button>
          </div>
        </div>

        <div class="stat-grid">
          <div class="stat-card"><div class="stat-label">Active Subscriptions</div><div class="stat-val">${d.subscriptions.filter(s => s.status === "active" && new Date(s.expires_at).getTime() > Date.now()).length}</div></div>
          <div class="stat-card"><div class="stat-label">Enrolled Courses</div><div class="stat-val">${d.enrollments.length}</div></div>
          <div class="stat-card"><div class="stat-label">Mock Tests Taken</div><div class="stat-val">${d.mock_attempts.length}</div></div>
          <div class="stat-card"><div class="stat-label">My Wrong Answers</div><div class="stat-val">${d.wrong_answers.length}</div></div>
        </div>

        ${UI.renderAdSlot("dashboard-after-stats")}

        <!-- Active Subscriptions & Permanent Expired Subscription History -->
        <div class="panel" style="margin-bottom:10px;">
          <h2 style="margin:0 0 10px;">🎫 Subscriptions &amp; History (Active + Expired Kept)</h2>
          ${d.subscriptions.length ? `
            <div class="table-wrap"><table class="data-table">
              <thead><tr><th>Package</th><th>Type</th><th>Status</th><th>Expires At</th><th>Countdown / Action</th></tr></thead>
              <tbody>
                ${d.subscriptions.map(s => {
                  const isExpired = s.status === "expired" || (s.status === "active" && new Date(s.expires_at).getTime() <= Date.now());
                  const statusBadge = isExpired
                    ? `<span class="badge badge-danger">⏱️ EXPIRED (History Kept)</span>`
                    : (s.status === "active"
                        ? `<span class="badge badge-emerald">✓ ACTIVE</span>`
                        : `<span class="badge badge-amber">${esc(s.status)}</span>`);
                  return `
                  <tr>
                    <td><strong>${esc(s.item_title)}</strong></td>
                    <td>${esc(s.item_type)}</td>
                    <td>${statusBadge}</td>
                    <td>${esc(s.expires_at.slice(0, 10))}</td>
                    <td>
                      ${isExpired
                        ? `<button class="btn btn-primary btn-sm" onclick="ProsnoUI.openCheckoutModal({itemType:'${esc(s.item_type)}', itemKey:'${esc(s.item_key)}'})">🔄 Renew</button>`
                        : `<strong>${formatCountdown(s.expires_at)}</strong>`}
                    </td>
                  </tr>`;
                }).join("")}
              </tbody>
            </table></div>
          ` : `<p style="color:var(--ink-500);">No subscriptions yet. Explore categories or courses to unlock instant access.</p>`}
        </div>

        ${UI.renderAdSlot("dashboard-after-subs")}

        <!-- Enrolled Courses -->
        <div class="panel" style="margin-bottom:10px;">
          <h2 style="margin:0 0 10px;">💻 Enrolled Courses &amp; Progress</h2>
          ${d.enrollments.length ? `
            <div class="grid-auto">
              ${d.enrollments.map(e => `
                <div style="border:1px solid var(--border);border-radius:12px;padding:12px;">
                  <strong>${esc(e.title)}</strong>
                  <div style="font-size:0.82rem;color:var(--ink-500);margin:4px 0;">${e.completed_count}/${e.total_lessons} Lessons (${e.progress_percent}%)</div>
                  <div style="height:7px;background:#e2e8f0;border-radius:99px;overflow:hidden;margin-bottom:10px;">
                    <div style="width:${e.progress_percent}%;height:100%;background:#059669;"></div>
                  </div>
                  <a href="/others/courses/${esc(e.slug)}" data-link="/others/courses/${esc(e.slug)}" class="btn btn-primary btn-sm">Continue Learning →</a>
                </div>
              `).join("")}
            </div>
          ` : `<p style="color:var(--ink-500);">No enrolled courses yet. <a href="/others/courses" data-link="/others/courses" style="color:var(--brand-700);font-weight:700;">Browse Career Courses →</a></p>`}
        </div>

        ${UI.renderAdSlot("dashboard-after-courses")}

        <!-- Mock Test History & Merit Ranks -->
        <div class="panel" style="margin-bottom:10px;">
          <h2 style="margin:0 0 10px;">🏆 Mock Test History, Scores &amp; Merit Ranks</h2>
          ${d.mock_attempts.length ? `
            <div class="table-wrap"><table class="data-table">
              <thead><tr><th>Exam</th><th>Score</th><th>Correct/Wrong</th><th>Merit Rank</th><th>Date</th></tr></thead>
              <tbody>
                ${d.mock_attempts.map(a => `
                  <tr>
                    <td><strong>${esc(a.mock_title)}</strong></td>
                    <td><strong>${a.score} / ${a.total_marks}</strong></td>
                    <td>✅ ${a.correct_count} / ❌ ${a.wrong_count}</td>
                    <td><span class="badge badge-amber">#${a.merit_rank}</span></td>
                    <td>${esc(a.submitted_at.slice(0, 10))}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table></div>
          ` : `<p style="color:var(--ink-500);">No Mock Tests completed yet. <a href="/others/mock-test" data-link="/others/mock-test" style="color:var(--brand-700);font-weight:700;">Take a Live OMR Mock Test →</a></p>`}
        </div>

        ${UI.renderAdSlot("dashboard-after-mocks")}

        <!-- My Wrong Answers Mistake Bank -->
        <div class="panel" style="margin-bottom:10px;">
          <h2 style="margin:0 0 10px;">📌 My Wrong Answers (Mistake Bank)</h2>
          ${d.wrong_answers.length ? d.wrong_answers.map(w => `
            <div style="padding:10px 12px;border:1px solid #fecaca;background:#fef2f2;border-radius:10px;margin-bottom:8px;">
              <div style="font-size:0.75rem;color:#991b1b;font-weight:700;">${esc(w.mock_title)}</div>
              <div style="font-weight:700;margin:2px 0;">${esc(w.question_text)}</div>
              <div style="font-size:0.84rem;">
                Selected: <span style="color:#b91c1c;">${esc(w.options[w.selected_option] || "-")}</span> &nbsp;|&nbsp;
                Correct: <strong style="color:#065f46;">${esc(w.options[w.correct_option])}</strong>
              </div>
              ${w.explanation ? `<div style="font-size:0.8rem;color:#334155;margin-top:3px;">💡 ${esc(w.explanation)}</div>` : ""}
            </div>
          `).join("") : `<p style="color:var(--ink-500);">Great job! Your mistake bank is empty.</p>`}
        </div>

        ${UI.renderAdSlot("dashboard-after-mistakes")}

        <!-- Device Change Requests & Payments (48-Hour Refund Request) -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;">
          <div class="panel">
            <h3 style="margin:0 0 10px;">📱 Single-Device Lock &amp; Change Requests</h3>
            <div style="font-size:0.83rem;margin-bottom:10px;color:var(--ink-700);">
              Registered Device: <strong>${esc(u.bound_device_label || "Current Device")}</strong><br/>
              Device Fingerprint: <code>${esc((u.bound_device_fp || App.getDeviceFingerprint()).slice(0, 22))}</code>
            </div>
            ${d.device_requests.map(r => `
              <div style="padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:6px;font-size:0.82rem;">
                <span class="badge ${r.status === "approved" ? "badge-emerald" : (r.status === "rejected" ? "badge-danger" : "badge-amber")}">${esc(r.status)}</span>
                <span style="margin-left:6px;">${esc(r.reason || "Device switch")} (${esc(r.created_at.slice(0, 10))})</span>
              </div>
            `).join("") || `<p style="font-size:0.82rem;color:var(--ink-500);">No device-change requests submitted.</p>`}
          </div>

          <div class="panel">
            <h3 style="margin:0 0 10px;">🧾 Payments &amp; 48-Hour Refund Requests</h3>
            ${d.payments.map(p => `
              <div style="padding:10px;border:1px solid var(--border);border-radius:10px;margin-bottom:8px;font-size:0.83rem;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div>
                  <strong>${esc(p.item_title)}</strong><br/>
                  <small>${esc(p.trx_id)} • ${App.formatBDT(p.net_amount)} via ${esc(p.gateway)}</small>
                </div>
                <div>
                  ${p.refund_status ? `<span class="badge badge-amber">Refund: ${esc(p.refund_status)}</span>`
                    : (p.status === "paid" ? `<button class="btn btn-ghost btn-sm" onclick="ProsnoPages.openRefundModal(${p.id}, '${esc(p.item_title)}')">Request Refund</button>` : `<span class="badge badge-danger">${esc(p.status)}</span>`)}
                </div>
              </div>
            `).join("") || `<p style="font-size:0.82rem;color:var(--ink-500);">No transactions yet.</p>`}
          </div>
        </div>
        ${UI.renderAdSlot("dashboard-after-payments")}
      </div>`;
    },

    testDeviceLock() {
      App.simulateNewDevice();
      App.toast("Simulated a brand-new device fingerprint! Reloading session to test Single-Device Lock...", "info");
      App.refreshBootstrap().then(() => window.renderRoute());
    },

    openRefundModal(paymentId, title) {
      document.getElementById("modal-root").innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <button class="modal-close" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
          <h2 style="margin:0 0 6px;">Request Refund (48-Hour Policy)</h2>
          <p style="font-size:0.83rem;color:var(--ink-500);margin:0 0 12px;">Order: <strong>${esc(title)}</strong>. Access will be paused during review (decision within 3 working days).</p>
          <div class="form-group">
            <label class="form-label">Eligible Reason</label>
            <select id="rf-reason-type" class="form-control">
              <option value="technical_failure">Verified Platform Technical Failure</option>
              <option value="undelivered">Undelivered Promised Resources</option>
              <option value="wrong_category">Accidental Wrong Category Purchase</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Preferred Resolution</label>
            <select id="rf-pref" class="form-control">
              <option value="original_method">Original Payment Method (7–14 working days)</option>
              <option value="voucher">prosnobd Voucher / Category Transfer</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Details</label>
            <textarea id="rf-details" class="form-control" rows="3" placeholder="Briefly describe the issue"></textarea>
          </div>
          <button class="btn btn-primary btn-block" onclick="ProsnoPages.submitRefund(${paymentId})">Submit Refund Request</button>
        </div>
      </div>`;
    },

    async submitRefund(paymentId) {
      try {
        const res = await App.api("/api/refunds/request", {
          method: "POST",
          body: JSON.stringify({
            payment_id: paymentId,
            reason_type: document.getElementById("rf-reason-type").value,
            preferred_resolution: document.getElementById("rf-pref").value,
            reason_details: document.getElementById("rf-details").value.trim(),
          }),
        });
        document.getElementById("modal-root").innerHTML = "";
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) {
        App.toast(err.message, "error");
      }
    },

    // ================= 6. AFFILIATE PROGRAM (/affiliate, /affiliate/register, /affiliate/login, /affiliate/dashboard) =================
    _bdDistricts() {
      return [
        "Bagerhat", "Bandarban", "Barguna", "Barishal", "Bhola", "Bogura", "Brahmanbaria", "Chandpur",
        "Chapainawabganj", "Chattogram", "Chuadanga", "Cox's Bazar", "Cumilla", "Dhaka", "Dinajpur",
        "Faridpur", "Feni", "Gaibandha", "Gazipur", "Gopalganj", "Habiganj", "Jamalpur", "Jashore",
        "Jhalokati", "Jhenaidah", "Joypurhat", "Khagrachhari", "Khulna", "Kishoreganj", "Kurigram",
        "Kushtia", "Lakshmipur", "Lalmonirhat", "Madaripur", "Magura", "Manikganj", "Meherpur",
        "Moulvibazar", "Munshiganj", "Mymensingh", "Naogaon", "Narail", "Narayanganj", "Narsingdi",
        "Natore", "Netrokona", "Nilphamari", "Noakhali", "Pabna", "Panchagarh", "Patuakhali",
        "Pirojpur", "Rajbari", "Rajshahi", "Rangamati", "Rangpur", "Satkhira", "Shariatpur",
        "Sherpur", "Sirajganj", "Sunamganj", "Sylhet", "Tangail", "Thakurgaon"
      ];
    },

    _renderAffiliateTabBar(active) {
      return `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;background:#fff;border:1px solid var(--border);border-radius:14px;padding:6px;">
        <a href="/affiliate/register" data-link="/affiliate/register"
           class="btn ${active === "register" ? "btn-primary" : "btn-ghost"}" style="flex:1;justify-content:center;">
          📝 Affiliate Register
        </a>
        <a href="/affiliate/login" data-link="/affiliate/login"
           class="btn ${active === "login" ? "btn-primary" : "btn-ghost"}" style="flex:1;justify-content:center;">
          🔐 Affiliate Login
        </a>
      </div>`;
    },

    renderAffiliateLanding() {
      const site = App.state.site || {};
      const rate = site.affiliate_commission_rate || 15;
      const minPay = site.affiliate_min_payout || 500;
      const cookieDays = site.affiliate_cookie_days || 30;
      const holdDays = site.affiliate_hold_days || 8;
      const u = App.state.user;
      const isApproved = u && u.affiliate && u.affiliate.status === "approved";

      return `
      <div class="container" style="padding-top:18px;">
        ${this._renderAffiliateTabBar("register")}

        <div class="panel" style="background:linear-gradient(135deg,#022c22,#047857);color:#fff;border:none;padding:28px;">
          <span class="badge badge-amber">🤝 prosnobd Affiliate Partner Program</span>
          <h1 style="margin:10px 0 8px;font-size:clamp(1.5rem,3.6vw,2.2rem);">Earn ${rate}% Commission on Every Sale via bKash &amp; Nagad</h1>
          <p style="margin:0 0 18px;max-width:720px;opacity:0.92;">
            Promote prosnobd Courses, Mock Test Packages, and payable Question Bank Subscriptions on Facebook, YouTube, Telegram, WhatsApp, or your Coaching Center. Buyers get an instant checkout discount via your referral link or coupon!
          </p>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            ${isApproved
              ? `<a href="/affiliate/dashboard" data-link="/affiliate/dashboard" class="btn btn-accent">Open My Affiliate Dashboard →</a>`
              : `<a href="/affiliate/register" data-link="/affiliate/register" class="btn btn-accent">📝 Affiliate Register →</a>
                 <a href="/affiliate/login" data-link="/affiliate/login" class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.55);background:rgba(255,255,255,0.08);">🔐 Affiliate Login</a>`}
            <a href="/terms-and-conditions" data-link="/terms-and-conditions" class="btn btn-outline" style="color:#fff;border-color:rgba(255,255,255,0.35);background:transparent;">Program Terms</a>
          </div>
        </div>

        <!-- Clean 5-Step Affiliate Register Process Bar -->
        <div class="panel" style="margin-top:12px;">
          <h2 style="margin:0 0 12px;font-size:1.15rem;">🚀 How the 5-Step Affiliate Process Works</h2>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;">
            <div class="stat-card">
              <div class="stat-label" style="color:var(--brand-700);">Step 1</div>
              <div class="stat-val" style="font-size:1rem;">📱 Create / Verify Account (OTP)</div>
              <small style="color:var(--ink-500);">Pre-filled if logged in, or verify via Email/SMS OTP</small>
            </div>
            <div class="stat-card">
              <div class="stat-label" style="color:var(--brand-700);">Step 2</div>
              <div class="stat-val" style="font-size:1rem;">📝 Submit Affiliate Form</div>
              <small style="color:var(--ink-500);">Add promotion channels &amp; bKash/Nagad payout info</small>
            </div>
            <div class="stat-card">
              <div class="stat-label" style="color:var(--brand-700);">Step 3</div>
              <div class="stat-val" style="font-size:1rem;">⏳ Pending Admin Review</div>
              <small style="color:var(--ink-500);">Reviewed by prosnobd team within 24–48 hours</small>
            </div>
            <div class="stat-card">
              <div class="stat-label" style="color:var(--brand-700);">Step 4</div>
              <div class="stat-val" style="font-size:1rem;">📩 Approval Notification</div>
              <small style="color:var(--ink-500);">Automated Email &amp; SMS sent on approval</small>
            </div>
            <div class="stat-card">
              <div class="stat-label" style="color:var(--brand-700);">Step 5</div>
              <div class="stat-val" style="font-size:1rem;">💸 Login &amp; Earn ${rate}%</div>
              <small style="color:var(--ink-500);">Share link/coupon &amp; withdraw at BDT ${minPay}</small>
            </div>
          </div>
        </div>

        ${UI.renderAdSlot("affiliate-after-steps")}

        <div class="panel">
          <h2 style="margin:0 0 10px;">Program Highlights &amp; Commission Policy</h2>
          <ul style="margin:0;padding-left:20px;line-height:1.8;font-size:0.9rem;color:var(--ink-700);">
            <li><strong>Eligible Sales:</strong> Paid Courses, Mock Test packages, and payable Menubar Questions/PDFs.</li>
            <li><strong>Commission Rate:</strong> <strong>${rate}%</strong> per completed sale (calculated on net paid amount after buyer referral/coupon discount).</li>
            <li><strong>Minimum Payout Threshold:</strong> <strong>BDT ${minPay}</strong> (balances below roll over to the next cycle).</li>
            <li><strong>Payout Methods:</strong> <strong>bKash / Nagad ONLY</strong> (Personal or Agent account).</li>
            <li><strong>Cookie Window:</strong> <strong>${cookieDays} days</strong> (last-click attribution).</li>
            <li><strong>Commission Hold Period:</strong> <strong>7–10 days</strong> (currently ${holdDays} days post-payment, after the 48-hour refund window).</li>
            <li><strong>Anti-Abuse:</strong> Self-referrals are strictly blocked, and commissions on refunded orders are automatically reversed.</li>
          </ul>
          <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap;">
            <a href="/affiliate/register" data-link="/affiliate/register" class="btn btn-primary">Apply as Affiliate Now →</a>
            <a href="/affiliate/login" data-link="/affiliate/login" class="btn btn-outline">Already Applied? Affiliate Login</a>
          </div>
        </div>
        ${UI.renderAdSlot("affiliate-after-rules")}
      </div>`;
    },

    renderAffiliateRegister() {
      const u = App.state.user;
      const site = App.state.site || {};
      const rate = site.affiliate_commission_rate || 15;
      const minPay = site.affiliate_min_payout || 500;
      const districts = this._bdDistricts();
      const channels = [
        "Facebook Page/Group",
        "YouTube Channel",
        "Telegram/WhatsApp Group",
        "Blog/Website",
        "Coaching Center / Offline Students"
      ];
      const targets = [
        "Scholarship",
        "SSC/HSC Test Papers",
        "University Admission",
        "Govt. Job",
        "Courses",
        "Mock Tests"
      ];

      // Confirmation Screen immediately after submitting an Affiliate Application
      if (this._lastAffiliateSubmission) {
        const sub = this._lastAffiliateSubmission;
        return `
        <div class="container" style="padding-top:18px;max-width:680px;">
          ${this._renderAffiliateTabBar("register")}
          <div class="panel" style="text-align:center;padding:30px 24px;border:2px solid #86efac;background:linear-gradient(180deg,#f0fdf4 0%,#ffffff 120px);">
            <div style="font-size:2.6rem;margin-bottom:6px;">✅</div>
            <span class="badge badge-amber">STATUS: PENDING ADMIN REVIEW (24–48 HOURS)</span>
            <h1 style="margin:10px 0 6px;font-size:1.55rem;">Affiliate Application Submitted!</h1>
            <p style="color:var(--ink-600);font-size:0.9rem;max-width:520px;margin:0 auto 16px;">
              Your application has been added to <strong>Admin Panel → Affiliates → Pending Applications</strong>. You will receive an automated Email/SMS as soon as prosnobd approves your account.
            </p>
            <div style="display:inline-grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;background:#f8fafc;border:1px solid var(--border);border-radius:12px;padding:14px 20px;margin-bottom:18px;text-align:left;">
              <div>
                <small style="color:var(--ink-500);font-weight:700;">Application Reference ID</small>
                <div style="font-size:1.1rem;font-weight:900;color:var(--brand-700);font-family:monospace;">${esc(sub.application_ref_id)}</div>
              </div>
              <div>
                <small style="color:var(--ink-500);font-weight:700;">Assigned Referral Code</small>
                <div style="font-size:1.1rem;font-weight:900;color:#0f172a;font-family:monospace;">${esc(sub.ref_code)}</div>
              </div>
            </div>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
              <a href="/affiliate/login" data-link="/affiliate/login" class="btn btn-primary" onclick="ProsnoPages._lastAffiliateSubmission=null;">Go to Affiliate Login →</a>
              <a href="/" data-link="/" class="btn btn-outline" onclick="ProsnoPages._lastAffiliateSubmission=null;">Back to Home</a>
            </div>
          </div>
          ${UI.renderAdSlot("affiliate-register-after-form")}
        </div>`;
      }

      const preDist = (u && u.district) || "Dhaka";
      return `
      <div class="container" style="padding-top:18px;max-width:780px;">
        ${this._renderAffiliateTabBar("register")}

        <div class="panel">
          <span class="badge badge-emerald">🤝 Step 1 &amp; 2 • Affiliate Registration Form</span>
          <h1 style="margin:6px 0 4px;font-size:1.55rem;">Register as a prosnobd Affiliate Partner</h1>
          <p style="margin:0 0 16px;font-size:0.86rem;color:var(--ink-500);">
            Earn <strong>${rate}% commission</strong> on net paid sales. Payouts are sent exclusively via <strong>bKash or Nagad</strong> (min BDT ${minPay}).
            ${u ? `<br/><span style="color:var(--brand-700);font-weight:700;">✓ Signed in as ${esc(u.full_name)} — your Name, Mobile &amp; Email are auto-filled and password fields are skipped.</span>` : ""}
          </p>

          <!-- Section 1: Applicant Info -->
          <h3 style="margin:0 0 10px;font-size:1rem;border-bottom:1px solid var(--border);padding-bottom:6px;">1. Applicant Info</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;">
            <div class="form-group">
              <label class="form-label">Full Name <span style="color:#dc2626;">*</span> <small style="color:var(--ink-500);">(Must match bKash/Nagad name)</small></label>
              <input id="af-fullname" class="form-control" value="${esc(u ? u.full_name : "")}" placeholder="e.g., Farhana Akter"
                     oninput="const h=document.getElementById('af-holder'); if(h && !h.dataset.edited) h.value=this.value;" />
            </div>
            <div class="form-group">
              <label class="form-label">Mobile Number <span style="color:#dc2626;">*</span> <small style="color:var(--ink-500);">(01XXXXXXXXX)</small></label>
              <input id="af-mobile" class="form-control" value="${esc(u ? u.mobile : "")}" placeholder="017XXXXXXXX"
                     oninput="const pm=document.getElementById('af-pmobile'); if(pm && !pm.dataset.edited) pm.value=this.value;" />
            </div>
            <div class="form-group">
              <label class="form-label">Email Address <span style="color:#dc2626;">*</span></label>
              <input id="af-email" type="email" class="form-control" value="${esc(u ? (u.email || "") : "")}" placeholder="you@example.com" />
            </div>
            <div class="form-group">
              <label class="form-label">District (Bangladesh — 64 Districts) <span style="color:#dc2626;">*</span></label>
              <select id="af-district" class="form-control">
                ${districts.map(dist => `<option value="${esc(dist)}" ${dist.toLowerCase() === preDist.toLowerCase() ? "selected" : ""}>${esc(dist)}</option>`).join("")}
              </select>
            </div>
          </div>

          ${!u ? `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;background:#f8fafc;border:1px solid var(--border);border-radius:10px;padding:12px;margin-bottom:12px;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Password <span style="color:#dc2626;">*</span> (min 8 chars)</label>
              <div style="position:relative;">
                <input id="af-pass" type="password" class="form-control" placeholder="Create strong password" />
              </div>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Confirm Password <span style="color:#dc2626;">*</span></label>
              <input id="af-pass2" type="password" class="form-control" placeholder="Re-enter password" />
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">SMS / Email OTP Verification</label>
              <div style="display:flex;gap:6px;">
                <input id="af-otp" class="form-control" placeholder="6-digit OTP" style="max-width:130px;" />
                <button type="button" class="btn btn-outline btn-sm" onclick="ProsnoPages.sendAffiliateOtp()">📩 Send OTP</button>
              </div>
              <small id="af-otp-hint" style="color:var(--brand-700);display:block;margin-top:3px;"></small>
            </div>
          </div>` : ""}

          <!-- Section 2: Promotion Details -->
          <h3 style="margin:16px 0 10px;font-size:1rem;border-bottom:1px solid var(--border);padding-bottom:6px;">2. Promotion Details</h3>
          <div class="form-group">
            <label class="form-label">Promotion Channels <span style="color:#dc2626;">*</span></label>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              ${channels.map(ch => `
                <label style="font-size:0.84rem;background:#f8fafc;border:1px solid var(--border);padding:6px 11px;border-radius:8px;cursor:pointer;">
                  <input type="checkbox" class="af-ch" value="${esc(ch)}" /> ${esc(ch)}
                </label>`).join("")}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Primary Channel / Page / Group URL <span style="color:#dc2626;">*</span></label>
            <input id="af-url" class="form-control" placeholder="https://facebook.com/yourpage or https://youtube.com/@yourchannel" />
          </div>
          <div class="form-group">
            <label class="form-label">Target Categories <span style="color:#dc2626;">*</span></label>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              ${targets.map(t => `
                <label style="font-size:0.84rem;background:#f8fafc;border:1px solid var(--border);padding:6px 11px;border-radius:8px;cursor:pointer;">
                  <input type="checkbox" class="af-tg" value="${esc(t)}" /> ${esc(t)}
                </label>`).join("")}
            </div>
          </div>

          <!-- Section 3: Payout Details (bKash or Nagad ONLY + Personal / Agent) -->
          <h3 style="margin:16px 0 10px;font-size:1rem;border-bottom:1px solid var(--border);padding-bottom:6px;">3. Payout Details (bKash or Nagad ONLY)</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:10px;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Payout Method <span style="color:#dc2626;">*</span></label>
              <div style="display:flex;gap:12px;margin-top:4px;">
                <label style="flex:1;display:flex;align-items:center;gap:8px;padding:9px 12px;border:1.5px solid var(--border);border-radius:10px;cursor:pointer;font-weight:700;background:#fff;">
                  <input type="radio" name="af-method" value="bKash" checked /> bKash
                </label>
                <label style="flex:1;display:flex;align-items:center;gap:8px;padding:9px 12px;border:1.5px solid var(--border);border-radius:10px;cursor:pointer;font-weight:700;background:#fff;">
                  <input type="radio" name="af-method" value="Nagad" /> Nagad
                </label>
              </div>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label">Account Type <span style="color:#dc2626;">*</span></label>
              <div style="display:flex;gap:12px;margin-top:4px;">
                <label style="flex:1;display:flex;align-items:center;gap:8px;padding:9px 12px;border:1.5px solid var(--border);border-radius:10px;cursor:pointer;font-weight:700;background:#fff;">
                  <input type="radio" name="af-acct-type" value="Personal" checked /> Personal
                </label>
                <label style="flex:1;display:flex;align-items:center;gap:8px;padding:9px 12px;border:1.5px solid var(--border);border-radius:10px;cursor:pointer;font-weight:700;background:#fff;">
                  <input type="radio" name="af-acct-type" value="Agent" /> Agent
                </label>
              </div>
            </div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;">
            <div class="form-group">
              <label class="form-label">Account Holder Name <span style="color:#dc2626;">*</span></label>
              <input id="af-holder" class="form-control" value="${esc(u ? u.full_name : "")}" placeholder="Exact bKash/Nagad holder name" oninput="this.dataset.edited='1';" />
            </div>
            <div class="form-group">
              <label class="form-label">bKash / Nagad Number <span style="color:#dc2626;">*</span> <small style="color:var(--ink-500);">(11 digits)</small></label>
              <input id="af-pmobile" class="form-control" value="${esc(u ? u.mobile : "")}" placeholder="01XXXXXXXXX" oninput="this.dataset.edited='1';" />
            </div>
          </div>

          <!-- Section 4: Compliance -->
          <div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:10px;padding:12px 14px;margin:12px 0 16px;">
            <label style="display:flex;gap:10px;font-size:0.84rem;cursor:pointer;line-height:1.5;">
              <input id="af-c-terms" type="checkbox" style="margin-top:3px;" />
              <span>I agree to the prosnobd <a href="/terms-and-conditions" target="_blank" style="text-decoration:underline;color:var(--brand-700);font-weight:700;">Terms &amp; Conditions</a>, <a href="/privacy-policy" target="_blank" style="text-decoration:underline;color:var(--brand-700);font-weight:700;">Privacy Policy</a>, and Affiliate Rules (no spam, no self-referrals, ${rate}% commission on net paid sales, commission reversed on refunds, BDT ${minPay} minimum payout).</span>
            </label>
          </div>

          <button id="af-submit-btn" class="btn btn-primary btn-block" onclick="ProsnoPages.submitAffiliateRegister()">
            Submit Affiliate Application
          </button>
          <p style="text-align:center;font-size:0.84rem;color:var(--ink-500);margin:12px 0 0;">
            Already registered as an Affiliate? <a href="/affiliate/login" data-link="/affiliate/login" style="color:var(--brand-700);font-weight:700;">Login to Affiliate Dashboard →</a>
          </p>
        </div>
        ${UI.renderAdSlot("affiliate-register-after-form")}
      </div>`;
    },

    async sendAffiliateOtp() {
      const target = (document.getElementById("af-mobile")?.value || document.getElementById("af-email")?.value || "").trim();
      if (!target) return App.toast("Enter your Mobile Number or Email first to receive OTP.", "error");
      try {
        const res = await App.api("/api/auth/send-otp", {
          method: "POST",
          body: JSON.stringify({ target, purpose: "affiliate_register" }),
        });
        const hint = document.getElementById("af-otp-hint");
        if (hint) hint.textContent = `OTP sent to ${res.normalized_target} (Demo OTP: ${res.demo_otp_preview})`;
        App.toast(`OTP sent! Demo code: ${res.demo_otp_preview}`, "success");
      } catch (err) {
        App.toast(err.message, "error");
      }
    },

    async submitAffiliateRegister() {
      const channels = Array.from(document.querySelectorAll(".af-ch:checked")).map(i => i.value);
      const targets = Array.from(document.querySelectorAll(".af-tg:checked")).map(i => i.value);
      const methodEl = document.querySelector("input[name='af-method']:checked");
      const acctEl = document.querySelector("input[name='af-acct-type']:checked");
      const u = App.state.user;

      const payload = {
        full_name: document.getElementById("af-fullname")?.value.trim() || "",
        mobile: document.getElementById("af-mobile")?.value.trim() || "",
        email: document.getElementById("af-email")?.value.trim() || "",
        district: document.getElementById("af-district")?.value || "Dhaka",
        channels,
        channel_url: document.getElementById("af-url")?.value.trim() || "",
        target_categories: targets,
        payout_method: methodEl ? methodEl.value : "bKash",
        payout_account_type: acctEl ? acctEl.value : "Personal",
        payout_holder_name: document.getElementById("af-holder")?.value.trim() || "",
        payout_mobile: document.getElementById("af-pmobile")?.value.trim() || "",
        compliance_terms: !!document.getElementById("af-c-terms")?.checked,
      };
      if (!u) {
        payload.password = document.getElementById("af-pass")?.value || "";
        payload.confirm_password = document.getElementById("af-pass2")?.value || "";
        payload.otp = document.getElementById("af-otp")?.value.trim() || "";
      }

      const btn = document.getElementById("af-submit-btn");
      if (btn) { btn.disabled = true; btn.textContent = "Submitting Application..."; }
      try {
        const res = await App.api("/api/affiliate/register", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        this._lastAffiliateSubmission = {
          application_ref_id: res.application_ref_id,
          ref_code: res.ref_code,
          status: res.status || "pending",
        };
        await App.refreshBootstrap();
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) {
        App.toast(err.message, "error");
        if (btn) { btn.disabled = false; btn.textContent = "Submit Affiliate Application"; }
      }
    },

    renderAffiliateLogin() {
      const notice = this._affiliateLoginNotice || null;
      return `
      <div class="container" style="padding-top:18px;max-width:520px;">
        ${this._renderAffiliateTabBar("login")}

        <div class="panel" style="padding:26px 24px;">
          <span class="badge badge-emerald">🔐 Affiliate Partner Portal</span>
          <h1 style="margin:6px 0 4px;font-size:1.5rem;">Affiliate Login</h1>
          <p style="margin:0 0 16px;font-size:0.86rem;color:var(--ink-500);">
            Sign in with your registered Email Address or Mobile Number to manage your referral links, coupons, and bKash/Nagad payouts.
          </p>

          ${notice ? `
            <div style="padding:12px 14px;border-radius:10px;margin-bottom:14px;font-size:0.86rem;line-height:1.5;
                        border:1px solid ${notice.status === "pending" ? "#fcd34d" : "#fca5a5"};
                        background:${notice.status === "pending" ? "#fffbeb" : "#fef2f2"};
                        color:${notice.status === "pending" ? "#92400e" : "#991b1b"};">
              <strong>${notice.status === "pending" ? "⏳ Application Under Review" : `⚠️ Account ${esc((notice.status || "").toUpperCase())}`}</strong>
              ${notice.ref ? `<span style="margin-left:6px;font-family:monospace;">(${esc(notice.ref)})</span>` : ""}
              <div style="margin-top:4px;">${esc(notice.message)}</div>
              ${notice.status !== "pending" ? `<div style="margin-top:6px;">Need help? Email <a href="mailto:support@prosnobd.com" style="text-decoration:underline;font-weight:700;color:inherit;">support@prosnobd.com</a></div>` : ""}
            </div>` : ""}

          <form onsubmit="event.preventDefault(); ProsnoPages.submitAffiliateLogin();">
            <div class="form-group">
              <label class="form-label">Email Address or Registered Mobile Number</label>
              <input id="afl-id" class="form-control" placeholder="affiliate@prosnobd.com or 01XXXXXXXXX" required />
            </div>
            <div class="form-group">
              <label class="form-label">Password</label>
              <div style="position:relative;">
                <input id="afl-pass" type="password" class="form-control" placeholder="Enter your password" style="padding-right:64px;" required />
                <button type="button" class="btn btn-ghost btn-sm"
                        style="position:absolute;right:6px;top:50%;transform:translateY(-50%);padding:4px 8px;font-size:0.75rem;"
                        onclick="const i=document.getElementById('afl-pass'); i.type=i.type==='password'?'text':'password'; this.textContent=i.type==='password'?'Show':'Hide';">
                  Show
                </button>
              </div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0 16px;font-size:0.84rem;">
              <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
                <input id="afl-remember" type="checkbox" checked /> Remember me
              </label>
              <a href="/forgot-password" data-link="/forgot-password" style="color:var(--brand-700);font-weight:700;">Forgot Password?</a>
            </div>
            <button id="afl-btn" type="submit" class="btn btn-primary btn-block">Login to Affiliate Dashboard</button>
          </form>

          <p style="text-align:center;font-size:0.85rem;color:var(--ink-500);margin:16px 0 0;">
            New to the program? <a href="/affiliate/register" data-link="/affiliate/register" style="color:var(--brand-700);font-weight:700;">Register as an Affiliate →</a>
          </p>
        </div>
        ${UI.renderAdSlot("affiliate-login-after-form")}
      </div>`;
    },

    async submitAffiliateLogin() {
      const btn = document.getElementById("afl-btn");
      if (btn) { btn.disabled = true; btn.textContent = "Verifying..."; }
      this._affiliateLoginNotice = null;
      try {
        const res = await App.api("/api/affiliate/login", {
          method: "POST",
          body: JSON.stringify({
            identifier: document.getElementById("afl-id").value.trim(),
            password: document.getElementById("afl-pass").value,
            remember_me: !!document.getElementById("afl-remember")?.checked,
          }),
        });
        if (res.ok && res.affiliate_status === "approved") {
          await App.refreshBootstrap();
          App.toast("Welcome to your Affiliate Dashboard!", "success");
          App.navigate("/affiliate/dashboard");
          return;
        }
        // Pending, Rejected, or Suspended notice
        this._affiliateLoginNotice = {
          status: res.affiliate_status || "pending",
          ref: res.application_ref_id || res.ref_code || "",
          message: res.message,
        };
        window.renderRoute();
      } catch (err) {
        App.toast(err.message, "error");
        if (err.data && err.data.affiliate_status === "not_applied") {
          this._affiliateLoginNotice = { status: "not_applied", message: err.message };
          window.renderRoute();
          return;
        }
        if (btn) { btn.disabled = false; btn.textContent = "Login to Affiliate Dashboard"; }
      }
    },

    async renderAffiliateDashboard() {
      if (!App.state.user) {
        return `<div class="container" style="padding:36px 14px;text-align:center;"><div class="panel" style="max-width:460px;margin:0 auto;"><h2>Login Required</h2><button class="btn btn-primary" onclick="ProsnoUI.openAuthModal('login')">Login</button></div></div>`;
      }
      const d = await App.api("/api/affiliate/dashboard");
      if (d.status === "not_applied") {
        App.navigate("/affiliate/register");
        return "";
      }
      if (d.status !== "approved") {
        return `<div class="container" style="padding:36px 14px;max-width:600px;">
          <div class="panel" style="text-align:center;">
            <span class="badge badge-amber">Status: ${esc(d.status.toUpperCase())}</span>
            <h2 style="margin:10px 0 6px;">Affiliate Application Under Review</h2>
            <p style="color:var(--ink-500);">Your referral code <strong>${esc(d.affiliate.ref_code)}</strong> will activate as soon as prosnobd Admin approves your application.</p>
          </div>
        </div>`;
      }

      const aff = d.affiliate;
      const st = d.stats;
      const origin = window.location.origin;
      const baseRefUrl = `${origin}/?ref=${aff.ref_code}`;
      const deepLinks = [
        { label: "Homepage", url: baseRefUrl },
        { label: "BCS Question Bank", url: `${origin}/govt-job/bcs?ref=${aff.ref_code}` },
        { label: "Web Dev with AI Course", url: `${origin}/others/courses/web-development-with-ai?ref=${aff.ref_code}` },
        { label: "Live OMR Mock Test", url: `${origin}/others/mock-test?ref=${aff.ref_code}` },
      ];

      return `
      <div class="container" style="padding-top:18px;">
        <div class="panel" style="background:linear-gradient(135deg,#064e3b,#0f766e);color:#fff;border:none;margin-bottom:16px;">
          <span class="badge badge-amber">✅ Approved Partner • ${st.commission_rate}% Commission • Buyer Gets ${esc(st.buyer_discount_label)}</span>
          <h1 style="margin:6px 0 4px;">Affiliate Partner Dashboard</h1>
          <div style="font-size:0.86rem;opacity:0.9;">
            Referral Code: <strong>${esc(aff.ref_code)}</strong> &nbsp;|&nbsp; Payout: <strong>${esc(aff.payout_method)} (${esc(aff.payout_mobile)})</strong>
          </div>
        </div>

        <div class="stat-grid">
          <div class="stat-card"><div class="stat-label">Link Clicks</div><div class="stat-val">${st.clicks}</div></div>
          <div class="stat-card"><div class="stat-label">Conversions</div><div class="stat-val">${st.conversions}</div></div>
          <div class="stat-card"><div class="stat-label">Pending (Hold ${st.hold_days}d)</div><div class="stat-val">${App.formatBDT(st.pending_balance)}</div></div>
          <div class="stat-card"><div class="stat-label">Available Matured</div><div class="stat-val" style="color:var(--brand-700);">${App.formatBDT(st.available_matured_balance)}</div></div>
          <div class="stat-card"><div class="stat-label">Total Paid</div><div class="stat-val">${App.formatBDT(st.total_paid)}</div></div>
        </div>

        ${UI.renderAdSlot("affiliate-dash-after-stats")}

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px;margin-bottom:10px;">
          <div class="panel">
            <h3 style="margin:0 0 10px;">🔗 Referral Link &amp; Deep-Link Generator</h3>
            ${deepLinks.map(l => `
              <div style="margin-bottom:8px;">
                <small style="font-weight:700;color:var(--ink-500);">${esc(l.label)}</small>
                <div style="display:flex;gap:6px;margin-top:2px;">
                  <input class="form-control" readonly value="${esc(l.url)}" style="font-size:0.8rem;" />
                  <button class="btn btn-outline btn-sm" onclick="navigator.clipboard.writeText('${esc(l.url)}');ProsnoApp.toast('Link copied!','success')">Copy</button>
                </div>
              </div>
            `).join("")}
          </div>

          <div class="panel">
            <h3 style="margin:0 0 10px;">🏷️ Custom Coupon &amp; bKash/Nagad Payout</h3>
            <div style="display:flex;gap:8px;margin-bottom:14px;">
              <input id="aff-custom-coupon" class="form-control" placeholder="e.g., FARHANA10" value="${esc(aff.coupon_code || "")}" />
              <button class="btn btn-primary btn-sm" onclick="ProsnoPages.saveAffiliateCoupon()">Save Coupon</button>
            </div>
            <hr style="border:none;border-top:1px solid var(--border);margin:14px 0;" />
            <div style="font-size:0.84rem;margin-bottom:10px;">
              Minimum Payout Threshold: <strong>${App.formatBDT(st.min_payout)}</strong> (balances below roll over).
            </div>
            <button class="btn btn-accent btn-block" ${st.available_matured_balance < st.min_payout ? "disabled" : ""}
                    onclick="ProsnoPages.requestAffiliatePayout(${st.available_matured_balance})">
              💸 Request Payout (${App.formatBDT(st.available_matured_balance)}) via ${esc(aff.payout_method)}
            </button>
          </div>
        </div>

        ${UI.renderAdSlot("affiliate-dash-after-links")}

        <div class="panel" style="margin-bottom:10px;">
          <h3 style="margin:0 0 8px;">📣 Shareable Promotional Banner &amp; Captions</h3>
          <img src="/static/images/prosnobd-ad-banner.png" alt="prosnobd Banner" style="border-radius:10px;max-height:100px;margin-bottom:10px;" />
          <textarea class="form-control" rows="2" readonly>🔥 BCS, Bank, University Admission ও Career Course প্রস্তুতি নাও prosnobd-তে! আমার লিংক (${esc(baseRefUrl)}) অথবা কুপন কোড ${esc(aff.coupon_code || aff.ref_code)} ব্যবহার করে পাও স্পেশাল ডিসকাউন্ট!</textarea>
        </div>

        ${UI.renderAdSlot("affiliate-dash-after-promo")}

        <div class="panel">
          <h3 style="margin:0 0 10px;">📊 Commission &amp; Payout History</h3>
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>Sale Item</th><th>TrxID</th><th>Net Sale</th><th>Commission</th><th>Status</th><th>Matures</th></tr></thead>
            <tbody>
              ${d.commissions.map(c => `
                <tr>
                  <td>${esc(c.item_title)}</td>
                  <td><code>${esc(c.trx_id)}</code></td>
                  <td>${App.formatBDT(c.net_sale_amount)}</td>
                  <td><strong>${App.formatBDT(c.commission_amount)} (${c.commission_rate}%)</strong></td>
                  <td><span class="badge ${c.status === "matured" ? "badge-emerald" : (c.status === "reversed" ? "badge-danger" : "badge-amber")}">${esc(c.status)}</span></td>
                  <td>${esc(c.matures_at.slice(0, 10))}</td>
                </tr>
              `).join("") || `<tr><td colspan="6" style="color:var(--ink-500);">No referred sales yet. Share your link to start earning 15%!</td></tr>`}
            </tbody>
          </table></div>
        </div>
        ${UI.renderAdSlot("affiliate-dash-after-history")}
      </div>`;
    },

    async saveAffiliateCoupon() {
      const code = document.getElementById("aff-custom-coupon").value.trim();
      try {
        const res = await App.api("/api/affiliate/coupon", { method: "POST", body: JSON.stringify({ coupon_code: code }) });
        App.toast(`Custom coupon '${res.coupon_code}' saved!`, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    async requestAffiliatePayout(amount) {
      try {
        const res = await App.api("/api/affiliate/payout", { method: "POST", body: JSON.stringify({ amount }) });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ================= 7. LEGAL PAGES & ABOUT =================
    async renderLegalPage(slug) {
      const data = await App.api(`/api/legal/${slug}`);
      return `
      <div class="container" style="padding-top:20px;max-width:880px;">
        <div class="panel legal-prose">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
            <span class="badge badge-emerald">Official Legal Document • prosnobd</span>
            <small style="color:var(--ink-500);">Last updated: ${esc(data.page.updated_at.slice(0, 10))}</small>
          </div>
          ${data.page.rendered_html}
        </div>
        ${UI.renderAdSlot("legal-after-content-" + slug)}
      </div>`;
    },

    // ================= 8. DEDICATED AUTH PAGES (/login, /register, /forgot-password, /admin/login) =================
    renderStudentLogin() {
      if (App.state.user) {
        setTimeout(() => App.navigate("/dashboard"), 0);
        return "";
      }
      return `
      <div class="auth-page-wrap">
        <div class="auth-card">
          <div style="text-align:center;margin-bottom:18px;">
            <div style="display:inline-flex;align-items:center;gap:10px;margin-bottom:8px;">
              <img src="/static/images/prosnobd-icon.jpg" alt="prosnobd" class="auth-brand-icon-img" />
              <span style="font-size:1.55rem;font-weight:900;color:var(--brand-800);letter-spacing:-0.03em;">prosno<span style="color:var(--accent-500);">bd</span></span>
            </div>
            <h1 style="margin:0 0 4px;font-size:1.45rem;">Student Login</h1>
            <p style="margin:0;font-size:0.86rem;color:var(--ink-500);">Sign in with your Bangladeshi Mobile Number or Email</p>
          </div>

          <form onsubmit="event.preventDefault(); ProsnoPages.submitStudentLogin();">
            <div class="form-group">
              <label class="form-label" for="stu-login-id">Phone Number or Email (মোবাইল নম্বর বা ইমেইল)</label>
              <input id="stu-login-id" class="form-control" autocomplete="username" required
                     placeholder="017XXXXXXXX, +88017..., ০১৭..., or email"
                     oninput="ProsnoPages.onIdentifierInput('stu-login-id','stu-login-hint')" />
              <div id="stu-login-hint" class="norm-hint"></div>
            </div>

            <div class="form-group">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                <label class="form-label" for="stu-login-pw" style="margin:0;">Password (পাসওয়ার্ড)</label>
                <a href="/forgot-password" data-link="/forgot-password" style="font-size:0.8rem;font-weight:700;color:var(--brand-700);">Forgot Password?</a>
              </div>
              <div class="pw-field-wrap">
                <input id="stu-login-pw" type="password" class="form-control" autocomplete="current-password" required placeholder="Enter your password" />
                <button type="button" class="pw-toggle-btn" aria-label="Show password"
                        onclick="ProsnoUI.togglePasswordVisibility('stu-login-pw', this)">👁️</button>
              </div>
            </div>

            <div id="stu-login-err" style="display:none;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:9px 12px;border-radius:10px;font-size:0.83rem;font-weight:600;margin-bottom:12px;"></div>

            <button id="stu-login-btn" type="submit" class="btn btn-primary btn-block" style="padding:11px 16px;font-size:0.95rem;">
              Login to Student Portal
            </button>
          </form>

          <div style="text-align:center;margin-top:18px;padding-top:16px;border-top:1px solid var(--border);font-size:0.88rem;color:var(--ink-700);">
            Don't have an account?
            <a href="/register" data-link="/register" style="color:var(--brand-700);font-weight:800;margin-left:4px;">Sign Up →</a>
          </div>
        </div>
      </div>`;
    },

    onIdentifierInput(inputId, hintId) {
      const inp = document.getElementById(inputId);
      const hint = document.getElementById(hintId);
      if (!inp || !hint) return;
      const val = inp.value.trim();
      if (!val) { hint.textContent = ""; hint.className = "norm-hint"; return; }
      const res = App.normalizeIdentifierClient(val);
      if (res.kind === "mobile") {
        hint.textContent = `✓ BD Mobile Normalized: ${res.value}`;
        hint.className = "norm-hint ok";
      } else if (res.kind === "email") {
        hint.textContent = `✓ Email Detected: ${res.value}`;
        hint.className = "norm-hint ok";
      } else {
        hint.textContent = "Enter a valid Bangladeshi number (013–019) or email address";
        hint.className = "norm-hint err";
      }
    },

    onPhoneOnlyInput(inputId, hintId) {
      const inp = document.getElementById(inputId);
      const hint = document.getElementById(hintId);
      if (!inp || !hint) return;
      const val = inp.value.trim();
      if (!val) { hint.textContent = ""; hint.className = "norm-hint"; return; }
      const res = App.normalizeIdentifierClient(val);
      if (res.kind === "mobile") {
        hint.textContent = `✓ Valid BD Mobile → ${res.value}`;
        hint.className = "norm-hint ok";
      } else {
        hint.textContent = "Must be a valid BD 013–019 mobile number (supports +880 & ০-৯)";
        hint.className = "norm-hint err";
      }
    },

    async submitStudentLogin() {
      const errBox = document.getElementById("stu-login-err");
      const btn = document.getElementById("stu-login-btn");
      const identifier = document.getElementById("stu-login-id").value.trim();
      const password = document.getElementById("stu-login-pw").value;
      if (errBox) errBox.style.display = "none";
      if (btn) btn.disabled = true;
      try {
        const res = await App.api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ identifier, password, device_label: App.getDeviceLabel() }),
        });
        await App.refreshBootstrap();
        App.toast(`Welcome back, ${res.full_name}!`, "success");
        const pendingRaw = sessionStorage.getItem("prosnobd_pending_mock_pkg");
        if (pendingRaw) {
          sessionStorage.removeItem("prosnobd_pending_mock_pkg");
          try {
            const p = JSON.parse(pendingRaw);
            App.navigate(`/others/mock-test/search?category=${encodeURIComponent(p.slug)}`);
            setTimeout(() => UI.openCheckoutModal({ itemType: "mock_package", itemKey: p.slug }), 250);
            return;
          } catch (_) {}
        }
        App.navigate("/dashboard");
      } catch (err) {
        if (err.status === 423 && err.data && err.data.code === "DEVICE_LOCKED") {
          UI.openDeviceChangeModal(err.data.error, err.data.user_id, identifier);
        } else if (errBox) {
          errBox.textContent = err.message;
          errBox.style.display = "block";
        } else {
          App.toast(err.message, "error");
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    },

    renderStudentRegister() {
      if (App.state.user) {
        setTimeout(() => App.navigate("/dashboard"), 0);
        return "";
      }
      const examCategories = [
        "Scholarship (Class 5 & 8)",
        "SSC",
        "HSC",
        "Admission Test",
        "Govt. Job",
        "Others",
      ];
      return `
      <div class="auth-page-wrap">
        <div class="auth-card auth-card-wide">
          <div style="text-align:center;margin-bottom:18px;">
            <span class="badge badge-emerald" style="margin-bottom:6px;">prosnobd Student Account</span>
            <h1 style="margin:0 0 4px;font-size:1.45rem;">Create Your Free Account</h1>
            <p style="margin:0;font-size:0.84rem;color:var(--ink-500);">Sign up in under a minute to access Question Banks, Mock Tests &amp; Courses</p>
          </div>

          <form onsubmit="event.preventDefault(); ProsnoPages.submitStudentRegister();">
            <div class="form-group">
              <label class="form-label" for="reg-fullname">Full Name (পূর্ণ নাম) <span style="color:var(--danger-600);">*</span></label>
              <input id="reg-fullname" class="form-control" required minlength="2" maxlength="80" placeholder="e.g., Tanvir Ahmed / তানভীর আহমেদ" />
            </div>

            <div class="auth-form-grid">
              <div class="form-group">
                <label class="form-label" for="reg-mobile">Mobile Number (মোবাইল নম্বর) <span style="color:var(--danger-600);">*</span></label>
                <input id="reg-mobile" class="form-control" required placeholder="017XXXXXXXX / +880... / ০১৭..."
                       oninput="ProsnoPages.onPhoneOnlyInput('reg-mobile','reg-mobile-hint')" />
                <div id="reg-mobile-hint" class="norm-hint"></div>
              </div>

              <div class="form-group">
                <label class="form-label" for="reg-email">Email Address (ইমেইল) <small style="font-weight:500;color:var(--ink-400);">(Optional)</small></label>
                <input id="reg-email" type="email" class="form-control" placeholder="student@example.com" />
              </div>
            </div>

            <div class="auth-form-grid">
              <div class="form-group">
                <label class="form-label" for="reg-category">Exam Category (পরীক্ষার বিভাগ) <span style="color:var(--danger-600);">*</span></label>
                <select id="reg-category" class="form-control" required>
                  <option value="">— Select Category —</option>
                  ${examCategories.map(cat => `<option value="${esc(cat)}">${esc(cat)}</option>`).join("")}
                </select>
              </div>

              <div class="form-group">
                <label class="form-label" for="reg-institution">School / College Name (প্রতিষ্ঠানের নাম) <small style="font-weight:500;color:var(--ink-400);">(Optional)</small></label>
                <input id="reg-institution" class="form-control" maxlength="120" placeholder="e.g., Notre Dame College / Rajshahi College" />
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="reg-address">Address (ঠিকানা) <span style="color:var(--danger-600);">*</span></label>
              <input id="reg-address" class="form-control" required maxlength="150" placeholder="e.g., Mirpur, Dhaka / Narayanganj" />
            </div>

            <div class="auth-form-grid">
              <div class="form-group">
                <label class="form-label" for="reg-pw">Password (পাসওয়ার্ড) <span style="color:var(--danger-600);">*</span></label>
                <div class="pw-field-wrap">
                  <input id="reg-pw" type="password" class="form-control" required minlength="8" autocomplete="new-password" placeholder="Minimum 8 characters" />
                  <button type="button" class="pw-toggle-btn" aria-label="Show password"
                          onclick="ProsnoUI.togglePasswordVisibility('reg-pw', this)">👁️</button>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label" for="reg-pw2">Confirm Password <span style="color:var(--danger-600);">*</span></label>
                <div class="pw-field-wrap">
                  <input id="reg-pw2" type="password" class="form-control" required minlength="8" autocomplete="new-password" placeholder="Re-enter password" />
                  <button type="button" class="pw-toggle-btn" aria-label="Show password"
                          onclick="ProsnoUI.togglePasswordVisibility('reg-pw2', this)">👁️</button>
                </div>
              </div>
            </div>

            <div style="background:#f8fafc;border:1px solid var(--border);border-radius:12px;padding:10px 12px;margin-bottom:12px;">
              <div style="display:flex;gap:8px;align-items:flex-end;">
                <div style="flex:1;">
                  <label class="form-label" for="reg-otp" style="font-size:0.78rem;">Mobile / Email OTP Verification <small style="font-weight:500;color:var(--ink-400);">(Optional fast-track or click Send OTP)</small></label>
                  <input id="reg-otp" class="form-control" placeholder="6-digit OTP code" />
                </div>
                <button type="button" class="btn btn-accent btn-sm" style="height:40px;" onclick="ProsnoPages.sendPageOtp('register')">Send OTP</button>
              </div>
              <div id="otp-demo-box" style="display:none;margin-top:8px;padding:7px 10px;border-radius:8px;background:#ecfdf5;color:#065f46;font-size:0.78rem;font-weight:700;"></div>
            </div>

            <label style="display:flex;align-items:flex-start;gap:8px;font-size:0.82rem;margin:8px 0 14px;cursor:pointer;">
              <input id="reg-terms" type="checkbox" required style="margin-top:3px;" />
              <span>I agree to the <a href="/terms-and-conditions" target="_blank" style="color:var(--brand-700);font-weight:700;text-decoration:underline;">Terms &amp; Conditions</a> and <a href="/privacy-policy" target="_blank" style="color:var(--brand-700);font-weight:700;text-decoration:underline;">Privacy Policy</a> of prosnobd.</span>
            </label>

            <div id="stu-reg-err" style="display:none;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:9px 12px;border-radius:10px;font-size:0.83rem;font-weight:600;margin-bottom:12px;"></div>

            <button id="stu-reg-btn" type="submit" class="btn btn-primary btn-block" style="padding:11px 16px;font-size:0.95rem;">
              Create Student Account
            </button>
          </form>

          <div style="text-align:center;margin-top:16px;padding-top:14px;border-top:1px solid var(--border);font-size:0.86rem;color:var(--ink-700);">
            Already have an account?
            <a href="/login" data-link="/login" style="color:var(--brand-700);font-weight:800;margin-left:4px;">Login →</a>
          </div>
        </div>
      </div>`;
    },

    async sendPageOtp(purpose) {
      const target = purpose === "register"
        ? (document.getElementById("reg-mobile").value.trim() || document.getElementById("reg-email").value.trim())
        : document.getElementById("fp-target").value.trim();
      if (!target) return App.toast("Please enter your Bangladeshi mobile number or email first.", "error");
      try {
        const res = await App.api("/api/auth/send-otp", {
          method: "POST",
          body: JSON.stringify({ target, purpose }),
        });
        const box = document.getElementById("otp-demo-box");
        if (box) {
          box.style.display = "block";
          box.textContent = `✓ OTP sent to ${res.normalized_target} (Demo Preview Code: ${res.demo_otp_preview})`;
        }
        App.toast(res.message, "success");
      } catch (err) {
        App.toast(err.message, "error");
      }
    },

    async submitStudentRegister() {
      const errBox = document.getElementById("stu-reg-err");
      const btn = document.getElementById("stu-reg-btn");
      if (errBox) errBox.style.display = "none";

      const pw = document.getElementById("reg-pw").value;
      const pw2 = document.getElementById("reg-pw2").value;
      if (pw.length < 8) {
        errBox.textContent = "Password must be at least 8 characters long.";
        errBox.style.display = "block";
        return;
      }
      if (pw !== pw2) {
        errBox.textContent = "Password and Confirm Password do not match.";
        errBox.style.display = "block";
        return;
      }

      if (btn) btn.disabled = true;
      try {
        const res = await App.api("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({
            full_name: document.getElementById("reg-fullname").value.trim(),
            mobile: document.getElementById("reg-mobile").value.trim(),
            email: document.getElementById("reg-email").value.trim(),
            academic_category: document.getElementById("reg-category").value,
            address: document.getElementById("reg-address").value.trim(),
            institution_name: document.getElementById("reg-institution").value.trim(),
            password: pw,
            confirm_password: pw2,
            otp: document.getElementById("reg-otp").value.trim(),
            terms_accepted: document.getElementById("reg-terms").checked,
            device_label: App.getDeviceLabel(),
          }),
        });
        await App.refreshBootstrap();
        App.toast(res.message, "success");
        const pendingRaw = sessionStorage.getItem("prosnobd_pending_mock_pkg");
        if (pendingRaw) {
          sessionStorage.removeItem("prosnobd_pending_mock_pkg");
          try {
            const p = JSON.parse(pendingRaw);
            App.navigate(`/others/mock-test/search?category=${encodeURIComponent(p.slug)}`);
            setTimeout(() => UI.openCheckoutModal({ itemType: "mock_package", itemKey: p.slug }), 250);
            return;
          } catch (_) {}
        }
        App.navigate("/dashboard");
      } catch (err) {
        errBox.textContent = err.message;
        errBox.style.display = "block";
      } finally {
        if (btn) btn.disabled = false;
      }
    },

    renderForgotPassword() {
      return `
      <div class="auth-page-wrap">
        <div class="auth-card">
          <h1 style="margin:0 0 6px;font-size:1.45rem;">Reset Password</h1>
          <p style="margin:0 0 14px;font-size:0.85rem;color:var(--ink-500);">Enter your registered Bangladeshi phone number or email to receive a 6-digit reset OTP.</p>
          <div style="display:flex;gap:8px;align-items:flex-end;margin-bottom:8px;">
            <div style="flex:1;">
              <label class="form-label" for="fp-target">Phone Number or Email</label>
              <input id="fp-target" class="form-control" placeholder="017XXXXXXXX / +880... / email"
                     oninput="ProsnoPages.onIdentifierInput('fp-target','fp-hint')" />
            </div>
            <button class="btn btn-accent" type="button" onclick="ProsnoPages.sendPageOtp('reset_password')">Send OTP</button>
          </div>
          <div id="fp-hint" class="norm-hint" style="margin-bottom:8px;"></div>
          <div id="otp-demo-box" style="display:none;margin-bottom:10px;padding:8px 10px;border-radius:8px;background:#ecfdf5;color:#065f46;font-size:0.8rem;font-weight:700;"></div>
          <div class="form-group"><label class="form-label" for="fp-otp">6-Digit OTP</label><input id="fp-otp" class="form-control" placeholder="Enter OTP" /></div>
          <div class="form-group">
            <label class="form-label" for="fp-pw">New Password (min 8 chars)</label>
            <div class="pw-field-wrap">
              <input id="fp-pw" type="password" class="form-control" placeholder="Minimum 8 characters" />
              <button type="button" class="pw-toggle-btn" aria-label="Show password" onclick="ProsnoUI.togglePasswordVisibility('fp-pw', this)">👁️</button>
            </div>
          </div>
          <button class="btn btn-primary btn-block" onclick="ProsnoPages.submitForgotPassword()">Reset Password</button>
          <div style="text-align:center;margin-top:14px;font-size:0.85rem;">
            <a href="/login" data-link="/login" style="color:var(--brand-700);font-weight:700;">← Back to Student Login</a>
          </div>
        </div>
      </div>`;
    },

    async submitForgotPassword() {
      try {
        const res = await App.api("/api/auth/forgot-password", {
          method: "POST",
          body: JSON.stringify({
            target: document.getElementById("fp-target").value.trim(),
            otp: document.getElementById("fp-otp").value.trim(),
            new_password: document.getElementById("fp-pw").value,
          }),
        });
        App.toast(res.message, "success");
        App.navigate("/login");
      } catch (err) {
        App.toast(err.message, "error");
      }
    },

    // Dedicated Standalone Admin/Editor Login Page (/admin/login) — unlinked from public nav/footer
    renderAdminLogin() {
      if (App.state.user && ["admin", "editor"].includes(App.state.user.role)) {
        setTimeout(() => App.navigate("/admin"), 0);
        return "";
      }
      return `
      <div class="auth-admin-wrap">
        <div class="auth-admin-card">
          <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;">
            <img src="/static/images/prosnobd-icon.jpg" alt="prosnobd" class="auth-brand-icon-img" style="width:46px;height:46px;" />
            <div>
              <div style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.08em;color:#34d399;font-weight:800;">Restricted Console</div>
              <h1 style="margin:0;font-size:1.3rem;color:#fff;">Admin / Editor Sign In</h1>
            </div>
          </div>
          <p style="margin:0 0 18px;font-size:0.82rem;color:#94a3b8;">
            Authorized prosnobd staff only. Protected by strict rate limiting, server-side role verification, and HttpOnly strict session cookies.
          </p>

          <form onsubmit="event.preventDefault(); ProsnoPages.submitAdminLogin();">
            <div class="form-group">
              <label class="form-label" for="adm-login-id">Admin Email or Phone</label>
              <input id="adm-login-id" class="form-control" autocomplete="username" required placeholder="admin@prosnobd.com" />
            </div>
            <div class="form-group">
              <label class="form-label" for="adm-login-pw">Password</label>
              <div class="pw-field-wrap">
                <input id="adm-login-pw" type="password" class="form-control" autocomplete="current-password" required placeholder="••••••••" />
                <button type="button" class="pw-toggle-btn" style="color:#94a3b8;" aria-label="Show password"
                        onclick="ProsnoUI.togglePasswordVisibility('adm-login-pw', this)">👁️</button>
              </div>
            </div>
            <div id="adm-login-err" style="display:none;background:rgba(220,38,38,0.18);border:1px solid rgba(248,113,113,0.45);color:#fecaca;padding:9px 12px;border-radius:10px;font-size:0.82rem;font-weight:600;margin-bottom:12px;"></div>
            <button id="adm-login-btn" type="submit" class="btn btn-primary btn-block" style="padding:11px 16px;">
              Authenticate Staff Session
            </button>
          </form>
        </div>
      </div>`;
    },

    async submitAdminLogin() {
      const errBox = document.getElementById("adm-login-err");
      const btn = document.getElementById("adm-login-btn");
      if (errBox) errBox.style.display = "none";
      if (btn) btn.disabled = true;
      try {
        const res = await App.api("/api/admin/login", {
          method: "POST",
          body: JSON.stringify({
            identifier: document.getElementById("adm-login-id").value.trim(),
            password: document.getElementById("adm-login-pw").value,
            device_label: App.getDeviceLabel(),
          }),
        });
        await App.refreshBootstrap();
        App.toast(`Authenticated as ${res.role.toUpperCase()} (${res.full_name})`, "success");
        App.navigate("/admin");
      } catch (err) {
        if (errBox) {
          errBox.textContent = err.message;
          errBox.style.display = "block";
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    },

    // ================= 9. AFFILIATE VERIFICATION & CERTIFICATE VERIFICATION PORTALS =================
    renderAffiliateVerify() {
      return `
      <div class="container" style="padding:28px 14px;max-width:640px;">
        <div class="panel">
          <span class="badge badge-emerald">Official Verification</span>
          <h1 style="margin:6px 0 6px;font-size:1.5rem;">Affiliate Verification Portal</h1>
          <p style="margin:0 0 16px;font-size:0.86rem;color:var(--ink-500);">
            Verify an official Prosnobd Affiliate Partner by entering their Referral Code (e.g., <code>FARHANA15</code>), Coupon Code (e.g., <code>PROSNO10</code>), or Mobile Number.
          </p>
          <form onsubmit="event.preventDefault(); ProsnoPages.runAffiliateVerify();" style="display:flex;gap:8px;flex-wrap:wrap;">
            <input id="av-query" class="form-control" style="flex:1;min-width:200px;" placeholder="Enter Ref Code, Coupon, or 01XXXXXXXXX" required />
            <button type="submit" class="btn btn-primary">Verify Partner</button>
          </form>
          <div id="av-result" style="margin-top:16px;"></div>
        </div>
        ${UI.renderAdSlot("affiliate-verify-after-form")}
      </div>`;
    },

    async runAffiliateVerify() {
      const q = document.getElementById("av-query").value.trim();
      const box = document.getElementById("av-result");
      if (!q || !box) return;
      try {
        const res = await App.api("/api/affiliate/verify?q=" + encodeURIComponent(q));
        if (!res.found) {
          box.innerHTML = `<div style="padding:12px;border-radius:10px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-weight:600;">❌ ${esc(res.message)}</div>`;
          return;
        }
        const a = res.affiliate;
        box.innerHTML = `
          <div style="padding:14px;border-radius:12px;background:${res.verified ? "#ecfdf5" : "#fffbeb"};border:1px solid ${res.verified ? "#86efac" : "#fcd34d"};">
            <span class="badge ${res.verified ? "badge-emerald" : "badge-amber"}">${res.verified ? "✅ VERIFIED OFFICIAL AFFILIATE" : "⏳ STATUS: " + esc(a.status.toUpperCase())}</span>
            <h3 style="margin:8px 0 4px;">${esc(a.name)}</h3>
            <div style="font-size:0.86rem;color:var(--ink-700);">
              Referral Code: <strong>${esc(a.ref_code)}</strong> &nbsp;•&nbsp;
              Coupon: <strong>${esc(a.coupon_code || "None")}</strong> &nbsp;•&nbsp;
              District: <strong>${esc(a.district)}</strong>
            </div>
          </div>`;
      } catch (err) {
        box.innerHTML = `<div style="color:#b91c1c;">${esc(err.message)}</div>`;
      }
    },

    renderVerifyCertificate() {
      return `
      <div class="container" style="padding:28px 14px;max-width:640px;">
        <div class="panel">
          <span class="badge badge-royal">Prosnobd Credential Check</span>
          <h1 style="margin:6px 0 6px;font-size:1.5rem;">Verify Certificate</h1>
          <p style="margin:0 0 16px;font-size:0.86rem;color:var(--ink-500);">
            Enter a Prosnobd Certificate ID (e.g., <code>PBD-CERT-1</code>) or the student's registered Bangladeshi mobile number to verify an issued Job Preparation Course Certificate.
          </p>
          <form onsubmit="event.preventDefault(); ProsnoPages.runCertificateVerify();" style="display:flex;gap:8px;flex-wrap:wrap;">
            <input id="cv-query" class="form-control" style="flex:1;min-width:200px;" placeholder="Enter PBD-CERT-1 or 01XXXXXXXXX" required />
            <button type="submit" class="btn btn-primary">Verify Certificate</button>
          </form>
          <div id="cv-result" style="margin-top:16px;"></div>
        </div>
        ${UI.renderAdSlot("verify-cert-after-form")}
      </div>`;
    },

    async runCertificateVerify() {
      const q = document.getElementById("cv-query").value.trim();
      const box = document.getElementById("cv-result");
      if (!q || !box) return;
      try {
        const res = await App.api("/api/certificates/verify?q=" + encodeURIComponent(q));
        if (!res.found) {
          box.innerHTML = `<div style="padding:12px;border-radius:10px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-weight:600;">❌ ${esc(res.message)}</div>`;
          return;
        }
        box.innerHTML = res.certificates.map(c => `
          <div style="padding:14px;border-radius:12px;background:#ecfdf5;border:1px solid #86efac;margin-bottom:10px;">
            <span class="badge badge-emerald">🏆 AUTHENTIC PROSNOBD CERTIFICATE</span>
            <h3 style="margin:8px 0 4px;">${esc(c.course_title)}</h3>
            <div style="font-size:0.86rem;color:var(--ink-700);">
              Recipient: <strong>${esc(c.student_name)}</strong> &nbsp;•&nbsp;
              Certificate ID: <code>${esc(c.certificate_id)}</code><br/>
              Instructor: ${esc(c.instructor)} &nbsp;•&nbsp; Issued: ${esc(c.issued_date)}
            </div>
          </div>
        `).join("");
      } catch (err) {
        box.innerHTML = `<div style="color:#b91c1c;">${esc(err.message)}</div>`;
      }
    },

    _renderInquiryFormCard(pageUrl = "/contact") {
      const u = App.state.user;
      return `
      <div class="panel" style="margin-top:16px;">
        <span class="badge badge-emerald">📩 Direct Inquiry &amp; Support Form</span>
        <h2 style="margin:6px 0 4px;font-size:1.35rem;">Send Us Your Inquiry</h2>
        <p style="margin:0 0 14px;font-size:0.86rem;color:var(--ink-500);">
          Have a question about Scholarship, SSC/HSC, University Admission, Govt. Job subscriptions, Courses, Mock Tests, or Affiliates? Fill out the form below and our team will reach out promptly.
        </p>
        <form onsubmit="event.preventDefault(); ProsnoPages.submitContactInquiry('${esc(pageUrl)}');">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
            <div class="form-group">
              <label class="form-label">Full Name <span style="color:#dc2626;">*</span></label>
              <input id="inq-name" class="form-control" value="${esc(u ? u.full_name : "")}" placeholder="Your full name" required />
            </div>
            <div class="form-group">
              <label class="form-label">Mobile Number <small style="color:var(--ink-500);">(01XXXXXXXXX)</small></label>
              <input id="inq-mobile" class="form-control" value="${esc(u ? (u.mobile || "") : "")}" placeholder="017XXXXXXXX" />
            </div>
            <div class="form-group">
              <label class="form-label">Email Address</label>
              <input id="inq-email" type="email" class="form-control" value="${esc(u ? (u.email || "") : "")}" placeholder="you@example.com" />
            </div>
            <div class="form-group">
              <label class="form-label">Inquiry Category</label>
              <select id="inq-cat" class="form-control">
                <option value="General Inquiry">General Inquiry</option>
                <option value="Subscription & PDF Access">Subscription &amp; PDF Access</option>
                <option value="Course Enrollment">Course Enrollment</option>
                <option value="Mock Test Package">Mock Test Package</option>
                <option value="Affiliate Program">Affiliate Program</option>
                <option value="Device Change / Technical Support">Device Change / Technical Support</option>
                <option value="Payment & Refund">Payment &amp; Refund</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Subject <span style="color:#dc2626;">*</span></label>
            <input id="inq-subj" class="form-control" placeholder="e.g., Question about BCS Subscription or Web Dev Course" required />
          </div>
          <div class="form-group">
            <label class="form-label">Message / Details <span style="color:#dc2626;">*</span></label>
            <textarea id="inq-msg" class="form-control" rows="4" placeholder="Write your question or inquiry details here..." required></textarea>
          </div>
          <button id="inq-btn" type="submit" class="btn btn-primary">📨 Submit Inquiry</button>
        </form>
        <div id="inq-result" style="margin-top:12px;"></div>
      </div>`;
    },

    async submitContactInquiry(pageUrl = "/contact") {
      const btn = document.getElementById("inq-btn");
      const out = document.getElementById("inq-result");
      if (btn) { btn.disabled = true; btn.textContent = "Submitting..."; }
      try {
        const res = await App.api("/api/inquiries", {
          method: "POST",
          body: JSON.stringify({
            full_name: document.getElementById("inq-name")?.value.trim() || "",
            mobile: document.getElementById("inq-mobile")?.value.trim() || "",
            email: document.getElementById("inq-email")?.value.trim() || "",
            category: document.getElementById("inq-cat")?.value || "General Inquiry",
            subject: document.getElementById("inq-subj")?.value.trim() || "",
            message: document.getElementById("inq-msg")?.value.trim() || "",
            page_url: pageUrl,
          }),
        });
        if (out) {
          out.innerHTML = `<div style="padding:12px 14px;border-radius:10px;border:1px solid #86efac;background:#f0fdf4;color:#065f46;font-size:0.88rem;font-weight:600;">
            ✅ ${esc(res.message)} (Inquiry #${res.inquiry_id})
          </div>`;
        }
        App.toast(res.message, "success");
        ["inq-subj", "inq-msg"].forEach(id => { const el = document.getElementById(id); if (el) el.value = ""; });
      } catch (err) {
        App.toast(err.message, "error");
        if (out) out.innerHTML = `<div style="color:#b91c1c;font-size:0.85rem;">${esc(err.message)}</div>`;
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = "📨 Submit Inquiry"; }
      }
    },

    renderContact() {
      const site = App.state.site || {};
      return `
      <div class="container" style="padding-top:20px;max-width:860px;">
        <div class="panel" style="background:linear-gradient(135deg,#022c22,#047857);color:#fff;border:none;">
          <span class="badge badge-amber">🤝 prosnobd Support Desk</span>
          <h1 style="margin:8px 0 6px;font-size:clamp(1.45rem,3vw,2rem);">Contact &amp; Inquiry Portal</h1>
          <p style="margin:0;opacity:0.92;font-size:0.92rem;">Email: <strong>${esc(site.support_email || "support@prosnobd.com")}</strong> • Every inquiry submitted below is saved directly to our backend for quick follow-up.</p>
        </div>
        ${this._renderInquiryFormCard("/contact")}
        ${UI.renderAdSlot("about-after-content")}
      </div>`;
    },

    renderAbout() {
      const site = App.state.site || {};
      return `
      <div class="container" style="padding-top:20px;max-width:860px;">
        <div class="panel legal-prose">
          <h2>About prosnobd (www.prosnobd.com)</h2>
          <p><strong>prosnobd</strong> is a mobile-first educational platform built specifically for students and job seekers across Bangladesh—from Primary &amp; Junior Scholarship and SSC/HSC Board Test Papers to University Admission, all 10 major Government Job sectors, practical Career Courses, and real-time OMR Mock Tests.</p>
          <p>Every study resource is protected with view-only HTML5 Canvas watermarking, single-device subscription licensing, and instant BDT gateway verification.</p>
          <h3>Contact Us</h3>
          <p>Email: <strong>${esc(site.support_email || "support@prosnobd.com")}</strong></p>
        </div>
        ${this._renderInquiryFormCard("/about")}
        ${UI.renderAdSlot("about-after-content")}
      </div>`;
    },
  };

  // ================= MAIN SPA ROUTER =================
  window.renderRoute = async function () {
    clearOmrListeners();
    clearCampusCarousel();
    const path = window.location.pathname.replace(/\/+$/, "") || "/";
    const app = document.getElementById("app");
    let bodyHtml = "";

    let standalonePage = false;

    try {
      if (path === "/") {
        bodyHtml = await window.ProsnoPages.renderHome();
      } else if (path === "/login") {
        bodyHtml = window.ProsnoPages.renderStudentLogin();
      } else if (path === "/register") {
        bodyHtml = window.ProsnoPages.renderStudentRegister();
      } else if (path === "/forgot-password") {
        bodyHtml = window.ProsnoPages.renderForgotPassword();
      } else if (path === "/admin/login") {
        standalonePage = true;
        bodyHtml = window.ProsnoPages.renderAdminLogin();
      } else if (path === "/scholarship/class-5" || path === "/scholarship/class-8") {
        bodyHtml = await window.ProsnoPages.renderScholarshipClassPage(path.split("/").pop());
      } else if (/^\/(ssc|hsc)\/(common-subjects|science|commerce|arts)(?:\/(\d{4}))?$/.test(path)) {
        const m = path.match(/^\/(ssc|hsc)\/(common-subjects|science|commerce|arts)(?:\/(\d{4}))?$/);
        bodyHtml = await window.ProsnoPages.renderBoardExamPage(m[1], m[2], m[3] || "");
      } else if (path.startsWith("/admission-test/")) {
        const unis = App.state.admission_universities || {};
        const matched = Object.values(unis).find(u => u.route === path)
          || (path === "/admission-test/dhaka-central-university-7-college" ? unis["dhaka-central-university"] : null);
        if (matched) {
          bodyHtml = await window.ProsnoPages.renderAdmissionUniversityPage(matched.slug);
        } else {
          bodyHtml = await window.ProsnoPages.renderCategory("university-admission", "");
        }
      } else if (path.startsWith("/test-paper/")) {
        const tpParts = path.slice("/test-paper/".length).split("/").filter(Boolean);
        bodyHtml = await window.ProsnoPages.renderTestPaperRoute(tpParts);
      } else if (path.startsWith("/ssc-test-paper/") || path.startsWith("/hsc-test-paper/")) {
        const tpParts = path.replace(/^\/+/, "").split("/").filter(Boolean);
        bodyHtml = await window.ProsnoPages.renderTestPaperRoute(tpParts);
      } else if (path === "/test-papers/ssc") {
        bodyHtml = await window.ProsnoPages.renderTestPaperRoute(["ssc-test-paper"]);
      } else if (path === "/test-papers/hsc") {
        bodyHtml = await window.ProsnoPages.renderTestPaperRoute(["hsc-test-paper"]);
      } else if (ROUTE_TO_CAT[path]) {
        const cfg = ROUTE_TO_CAT[path];
        bodyHtml = await window.ProsnoPages.renderCategory(cfg.slug, cfg.sub);
      } else if (path.startsWith("/govt-job/") && path.slice("/govt-job/".length).includes("/")) {
        bodyHtml = await window.ProsnoPages.renderGovtJobSubPage(path.slice("/govt-job/".length));
      } else if (path === "/others/courses") {
        bodyHtml = await window.ProsnoPages.renderCoursesList();
      } else if (path.startsWith("/others/courses/")) {
        const slug = path.slice("/others/courses/".length);
        bodyHtml = await window.ProsnoPages.renderCourseDetail(slug);
      } else if (path === "/others/mock-test" || path === "/others/mock-test/search") {
        bodyHtml = await window.ProsnoPages.renderMockTestSearchPage();
      } else if (path === "/dashboard") {
        bodyHtml = await window.ProsnoPages.renderDashboard();
      } else if (path === "/affiliate") {
        bodyHtml = window.ProsnoPages.renderAffiliateLanding();
      } else if (path === "/affiliate/register") {
        bodyHtml = window.ProsnoPages.renderAffiliateRegister();
      } else if (path === "/affiliate/login") {
        bodyHtml = window.ProsnoPages.renderAffiliateLogin();
      } else if (path === "/affiliate/verify") {
        bodyHtml = window.ProsnoPages.renderAffiliateVerify();
      } else if (path === "/affiliate/dashboard") {
        bodyHtml = await window.ProsnoPages.renderAffiliateDashboard();
      } else if (path === "/verify-certificate") {
        bodyHtml = window.ProsnoPages.renderVerifyCertificate();
      } else if (["/terms-and-conditions", "/refund-policy", "/privacy-policy"].includes(path)) {
        bodyHtml = await window.ProsnoPages.renderLegalPage(path.slice(1));
      } else if (path === "/about") {
        bodyHtml = window.ProsnoPages.renderAbout();
      } else if (path === "/contact") {
        bodyHtml = window.ProsnoPages.renderContact();
      } else if (path === "/admin") {
        if (!App.state.user || !["admin", "editor"].includes(App.state.user.role)) {
          standalonePage = true;
          window.history.replaceState({}, "", "/admin/login");
          bodyHtml = window.ProsnoPages.renderAdminLogin();
        } else {
          bodyHtml = await window.ProsnoAdmin.renderAdminPanel();
        }
      } else {
        bodyHtml = `<div class="container" style="padding:48px 14px;text-align:center;"><div class="panel" style="max-width:460px;margin:0 auto;"><h2>Page Not Found</h2><a href="/" data-link="/" class="btn btn-primary">Return to prosnobd Home</a></div></div>`;
      }
    } catch (err) {
      bodyHtml = `<div class="container" style="padding:36px 14px;"><div class="panel" style="border-color:#fca5a5;color:#991b1b;"><strong>Error:</strong> ${esc(err.message)}</div></div>`;
    }

    if (standalonePage) {
      app.innerHTML = `<main>${bodyHtml}</main>`;
    } else {
      app.innerHTML = `${UI.renderHeader(path)}<main>${bodyHtml}</main>${UI.renderFooter()}`;
      UI.bindGlobalSearch();
    }
    UI.decorateBrandMentions(app);

    // Smoothly scroll to deep-linked anchor (#subj-..., #questions-pdfs, #doc-...)
    if (window.location.hash && window.location.hash.length > 1) {
      const targetId = decodeURIComponent(window.location.hash.slice(1));
      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          el.classList.add("highlighted");
          setTimeout(() => el.classList.remove("highlighted"), 2600);
        }
      }, 80);
    }
  };

  // Intercept internal SPA links & close slim dropdown popover on outside click
  document.addEventListener("click", (e) => {
    if (App.state.activeDropdown && !e.target.closest("#nav-dropdown-popover") && !e.target.closest(".menubar-bar")) {
      App.state.activeDropdown = null;
      const pop = document.getElementById("nav-dropdown-popover");
      if (pop) pop.remove();
    }
    const a = e.target.closest("a[data-link]");
    if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault();
      App.navigate(a.getAttribute("data-link"));
    }
  });
  window.addEventListener("popstate", () => window.renderRoute());

  // Boot application
  window.addEventListener("DOMContentLoaded", async () => {
    try {
      await App.refreshBootstrap();
      await window.renderRoute();
    } catch (e) {
      document.getElementById("app").innerHTML = `<div style="padding:30px;color:#b91c1c;">Failed to initialize prosnobd: ${esc(e.message)}</div>`;
    }
  });
})();
