"use strict";
/**
 * posnobd (www.posnobd.com) — Full-Stack Node.js Web Application Server
 * - Server-Side Rendered dynamic SEO & Open Graph metadata for every route
 * - Complete REST API for Students, Affiliates, Editors, and Admins
 * - Zero-download HMAC-signed PDF & private Video streaming (protected_pdfs never exposed publicly)
 * - Single-device lock enforcement & Admin device-change approval workflow
 */
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const {
  DEFAULT_HOST,
  DEFAULT_PORT,
  PROTECTED_VIDEO_DIR,
  STATIC_DIR,
  UPLOAD_DIR,
} = require("./config");
const { ensureAllAssets } = require("./assets_gen");
const { createDatabaseBackup, getConn, initDb } = require("./db");
const { nowBstParts, nowUtcIso } = require("./security");
const {
  getSettings,
  matureEligibleCommissions,
  runExpiryReminders,
  syncExpiredSubscriptions,
} = require("./services");
const { buildSeoMeta, renderSpaShell } = require("./ssr_and_svg");
const { handleApiGet, handleApiPost } = require("./routes_api");
const { handleAdminDelete, handleAdminPut } = require("./routes_admin");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".svg": "image/svg+xml; charset=utf-8",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".txt": "text/plain; charset=utf-8",
};

const MAX_BODY_BYTES = 115 * 1024 * 1024;

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of String(cookieHeader).split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    let v = part.slice(idx + 1).trim();
    if (v.startsWith('"') && v.endsWith('"')) v = v.slice(1, -1);
    try {
      out[k] = decodeURIComponent(v);
    } catch (_) {
      out[k] = v;
    }
  }
  return out;
}

function readJsonBody(req) {
  return new Promise((resolve) => {
    const cl = Number(req.headers["content-length"] || 0);
    if (cl > MAX_BODY_BYTES) return resolve({});
    const chunks = [];
    let total = 0;
    let exceeded = false;
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        exceeded = true;
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      if (exceeded || !chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString("utf8")));
      } catch (_) {
        resolve({});
      }
    });
    req.on("error", () => resolve({}));
  });
}

function createRequestContext(req, res) {
  const cookies = parseCookies(req.headers.cookie || "");
  const clientIp =
    String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
    req.socket?.remoteAddress ||
    "127.0.0.1";

  function sendBytes(status, data, contentType, extraHeaders = null) {
    const buf = Buffer.isBuffer(data) ? data : Buffer.from(String(data || ""), "utf8");
    const hdrs = {
      "Content-Type": contentType,
      "Content-Length": String(buf.length),
      "X-Content-Type-Options": "nosniff",
    };
    if (extraHeaders) {
      for (const [k, v] of Object.entries(extraHeaders)) {
        hdrs[k] = v;
      }
    }
    res.writeHead(status, hdrs);
    res.end(buf);
  }

  function sendJson(status, payload, extraHeaders = null) {
    const raw = Buffer.from(JSON.stringify(payload), "utf8");
    const hdrs = Object.assign({ "Cache-Control": "no-store" }, extraHeaders || {});
    sendBytes(status, raw, "application/json; charset=utf-8", hdrs);
  }

  function getDeviceFp() {
    return String(req.headers["x-device-fingerprint"] || "").trim().slice(0, 120);
  }

  function getSessionToken() {
    const auth = String(req.headers.authorization || "");
    if (auth.startsWith("Bearer ")) return auth.slice(7).trim();
    return cookies.posnobd_session || "";
  }

  function getCurrentUser(conn) {
    const token = getSessionToken();
    if (!token) return [null, null];
    const row = conn.get(
      `SELECT s.token, s.device_fp, s.device_label, s.is_active,
              u.id, u.full_name, u.email, u.mobile, u.role, u.district,
              u.address, u.institution_name, u.academic_category, u.bound_device_fp, u.bound_device_label,
              u.device_changes_used, u.voucher_balance, u.created_at
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.is_active = 1 AND COALESCE(u.is_active, 1) = 1`,
      token
    );
    if (!row) return [null, null];
    conn.run("UPDATE sessions SET last_seen_at = ? WHERE token = ?", nowUtcIso(), token);
    return [row, token];
  }

  function checkDeviceLockForUser(conn, user, reqFp) {
    if (!user || user.role === "admin" || user.role === "editor") return [true, null];
    const hasPaidSub = conn.get(
      "SELECT id FROM subscriptions WHERE user_id = ? AND status = 'active' AND expires_at > ? LIMIT 1",
      user.id,
      nowUtcIso()
    );
    if (hasPaidSub && user.bound_device_fp && reqFp && user.bound_device_fp !== reqFp) {
      return [
        false,
        "This subscription is locked to another device. Submit a device-change request to continue.",
      ];
    }
    return [true, null];
  }

  function serveStaticFile(baseDir, relPath) {
    let decoded;
    try {
      decoded = decodeURIComponent(relPath);
    } catch (_) {
      decoded = relPath;
    }
    const safeRel = path.normalize(decoded).replace(/^[\\/]+/, "");
    const low = safeRel.toLowerCase();
    if (
      safeRel.startsWith("..") ||
      low.includes("protected_pdfs") ||
      low.includes("protected_videos") ||
      low.endsWith(".pdf") ||
      low.endsWith(".mp4") ||
      low.endsWith(".webm") ||
      low.endsWith(".mov") ||
      low.endsWith(".mkv")
    ) {
      return sendJson(403, { error: "Direct protected media access is strictly forbidden." });
    }
    const absBase = path.resolve(baseDir);
    const fullPath = path.resolve(absBase, safeRel);
    if (!fullPath.startsWith(absBase) || !fs.existsSync(fullPath) || !fs.statSync(fullPath).isFile()) {
      return sendBytes(404, "Not Found", "text/plain; charset=utf-8");
    }
    const ext = path.extname(fullPath).toLowerCase();
    const ctype = MIME_TYPES[ext] || "application/octet-stream";
    const data = fs.readFileSync(fullPath);
    sendBytes(200, data, ctype, { "Cache-Control": "public, max-age=3600" });
  }

  return {
    req,
    res,
    cookies,
    clientIp,
    sendBytes,
    sendJson,
    getDeviceFp,
    getSessionToken,
    getCurrentUser,
    checkDeviceLockForUser,
    serveStaticFile,
  };
}

