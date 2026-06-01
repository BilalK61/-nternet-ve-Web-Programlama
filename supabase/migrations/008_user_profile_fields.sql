-- Kullanıcı profil ayarları (ad, soyad, doğum tarihi, şehir)
ALTER TABLE public.users
    ADD COLUMN IF NOT EXISTS first_name VARCHAR(255),
    ADD COLUMN IF NOT EXISTS last_name VARCHAR(255),
    ADD COLUMN IF NOT EXISTS birth_date DATE,
    ADD COLUMN IF NOT EXISTS il_id INTEGER REFERENCES public.iller(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS il_name VARCHAR(100);

-- Mevcut full_name değerlerini ad alanına taşı (soyad boş kalabilir)
UPDATE public.users
SET first_name = full_name
WHERE first_name IS NULL AND full_name IS NOT NULL;
