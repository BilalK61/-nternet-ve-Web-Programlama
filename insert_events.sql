
SET IDENTITY_INSERT Events ON;

IF NOT EXISTS (SELECT 1 FROM Events WHERE id = 1)
BEGIN
    INSERT INTO Events (id, title, category, categoryLabel, date, day, month, time, venue, price, image, badge, badgeClass, icon)
    VALUES 
    (1, N'Galatasaray - Fenerbahçe', N'futbol', N'Futbol', N'2025-03-15', N'15', N'Mar', N'20:00', N'Rams Park, İstanbul', 350, N'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=600&h=400&fit=crop', N'Derbi', N'featured', N'⚽'),
    (2, N'Tarkan - Harbiye Konseri', N'konser', N'Konser', N'2025-04-02', N'02', N'Nis', N'21:00', N'Harbiye Açıkhava, İstanbul', 800, N'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&h=400&fit=crop', N'Son 50 Bilet', N'limited', N'🎵'),
    (3, N'Beşiktaş - Trabzonspor', N'futbol', N'Futbol', N'2025-03-22', N'22', N'Mar', N'19:00', N'Tüpraş Stadyumu, İstanbul', 280, N'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=600&h=400&fit=crop', N'', N'', N'⚽'),
    (4, N'Hamlet - Shakespeare', N'tiyatro', N'Tiyatro', N'2025-03-28', N'28', N'Mar', N'20:30', N'DasDas, İstanbul', 250, N'https://images.unsplash.com/photo-1503095396549-807759245b35?w=600&h=400&fit=crop', N'Yeni', N'new', N'🎭'),
    (5, N'Cem Yılmaz - Diamond Elite', N'stand-up', N'Stand-Up', N'2025-04-10', N'10', N'Nis', N'21:00', N'Volkswagen Arena, İstanbul', 600, N'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=600&h=400&fit=crop', N'Tükeniyor', N'limited', N'🎤'),
    (6, N'Sezen Aksu Konseri', N'konser', N'Konser', N'2025-05-01', N'01', N'May', N'21:30', N'KüçükÇiftlik Park, İstanbul', 900, N'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&h=400&fit=crop', N'Öne Çıkan', N'featured', N'🎵'),
    (7, N'Oppenheimer (IMAX)', N'sinema', N'Sinema', N'2025-03-20', N'20', N'Mar', N'18:00', N'Cinemaximum IMAX, Ankara', 120, N'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&h=400&fit=crop', N'', N'', N'🎬'),
    (8, N'MFÖ Konseri', N'konser', N'Konser', N'2025-04-18', N'18', N'Nis', N'21:00', N'Jolly Joker, Ankara', 450, N'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&h=400&fit=crop', N'', N'', N'🎵'),
    (9, N'Fenerbahçe - Başakşehir', N'futbol', N'Futbol', N'2025-03-30', N'30', N'Mar', N'20:30', N'Ülker Stadyumu, İstanbul', 300, N'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=600&h=400&fit=crop', N'', N'', N'⚽'),
    (10, N'Müzik Festivali 2025', N'festival', N'Festival', N'2025-06-15', N'15', N'Haz', N'14:00', N'Life Park, İstanbul', 550, N'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=400&fit=crop', N'Çok Satan', N'best-seller', N'🎪'),
    (11, N'Pişti - Komedi Oyunu', N'tiyatro', N'Tiyatro', N'2025-04-05', N'05', N'Nis', N'20:00', N'Kenter Tiyatrosu, İstanbul', 200, N'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=600&h=400&fit=crop', N'', N'', N'🎭'),
    (12, N'Hasan Can Kaya Stand-Up', N'stand-up', N'Stand-Up', N'2025-04-12', N'12', N'Nis', N'21:00', N'IF Performance Hall, İstanbul', 400, N'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=600&h=400&fit=crop', N'Tükeniyor', N'limited', N'🎤');
END

SET IDENTITY_INSERT Events OFF;
