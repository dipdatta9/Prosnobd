"use strict";
/**
 * Supabase Storage Bridge for prosnobd ("protected-pdfs" private bucket) — Node.js
 * Uses Node.js built-in fetch() with SUPABASE_SERVICE_ROLE_KEY (server-side ONLY).
 * - Mirrors Admin/Editor uploaded PDFs directly into the private "protected-pdfs" bucket.
 * - Streams PDF bytes server-side for view-only canvas rendering (/api/pdf/stream/<token>)
 *   with ZERO public download URLs ever exposed.
 */
const {
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY,
  SUPABASE_PDF_BUCKET,
} = require("./config");

function isSupabaseClientConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function isSupabaseStorageConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
}

function storageHeaders(contentType = null, upsert = false) {
  const hdrs = {
    apikey: SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
  };
  if (contentType) hdrs["Content-Type"] = contentType;
  if (upsert) hdrs["x-upsert"] = "true";
  return hdrs;
}

async function uploadProtectedPdf(objectPath, pdfBuffer) {
  if (!isSupabaseStorageConfigured()) {
    return [false, "Supabase service role key not configured (using local protected_pdfs storage)."];
  }
  const clean = String(objectPath || "").replace(/^\/+/, "");
  const safePath = clean.split("/").map(encodeURIComponent).join("/");
  const url = `${SUPABASE_URL}/storage/v1/object/${SUPABASE_PDF_BUCKET}/${safePath}`;
  try {
    const resp = await fetch(url, {
      method: "POST",
      headers: storageHeaders("application/pdf", true),
      body: pdfBuffer,
      signal: AbortSignal.timeout(20000),
    });
    if (resp.ok) return [true, clean];
    const errTxt = (await resp.text()).slice(0, 200);
    return [false, `Supabase Storage upload HTTP ${resp.status}: ${errTxt}`];
  } catch (e) {
    return [false, `Supabase Storage upload error: ${e.message}`];
  }
}

async function downloadProtectedPdfBytes(objectPath) {
  if (!isSupabaseStorageConfigured()) return null;
  const clean = String(objectPath || "").replace(/^\/+/, "");
  const safePath = clean.split("/").map(encodeURIComponent).join("/");
  const url = `${SUPABASE_URL}/storage/v1/object/authenticated/${SUPABASE_PDF_BUCKET}/${safePath}`;
  try {
    const resp = await fetch(url, {
      method: "GET",
      headers: storageHeaders(),
      signal: AbortSignal.timeout(20000),
    });
    if (!resp.ok) return null;
    const ab = await resp.arrayBuffer();
    return Buffer.from(ab);
  } catch (_) {
    return null;
  }
}

async function checkSupabaseConnection() {
  const info = {
    client_configured: isSupabaseClientConfigured(),
    storage_configured: isSupabaseStorageConfigured(),
    supabase_url: SUPABASE_URL || "",
    pdf_bucket: SUPABASE_PDF_BUCKET,
    bucket_private_verified: false,
    message: "Set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in .env to connect.",
  };
  if (!isSupabaseStorageConfigured()) {
    if (info.client_configured) {
      info.message = `Connected to Supabase (${SUPABASE_URL}) with publishable key. Forms & inquiries sync live; add SUPABASE_SERVICE_ROLE_KEY to also mirror PDFs to '${SUPABASE_PDF_BUCKET}'.`;
    }
    return info;
  }
  try {
    const resp = await fetch(`${SUPABASE_URL}/storage/v1/bucket/${SUPABASE_PDF_BUCKET}`, {
      method: "GET",
      headers: storageHeaders(),
      signal: AbortSignal.timeout(10000),
    });
    if (!resp.ok) {
      info.message = `Connected to Supabase URL, but bucket '${SUPABASE_PDF_BUCKET}' returned HTTP ${resp.status}. Run supabase/schema.sql in Supabase SQL Editor.`;
      return info;
    }
    const b = await resp.json();
    const isPrivate = b.public === false;
    info.bucket_private_verified = isPrivate;
    info.message = isPrivate
      ? `Connected to Supabase! Bucket '${SUPABASE_PDF_BUCKET}' is PRIVATE (zero public downloads).`
      : `Warning: Bucket '${SUPABASE_PDF_BUCKET}' is public — run supabase/schema.sql to lock it!`;
  } catch (e) {
    info.message = `Could not reach Supabase: ${e.message}`;
  }
  return info;
}

module.exports = {
  isSupabaseClientConfigured,
  isSupabaseStorageConfigured,
  uploadProtectedPdf,
  downloadProtectedPdfBytes,
  checkSupabaseConnection,
};
