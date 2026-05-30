-- Türkiye il / ilçe / semt / mahalle hiyerarşisi
-- JSON yapısı: il → towns (ilçe) → districts (semt) → quarters (mahalle)

CREATE TABLE IF NOT EXISTS public.iller (
    id              SERIAL PRIMARY KEY,
    name            VARCHAR(100) NOT NULL UNIQUE,
    alpha_2_code    VARCHAR(10) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS public.ilceler (
    id      SERIAL PRIMARY KEY,
    il_id   INTEGER NOT NULL REFERENCES public.iller(id) ON DELETE CASCADE,
    name    VARCHAR(100) NOT NULL,
    UNIQUE (il_id, name)
);

CREATE TABLE IF NOT EXISTS public.semtler (
    id          SERIAL PRIMARY KEY,
    ilce_id     INTEGER NOT NULL REFERENCES public.ilceler(id) ON DELETE CASCADE,
    name        VARCHAR(150) NOT NULL,
    UNIQUE (ilce_id, name)
);

CREATE TABLE IF NOT EXISTS public.mahalleler (
    id          SERIAL PRIMARY KEY,
    semt_id     INTEGER NOT NULL REFERENCES public.semtler(id) ON DELETE CASCADE,
    name        VARCHAR(150) NOT NULL,
    UNIQUE (semt_id, name)
);

CREATE INDEX IF NOT EXISTS idx_ilceler_il_id ON public.ilceler(il_id);
CREATE INDEX IF NOT EXISTS idx_semtler_ilce_id ON public.semtler(ilce_id);
CREATE INDEX IF NOT EXISTS idx_mahalleler_semt_id ON public.mahalleler(semt_id);

ALTER TABLE public.iller ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ilceler ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.semtler ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mahalleler ENABLE ROW LEVEL SECURITY;

CREATE POLICY "iller_public_read"
    ON public.iller FOR SELECT USING (true);

CREATE POLICY "ilceler_public_read"
    ON public.ilceler FOR SELECT USING (true);

CREATE POLICY "semtler_public_read"
    ON public.semtler FOR SELECT USING (true);

CREATE POLICY "mahalleler_public_read"
    ON public.mahalleler FOR SELECT USING (true);