let _initialized = false;

function ensureInitialized() {
  if (_initialized) return;
  fs.mkdirSync(PROTECTED_VIDEO_DIR, { recursive: true });
  ensureAllAssets();
  initDb();
  _initialized = true;
}

function createServer() {
  return http.createServer(async (req, res) => {
    ensureInitialized();
    const ctx = createRequestContext(req, res);
    let urlObj;
    try {
      urlObj = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);
    } catch (_) {
      return ctx.sendJson(400, { error: "Invalid URL" });
    }
    const reqPath = urlObj.pathname;
    const qs = {};
    for (const [k, v] of urlObj.searchParams.entries()) {
      if (!qs[k]) qs[k] = [];
      qs[k].push(v);
    }

    try {
      if (req.method === "GET") {
        const rawLow = String(req.url || "").toLowerCase();
        const pathLow = reqPath.toLowerCase();
        if (
          !pathLow.startsWith("/api/") &&
          (rawLow.includes("..") ||
            pathLow.includes("protected_pdfs") ||
            pathLow.includes("protected_videos") ||
            pathLow.endsWith(".pdf") ||
            pathLow.endsWith(".mp4") ||
            pathLow.endsWith(".webm") ||
            pathLow.endsWith(".mov") ||
            pathLow.endsWith(".mkv"))
        ) {
          return ctx.sendJson(403, { error: "Direct protected media access is strictly forbidden." });
        }
        if (reqPath.startsWith("/static/")) {
          return ctx.serveStaticFile(STATIC_DIR, reqPath.slice("/static/".length));
        }
        if (reqPath.startsWith("/uploads/")) {
          return ctx.serveStaticFile(UPLOAD_DIR, reqPath.slice("/uploads/".length));
        }
        if (reqPath.startsWith("/api/")) {
          const conn = getConn();
          try {
            const [user] = ctx.getCurrentUser(conn);
            matureEligibleCommissions(conn);
            await handleApiGet(ctx, conn, user, reqPath, qs);
          } finally {
            conn.close();
          }
          return;
        }

        // SSR SPA shell + Referral cookie tracking (?ref=CODE)
        const extraHeaders = {};
        const refParam = ((qs.ref && qs.ref[0]) || "").trim().toUpperCase();
        const conn = getConn();
        try {
          if (refParam) {
            const aff = conn.get(
              "SELECT id, ref_code FROM affiliates WHERE UPPER(ref_code) = ? AND status = 'approved'",
              refParam
            );
            if (aff) {
              conn.run("UPDATE affiliates SET clicks = clicks + 1 WHERE id = ?", aff.id);
              const settings = getSettings(conn);
              const cookieDays = Number(settings.affiliate_cookie_days || 30);
              const maxAge = cookieDays * 86400;
              extraHeaders["Set-Cookie"] = `posnobd_ref=${aff.ref_code}; Path=/; Max-Age=${maxAge}; SameSite=Lax`;
            }
          }
          const meta = buildSeoMeta(conn, reqPath);
          if (reqPath.startsWith("/admin")) {
            extraHeaders["X-Robots-Tag"] = "noindex, nofollow, noarchive";
            extraHeaders["Cache-Control"] = "no-store";
          }
          const body = renderSpaShell(meta);
          ctx.sendBytes(200, body, "text/html; charset=utf-8", extraHeaders);
        } finally {
          conn.close();
        }
        return;
      }

      if (req.method === "POST") {
        if (!reqPath.startsWith("/api/")) return ctx.sendJson(404, { error: "Endpoint not found" });
        const body = await readJsonBody(req);
        const conn = getConn();
        try {
          const [user, token] = ctx.getCurrentUser(conn);
          await handleApiPost(ctx, conn, user, token, reqPath, body);
        } finally {
          conn.close();
        }
        return;
      }

      if (req.method === "PUT") {
        if (!reqPath.startsWith("/api/")) return ctx.sendJson(404, { error: "Endpoint not found" });
        const body = await readJsonBody(req);
        const conn = getConn();
        try {
          const [user] = ctx.getCurrentUser(conn);
          if (!user || (user.role !== "admin" && user.role !== "editor")) {
            return ctx.sendJson(403, { error: "Admin or Editor access required." });
          }
          handleAdminPut(ctx, conn, user, reqPath, body);
        } finally {
          conn.close();
        }
        return;
      }

      if (req.method === "DELETE") {
        if (!reqPath.startsWith("/api/")) return ctx.sendJson(404, { error: "Endpoint not found" });
        const conn = getConn();
        try {
          const [user] = ctx.getCurrentUser(conn);
          if (!user || (user.role !== "admin" && user.role !== "editor")) {
            return ctx.sendJson(403, { error: "Admin or Editor access required." });
          }
          handleAdminDelete(ctx, conn, user, reqPath);
        } finally {
          conn.close();
        }
        return;
      }

      ctx.sendJson(405, { error: "Method not allowed" });
    } catch (err) {
      console.error("[posnobd server error]", req.method, reqPath, err);
      if (!res.headersSent) {
        ctx.sendJson(500, { error: "Internal server error" });
      }
    }
  });
}

