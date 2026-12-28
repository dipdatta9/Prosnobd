/**
 * prosnobd Role-Based Admin & Editor Panel (/admin)
 * Admin: Full platform management
 * Editor: Daily Rotation, Photocards, Protected PDFs, Content & Mock Tests
 */
(function () {
  const App = window.ProsnoApp;
  const esc = (s) => App.escape(s);

  let activeTab = "overview";

  async function readFileAsBase64(inputId) {
    const inp = document.getElementById(inputId);
    if (!inp || !inp.files || !inp.files[0]) return { b64: null, name: null };
    const file = inp.files[0];
    return new Promise((resolve) => {
      const r = new FileReader();
      r.onload = () => resolve({ b64: r.result, name: file.name });
      r.readAsDataURL(file);
    });
  }

  window.ProsnoAdmin = {
    setTab(tab) {
      activeTab = tab;
      window.renderRoute();
    },

    async renderAdminPanel() {
      const u = App.state.user;
      if (!u || !["admin", "editor"].includes(u.role)) {
        return window.ProsnoPages.renderAdminLogin();
      }

      const isAdmin = u.role === "admin";
      const tabs = [
        { id: "overview", label: isAdmin ? "📊 Overview & Backups" : "📊 Editorial Overview", show: true },
        { id: "students", label: "🎓 Students & History", show: isAdmin },
        { id: "inquiries", label: "📩 Inquiries", show: isAdmin },
        { id: "content", label: "📄 PDFs & Posts", show: true },
        { id: "home_rot", label: "🔄 Homepage 2×2 Rotation", show: true },
        { id: "stories", label: "🎬 Success Stories", show: true },
        { id: "courses", label: "💻 Courses (1–10)", show: true },
        { id: "mocks", label: "📝 Mock Tests", show: true },
        { id: "mock_pkgs", label: "🎟️ Mock Packages", show: isAdmin },
        { id: "editors", label: "👥 Editors", show: isAdmin },
        { id: "campus", label: "🏛️ Campus Banners", show: isAdmin },
        { id: "validity", label: "⏱️ Validity & Pricing", show: isAdmin },
        { id: "devices", label: "📱 Device Lock Requests", show: isAdmin },
        { id: "refunds", label: "↩️ Refunds", show: isAdmin },
        { id: "affiliates", label: "🤝 Affiliates & Payouts", show: isAdmin },
        { id: "ads", label: "📢 Ad Slots", show: isAdmin },
        { id: "legal", label: "⚖️ Legal CMS", show: isAdmin },
        { id: "notifs", label: "🔔 Notifications", show: isAdmin },
      ].filter(t => t.show);

      if (!tabs.some(t => t.id === activeTab)) activeTab = "overview";

      let contentHtml = "";
      if (activeTab === "overview") contentHtml = await this._renderOverview(isAdmin);
      else if (activeTab === "students") contentHtml = await this._renderStudentsHistoryTab();
      else if (activeTab === "inquiries") contentHtml = await this._renderInquiriesTab();
      else if (activeTab === "content") contentHtml = await this._renderContentTab();
      else if (activeTab === "home_rot") contentHtml = await this._renderHomepageRotationTab();
      else if (activeTab === "stories") contentHtml = await this._renderSuccessStoriesTab();
      else if (activeTab === "courses") contentHtml = await this._renderCoursesTab();
      else if (activeTab === "mocks") contentHtml = await this._renderMocksTab();
      else if (activeTab === "mock_pkgs") contentHtml = await this._renderMockPackagesTab();
      else if (activeTab === "editors") contentHtml = await this._renderEditorsTab();
      else if (activeTab === "campus") contentHtml = await this._renderCampusSlidesTab();
      else if (activeTab === "validity") contentHtml = await this._renderValidityTab();
      else if (activeTab === "devices") contentHtml = await this._renderDevicesTab();
      else if (activeTab === "refunds") contentHtml = await this._renderRefundsTab();
      else if (activeTab === "affiliates") contentHtml = await this._renderAffiliatesTab();
      else if (activeTab === "ads") contentHtml = await this._renderAdsTab();
      else if (activeTab === "legal") contentHtml = await this._renderLegalTab();
      else if (activeTab === "notifs") contentHtml = await this._renderNotifsTab();

      return `
      <div class="container" style="padding-top:18px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <span class="badge ${isAdmin ? "badge-emerald" : "badge-royal"}">${u.role.toUpperCase()} CONTROL PANEL</span>
            <h1 style="margin:4px 0 0;font-size:1.5rem;">prosnobd Management Console</h1>
          </div>
          <a href="/" data-link="/" class="btn btn-outline btn-sm">← View Live Portal</a>
        </div>

        <div class="tabs-bar">
          ${tabs.map(t => `
            <button class="tab-btn ${activeTab === t.id ? "active" : ""}" onclick="ProsnoAdmin.setTab('${t.id}')">${t.label}</button>
          `).join("")}
        </div>

        ${contentHtml}
      </div>`;
    },

    // ---- 1. OVERVIEW & DATABASE BACKUPS (ISOLATED FOR EDITORS) ----
    async _renderOverview(isAdmin) {
      const d = await App.api("/api/admin/overview");
      const m = d.metrics;
      if (!isAdmin) {
        return `
        <div class="stat-grid">
          <div class="stat-card"><div class="stat-label">Question Banks / PDFs</div><div class="stat-val" style="color:var(--brand-700);">${m.total_documents}</div></div>
          <div class="stat-card"><div class="stat-label">Mock Tests</div><div class="stat-val">${m.total_mock_tests}</div></div>
          <div class="stat-card"><div class="stat-label">Career Courses</div><div class="stat-val">${m.total_courses}</div></div>
        </div>
        <div class="panel">
          <span class="badge badge-royal" style="margin-bottom:8px;">Editor Role Permissions</span>
          <h3 style="margin:0 0 8px;">Editorial Content Workspace</h3>
          <ul style="margin:0;padding-left:20px;font-size:0.88rem;line-height:1.8;color:var(--ink-700);">
            <li><strong>Allowed:</strong> Post, Edit/Change, Pin, and Delete Question Papers, View-Only PDFs, Daily Rotation Photocards, and Mock Tests.</li>
            <li><strong>Strictly Restricted (Main Admin Only):</strong> Core processing settings, ad/legal code injection, Main Admin &amp; Editor account management, payments/refunds, user records, and database backups.</li>
          </ul>
          <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" onclick="ProsnoAdmin.setTab('content')">📄 Manage PDFs &amp; Posts →</button>
            <button class="btn btn-outline btn-sm" onclick="ProsnoAdmin.setTab('mocks')">📝 Manage Mock Tests →</button>
          </div>
        </div>`;
      }
      return `
      <div class="stat-grid">
        <div class="stat-card"><div class="stat-label">Daily Revenue (BDT)</div><div class="stat-val" style="color:var(--brand-700);">${App.formatBDT(m.daily_revenue)}</div></div>
        <div class="stat-card"><div class="stat-label">Total Revenue (BDT)</div><div class="stat-val">${App.formatBDT(m.total_revenue)}</div></div>
        <div class="stat-card"><div class="stat-label">Active Subscriptions</div><div class="stat-val">${m.active_subscriptions}</div></div>
        <div class="stat-card"><div class="stat-label">Active Editors</div><div class="stat-val">${m.total_editors || 0}</div></div>
        <div class="stat-card"><div class="stat-label">Pending Device Req</div><div class="stat-val" style="color:${m.pending_device_requests ? "#dc2626" : "inherit"};">${m.pending_device_requests}</div></div>
        <div class="stat-card"><div class="stat-label">Pending Affiliates</div><div class="stat-val">${m.pending_affiliates}</div></div>
        <div class="stat-card"><div class="stat-label">Pending Refunds</div><div class="stat-val">${m.pending_refunds}</div></div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:16px;">
        <div class="panel">
          <h3 style="margin:0 0 10px;">💳 Recent Verified Payments</h3>
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>Student</th><th>Item</th><th>Amount</th><th>Status</th></tr></thead>
            <tbody>
              ${(d.recent_payments || []).map(p => `
                <tr>
                  <td>${esc(p.full_name)}<br/><small>${esc(p.trx_id)}</small></td>
                  <td>${esc(p.item_title)}</td>
                  <td><strong>${App.formatBDT(p.net_amount)}</strong></td>
                  <td><span class="badge ${p.status === "paid" ? "badge-emerald" : "badge-danger"}">${esc(p.status)}</span></td>
                </tr>
              `).join("")}
            </tbody>
          </table></div>
        </div>

        <div class="panel">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap;">
            <h3 style="margin:0;">💾 Automated Database Backups</h3>
            <button class="btn btn-primary btn-sm" onclick="ProsnoAdmin.triggerBackup()">+ Backup Now</button>
          </div>
          <p style="font-size:0.82rem;color:var(--ink-500);margin:0 0 10px;">Main Admin exclusive. Crash-safe SQLite snapshots stored in <code>data/backups/</code>.</p>
          ${(d.backups || []).map(b => `
            <div style="padding:8px 10px;border:1px solid var(--border);border-radius:8px;margin-bottom:6px;font-size:0.82rem;display:flex;justify-content:space-between;">
              <span><strong>${esc(b.filename)}</strong> (${Math.round(b.size_bytes / 1024)} KB)</span>
              <span class="badge badge-slate">${esc(b.trigger_type)}</span>
            </div>
          `).join("") || `<p style="font-size:0.82rem;color:var(--ink-500);">Click "+ Backup Now" to generate your first SQLite snapshot.</p>`}
        </div>
      </div>`;
    },

    // ---- 1B. MAIN ADMIN ONLY: EDITORS & ACCESS CONTROL ----
    async _renderEditorsTab() {
      const d = await App.api("/api/admin/editors");
      return `
      <div class="panel" style="margin-bottom:16px;">
        <span class="badge badge-emerald" style="margin-bottom:6px;">Main Admin Exclusive Control</span>
        <h3 style="margin:0 0 6px;">➕ Add New Editor</h3>
        <p style="font-size:0.83rem;color:var(--ink-500);margin:0 0 12px;">
          Editors can <strong>post, edit/change, pin, and delete</strong> content (Question Papers, PDFs, Daily Rotation Cards, Mock Tests) — they have <strong>zero authority</strong> to change core processing/codes, control or remove the Main Admin, or access/copy database info.
        </p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">
          <div class="form-group"><label class="form-label">Editor Full Name</label><input id="ed-name" class="form-control" placeholder="e.g., Karim Uddin" /></div>
          <div class="form-group"><label class="form-label">Email Address</label><input id="ed-email" type="email" class="form-control" placeholder="editor2@prosnobd.com" /></div>
          <div class="form-group"><label class="form-label">BD Mobile Number</label><input id="ed-mobile" class="form-control" placeholder="017XXXXXXXX" /></div>
          <div class="form-group"><label class="form-label">Initial Password (min 8 chars)</label><input id="ed-pw" type="password" class="form-control" placeholder="Minimum 8 characters" /></div>
        </div>
        <button class="btn btn-primary" onclick="ProsnoAdmin.addNewEditor()">+ Create Editor Account</button>
      </div>

      <div class="panel" style="margin-bottom:16px;">
        <h3 style="margin:0 0 10px;">👥 Active &amp; Suspended Editors (${d.editors.length})</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Editor</th><th>Contact</th><th>Status</th><th>Created</th><th>Main Admin Actions</th></tr></thead>
          <tbody>
            ${d.editors.map(e => `
              <tr>
                <td><strong>${esc(e.full_name)}</strong><br/><small>Role: Editor (Content Only)</small></td>
                <td>${esc(e.email)}<br/><small>${esc(e.mobile)}</small></td>
                <td><span class="badge ${e.is_active ? "badge-emerald" : "badge-danger"}">${e.is_active ? "Active" : "Suspended"}</span></td>
                <td><small>${esc((e.created_at || "").slice(0, 10))}</small></td>
                <td>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button class="btn btn-outline btn-sm" onclick="ProsnoAdmin.toggleEditorStatus(${e.id}, ${e.is_active ? "false" : "true"})">
                      ${e.is_active ? "⏸ Suspend" : "▶ Reactivate"}
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="ProsnoAdmin.deleteEditor(${e.id}, '${esc(e.full_name)}')">🗑️ Remove</button>
                  </div>
                </td>
              </tr>
            `).join("") || `<tr><td colspan="5" style="color:var(--ink-500);">No editors added yet.</td></tr>`}
          </tbody>
        </table></div>
      </div>

      <div class="panel" style="background:#f8fafc;">
        <h3 style="margin:0 0 8px;">🔒 Protected Main Admin Account</h3>
        ${d.main_admins.map(a => `
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;font-size:0.86rem;">
            <div><strong>${esc(a.full_name)}</strong> — ${esc(a.email)} (${esc(a.mobile)})</div>
            <span class="badge badge-emerald">🛡️ Immutable • Protected from Editor Control/Removal</span>
          </div>
        `).join("")}
      </div>`;
    },

    async addNewEditor() {
      try {
        const res = await App.api("/api/admin/editors", {
          method: "POST",
          body: JSON.stringify({
            full_name: document.getElementById("ed-name").value.trim(),
            email: document.getElementById("ed-email").value.trim(),
            mobile: document.getElementById("ed-mobile").value.trim(),
            password: document.getElementById("ed-pw").value,
          }),
        });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    async toggleEditorStatus(id, isActive) {
      try {
        const res = await App.api(`/api/admin/editors/${id}/status`, {
          method: "POST",
          body: JSON.stringify({ is_active: isActive }),
        });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    async deleteEditor(id, name) {
      if (!confirm(`Permanently remove Editor "${name}" and revoke all their sessions?`)) return;
      try {
        const res = await App.api(`/api/admin/editors/${id}`, { method: "DELETE" });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    async triggerBackup() {
      try {
        const res = await App.api("/api/admin/backups", { method: "POST", body: JSON.stringify({}) });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 1C. MAIN ADMIN ONLY: CAMPUS CAROUSEL BANNER MANAGER ----
    async _renderCampusSlidesTab() {
      const d = await App.api("/api/admin/campus-slides");
      this._campusData = d;
      const unis = Object.values(d.universities || {});
      const firstUni = unis[0];
      return `
      <div class="panel" style="margin-bottom:16px;">
        <span class="badge badge-emerald" style="margin-bottom:6px;">Main Admin Exclusive Control</span>
        <h3 style="margin:0 0 6px;">🏛️ Replace University Campus Carousel Images &amp; Captions</h3>
        <p style="font-size:0.83rem;color:var(--ink-500);margin:0 0 12px;">
          Manage iconic campus showcase slides for DU, JnU, JU, RU, CU, KU, CoU, BUP, GST (23 slides), BUET, CUET, RUET, KUET, DUET, BUTEX, MIST, SUST, HSTU &amp; more.
        </p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
          <div class="form-group">
            <label class="form-label">Select University</label>
            <select id="cs-uni" class="form-control" onchange="ProsnoAdmin.onCampusUniChange()">
              ${unis.map(u => `<option value="${esc(u.slug)}">${esc(u.name)} (${u.slides.length} slides)</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Select Landmark Slide</label>
            <select id="cs-slide" class="form-control" onchange="ProsnoAdmin.onCampusSlideChange()">
              ${firstUni.slides.map(s => `<option value="${s.slide_index}">Slide #${s.slide_index + 1}: ${esc(s.title)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group"><label class="form-label">Slide Title</label><input id="cs-title" class="form-control" value="${esc(firstUni.slides[0].title)}" /></div>
          <div class="form-group"><label class="form-label">Slide Caption</label><input id="cs-caption" class="form-control" value="${esc(firstUni.slides[0].caption)}" /></div>
          <div class="form-group"><label class="form-label">Upload Replacement Image (PNG/JPG/WebP)</label><input id="cs-file" type="file" accept="image/*" class="form-control" /></div>
          <div class="form-group"><label class="form-label">Or Image URL</label><input id="cs-url" class="form-control" placeholder="/uploads/... or https://..." /></div>
        </div>
        <button class="btn btn-primary" onclick="ProsnoAdmin.saveCampusSlide()">💾 Save Campus Slide</button>
      </div>

      <div class="panel" style="margin-bottom:16px;">
        <h3 style="margin:0 0 6px;">📘 Replace Test Paper Subject Top Banner (SSC &amp; HSC)</h3>
        <p style="font-size:0.82rem;color:var(--ink-500);margin:0 0 10px;">Upload a custom header banner image for any SSC Test Paper or HSC Terst Paper dedicated subject page.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">
          <div class="form-group">
            <label class="form-label">Subject Banner Key (level/group/subject)</label>
            <input id="tpb-key" class="form-control" placeholder="e.g., hsc-test-paper/arts/psychology-2nd-paper" />
          </div>
          <div class="form-group">
            <label class="form-label">Upload Banner Image</label>
            <input id="tpb-file" type="file" accept="image/*" class="form-control" />
          </div>
          <div class="form-group">
            <label class="form-label">Or Image URL</label>
            <input id="tpb-url" class="form-control" placeholder="/uploads/... or https://..." />
          </div>
        </div>
        <button class="btn btn-outline btn-sm" onclick="ProsnoAdmin.saveSubjectBanner()">💾 Save Subject Banner</button>
      </div>

      <div class="panel">
        <h3 style="margin:0 0 10px;">✅ Active Custom Campus Slide Overrides (${(d.overrides || []).length})</h3>
        ${(d.overrides || []).length ? `
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>University</th><th>Slide</th><th>Title &amp; Caption</th><th>Preview</th></tr></thead>
            <tbody>
              ${d.overrides.map(o => `
                <tr>
                  <td><strong>${esc(o.university_slug)}</strong></td>
                  <td>#${o.slide_index + 1}</td>
                  <td><strong>${esc(o.title)}</strong><br/><small>${esc(o.caption)}</small></td>
                  <td><img src="${esc(o.image_url)}" style="width:90px;height:44px;object-fit:cover;border-radius:6px;" /></td>
                </tr>
              `).join("")}
            </tbody>
          </table></div>
        ` : `<p style="font-size:0.84rem;color:var(--ink-500);">All universities are currently displaying their crisp default landmark SVG slides. Upload a photo above to override any slide.</p>`}
      </div>`;
    },

    onCampusUniChange() {
      const slug = document.getElementById("cs-uni").value;
      const uni = (this._campusData && this._campusData.universities[slug]) || null;
      if (!uni) return;
      const slSel = document.getElementById("cs-slide");
      slSel.innerHTML = uni.slides.map(s => `<option value="${s.slide_index}">Slide #${s.slide_index + 1}: ${esc(s.title)}</option>`).join("");
      this.onCampusSlideChange();
    },

    onCampusSlideChange() {
      const slug = document.getElementById("cs-uni").value;
      const idx = Number(document.getElementById("cs-slide").value || 0);
      const uni = (this._campusData && this._campusData.universities[slug]) || null;
      if (!uni || !uni.slides[idx]) return;
      document.getElementById("cs-title").value = uni.slides[idx].title;
      document.getElementById("cs-caption").value = uni.slides[idx].caption;
    },

    async saveCampusSlide() {
      const f = await readFileAsBase64("cs-file");
      try {
        const res = await App.api("/api/admin/campus-slides", {
          method: "POST",
          body: JSON.stringify({
            university_slug: document.getElementById("cs-uni").value,
            slide_index: Number(document.getElementById("cs-slide").value || 0),
            title: document.getElementById("cs-title").value.trim(),
            caption: document.getElementById("cs-caption").value.trim(),
            image_url: document.getElementById("cs-url").value.trim() || undefined,
            image_base64: f.b64,
            image_upload_name: f.name,
          }),
        });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    async saveSubjectBanner() {
      const f = await readFileAsBase64("tpb-file");
      try {
        const res = await App.api("/api/admin/subject-banner", {
          method: "POST",
          body: JSON.stringify({
            banner_key: document.getElementById("tpb-key").value.trim(),
            image_url: document.getElementById("tpb-url").value.trim() || undefined,
            image_base64: f.b64,
            image_upload_name: f.name,
          }),
        });
        App.toast(res.message, "success");
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 2. PROTECTED PDFs & DYNAMIC SUBJECT ROUTING (POST / EDIT / DELETE WITH LIVE ROUTE PREVIEW) ----
    _getPortalModes() {
      return [
        { key: "scholarship", cat: "scholarship", mode: "scholarship", label: "🎓 Scholarship Exam (Class 5 & 8)" },
        { key: "ssc_board", cat: "ssc-test-paper", mode: "board", level: "ssc", label: "📗 SSC — Board Exam (Year Pages)" },
        { key: "hsc_board", cat: "hsc-test-paper", mode: "board", level: "hsc", label: "📙 HSC — Board Exam (Year Pages)" },
        { key: "university-admission", cat: "university-admission", mode: "admission", label: "🏛️ University Admission (All 24 Pages)" },
        { key: "ssc_tp", cat: "ssc-test-paper", mode: "test_paper", level: "ssc-test-paper", label: "📘 Test Paper — SSC Test Paper (CQ / MCQ / Ans)" },
        { key: "hsc_tp", cat: "hsc-test-paper", mode: "test_paper", level: "hsc-test-paper", label: "📕 Test Paper — HSC Test Paper (CQ / MCQ / Ans)" },
        { key: "bcs", cat: "bcs", mode: "govt", label: "💼 Govt. Job — BCS" },
        { key: "bank-job", cat: "bank-job", mode: "govt", label: "💼 Govt. Job — Bank Job" },
        { key: "teacher", cat: "teacher", mode: "govt", label: "💼 Govt. Job — Teacher" },
        { key: "judge", cat: "judge", mode: "govt", label: "💼 Govt. Job — Judge" },
        { key: "engineer", cat: "engineer", mode: "govt", label: "💼 Govt. Job — Engineer" },
        { key: "bpsc", cat: "bpsc", mode: "govt", label: "💼 Govt. Job — BPSC" },
        { key: "police-nsi", cat: "police-nsi", mode: "govt", label: "💼 Govt. Job — Police & NSI" },
        { key: "nbr", cat: "nbr", mode: "govt", label: "💼 Govt. Job — NBR" },
        { key: "power-sector", cat: "power-sector", mode: "govt", label: "💼 Govt. Job — Power Sector" },
        { key: "acc", cat: "acc", mode: "govt", label: "💼 Govt. Job — ACC" },
      ];
    },

    _resolvePortalMode(key) {
      return this._getPortalModes().find(m => m.key === key) || this._getPortalModes()[0];
    },

    _getSubCatOptions(portalKey) {
      const pm = this._resolvePortalMode(portalKey);
      const tax = App.state.taxonomy || {};
      const tp = App.state.test_paper_levels || {};
      if (pm.mode === "scholarship" && tax.scholarship) {
        return Object.values(tax.scholarship.classes).map(c => ({ slug: c.slug, name: c.name }));
      }
      if (pm.mode === "board" && tax[pm.level]) {
        return Object.values(tax[pm.level].groups).map(g => ({ slug: g.slug, name: g.name }));
      }
      if (pm.mode === "test_paper" && tp[pm.level]) {
        return Object.values(tp[pm.level].groups).map(g => ({ slug: g.slug, name: g.name }));
      }
      if (pm.mode === "admission") {
        const unis = App.state.admission_universities || {};
        return Object.values(unis).map(u => ({ slug: u.slug, name: `${u.group_name} → ${u.name}` }));
      }
      const gjOpts = (App.state.govt_job_upload_options || {})[pm.cat];
      if (gjOpts && gjOpts.length) {
        return gjOpts.map(g => ({ slug: g.slug, name: g.name }));
      }
      return [];
    },

    _getSubjectOptions(portalKey, subCatSlug) {
      const pm = this._resolvePortalMode(portalKey);
      const tax = App.state.taxonomy || {};
      const tp = App.state.test_paper_levels || {};
      if (pm.mode === "scholarship" && tax.scholarship && tax.scholarship.classes[subCatSlug]) {
        return tax.scholarship.classes[subCatSlug].subjects;
      }
      if (pm.mode === "board" && tax[pm.level] && tax[pm.level].groups[subCatSlug]) {
        return tax[pm.level].groups[subCatSlug].subjects;
      }
      if (pm.mode === "test_paper" && tp[pm.level] && tp[pm.level].groups[subCatSlug]) {
        return tp[pm.level].groups[subCatSlug].subjects;
      }
      if (pm.mode === "admission") {
        const unis = App.state.admission_universities || {};
        if (unis[subCatSlug] && unis[subCatSlug].units) return unis[subCatSlug].units;
      }
      const gjOpts = (App.state.govt_job_upload_options || {})[pm.cat];
      if (gjOpts && gjOpts.length) {
        const found = gjOpts.find(g => g.slug === subCatSlug);
        if (found && found.subjects) return found.subjects;
      }
      return [];
    },

    _computeLiveRoutePreview() {
      const portalKey = document.getElementById("doc-portal")?.value || "scholarship";
      const pm = this._resolvePortalMode(portalKey);
      const sub = document.getElementById("doc-subcat")?.value || "";
      const subj = document.getElementById("doc-subject")?.value || "";
      const psec = document.getElementById("doc-paper-sec")?.value || "";
      const yr = (document.getElementById("doc-year")?.value || "2026").trim() || "2026";
      const brd = document.getElementById("doc-board")?.value || "All Boards";

      if (pm.mode === "scholarship") {
        return { url: `/scholarship/${sub}#subj-${subj}`, note: `Scholarship (${sub}) → Subject: ${subj}` };
      }
      if (pm.mode === "board") {
        return { url: `/${pm.level}/${sub}/${yr}#subj-${subj}`, note: `${pm.level.toUpperCase()} ${yr} Board Exam • ${brd}` };
      }
      if (pm.mode === "test_paper") {
        const sec = psec || "creative-questions";
        return { url: `/${pm.level}/${sub}/${subj}#sec-${sec}`, note: `${pm.label} → Q&A Section: ${sec}` };
      }
      if (pm.mode === "admission") {
        const uni = (App.state.admission_universities || {})[sub];
        const base = uni ? uni.route : "/university-admission";
        return { url: `${base}#subj-${subj}`, note: `${uni ? uni.name : sub} • Session ${yr} → Unit: ${subj}` };
      }
      const routeCat = pm.cat === "police-nsi" ? "police-and-nsi" : pm.cat;
      const gjPath = sub === "post"
        ? `/govt-job/${routeCat}/${subj}`
        : (subj && subj !== "all" ? `/govt-job/${routeCat}/${sub}/${subj}` : `/govt-job/${routeCat}/${sub}`);
      return { url: `${gjPath}#questions-pdfs`, note: `${pm.label} • Year/Batch ${yr}` };
    },

    updateDocRoutingUI() {
      const portalKey = document.getElementById("doc-portal")?.value || "scholarship";
      const pm = this._resolvePortalMode(portalKey);
      const isTp = pm.mode === "test_paper";
      const isBoard = pm.mode === "board";
      const isPaid = document.getElementById("doc-paid")?.checked;

      const qaWrap = document.getElementById("doc-qa-wrap");
      const brdWrap = document.getElementById("doc-board-wrap");
      const priceWrap = document.getElementById("doc-price-wrap");
      const subLbl = document.getElementById("doc-subcat-label");
      const subjLbl = document.getElementById("doc-subject-label");
      const instLbl = document.getElementById("doc-inst-label");
      const yrLbl = document.getElementById("doc-year-label");

      if (qaWrap) qaWrap.style.display = isTp ? "" : "none";
      if (brdWrap) brdWrap.style.display = isBoard ? "" : "none";
      if (priceWrap) priceWrap.style.opacity = isPaid ? "1" : "0.45";
      const priceInp = document.getElementById("doc-price");
      if (priceInp) priceInp.disabled = !isPaid;

      if (subLbl) {
        subLbl.textContent = pm.mode === "scholarship" ? "Class (Class 5 / Class 8)"
          : pm.mode === "admission" ? "University / Cluster"
          : pm.mode === "govt" ? "Stage / Sub-Branch"
          : "Group (Common / Science / Commerce / Arts)";
      }
      if (subjLbl) {
        subjLbl.textContent = pm.mode === "admission" ? "Unit / Faculty / Paper"
          : pm.mode === "govt" ? "Post / Subject Page"
          : "Exact Subject Section";
      }
      if (instLbl) {
        instLbl.textContent = isTp ? "School / College Name (e.g., Notre Dame College)"
          : pm.mode === "govt" ? "Organization / Ministry / Bank (e.g., BPSC, BB)"
          : "Institution / Source";
      }
      if (yrLbl) {
        yrLbl.textContent = pm.mode === "admission" ? "Admission Session / Year"
          : pm.mode === "govt" ? "Exam Year / Batch (e.g., 2026)"
          : "Exam Year (2024 / 2025 / 2026 / Future)";
      }

      const prev = this._computeLiveRoutePreview();
      const box = document.getElementById("doc-route-preview");
      if (box) {
        box.innerHTML = `
          <span>🎯 <strong>Live Routing Target:</strong> <code>${esc(prev.url)}</code></span>
          <span style="color:var(--ink-500);font-size:0.78rem;">${esc(prev.note)}</span>`;
      }
    },

    onDocCategoryChange(presetSub = null, presetSubj = null) {
      const portalEl = document.getElementById("doc-portal");
      const subEl = document.getElementById("doc-subcat");
      if (!portalEl || !subEl) return;
      const opts = this._getSubCatOptions(portalEl.value);
      if (opts.length) {
        subEl.innerHTML = opts.map(o => `<option value="${esc(o.slug)}">${esc(o.name)}</option>`).join("");
        if (presetSub && opts.some(o => o.slug === presetSub)) subEl.value = presetSub;
      } else {
        subEl.innerHTML = `<option value="">— General / None —</option>`;
      }
      this.onDocSubCatChange(presetSubj);
    },

    onDocSubCatChange(presetSubj = null) {
      const portalEl = document.getElementById("doc-portal");
      const subEl = document.getElementById("doc-subcat");
      const subjEl = document.getElementById("doc-subject");
      if (!portalEl || !subEl || !subjEl) return;
      const subjects = this._getSubjectOptions(portalEl.value, subEl.value);
      if (subjects.length) {
        subjEl.innerHTML = subjects.map(s => `<option value="${esc(s.slug)}">${esc(s.name)}</option>`).join("");
        if (presetSubj && subjects.some(s => s.slug === presetSubj)) subjEl.value = presetSubj;
      } else {
        subjEl.innerHTML = `<option value="">— General Subject —</option>`;
      }
      this.updateDocRoutingUI();
    },

    onDocFileSelected(kind) {
      const inp = document.getElementById(kind === "pdf" ? "doc-pdf-file" : "doc-img-file");
      const info = document.getElementById(kind === "pdf" ? "doc-pdf-status" : "doc-img-status");
      if (!inp || !info) return;
      const f = inp.files && inp.files[0];
      if (!f) { info.textContent = ""; return; }
      const kb = Math.max(1, Math.round(f.size / 1024));
      if (kind === "pdf") {
        if (f.size > 25 * 1024 * 1024) {
          info.innerHTML = `<span style="color:#dc2626;">❌ File too large (${(f.size / 1048576).toFixed(1)} MB — max 25 MB)</span>`;
        } else {
          info.innerHTML = `<span style="color:#047857;">✓ Ready: ${esc(f.name)} (${kb} KB) • View-Only Canvas Protected</span>`;
        }
      } else {
        if (f.size > 5 * 1024 * 1024) {
          info.innerHTML = `<span style="color:#dc2626;">❌ Image too large (max 5 MB)</span>`;
        } else {
          info.innerHTML = `<span style="color:#047857;">✓ Ready: ${esc(f.name)} (${kb} KB)</span>`;
        }
      }
    },

    filterAdminDocs() {
      const q = (document.getElementById("adm-doc-search")?.value || "").trim().toLowerCase();
      const cat = document.getElementById("adm-doc-cat-filter")?.value || "";
      const paid = document.getElementById("adm-doc-paid-filter")?.value || "";
      let shown = 0;
      document.querySelectorAll("#adm-docs-tbody tr[data-doc-row]").forEach(tr => {
        const hitQ = !q || (tr.dataset.search || "").includes(q);
        const hitC = !cat || tr.dataset.cat === cat;
        const hitP = !paid || tr.dataset.paid === paid;
        const ok = hitQ && hitC && hitP;
        tr.style.display = ok ? "" : "none";
        if (ok) shown += 1;
      });
      const cnt = document.getElementById("adm-doc-count");
      if (cnt) cnt.textContent = `${shown} Shown`;
    },

    async _renderContentTab() {
      const d = await App.api("/api/admin/documents");
      this._cachedDocs = d.documents || [];
      const portalModes = this._getPortalModes();
      const boards = App.state.boards && App.state.boards.length ? App.state.boards : ["All Boards", "Dhaka Board"];
      const initPortal = "scholarship";
      const initSubOpts = this._getSubCatOptions(initPortal);
      const initSub = initSubOpts.length ? initSubOpts[0].slug : "";
      const initSubjOpts = this._getSubjectOptions(initPortal, initSub);
      const cats = App.state.categories || [];

      setTimeout(() => this.updateDocRoutingUI(), 30);

      return `
      <div class="panel" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;flex-wrap:wrap;">
          <div>
            <span class="badge badge-emerald" style="margin-bottom:4px;">🔒 Zero-Download View-Only PDF Publisher</span>
            <h3 id="doc-form-heading" style="margin:0;">➕ Post / Edit Protected View-Only PDF &amp; Dynamic Subject Routing</h3>
          </div>
          <button id="doc-cancel-edit-btn" class="btn btn-ghost btn-sm" style="display:none;" onclick="ProsnoAdmin.resetDocForm()">✕ Cancel Edit</button>
        </div>

        <!-- Live Dynamic Routing Target Preview -->
        <div id="doc-route-preview" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 14px;border-radius:12px;background:#ecfdf5;border:1px solid #a7f3d0;margin-bottom:14px;font-size:0.84rem;">
          <span>🎯 <strong>Live Routing Target:</strong> <code>/scholarship/class-5#subj-bangla</code></span>
        </div>

        <div id="doc-last-published-banner" style="display:none;padding:10px 14px;border-radius:12px;background:#eff6ff;border:1px solid #93c5fd;margin-bottom:14px;font-size:0.84rem;"></div>

        <input id="doc-edit-id" type="hidden" value="" />
        <input id="doc-existing-pdf" type="hidden" value="" />
        <input id="doc-existing-img" type="hidden" value="" />

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
          <div class="form-group">
            <label class="form-label">1. Target Portal / Menubar Category</label>
            <select id="doc-portal" class="form-control" onchange="ProsnoAdmin.onDocCategoryChange()">
              ${portalModes.map(m => `<option value="${esc(m.key)}" ${m.key === initPortal ? "selected" : ""}>${esc(m.label)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label id="doc-subcat-label" class="form-label">2. Class / Group / University</label>
            <select id="doc-subcat" class="form-control" onchange="ProsnoAdmin.onDocSubCatChange()">
              ${initSubOpts.map(o => `<option value="${esc(o.slug)}">${esc(o.name)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label id="doc-subject-label" class="form-label">3. Exact Subject / Unit / Post Section</label>
            <select id="doc-subject" class="form-control" onchange="ProsnoAdmin.updateDocRoutingUI()">
              ${initSubjOpts.map(s => `<option value="${esc(s.slug)}">${esc(s.name)}</option>`).join("")}
            </select>
          </div>
          <div id="doc-qa-wrap" class="form-group" style="display:none;">
            <label class="form-label">4. Test Paper Q&amp;A Section</label>
            <select id="doc-paper-sec" class="form-control" onchange="ProsnoAdmin.updateDocRoutingUI()">
              ${(App.state.test_paper_qa_sections || []).map(sec => `<option value="${esc(sec.slug)}">${esc(sec.name)}</option>`).join("")}
            </select>
          </div>
          <div id="doc-board-wrap" class="form-group" style="display:none;">
            <label class="form-label">Education Board</label>
            <select id="doc-board" class="form-control" onchange="ProsnoAdmin.updateDocRoutingUI()">
              ${boards.map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label id="doc-year-label" class="form-label">Exam Year (2024 / 2025 / 2026 / Future)</label>
            <input id="doc-year" class="form-control" list="exam-years-list" value="2026" placeholder="2026" oninput="ProsnoAdmin.updateDocRoutingUI()" />
            <datalist id="exam-years-list">
              <option value="2024"></option><option value="2025"></option><option value="2026"></option><option value="2027"></option>
            </datalist>
          </div>
          <div class="form-group">
            <label id="doc-inst-label" class="form-label">School / College / Institution Name</label>
            <input id="doc-inst" class="form-control" placeholder="e.g., Notre Dame College / Dhaka Board / BPSC" />
          </div>
          <div class="form-group">
            <label class="form-label">Question / PDF Title <span style="color:#dc2626;">*</span></label>
            <input id="doc-title" class="form-control" placeholder="e.g., SSC 2026 Physics Dhaka Board Solved" />
          </div>
          <div class="form-group">
            <label class="form-label">Subtitle / Short Description</label>
            <input id="doc-sub" class="form-control" placeholder="Full CQ + MCQ solved with explanations" />
          </div>
          <div id="doc-price-wrap" class="form-group">
            <label class="form-label">Single Paper Price (BDT)</label>
            <input id="doc-price" type="number" min="0" class="form-control" value="149" />
          </div>
          <div class="form-group">
            <label class="form-label">Upload / Replace .PDF File (Max 25 MB, View-Only)</label>
            <input id="doc-pdf-file" type="file" accept=".pdf,application/pdf" class="form-control" onchange="ProsnoAdmin.onDocFileSelected('pdf')" />
            <div id="doc-pdf-status" style="font-size:0.75rem;margin-top:3px;color:var(--ink-500);"></div>
          </div>
          <div class="form-group">
            <label class="form-label">Upload / Replace Photocard (PNG/JPG/WebP, Max 5 MB)</label>
            <input id="doc-img-file" type="file" accept="image/png,image/jpeg,image/webp" class="form-control" onchange="ProsnoAdmin.onDocFileSelected('img')" />
            <div id="doc-img-status" style="font-size:0.75rem;margin-top:3px;color:var(--ink-500);"></div>
          </div>
        </div>

        <div style="display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin:6px 0 14px;">
          <label style="font-size:0.84rem;cursor:pointer;font-weight:600;">
            <input id="doc-paid" type="checkbox" checked onchange="ProsnoAdmin.updateDocRoutingUI()" /> Paid (Subscriber Protected • View-Only Canvas)
          </label>
          <label style="font-size:0.84rem;cursor:pointer;font-weight:600;">
            <input id="doc-rot" type="checkbox" /> Include in Daily Rotation Pool
          </label>
        </div>

        <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
          <button id="doc-submit-btn" class="btn btn-primary" onclick="ProsnoAdmin.publishDocument()">🚀 Post &amp; Route Protected PDF</button>
          <small style="color:var(--ink-500);">Stored strictly in <code>data/protected_pdfs/</code> — zero direct downloads, dynamic subscriber watermarked.</small>
        </div>
      </div>

      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <h3 style="margin:0;">📚 Manage Posted Protected PDFs</h3>
            <span id="adm-doc-count" class="badge badge-emerald">${this._cachedDocs.length} Total</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input id="adm-doc-search" class="form-control" style="max-width:230px;padding:6px 10px;font-size:0.84rem;"
                   placeholder="Search title, subject, year..." oninput="ProsnoAdmin.filterAdminDocs()" />
            <select id="adm-doc-cat-filter" class="form-control" style="width:auto;padding:6px 10px;font-size:0.84rem;" onchange="ProsnoAdmin.filterAdminDocs()">
              <option value="">All Categories</option>
              ${cats.map(c => `<option value="${esc(c.slug)}">${esc(c.name)}</option>`).join("")}
            </select>
            <select id="adm-doc-paid-filter" class="form-control" style="width:auto;padding:6px 10px;font-size:0.84rem;" onchange="ProsnoAdmin.filterAdminDocs()">
              <option value="">All Access</option>
              <option value="paid">Paid Only</option>
              <option value="free">Free Only</option>
            </select>
          </div>
        </div>

        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Photocard</th><th>Title &amp; Dynamic Route</th><th>Protected PDF</th><th>Access</th><th>Actions</th></tr></thead>
          <tbody id="adm-docs-tbody">
            ${this._cachedDocs.map(doc => {
              const sText = `${doc.title} ${doc.category_slug} ${doc.sub_category || ""} ${doc.subject || ""} ${doc.paper_section || ""} ${doc.year || ""} ${doc.board || ""} ${doc.institution || ""} ${doc.pdf_filename || ""}`.toLowerCase();
              return `
              <tr data-doc-row="1" data-cat="${esc(doc.category_slug)}" data-paid="${doc.is_paid ? "paid" : "free"}" data-search="${esc(sText)}">
                <td><img src="${esc(doc.photocard_image)}" style="width:74px;height:42px;object-fit:cover;border-radius:6px;" /></td>
                <td>
                  <strong>${esc(doc.title)}</strong><br/>
                  <small style="color:var(--ink-500);">
                    ${esc(doc.category_slug)}${doc.sub_category ? " → " + esc(doc.sub_category) : ""}${doc.subject ? " → " + esc(doc.subject) : ""}${doc.paper_section ? " [" + esc(doc.paper_section) + "]" : ""} • ${esc(doc.year || "2026")} • ${esc(doc.institution || doc.board || "")}
                  </small>
                </td>
                <td><code>${esc(doc.pdf_filename)}</code></td>
                <td><span class="badge ${doc.is_paid ? "badge-amber" : "badge-emerald"}">${doc.is_paid ? App.formatBDT(doc.price) : "FREE"}</span></td>
                <td>
                  <div style="display:flex;gap:5px;flex-wrap:wrap;">
                    <a href="${esc(doc.routed_url || "/")}" data-link="${esc(doc.routed_url || "/")}" class="btn btn-ghost btn-sm" title="Open live routed page">🔗 Open</a>
                    <button class="btn btn-ghost btn-sm" onclick="ProsnoUI.openProtectedPDF({documentId:${doc.id}})">👁️ PDF</button>
                    <button class="btn btn-outline btn-sm" onclick="ProsnoAdmin.loadDocForEdit(${doc.id})">✏️ Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="ProsnoAdmin.deleteDocument(${doc.id}, '${esc(doc.title)}')">🗑️</button>
                  </div>
                </td>
              </tr>`;
            }).join("")}
          </tbody>
        </table></div>
      </div>`;
    },

    loadDocForEdit(docId) {
      const doc = (this._cachedDocs || []).find(x => x.id === docId);
      if (!doc) return;
      // Resolve exact target portal key (separating SSC/HSC Board Exam vs SSC/HSC Test Paper)
      let portalKey = doc.category_slug;
      if (doc.category_slug === "ssc-test-paper") {
        portalKey = doc.paper_section ? "ssc_tp" : "ssc_board";
      } else if (doc.category_slug === "hsc-test-paper") {
        portalKey = doc.paper_section ? "hsc_tp" : "hsc_board";
      }

      document.getElementById("doc-edit-id").value = doc.id;
      document.getElementById("doc-existing-pdf").value = doc.pdf_filename || "";
      document.getElementById("doc-existing-img").value = doc.photocard_image || "";
      document.getElementById("doc-portal").value = portalKey;
      this.onDocCategoryChange(doc.sub_category || "", doc.subject || "");

      const psEl = document.getElementById("doc-paper-sec");
      if (psEl && doc.paper_section) psEl.value = doc.paper_section;
      const instEl = document.getElementById("doc-inst");
      if (instEl) instEl.value = doc.institution || "";
      document.getElementById("doc-year").value = doc.year || "2026";
      const brdEl = document.getElementById("doc-board");
      if (brdEl && doc.board) brdEl.value = doc.board;
      document.getElementById("doc-title").value = doc.title || "";
      document.getElementById("doc-sub").value = doc.subtitle || "";
      document.getElementById("doc-price").value = doc.price || 0;
      document.getElementById("doc-paid").checked = !!doc.is_paid;
      document.getElementById("doc-rot").checked = !!doc.is_daily_rotation_item;

      const pdfSt = document.getElementById("doc-pdf-status");
      if (pdfSt) pdfSt.innerHTML = `Attached PDF: <code>${esc(doc.pdf_filename)}</code> (upload a new file only to replace)`;
      const imgSt = document.getElementById("doc-img-status");
      if (imgSt) imgSt.innerHTML = `Current Photocard: <code>${esc(doc.photocard_image)}</code>`;

      document.getElementById("doc-form-heading").textContent = `✏️ Editing Protected PDF #${doc.id}: ${doc.title}`;
      document.getElementById("doc-submit-btn").textContent = "💾 Save & Re-Route Changes";
      document.getElementById("doc-cancel-edit-btn").style.display = "inline-flex";
      this.updateDocRoutingUI();
      window.scrollTo({ top: 0, behavior: "smooth" });
    },

    resetDocForm() {
      document.getElementById("doc-edit-id").value = "";
      document.getElementById("doc-existing-pdf").value = "";
      document.getElementById("doc-existing-img").value = "";
      document.getElementById("doc-title").value = "";
      document.getElementById("doc-sub").value = "";
      document.getElementById("doc-inst").value = "";
      document.getElementById("doc-year").value = "2026";
      document.getElementById("doc-price").value = "149";
      document.getElementById("doc-paid").checked = true;
      document.getElementById("doc-rot").checked = false;
      const pdfInp = document.getElementById("doc-pdf-file");
      const imgInp = document.getElementById("doc-img-file");
      if (pdfInp) pdfInp.value = "";
      if (imgInp) imgInp.value = "";
      const pdfSt = document.getElementById("doc-pdf-status");
      const imgSt = document.getElementById("doc-img-status");
      if (pdfSt) pdfSt.textContent = "";
      if (imgSt) imgSt.textContent = "";
      document.getElementById("doc-form-heading").textContent = "➕ Post / Edit Protected View-Only PDF & Dynamic Subject Routing";
      document.getElementById("doc-submit-btn").textContent = "🚀 Post & Route Protected PDF";
      document.getElementById("doc-cancel-edit-btn").style.display = "none";
      this.updateDocRoutingUI();
    },

    async publishDocument() {
      const title = document.getElementById("doc-title").value.trim();
      if (!title) return App.toast("Please enter a Question / PDF Title.", "error");

      const portalKey = document.getElementById("doc-portal").value;
      const pm = this._resolvePortalMode(portalKey);
      const pdf = await readFileAsBase64("doc-pdf-file");
      const img = await readFileAsBase64("doc-img-file");
      const editId = document.getElementById("doc-edit-id").value;
      const btn = document.getElementById("doc-submit-btn");
      if (btn) btn.disabled = true;

      try {
        const res = await App.api("/api/admin/documents", {
          method: "POST",
          body: JSON.stringify({
            id: editId ? Number(editId) : null,
            title,
            subtitle: document.getElementById("doc-sub").value.trim(),
            category_slug: pm.cat,
            sub_category: document.getElementById("doc-subcat").value,
            subject: document.getElementById("doc-subject").value,
            paper_section: pm.mode === "test_paper" ? document.getElementById("doc-paper-sec").value : "",
            institution: document.getElementById("doc-inst").value.trim(),
            board: pm.mode === "board" ? document.getElementById("doc-board").value : "All Boards",
            year: document.getElementById("doc-year").value.trim() || "2026",
            price: document.getElementById("doc-paid").checked ? Number(document.getElementById("doc-price").value || 0) : 0,
            is_paid: document.getElementById("doc-paid").checked,
            is_daily_rotation_item: document.getElementById("doc-rot").checked,
            pdf_filename: document.getElementById("doc-existing-pdf").value || undefined,
            photocard_image: document.getElementById("doc-existing-img").value || undefined,
            pdf_base64: pdf.b64, pdf_upload_name: pdf.name,
            image_base64: img.b64, image_upload_name: img.name,
          }),
        });
        App.toast(res.message, "success");
        await window.renderRoute();
        const banner = document.getElementById("doc-last-published-banner");
        if (banner && res.routed_url) {
          banner.style.display = "flex";
          banner.style.justifyContent = "space-between";
          banner.style.alignItems = "center";
          banner.style.flexWrap = "wrap";
          banner.style.gap = "8px";
          banner.innerHTML = `<span>✅ <strong>Live Now!</strong> Routed to <code>${esc(res.routed_url)}</code></span>
            <a href="${esc(res.routed_url)}" data-link="${esc(res.routed_url)}" class="btn btn-primary btn-sm">🔗 View Live Routed Page →</a>`;
        }
      } catch (err) {
        App.toast(err.message, "error");
      } finally {
        if (btn) btn.disabled = false;
      }
    },

    async deleteDocument(docId, title) {
      if (!confirm(`Delete "${title}" permanently?`)) return;
      try {
        const res = await App.api(`/api/admin/documents/${docId}`, { method: "DELETE" });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    async togglePin(docId, pin) {
      try {
        const res = await App.api("/api/admin/rotation/pin", { method: "POST", body: JSON.stringify({ document_id: docId, pin }) });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 2A. HOMEPAGE 2x2 DAILY BST ROTATION & PHOTOCARD / PIN OVERRIDE MANAGER ----
    async _renderHomepageRotationTab() {
      const d = await App.api("/api/admin/homepage-rotation");
      this._homeRotSlots = d.slots || [];
      const first = this._homeRotSlots[0] || { slot_key: "", items: [], pinned_item_key: "", custom_title: "", custom_image_url: "" };
      return `
      <div class="panel" style="margin-bottom:16px;">
        <span class="badge badge-emerald" style="margin-bottom:6px;">Admin &amp; Editor Control • 12:00 AM BST Auto-Rotation</span>
        <h3 style="margin:0 0 6px;">🔄 Customize Photocard, Title or Manually Pin Any Homepage 2×2 Slot</h3>
        <p style="font-size:0.82rem;color:var(--ink-500);margin:0 0 12px;">
          Every homepage 2×2 card across Scholarship (Class 5 &amp; 8), SSC, HSC, University Admission, SSC Test Paper, HSC Test Paper, and Govt. Job automatically rotates daily at 12:00 AM BST. Use the controls below to upload a custom photocard/title for any subject or pin a specific item.
        </p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
          <div class="form-group">
            <label class="form-label">1. Select Homepage 2×2 Card Slot</label>
            <select id="hr-slot" class="form-control" onchange="ProsnoAdmin.onHomeRotSlotChange()">
              ${this._homeRotSlots.map(s => `<option value="${esc(s.slot_key)}">${esc(s.label)} ${s.pinned_item_key ? "(📌 Pinned)" : "(🔄 Auto BST)"}</option>`).join("")}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">2. Pin Specific Subject / University / Page (Optional)</label>
            <select id="hr-pin" class="form-control">
              <option value="">🔄 Automatic Daily Rotation (12:00 AM BST)</option>
              ${first.items.map(it => `<option value="${esc(it.item_key)}" ${it.item_key === first.pinned_item_key ? "selected" : ""}>📌 Pin: ${esc(it.title)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group"><label class="form-label">3. Custom Card Title Override (Optional)</label><input id="hr-title" class="form-control" value="${esc(first.custom_title || "")}" placeholder="Leave empty to use default subject title" /></div>
          <div class="form-group"><label class="form-label">4. Upload Custom Photocard (PNG/JPG)</label><input id="hr-file" type="file" accept="image/*" class="form-control" /></div>
          <div class="form-group"><label class="form-label">Or Custom Photocard URL</label><input id="hr-url" class="form-control" value="${esc(first.custom_image_url || "")}" placeholder="/uploads/... or leave blank for auto SVG" /></div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-primary" onclick="ProsnoAdmin.saveHomeRotSlot()">💾 Save Slot / Pin Override</button>
          <button class="btn btn-ghost btn-sm" onclick="document.getElementById('hr-pin').value=''; document.getElementById('hr-title').value=''; document.getElementById('hr-url').value=''; ProsnoAdmin.saveHomeRotSlot();">↩️ Reset Slot to Auto BST</button>
        </div>
      </div>

      <div class="panel">
        <h3 style="margin:0 0 10px;">📋 All 28 Daily-Rotating Homepage 2×2 Slots</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Homepage Section &amp; Slot</th><th>Pool Size</th><th>Current Mode</th><th>Action</th></tr></thead>
          <tbody>
            ${this._homeRotSlots.map(s => `
              <tr>
                <td><strong>${esc(s.label)}</strong><br/><small><code>${esc(s.slot_key)}</code></small></td>
                <td>${s.items.length} items</td>
                <td>${s.pinned_item_key ? `<span class="badge badge-amber">📌 Pinned: ${esc(s.pinned_item_key)}</span>` : `<span class="badge badge-emerald">🔄 Auto 12:00 AM BST</span>`}</td>
                <td><button class="btn btn-outline btn-sm" onclick="document.getElementById('hr-slot').value='${esc(s.slot_key)}'; ProsnoAdmin.onHomeRotSlotChange(); window.scrollTo({top:0,behavior:'smooth'});">✏️ Configure</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table></div>
      </div>`;
    },

    onHomeRotSlotChange() {
      const skey = document.getElementById("hr-slot").value;
      const s = (this._homeRotSlots || []).find(x => x.slot_key === skey);
      if (!s) return;
      const pinEl = document.getElementById("hr-pin");
      pinEl.innerHTML = `<option value="">🔄 Automatic Daily Rotation (12:00 AM BST)</option>` +
        s.items.map(it => `<option value="${esc(it.item_key)}" ${it.item_key === s.pinned_item_key ? "selected" : ""}>📌 Pin: ${esc(it.title)}</option>`).join("");
      document.getElementById("hr-title").value = s.custom_title || "";
      document.getElementById("hr-url").value = s.custom_image_url || "";
    },

    async saveHomeRotSlot() {
      const f = await readFileAsBase64("hr-file");
      const skey = document.getElementById("hr-slot").value;
      const pin = document.getElementById("hr-pin").value;
      try {
        const res = await App.api("/api/admin/homepage-rotation", {
          method: "POST",
          body: JSON.stringify({
            slot_key: skey,
            item_key: pin || "",
            pinned_item_key: pin,
            custom_title: document.getElementById("hr-title").value.trim(),
            custom_image_url: document.getElementById("hr-url").value.trim(),
            image_base64: f.b64,
            image_upload_name: f.name,
          }),
        });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 2A2. HOMEPAGE STUDENT SUCCESS STORIES MANAGER (ADMIN & EDITOR) ----
    async _renderSuccessStoriesTab() {
      const d = await App.api("/api/admin/success-stories");
      this._cachedStories = d.stories || [];
      return `
      <div class="panel" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h3 id="ss-heading" style="margin:0;">🎬 Add / Edit Student Success Story (Homepage Bottom Carousel)</h3>
          <button id="ss-cancel-btn" class="btn btn-ghost btn-sm" style="display:none;" onclick="ProsnoAdmin.resetStoryForm()">Cancel Edit</button>
        </div>
        <p style="font-size:0.82rem;color:var(--ink-500);margin:0 0 12px;">
          Upload vertical student portrait thumbnails and attach YouTube/Shorts/MP4 video URLs (or an inspiring quote) to showcase in the dark bottom homepage carousel.
        </p>
        <input id="ss-id" type="hidden" value="" />
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">
          <div class="form-group"><label class="form-label">Student Name</label><input id="ss-name" class="form-control" placeholder="e.g., Raisa Jahan Rupa" /></div>
          <div class="form-group"><label class="form-label">Institution / Exam Achievement</label><input id="ss-inst" class="form-control" placeholder="e.g., Dhaka University — A Unit" /></div>
          <div class="form-group"><label class="form-label">Short Badge</label><input id="ss-badge" class="form-control" value="High Achiever" placeholder="e.g., 46th BCS Cadre" /></div>
          <div class="form-group"><label class="form-label">Video URL (YouTube / Shorts / MP4 — Optional)</label><input id="ss-vid" class="form-control" placeholder="https://youtube.com/watch?v=..." /></div>
          <div class="form-group"><label class="form-label">Display Order</label><input id="ss-order" type="number" class="form-control" value="${this._cachedStories.length + 1}" /></div>
          <div class="form-group"><label class="form-label">Upload Portrait Thumbnail (9:16 PNG/JPG)</label><input id="ss-file" type="file" accept="image/*" class="form-control" /></div>
        </div>
        <div class="form-group"><label class="form-label">Student Story Quote (Bangla / English)</label><textarea id="ss-quote" class="form-control" rows="2" placeholder="Share the student's experience with prosnobd..."></textarea></div>
        <button id="ss-save-btn" class="btn btn-primary" onclick="ProsnoAdmin.saveSuccessStory()">+ Publish Success Story</button>
      </div>

      <div class="panel">
        <h3 style="margin:0 0 10px;">⭐ Published Student Success Stories (${this._cachedStories.length})</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Portrait</th><th>Student &amp; Institution</th><th>Video</th><th>Order</th><th>Actions</th></tr></thead>
          <tbody>
            ${this._cachedStories.map(st => `
              <tr>
                <td><img src="${esc(st.thumbnail_url || ("/api/story-poster/" + st.id))}" style="width:42px;height:66px;object-fit:cover;border-radius:8px;" /></td>
                <td><strong>${esc(st.student_name)}</strong><br/><small>${esc(st.institution)}</small></td>
                <td>${st.video_url ? `<span class="badge badge-emerald">🎥 Video Linked</span>` : `<span class="badge badge-slate">Quote Preview</span>`}</td>
                <td>#${st.display_order}</td>
                <td>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button class="btn btn-outline btn-sm" onclick="ProsnoAdmin.editSuccessStory(${st.id})">✏️ Edit</button>
                    <button class="btn btn-danger btn-sm" onclick="ProsnoAdmin.deleteSuccessStory(${st.id}, '${esc(st.student_name)}')">🗑️</button>
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table></div>
      </div>`;
    },

    editSuccessStory(id) {
      const st = (this._cachedStories || []).find(x => x.id === id);
      if (!st) return;
      document.getElementById("ss-id").value = st.id;
      document.getElementById("ss-name").value = st.student_name || "";
      document.getElementById("ss-inst").value = st.institution || "";
      document.getElementById("ss-badge").value = st.badge || "";
      document.getElementById("ss-vid").value = st.video_url || "";
      document.getElementById("ss-order").value = st.display_order || 1;
      document.getElementById("ss-quote").value = st.achievement_quote || "";
      document.getElementById("ss-heading").textContent = `✏️ Editing Story: ${st.student_name}`;
      document.getElementById("ss-save-btn").textContent = "💾 Save Story Changes";
      document.getElementById("ss-cancel-btn").style.display = "inline-flex";
      window.scrollTo({ top: 0, behavior: "smooth" });
    },

    resetStoryForm() {
      document.getElementById("ss-id").value = "";
      document.getElementById("ss-name").value = "";
      document.getElementById("ss-inst").value = "";
      document.getElementById("ss-badge").value = "High Achiever";
      document.getElementById("ss-vid").value = "";
      document.getElementById("ss-quote").value = "";
      document.getElementById("ss-heading").textContent = "🎬 Add / Edit Student Success Story (Homepage Bottom Carousel)";
      document.getElementById("ss-save-btn").textContent = "+ Publish Success Story";
      document.getElementById("ss-cancel-btn").style.display = "none";
    },

    async saveSuccessStory() {
      const f = await readFileAsBase64("ss-file");
      const sid = document.getElementById("ss-id").value;
      try {
        const res = await App.api("/api/admin/success-stories", {
          method: "POST",
          body: JSON.stringify({
            id: sid ? Number(sid) : null,
            student_name: document.getElementById("ss-name").value.trim(),
            institution: document.getElementById("ss-inst").value.trim(),
            badge: document.getElementById("ss-badge").value.trim(),
            video_url: document.getElementById("ss-vid").value.trim(),
            display_order: Number(document.getElementById("ss-order").value || 0),
            achievement_quote: document.getElementById("ss-quote").value.trim(),
            image_base64: f.b64,
            image_upload_name: f.name,
            is_active: true,
          }),
        });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    async deleteSuccessStory(id, name) {
      if (!confirm(`Remove student story for "${name}"?`)) return;
      try {
        const res = await App.api(`/api/admin/success-stories/${id}`, { method: "DELETE" });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 2B. EDITABLE COURSES (COURSE 1 - COURSE 10) + COURSE VIDEO LESSON PUBLISHER ----
    async _renderCoursesTab() {
      const d = await App.api("/api/admin/courses");
      this._cachedCourses = d.courses || [];
      const activeId = this._activeCourseEditId || (this._cachedCourses[0] && this._cachedCourses[0].id);
      const first = this._cachedCourses.find(c => c.id === activeId) || this._cachedCourses[0] || {};
      this._activeCourseEditId = first.id;

      return `
      <div class="panel" style="margin-bottom:16px;">
        <h3 style="margin:0 0 6px;">💻 Edit Course 1 – Course 10 (Title, Badge, Features, Fee &amp; Thumbnail)</h3>
        <p style="font-size:0.82rem;color:var(--ink-500);margin:0 0 12px;">
          Select any of the 10 course sections below to update its card details AND post or manage its private course video lessons.
        </p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;">
          <div class="form-group">
            <label class="form-label">Select Course Slot</label>
            <select id="ce-id" class="form-control" onchange="ProsnoAdmin.onSelectCourseEdit()">
              ${this._cachedCourses.map((c, i) => `<option value="${c.id}" ${c.id === first.id ? "selected" : ""}>Course ${i + 1}: ${esc(c.title)} (${(c.syllabus || []).length} Videos)</option>`).join("")}
            </select>
          </div>
          <div class="form-group"><label class="form-label">Course Title</label><input id="ce-title" class="form-control" value="${esc(first.title || "")}" /></div>
          <div class="form-group"><label class="form-label">Batch / Category Pill Badge</label><input id="ce-badge" class="form-control" value="${esc(first.badge || "Online Batch")}" /></div>
          <div class="form-group"><label class="form-label">Course Fee (BDT)</label><input id="ce-price" type="number" class="form-control" value="${first.price || 0}" /></div>
          <div class="form-group"><label class="form-label">Duration</label><input id="ce-dur" class="form-control" value="${esc(first.duration || "8 Weeks")}" /></div>
          <div class="form-group"><label class="form-label">Instructor Name</label><input id="ce-inst" class="form-control" value="${esc(first.instructor || "")}" /></div>
          <div class="form-group"><label class="form-label">Instructor Role</label><input id="ce-role" class="form-control" value="${esc(first.instructor_role || "Senior Instructor")}" /></div>
          <div class="form-group"><label class="form-label">Instructor Organization</label><input id="ce-org" class="form-control" value="${esc(first.instructor_org || "prosnobd Academy")}" /></div>
          <div class="form-group"><label class="form-label">Replace Course Thumbnail (PNG/JPG)</label><input id="ce-img" type="file" accept="image/*" class="form-control" /></div>
        </div>
        <div class="form-group"><label class="form-label">Short Subtitle</label><input id="ce-sub" class="form-control" value="${esc(first.subtitle || "")}" /></div>
        <div class="form-group"><label class="form-label">Full Course Description</label><textarea id="ce-desc" class="form-control" rows="2">${esc(first.description || "")}</textarea></div>
        <div class="form-group"><label class="form-label">Card Checkmark Features (1 per line)</label><textarea id="ce-feats" class="form-control" rows="3">${esc((first.features || []).join("\n"))}</textarea></div>
        <button class="btn btn-primary" onclick="ProsnoAdmin.saveCourseEdit()">💾 Save Course Details</button>
      </div>

      <!-- POST & MANAGE COURSE VIDEO LESSONS PANEL -->
      <div class="panel" style="margin-bottom:16px;border:2px solid #a7f3d0;background:linear-gradient(180deg,#f0fdf4 0%,#ffffff 120px);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <div>
            <span class="badge badge-emerald">🔐 Private No-Download Course Video Publisher</span>
            <h3 id="cv-heading" style="margin:4px 0 0;">🎬 Post Course Video Lesson — <span id="cv-course-name">${esc(first.title || "")}</span></h3>
          </div>
          <button id="cv-cancel-btn" class="btn btn-ghost btn-sm" style="display:none;" onclick="ProsnoAdmin.resetCourseVideoForm()">✕ Cancel Edit</button>
        </div>
        <p style="font-size:0.82rem;color:var(--ink-600);margin:0 0 12px;">
          Upload a private <strong>MP4 / WebM / MOV</strong> video (stored securely in <code>data/protected_videos/</code> and streamed via short-lived HMAC tokens with HTTP Range seeking) OR attach a private <strong>YouTube / Vimeo / Google Drive</strong> embed URL.
        </p>

        <input id="cv-lesson-id" type="hidden" value="" />
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;">
          <div class="form-group">
            <label class="form-label">Video Lesson Title <span style="color:#dc2626;">*</span></label>
            <input id="cv-title" class="form-control" placeholder="e.g., Lesson 1: HTML, CSS & AI Prompting" />
          </div>
          <div class="form-group">
            <label class="form-label">Duration</label>
            <input id="cv-dur" class="form-control" value="20 min" placeholder="e.g., 24 min" />
          </div>
          <div class="form-group">
            <label class="form-label">Video Source Type</label>
            <select id="cv-src-type" class="form-control" onchange="ProsnoAdmin.onCourseVideoSrcChange()">
              <option value="upload">🔐 Upload Private Video File (MP4 / WebM / MOV)</option>
              <option value="embed">🌐 Private Embed URL (YouTube / Vimeo / Drive)</option>
            </select>
          </div>
          <div id="cv-upload-wrap" class="form-group">
            <label class="form-label">Select Private Video File (Max 80 MB)</label>
            <input id="cv-file" type="file" accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov" class="form-control" onchange="ProsnoAdmin.onCourseVideoFileChange()" />
            <div id="cv-file-status" style="font-size:0.75rem;margin-top:3px;color:var(--ink-500);"></div>
          </div>
          <div id="cv-url-wrap" class="form-group" style="display:none;">
            <label class="form-label">Private Video Embed URL</label>
            <input id="cv-url" class="form-control" placeholder="https://youtu.be/... or https://vimeo.com/... or Drive link" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Lesson Notes / Short Summary (Optional)</label>
          <input id="cv-desc" class="form-control" placeholder="Key topics covered in this video lesson..." />
        </div>
        <div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:12px;">
          <label style="font-size:0.84rem;cursor:pointer;font-weight:600;">
            <input id="cv-preview" type="checkbox" /> Mark as Free Preview Lesson (watchable before enrollment)
          </label>
        </div>
        <button id="cv-save-btn" class="btn btn-primary" onclick="ProsnoAdmin.saveCourseVideo()">🎬 Post Video Lesson to Course</button>

        <hr style="border:none;border-top:1px solid var(--border);margin:18px 0 12px;" />
        <h4 style="margin:0 0 10px;">📋 Posted Video Lessons for Selected Course</h4>
        <div id="cv-lessons-table-wrap">
          ${this._renderCourseVideosTableHtml(first)}
        </div>
      </div>

      <div class="panel">
        <h3 style="margin:0 0 10px;">📚 All 10 Course Sections</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>#</th><th>Thumbnail</th><th>Course Title &amp; Badge</th><th>Videos</th><th>Fee (BDT)</th><th>Action</th></tr></thead>
          <tbody>
            ${this._cachedCourses.map((c, idx) => `
              <tr>
                <td><strong>${idx + 1}</strong></td>
                <td><img src="${esc(c.photocard_image)}" style="width:68px;height:40px;object-fit:cover;border-radius:6px;" /></td>
                <td><strong>${esc(c.title)}</strong><br/><span class="badge badge-emerald">${esc(c.badge || "Online Batch")}</span></td>
                <td><span class="badge badge-royal">${(c.syllabus || []).length} Lessons</span></td>
                <td><strong>${App.formatBDT(c.price)}</strong></td>
                <td>
                  <button class="btn btn-outline btn-sm" onclick="document.getElementById('ce-id').value='${c.id}'; ProsnoAdmin.onSelectCourseEdit(); window.scrollTo({top:0,behavior:'smooth'});">✏️ Edit &amp; Videos</button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table></div>
      </div>`;
    },

    _renderCourseVideosTableHtml(course) {
      const syl = (course && course.syllabus) || [];
      if (!syl.length) {
        return `<p style="font-size:0.84rem;color:var(--ink-500);margin:0;">No video lessons posted for this course yet.</p>`;
      }
      return `
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>#</th><th>Lesson Title &amp; Notes</th><th>Duration</th><th>Source &amp; Access</th><th>Actions</th></tr></thead>
        <tbody>
          ${syl.map((m, idx) => {
            const srcBadge = m.source_type === "upload" || m.video_file
              ? `<span class="badge badge-emerald">🔐 Private Upload</span>`
              : (m.source_type === "embed" || m.video_url
                  ? `<span class="badge badge-royal">🌐 Private Embed</span>`
                  : `<span class="badge badge-slate">🎬 Placeholder</span>`);
            return `
            <tr>
              <td><strong>${idx + 1}</strong></td>
              <td><strong>${esc(m.title)}</strong>${m.description ? `<br/><small style="color:var(--ink-500);">${esc(m.description)}</small>` : ""}</td>
              <td>${esc(m.duration || "-")}</td>
              <td>
                ${srcBadge}
                ${m.is_preview ? `<span class="badge badge-amber" style="margin-left:4px;">FREE PREVIEW</span>` : ""}
              </td>
              <td>
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  <button class="btn btn-ghost btn-sm" onclick="ProsnoUI.openPrivateVideoModal('${esc(course.slug)}', ${m.id})">▶ Play</button>
                  <button class="btn btn-outline btn-sm" onclick="ProsnoAdmin.editCourseVideo(${course.id}, ${m.id})">✏️ Edit</button>
                  <button class="btn btn-danger btn-sm" onclick="ProsnoAdmin.deleteCourseVideo(${course.id}, ${m.id}, '${esc(m.title)}')">🗑️</button>
                </div>
              </td>
            </tr>`;
          }).join("")}
        </tbody>
      </table></div>`;
    },

    onCourseVideoSrcChange() {
      const src = document.getElementById("cv-src-type")?.value || "upload";
      const up = document.getElementById("cv-upload-wrap");
      const ur = document.getElementById("cv-url-wrap");
      if (up) up.style.display = src === "upload" ? "" : "none";
      if (ur) ur.style.display = src === "embed" ? "" : "none";
    },

    onCourseVideoFileChange() {
      const inp = document.getElementById("cv-file");
      const st = document.getElementById("cv-file-status");
      if (!inp || !st) return;
      const f = inp.files && inp.files[0];
      if (!f) { st.textContent = ""; return; }
      const mb = (f.size / (1024 * 1024)).toFixed(2);
      if (f.size > 80 * 1024 * 1024) {
        st.innerHTML = `<span style="color:#dc2626;">❌ File too large (${mb} MB — max 80 MB)</span>`;
      } else {
        st.innerHTML = `<span style="color:#047857;">✓ Ready: ${esc(f.name)} (${mb} MB) • Private Signed Stream</span>`;
      }
    },

    onSelectCourseEdit() {
      const id = Number(document.getElementById("ce-id").value);
      this._activeCourseEditId = id;
      const c = (this._cachedCourses || []).find(x => x.id === id);
      if (!c) return;
      document.getElementById("ce-title").value = c.title || "";
      document.getElementById("ce-badge").value = c.badge || "Online Batch";
      document.getElementById("ce-price").value = c.price || 0;
      document.getElementById("ce-dur").value = c.duration || "";
      document.getElementById("ce-inst").value = c.instructor || "";
      document.getElementById("ce-role").value = c.instructor_role || "";
      document.getElementById("ce-org").value = c.instructor_org || "";
      document.getElementById("ce-sub").value = c.subtitle || "";
      document.getElementById("ce-desc").value = c.description || "";
      document.getElementById("ce-feats").value = (c.features || []).join("\n");
      const nameEl = document.getElementById("cv-course-name");
      if (nameEl) nameEl.textContent = c.title || "";
      const tblWrap = document.getElementById("cv-lessons-table-wrap");
      if (tblWrap) tblWrap.innerHTML = this._renderCourseVideosTableHtml(c);
      this.resetCourseVideoForm();
    },

    editCourseVideo(courseId, lessonId) {
      const c = (this._cachedCourses || []).find(x => x.id === courseId);
      const m = c && (c.syllabus || []).find(x => Number(x.id) === Number(lessonId));
      if (!m) return;
      document.getElementById("cv-lesson-id").value = m.id;
      document.getElementById("cv-title").value = m.title || "";
      document.getElementById("cv-dur").value = m.duration || "20 min";
      document.getElementById("cv-desc").value = m.description || "";
      const src = m.source_type === "upload" || m.video_file ? "upload" : "embed";
      document.getElementById("cv-src-type").value = src;
      this.onCourseVideoSrcChange();
      document.getElementById("cv-url").value = m.video_url || "";
      document.getElementById("cv-preview").checked = !!m.is_preview;
      const st = document.getElementById("cv-file-status");
      if (st) st.innerHTML = m.video_file ? `Attached private video: <code>${esc(m.video_file)}</code> (select file only to replace)` : "";
      document.getElementById("cv-save-btn").textContent = "💾 Update Video Lesson";
      document.getElementById("cv-cancel-btn").style.display = "inline-flex";
    },

    resetCourseVideoForm() {
      const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
      setVal("cv-lesson-id", "");
      setVal("cv-title", "");
      setVal("cv-dur", "20 min");
      setVal("cv-desc", "");
      setVal("cv-url", "");
      setVal("cv-file", "");
      const pr = document.getElementById("cv-preview");
      if (pr) pr.checked = false;
      const st = document.getElementById("cv-file-status");
      if (st) st.textContent = "";
      const btn = document.getElementById("cv-save-btn");
      if (btn) btn.textContent = "🎬 Post Video Lesson to Course";
      const cbtn = document.getElementById("cv-cancel-btn");
      if (cbtn) cbtn.style.display = "none";
    },

    async saveCourseVideo() {
      const courseId = Number(document.getElementById("ce-id").value);
      const lessonId = document.getElementById("cv-lesson-id").value;
      const title = document.getElementById("cv-title").value.trim();
      const srcType = document.getElementById("cv-src-type").value;
      if (!title) return App.toast("Please enter a Video Lesson Title.", "error");

      const btn = document.getElementById("cv-save-btn");
      if (btn) { btn.disabled = true; btn.textContent = "Uploading & Securing Video..."; }
      try {
        const f = srcType === "upload" ? await readFileAsBase64("cv-file") : { b64: null, name: null };
        const res = await App.api(`/api/admin/courses/${courseId}/videos`, {
          method: "POST",
          body: JSON.stringify({
            lesson_id: lessonId ? Number(lessonId) : null,
            title,
            duration: document.getElementById("cv-dur").value.trim() || "20 min",
            description: document.getElementById("cv-desc").value.trim(),
            source_type: srcType,
            video_url: document.getElementById("cv-url").value.trim(),
            video_base64: f.b64,
            video_upload_name: f.name,
            is_preview: document.getElementById("cv-preview").checked,
          }),
        });
        this._activeCourseEditId = courseId;
        App.toast(res.message, "success");
        await window.renderRoute();
      } catch (err) {
        App.toast(err.message, "error");
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = "🎬 Post Video Lesson to Course"; }
      }
    },

    async deleteCourseVideo(courseId, lessonId, title) {
      if (!confirm(`Delete video lesson "${title}"?`)) return;
      try {
        const res = await App.api(`/api/admin/courses/${courseId}/videos/${lessonId}`, { method: "DELETE" });
        this._activeCourseEditId = courseId;
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    async saveCourseEdit() {
      const f = await readFileAsBase64("ce-img");
      const feats = document.getElementById("ce-feats").value.split("\n").map(s => s.trim()).filter(Boolean);
      const cid = Number(document.getElementById("ce-id").value);
      try {
        const res = await App.api("/api/admin/courses", {
          method: "POST",
          body: JSON.stringify({
            id: cid,
            title: document.getElementById("ce-title").value.trim(),
            badge: document.getElementById("ce-badge").value.trim(),
            price: Number(document.getElementById("ce-price").value || 0),
            duration: document.getElementById("ce-dur").value.trim(),
            instructor: document.getElementById("ce-inst").value.trim(),
            instructor_role: document.getElementById("ce-role").value.trim(),
            instructor_org: document.getElementById("ce-org").value.trim(),
            subtitle: document.getElementById("ce-sub").value.trim(),
            description: document.getElementById("ce-desc").value.trim(),
            features: feats,
            image_base64: f.b64,
            image_upload_name: f.name,
          }),
        });
        this._activeCourseEditId = cid;
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 3. MOCK TESTS MANAGEMENT (PHASE 01 RULE ENGINE — 100% MCQ ONLY) ----
    _computeAdminMockRules(catSlug, subj) {
      const s = (subj || "").toLowerCase();
      const sciKeys = ["physics", "chemistry", "biology", "higher math", "science", "পদার্থ", "রসায়ন", "জীববিজ্ঞান"];
      if (["scholarship", "ssc-test-paper", "hsc-test-paper"].includes(catSlug)) {
        const isSci = sciKeys.some(k => s.includes(k));
        return { dur: isSci ? 25 : 30, neg: 0.0, pass: 40 };
      }
      if (catSlug === "university-admission") {
        return { dur: 60, neg: 0.25, pass: 60 };
      }
      if (catSlug === "bcs") return { dur: 120, neg: 0.50, pass: 50 };
      if (catSlug === "bpsc") return { dur: 90, neg: 0.50, pass: 50 };
      if (["police-nsi", "power-sector"].includes(catSlug)) return { dur: 90, neg: 0.25, pass: 50 };
      return { dur: 60, neg: 0.25, pass: 50 };
    },

    onMockRuleContextChange() {
      const cat = document.getElementById("mt-cat")?.value || "bcs";
      const subj = document.getElementById("mt-subj")?.value || "";
      const r = this._computeAdminMockRules(cat, subj);
      const durEl = document.getElementById("mt-dur");
      const negEl = document.getElementById("mt-neg");
      const passEl = document.getElementById("mt-pass");
      if (durEl) durEl.value = r.dur;
      if (negEl) negEl.value = r.neg;
      if (passEl) passEl.value = r.pass;
    },

    async _renderMocksTab() {
      const d = await App.api("/api/admin/mock-tests");
      const cats = App.state.categories || [];
      return `
      <div class="panel" style="margin-bottom:16px;">
        <span class="badge badge-emerald" style="margin-bottom:6px;">Phase 01 Rule Engine • 100% MCQ Only</span>
        <h3 style="margin:0 0 6px;">➕ Post New 100% MCQ Mock Test</h3>
        <p style="font-size:0.82rem;color:var(--ink-500);margin:0 0 12px;">
          Auto-Rules: SSC/HSC/Scholarship = 30m (25m Science), 0.00 Neg, 40% Pass • Admission = 60m, −0.25 Neg, 60% Pass • Govt. Job = 60/90/120m, −0.50/−0.25 Neg, 50% Pass.
        </p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
          <div class="form-group"><label class="form-label">Exam Title</label><input id="mt-title" class="form-control" placeholder="e.g., 47th BCS Model Test 01" /></div>
          <div class="form-group"><label class="form-label">Category</label>
            <select id="mt-cat" class="form-control" onchange="ProsnoAdmin.onMockRuleContextChange()">
              ${cats.map(c => `<option value="${esc(c.slug)}" ${c.slug === "bcs" ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
            </select>
          </div>
          <div class="form-group"><label class="form-label">Subject / Post</label><input id="mt-subj" class="form-control" placeholder="e.g., Physics, Preliminary" oninput="ProsnoAdmin.onMockRuleContextChange()" /></div>
          <div class="form-group"><label class="form-label">Exam No</label><input id="mt-no" class="form-control" value="01" placeholder="e.g., 01, 46th" /></div>
          <div class="form-group"><label class="form-label">Duration (mins)</label><input id="mt-dur" type="number" class="form-control" value="120" /></div>
          <div class="form-group"><label class="form-label">Marks / Question</label><input id="mt-mpq" type="number" step="0.5" class="form-control" value="1" /></div>
          <div class="form-group"><label class="form-label">Negative Marking</label><input id="mt-neg" type="number" step="0.05" class="form-control" value="0.5" /></div>
          <div class="form-group"><label class="form-label">Pass Threshold (%)</label><input id="mt-pass" type="number" class="form-control" value="50" /></div>
          <div class="form-group"><label class="form-label">Subtitle</label><input id="mt-sub" class="form-control" value="Timed 100% MCQ OMR Exam" /></div>
        </div>
        <button class="btn btn-primary btn-sm" onclick="ProsnoAdmin.createMockTest()">+ Post 100% MCQ Mock Test</button>
      </div>

      <div class="panel">
        <h3 style="margin:0 0 10px;">📝 Mock Tests &amp; Staff Drafts (${d.mock_tests.length})</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Title &amp; Subject/Post</th><th>Category / Exam No</th><th>Rules (100% MCQ)</th><th>Visibility</th><th>Actions</th></tr></thead>
          <tbody>
            ${d.mock_tests.map(m => `
              <tr>
                <td><strong>${esc(m.title)}</strong><br/><small>${esc(m.subject_post || "General")}</small></td>
                <td>${esc(m.category_slug)}<br/><small>Exam #${esc(m.exam_no || "1")}</small></td>
                <td>${m.duration_minutes}m • −${m.negative_marking} neg • Pass ${m.pass_threshold_percent || 40}%</td>
                <td><span class="badge ${m.is_published ? "badge-emerald" : "badge-danger"}">${m.is_published ? "Live" : "Staff Draft"}</span></td>
                <td>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    <button class="btn btn-outline btn-sm" onclick="ProsnoAdmin.toggleMockPublish(${m.id}, ${m.is_published ? "false" : "true"})">
                      ${m.is_published ? "Unpublish" : "Publish"}
                    </button>
                    <button class="btn btn-danger btn-sm" onclick="ProsnoAdmin.deleteMockTest(${m.id}, '${esc(m.title)}')">🗑️ Delete</button>
                  </div>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table></div>
      </div>`;
    },

    async createMockTest() {
      try {
        const res = await App.api("/api/admin/mock-tests", {
          method: "POST",
          body: JSON.stringify({
            title: document.getElementById("mt-title").value.trim(),
            subtitle: document.getElementById("mt-sub").value.trim(),
            category_slug: document.getElementById("mt-cat").value,
            subject_post: document.getElementById("mt-subj").value.trim() || "General",
            exam_no: document.getElementById("mt-no").value.trim() || "1",
            duration_minutes: Number(document.getElementById("mt-dur").value || 30),
            marks_per_question: Number(document.getElementById("mt-mpq").value || 1),
            negative_marking: Number(document.getElementById("mt-neg").value || 0),
            pass_threshold_percent: Number(document.getElementById("mt-pass").value || 40),
            is_published: true,
          }),
        });
        App.toast(res.message || "Mock test posted!", "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 3B. MAIN ADMIN ONLY: 3-COLUMN MOCK TEST PACKAGES MODAL TABLE & MESSAGE ----
    async _renderMockPackagesTab() {
      const d = await App.api("/api/admin/mock-packages");
      this._cachedMockPkgs = d.packages || [];
      return `
      <div class="panel" style="margin-bottom:16px;">
        <span class="badge badge-emerald" style="margin-bottom:6px;">Main Admin Exclusive Control</span>
        <h3 style="margin:0 0 6px;">🎟️ Others → Mock Test Modal Message &amp; 3-Column Package Table</h3>
        <p style="font-size:0.82rem;color:var(--ink-500);margin:0 0 12px;">
          Edit the top banner message, Name, Number of test, and Price (BDT) shown inside the Others → Mock Test modal. Existing subscribers of the same category automatically receive 30% OFF.
        </p>
        <div class="form-group">
          <label class="form-label">Editable Top Modal Message</label>
          <textarea id="mp-top-msg" class="form-control" rows="2">${esc(d.top_message || "")}</textarea>
        </div>

        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Name (Synced with Menubar)</th><th>Number of test</th><th>Price (BDT)</th><th>Active</th><th>Remove</th></tr></thead>
          <tbody>
            ${this._cachedMockPkgs.map(p => `
              <tr>
                <td><input class="form-control" id="mp-name-${p.id}" value="${esc(p.name)}" /></td>
                <td style="width:140px;"><input class="form-control" type="number" id="mp-num-${p.id}" value="${p.num_tests}" /></td>
                <td style="width:150px;"><input class="form-control" type="number" id="mp-price-${p.id}" value="${p.price}" /></td>
                <td style="text-align:center;"><input type="checkbox" id="mp-act-${p.id}" ${p.is_active ? "checked" : ""} /></td>
                <td><button class="btn btn-danger btn-sm" onclick="ProsnoAdmin.deleteMockPackage(${p.id}, '${esc(p.name)}')">🗑️</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table></div>
        <button class="btn btn-primary" style="margin-top:12px;" onclick="ProsnoAdmin.saveMockPackages()">💾 Save Top Message &amp; All Packages</button>
      </div>

      <div class="panel">
        <h3 style="margin:0 0 10px;">➕ Add New Custom Mock Package Option</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;">
          <div class="form-group"><label class="form-label">Package Name</label><input id="mp-new-name" class="form-control" placeholder="e.g., Primary Viva Special" /></div>
          <div class="form-group"><label class="form-label">Category Slug</label><input id="mp-new-slug" class="form-control" placeholder="e.g., primary-viva" /></div>
          <div class="form-group"><label class="form-label">Number of test</label><input id="mp-new-num" type="number" class="form-control" value="0" /></div>
          <div class="form-group"><label class="form-label">Price (BDT)</label><input id="mp-new-price" type="number" class="form-control" value="0" /></div>
        </div>
        <button class="btn btn-outline btn-sm" onclick="ProsnoAdmin.addMockPackage()">+ Add Package Row</button>
      </div>`;
    },

    async saveMockPackages() {
      const packages = (this._cachedMockPkgs || []).map(p => ({
        id: p.id,
        category_slug: p.category_slug,
        name: document.getElementById("mp-name-" + p.id).value.trim(),
        num_tests: Number(document.getElementById("mp-num-" + p.id).value || 0),
        price: Number(document.getElementById("mp-price-" + p.id).value || 0),
        is_active: document.getElementById("mp-act-" + p.id).checked,
      }));
      try {
        const res = await App.api("/api/admin/mock-packages", {
          method: "POST",
          body: JSON.stringify({
            top_message: document.getElementById("mp-top-msg").value.trim(),
            packages,
          }),
        });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    async addMockPackage() {
      const name = document.getElementById("mp-new-name").value.trim();
      const slug = document.getElementById("mp-new-slug").value.trim().toLowerCase();
      if (!name || !slug) return App.toast("Name and Category Slug are required.", "error");
      try {
        const res = await App.api("/api/admin/mock-packages", {
          method: "POST",
          body: JSON.stringify({
            packages: [{
              name,
              category_slug: slug,
              num_tests: Number(document.getElementById("mp-new-num").value || 0),
              price: Number(document.getElementById("mp-new-price").value || 0),
              is_active: true,
            }],
          }),
        });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    async deleteMockPackage(id, name) {
      if (!confirm(`Remove Mock Test Package "${name}"?`)) return;
      try {
        const res = await App.api(`/api/admin/mock-packages/${id}`, { method: "DELETE" });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    async deleteMockTest(id, title) {
      if (!confirm(`Delete Mock Test "${title}"?`)) return;
      try {
        const res = await App.api(`/api/admin/mock-tests/${id}`, { method: "DELETE" });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    async toggleMockPublish(id, pub) {
      try {
        const res = await App.api("/api/admin/mock-tests", { method: "POST", body: JSON.stringify({ id, toggle_publish: pub }) });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 4. SUBSCRIPTIONS -> VALIDITY SETTINGS, CURRENCY & AFFILIATE GLOBAL RULES ----
    async _renderValidityTab() {
      const d = await App.api("/api/admin/settings");
      const s = d.settings;
      this._cachedCats = d.categories;
      return `
      <div class="panel" style="margin-bottom:16px;">
        <h3 style="margin:0 0 10px;">⏱️ Global Subscription Validity, Currency, Contact &amp; Affiliate Rules</h3>
        <p style="font-size:0.83rem;color:var(--ink-500);margin:0 0 12px;">Changing default validity dynamically updates checkout notes across the entire portal.</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;">
          <div class="form-group"><label class="form-label">Global Default Validity (Days)</label>
            <input id="set-val-days" type="number" class="form-control" value="${esc(s.default_validity_days)}" />
            <small style="color:var(--ink-500);">Presets: <a href="javascript:void(0)" onclick="document.getElementById('set-val-days').value=30">30d</a> • <a href="javascript:void(0)" onclick="document.getElementById('set-val-days').value=90">90d</a> • <a href="javascript:void(0)" onclick="document.getElementById('set-val-days').value=180">180d</a> • <a href="javascript:void(0)" onclick="document.getElementById('set-val-days').value=365">365d (1 yr)</a></small>
          </div>
          <div class="form-group"><label class="form-label">Currency Code</label><input id="set-curr" class="form-control" value="${esc(s.currency)}" /></div>
          <div class="form-group"><label class="form-label">Max Device Changes / User</label><input id="set-maxdev" type="number" class="form-control" value="${esc(s.max_device_changes_per_user)}" /></div>
          <div class="form-group"><label class="form-label">Support Email</label><input id="set-email" class="form-control" value="${esc(s.support_email)}" /></div>
          <div class="form-group"><label class="form-label">Helpline Number (Editable)</label><input id="set-phone" class="form-control" value="${esc(s.helpline_number)}" /></div>
          <div class="form-group"><label class="form-label">Affiliate Commission (%)</label><input id="set-aff-rate" type="number" class="form-control" value="${esc(s.affiliate_commission_rate)}" /></div>
          <div class="form-group"><label class="form-label">Buyer Discount Type</label>
            <select id="set-aff-dtype" class="form-control">
              <option value="percent" ${s.affiliate_buyer_discount_type === "percent" ? "selected" : ""}>Percentage (%)</option>
              <option value="fixed" ${s.affiliate_buyer_discount_type === "fixed" ? "selected" : ""}>Fixed BDT</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">Buyer Discount Value</label><input id="set-aff-dval" type="number" class="form-control" value="${esc(s.affiliate_buyer_discount_value)}" /></div>
          <div class="form-group"><label class="form-label">30% Sub + Affiliate Stacking</label>
            <select id="set-aff-stack" class="form-control">
              <option value="stack" ${s.affiliate_discount_stacking === "stack" ? "selected" : ""}>Stack Both Discounts</option>
              <option value="best_only" ${s.affiliate_discount_stacking === "best_only" ? "selected" : ""}>Best Single Discount Only</option>
              <option value="subscriber_only" ${s.affiliate_discount_stacking === "subscriber_only" ? "selected" : ""}>30% Subscriber Discount Only</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">Min Affiliate Payout (BDT)</label><input id="set-aff-min" type="number" class="form-control" value="${esc(s.affiliate_min_payout)}" /></div>
          <div class="form-group"><label class="form-label">Affiliate Hold Period (Days)</label><input id="set-aff-hold" type="number" class="form-control" value="${esc(s.affiliate_hold_days)}" /></div>
          <div class="form-group"><label class="form-label">Affiliate Cookie Window (Days)</label><input id="set-aff-cookie" type="number" class="form-control" value="${esc(s.affiliate_cookie_days || 30)}" /></div>
        </div>
      </div>

      <div class="panel">
        <h3 style="margin:0 0 10px;">📂 Per-Category Pricing (BDT) &amp; Validity Overrides</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Category</th><th>Sub Price (BDT)</th><th>Mock Package Price (BDT)</th><th>Validity Override (Days, blank=Global)</th></tr></thead>
          <tbody>
            ${d.categories.map(c => `
              <tr>
                <td><strong>${esc(c.name)}</strong> (${esc(c.bn_name)})</td>
                <td><input type="number" class="form-control cat-sub-p" data-slug="${esc(c.slug)}" value="${c.subscription_price}" style="max-width:120px;" /></td>
                <td><input type="number" class="form-control cat-mock-p" data-slug="${esc(c.slug)}" value="${c.mock_test_price}" style="max-width:120px;" /></td>
                <td><input type="number" class="form-control cat-val-ov" data-slug="${esc(c.slug)}" value="${c.validity_days_override || ""}" placeholder="Global (${esc(s.default_validity_days)}d)" style="max-width:140px;" /></td>
              </tr>
            `).join("")}
          </tbody>
        </table></div>
        <button class="btn btn-primary" style="margin-top:14px;" onclick="ProsnoAdmin.saveSettings()">💾 Save All Settings &amp; Overrides</button>
      </div>`;
    },

    async saveSettings() {
      const settings = {
        default_validity_days: document.getElementById("set-val-days").value,
        currency: document.getElementById("set-curr").value.trim() || "BDT",
        max_device_changes_per_user: document.getElementById("set-maxdev").value,
        support_email: document.getElementById("set-email").value.trim(),
        helpline_number: document.getElementById("set-phone").value.trim(),
        affiliate_commission_rate: document.getElementById("set-aff-rate").value,
        affiliate_buyer_discount_type: document.getElementById("set-aff-dtype").value,
        affiliate_buyer_discount_value: document.getElementById("set-aff-dval").value,
        affiliate_discount_stacking: document.getElementById("set-aff-stack").value,
        affiliate_min_payout: document.getElementById("set-aff-min").value,
        affiliate_hold_days: document.getElementById("set-aff-hold").value,
        affiliate_cookie_days: document.getElementById("set-aff-cookie").value,
      };
      const categories = (this._cachedCats || []).map(c => ({
        slug: c.slug,
        subscription_price: document.querySelector(`.cat-sub-p[data-slug="${c.slug}"]`).value,
        mock_test_price: document.querySelector(`.cat-mock-p[data-slug="${c.slug}"]`).value,
        validity_days_override: document.querySelector(`.cat-val-ov[data-slug="${c.slug}"]`).value,
      }));
      try {
        const res = await App.api("/api/admin/settings", { method: "PUT", body: JSON.stringify({ settings, categories }) });
        await App.refreshBootstrap();
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 5. DEVICE CHANGE REQUESTS & SWITCH LOGS ----
    async _renderDevicesTab() {
      const d = await App.api("/api/admin/device-requests");
      return `
      <div class="panel" style="margin-bottom:16px;">
        <h3 style="margin:0 0 10px;">📱 Device Change Requests (Single-Device Lock Workflow)</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Subscriber</th><th>Old → New Device</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${d.requests.map(r => `
              <tr>
                <td><strong>${esc(r.full_name)}</strong><br/><small>${esc(r.email)} • Used: ${r.device_changes_used}</small></td>
                <td><small>${esc(r.old_device_label || "Old")} → <strong>${esc(r.new_device_label || "New")}</strong></small></td>
                <td>${esc(r.reason || "-")}</td>
                <td><span class="badge ${r.status === "approved" ? "badge-emerald" : (r.status === "rejected" ? "badge-danger" : "badge-amber")}">${esc(r.status)}</span></td>
                <td>
                  ${r.status === "pending" ? `
                    <div style="display:flex;gap:6px;">
                      <button class="btn btn-primary btn-sm" onclick="ProsnoAdmin.resolveDevice(${r.id}, 'approve')">✓ Approve</button>
                      <button class="btn btn-danger btn-sm" onclick="ProsnoAdmin.resolveDevice(${r.id}, 'reject')">✕ Reject</button>
                    </div>` : `<small>${esc(r.admin_note || "-")}</small>`}
                </td>
              </tr>
            `).join("") || `<tr><td colspan="5" style="color:var(--ink-500);">No device-change requests yet.</td></tr>`}
          </tbody>
        </table></div>
      </div>

      <div class="panel">
        <h3 style="margin:0 0 10px;">📜 Device Switch History Logs</h3>
        ${d.switch_logs.map(l => `
          <div style="font-size:0.82rem;padding:8px;border-bottom:1px solid var(--border);">
            <strong>${esc(l.full_name)}</strong> switched from <code>${esc((l.old_device_fp || "-").slice(0, 14))}</code> → <code>${esc((l.new_device_fp || "-").slice(0, 14))}</code> at ${esc(l.switched_at)}
          </div>
        `).join("") || `<p style="font-size:0.82rem;color:var(--ink-500);">No approved device switches logged yet.</p>`}
      </div>`;
    },

    async resolveDevice(id, action) {
      try {
        const res = await App.api(`/api/admin/device-requests/${id}/resolve`, { method: "POST", body: JSON.stringify({ action }) });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 6. REFUNDS ----
    async _renderRefundsTab() {
      const d = await App.api("/api/admin/refunds");
      return `
      <div class="panel">
        <h3 style="margin:0 0 10px;">↩️ Cancellation &amp; Refund Requests (Auto Affiliate Commission Reversal)</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Student &amp; Order</th><th>Amount / Preference</th><th>Reason &amp; Policy Check</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${d.refunds.map(r => `
              <tr>
                <td><strong>${esc(r.full_name)}</strong><br/><small>${esc(r.item_title)} (${esc(r.trx_id)})</small></td>
                <td><strong>${App.formatBDT(r.net_amount)}</strong><br/><small>${esc(r.preferred_resolution)}</small></td>
                <td><strong>${esc(r.reason_type)}</strong>: ${esc(r.reason_details || "-")}<br/><small style="color:var(--brand-700);">${esc(r.eligibility_notes)}</small></td>
                <td><span class="badge ${r.status === "approved" ? "badge-emerald" : (r.status === "rejected" ? "badge-danger" : "badge-amber")}">${esc(r.status)}</span></td>
                <td>
                  ${r.status === "pending" ? `
                    <div style="display:flex;gap:6px;">
                      <button class="btn btn-primary btn-sm" onclick="ProsnoAdmin.resolveRefund(${r.id}, 'approve')">Approve</button>
                      <button class="btn btn-danger btn-sm" onclick="ProsnoAdmin.resolveRefund(${r.id}, 'reject')">Reject</button>
                    </div>` : `<small>${esc(r.admin_note || "-")}</small>`}
                </td>
              </tr>
            `).join("") || `<tr><td colspan="5" style="color:var(--ink-500);">No refund requests submitted.</td></tr>`}
          </tbody>
        </table></div>
      </div>`;
    },

    async resolveRefund(id, action) {
      try {
        const res = await App.api(`/api/admin/refunds/${id}/resolve`, { method: "POST", body: JSON.stringify({ action }) });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 7. AFFILIATES & PAYOUTS (PENDING / APPROVED / REJECTED / SUSPENDED QUEUES) ----
    async _renderAffiliatesTab() {
      const d = await App.api("/api/admin/affiliates");
      this._cachedAffiliates = d.affiliates || [];
      const counts = {
        all: this._cachedAffiliates.length,
        pending: this._cachedAffiliates.filter(a => a.status === "pending").length,
        approved: this._cachedAffiliates.filter(a => a.status === "approved").length,
        rejected: this._cachedAffiliates.filter(a => a.status === "rejected").length,
        suspended: this._cachedAffiliates.filter(a => a.status === "suspended").length,
      };
      const curFilter = this._affStatusFilter || "all";
      const rows = curFilter === "all" ? this._cachedAffiliates : this._cachedAffiliates.filter(a => a.status === curFilter);
      return `
      <div class="panel" style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <h3 style="margin:0;">🤝 Affiliate Applications, Partners &amp; Per-Affiliate Discount / Rate Overrides</h3>
            <small style="color:var(--ink-500);">Review pending applications, inspect submitted promotion channels &amp; bKash/Nagad payout info, and approve/reject with automatic Email/SMS notifications.</small>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${[
              ["all", `All (${counts.all})`],
              ["pending", `⏳ Pending Applications (${counts.pending})`],
              ["approved", `✅ Approved (${counts.approved})`],
              ["rejected", `❌ Rejected (${counts.rejected})`],
              ["suspended", `🚫 Suspended (${counts.suspended})`],
            ].map(([k, lbl]) => `
              <button class="btn ${curFilter === k ? "btn-primary" : "btn-ghost"} btn-sm"
                      onclick="ProsnoAdmin._affStatusFilter='${k}'; window.renderRoute();">${lbl}</button>
            `).join("")}
          </div>
        </div>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Applicant &amp; Promotion Details</th><th>Ref / Editable Coupon</th><th>Payout (bKash/Nagad)</th><th>Per-Affiliate Overrides</th><th>Status &amp; Actions</th></tr></thead>
          <tbody>
            ${rows.map(a => `
              <tr>
                <td>
                  <strong>${esc(a.payout_holder_name)}</strong>
                  ${a.application_ref_id ? `<code style="margin-left:4px;font-size:0.74rem;">${esc(a.application_ref_id)}</code>` : ""}
                  <br/><small>📱 ${esc(a.mobile || "-")} • 📧 ${esc(a.email || "-")} • 📍 ${esc(a.district || "-")}</small>
                  <br/><small>🔗 <a href="${esc(a.channel_url)}" target="_blank" rel="noopener" style="color:var(--brand-700);text-decoration:underline;">${esc(a.channel_url)}</a></small>
                  <div style="margin-top:4px;display:flex;gap:4px;flex-wrap:wrap;">
                    ${(a.channels || []).map(ch => `<span class="badge badge-slate" style="font-size:0.7rem;">${esc(ch)}</span>`).join("")}
                    ${(a.target_categories || []).map(tg => `<span class="badge badge-royal" style="font-size:0.7rem;">${esc(tg)}</span>`).join("")}
                  </div>
                  <small style="color:var(--ink-500);">Clicks: ${a.clicks} • Conv: ${a.conversions} • Matured: ${App.formatBDT(a.matured_sum)}</small>
                </td>
                <td>
                  <code>${esc(a.ref_code)}</code><br/>
                  <input id="af-cp-${a.id}" class="form-control" style="margin-top:4px;max-width:120px;padding:4px 8px;font-size:0.78rem;" value="${esc(a.coupon_code || "")}" placeholder="Coupon" />
                </td>
                <td>
                  <strong>${esc(a.payout_method)}</strong> <span class="badge badge-slate" style="font-size:0.7rem;">${esc(a.payout_account_type || "Personal")}</span><br/>
                  <small>${esc(a.payout_mobile)}</small>
                </td>
                <td>
                  <div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">
                    <input id="af-rate-${a.id}" type="number" step="0.5" class="form-control" style="width:76px;padding:4px 6px;font-size:0.78rem;" value="${a.commission_rate_override !== null && a.commission_rate_override !== undefined ? a.commission_rate_override : ""}" placeholder="15%" title="Commission % override" />
                    <select id="af-dt-${a.id}" class="form-control" style="width:82px;padding:4px 6px;font-size:0.78rem;">
                      <option value="">Global</option>
                      <option value="percent" ${a.buyer_discount_type_override === "percent" ? "selected" : ""}>%</option>
                      <option value="fixed" ${a.buyer_discount_type_override === "fixed" ? "selected" : ""}>BDT</option>
                    </select>
                    <input id="af-dv-${a.id}" type="number" step="1" class="form-control" style="width:72px;padding:4px 6px;font-size:0.78rem;" value="${a.buyer_discount_value_override !== null && a.buyer_discount_value_override !== undefined ? a.buyer_discount_value_override : ""}" placeholder="Disc" title="Buyer discount override" />
                  </div>
                </td>
                <td>
                  <span class="badge ${a.status === "approved" ? "badge-emerald" : (a.status === "pending" ? "badge-amber" : "badge-danger")}">${esc(a.status)}</span>
                  <div style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap;">
                    <button class="btn btn-primary btn-sm" onclick="ProsnoAdmin.updateAffiliate(${a.id}, 'approved')">Approve</button>
                    <button class="btn btn-outline btn-sm" onclick="ProsnoAdmin.updateAffiliate(${a.id}, '${esc(a.status)}')">💾 Save</button>
                    <button class="btn btn-ghost btn-sm" onclick="ProsnoAdmin.updateAffiliate(${a.id}, 'rejected')">Reject</button>
                    <button class="btn btn-danger btn-sm" onclick="ProsnoAdmin.updateAffiliate(${a.id}, 'suspended')">Suspend</button>
                  </div>
                </td>
              </tr>
            `).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--ink-500);padding:16px;">No affiliate applications in this status filter.</td></tr>`}
          </tbody>
        </table></div>
      </div>

      <div class="panel">
        <h3 style="margin:0 0 10px;">💸 Affiliate Payout Requests (bKash / Nagad TrxID)</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Partner</th><th>Amount</th><th>Method &amp; Number</th><th>Status / TrxID</th><th>Action</th></tr></thead>
          <tbody>
            ${d.payouts.map(p => `
              <tr>
                <td><strong>${esc(p.payout_holder_name)}</strong> (${esc(p.ref_code)})</td>
                <td><strong>${App.formatBDT(p.amount)}</strong></td>
                <td>${esc(p.payout_method)} — ${esc(p.payout_mobile)}</td>
                <td><span class="badge ${p.status === "paid" ? "badge-emerald" : "badge-amber"}">${esc(p.status)}</span> ${p.trx_id ? `<code>${esc(p.trx_id)}</code>` : ""}</td>
                <td>
                  ${p.status === "pending" ? `
                    <div style="display:flex;gap:6px;">
                      <input id="po-trx-${p.id}" class="form-control" placeholder="bKash/Nagad TrxID" style="max-width:150px;" />
                      <button class="btn btn-primary btn-sm" onclick="ProsnoAdmin.markPayoutPaid(${p.id})">Mark Paid</button>
                    </div>` : "✓ Completed"}
                </td>
              </tr>
            `).join("") || `<tr><td colspan="5" style="color:var(--ink-500);">No payout requests yet.</td></tr>`}
          </tbody>
        </table></div>
      </div>`;
    },

    async updateAffiliate(id, status) {
      const rateEl = document.getElementById(`af-rate-${id}`);
      const dtEl = document.getElementById(`af-dt-${id}`);
      const dvEl = document.getElementById(`af-dv-${id}`);
      const cpEl = document.getElementById(`af-cp-${id}`);
      try {
        const res = await App.api(`/api/admin/affiliates/${id}/update`, {
          method: "POST",
          body: JSON.stringify({
            status,
            coupon_code: cpEl ? cpEl.value.trim() : undefined,
            commission_rate_override: rateEl ? rateEl.value.trim() : "",
            buyer_discount_type_override: dtEl ? dtEl.value : "",
            buyer_discount_value_override: dvEl ? dvEl.value.trim() : "",
          }),
        });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    async markPayoutPaid(id) {
      const trx = document.getElementById(`po-trx-${id}`).value.trim();
      try {
        const res = await App.api(`/api/admin/affiliate-payouts/${id}/pay`, { method: "POST", body: JSON.stringify({ trx_id: trx }) });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 8. GLOBAL & PER-SLOT ADVERTISEMENTS (<AdSlot />) ----
    async _renderAdsTab() {
      const d = await App.api("/api/admin/ads");
      const g = d.global;
      return `
      <div class="panel" style="margin-bottom:16px;">
        <h3 style="margin:0 0 8px;">📢 One-Click Global Advertisement Control (All &lt;AdSlot /&gt; Slots)</h3>
        <p style="font-size:0.83rem;color:var(--ink-500);margin:0 0 12px;">Switch every ad slot globally between the animated prosnobd brand PNG, a custom sponsor banner, or ad network scripts (e.g., Google AdSense).</p>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;">
          <div class="form-group"><label class="form-label">Ad Mode</label>
            <select id="ad-g-mode" class="form-control">
              <option value="default_brand" ${g.mode === "default_brand" ? "selected" : ""}>Default Animated prosnobd PNG</option>
              <option value="custom_banner" ${g.mode === "custom_banner" ? "selected" : ""}>Custom Sponsor Banner Image + Link</option>
              <option value="ad_script" ${g.mode === "ad_script" ? "selected" : ""}>Ad Network Script (Google AdSense / HTML)</option>
            </select>
          </div>
          <div class="form-group"><label class="form-label">Banner Image URL</label><input id="ad-g-img" class="form-control" value="${esc(g.image_url)}" /></div>
          <div class="form-group"><label class="form-label">Sponsor Click URL</label><input id="ad-g-link" class="form-control" value="${esc(g.link_url)}" /></div>
          <div class="form-group"><label class="form-label">Or Upload Custom Banner Image</label><input id="ad-g-file" type="file" accept="image/*" class="form-control" /></div>
        </div>
        <div class="form-group"><label class="form-label">Ad Network Script / HTML Snippet (for Ad Script mode)</label>
          <textarea id="ad-g-script" class="form-control" rows="2" placeholder="<ins class='adsbygoogle'>...</ins>">${esc(g.script_html)}</textarea>
        </div>
        <button class="btn btn-primary" onclick="ProsnoAdmin.saveGlobalAd()">⚡ Apply to ALL Ad Slots Globally</button>
      </div>

      <div class="panel">
        <h3 style="margin:0 0 10px;">🎯 Individual Ad Slot Overrides (${d.slots.length} Slots Active)</h3>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Slot</th><th>Mode</th><th>Target Link</th><th>Quick Reset</th></tr></thead>
          <tbody>
            ${d.slots.map(sl => `
              <tr>
                <td><strong>${esc(sl.label)}</strong><br/><small><code>${esc(sl.slot_id)}</code></small></td>
                <td><span class="badge badge-emerald">${esc(sl.mode)}</span></td>
                <td><small>${esc(sl.link_url)}</small></td>
                <td><button class="btn btn-ghost btn-sm" onclick="ProsnoAdmin.resetSlot('${esc(sl.slot_id)}')">Reset to Brand PNG</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table></div>
      </div>`;
    },

    async saveGlobalAd() {
      const f = await readFileAsBase64("ad-g-file");
      try {
        const res = await App.api("/api/admin/ads", {
          method: "PUT",
          body: JSON.stringify({
            apply_globally: true,
            mode: document.getElementById("ad-g-mode").value,
            image_url: document.getElementById("ad-g-img").value.trim(),
            link_url: document.getElementById("ad-g-link").value.trim(),
            script_html: document.getElementById("ad-g-script").value,
            image_base64: f.b64, image_upload_name: f.name,
          }),
        });
        await App.refreshBootstrap();
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    async resetSlot(slotId) {
      try {
        const res = await App.api("/api/admin/ads", {
          method: "PUT",
          body: JSON.stringify({
            apply_globally: false, slot_id: slotId, mode: "default_brand",
            image_url: "/static/images/prosnobd-ad-banner.png", link_url: "/others/courses", script_html: "", is_enabled: true
          }),
        });
        await App.refreshBootstrap();
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 9. LEGAL PAGES CMS ----
    async _renderLegalTab() {
      const d = await App.api("/api/admin/legal");
      return `
      <div style="display:flex;flex-direction:column;gap:16px;">
        ${d.pages.map(p => `
          <div class="panel">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <h3 style="margin:0;">⚖️ /${esc(p.slug)} — ${esc(p.title)}</h3>
              <a href="/${esc(p.slug)}" data-link="/${esc(p.slug)}" class="btn btn-ghost btn-sm">Preview Live →</a>
            </div>
            <div class="form-group"><label class="form-label">Page Title</label><input id="lg-title-${esc(p.slug)}" class="form-control" value="${esc(p.title)}" /></div>
            <div class="form-group"><label class="form-label">HTML Content (supports {{SUPPORT_EMAIL}} &amp; {{HELPLINE_NUMBER}})</label>
              <textarea id="lg-html-${esc(p.slug)}" class="form-control" rows="8" style="font-family:monospace;font-size:0.8rem;">${esc(p.content_html)}</textarea>
            </div>
            <button class="btn btn-primary btn-sm" onclick="ProsnoAdmin.saveLegal('${esc(p.slug)}')">Save /${esc(p.slug)}</button>
          </div>
        `).join("")}
      </div>`;
    },

    async saveLegal(slug) {
      try {
        const res = await App.api(`/api/admin/legal/${slug}`, {
          method: "PUT",
          body: JSON.stringify({
            title: document.getElementById(`lg-title-${slug}`).value.trim(),
            content_html: document.getElementById(`lg-html-${slug}`).value,
          }),
        });
        App.toast(res.message, "success");
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 10. AUTOMATED NOTIFICATIONS LOG ----
    async _renderNotifsTab() {
      const d = await App.api("/api/admin/notifications");
      return `
      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <h3 style="margin:0;">🔔 Automated Email / SMS Dispatch Log</h3>
          <button class="btn btn-accent btn-sm" onclick="ProsnoAdmin.runExpiryReminders()">⏰ Run 7-Day Expiry Reminders Now</button>
        </div>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Event</th><th>Recipient</th><th>Subject &amp; Message</th><th>Time</th></tr></thead>
          <tbody>
            ${d.notifications.map(n => `
              <tr>
                <td><span class="badge badge-royal">${esc(n.event_type)}</span><br/><small>${esc(n.channel)}</small></td>
                <td><small>${esc(n.recipient)}</small></td>
                <td><strong>${esc(n.subject)}</strong><br/><small>${esc(n.message)}</small></td>
                <td><small>${esc(n.created_at.replace("T", " ").slice(0, 16))}</small></td>
              </tr>
            `).join("")}
          </tbody>
        </table></div>
      </div>`;
    },

    async runExpiryReminders() {
      try {
        const res = await App.api("/api/admin/notifications/run-expiry", { method: "POST", body: JSON.stringify({}) });
        App.toast(res.message, "success");
        window.renderRoute();
      } catch (err) { App.toast(err.message, "error"); }
    },

    // ---- 10B. CONTACT & SUPPORT INQUIRIES (MAIN ADMIN ONLY, SYNCED LIVE TO SUPABASE) ----
    async _renderInquiriesTab() {
      const d = await App.api("/api/admin/inquiries");
      const rows = d.inquiries || [];
      return `
      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <span class="badge badge-emerald">☁️ Live Supabase Sync Active</span>
            <h3 style="margin:4px 0 0;">📩 Website Contact &amp; Support Inquiries (${rows.length})</h3>
            <small style="color:var(--ink-500);">All website forms &amp; inquiries are saved directly to your connected Supabase project (<code>contact_inquiries</code> + <code>form_submissions</code>).</small>
          </div>
        </div>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Sender &amp; Contact</th><th>Category &amp; Subject</th><th>Message</th><th>Supabase</th><th>Time</th></tr></thead>
          <tbody>
            ${rows.map(r => `
              <tr>
                <td><strong>${esc(r.full_name)}</strong><br/><small>📱 ${esc(r.mobile || "-")} • 📧 ${esc(r.email || "-")}</small></td>
                <td><span class="badge badge-royal">${esc(r.category)}</span><br/><strong>${esc(r.subject)}</strong></td>
                <td style="max-width:340px;font-size:0.84rem;">${esc(r.message)}</td>
                <td><span class="badge ${r.supabase_synced ? "badge-emerald" : "badge-slate"}">${r.supabase_synced ? "✓ Synced" : "Local"}</span></td>
                <td><small>${esc((r.created_at || "").replace("T", " ").slice(0, 16))}</small></td>
              </tr>
            `).join("") || `<tr><td colspan="5" style="text-align:center;color:var(--ink-500);padding:18px;">No inquiries submitted yet.</td></tr>`}
          </tbody>
        </table></div>
      </div>`;
    },

    // ---- 11. PERMANENT STUDENTS & SUBSCRIPTION HISTORY (MAIN ADMIN ONLY) ----
    async _renderStudentsHistoryTab() {
      const d = await App.api("/api/admin/students");
      const m = d.metrics || {};
      this._cachedStudents = d.students || [];
      return `
      <div class="stat-grid" style="margin-bottom:16px;">
        <div class="stat-card">
          <div class="stat-label">Total Registered (All-Time)</div>
          <div class="stat-val">${m.total_registered || 0}</div>
          <small style="color:var(--ink-500);">Kept permanently from sign-up</small>
        </div>
        <div class="stat-card">
          <div class="stat-label">Active Subscribers</div>
          <div class="stat-val" style="color:var(--brand-700);">${m.active_subscribers || 0}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Expired (History Kept)</div>
          <div class="stat-val" style="color:#d97706;">${m.expired_subscribers || 0}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Signed Up Free Only</div>
          <div class="stat-val" style="color:#475569;">${m.free_signups || 0}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Total Lifetime Paid</div>
          <div class="stat-val" style="color:var(--brand-700);">${App.formatBDT(m.total_lifetime_paid || 0)}</div>
        </div>
      </div>

      <div class="panel">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
          <div>
            <span class="badge badge-emerald">🔐 Main Admin Only • Permanent Retention Active</span>
            <h3 style="margin:4px 0 0;">🎓 Permanent Student Directory &amp; Lifetime History</h3>
            <p style="margin:2px 0 0;font-size:0.81rem;color:var(--ink-500);">
              Every user who signs up is recorded immediately and retained permanently — including free sign-ups and users whose subscription period has ended.
            </p>
          </div>
          <button class="btn btn-outline btn-sm" onclick="ProsnoAdmin.exportStudentsCsv()">⬇️ Export CSV</button>
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <input id="stu-search" class="form-control" style="flex:1;min-width:220px;"
                 placeholder="🔍 Search by name, mobile, email, institution, or address..."
                 oninput="ProsnoAdmin.filterAdminStudents()" />
          <select id="stu-filter" class="form-control" style="max-width:240px;" onchange="ProsnoAdmin.filterAdminStudents()">
            <option value="all">All Registered Users (${this._cachedStudents.length})</option>
            <option value="active_subscriber">✓ Active Subscribers (${m.active_subscribers || 0})</option>
            <option value="expired_subscriber">⏱️ Expired Subscribers (${m.expired_subscribers || 0})</option>
            <option value="signed_up_free">👤 Signed Up Free Only (${m.free_signups || 0})</option>
          </select>
        </div>

        <div class="table-wrap"><table class="data-table">
          <thead>
            <tr>
              <th>Student &amp; Contact</th>
              <th>Category / Institution / Address</th>
              <th>Signed Up</th>
              <th>Lifecycle Status</th>
              <th>Subscriptions &amp; Lifetime Paid</th>
              <th>History</th>
            </tr>
          </thead>
          <tbody id="stu-table-body">
            ${this._renderStudentsTableRows(this._cachedStudents)}
          </tbody>
        </table></div>
      </div>`;
    },

    _renderStudentsTableRows(rows) {
      if (!rows || !rows.length) {
        return `<tr><td colspan="6" style="color:var(--ink-500);text-align:center;padding:18px;">No matching students found.</td></tr>`;
      }
      return rows.map(s => {
        const badge = s.lifecycle_status === "active_subscriber"
          ? `<span class="badge badge-emerald">✓ Active Subscriber</span>`
          : (s.lifecycle_status === "expired_subscriber"
              ? `<span class="badge badge-amber">⏱️ Expired (History Kept)</span>`
              : `<span class="badge badge-slate">👤 Signed Up (Free)</span>`);
        const latest = s.latest_subscription
          ? `<small style="color:var(--ink-500);display:block;margin-top:2px;">Latest: ${esc(s.latest_subscription.item_title)} (${esc((s.latest_subscription.expires_at || "").slice(0, 10))})</small>`
          : "";
        return `
        <tr>
          <td>
            <strong>${esc(s.full_name)}</strong> <small style="color:var(--ink-400);">#${s.id}</small><br/>
            <small>📱 ${esc(s.mobile || "-")} &nbsp;•&nbsp; 📧 ${esc(s.email || "-")}</small>
          </td>
          <td>
            <span class="badge badge-royal">${esc(s.academic_category || "General")}</span><br/>
            <small>${esc(s.institution_name || "-")} • ${esc(s.address || s.district || "-")}</small>
          </td>
          <td><small>${esc((s.created_at || "").replace("T", " ").slice(0, 16))}</small></td>
          <td>${badge}${latest}</td>
          <td>
            <strong>${App.formatBDT(s.total_paid || 0)}</strong><br/>
            <small>Active: ${s.active_subs_count} • Expired: ${s.expired_subs_count} • Courses: ${s.courses_count} • Mocks: ${s.mock_attempts_count}</small>
          </td>
          <td>
            <button class="btn btn-primary btn-sm" onclick="ProsnoAdmin.openStudentHistoryModal(${s.id})">📜 Full History</button>
          </td>
        </tr>`;
      }).join("");
    },

    filterAdminStudents() {
      const q = (document.getElementById("stu-search")?.value || "").trim().toLowerCase();
      const status = document.getElementById("stu-filter")?.value || "all";
      const list = (this._cachedStudents || []).filter(s => {
        if (status !== "all" && s.lifecycle_status !== status) return false;
        if (!q) return true;
        const hay = `${s.full_name || ""} ${s.mobile || ""} ${s.email || ""} ${s.institution_name || ""} ${s.address || ""} ${s.district || ""} ${s.academic_category || ""}`.toLowerCase();
        return hay.includes(q);
      });
      const tbody = document.getElementById("stu-table-body");
      if (tbody) tbody.innerHTML = this._renderStudentsTableRows(list);
    },

    exportStudentsCsv() {
      const list = this._cachedStudents || [];
      if (!list.length) return App.toast("No students to export.", "info");
      const headers = ["ID", "Full Name", "Mobile", "Email", "Category", "Institution", "Address", "Signed Up", "Lifecycle Status", "Active Subs", "Expired Subs", "Total Paid (BDT)"];
      const csvEsc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
      const lines = [headers.join(",")];
      list.forEach(s => {
        lines.push([
          s.id, s.full_name, s.mobile, s.email, s.academic_category || "", s.institution_name || "",
          s.address || s.district || "", s.created_at || "", s.lifecycle_status,
          s.active_subs_count, s.expired_subs_count, s.total_paid || 0
        ].map(csvEsc).join(","));
      });
      const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `prosnobd-students-history-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      App.toast("Exported complete permanent student history CSV.", "success");
    },

    async openStudentHistoryModal(userId) {
      try {
        const d = await App.api(`/api/admin/students/${userId}/history`);
        const u = d.student;
        const subs = d.subscriptions || [];
        const pays = d.payments || [];
        const enrs = d.enrollments || [];
        const mocks = d.mock_attempts || [];
        const timeline = d.timeline || [];

        const eventIcon = (t) => {
          if (t === "signup") return "🆕";
          if (t === "subscription_started") return "🎫";
          if (t === "course_enrolled") return "💻";
          if (t === "subscription_expired") return "⏱️";
          if (t === "refund_approved") return "↩️";
          return "📌";
        };

        document.getElementById("modal-root").innerHTML = `
        <div class="modal-backdrop">
          <div class="modal-box" style="max-width:860px;max-height:88vh;overflow-y:auto;">
            <button class="modal-close" onclick="document.getElementById('modal-root').innerHTML=''">✕</button>
            <span class="badge badge-emerald">📜 Permanent Lifetime Record • Student #${u.id}</span>
            <h2 style="margin:6px 0 4px;">${esc(u.full_name)}</h2>
            <div style="font-size:0.84rem;color:var(--ink-600);margin-bottom:14px;">
              📱 ${esc(u.mobile || "-")} &nbsp;•&nbsp; 📧 ${esc(u.email || "-")} &nbsp;•&nbsp;
              🎓 ${esc(u.academic_category || "General")} &nbsp;•&nbsp;
              🏫 ${esc(u.institution_name || "-")} &nbsp;•&nbsp;
              📍 ${esc(u.address || u.district || "-")}<br/>
              🗓️ Signed Up: <strong>${esc((u.created_at || "").replace("T", " ").slice(0, 19))}</strong> &nbsp;•&nbsp;
              💻 Bound Device: <code>${esc(u.bound_device_label || "Not bound yet")}</code> (Switches used: ${u.device_changes_used || 0})
            </div>

            <h4 style="margin:14px 0 8px;">🎫 All Subscriptions — Active &amp; Expired (${subs.length})</h4>
            ${subs.length ? `
              <div class="table-wrap" style="margin-bottom:14px;"><table class="data-table">
                <thead><tr><th>Package</th><th>Type</th><th>Status</th><th>Started</th><th>Ended / Expires</th></tr></thead>
                <tbody>
                  ${subs.map(s => `
                    <tr>
                      <td><strong>${esc(s.item_title)}</strong></td>
                      <td>${esc(s.item_type)}</td>
                      <td><span class="badge ${s.status === "active" ? "badge-emerald" : (s.status === "expired" ? "badge-amber" : "badge-danger")}">${esc(s.status.toUpperCase())}</span></td>
                      <td><small>${esc((s.started_at || "").slice(0, 10))}</small></td>
                      <td><small>${esc((s.expires_at || "").slice(0, 10))}</small></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table></div>
            ` : `<p style="font-size:0.82rem;color:var(--ink-500);margin:0 0 12px;">No subscriptions purchased yet (Free Sign-Up record preserved).</p>`}

            <h4 style="margin:14px 0 8px;">💳 Payment &amp; Transaction History (${pays.length})</h4>
            ${pays.length ? `
              <div class="table-wrap" style="margin-bottom:14px;"><table class="data-table">
                <thead><tr><th>TrxID</th><th>Item</th><th>Net Paid</th><th>Gateway</th><th>Status</th><th>Date</th></tr></thead>
                <tbody>
                  ${pays.map(p => `
                    <tr>
                      <td><code>${esc(p.trx_id)}</code></td>
                      <td>${esc(p.item_title)}</td>
                      <td><strong>${App.formatBDT(p.net_amount)}</strong></td>
                      <td>${esc(p.gateway)}</td>
                      <td><span class="badge ${p.status === "paid" ? "badge-emerald" : "badge-danger"}">${esc(p.status)}</span></td>
                      <td><small>${esc((p.created_at || "").slice(0, 10))}</small></td>
                    </tr>
                  `).join("")}
                </tbody>
              </table></div>
            ` : `<p style="font-size:0.82rem;color:var(--ink-500);margin:0 0 12px;">No payments yet.</p>`}

            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin-bottom:14px;">
              <div style="border:1px solid var(--border);border-radius:10px;padding:10px;">
                <h4 style="margin:0 0 6px;">💻 Courses (${enrs.length})</h4>
                ${enrs.length ? enrs.map(e => `
                  <div style="font-size:0.81rem;padding:4px 0;border-bottom:1px solid var(--border);">
                    <strong>${esc(e.course_title)}</strong> — ${esc(e.status)} ${e.certificate_earned ? "🏆 Cert" : ""}
                  </div>
                `).join("") : `<small style="color:var(--ink-500);">No courses enrolled.</small>`}
              </div>
              <div style="border:1px solid var(--border);border-radius:10px;padding:10px;">
                <h4 style="margin:0 0 6px;">🏆 Mock Test Attempts (${mocks.length})</h4>
                ${mocks.length ? mocks.map(a => `
                  <div style="font-size:0.81rem;padding:4px 0;border-bottom:1px solid var(--border);">
                    <strong>${esc(a.mock_title)}</strong> — ${a.score}/${a.total_marks} (Rank #${a.merit_rank})
                  </div>
                `).join("") : `<small style="color:var(--ink-500);">No mock tests taken.</small>`}
              </div>
            </div>

            <h4 style="margin:14px 0 8px;">🕒 Chronological Lifetime Activity Log (${timeline.length})</h4>
            <div style="border:1px solid var(--border);border-radius:10px;padding:8px 12px;background:#f8fafc;">
              ${timeline.length ? timeline.map(t => `
                <div style="padding:7px 0;border-bottom:1px solid #e2e8f0;font-size:0.82rem;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;">
                  <div><strong>${eventIcon(t.event_type)} [${esc(t.event_type)}]</strong> ${esc(t.summary)}</div>
                  <small style="color:var(--ink-500);">${esc((t.created_at || "").replace("T", " ").slice(0, 19))}</small>
                </div>
              `).join("") : `<small style="color:var(--ink-500);">No timeline logs recorded.</small>`}
            </div>
          </div>
        </div>`;
      } catch (err) {
        App.toast(err.message, "error");
      }
    },
  };
})();
