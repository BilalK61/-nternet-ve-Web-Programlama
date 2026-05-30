-- Etkinlik konum alanları (il / ilçe / mahalle)
ALTER TABLE public.events
    ADD COLUMN IF NOT EXISTS il_id INTEGER REFERENCES public.iller(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS ilce_id INTEGER REFERENCES public.ilceler(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS mahalle_id INTEGER REFERENCES public.mahalleler(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS il_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS ilce_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS mahalle_name VARCHAR(150);

CREATE INDEX IF NOT EXISTS idx_events_il_id ON public.events(il_id);
CREATE INDEX IF NOT EXISTS idx_events_ilce_id ON public.events(ilce_id);