function runBackgroundMaintenance() {
  try {
    const conn = getConn();
    let needBk = true;
    try {
      syncExpiredSubscriptions(conn);
      matureEligibleCommissions(conn);
      runExpiryReminders(conn);
      const settings = getSettings(conn);
      const intervalHrs = Math.max(1, Number(settings.auto_backup_interval_hours || 24));
      const lastBk = conn.get("SELECT created_at FROM backups ORDER BY id DESC LIMIT 1");
      if (lastBk && lastBk.created_at) {
        const diffSec = (Date.now() - Date.parse(lastBk.created_at)) / 1000;
        if (diffSec < intervalHrs * 3600) needBk = false;
      }
    } finally {
      conn.close();
    }
    if (needBk) {
      createDatabaseBackup("scheduled", "auto-scheduler");
    }
  } catch (_) {}
}

function startServer() {
  const port = process.env.PORT || 3000;
  const server = createServer();
  const onListening = () => {
    const bst = nowBstParts();
    console.log(`Server running on port ${port} (BST: ${bst.dateStr} ${bst.timeStr})`);
  };

  // Call listen() immediately (critical for Hostinger 3-second startup check)
  if (process.env.HOST) {
    server.listen(port, process.env.HOST, onListening);
  } else {
    server.listen(port, onListening);
  }

  // Initialize assets & DB right after binding, and schedule periodic maintenance
  setImmediate(() => {
    try {
      ensureInitialized();
    } catch (err) {
      console.error("[posnobd init error]", err);
    }
  });
  const initMaint = setTimeout(runBackgroundMaintenance, 10000);
  if (typeof initMaint.unref === "function") initMaint.unref();
  const timer = setInterval(runBackgroundMaintenance, 3600 * 1000);
  if (typeof timer.unref === "function") timer.unref();

  const shutdown = () => server.close(() => process.exit(0));
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  return server;
}

// Start directly without `if (require.main === module)` so Hostinger / Passenger loaders bind immediately
const appServer = (process.env.POSNOBD_NO_AUTOSTART === "1" || process.env.PROSNOBD_NO_AUTOSTART === "1") ? null : startServer();

module.exports = { createServer, ensureInitialized, runBackgroundMaintenance, server: appServer };
