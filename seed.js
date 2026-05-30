const supabase = require('./lib/supabase');
require('dotenv').config();

const events = [
    { title: 'Trabzonspor - Fenerbahçe', category: 'futbol', category_label: 'Futbol', date: '2025-03-15', day: '15', month: 'Mar', time: '20:00', venue: 'Şenol Güneş Spor Kompleksi, Trabzon', price: 250, image: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=600&h=400&fit=crop', badge: 'Çok Satan', badge_class: 'best-seller', icon: '⚽' },
    { title: 'Tarkan - Harbiye Konseri', category: 'konser', category_label: 'Konser', date: '2025-04-02', day: '02', month: 'Nis', time: '21:00', venue: 'Harbiye Açıkhava, İstanbul', price: 800, image: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&h=400&fit=crop', badge: 'Son 50 Bilet', badge_class: 'limited', icon: '🎵' },
    { title: 'Beşiktaş - Trabzonspor', category: 'futbol', category_label: 'Futbol', date: '2025-03-22', day: '22', month: 'Mar', time: '19:00', venue: 'Tüpraş Stadyumu, İstanbul', price: 280, image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=600&h=400&fit=crop', badge: '', badge_class: '', icon: '⚽' },
    { title: 'Hamlet - Shakespeare', category: 'tiyatro', category_label: 'Tiyatro', date: '2025-03-28', day: '28', month: 'Mar', time: '20:30', venue: 'DasDas, İstanbul', price: 250, image: 'https://images.unsplash.com/photo-1503095396549-807759245b35?w=600&h=400&fit=crop', badge: 'Yeni', badge_class: 'new', icon: '🎭' },
    { title: 'Cem Yılmaz - Diamond Elite', category: 'stand-up', category_label: 'Stand-Up', date: '2025-04-10', day: '10', month: 'Nis', time: '21:00', venue: 'Volkswagen Arena, İstanbul', price: 600, image: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=600&h=400&fit=crop', badge: 'Tükeniyor', badge_class: 'limited', icon: '🎤' },
    { title: 'Sezen Aksu Konseri', category: 'konser', category_label: 'Konser', date: '2025-05-01', day: '01', month: 'May', time: '21:30', venue: 'KüçükÇiftlik Park, İstanbul', price: 900, image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&h=400&fit=crop', badge: 'Öne Çıkan', badge_class: 'featured', icon: '🎵' },
    { title: 'Oppenheimer (IMAX)', category: 'sinema', category_label: 'Sinema', date: '2025-03-20', day: '20', month: 'Mar', time: '18:00', venue: 'Cinemaximum IMAX, Ankara', price: 120, image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&h=400&fit=crop', badge: '', badge_class: '', icon: '🎬' },
    { title: 'MFÖ Konseri', category: 'konser', category_label: 'Konser', date: '2025-04-18', day: '18', month: 'Nis', time: '21:00', venue: 'Jolly Joker, Ankara', price: 450, image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&h=400&fit=crop', badge: '', badge_class: '', icon: '🎵' },
    { title: 'Fenerbahçe - Başakşehir', category: 'futbol', category_label: 'Futbol', date: '2025-03-30', day: '30', month: 'Mar', time: '20:30', venue: 'Ülker Stadyumu, İstanbul', price: 300, image: 'https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=600&h=400&fit=crop', badge: '', badge_class: '', icon: '⚽' },
    { title: 'Müzik Festivali 2025', category: 'festival', category_label: 'Festival', date: '2025-06-15', day: '15', month: 'Haz', time: '14:00', venue: 'Life Park, İstanbul', price: 550, image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=400&fit=crop', badge: 'Çok Satan', badge_class: 'best-seller', icon: '🎪' },
    { title: 'Pişti - Komedi Oyunu', category: 'tiyatro', category_label: 'Tiyatro', date: '2025-04-05', day: '05', month: 'Nis', time: '20:00', venue: 'Kenter Tiyatrosu, İstanbul', price: 200, image: 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=600&h=400&fit=crop', badge: '', badge_class: '', icon: '🎭' },
    { title: 'Hasan Can Kaya Stand-Up', category: 'stand-up', category_label: 'Stand-Up', date: '2025-04-12', day: '12', month: 'Nis', time: '21:00', venue: 'IF Performance Hall, İstanbul', price: 400, image: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=600&h=400&fit=crop', badge: 'Tükeniyor', badge_class: 'limited', icon: '🎤' }
];

async function seed() {
    try {
        const { count } = await supabase.from('events').select('*', { count: 'exact', head: true });
        if (count > 0) {
            console.log('ℹ️  Veritabanında zaten etkinlik var, seed atlandı.');
            process.exit(0);
        }

        const { error } = await supabase.from('events').insert(events);
        if (error) throw error;

        console.log('✨ Tüm veriler başarıyla aktarıldı!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Hata:', err.message);
        process.exit(1);
    }
}

seed();
