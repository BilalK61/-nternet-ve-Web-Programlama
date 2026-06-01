-- Mekanlar, etkinlik onay akışı, mekan kullanım talepleri

CREATE TABLE IF NOT EXISTS public.venues (
    id              SERIAL PRIMARY KEY,
    owner_id        INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    name            VARCHAR(255) NOT NULL,
    il_id           INTEGER REFERENCES public.iller(id) ON DELETE SET NULL,
    ilce_id         INTEGER REFERENCES public.ilceler(id) ON DELETE SET NULL,
    mahalle_id      INTEGER REFERENCES public.mahalleler(id) ON DELETE SET NULL,
    il_name         VARCHAR(100),
    ilce_name       VARCHAR(100),
    mahalle_name    VARCHAR(100),
    seat_count      INTEGER NOT NULL DEFAULT 0,
    block_count     INTEGER NOT NULL DEFAULT 0,
    open_blocks     JSONB NOT NULL DEFAULT '[]'::jsonb,
    closed_blocks   JSONB NOT NULL DEFAULT '[]'::jsonb,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_venues_owner ON public.venues(owner_id);

ALTER TABLE public.events
    ADD COLUMN IF NOT EXISTS venue_id INTEGER REFERENCES public.venues(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS status VARCHAR(32) NOT NULL DEFAULT 'published',
    ADD COLUMN IF NOT EXISTS status_note TEXT;

CREATE INDEX IF NOT EXISTS idx_events_status ON public.events(status);
CREATE INDEX IF NOT EXISTS idx_events_venue ON public.events(venue_id);

-- Mevcut kayıtlar yayında kalsın
UPDATE public.events SET status = 'published' WHERE status IS NULL OR status = '';

CREATE TABLE IF NOT EXISTS public.venue_booking_requests (
    id              SERIAL PRIMARY KEY,
    event_id        INTEGER NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
    venue_id        INTEGER NOT NULL REFERENCES public.venues(id) ON DELETE CASCADE,
    requester_id    INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    owner_id        INTEGER NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    owner_status    VARCHAR(20) NOT NULL DEFAULT 'pending'
                    CHECK (owner_status IN ('pending', 'approved', 'rejected')),
    owner_note      TEXT,
    responded_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (event_id)
);

CREATE INDEX IF NOT EXISTS idx_vbr_owner ON public.venue_booking_requests(owner_id);
CREATE INDEX IF NOT EXISTS idx_vbr_requester ON public.venue_booking_requests(requester_id);

ALTER TABLE public.venues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.venue_booking_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "venues_public_read"
    ON public.venues FOR SELECT
    USING (true);

CREATE POLICY "venue_booking_no_public"
    ON public.venue_booking_requests FOR ALL
    USING (false);
