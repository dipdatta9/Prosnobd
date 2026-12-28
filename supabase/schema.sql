-- ==============================================================================
-- prosnobd — Complete Supabase PostgreSQL Schema, Hardened RLS & Private Storage
-- Paste this entire script into: Supabase Dashboard -> SQL Editor -> New Query -> Run
--
-- Security Hardening (Supabase Official Checklist):
--   • Non-exposed `private` schema for SECURITY DEFINER RLS helper functions
--   • Explicit `TO authenticated` / `TO anon, authenticated` on every RLS policy
--   • `(SELECT auth.uid())` initPlan optimization on ownership predicates
--   • Zero `user_metadata` trust for roles; strict Admin-only RPCs
--   • Private `protected-pdfs` bucket (`public = FALSE`) with subscriber-gated RLS
-- ==============================================================================

-- 0. EXTENSIONS & NON-EXPOSED PRIVATE SCHEMA
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

-- ==============================================================================
-- 1. GLOBAL ADMIN-EDITABLE SETTINGS (Validity, Currency, Affiliate Rules)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.app_settings (
    key         TEXT PRIMARY KEY,
    value       TEXT NOT NULL,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.app_settings (key, value) VALUES
    ('currency', 'BDT'),
    ('currency_symbol', '৳'),
    ('default_validity_days', '365'),
    ('max_device_changes_per_user', '3'),
    ('support_email', 'support@prosnobd.com'),
    ('legal_contact_email', 'prosnobd100.com'),
    ('affiliate_commission_rate', '15'),
    ('affiliate_min_payout', '500'),
    ('affiliate_cookie_days', '30'),
    ('affiliate_hold_days', '8'),
    ('affiliate_buyer_discount_type', 'percent'),
    ('affiliate_buyer_discount_value', '10'),
    ('affiliate_discount_stacking', 'stack')
ON CONFLICT (key) DO NOTHING;

CREATE OR REPLACE FUNCTION private.get_setting(p_key TEXT, p_default TEXT DEFAULT '')
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT COALESCE((SELECT value FROM public.app_settings WHERE key = p_key), p_default);
$$;
REVOKE ALL ON FUNCTION private.get_setting(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.get_setting(TEXT, TEXT) TO authenticated, service_role;

-- ==============================================================================
-- 2. USERS / PROFILES (Roles: student, affiliate, editor, admin)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.profiles (
    id                UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    full_name         TEXT NOT NULL,
    mobile            TEXT UNIQUE,
    email             TEXT UNIQUE,
    role              TEXT NOT NULL DEFAULT 'student'
                      CHECK (role IN ('student', 'affiliate', 'editor', 'admin')),
    academic_category TEXT DEFAULT 'Scholarship (Class 5 & 8)',
    district          TEXT DEFAULT 'Dhaka',
    address           TEXT DEFAULT '',
    institution_name  TEXT DEFAULT '',
    voucher_balance   NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    is_active         BOOLEAN NOT NULL DEFAULT TRUE,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_mobile ON public.profiles(mobile);

-- Permanent Lifetime User History Log (kept forever from sign-up & after subscription expiry)
CREATE TABLE IF NOT EXISTS public.user_history_logs (
    id          BIGSERIAL PRIMARY KEY,
    user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    event_type  TEXT NOT NULL, -- signup, subscription_started, subscription_expired, course_enrolled, affiliate_applied, device_switched
    summary     TEXT NOT NULL,
    details     JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_history_user_id ON public.user_history_logs(user_id, created_at DESC);

-- Role helper functions inside non-exposed `private` schema (never callable by anon)
CREATE OR REPLACE FUNCTION private.current_user_role()
RETURNS TEXT
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT role FROM public.profiles WHERE id = auth.uid() AND is_active = TRUE;
$$;

CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT COALESCE(private.current_user_role() = 'admin', FALSE);
$$;

CREATE OR REPLACE FUNCTION private.is_staff()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT COALESCE(private.current_user_role() IN ('admin', 'editor'), FALSE);
$$;

REVOKE ALL ON FUNCTION private.current_user_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_staff() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.current_user_role() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_staff() TO authenticated, service_role;

-- Auto-create profile & log permanent 'signup' event whenever a new auth.users row is created
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_name   TEXT;
    v_mobile TEXT;
    v_cat    TEXT;
BEGIN
    v_name   := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'full_name'), ''), split_part(COALESCE(NEW.email, 'Student'), '@', 1));
    v_mobile := NULLIF(TRIM(NEW.raw_user_meta_data->>'mobile'), '');
    v_cat    := COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data->>'academic_category'), ''), 'Others');

    INSERT INTO public.profiles (id, full_name, mobile, email, role, academic_category, district, address, institution_name)
    VALUES (
        NEW.id,
        v_name,
        v_mobile,
        LOWER(NEW.email),
        'student', -- Never trust raw_user_meta_data for roles; only Main Admin promotes to editor/admin
        v_cat,
        COALESCE(NEW.raw_user_meta_data->>'district', 'Dhaka'),
        COALESCE(NEW.raw_user_meta_data->>'address', ''),
        COALESCE(NEW.raw_user_meta_data->>'institution_name', '')
    )
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.user_history_logs (user_id, event_type, summary, details)
    VALUES (
        NEW.id,
        'signup',
        format('Signed up as %s (%s)', v_name, v_cat),
        jsonb_build_object('mobile', v_mobile, 'email', LOWER(NEW.email))
    );

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION private.handle_new_user();

