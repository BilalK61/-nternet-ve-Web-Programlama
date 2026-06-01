-- Blok bazında koltuk: { "name": "A", "seats": 12000, "status": "open"|"closed" }
ALTER TABLE public.venues
    ADD COLUMN IF NOT EXISTS blocks JSONB NOT NULL DEFAULT '[]'::jsonb;

-- Eski open_blocks / closed_blocks verisini blocks'a taşı
UPDATE public.venues v
SET blocks = sub.merged
FROM (
    SELECT
        id,
        COALESCE((
            SELECT jsonb_agg(
                jsonb_build_object(
                    'name', elem,
                    'seats', 0,
                    'status', 'open'
                )
            )
            FROM jsonb_array_elements_text(COALESCE(v2.open_blocks, '[]'::jsonb)) AS elem
        ), '[]'::jsonb)
        ||
        COALESCE((
            SELECT jsonb_agg(
                jsonb_build_object(
                    'name', elem,
                    'seats', 0,
                    'status', 'closed'
                )
            )
            FROM jsonb_array_elements_text(COALESCE(v2.closed_blocks, '[]'::jsonb)) AS elem
        ), '[]'::jsonb) AS merged
    FROM public.venues v2
) sub
WHERE v.id = sub.id
  AND (v.blocks IS NULL OR v.blocks = '[]'::jsonb)
  AND sub.merged != '[]'::jsonb;
