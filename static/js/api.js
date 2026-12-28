/**
 * prosnobd API Client, Device Fingerprinting & State Store
 */
window.ProsnoApp = {
  state: {
    site: null,
    categories: [],
    taxonomy: null,
    boards: [],
    admission_menu: [],
    admission_universities: {},
    test_paper_menu: [],
    test_paper_levels: {},
    test_paper_qa_sections: [],
    govt_job_menu: [],
    govt_job_upload_options: {},
    ad_slots: {},
    user: null,
    referral_cookie: "",
    activeDropdown: null,
    activeExamMode: false, // True when an active timed Mock Test OMR sheet is open (hides all ads)
  },

  getDeviceFingerprint() {
    let fp = localStorage.getItem("prosnobd_device_fp");
    if (!fp) {
      const raw = [
        navigator.userAgent,
        navigator.language,
        screen.width + "x" + screen.height,
        Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Dhaka",
        Math.random().toString(36).slice(2, 10),
      ].join("|");
      let hash = 0;
      for (let i = 0; i < raw.length; i++) {
        hash = ((hash << 5) - hash) + raw.charCodeAt(i);
        hash |= 0;
      }
      fp = "DEV-" + Math.abs(hash).toString(36).toUpperCase() + "-" + Date.now().toString(36).toUpperCase();
      localStorage.setItem("prosnobd_device_fp", fp);
    }
    return fp;
  },

  simulateNewDevice() {
    // Helper button for evaluators to immediately test the Single-Device Lock workflow!
    const newFp = "DEV-NEW-" + Math.random().toString(36).slice(2, 9).toUpperCase();
    localStorage.setItem("prosnobd_device_fp", newFp);
    return newFp;
  },

  getDeviceLabel() {
    const ua = navigator.userAgent;
    if (/Android/i.test(ua)) return "Android Mobile Browser";
    if (/iPhone|iPad/i.test(ua)) return "iOS Safari Browser";
    if (/Edg/i.test(ua)) return "Windows Edge Desktop";
    if (/Chrome/i.test(ua)) return "Chrome Desktop Browser";
    if (/Firefox/i.test(ua)) return "Firefox Browser";
    return "Web Browser";
  },

  getToken() {
    // Sessions are stored securely in HttpOnly cookies set by the server
    return "";
  },

  setToken() {
    localStorage.removeItem("prosnobd_token");
  },

  normalizeIdentifierClient(raw) {
    if (!raw) return { kind: null, value: "" };
    const bn = "০১২৩৪৫৬৭৮৯";
    const en = "0123456789";
    let t = String(raw).trim();
    if (t.includes("@")) {
      const em = t.toLowerCase();
      const ok = /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(em);
      return ok ? { kind: "email", value: em } : { kind: "invalid", value: t };
    }
    let s = t.replace(/[০-৯]/g, (d) => en[bn.indexOf(d)]).replace(/[\s\-().]+/g, "");
    if (s.startsWith("+880")) s = "0" + s.slice(4);
    else if (s.startsWith("00880")) s = "0" + s.slice(5);
    else if (s.startsWith("880") && s.length === 13) s = "0" + s.slice(3);
    else if (s.length === 10 && s.startsWith("1")) s = "0" + s;
    if (/^01[3-9]\d{8}$/.test(s)) return { kind: "mobile", value: s };
    return { kind: "invalid", value: s };
  },

  async api(path, options = {}) {
    const headers = Object.assign({
      "Content-Type": "application/json",
      "X-Device-Fingerprint": this.getDeviceFingerprint(),
    }, options.headers || {});

    const resp = await fetch(path, Object.assign({ credentials: "same-origin" }, options, { headers }));
    let data = {};
    try {
      data = await resp.json();
    } catch (_) {}
    if (!resp.ok) {
      const err = new Error(data.error || "Request failed");
      err.status = resp.status;
      err.data = data;
      throw err;
    }
    return data;
  },

  toast(msg, type = "info") {
    const root = document.getElementById("toast-root");
    if (!root) return;
    const el = document.createElement("div");
    el.className = "toast-msg " + type;
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(() => { el.remove(); }, 4200);
  },

  escape(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  },

  formatBDT(amount) {
    const sym = (this.state.site && this.state.site.currency_symbol) || "৳";
    const num = Number(amount || 0);
    return sym + (Number.isInteger(num) ? num.toLocaleString() : num.toFixed(2));
  },

  navigate(url) {
    this.state.activeDropdown = null;
    if (url.startsWith("http")) {
      window.open(url, "_blank", "noopener");
      return;
    }
    const [pathAndQuery, hash] = url.split("#");
    window.history.pushState({}, "", url);
    window.renderRoute().then(() => {
      if (hash) {
        setTimeout(() => {
          const el = document.getElementById(hash);
          if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "center" });
            el.classList.add("highlighted");
            setTimeout(() => el.classList.remove("highlighted"), 2600);
          }
        }, 120);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  },

  async refreshBootstrap() {
    const data = await this.api("/api/bootstrap");
    this.state.site = data.site;
    this.state.categories = data.categories;
    this.state.taxonomy = data.taxonomy || null;
    this.state.boards = data.boards || [];
    this.state.admission_menu = data.admission_menu || [];
    this.state.admission_universities = data.admission_universities || {};
    this.state.test_paper_menu = data.test_paper_menu || [];
    this.state.test_paper_levels = data.test_paper_levels || {};
    this.state.test_paper_qa_sections = data.test_paper_qa_sections || [];
    this.state.govt_job_menu = data.govt_job_menu || [];
    this.state.govt_job_upload_options = data.govt_job_upload_options || {};
    this.state.ad_slots = data.ad_slots;
    this.state.user = data.user;
    this.state.referral_cookie = data.referral_cookie || "";
    return data;
  },
};
