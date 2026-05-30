-- eBilet Supabase Şeması
-- Supabase Dashboard > SQL Editor'de çalıştırın

-- ============================================================
-- TABLOLAR
-- ============================================================

CREATE TABLE IF NOT EXISTS public.users (
    id          SERIAL PRIMARY KEY,
    full_name   VARCHAR(255) NOT NULL,
    email       VARCHAR(255) UNIQUE NOT NULL,
    phone       VARCHAR(20),
    password    VARCHAR(255) NOT NULL,
    role        VARCHAR(20) NOT NULL DEFAULT 'user'
                CHECK (role IN ('user', 'organizer', 'superadmin')),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.events (
    id              SERIAL PRIMARY KEY,
    title           VARCHAR(255) NOT NULL,
    category        VARCHAR(50),
    category_label  VARCHAR(50),
    date            VARCHAR(50),
    day             VARCHAR(10),
    month           VARCHAR(20),
    time            VARCHAR(10),
    venue           VARCHAR(255),
    price           INTEGER DEFAULT 0,
    image           TEXT,
    badge           VARCHAR(50) DEFAULT '',
    badge_class     VARCHAR(50) DEFAULT '',
    icon            VARCHAR(10),
    organizer_id    INTEGER REFERENCES public.users(id) ON DELETE SET NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ticket_types (
    id          SERIAL PRIMARY KEY,
    event_id    INTEGER NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    name        VARCHAR(100) NOT NULL,
    price       INTEGER NOT NULL DEFAULT 0,
    capacity    INTEGER NOT NULL DEFAULT 0
);

-- ============================================================
-- İNDEKSLER
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_events_category ON public.events(category);
CREATE INDEX IF NOT EXISTS idx_events_organizer ON public.events(organizer_id);
CREATE INDEX IF NOT EXISTS idx_ticket_types_event ON public.ticket_types(event_id);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- Backend service_role anahtarı RLS'i bypass eder.
-- Frontend doğrudan Supabase kullanırsa bu kurallar devreye girer.
-- ============================================================

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ticket_types ENABLE ROW LEVEL SECURITY;

-- Herkes etkinlikleri okuyabilir
CREATE POLICY "events_public_read"
    ON public.events FOR SELECT
    USING (true);

CREATE POLICY "ticket_types_public_read"
    ON public.ticket_types FOR SELECT
    USING (true);

-- Kullanıcı tablosu: doğrudan erişim kapalı (sadece backend service_role)
CREATE POLICY "users_no_public_access"
    ON public.users FOR ALL
    USING (false);
