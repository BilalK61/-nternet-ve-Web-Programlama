-- Etkinlik görselleri için Supabase Storage bucket
-- Supabase Dashboard > SQL Editor'de çalıştırın
--
-- Alternatif: Dashboard > Storage > New bucket > ad: etkinlik, Public: açık

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'etkinlik',
    'etkinlik',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 5242880,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- Herkes görselleri okuyabilir (public bucket)
CREATE POLICY "etkinlik_public_read"
    ON storage.objects FOR SELECT
    TO public
    USING (bucket_id = 'etkinlik');