-- ==============================================================================
-- 3. SUBSCRIPTIONS (Admin-Editable Validity, Default +365 Days, History Retained)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.categories (
    slug                   TEXT PRIMARY KEY,
    name                   TEXT NOT NULL,
    bn_name                TEXT DEFAULT '',
    group_key              TEXT NOT NULL,
    subscription_price     NUMERIC(10,2) NOT NULL DEFAULT 299.00,
    mock_test_price        NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    validity_days_override INTEGER CHECK (validity_days_override IS NULL OR validity_days_override > 0),
    created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.categories (slug, name, bn_name, group_key, subscription_price, mock_test_price) VALUES
    ('scholarship',          'Scholarship',          'বৃত্তি পরীক্ষা',           'scholarship',          299, 0),
    ('ssc-test-paper',       'SSC Test Paper',       'এসএসসি টেস্ট পেপার',       'test-papers',          399, 0),
    ('hsc-test-paper',       'HSC Test Paper',       'এইচএসসি টেস্ট পেপার',      'test-papers',          449, 0),
    ('university-admission', 'University Admission', 'বিশ্ববিদ্যালয় ভর্তি',       'university-admission', 599, 0),
    ('bcs',                  'BCS',                  'বিসিএস',                   'govt-job',             699, 0),
    ('bank-job',             'Bank Job',             'ব্যাংক জব',                'govt-job',             599, 0),
    ('teacher',              'Teacher',              'শিক্ষক নিয়োগ',             'govt-job',             499, 0),
    ('judge',                'Judge',                'জুডিশিয়ারি (BJS)',         'govt-job',             799, 0),
    ('engineer',             'Engineer',             'ইঞ্জিনিয়ার জব',            'govt-job',             649, 0),
    ('bpsc',                 'BPSC',                 'বিপিএসসি নন-ক্যাডার',       'govt-job',             549, 0),
    ('police-nsi',           'Police & NSI',         'পুলিশ ও এনএসআই',           'govt-job',             549, 0),
    ('nbr',                  'NBR',                  'এনবিআর',                   'govt-job',             499, 0),
    ('power-sector',         'Power Sector',         'পাওয়ার সেক্টর',             'govt-job',             599, 0),
    ('acc',                  'ACC',                  'দুদক (ACC)',               'govt-job',             549, 0)
ON CONFLICT (slug) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.subscriptions (
    id             BIGSERIAL PRIMARY KEY,
    user_id        UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    category       TEXT NOT NULL, -- matches categories.slug or 'courses'
    item_type      TEXT NOT NULL DEFAULT 'category_sub'
                   CHECK (item_type IN ('category_sub', 'mock_package', 'course', 'document')),
    item_key       TEXT NOT NULL,
    item_title     TEXT NOT NULL,
    status         TEXT NOT NULL DEFAULT 'active'
                   CHECK (status IN ('active', 'expired', 'paused_refund', 'refunded')),
    validity_days  INTEGER, -- auto-populated from category override or global default (365)
    start_date     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expiry_date    TIMESTAMPTZ, -- auto-computed as start_date + validity_days (default +365 days)
    amount_bdt     NUMERIC(10,2) NOT NULL DEFAULT 0.00,
    gateway        TEXT DEFAULT 'bKash',
    payment_trx_id TEXT,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user_active ON public.subscriptions(user_id, item_type, item_key, status, expiry_date);

-- Automatically resolve Admin-configured validity_days (category override -> global default 365 days) & compute expiry_date
CREATE OR REPLACE FUNCTION private.apply_subscription_validity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private
AS $$
DECLARE
    v_days INTEGER;
BEGIN
    IF NEW.start_date IS NULL THEN
        NEW.start_date := NOW();
    END IF;

    IF NEW.validity_days IS NULL OR NEW.validity_days <= 0 THEN
        SELECT validity_days_override INTO v_days
        FROM public.categories
        WHERE slug = NEW.category;

        IF v_days IS NULL THEN
            v_days := COALESCE(NULLIF(private.get_setting('default_validity_days', '365'), '')::INTEGER, 365);
        END IF;
        NEW.validity_days := v_days;
    END IF;

    IF NEW.expiry_date IS NULL THEN
        NEW.expiry_date := NEW.start_date + make_interval(days => NEW.validity_days);
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_subscriptions_validity ON public.subscriptions;
CREATE TRIGGER trg_subscriptions_validity
    BEFORE INSERT ON public.subscriptions
    FOR EACH ROW EXECUTE FUNCTION private.apply_subscription_validity();

-- Non-destructive expiry sync (marks ended subscriptions 'expired', NEVER deletes history; service_role/admin only)
CREATE OR REPLACE FUNCTION public.sync_expired_subscriptions()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, private
AS $$
DECLARE
    v_rec RECORD;
    v_cnt INTEGER := 0;
BEGIN
    IF current_role <> 'service_role' AND NOT private.is_admin() THEN
        RAISE EXCEPTION 'Forbidden: Admin or service role required.';
    END IF;

    FOR v_rec IN
        SELECT id, user_id, item_title, expiry_date
        FROM public.subscriptions
        WHERE status = 'active' AND expiry_date <= NOW()
    LOOP
        UPDATE public.subscriptions SET status = 'expired' WHERE id = v_rec.id;
        INSERT INTO public.user_history_logs (user_id, event_type, summary, details)
        VALUES (
            v_rec.user_id,
            'subscription_expired',
            format('Subscription period ended: %s (Expired %s)', v_rec.item_title, to_char(v_rec.expiry_date, 'YYYY-MM-DD')),
            jsonb_build_object('subscription_id', v_rec.id, 'expiry_date', v_rec.expiry_date)
        );
        v_cnt := v_cnt + 1;
    END LOOP;
    RETURN v_cnt;
END;
$$;
REVOKE ALL ON FUNCTION public.sync_expired_subscriptions() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_expired_subscriptions() TO authenticated, service_role;

-- ==============================================================================
-- 4. SINGLE-DEVICE LOCK & ADMIN-APPROVED DEVICE-CHANGE REQUESTS
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.device_locks (
    id                  BIGSERIAL PRIMARY KEY,
    user_id             UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    device_fp           TEXT NOT NULL,
    device_label        TEXT DEFAULT 'Registered Device',
    active_session_id   TEXT,
    device_changes_used INTEGER NOT NULL DEFAULT 0,
    locked_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.device_change_requests (
    id               BIGSERIAL PRIMARY KEY,
    user_id          UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    old_device_fp    TEXT,
    old_device_label TEXT,
    new_device_fp    TEXT NOT NULL,
    new_device_label TEXT DEFAULT 'New Device',
    reason           TEXT DEFAULT '',
    status           TEXT NOT NULL DEFAULT 'pending'
                     CHECK (status IN ('pending', 'approved', 'rejected')),
    admin_note       TEXT DEFAULT '',
    reviewed_by      UUID REFERENCES public.profiles(id),
    created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    resolved_at      TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_device_reqs_status ON public.device_change_requests(status, created_at DESC);

-- Admin-only RPC to atomically approve or reject a device-change request
CREATE OR REPLACE FUNCTION public.admin_resolve_device_change(
    p_request_id BIGINT,
    p_action     TEXT, -- 'approved' or 'rejected'
    p_admin_note TEXT DEFAULT ''
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, private
AS $$
DECLARE
    v_req public.device_change_requests%ROWTYPE;
BEGIN
    IF NOT private.is_admin() THEN
        RAISE EXCEPTION 'Forbidden: Only Main Admin can resolve device-change requests.';
    END IF;
    IF p_action NOT IN ('approved', 'rejected') THEN
        RAISE EXCEPTION 'Invalid action. Use approved or rejected.';
    END IF;

    SELECT * INTO v_req FROM public.device_change_requests WHERE id = p_request_id FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Device-change request not found.';
    END IF;

    UPDATE public.device_change_requests
    SET status = p_action, admin_note = COALESCE(p_admin_note, ''), reviewed_by = auth.uid(), resolved_at = NOW()
    WHERE id = p_request_id;

    IF p_action = 'approved' THEN
        INSERT INTO public.device_locks (user_id, device_fp, device_label, device_changes_used, locked_at, updated_at)
        VALUES (v_req.user_id, v_req.new_device_fp, v_req.new_device_label, 1, NOW(), NOW())
        ON CONFLICT (user_id) DO UPDATE SET
            device_fp = EXCLUDED.device_fp,
            device_label = EXCLUDED.device_label,
            active_session_id = NULL, -- Immediately invalidates previous device session
            device_changes_used = public.device_locks.device_changes_used + 1,
            updated_at = NOW();

        INSERT INTO public.user_history_logs (user_id, event_type, summary, details)
        VALUES (
            v_req.user_id,
            'device_switched',
            format('Approved device change to %s', v_req.new_device_label),
            jsonb_build_object('request_id', p_request_id, 'old_fp', v_req.old_device_fp, 'new_fp', v_req.new_device_fp)
        );
    END IF;

    RETURN jsonb_build_object('ok', TRUE, 'request_id', p_request_id, 'status', p_action);
END;
$$;
REVOKE ALL ON FUNCTION public.admin_resolve_device_change(BIGINT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_resolve_device_change(BIGINT, TEXT, TEXT) TO authenticated, service_role;

-- ==============================================================================
-- 5. AFFILIATE PROGRAM (bKash / Nagad ONLY, 15% Commission, BDT 500 Min Payout)
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.affiliates (
    id                     BIGSERIAL PRIMARY KEY,
    user_id                UUID UNIQUE NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    application_ref_id     TEXT UNIQUE NOT NULL DEFAULT ('AFF-' || to_char(NOW(), 'YYYYMMDD') || '-' || upper(substr(gen_random_uuid()::text, 1, 6))),
    ref_code               TEXT UNIQUE NOT NULL,
    coupon_code            TEXT UNIQUE,
    status                 TEXT NOT NULL DEFAULT 'pending'
                           CHECK (status IN ('pending', 'approved', 'rejected', 'suspended')),
    payout_method          TEXT NOT NULL CHECK (payout_method IN ('bKash', 'Nagad')),
    payout_account_type    TEXT NOT NULL DEFAULT 'Personal' CHECK (payout_account_type IN ('Personal', 'Agent')),
    payout_holder_name     TEXT NOT NULL,
    payout_mobile          TEXT NOT NULL CHECK (payout_mobile ~ '^01[3-9][0-9]{8}$'),
    district               TEXT NOT NULL DEFAULT 'Dhaka',
    channels               JSONB NOT NULL DEFAULT '[]'::jsonb,
    channel_url            TEXT NOT NULL,
    target_categories      JSONB NOT NULL DEFAULT '[]'::jsonb,
    commission_rate        NUMERIC(5,2) NOT NULL DEFAULT 15.00,
    min_payout_bdt         NUMERIC(10,2) NOT NULL DEFAULT 500.00,
    buyer_discount_type    TEXT CHECK (buyer_discount_type IS NULL OR buyer_discount_type IN ('percent', 'fixed')),
    buyer_discount_value   NUMERIC(10,2),
    clicks                 INTEGER NOT NULL DEFAULT 0,
    approved_by            UUID REFERENCES public.profiles(id),
    approved_at            TIMESTAMPTZ,
    created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_affiliates_status ON public.affiliates(status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.affiliate_commissions (
    id                BIGSERIAL PRIMARY KEY,
    affiliate_id      BIGINT NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
    buyer_user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    payment_trx_id    TEXT NOT NULL,
    net_sale_amount   NUMERIC(10,2) NOT NULL,
    commission_rate   NUMERIC(5,2) NOT NULL DEFAULT 15.00,
    commission_amount NUMERIC(10,2) NOT NULL,
    status            TEXT NOT NULL DEFAULT 'pending'
                      CHECK (status IN ('pending', 'matured', 'paid', 'reversed')),
    matures_at        TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '8 days'),
    created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.affiliate_payouts (
    id                  BIGSERIAL PRIMARY KEY,
    affiliate_id        BIGINT NOT NULL REFERENCES public.affiliates(id) ON DELETE CASCADE,
    amount_bdt          NUMERIC(10,2) NOT NULL CHECK (amount_bdt >= 500.00),
    payout_method       TEXT NOT NULL CHECK (payout_method IN ('bKash', 'Nagad')),
    payout_account_type TEXT NOT NULL DEFAULT 'Personal' CHECK (payout_account_type IN ('Personal', 'Agent')),
    payout_mobile       TEXT NOT NULL,
    status              TEXT NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending', 'paid', 'rejected')),
    trx_id              TEXT,
    admin_note          TEXT DEFAULT '',
    requested_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    paid_at             TIMESTAMPTZ
);

-- Admin-only RPC to approve/reject/suspend affiliates & update profile role
CREATE OR REPLACE FUNCTION public.admin_review_affiliate(
    p_affiliate_id    BIGINT,
    p_status          TEXT, -- 'approved', 'rejected', 'suspended'
    p_commission_rate NUMERIC DEFAULT NULL,
    p_coupon_code     TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, private
AS $$
DECLARE
    v_aff public.affiliates%ROWTYPE;
BEGIN
    IF NOT private.is_admin() THEN
        RAISE EXCEPTION 'Forbidden: Only Main Admin can approve or update affiliate applications.';
    END IF;
    IF p_status NOT IN ('pending', 'approved', 'rejected', 'suspended') THEN
        RAISE EXCEPTION 'Invalid affiliate status.';
    END IF;

    UPDATE public.affiliates
    SET status          = p_status,
        commission_rate = COALESCE(p_commission_rate, commission_rate),
        coupon_code     = COALESCE(NULLIF(UPPER(TRIM(p_coupon_code)), ''), coupon_code),
        approved_by     = CASE WHEN p_status = 'approved' THEN auth.uid() ELSE approved_by END,
        approved_at     = CASE WHEN p_status = 'approved' THEN NOW() ELSE approved_at END,
        updated_at      = NOW()
    WHERE id = p_affiliate_id
    RETURNING * INTO v_aff;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Affiliate application not found.';
    END IF;

    IF p_status = 'approved' THEN
        UPDATE public.profiles SET role = 'affiliate', updated_at = NOW()
        WHERE id = v_aff.user_id AND role = 'student';
    END IF;

    RETURN jsonb_build_object('ok', TRUE, 'affiliate_id', v_aff.id, 'status', v_aff.status);
END;
$$;
REVOKE ALL ON FUNCTION public.admin_review_affiliate(BIGINT, TEXT, NUMERIC, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_affiliate(BIGINT, TEXT, NUMERIC, TEXT) TO authenticated, service_role;

-- ==============================================================================
-- 6. PROTECTED PDFs (Latest-Year-First), COURSES, MOCK TESTS & EDITABLE LEGAL PAGES
-- ==============================================================================
CREATE TABLE IF NOT EXISTS public.documents (
    id            BIGSERIAL PRIMARY KEY,
    slug          TEXT UNIQUE NOT NULL,
    category_slug TEXT NOT NULL REFERENCES public.categories(slug),
    sub_category  TEXT DEFAULT '',
    subject       TEXT DEFAULT '',
    paper_section TEXT DEFAULT '', -- creative-questions, mcq, creative-questions-answer, mcq-answer
    board         TEXT DEFAULT 'All Boards',
    title         TEXT NOT NULL,
    subtitle      TEXT DEFAULT '',
    year          TEXT NOT NULL DEFAULT '2026',
    sort_year     INTEGER GENERATED ALWAYS AS (
        COALESCE(NULLIF(regexp_replace(substring(year FROM '(19|20)[0-9]{2}'), '[^0-9]', '', 'g'), '')::INTEGER, 0)
    ) STORED,
    institution   TEXT DEFAULT '',
    storage_path  TEXT NOT NULL, -- object path inside private "protected-pdfs" bucket
    photocard_url TEXT DEFAULT '',
    is_paid       BOOLEAN NOT NULL DEFAULT TRUE,
    price_bdt     NUMERIC(10,2) NOT NULL DEFAULT 149.00,
    created_by    UUID REFERENCES public.profiles(id),
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_documents_route_year ON public.documents(category_slug, sub_category, subject, sort_year DESC, id DESC);

CREATE TABLE IF NOT EXISTS public.courses (
    id              BIGSERIAL PRIMARY KEY,
    slug            TEXT UNIQUE NOT NULL,
    title           TEXT NOT NULL,
    subtitle        TEXT DEFAULT '',
    badge           TEXT DEFAULT 'Online Batch',
    instructor      TEXT NOT NULL,
    instructor_role TEXT DEFAULT 'Senior Instructor',
    instructor_org  TEXT DEFAULT 'prosnobd Academy',
    duration        TEXT DEFAULT '8 Weeks',
    level           TEXT DEFAULT 'Beginner to Pro',
    price_bdt       NUMERIC(10,2) NOT NULL DEFAULT 1999.00,
    photocard_url   TEXT DEFAULT '',
    description     TEXT DEFAULT '',
    features        JSONB NOT NULL DEFAULT '[]'::jsonb,
    syllabus        JSONB NOT NULL DEFAULT '[]'::jsonb,
    handbook_path   TEXT DEFAULT '', -- private PDF path inside "protected-pdfs" bucket
    display_order   INTEGER NOT NULL DEFAULT 1,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.course_enrollments (
    id                 BIGSERIAL PRIMARY KEY,
    user_id            UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    course_id          BIGINT NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
    completed_lessons  JSONB NOT NULL DEFAULT '[]'::jsonb,
    certificate_earned BOOLEAN NOT NULL DEFAULT FALSE,
    status             TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'expired', 'paused_refund', 'refunded')),
    enrolled_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (user_id, course_id)
);

CREATE TABLE IF NOT EXISTS public.mock_tests (
    id                     BIGSERIAL PRIMARY KEY,
    slug                   TEXT UNIQUE NOT NULL,
    category_slug          TEXT NOT NULL REFERENCES public.categories(slug),
    subject_post           TEXT DEFAULT 'General',
    exam_no                TEXT DEFAULT '01',
    page_context           TEXT DEFAULT '',
    title                  TEXT NOT NULL,
    subtitle               TEXT DEFAULT '',
    duration_minutes       INTEGER NOT NULL DEFAULT 60,
    total_marks            NUMERIC(6,2) NOT NULL DEFAULT 100,
    marks_per_question     NUMERIC(4,2) NOT NULL DEFAULT 1.0,
    negative_marking       NUMERIC(4,2) NOT NULL DEFAULT 0.25,
    pass_threshold_percent NUMERIC(5,2) NOT NULL DEFAULT 50.0,
    exam_mode              TEXT NOT NULL DEFAULT '100% MCQ',
    questions              JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_published           BOOLEAN NOT NULL DEFAULT FALSE, -- Unpublished drafts visible ONLY to Admin/Editor
    created_by             UUID REFERENCES public.profiles(id),
    created_at             TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.mock_attempts (
    id                 BIGSERIAL PRIMARY KEY,
    user_id            UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    mock_test_id       BIGINT NOT NULL REFERENCES public.mock_tests(id) ON DELETE CASCADE,
    category_slug      TEXT NOT NULL,
    answers            JSONB NOT NULL DEFAULT '{}'::jsonb,
    score              NUMERIC(6,2) NOT NULL,
    total_marks        NUMERIC(6,2) NOT NULL,
    correct_count      INTEGER NOT NULL DEFAULT 0,
    wrong_count        INTEGER NOT NULL DEFAULT 0,
    skipped_count      INTEGER NOT NULL DEFAULT 0,
    tab_switches       INTEGER NOT NULL DEFAULT 0,
    time_taken_seconds INTEGER NOT NULL DEFAULT 0,
    submitted_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.legal_pages (
    slug         TEXT PRIMARY KEY,
    title        TEXT NOT NULL,
    content_html TEXT NOT NULL,
    updated_by   UUID REFERENCES public.profiles(id),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO public.legal_pages (slug, title, content_html) VALUES
    ('terms-and-conditions', 'Terms & Conditions',
     '<h2>Terms &amp; Conditions — prosnobd</h2><p>Governed by the laws and competent courts of Bangladesh. All PDFs are strictly view-only and bound to one registered device. Contact Email: prosnobd100.com.</p>'),
    ('privacy-policy', 'Privacy Policy',
     '<h2>Privacy Policy — prosnobd</h2><p>We protect student, subscriber, and affiliate data securely under Bangladesh law. Contact Email: prosnobd100.com.</p>'),
    ('refund-policy', 'Cancellation & Refund Policy',
     '<h2>Cancellation &amp; Refund Policy — prosnobd</h2><p>Refund requests may be submitted within 48 hours of payment if no paid PDF was opened, no Mock Test was attempted, fewer than 5 course videos were completed, and no certificate was earned. Approved refunds automatically reverse associated affiliate commissions.</p>')
ON CONFLICT (slug) DO NOTHING;

-- Internal helper inside non-exposed `private` schema (checks caller's own auth.uid() — zero probing!)
CREATE OR REPLACE FUNCTION private.caller_has_active_subscription(
    p_category TEXT,
    p_item_key TEXT DEFAULT NULL
)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
    SELECT EXISTS (
        SELECT 1 FROM public.subscriptions s
        WHERE s.user_id = auth.uid()
          AND s.status = 'active'
          AND s.expiry_date > NOW()
          AND (
              (s.item_type = 'category_sub' AND s.item_key = p_category)
              OR (p_item_key IS NOT NULL AND s.item_type IN ('document', 'course') AND s.item_key = p_item_key)
          )
    );
$$;
REVOKE ALL ON FUNCTION private.caller_has_active_subscription(TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.caller_has_active_subscription(TEXT, TEXT) TO authenticated, service_role;

-- ==============================================================================
-- 7. ROW-LEVEL SECURITY (RLS) POLICIES ON EVERY TABLE
-- ==============================================================================
ALTER TABLE public.app_settings           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles               ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_history_logs      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_locks           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_change_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliates             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_commissions  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.affiliate_payouts      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses                ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_enrollments     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_tests             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mock_attempts          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.legal_pages            ENABLE ROW LEVEL SECURITY;

-- 7.1 app_settings: public read, ONLY admin can write
DROP POLICY IF EXISTS "settings_public_read" ON public.app_settings;
CREATE POLICY "settings_public_read" ON public.app_settings
    FOR SELECT TO anon, authenticated USING (TRUE);
DROP POLICY IF EXISTS "settings_admin_write" ON public.app_settings;
CREATE POLICY "settings_admin_write" ON public.app_settings
    FOR ALL TO authenticated USING (private.is_admin()) WITH CHECK (private.is_admin());

-- 7.2 profiles: users read/update ONLY their own row (cannot self-promote role!); ONLY admin reads all / edits roles
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
    FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = id OR private.is_admin());

DROP POLICY IF EXISTS "profiles_update_own_safe" ON public.profiles;
CREATE POLICY "profiles_update_own_safe" ON public.profiles
    FOR UPDATE TO authenticated
    USING ((SELECT auth.uid()) = id)
    WITH CHECK ((SELECT auth.uid()) = id AND role = private.current_user_role() AND is_active = TRUE);

DROP POLICY IF EXISTS "profiles_admin_all" ON public.profiles;
CREATE POLICY "profiles_admin_all" ON public.profiles
    FOR ALL TO authenticated USING (private.is_admin()) WITH CHECK (private.is_admin());

-- 7.3 user_history_logs: users read own timeline, ONLY admin reads everyone's lifetime history
DROP POLICY IF EXISTS "history_select_own_or_admin" ON public.user_history_logs;
CREATE POLICY "history_select_own_or_admin" ON public.user_history_logs
    FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id OR private.is_admin());
DROP POLICY IF EXISTS "history_admin_insert" ON public.user_history_logs;
CREATE POLICY "history_admin_insert" ON public.user_history_logs
    FOR INSERT TO authenticated WITH CHECK (private.is_admin());

-- 7.4 categories: public read, ONLY admin modifies pricing/validity overrides
DROP POLICY IF EXISTS "categories_public_read" ON public.categories;
CREATE POLICY "categories_public_read" ON public.categories
    FOR SELECT TO anon, authenticated USING (TRUE);
DROP POLICY IF EXISTS "categories_admin_write" ON public.categories;
CREATE POLICY "categories_admin_write" ON public.categories
    FOR ALL TO authenticated USING (private.is_admin()) WITH CHECK (private.is_admin());

-- 7.5 subscriptions: students read ONLY own subscriptions (never insert/modify client-side); ONLY admin writes
DROP POLICY IF EXISTS "subs_select_own_or_admin" ON public.subscriptions;
CREATE POLICY "subs_select_own_or_admin" ON public.subscriptions
    FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id OR private.is_admin());
DROP POLICY IF EXISTS "subs_admin_all" ON public.subscriptions;
CREATE POLICY "subs_admin_all" ON public.subscriptions
    FOR ALL TO authenticated USING (private.is_admin()) WITH CHECK (private.is_admin());

-- 7.6 device_locks: students read ONLY own lock; ONLY admin modifies/resets
DROP POLICY IF EXISTS "device_locks_select_own_or_admin" ON public.device_locks;
CREATE POLICY "device_locks_select_own_or_admin" ON public.device_locks
    FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id OR private.is_admin());
DROP POLICY IF EXISTS "device_locks_admin_all" ON public.device_locks;
CREATE POLICY "device_locks_admin_all" ON public.device_locks
    FOR ALL TO authenticated USING (private.is_admin()) WITH CHECK (private.is_admin());

-- 7.7 device_change_requests: students submit own request strictly as 'pending' & read own; ONLY admin approves/rejects!
DROP POLICY IF EXISTS "device_reqs_select_own_or_admin" ON public.device_change_requests;
CREATE POLICY "device_reqs_select_own_or_admin" ON public.device_change_requests
    FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id OR private.is_admin());

DROP POLICY IF EXISTS "device_reqs_insert_own_pending" ON public.device_change_requests;
CREATE POLICY "device_reqs_insert_own_pending" ON public.device_change_requests
    FOR INSERT TO authenticated
    WITH CHECK ((SELECT auth.uid()) = user_id AND status = 'pending');

DROP POLICY IF EXISTS "device_reqs_admin_update" ON public.device_change_requests;
CREATE POLICY "device_reqs_admin_update" ON public.device_change_requests
    FOR UPDATE TO authenticated USING (private.is_admin()) WITH CHECK (private.is_admin());

-- 7.8 affiliates: users apply strictly as 'pending' & read own; ONLY admin approves/rejects/suspends or edits commission!
DROP POLICY IF EXISTS "affiliates_select_own_or_admin" ON public.affiliates;
CREATE POLICY "affiliates_select_own_or_admin" ON public.affiliates
    FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id OR private.is_admin());

DROP POLICY IF EXISTS "affiliates_insert_own_pending" ON public.affiliates;
CREATE POLICY "affiliates_insert_own_pending" ON public.affiliates
    FOR INSERT TO authenticated
    WITH CHECK (
        (SELECT auth.uid()) = user_id
        AND status = 'pending'
        AND commission_rate = 15.00
        AND min_payout_bdt = 500.00
    );

DROP POLICY IF EXISTS "affiliates_admin_all" ON public.affiliates;
CREATE POLICY "affiliates_admin_all" ON public.affiliates
    FOR ALL TO authenticated USING (private.is_admin()) WITH CHECK (private.is_admin());

-- 7.9 affiliate_commissions & affiliate_payouts
DROP POLICY IF EXISTS "aff_comm_select_own_or_admin" ON public.affiliate_commissions;
CREATE POLICY "aff_comm_select_own_or_admin" ON public.affiliate_commissions
    FOR SELECT TO authenticated
    USING (
        private.is_admin()
        OR EXISTS (SELECT 1 FROM public.affiliates a WHERE a.id = affiliate_id AND a.user_id = (SELECT auth.uid()))
    );
DROP POLICY IF EXISTS "aff_comm_admin_all" ON public.affiliate_commissions;
CREATE POLICY "aff_comm_admin_all" ON public.affiliate_commissions
    FOR ALL TO authenticated USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "aff_payout_select_own_or_admin" ON public.affiliate_payouts;
CREATE POLICY "aff_payout_select_own_or_admin" ON public.affiliate_payouts
    FOR SELECT TO authenticated
    USING (
        private.is_admin()
        OR EXISTS (SELECT 1 FROM public.affiliates a WHERE a.id = affiliate_id AND a.user_id = (SELECT auth.uid()))
    );
DROP POLICY IF EXISTS "aff_payout_insert_own_approved" ON public.affiliate_payouts;
CREATE POLICY "aff_payout_insert_own_approved" ON public.affiliate_payouts
    FOR INSERT TO authenticated
    WITH CHECK (
        status = 'pending'
        AND amount_bdt >= 500.00
        AND EXISTS (
            SELECT 1 FROM public.affiliates a
            WHERE a.id = affiliate_id AND a.user_id = (SELECT auth.uid()) AND a.status = 'approved'
        )
    );
DROP POLICY IF EXISTS "aff_payout_admin_all" ON public.affiliate_payouts;
CREATE POLICY "aff_payout_admin_all" ON public.affiliate_payouts
    FOR ALL TO authenticated USING (private.is_admin()) WITH CHECK (private.is_admin());

-- 7.10 documents, courses, mock_tests: public catalog read (published only for mocks); Admin + Editor manage content!
DROP POLICY IF EXISTS "docs_public_metadata_read" ON public.documents;
CREATE POLICY "docs_public_metadata_read" ON public.documents
    FOR SELECT TO anon, authenticated USING (TRUE);
DROP POLICY IF EXISTS "docs_staff_manage" ON public.documents;
CREATE POLICY "docs_staff_manage" ON public.documents
    FOR ALL TO authenticated USING (private.is_staff()) WITH CHECK (private.is_staff());

DROP POLICY IF EXISTS "courses_public_read" ON public.courses;
CREATE POLICY "courses_public_read" ON public.courses
    FOR SELECT TO anon, authenticated USING (is_active = TRUE OR private.is_staff());
DROP POLICY IF EXISTS "courses_staff_manage" ON public.courses;
CREATE POLICY "courses_staff_manage" ON public.courses
    FOR ALL TO authenticated USING (private.is_staff()) WITH CHECK (private.is_staff());

DROP POLICY IF EXISTS "enrollments_select_own_or_admin" ON public.course_enrollments;
CREATE POLICY "enrollments_select_own_or_admin" ON public.course_enrollments
    FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id OR private.is_admin());
DROP POLICY IF EXISTS "enrollments_admin_all" ON public.course_enrollments;
CREATE POLICY "enrollments_admin_all" ON public.course_enrollments
    FOR ALL TO authenticated USING (private.is_admin()) WITH CHECK (private.is_admin());

DROP POLICY IF EXISTS "mocks_read_published_or_staff" ON public.mock_tests;
CREATE POLICY "mocks_read_published_or_staff" ON public.mock_tests
    FOR SELECT TO anon, authenticated USING (is_published = TRUE OR private.is_staff());
DROP POLICY IF EXISTS "mocks_staff_manage" ON public.mock_tests;
CREATE POLICY "mocks_staff_manage" ON public.mock_tests
    FOR ALL TO authenticated USING (private.is_staff()) WITH CHECK (private.is_staff());

DROP POLICY IF EXISTS "attempts_own_or_admin" ON public.mock_attempts;
CREATE POLICY "attempts_own_or_admin" ON public.mock_attempts
    FOR SELECT TO authenticated
    USING ((SELECT auth.uid()) = user_id OR private.is_admin());
DROP POLICY IF EXISTS "attempts_insert_own" ON public.mock_attempts;
CREATE POLICY "attempts_insert_own" ON public.mock_attempts
    FOR INSERT TO authenticated WITH CHECK ((SELECT auth.uid()) = user_id);

-- 7.11 legal_pages: public read, ONLY Main Admin can edit
DROP POLICY IF EXISTS "legal_public_read" ON public.legal_pages;
CREATE POLICY "legal_public_read" ON public.legal_pages
    FOR SELECT TO anon, authenticated USING (TRUE);
DROP POLICY IF EXISTS "legal_admin_write" ON public.legal_pages;
CREATE POLICY "legal_admin_write" ON public.legal_pages
    FOR ALL TO authenticated USING (private.is_admin()) WITH CHECK (private.is_admin());

-- ==============================================================================
-- 8. PRIVATE SUPABASE STORAGE BUCKET: "protected-pdfs" (ZERO PUBLIC DOWNLOADS!)
-- ==============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'protected-pdfs',
    'protected-pdfs',
    FALSE,                          -- STRICTLY PRIVATE: never generates public URLs!
    26214400,                       -- 25 MB max per PDF
    ARRAY['application/pdf']        -- PDF MIME type enforced at Storage level
)
ON CONFLICT (id) DO UPDATE SET
    public             = FALSE,
    file_size_limit    = 26214400,
    allowed_mime_types = ARRAY['application/pdf'];

-- Storage RLS 1: Admin & Editor can SELECT, INSERT, UPDATE (for upsert), and DELETE PDFs in "protected-pdfs"
DROP POLICY IF EXISTS "protected_pdfs_staff_all" ON storage.objects;
CREATE POLICY "protected_pdfs_staff_all"
ON storage.objects
FOR ALL
TO authenticated
USING (bucket_id = 'protected-pdfs' AND private.is_staff())
WITH CHECK (bucket_id = 'protected-pdfs' AND private.is_staff());

-- Storage RLS 2: Authenticated Subscribers can ONLY request short-lived signed streams for
-- (a) free documents, (b) payable documents covered by an active non-expired subscription, or (c) enrolled course handbooks.
-- Anonymous/public users have ZERO access!
DROP POLICY IF EXISTS "protected_pdfs_subscriber_read" ON storage.objects;
CREATE POLICY "protected_pdfs_subscriber_read"
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id = 'protected-pdfs'
    AND (
        private.is_staff()
        OR EXISTS (
            SELECT 1 FROM public.documents d
            WHERE d.storage_path = name
              AND (
                  (d.is_paid = FALSE AND COALESCE(d.price_bdt, 0) <= 0)
                  OR private.caller_has_active_subscription(d.category_slug, d.slug)
              )
        )
        OR EXISTS (
            SELECT 1
            FROM public.courses c
            JOIN public.course_enrollments e ON e.course_id = c.id
            WHERE c.handbook_path = name
              AND e.user_id = (SELECT auth.uid())
              AND e.status = 'active'
        )
    )
);
