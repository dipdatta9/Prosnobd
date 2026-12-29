"use strict";
/**
 * Security helpers for prosnobd (Node.js):
 * - PBKDF2-HMAC-SHA256 password hashing (120,000 iterations, compatible with existing DB hashes)
 * - Cryptographically secure session tokens & 6-digit OTPs
 * - HMAC-SHA256 short-lived PDF & Video streaming tokens
 * - Smart Bangladeshi phone normalization (013-019, +880/880/00880, Bangla digits ০-৯)
 * - Sliding-window brute-force rate limiter
 * - Bangladesh Standard Time (BST / UTC+6) helpers
 */
const crypto = require("node:crypto");
const { APP_SECRET } = require("./config");

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const EMAIL_RE = /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/;
const BD_PHONE_RE = /^01[3-9]\d{8}$/;
const HTML_TAG_RE = /<[^>]+>/g;

function translateBanglaDigits(text) {
  return String(text || "").replace(/[০-৯]/g, (ch) => String(BN_DIGITS.indexOf(ch)));
}

function normalizeBdPhone(raw) {
  if (!raw) return null;
  let s = translateBanglaDigits(raw).trim().replace(/[\s\-().]+/g, "");
  if (s.startsWith("+880")) s = "0" + s.slice(4);
  else if (s.startsWith("00880")) s = "0" + s.slice(5);
  else if (s.startsWith("880") && s.length === 13) s = "0" + s.slice(3);
  else if (s.length === 10 && s.startsWith("1")) s = "0" + s;
  return BD_PHONE_RE.test(s) ? s : null;
}

function normalizeEmail(raw) {
  if (!raw) return null;
  const s = String(raw).trim().toLowerCase();
  return s.length <= 120 && EMAIL_RE.test(s) ? s : null;
}

function detectAndNormalizeIdentifier(raw) {
  if (!raw) return [null, null];
  const trimmed = String(raw).trim();
  if (trimmed.includes("@")) {
    const em = normalizeEmail(trimmed);
    return em ? ["email", em] : [null, null];
  }
  const ph = normalizeBdPhone(trimmed);
  return ph ? ["mobile", ph] : [null, null];
}

function sanitizeText(raw, maxLen = 150) {
  return String(raw == null ? "" : raw)
    .replace(HTML_TAG_RE, "")
    .replace(/[\x00-\x1f\x7f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

class BruteForceRateLimiter {
  constructor() {
    this._attempts = new Map();
  }

  _prune(key, windowSeconds, nowSec) {
    const cutoff = nowSec - windowSeconds;
    const arr = (this._attempts.get(key) || []).filter((t) => t > cutoff);
    if (arr.length) this._attempts.set(key, arr);
    else this._attempts.delete(key);
    return arr;
  }

  check(key, maxAttempts, windowSeconds) {
    const nowSec = Date.now() / 1000;
    const arr = this._prune(key, windowSeconds, nowSec);
    if (arr.length >= maxAttempts) {
      const retryAfter = Math.max(1, Math.floor(windowSeconds - (nowSec - arr[0])));
      return [false, retryAfter];
    }
    return [true, 0];
  }

  recordFailure(key, windowSeconds) {
    const nowSec = Date.now() / 1000;
    const arr = this._prune(key, windowSeconds, nowSec);
    arr.push(nowSec);
    this._attempts.set(key, arr);
  }

  clear(key) {
    this._attempts.delete(key);
  }
}

const RATE_LIMITER = new BruteForceRateLimiter();

function nowUtcIso(offsetMs = 0) {
  return new Date(Date.now() + offsetMs).toISOString().replace(/\.\d{3}Z$/, "Z");
}

function nowBstParts() {
  const bstMs = Date.now() + 6 * 3600 * 1000;
  const d = new Date(bstMs);
  const pad = (n) => String(n).padStart(2, "0");
  const yr = d.getUTCFullYear();
  const mo = pad(d.getUTCMonth() + 1);
  const dy = pad(d.getUTCDate());
  const hr24 = d.getUTCHours();
  const mn = pad(d.getUTCMinutes());
  const sc = pad(d.getUTCSeconds());
  const ampm = hr24 >= 12 ? "PM" : "AM";
  const hr12 = pad(hr24 % 12 || 12);
  return {
    dateStr: `${yr}-${mo}-${dy}`,
    compactDate: `${yr}${mo}${dy}`,
    shortTs: `${String(yr).slice(-2)}${mo}${dy}${pad(hr24)}${mn}`,
    backupTs: `${yr}${mo}${dy}_${pad(hr24)}${mn}${sc}_BST`,
    timeStr: `${hr12}:${mn} ${ampm} BST`,
    secondsSinceMidnight: hr24 * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds(),
  };
}

function bstDayIndex() {
  const bstEpochSeconds = Math.floor(Date.now() / 1000) + 6 * 3600;
  return Math.floor(bstEpochSeconds / 86400);
}

function hashPassword(password, salt = null) {
  const useSalt = salt || crypto.randomBytes(16).toString("hex");
  const dk = crypto.pbkdf2Sync(String(password), useSalt, 120000, 32, "sha256").toString("hex");
  return `pbkdf2_sha256$${useSalt}$${dk}`;
}

function verifyPassword(password, storedHash) {
  try {
    const parts = String(storedHash || "").split("$");
    if (parts.length !== 3 || parts[0] !== "pbkdf2_sha256") return false;
    const [, salt, expected] = parts;
    const dk = crypto.pbkdf2Sync(String(password), salt, 120000, 32, "sha256").toString("hex");
    const a = Buffer.from(dk, "hex");
    const b = Buffer.from(expected, "hex");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  } catch (_) {
    return false;
  }
}

function generateToken(byteLength = 32) {
  return crypto.randomBytes(byteLength).toString("base64url");
}

function generateOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

function generateTrxId(prefix = "PBD") {
  const p = nowBstParts();
  const rnd = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `${prefix}${p.shortTs}${rnd}`;
}

function signStreamToken(payload, ttlSeconds = 180) {
  const data = Object.assign({}, payload, { exp: Math.floor(Date.now() / 1000) + ttlSeconds });
  const sorted = {};
  for (const k of Object.keys(data).sort()) sorted[k] = data[k];
  const b64 = Buffer.from(JSON.stringify(sorted), "utf8").toString("base64url");
  const sig = crypto.createHmac("sha256", APP_SECRET).update(b64).digest("hex");
  return `${b64}.${sig}`;
}

function verifyStreamToken(token) {
  try {
    const idx = String(token || "").lastIndexOf(".");
    if (idx <= 0) return null;
    const b64 = token.slice(0, idx);
    const sig = token.slice(idx + 1);
    const expected = crypto.createHmac("sha256", APP_SECRET).update(b64).digest("hex");
    const a = Buffer.from(sig, "utf8");
    const b = Buffer.from(expected, "utf8");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(Buffer.from(b64, "base64url").toString("utf8"));
    if (Number(payload.exp || 0) < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch (_) {
    return null;
  }
}

module.exports = {
  translateBanglaDigits,
  normalizeBdPhone,
  normalizeEmail,
  detectAndNormalizeIdentifier,
  sanitizeText,
  BruteForceRateLimiter,
  RATE_LIMITER,
  nowUtcIso,
  nowBstParts,
  bstDayIndex,
  hashPassword,
  verifyPassword,
  generateToken,
  generateOtp,
  generateTrxId,
  signStreamToken,
  verifyStreamToken,
};
