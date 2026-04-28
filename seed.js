const sql = require('mssql');
require('dotenv').config();

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    options: {
        encrypt: true,
        trustServerCertificate: true
    }
};

const events = [
    { title: "Trabzonspor - Fenerbahçe", category: "futbol", categoryLabel: "Futbol", date: "2025-03-15", day: "15", month: "Mar", time: "20:00", venue: "Şenol Güneş Spor Kompleksi, Trabzon", price: 250, image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=600&h=400&fit=crop", badge: "Çok Satan", badgeClass: "best-seller", icon: "⚽" },
    { title: "Tarkan - Harbiye Konseri", category: "konser", categoryLabel: "Konser", date: "2025-04-02", day: "02", month: "Nis", time: "21:00", venue: "Harbiye Açıkhava, İstanbul", price: 800, image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&h=400&fit=crop", badge: "Son 50 Bilet", badgeClass: "limited", icon: "🎵" },
    { title: "Beşiktaş - Trabzonspor", category: "futbol", categoryLabel: "Futbol", date: "2025-03-22", day: "22", month: "Mar", time: "19:00", venue: "Tüpraş Stadyumu, İstanbul", price: 280, image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=600&h=400&fit=crop", badge: "", badgeClass: "", icon: "⚽" },
    { title: "Hamlet - Shakespeare", category: "tiyatro", categoryLabel: "Tiyatro", date: "2025-03-28", day: "28", month: "Mar", time: "20:30", venue: "DasDas, İstanbul", price: 250, image: "https://images.unsplash.com/photo-1503095396549-807759245b35?w=600&h=400&fit=crop", badge: "Yeni", badgeClass: "new", icon: "🎭" },
    { title: "Cem Yılmaz - Diamond Elite", category: "stand-up", categoryLabel: "Stand-Up", date: "2025-04-10", day: "10", month: "Nis", time: "21:00", venue: "Volkswagen Arena, İstanbul", price: 600, image: "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=600&h=400&fit=crop", badge: "Tükeniyor", badgeClass: "limited", icon: "🎤" },
    { title: "Sezen Aksu Konseri", category: "konser", categoryLabel: "Konser", date: "2025-05-01", day: "01", month: "May", time: "21:30", venue: "KüçükÇiftlik Park, İstanbul", price: 900, image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&h=400&fit=crop", badge: "Öne Çıkan", badgeClass: "featured", icon: "🎵" },
    { title: "Oppenheimer (IMAX)", category: "sinema", categoryLabel: "Sinema", date: "2025-03-20", day: "20", month: "Mar", time: "18:00", venue: "Cinemaximum IMAX, Ankara", price: 120, image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&h=400&fit=crop", badge: "", badgeClass: "", icon: "🎬" },
    { title: "MFÖ Konseri", category: "konser", categoryLabel: "Konser", date: "2025-04-18", day: "18", month: "Nis", time: "21:00", venue: "Jolly Joker, Ankara", price: 450, image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&h=400&fit=crop", badge: "", badgeClass: "", icon: "🎵" },
    { title: "Fenerbahçe - Başakşehir", category: "futbol", categoryLabel: "Futbol", date: "2025-03-30", day: "30", month: "Mar", time: "20:30", venue: "Ülker Stadyumu, İstanbul", price: 300, image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=600&h=400&fit=crop", badge: "", badgeClass: "", icon: "⚽" },
    { title: "Müzik Festivali 2025", category: "festival", categoryLabel: "Festival", date: "2025-06-15", day: "15", month: "Haz", time: "14:00", venue: "Life Park, İstanbul", price: 550, image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=400&fit=crop", badge: "Çok Satan", badgeClass: "best-seller", icon: "🎪" },
    { title: "Pişti - Komedi Oyunu", category: "tiyatro", categoryLabel: "Tiyatro", date: "2025-04-05", day: "05", month: "Nis", time: "20:00", venue: "Kenter Tiyatrosu, İstanbul", price: 200, image: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=600&h=400&fit=crop", badge: "", badgeClass: "", icon: "🎭" },
    { title: "Hasan Can Kaya Stand-Up", category: "stand-up", categoryLabel: "Stand-Up", date: "2025-04-12", day: "12", month: "Nis", time: "21:00", venue: "IF Performance Hall, İstanbul", price: 400, image: "https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=600&h=400&fit=crop", badge: "Tükeniyor", badgeClass: "limited", icon: "🎤" }
];

async function seed() {
    try {
        await sql.connect(dbConfig);
        console.log('✅ Bağlandı, veriler aktarılıyor...');

        for (const event of events) {
            await sql.query`INSERT INTO Events (title, category, categoryLabel, date, day, month, time, venue, price, image, badge, badgeClass, icon) 
                            VALUES (${event.title}, ${event.category}, ${event.categoryLabel}, ${event.date}, ${event.day}, ${event.month}, ${event.time}, ${event.venue}, ${event.price}, ${event.image}, ${event.badge}, ${event.badgeClass}, ${event.icon})`;
        }

        console.log('✨ Tüm veriler başarıyla aktarıldı!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Hata:', err.message);
        process.exit(1);
    }
}

seed();
