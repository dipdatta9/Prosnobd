/**
 * prosnobd Supabase Client Utility (@supabase/supabase-js v2)
 *
 * Reads public credentials from the server-injected environment config:
 *   window.__PROSNOBD_ENV__.SUPABASE_URL
 *   window.__PROSNOBD_ENV__.SUPABASE_ANON_KEY
 * (Populated securely from .env / OS environment variables by config.py —
 *  supports SUPABASE_URL / NEXT_PUBLIC_SUPABASE_URL / VITE_SUPABASE_URL.)
 *
 * NOTE: Never expose SUPABASE_SERVICE_ROLE_KEY in client-side JavaScript.
 */
(function () {
  const env = (typeof window !== "undefined" && window.__PROSNOBD_ENV__) || {};

  const SUPABASE_URL =
    env.SUPABASE_URL ||
    env.NEXT_PUBLIC_SUPABASE_URL ||
    env.VITE_SUPABASE_URL ||
    "";

  const SUPABASE_ANON_KEY =
    env.SUPABASE_ANON_KEY ||
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    env.VITE_SUPABASE_ANON_KEY ||
    "";

  const PROTECTED_PDF_BUCKET = env.SUPABASE_PDF_BUCKET || "protected-pdfs";

  let supabaseClient = null;
  if (
    SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    typeof window !== "undefined" &&
    window.supabase &&
    typeof window.supabase.createClient === "function"
  ) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }

  function requireClient() {
    if (!supabaseClient) {
      throw new Error(
        "Supabase is not configured yet. Add SUPABASE_URL and SUPABASE_ANON_KEY to your .env file and restart prosnobd."
      );
    }
    return supabaseClient;
  }

  window.ProsnoSupabase = {
    client: supabaseClient,
    bucket: PROTECTED_PDF_BUCKET,

    isConfigured() {
      return Boolean(supabaseClient);
    },

    // ---- Profiles & Subscriptions (Protected by RLS) ----
    async getMyProfile() {
      const sb = requireClient();
      const { data: authData, error: authErr } = await sb.auth.getUser();
      if (authErr || !authData.user) return null;
      const { data, error } = await sb
        .from("profiles")
        .select("*")
        .eq("id", authData.user.id)
        .single();
      if (error) throw error;
      return data;
    },

    async getMySubscriptions() {
      const sb = requireClient();
      const { data, error } = await sb
        .from("subscriptions")
        .select("*")
        .order("start_date", { ascending: false });
      if (error) throw error;
      return data || [];
    },

    // ---- Single-Device Lock & Device-Change Request Workflow ----
    async submitDeviceChangeRequest({ oldDeviceFp, oldDeviceLabel, newDeviceFp, newDeviceLabel, reason }) {
      const sb = requireClient();
      const { data: authData } = await sb.auth.getUser();
      if (!authData || !authData.user) throw new Error("Please log in first.");
      const { data, error } = await sb
        .from("device_change_requests")
        .insert({
          user_id: authData.user.id,
          old_device_fp: oldDeviceFp || null,
          old_device_label: oldDeviceLabel || null,
          new_device_fp: newDeviceFp,
          new_device_label: newDeviceLabel || "New Device",
          reason: reason || "",
          status: "pending",
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async adminResolveDeviceChange(requestId, action, adminNote = "") {
      const sb = requireClient();
      const { data, error } = await sb.rpc("admin_resolve_device_change", {
        p_request_id: requestId,
        p_action: action, // 'approved' or 'rejected'
        p_admin_note: adminNote,
      });
      if (error) throw error;
      return data;
    },

    // ---- Affiliate Application & Admin Approval ----
    async applyAsAffiliate(payload) {
      const sb = requireClient();
      const { data: authData } = await sb.auth.getUser();
      if (!authData || !authData.user) throw new Error("Please log in first.");
      const { data, error } = await sb
        .from("affiliates")
        .insert({
          user_id: authData.user.id,
          ref_code: payload.ref_code,
          payout_method: payload.payout_method, // 'bKash' or 'Nagad'
          payout_account_type: payload.payout_account_type || "Personal",
          payout_holder_name: payload.payout_holder_name,
          payout_mobile: payload.payout_mobile,
          district: payload.district || "Dhaka",
          channels: payload.channels || [],
          channel_url: payload.channel_url,
          target_categories: payload.target_categories || [],
          status: "pending",
          commission_rate: 15.0,
          min_payout_bdt: 500.0,
        })
        .select()
        .single();
      if (error) throw error;
      return data;
    },

    async adminReviewAffiliate(affiliateId, status, commissionRate = null, couponCode = null) {
      const sb = requireClient();
      const { data, error } = await sb.rpc("admin_review_affiliate", {
        p_affiliate_id: affiliateId,
        p_status: status, // 'approved', 'rejected', 'suspended'
        p_commission_rate: commissionRate,
        p_coupon_code: couponCode,
      });
      if (error) throw error;
      return data;
    },

    // ---- Editable Legal Pages ----
    async getLegalPage(slug) {
      const sb = requireClient();
      const { data, error } = await sb
        .from("legal_pages")
        .select("slug, title, content_html, updated_at")
        .eq("slug", slug)
        .single();
      if (error) throw error;
      return data;
    },

    // ---- Private Storage ("protected-pdfs") View-Only Streaming (NO Public Download URLs) ----
    async getShortLivedPdfStreamUrl(storagePath, expiresInSeconds = 90) {
      const sb = requireClient();
      const cleanPath = String(storagePath || "").replace(/^\/+/, "");
      // Uses short-lived signed URL gated by Storage RLS (never public getPublicUrl!)
      const { data, error } = await sb.storage
        .from(PROTECTED_PDF_BUCKET)
        .createSignedUrl(cleanPath, expiresInSeconds, { download: false });
      if (error) throw error;
      return data.signedUrl;
    },

    async uploadProtectedPdf(file, storagePath) {
      const sb = requireClient();
      if (!file || file.type !== "application/pdf") {
        throw new Error("Only valid .pdf files can be uploaded to protected-pdfs.");
      }
      const cleanPath = String(storagePath || file.name).replace(/^\/+/, "");
      const { data, error } = await sb.storage
        .from(PROTECTED_PDF_BUCKET)
        .upload(cleanPath, file, {
          contentType: "application/pdf",
          cacheControl: "0",
          upsert: true,
        });
      if (error) throw error;
      return data;
    },
  };
})();
