/**
 * prosnobd Reusable UI Components:
 * - Global Header (Logo, Fast Global Search, Auth/Dashboard/Admin buttons, NO Language Toggle)
 * - Primary Menubar (Scholarship, Test Papers, University Admission, Govt. Job [10 Categories + Police], Others [Courses + Mock Test])
 * - Global Footer (About, Affiliate, Legal Pages, Contact support@prosnobd.com + Admin-editable helpline)
 * - Reusable Animated <AdSlot /> (excluded from modals, checkout gateways, active timed Mock Test OMR)
 * - Strict View-Only HTML5 Canvas PDF Viewer (zero download/print, blocked right-click/Ctrl+S/Ctrl+P, translucent user watermark)
 * - Private Signed Course Video Modal
 * - Auth Modal (Login, OTP Register, Forgot Password OTP, Single-Device Lock "Request New Device Access")
 * - BDT Payment Checkout Gateway Modal (30% Subscriber Discount, Affiliate Coupon/Ref, Mandatory Subscription Notes + Terms Checkbox)
 */
(function () {
  const App = window.ProsnoApp;
  const esc = (s) => App.escape(s);

  const GOVT_JOB_MENU = [
    { label: "BCS", bn: "বিসিএস", url: "/govt-job/bcs" },
    { label: "Bank Job", bn: "ব্যাংক জব", url: "/govt-job/bank-job" },
    { label: "Teacher", bn: "শিক্ষক নিয়োগ", url: "/govt-job/teacher" },
    { label: "Judge", bn: "জুডিশিয়ারি", url: "/govt-job/judge" },
    { label: "Engineer", bn: "ইঞ্জিনিয়ার", url: "/govt-job/engineer" },
    { label: "BPSC", bn: "বিপিএসসি", url: "/govt-job/bpsc" },
    { label: "Police & NSI", bn: "পুলিশ ও এনএসআই", url: "/govt-job/police-nsi" },
    { label: "Police (Sub-Category)", bn: "বাংলাদেশ পুলিশ", url: "/govt-job/police-nsi/police" },
    { label: "NBR", bn: "এনবিআর", url: "/govt-job/nbr" },
    { label: "Power Sector", bn: "পাওয়ার সেক্টর", url: "/govt-job/power-sector" },
    { label: "ACC", bn: "দুদক (ACC)", url: "/govt-job/acc" },
  ];

  const SCHOLARSHIP_MENU = [
    { label: "Class 5", bn: "৫ম শ্রেণির বৃত্তি পরীক্ষা", url: "/scholarship/class-5" },
    { label: "Class 8", bn: "৮ম শ্রেণির জুনিয়র বৃত্তি", url: "/scholarship/class-8" },
  ];

  const SSC_MENU = [
    { label: "Common Subjects", bn: "১৩টি আবশ্যিক বিষয়", url: "/ssc/common-subjects" },
    { label: "Science", bn: "বিজ্ঞান (৫টি বিষয়)", url: "/ssc/science" },
    { label: "Commerce (Business Studies)", bn: "ব্যবসায় শিক্ষা (৩টি বিষয়)", url: "/ssc/commerce" },
    { label: "Arts (Humanities)", bn: "মানবিক (৪টি বিষয়)", url: "/ssc/arts" },
  ];

  const HSC_MENU = [
    { label: "Common Subjects", bn: "৫টি আবশ্যিক বিষয়", url: "/hsc/common-subjects" },
    { label: "Science", bn: "বিজ্ঞান (৮টি বিষয়)", url: "/hsc/science" },
    { label: "Commerce (Business Studies)", bn: "ব্যবসায় শিক্ষা (৮টি বিষয়)", url: "/hsc/commerce" },
    { label: "Arts (Humanities)", bn: "মানবিক (২০টি বিষয়)", url: "/hsc/arts" },
  ];

  const TEST_PAPERS_MENU = [
    { label: "SSC Test Paper", bn: "এসএসসি টেস্ট পেপার", url: "/test-papers/ssc" },
    { label: "HSC Test Paper", bn: "এইচএসসি টেস্ট পেপার", url: "/test-papers/hsc" },
  ];

  const OTHERS_MENU = [
    { label: "Courses", bn: "স্কিল ও ক্যারিয়ার কোর্স (Course 1–10)", url: "/others/courses" },
    { label: "Mock Test", bn: "মক টেস্ট প্যাকেজ ও OMR ইঞ্জিন", action: "ProsnoUI.openMockTestPackagesModal()" },
  ];

  window.ProsnoUI = {
    BRAND_ICON_URL: "/static/images/prosnobd-icon.jpg",

    brandInline(label = "prosnobd") {
      return `<span class="brand-inline"><img src="${this.BRAND_ICON_URL}" alt="" class="brand-inline-icon" /><span>${esc(label)}</span></span>`;
    },

    decorateBrandMentions(rootEl) {
      if (!rootEl) return;
      const skipTags = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "SELECT", "OPTION", "CODE", "PRE", "TITLE"]);
      const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT, null);
      const nodes = [];
      let cur;
      while ((cur = walker.nextNode())) {
        if (!cur.nodeValue || !/prosnobd/i.test(cur.nodeValue)) continue;
        const p = cur.parentElement;
        if (!p || skipTags.has(p.tagName)) continue;
        if (p.closest(".brand-logo, .footer-brand-logo, .brand-inline, .no-brand-decorate")) continue;
        nodes.push(cur);
      }
      const brandRe = /(^|[^a-zA-Z0-9@./_-])(prosnobd)(?![a-zA-Z0-9._-])/gi;
      nodes.forEach((textNode) => {
        const val = textNode.nodeValue;
        brandRe.lastIndex = 0;
        if (!brandRe.test(val)) return;
        brandRe.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let lastIdx = 0;
        let m;
        while ((m = brandRe.exec(val)) !== null) {
          const prefix = m[1] || "";
          const word = m[2];
          const wordStart = m.index + prefix.length;
          if (wordStart > lastIdx) {
            frag.appendChild(document.createTextNode(val.slice(lastIdx, wordStart)));
          }
          const span = document.createElement("span");
          span.className = "brand-inline";
          const img = document.createElement("img");
          img.src = this.BRAND_ICON_URL;
          img.alt = "";
          img.className = "brand-inline-icon";
          span.appendChild(img);
          span.appendChild(document.createTextNode(word));
          frag.appendChild(span);
          lastIdx = wordStart + word.length;
        }
        if (lastIdx < val.length) {
          frag.appendChild(document.createTextNode(val.slice(lastIdx)));
        }
        textNode.parentNode.replaceChild(frag, textNode);
      });
    },

    // ================= HEADER & MENUBAR =================
    renderHeader(currentPath) {
      const user = App.state.user;
      const openDrop = App.state.activeDropdown;
      const isActive = (p) => currentPath === p || (p !== "/" && currentPath.startsWith(p));

      let dropdownHtml = "";
      if (openDrop === "scholarship") {
        dropdownHtml = this._renderDropdownPopover(SCHOLARSHIP_MENU);
      } else if (openDrop === "ssc") {
        dropdownHtml = this._renderDropdownPopover(SSC_MENU);
      } else if (openDrop === "hsc") {
        dropdownHtml = this._renderDropdownPopover(HSC_MENU);
      } else if (openDrop === "admission") {
        dropdownHtml = this._renderDropdownPopover(App.state.admission_menu || []);
      } else if (openDrop === "test-papers") {
        dropdownHtml = this._renderDropdownPopover((App.state.test_paper_menu && App.state.test_paper_menu.length) ? App.state.test_paper_menu : TEST_PAPERS_MENU);
      } else if (openDrop === "govt-job") {
        dropdownHtml = this._renderDropdownPopover((App.state.govt_job_menu && App.state.govt_job_menu.length) ? App.state.govt_job_menu : GOVT_JOB_MENU);
      } else if (openDrop === "others") {
        dropdownHtml = this._renderDropdownPopover(OTHERS_MENU);
      }

      return `
      <header class="site-header">
        <div class="container">
          <div class="header-top">
            <a href="/" class="brand-logo" data-link="/">
              <img src="${this.BRAND_ICON_URL}" alt="prosnobd icon" class="brand-icon-img" />
              <span>prosno<span class="dot">bd</span></span>
            </a>

            <div class="global-search-wrap">
              <input id="global-search-input" class="global-search-input" type="search"
                     placeholder="Search BCS, DU, SSC 2026, Bank, Python, Mock Test..." autocomplete="off" />
              <button class="search-icon-btn" type="button" aria-label="Search">🔍</button>
              <div id="global-search-results" class="search-dropdown" style="display:none;"></div>
            </div>

            <div class="header-actions">
              ${user ? `
                ${(user.role === "admin" || user.role === "editor") ? `
                  <a href="/admin" data-link="/admin" class="btn btn-accent btn-sm">⚙️ ${user.role === "admin" ? "Admin" : "Editor"}</a>
                ` : ""}
                <a href="/dashboard" data-link="/dashboard" class="btn btn-primary btn-sm">👤 Dashboard</a>
                <button class="btn btn-ghost btn-sm" onclick="ProsnoUI.logout()">Logout</button>
              ` : `
                <a href="/login" data-link="/login" class="btn btn-primary btn-sm">Login</a>
              `}
            </div>
          </div>
        </div>

        <nav class="menubar-bar" aria-label="Primary Categories">
          <div class="container menubar-inner">
            <div class="nav-item">
              <button type="button" class="nav-link ${isActive("/scholarship") || openDrop === "scholarship" ? "active" : ""}" onclick="ProsnoUI.toggleDropdown('scholarship', this)">
                Scholarship Exam (Class 5 &amp; 8) ▾
              </button>
            </div>
            <div class="nav-item">
              <button type="button" class="nav-link ${isActive("/ssc") || openDrop === "ssc" ? "active" : ""}" onclick="ProsnoUI.toggleDropdown('ssc', this)">
                SSC ▾
              </button>
            </div>
            <div class="nav-item">
              <button type="button" class="nav-link ${isActive("/hsc") || openDrop === "hsc" ? "active" : ""}" onclick="ProsnoUI.toggleDropdown('hsc', this)">
                HSC ▾
              </button>
            </div>
            <div class="nav-item">
              <button type="button" class="nav-link ${isActive("/university-admission") || isActive("/admission-test") || openDrop === "admission" ? "active" : ""}" onclick="ProsnoUI.toggleDropdown('admission', this)">
                Admission Test ▾
              </button>
            </div>
            <div class="nav-item">
              <button type="button" class="nav-link ${isActive("/test-paper") || openDrop === "test-papers" ? "active" : ""}" onclick="ProsnoUI.toggleDropdown('test-papers', this)">
                Test Paper ▾
              </button>
            </div>
            <div class="nav-item">
              <button type="button" class="nav-link ${isActive("/govt-job") || openDrop === "govt-job" ? "active" : ""}" onclick="ProsnoUI.toggleDropdown('govt-job', this)">
                Govt. Job ▾
              </button>
            </div>
            <div class="nav-item">
              <button type="button" class="nav-link ${isActive("/others") || isActive("/affiliate") || openDrop === "others" ? "active" : ""}" onclick="ProsnoUI.toggleDropdown('others', this)">
                Others ▾
              </button>
            </div>
          </div>
        </nav>
        ${dropdownHtml}
      </header>
      ${user && user.device_locked ? `
        <div style="background:#fef2f2;border-bottom:2px solid #fca5a5;padding:12px 16px;">
          <div class="container" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <span style="color:#991b1b;font-weight:700;font-size:0.9rem;">🔒 ${esc(user.device_lock_message)}</span>
            <button class="btn btn-danger btn-sm" onclick="ProsnoUI.openDeviceChangeModal()">Request New Device Access</button>
          </div>
        </div>
      ` : ""}
      `;
    },

    _renderMenuNodes(items) {
      return items.map(it => {
        if (it.children && it.children.length) {
          const hasGrandchildren = it.children.some(c => c.children && c.children.length);
          const triggerHtml = it.url
            ? `<div class="nav-dropdown-split-row">
                 <a href="${it.url}" data-link="${it.url}" class="nav-dropdown-link">${esc(it.label)}</a>
                 <button type="button" class="nav-dropdown-chevron-btn" aria-label="Expand ${esc(it.label)}" onclick="event.stopPropagation(); ProsnoUI.toggleNestedSubmenu(this)">▸</button>
               </div>`
            : `<button type="button" class="nav-dropdown-parent-btn" onclick="ProsnoUI.toggleNestedSubmenu(this)">
                 <span>${esc(it.label)}</span>
                 <span style="font-size:0.75rem;opacity:0.75;">▸</span>
               </button>`;
          return `
          <div class="nav-dropdown-parent">
            ${triggerHtml}
            <div class="nav-dropdown-submenu ${hasGrandchildren ? "" : "leaf-scroll"}">
              ${this._renderMenuNodes(it.children)}
            </div>
          </div>`;
        }
        if (it.action) {
          return `
          <button type="button" class="nav-dropdown-link" style="width:100%;text-align:left;background:transparent;border:none;cursor:pointer;"
                  onclick="ProsnoApp.state.activeDropdown=null; const p=document.getElementById('nav-dropdown-popover'); if(p)p.remove(); ${it.action}">
            ${esc(it.label)}
          </button>`;
        }
        return `
        <a href="${it.url}" data-link="${it.url}" class="nav-dropdown-link">
          ${esc(it.label)}
        </a>`;
      }).join("");
    },

    _renderDropdownPopover(items) {
      const leftPx = Math.max(10, Math.min(window.innerWidth - 264, App.state.dropdownLeft || 16));
      const hasDeep = items.some(it => (it.children || []).some(ch => ch.children && ch.children.length));
      const neededWidth = hasDeep ? 760 : 510;
      const flipSub = (leftPx + neededWidth) > window.innerWidth && leftPx > 280;
      return `
      <div id="nav-dropdown-popover" class="nav-dropdown-popover ${flipSub ? "flip-sub" : ""}" style="left:${leftPx}px;">
        ${this._renderMenuNodes(items)}
      </div>`;
    },

    toggleNestedSubmenu(btnEl) {
      const parent = btnEl && btnEl.closest(".nav-dropdown-parent");
      if (!parent) return;
      const wasOpen = parent.classList.contains("open");
      // Close sibling open nodes at the same nesting level only (keeps parent open for Level 3!)
      const container = parent.parentElement;
      if (container) {
        Array.from(container.children).forEach(el => {
          if (el.classList && el.classList.contains("nav-dropdown-parent")) el.classList.remove("open");
        });
      }
      if (!wasOpen) parent.classList.add("open");
    },

    toggleDropdown(key, btnEl = null) {
      if (App.state.activeDropdown === key) {
        App.state.activeDropdown = null;
      } else {
        App.state.activeDropdown = key;
        if (btnEl && btnEl.getBoundingClientRect) {
          App.state.dropdownLeft = Math.round(btnEl.getBoundingClientRect().left);
        }
      }
      window.renderRoute();
    },

    bindGlobalSearch() {
      const inp = document.getElementById("global-search-input");
      const box = document.getElementById("global-search-results");
      if (!inp || !box) return;
      let timer = null;
      inp.addEventListener("input", () => {
        clearTimeout(timer);
        const q = inp.value.trim();
        if (q.length < 2) { box.style.display = "none"; return; }
        timer = setTimeout(async () => {
          try {
            const res = await App.api("/api/search?q=" + encodeURIComponent(q));
            if (!res.results.length) {
              box.innerHTML = `<div style="padding:14px;font-size:0.85rem;color:var(--ink-500);">No matching papers, jobs, or courses for "${esc(q)}".</div>`;
            } else {
              box.innerHTML = res.results.map(r => `
                <div class="search-item" onclick="ProsnoApp.navigate('${esc(r.url)}')">
                  <img src="${esc(r.image)}" alt="" />
                  <div style="flex:1;min-width:0;">
                    <div class="search-item-title">${esc(r.title)}</div>
                    <div class="search-item-sub">${esc(r.type)} • ${esc(r.subtitle)}</div>
                  </div>
                  <span class="badge badge-emerald">${esc(r.badge)}</span>
                </div>
              `).join("");
            }
            box.style.display = "block";
          } catch (_) {}
        }, 180);
      });
      document.addEventListener("click", (e) => {
        if (!inp.contains(e.target) && !box.contains(e.target)) box.style.display = "none";
      });
    },

    // ================= GLOBAL 4-COLUMN FOOTER =================
    renderFooter() {
      return `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid-4">
            <!-- Column 1: Colorful Prosnobd Logo + Download Our Mobile App + Store Badges -->
            <div>
              <a href="/" data-link="/" class="footer-brand-logo" aria-label="Prosnobd Home">
                <img src="${this.BRAND_ICON_URL}" alt="Prosnobd icon" class="footer-brand-icon-img" />
                <span class="footer-brand-word">Prosnobd</span>
              </a>
              <p class="footer-app-heading">Download Our Mobile App</p>
              <div class="store-badges-row">
                <a href="#download-google-play" class="store-badge-btn" onclick="event.preventDefault(); ProsnoApp.toast('Prosnobd Android App (Google Play) — Coming Soon!', 'info');" aria-label="Get it on Google Play">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M3.6 2.4c-.4.4-.6 1-.6 1.8v15.6c0 .8.2 1.4.6 1.8l.1.1 8.8-8.8v-.2L3.7 2.3l-.1.1z" fill="#38bdf8"/>
                    <path d="M15.4 15.8l-2.9-2.9v-.2l2.9-2.9.1.1 3.5 2c1 .6 1 1.5 0 2.1l-3.5 2-.1-.2z" fill="#fbbf24"/>
                    <path d="M15.5 15.7L12.5 12.7 3.6 21.6c.3.4.9.4 1.6 0l10.3-5.9z" fill="#f43f5e"/>
                    <path d="M15.5 9.7L5.2 3.8c-.7-.4-1.3-.4-1.6 0l8.9 8.9 3-3z" fill="#34d399"/>
                  </svg>
                  <span class="store-badge-text">
                    <small>GET IT ON</small>
                    <strong>Google Play</strong>
                  </span>
                </a>
                <a href="#download-app-store" class="store-badge-btn" onclick="event.preventDefault(); ProsnoApp.toast('Prosnobd iOS App (App Store) — Coming Soon!', 'info');" aria-label="Download on the App Store">
                  <svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.09-.52 2.72-1.3z"/>
                  </svg>
                  <span class="store-badge-text">
                    <small>Download on the</small>
                    <strong>App Store</strong>
                  </span>
                </a>
              </div>
            </div>

            <!-- Column 2: Company -->
            <div>
              <div class="footer-title">Company</div>
              <ul class="footer-links">
                <li><a href="/affiliate" data-link="/affiliate">Affiliate Register</a></li>
                <li><a href="/affiliate/login" data-link="/affiliate/login">Affiliate Login</a></li>
                <li><a href="/affiliate/verify" data-link="/affiliate/verify">Affiliate Verification Portal</a></li>
                <li><a href="/privacy-policy" data-link="/privacy-policy">Privacy policy</a></li>
                <li><a href="/refund-policy" data-link="/refund-policy">Refund policy</a></li>
                <li><a href="/terms-and-conditions" data-link="/terms-and-conditions">Terms &amp; Conditions</a></li>
              </ul>
            </div>

            <!-- Column 3: Others -->
            <div>
              <div class="footer-title">Others</div>
              <ul class="footer-links">
                <li><a href="/others/courses" data-link="/others/courses">Job Preparation Courses</a></li>
                <li><a href="/verify-certificate" data-link="/verify-certificate">Verify Certificate</a></li>
                <li><a href="/contact" data-link="/contact">Contact &amp; Inquiry Form</a></li>
                <li><a href="/about" data-link="/about">About Prosnobd</a></li>
              </ul>
            </div>

            <!-- Column 4: Keep up with us at -->
            <div>
              <div class="footer-title">Keep up with us at</div>
              <div class="footer-email-row">
                <span>📧 Email Us:</span>
                <a href="mailto:support@prosnobd100.com">prosnobd100.com</a>
              </div>
              <div class="social-icons-row">
                <a href="https://facebook.com" target="_blank" rel="noopener" class="social-icon-btn fb" aria-label="Facebook" title="Facebook">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V22h3.3z"/></svg>
                </a>
                <a href="https://instagram.com" target="_blank" rel="noopener" class="social-icon-btn ig" aria-label="Instagram" title="Instagram">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noopener" class="social-icon-btn li" aria-label="LinkedIn" title="LinkedIn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/></svg>
                </a>
                <a href="https://youtube.com" target="_blank" rel="noopener" class="social-icon-btn yt" aria-label="YouTube" title="YouTube">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z"/></svg>
                </a>
                <a href="https://tiktok.com" target="_blank" rel="noopener" class="social-icon-btn tt" aria-label="TikTok" title="TikTok">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>
                </a>
              </div>
            </div>
          </div>

          <!-- Centered Bottom Copyright Bar -->
          <div class="footer-bottom-centered">
            © ${this.brandInline("Prosnobd")}. All rights reserved.
          </div>
        </div>
      </footer>`;
    },

    // ================= REUSABLE ANIMATED <AdSlot /> =================
    renderAdSlot(slotId) {
      // Strictly NEVER render inside active timed Mock Test OMR sheets
      if (App.state.activeExamMode) return "";
      const slot = (App.state.ad_slots && App.state.ad_slots[slotId]) || null;
      const globalAd = (App.state.site && App.state.site.ad_global) || {
        mode: "default_brand",
        image_url: "/static/images/prosnobd-ad-banner.png",
        link_url: "/others/courses",
        script_html: "",
      };
      if (slot && !slot.is_enabled) return "";

      const mode = (slot && slot.mode) || globalAd.mode || "default_brand";
      const imgUrl = (slot && slot.image_url) || globalAd.image_url || "/static/images/prosnobd-ad-banner.png";
      const linkUrl = (slot && slot.link_url) || globalAd.link_url || "/others/courses";
      const scriptHtml = (slot && slot.script_html) || globalAd.script_html || "";

      if (mode === "ad_script" && scriptHtml.trim()) {
        return `
        <div class="ad-slot-wrapper" data-ad-slot="${esc(slotId)}">
          <div class="ad-slot-label">Sponsored</div>
          <div class="panel" style="text-align:center;padding:12px;">${scriptHtml}</div>
        </div>`;
      }

      const isInternal = linkUrl.startsWith("/");
      return `
      <div class="ad-slot-wrapper" data-ad-slot="${esc(slotId)}">
        <div class="ad-slot-label">${mode === "custom_banner" ? "Sponsored Banner" : `${this.brandInline("prosnobd")} Featured`}</div>
        <a href="${esc(linkUrl)}" ${isInternal ? `data-link="${esc(linkUrl)}"` : `target="_blank" rel="noopener"`} class="ad-slot-frame">
          <div class="ad-slot-inner">
            ${mode === "default_brand" ? `<div class="ad-brand-icon-overlay"><img src="${this.BRAND_ICON_URL}" alt="prosnobd" /></div>` : ""}
            <img src="${esc(imgUrl)}" alt="prosnobd Advertisement Banner" loading="lazy" />
          </div>
        </a>
      </div>`;
    },

    // ================= STRICT VIEW-ONLY HTML5 CANVAS PDF VIEWER =================
    async openProtectedPDF({ documentId = null, courseSlug = null }) {
      try {
        const data = await App.api("/api/pdf/token", {
          method: "POST",
          body: JSON.stringify({ document_id: documentId, course_slug: courseSlug }),
        });
        this._mountPDFViewer(data);
      } catch (err) {
        if (err.status === 401) {
          App.toast(err.message || "Please log in and subscribe to open this payable PDF.", "error");
          this.openAuthModal("login");
        } else if (err.status === 423) {
          this.openDeviceChangeModal(err.message);
        } else if (err.status === 402) {
          App.toast(err.message || "Active subscription required to open this payable PDF.", "error");
          const catSlug = err.data && err.data.category_slug;
          const cSlug = courseSlug || (err.data && err.data.course_slug);
          if (cSlug) {
            this.openCheckoutModal({ itemType: "course", itemKey: cSlug });
          } else if (catSlug) {
            this.openCheckoutModal({ itemType: "category_sub", itemKey: catSlug });
          }
        } else {
          App.toast(err.message || "Could not open protected PDF.", "error");
        }
      }
    },

    async _mountPDFViewer(tokenData) {
      document.body.classList.add("pdf-viewer-open");
      const root = document.getElementById("modal-root");
      root.innerHTML = `
      <div id="secure-pdf-overlay" class="pdf-viewer-overlay" oncontextmenu="return false;" ondragstart="return false;">
        <div class="pdf-viewer-toolbar">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            <span class="badge badge-amber">🔒 VIEW-ONLY</span>
            <strong style="font-size:0.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:52vw;">
              ${esc(tokenData.title)}
            </strong>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:0.75rem;color:#94a3b8;">No Download • No Print • Canvas Watermarked</span>
            <button class="btn btn-danger btn-sm" id="close-pdf-viewer-btn">✕ Close Viewer</button>
          </div>
        </div>
        <div id="pdf-canvas-stage" class="pdf-viewer-stage">
          <div style="color:#e2e8f0;padding:30px;">Loading secure watermarked stream...</div>
        </div>
      </div>`;

      // Block Ctrl+S, Ctrl+P, Ctrl+U, Ctrl+Shift+S, PrintScreen deterrence
      const keyBlocker = (e) => {
        const k = (e.key || "").toLowerCase();
        if ((e.ctrlKey || e.metaKey) && ["s", "p", "u", "c"].includes(k)) {
          e.preventDefault();
          App.toast("Download, Print, and Copy are disabled on prosnobd protected PDFs.", "error");
        }
      };
      window.addEventListener("keydown", keyBlocker, true);

      const closeViewer = () => {
        window.removeEventListener("keydown", keyBlocker, true);
        document.body.classList.remove("pdf-viewer-open");
        root.innerHTML = "";
      };
      document.getElementById("close-pdf-viewer-btn").onclick = closeViewer;

      const stage = document.getElementById("pdf-canvas-stage");

      // Helper to stamp dynamic translucent subscriber watermark across every canvas page
      const drawWatermarkOnCanvas = (canvas, wmText) => {
        const ctx = canvas.getContext("2d");
        ctx.save();
        ctx.globalAlpha = 0.16;
        ctx.fillStyle = "#047857";
        ctx.font = "bold 18px 'Plus Jakarta Sans', sans-serif";
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate(-Math.PI / 6);
        for (let y = -canvas.height; y <= canvas.height; y += 130) {
          for (let x = -canvas.width; x <= canvas.width; x += 380) {
            ctx.fillText(wmText, x, y);
          }
        }
        ctx.restore();
      };

      // Try PDF.js real binary PDF canvas rendering first; if offline/CDN blocked, seamlessly render via protected canvas fallback!
      let renderedViaPdfJs = false;
      if (window.pdfjsLib) {
        try {
          window.pdfjsLib.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
          const loadingTask = window.pdfjsLib.getDocument({
            url: tokenData.stream_url,
            withCredentials: true,
          });
          const pdf = await loadingTask.promise;
          stage.innerHTML = "";
          for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const scale = Math.min(1.65, (window.innerWidth - 40) / page.getViewport({ scale: 1 }).width);
            const viewport = page.getViewport({ scale: Math.max(1.1, scale) });
            const wrap = document.createElement("div");
            wrap.className = "pdf-canvas-page-wrap";
            const canvas = document.createElement("canvas");
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: canvas.getContext("2d"), viewport }).promise;
            drawWatermarkOnCanvas(canvas, tokenData.watermark);
            const shield = document.createElement("div");
            shield.className = "pdf-shield-layer";
            wrap.appendChild(canvas);
            wrap.appendChild(shield);
            stage.appendChild(wrap);
          }
          renderedViaPdfJs = true;
        } catch (_) {
          renderedViaPdfJs = false;
        }
      }

      if (!renderedViaPdfJs) {
        // Pure HTML5 Canvas Renderer from authenticated fallback-pages endpoint (100% offline-safe & Bangla-sharp!)
        try {
          const resp = await fetch(tokenData.fallback_url, { credentials: "include" });
          const fb = await resp.json();
          stage.innerHTML = "";
          (fb.pages || []).forEach((p) => {
            const wrap = document.createElement("div");
            wrap.className = "pdf-canvas-page-wrap";
            const canvas = document.createElement("canvas");
            canvas.width = 820;
            canvas.height = 1040;
            const ctx = canvas.getContext("2d");

            // Paper background
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            // Header bar
            ctx.fillStyle = "#064e3b";
            ctx.fillRect(0, 0, canvas.width, 86);
            ctx.fillStyle = "#fef08a";
            ctx.font = "bold 14px 'Plus Jakarta Sans', sans-serif";
            ctx.fillText(p.header, 36, 32);
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 20px 'Noto Sans Bengali', sans-serif";
            ctx.fillText(p.title.slice(0, 62), 36, 64);

            // Questions on canvas
            let y = 132;
            (p.items || []).forEach((it, idx) => {
              ctx.fillStyle = "#0f172a";
              ctx.font = "bold 16px 'Noto Sans Bengali', sans-serif";
              ctx.fillText(`${idx + 1}. ${it.q}`, 36, y);
              y += 28;
              ctx.fillStyle = "#334155";
              ctx.font = "14px 'Noto Sans Bengali', sans-serif";
              const opts = it.options || [];
              opts.forEach((opt, oi) => {
                const col = oi % 2 === 0 ? 52 : 420;
                const label = ["(ক)", "(খ)", "(গ)", "(ঘ)"][oi] || `(${oi + 1})`;
                ctx.fillText(`${label} ${opt}`, col, y);
                if (oi % 2 === 1 || oi === opts.length - 1) y += 24;
              });
              ctx.fillStyle = "#047857";
              ctx.font = "bold 14px 'Noto Sans Bengali', sans-serif";
              ctx.fillText(`✓ সঠিক উত্তর: ${it.answer}`, 52, y + 2);
              y += 38;
            });

            // Footer
            ctx.fillStyle = "#94a3b8";
            ctx.font = "12px 'Plus Jakarta Sans', sans-serif";
            ctx.fillText(`Page ${p.page} • Protected View-Only Canvas Stream • www.prosnobd.com`, 36, 1005);

            drawWatermarkOnCanvas(canvas, tokenData.watermark);
            const shield = document.createElement("div");
            shield.className = "pdf-shield-layer";
            wrap.appendChild(canvas);
            wrap.appendChild(shield);
            stage.appendChild(wrap);
          });
        } catch (e) {
          stage.innerHTML = `<div style="color:#fca5a5;">Unable to load secure canvas stream.</div>`;
        }
      }
    },

    // ================= PRIVATE SIGNED COURSE VIDEO PLAYER (NO PUBLIC DOWNLOADS) =================
    async openPrivateVideoModal(courseSlug, lessonId) {
      try {
        const data = await App.api("/api/video/token", {
          method: "POST",
          body: JSON.stringify({ course_slug: courseSlug, lesson_id: lessonId }),
        });
        const l = data.lesson || {};
        let stageHtml = "";
        if (data.source_type === "upload" && data.stream_url) {
          stageHtml = `
            <div style="position:relative;aspect-ratio:16/9;background:#020617;border-radius:14px;overflow:hidden;user-select:none;" oncontextmenu="return false;">
              <video src="${esc(data.stream_url)}" controls autoplay playsinline controlsList="nodownload noplaybackrate" disablePictureInPicture
                     oncontextmenu="return false;" style="width:100%;height:100%;object-fit:contain;display:block;background:#000;"></video>
              <div style="position:absolute;top:12px;right:14px;font-size:0.72rem;color:#fff;background:rgba(2,6,23,0.52);padding:3px 9px;border-radius:6px;opacity:0.65;pointer-events:none;">
                ${esc(data.watermark)}
              </div>
            </div>`;
        } else if (data.source_type === "embed" && data.embed_url) {
          stageHtml = `
            <div style="position:relative;aspect-ratio:16/9;background:#020617;border-radius:14px;overflow:hidden;user-select:none;" oncontextmenu="return false;">
              <iframe src="${esc(data.embed_url)}" style="width:100%;height:100%;border:none;" allow="autoplay; encrypted-media; fullscreen" allowfullscreen></iframe>
              <div style="position:absolute;top:10px;right:12px;font-size:0.7rem;color:#fff;background:rgba(2,6,23,0.62);padding:3px 9px;border-radius:6px;opacity:0.72;pointer-events:none;">
                ${esc(data.watermark)}
              </div>
            </div>`;
        } else {
          stageHtml = `
            <div style="position:relative;aspect-ratio:16/9;background:linear-gradient(135deg,#022c22,#0f172a);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;padding:24px;text-align:center;user-select:none;">
              <div style="position:absolute;top:12px;right:14px;font-size:0.72rem;opacity:0.45;pointer-events:none;">${esc(data.watermark)}</div>
              <div style="font-size:3rem;margin-bottom:8px;">▶️</div>
              <div style="font-weight:800;font-size:1.1rem;margin-bottom:6px;">${esc(l.title)}</div>
              <div style="font-size:0.84rem;color:#a7f3d0;margin-bottom:10px;">
                Duration: ${esc(l.duration || "15 min")} • Private Signed Stream Ready (${data.expires_in_seconds}s TTL)
              </div>
              <div style="font-size:0.78rem;color:#cbd5e1;max-width:440px;">
                Admin / Editor can attach a private MP4/WebM upload or YouTube/Vimeo/Drive embed for this lesson in Admin Panel → Courses (1–10).
              </div>
            </div>`;
        }

        const root = document.getElementById("modal-root");
        root.innerHTML = `
        <div class="modal-backdrop" oncontextmenu="return false;">
          <div class="modal-box" style="max-width:780px;">
            <button class="modal-close" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
            <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
              <span class="badge badge-emerald">${l.is_preview ? "🎬 Free Preview Stream" : "🔐 Signed Private Stream"}</span>
              <span class="badge badge-slate">${esc(l.duration || "")} • No Download</span>
            </div>
            <h3 style="margin:0 0 10px;">${esc(l.title)}</h3>
            ${stageHtml}
            ${l.description ? `<p style="margin:10px 0 0;font-size:0.86rem;color:var(--ink-700);">${esc(l.description)}</p>` : ""}
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;flex-wrap:wrap;gap:10px;">
              <small style="color:var(--ink-500);">Direct video download &amp; picture-in-picture disabled. Stream token expires automatically.</small>
              ${data.is_enrolled ? `
                <button class="btn btn-primary" onclick="ProsnoUI.markLessonDone('${esc(courseSlug)}', ${l.id})">✓ Mark Lesson Completed</button>
              ` : `<button class="btn btn-primary btn-sm" onclick="document.getElementById('modal-root').innerHTML=''; ProsnoPages.openCourseEnrollForm('${esc(courseSlug)}', '${esc(l.title)}')">Enroll for Full Access →</button>`}
            </div>
          </div>
        </div>`;
      } catch (err) {
        if (err.status === 401) { App.toast(err.message, "error"); this.openAuthModal("login"); }
        else if (err.status === 423) this.openDeviceChangeModal(err.message);
        else App.toast(err.message, "error");
      }
    },

    async markLessonDone(courseSlug, lessonId) {
      try {
        const res = await App.api(`/api/courses/${courseSlug}/progress`, {
          method: "POST",
          body: JSON.stringify({ lesson_id: lessonId }),
        });
        document.getElementById("modal-root").innerHTML = "";
        App.toast(res.certificate_earned ? "🎉 Lesson completed! You earned the Course Certificate!" : "Lesson marked completed!", "success");
        window.renderRoute();
      } catch (err) {
        App.toast(err.message, "error");
      }
    },

    // ================= AUTH ROUTING HELPER & PASSWORD TOGGLE =================
    openAuthModal(mode = "login") {
      if (mode === "register") App.navigate("/register");
      else if (mode === "forgot") App.navigate("/forgot-password");
      else App.navigate("/login");
    },

    togglePasswordVisibility(inputId, btnEl) {
      const inp = document.getElementById(inputId);
      if (!inp) return;
      const show = inp.type === "password";
      inp.type = show ? "text" : "password";
      if (btnEl) {
        btnEl.textContent = show ? "🙈" : "👁️";
        btnEl.setAttribute("aria-label", show ? "Hide password" : "Show password");
      }
    },

    async logout() {
      try { await App.api("/api/auth/logout", { method: "POST" }); } catch (_) {}
      App.setToken("");
      await App.refreshBootstrap();
      App.toast("Logged out successfully.");
      App.navigate("/");
    },

    // ================= SINGLE-DEVICE LOCK & REQUEST MODAL =================
    openDeviceChangeModal(customMsg = null, blockedUserId = null, identifier = "") {
      const msg = customMsg || "This subscription is locked to another device. Submit a device-change request to continue.";
      const root = document.getElementById("modal-root");
      root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box">
          <button class="modal-close" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
          <span class="badge badge-danger" style="margin-bottom:8px;">🔒 Single-Device Lock</span>
          <h2 style="margin:0 0 8px;">Device Access Locked</h2>
          <p style="background:#fef2f2;border:1px solid #fecaca;padding:12px;border-radius:10px;color:#991b1b;font-weight:700;font-size:0.9rem;">
            ${esc(msg)}
          </p>
          <div class="form-group">
            <label class="form-label">Reason for Changing Device (Optional)</label>
            <textarea id="dev-change-reason" class="form-control" rows="3" placeholder="e.g., Bought a new phone / browser reset"></textarea>
          </div>
          <button class="btn btn-primary btn-block" onclick="ProsnoUI.submitDeviceChange(${blockedUserId || "null"}, '${esc(identifier)}')">
            Request New Device Access
          </button>
        </div>
      </div>`;
      this.decorateBrandMentions(root);
    },

    async submitDeviceChange(blockedUserId, identifier) {
      const reason = document.getElementById("dev-change-reason").value.trim();
      try {
        const res = await App.api("/api/device/request-change", {
          method: "POST",
          body: JSON.stringify({
            user_id: blockedUserId,
            identifier,
            reason,
            device_label: App.getDeviceLabel(),
          }),
        });
        document.getElementById("modal-root").innerHTML = "";
        App.toast(res.message, "success");
      } catch (err) {
        App.toast(err.message, "error");
      }
    },

    // ================= BDT CHECKOUT GATEWAY MODAL (NO ADS!) =================
    async openCheckoutModal({ itemType, itemKey, enrollForm = null }) {
      if (!App.state.user) {
        App.toast("Please log in or register to proceed to checkout.", "error");
        this.openAuthModal("login");
        return;
      }
      this._checkoutCtx = { itemType, itemKey, enrollForm, couponCode: "", useVoucher: false, gateway: "bKash" };
      await this._renderCheckoutModal();
    },

    async _renderCheckoutModal() {
      const ctx = this._checkoutCtx;
      let quote = null;
      try {
        const res = await App.api("/api/checkout/quote", {
          method: "POST",
          body: JSON.stringify({
            item_type: ctx.itemType,
            item_key: ctx.itemKey,
            ref_code: App.state.referral_cookie || "",
            coupon_code: ctx.couponCode,
            use_voucher: ctx.useVoucher,
          }),
        });
        quote = res.quote;
      } catch (err) {
        App.toast(err.message, "error");
        return;
      }

      const u = App.state.user;
      const root = document.getElementById("modal-root");
      root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box" style="max-width:560px;">
          <button class="modal-close" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
          <span class="badge badge-emerald">💳 Secure Checkout • Instant Access</span>
          <h2 style="margin:6px 0 4px;">${esc(quote.item_title)}</h2>
          <p style="margin:0 0 14px;font-size:0.83rem;color:var(--ink-500);">Verified payments unlock instant access immediately.</p>

          <div style="background:#f8fafc;border:1px solid var(--border);border-radius:12px;padding:14px;margin-bottom:12px;">
            <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:0.9rem;">
              <span>Base Price (${esc(quote.currency)})</span>
              <strong>${App.formatBDT(quote.base_amount)}</strong>
            </div>
            ${quote.subscriber_discount > 0 ? `
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:0.88rem;color:var(--brand-700);">
                <span>🎉 Active Subscriber Discount (30%)</span>
                <strong>− ${App.formatBDT(quote.subscriber_discount)}</strong>
              </div>` : ""}
            ${quote.affiliate_discount > 0 ? `
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:0.88rem;color:#2563eb;">
                <span>🏷️ Referral / Coupon Discount (${esc(quote.coupon_code || quote.affiliate_ref)})</span>
                <strong>− ${App.formatBDT(quote.affiliate_discount)}</strong>
              </div>` : ""}
            ${quote.voucher_used > 0 ? `
              <div style="display:flex;justify-content:space-between;margin-bottom:6px;font-size:0.88rem;color:#7c3aed;">
                <span>🎟️ prosnobd Voucher Applied</span>
                <strong>− ${App.formatBDT(quote.voucher_used)}</strong>
              </div>` : ""}
            <hr style="border:none;border-top:1px dashed var(--border);margin:8px 0;" />
            <div style="display:flex;justify-content:space-between;font-size:1.1rem;font-weight:800;">
              <span>Total Payable</span>
              <span style="color:var(--brand-700);">${App.formatBDT(quote.net_amount)}</span>
            </div>
          </div>

          <div style="display:flex;gap:8px;margin-bottom:10px;">
            <input id="chk-coupon" class="form-control" placeholder="Affiliate Coupon Code (e.g., PROSNO10)" value="${esc(ctx.couponCode)}" />
            <button class="btn btn-outline" type="button" onclick="ProsnoUI.applyCoupon()">Apply</button>
          </div>
          ${quote.affiliate_note ? `<div style="font-size:0.78rem;color:#b45309;margin-bottom:8px;">ℹ️ ${esc(quote.affiliate_note)}</div>` : ""}
          ${u && u.voucher_balance > 0 ? `
            <label style="display:flex;align-items:center;gap:8px;font-size:0.84rem;margin-bottom:10px;cursor:pointer;">
              <input type="checkbox" ${ctx.useVoucher ? "checked" : ""} onchange="ProsnoUI.toggleVoucher(this.checked)" />
              Use prosnobd Voucher Balance (${App.formatBDT(u.voucher_balance)})
            </label>` : ""}

          <div class="form-group">
            <label class="form-label">Select Payment Gateway</label>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;">
              ${["bKash", "Nagad", "Rocket", "Card / SSL"].map(gw => `
                <button type="button" class="btn btn-sm ${ctx.gateway === gw ? "btn-primary" : "btn-ghost"}"
                        onclick="ProsnoUI.setGateway('${gw}')">${gw}</button>
              `).join("")}
            </div>
          </div>

          <!-- Mandatory Subscription Notes directly above Payment button -->
          <div class="mandatory-notes-box">
            <strong>⚠️ Mandatory Subscription Terms:</strong>
            <ul>
              ${quote.mandatory_notes.map(n => `<li>${esc(n)}</li>`).join("")}
            </ul>
          </div>

          <label style="display:flex;align-items:flex-start;gap:8px;font-size:0.82rem;margin-bottom:14px;cursor:pointer;">
            <input id="chk-terms" type="checkbox" style="margin-top:3px;" />
            <span>I accept the <a href="/terms-and-conditions" target="_blank" style="color:var(--brand-700);text-decoration:underline;">Terms &amp; Conditions</a>, <a href="/refund-policy" target="_blank" style="color:var(--brand-700);text-decoration:underline;">Refund Policy</a>, and <a href="/privacy-policy" target="_blank" style="color:var(--brand-700);text-decoration:underline;">Privacy Policy</a>.</span>
          </label>

          <button class="btn btn-primary btn-block" onclick="ProsnoUI.confirmCheckoutPayment()">
            Pay ${App.formatBDT(quote.net_amount)} via ${esc(ctx.gateway)} &amp; Unlock Instantly
          </button>
        </div>
      </div>`;
      this.decorateBrandMentions(root);
    },

    applyCoupon() {
      this._checkoutCtx.couponCode = document.getElementById("chk-coupon").value.trim();
      this._renderCheckoutModal();
    },
    toggleVoucher(v) {
      this._checkoutCtx.useVoucher = v;
      this._renderCheckoutModal();
    },
    setGateway(gw) {
      this._checkoutCtx.gateway = gw;
      this._renderCheckoutModal();
    },

    async confirmCheckoutPayment() {
      const terms = document.getElementById("chk-terms").checked;
      if (!terms) {
        return App.toast("Please accept the Terms & Conditions and Privacy Policy checkbox first.", "error");
      }
      const ctx = this._checkoutCtx;
      try {
        const res = await App.api("/api/checkout/pay", {
          method: "POST",
          body: JSON.stringify({
            item_type: ctx.itemType,
            item_key: ctx.itemKey,
            gateway: ctx.gateway,
            ref_code: App.state.referral_cookie || "",
            coupon_code: ctx.couponCode,
            use_voucher: ctx.useVoucher,
            terms_accepted: true,
            enroll_form: ctx.enrollForm,
          }),
        });
        document.getElementById("modal-root").innerHTML = "";
        await App.refreshBootstrap();
        App.toast(`✅ Payment Verified (TrxID: ${res.receipt.trx_id})! Instant access unlocked.`, "success");
        if (ctx.itemType === "course") {
          App.navigate(`/others/courses/${ctx.itemKey}`);
        } else if (ctx.itemType === "mock_package") {
          App.navigate(`/others/mock-test/search?category=${encodeURIComponent(ctx.itemKey)}`);
        } else {
          window.renderRoute();
        }
      } catch (err) {
        App.toast(err.message, "error");
      }
    },

    // ================= OTHERS -> MOCK TEST PACKAGES MODAL (3-COLUMN SELECTABLE TABLE) =================
    async openMockTestPackagesModal() {
      let data = null;
      try {
        data = await App.api("/api/mock-packages");
      } catch (err) {
        App.toast(err.message || "Could not load Mock Test packages.", "error");
        return;
      }
      const pkgs = data.packages || [];
      const u = App.state.user;
      const root = document.getElementById("modal-root");
      root.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box" style="max-width:680px;">
          <button class="modal-close" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
          <span class="badge badge-emerald">📝 prosnobd Mock Test Packages</span>
          <h2 style="margin:6px 0 6px;">Select a Mock Test Package</h2>
          <p style="margin:0 0 14px;padding:10px 12px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;color:#065f46;font-size:0.86rem;font-weight:600;">
            ${esc(data.top_message)}
          </p>

          <div class="table-wrap" style="max-height:55vh;overflow-y:auto;">
            <table class="mock-pkg-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th style="text-align:center;">Number of test</th>
                  <th style="text-align:right;">Price (BDT)</th>
                </tr>
              </thead>
              <tbody>
                ${pkgs.map(p => {
                  const hasSub = !!p.has_mock_subscription;
                  const hasReg = !!p.has_regular_subscription;
                  const priceNum = Number(p.price || 0);
                  const discNum = Number(p.discounted_price || 0);
                  return `
                  <tr class="mock-pkg-row" onclick="ProsnoUI.selectMockTestPackage('${esc(p.category_slug)}', '${esc(p.name)}', ${hasSub ? "true" : "false"})">
                    <td>
                      <div>${esc(p.name)}</div>
                      ${hasSub ? `<span class="badge badge-emerald" style="font-size:0.68rem;margin-top:3px;">✓ Active — Open Search Portal</span>` : ""}
                      ${(!hasSub && hasReg) ? `<span class="badge badge-amber" style="font-size:0.68rem;margin-top:3px;">🎉 30% Subscriber Discount Auto-Applied</span>` : ""}
                    </td>
                    <td style="text-align:center;font-weight:700;color:var(--ink-700);">${p.num_tests}</td>
                    <td>
                      ${(!hasSub && hasReg && priceNum > 0) ? `
                        <div style="text-decoration:line-through;font-size:0.74rem;color:var(--ink-400);font-weight:600;">৳${priceNum}</div>
                        <div style="color:var(--brand-700);">৳${discNum}</div>
                      ` : `<span>৳${priceNum}</span>`}
                    </td>
                  </tr>`;
                }).join("")}
              </tbody>
            </table>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:10px;flex-wrap:wrap;font-size:0.8rem;color:var(--ink-500);">
            <span>${u ? "Click any row to unlock & enter the Mock Test Search Portal." : "Not logged in? Clicking a package opens Sign Up (with Login link) and resumes automatically."}</span>
            ${u ? `<a href="/others/mock-test/search" data-link="/others/mock-test/search" onclick="document.getElementById('modal-root').innerHTML=''" style="color:var(--brand-700);font-weight:700;">Open Search Portal →</a>` : ""}
          </div>
        </div>
      </div>`;
      this.decorateBrandMentions(root);
    },

    selectMockTestPackage(categorySlug, packageName, hasMockSub) {
      document.getElementById("modal-root").innerHTML = "";
      if (hasMockSub) {
        App.navigate(`/others/mock-test/search?category=${encodeURIComponent(categorySlug)}`);
        return;
      }
      if (!App.state.user) {
        try {
          sessionStorage.setItem("prosnobd_pending_mock_pkg", JSON.stringify({ slug: categorySlug, name: packageName }));
        } catch (_) {}
        App.toast(`Sign up or log in to continue with the ${packageName} Mock Test Package.`, "info");
        App.navigate("/register");
        return;
      }
      this.openCheckoutModal({ itemType: "mock_package", itemKey: categorySlug });
    },

    // ================= GLOBAL RESTRICTED MOCK TEST SECTION (ADMIN & EDITOR ONLY — NEVER IN PUBLIC DOM) =================
    renderStaffMockTestSection(categorySlug, contextKey, subjectPostHint = "") {
      const u = App.state.user;
      if (!u || !["admin", "editor"].includes(u.role)) {
        return ""; // Strictly excluded from DOM for public visitors & regular students
      }
      const safeId = "staff-mock-" + String(contextKey || categorySlug).replace(/[^a-zA-Z0-9_-]/g, "_");
      setTimeout(() => this._hydrateStaffMockSection(safeId, categorySlug, contextKey, subjectPostHint), 40);
      return `
      <section id="${safeId}" class="staff-mock-box" data-staff-only="true">
        <div class="staff-mock-head">
          <div>
            <span class="badge badge-amber">🔒 Admin / Editor Only • Hidden from Public &amp; Students</span>
            <h2 style="margin:6px 0 2px;font-size:1.15rem;color:var(--brand-900);">📝 Mock Test (Contextual Staff Workspace)</h2>
            <small style="color:var(--ink-600);">Context: <code>${esc(contextKey)}</code> • Category: <strong>${esc(categorySlug)}</strong> • 100% MCQ Engine</small>
          </div>
          <span class="badge badge-slate">Loading contextual tests...</span>
        </div>
      </section>`;
    },

    async _hydrateStaffMockSection(mountId, categorySlug, contextKey, subjectPostHint) {
      const el = document.getElementById(mountId);
      if (!el) return;
      try {
        const qs = new URLSearchParams({
          category: categorySlug,
          context: contextKey || "",
          subject_post: subjectPostHint || "",
        });
        const data = await App.api(`/api/staff/mock-tests?${qs.toString()}`);
        const rules = data.default_rules || { duration_minutes: 30, negative_marking: 0, pass_threshold_percent: 40, exam_mode: "100% MCQ" };
        const tests = data.mock_tests || [];
        const fid = mountId + "-form";

        el.innerHTML = `
        <div class="staff-mock-head">
          <div>
            <span class="badge badge-amber">🔒 Staff Only (Admin / Editor) — Hidden from Students</span>
            <h2 style="margin:6px 0 2px;font-size:1.15rem;color:var(--brand-900);">📝 Mock Test — ${esc(subjectPostHint || categorySlug)}</h2>
            <small style="color:var(--ink-600);">
              Auto Rules: <strong>${rules.duration_minutes}m</strong> • Negative: <strong>−${rules.negative_marking}</strong> • Pass: <strong>${rules.pass_threshold_percent}%</strong> • <strong>${esc(rules.exam_mode)}</strong>
            </small>
          </div>
          <button type="button" class="btn btn-primary btn-sm" onclick="const f=document.getElementById('${fid}'); f.style.display=f.style.display==='none'?'block':'none';">
            + Create Scoped Mock Test
          </button>
        </div>

        <div id="${fid}" style="display:none;background:#fff;border:1px solid var(--border);border-radius:14px;padding:14px;margin-bottom:14px;">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:10px;">
            <div class="form-group"><label class="form-label">Exam Title</label><input id="${fid}-title" class="form-control" value="${esc((subjectPostHint || categorySlug) + ' Model Test 01')}" /></div>
            <div class="form-group"><label class="form-label">Subject / Post Tag</label><input id="${fid}-subj" class="form-control" value="${esc(subjectPostHint || '')}" placeholder="e.g., Physics / Preliminary" /></div>
            <div class="form-group"><label class="form-label">Exam No</label><input id="${fid}-no" class="form-control" value="01" placeholder="e.g., 01, 46th" /></div>
            <div class="form-group"><label class="form-label">Duration (min)</label><input id="${fid}-dur" type="number" class="form-control" value="${rules.duration_minutes}" /></div>
            <div class="form-group"><label class="form-label">Negative Marking</label><input id="${fid}-neg" type="number" step="0.05" class="form-control" value="${rules.negative_marking}" /></div>
            <div class="form-group"><label class="form-label">Pass Threshold (%)</label><input id="${fid}-pass" type="number" class="form-control" value="${rules.pass_threshold_percent}" /></div>
          </div>
          <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
            <label style="font-size:0.82rem;cursor:pointer;"><input id="${fid}-pub" type="checkbox" checked /> Publish to Mock Test Search Portal</label>
            <button type="button" class="btn btn-primary btn-sm" onclick="ProsnoUI._submitStaffMockCreate('${mountId}','${esc(categorySlug)}','${esc(contextKey)}','${esc(subjectPostHint)}')">
              Save Scoped 100% MCQ Mock Test
            </button>
          </div>
        </div>

        ${tests.length ? `
          <div class="staff-mock-grid">
            ${tests.map(t => `
              <div class="panel" style="padding:12px;background:#fff;">
                <div style="display:flex;justify-content:space-between;gap:6px;margin-bottom:5px;flex-wrap:wrap;">
                  <span class="badge ${t.is_published ? "badge-emerald" : "badge-danger"}">${t.is_published ? "Live in Search" : "Staff Draft"}</span>
                  <span class="badge badge-slate">Exam #${esc(t.exam_no || "01")}</span>
                </div>
                <strong style="display:block;font-size:0.92rem;margin-bottom:4px;">${esc(t.title)}</strong>
                <div style="font-size:0.78rem;color:var(--ink-500);margin-bottom:8px;">
                  ${esc(t.subject_post || categorySlug)} • ⏱️ ${t.duration_minutes}m • ➖${t.negative_marking} • Pass ${t.pass_threshold_percent}% • ${esc(t.exam_mode || "100% MCQ")}
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="btn btn-primary btn-sm" onclick="ProsnoPages.startMockExam('${esc(t.slug)}')">▶ Preview OMR</button>
                  <button type="button" class="btn btn-outline btn-sm" onclick="ProsnoUI._toggleStaffMockPub(${t.id}, ${t.is_published ? "false" : "true"}, '${mountId}','${esc(categorySlug)}','${esc(contextKey)}','${esc(subjectPostHint)}')">
                    ${t.is_published ? "Unpublish" : "Publish"}
                  </button>
                  <button type="button" class="btn btn-danger btn-sm" onclick="ProsnoUI._deleteStaffMock(${t.id}, '${mountId}','${esc(categorySlug)}','${esc(contextKey)}','${esc(subjectPostHint)}')">🗑️</button>
                </div>
              </div>
            `).join("")}
          </div>
        ` : `<div style="font-size:0.84rem;color:var(--ink-600);">No contextual mock tests linked yet for this page. Click <strong>+ Create Scoped Mock Test</strong> above to add one directly here.</div>`}
        `;
      } catch (err) {
        el.innerHTML = `<div style="font-size:0.84rem;color:#991b1b;">Staff Mock Test loader error: ${esc(err.message)}</div>`;
      }
    },

    async _submitStaffMockCreate(mountId, categorySlug, contextKey, subjectPostHint) {
      const fid = mountId + "-form";
      try {
        const res = await App.api("/api/admin/mock-tests", {
          method: "POST",
          body: JSON.stringify({
            title: document.getElementById(fid + "-title").value.trim(),
            category_slug: categorySlug,
            subject_post: document.getElementById(fid + "-subj").value.trim(),
            exam_no: document.getElementById(fid + "-no").value.trim() || "01",
            page_context: contextKey,
            duration_minutes: Number(document.getElementById(fid + "-dur").value || 30),
            negative_marking: Number(document.getElementById(fid + "-neg").value || 0),
            pass_threshold_percent: Number(document.getElementById(fid + "-pass").value || 40),
            is_published: document.getElementById(fid + "-pub").checked,
          }),
        });
        App.toast(res.message || "Scoped Mock Test created!", "success");
        await this._hydrateStaffMockSection(mountId, categorySlug, contextKey, subjectPostHint);
      } catch (err) {
        App.toast(err.message, "error");
      }
    },

    async _toggleStaffMockPub(id, pub, mountId, categorySlug, contextKey, subjectPostHint) {
      try {
        const res = await App.api("/api/admin/mock-tests", { method: "POST", body: JSON.stringify({ id, toggle_publish: pub }) });
        App.toast(res.message, "success");
        await this._hydrateStaffMockSection(mountId, categorySlug, contextKey, subjectPostHint);
      } catch (err) { App.toast(err.message, "error"); }
    },

    async _deleteStaffMock(id, mountId, categorySlug, contextKey, subjectPostHint) {
      if (!confirm("Delete this Mock Test permanently?")) return;
      try {
        const res = await App.api(`/api/admin/mock-tests/${id}`, { method: "DELETE" });
        App.toast(res.message, "success");
        await this._hydrateStaffMockSection(mountId, categorySlug, contextKey, subjectPostHint);
      } catch (err) { App.toast(err.message, "error"); }
    },
  };
})();
