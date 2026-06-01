-- eBilet Örnek Veriler
-- 001_schema.sql çalıştırıldıktan sonra bu dosyayı SQL Editor'de çalıştırın

-- Örnek kullanıcılar (şifreler düz metin — production'da bcrypt kullanın)
INSERT INTO public.users (full_name, email, phone, password, role)
VALUES
    ('Sistem Admin', 'admin@ebilet.com', '5550000001', 'admin123', 'superadmin'),
    ('Demo Organizatör', 'organizer@ebilet.com', '5550000002', 'org123', 'organizer'),
    ('Trabzonspor', 'trabzon@ebilet.com', '5550000003', 'org123', 'organizer')
ON CONFLICT (email) DO NOTHING;

-- Örnek etkinlikler (tablo boşsa ekle)
INSERT INTO public.events (title, category, category_label, date, day, month, time, venue, price, image, badge, badge_class, icon)
SELECT * FROM (VALUES
    ('Galatasaray - Fenerbahçe', 'futbol', 'Futbol', '2025-03-15', '15', 'Mar', '20:00', 'Rams Park, İstanbul', 350, 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=600&h=400&fit=crop', 'Derbi', 'featured', '⚽'),
    ('Tarkan - Harbiye Konseri', 'konser', 'Konser', '2025-04-02', '02', 'Nis', '21:00', 'Harbiye Açıkhava, İstanbul', 800, 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&h=400&fit=crop', 'Son 50 Bilet', 'limited', '🎵'),
    ('Beşiktaş - Trabzonspor', 'futbol', 'Futbol', '2025-03-22', '22', 'Mar', '19:00', 'Tüpraş Stadyumu, İstanbul', 280, 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=600&h=400&fit=crop', '', '', '⚽'),
    ('Hamlet - Shakespeare', 'tiyatro', 'Tiyatro', '2025-03-28', '28', 'Mar', '20:30', 'DasDas, İstanbul', 250, 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=600&h=400&fit=crop', 'Yeni', 'new', '🎭'),
    ('Cem Yılmaz - Diamond Elite', 'stand-up', 'Stand-Up', '2025-04-10', '10', 'Nis', '21:00', 'Volkswagen Arena, İstanbul', 600, 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=600&h=400&fit=crop', 'Tükeniyor', 'limited', '🎤'),
    ('Sezen Aksu Konseri', 'konser', 'Konser', '2025-05-01', '01', 'May', '21:30', 'KüçükÇiftlik Park, İstanbul', 900, 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&h=400&fit=crop', 'Öne Çıkan', 'featured', '🎵'),
    ('Oppenheimer (IMAX)', 'sinema', 'Sinema', '2025-03-20', '20', 'Mar', '18:00', 'Cinemaximum IMAX, Ankara', 120, 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&h=400&fit=crop', '', '', '🎬'),
    ('MFÖ Konseri', 'konser', 'Konser', '2025-04-18', '18', 'Nis', '21:00', 'Jolly Joker, Ankara', 450, 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&h=400&fit=crop', '', '', '🎵'),
    ('Fenerbahçe - Başakşehir', 'futbol', 'Futbol', '2025-03-30', '30', 'Mar', '20:30', 'Ülker Stadyumu, İstanbul', 300, 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=600&h=400&fit=crop', '', '', '⚽'),
    ('Müzik Festivali 2025', 'festival', 'Festival', '2025-06-15', '15', 'Haz', '14:00', 'Life Park, İstanbul', 550, 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=400&fit=crop', 'Çok Satan', 'best-seller', '🎪'),
    ('Pişti - Komedi Oyunu', 'tiyatro', 'Tiyatro', '2025-04-05', '05', 'Nis', '20:00', 'Kenter Tiyatrosu, İstanbul', 200, 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=600&h=400&fit=crop', '', '', '🎭'),
    ('Hasan Can Kaya Stand-Up', 'stand-up', 'Stand-Up', '2025-04-12', '12', 'Nis', '21:00', 'IF Performance Hall, İstanbul', 400, 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=600&h=400&fit=crop', 'Tükeniyor', 'limited', '🎤')
) AS v(title, category, category_label, date, day, month, time, venue, price, image, badge, badge_class, icon)
WHERE NOT EXISTS (SELECT 1 FROM public.events LIMIT 1);

-- Trabzonspor organizatörünü ilgili maçlara bağla (organizatör filtresi için)
UPDATE public.events e
SET organizer_id = u.id
FROM public.users u
WHERE u.full_name = 'Trabzonspor'
  AND u.role = 'organizer'
  AND e.title ILIKE '%Trabzonspor%'
  AND e.organizer_id IS NULL;

-- Örnek mekan: Trabzonspor — Papara Park (organizatör oluşturulduysa)
INSERT INTO public.venues (owner_id, name, il_name, ilce_name, mahalle_name, seat_count, block_count, open_blocks, closed_blocks, blocks)
SELECT u.id, 'Papara Park', 'Trabzon', 'Ortahisar', 'Merkez', 41500, 5,
    '["A","B","C","D"]'::jsonb, '["VIP Loca"]'::jsonb,
    '[
        {"name":"A","seats":12000,"status":"open"},
        {"name":"B","seats":11000,"status":"open"},
        {"name":"C","seats":10000,"status":"open"},
        {"name":"D","seats":8000,"status":"open"},
        {"name":"VIP Loca","seats":500,"status":"closed"}
    ]'::jsonb
FROM public.users u
WHERE u.full_name = 'Trabzonspor' AND u.role = 'organizer'
  AND NOT EXISTS (SELECT 1 FROM public.venues v WHERE v.name = 'Papara Park' AND v.owner_id = u.id);
