// ==================== ETKİNLİK VERİLERİ ====================
const events = [
    {
        id: 1, title: "Galatasaray - Fenerbahçe", category: "futbol",
        categoryLabel: "Futbol", date: "2025-03-15", day: "15", month: "Mar",
        time: "20:00", venue: "Rams Park, İstanbul", price: 350,
        image: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=600&h=400&fit=crop",
        badge: "Çok Satan", badgeClass: "best-seller", icon: "⚽"
    },
    {
        id: 2, title: "Tarkan - Harbiye Konseri", category: "konser",
        categoryLabel: "Konser", date: "2025-04-02", day: "02", month: "Nis",
        time: "21:00", venue: "Harbiye Açıkhava, İstanbul", price: 800,
        image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=600&h=400&fit=crop",
        badge: "Son 50 Bilet", badgeClass: "limited", icon: "🎵"
    },
    {
        id: 3, title: "Beşiktaş - Trabzonspor", category: "futbol",
        categoryLabel: "Futbol", date: "2025-03-22", day: "22", month: "Mar",
        time: "19:00", venue: "Tüpraş Stadyumu, İstanbul", price: 280,
        image: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=600&h=400&fit=crop",
        badge: "", badgeClass: "", icon: "⚽"
    },
    {
        id: 4, title: "Hamlet - Shakespeare", category: "tiyatro",
        categoryLabel: "Tiyatro", date: "2025-03-28", day: "28", month: "Mar",
        time: "20:30", venue: "DasDas, İstanbul", price: 250,
        image: "https://images.unsplash.com/photo-1503095396549-807759245b35?w=600&h=400&fit=crop",
        badge: "Yeni", badgeClass: "new", icon: "🎭"
    },
    {
        id: 5, title: "Cem Yılmaz - Diamond Elite", category: "stand-up",
        categoryLabel: "Stand-Up", date: "2025-04-10", day: "10", month: "Nis",
        time: "21:00", venue: "Volkswagen Arena, İstanbul", price: 600,
        image: "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=600&h=400&fit=crop",
        badge: "Tükeniyor", badgeClass: "limited", icon: "🎤"
    },
    {
        id: 6, title: "Sezen Aksu Konseri", category: "konser",
        categoryLabel: "Konser", date: "2025-05-01", day: "01", month: "May",
        time: "21:30", venue: "KüçükÇiftlik Park, İstanbul", price: 900,
        image: "https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=600&h=400&fit=crop",
        badge: "Öne Çıkan", badgeClass: "featured", icon: "🎵"
    },
    {
        id: 7, title: "Oppenheimer (IMAX)", category: "sinema",
        categoryLabel: "Sinema", date: "2025-03-20", day: "20", month: "Mar",
        time: "18:00", venue: "Cinemaximum IMAX, Ankara", price: 120,
        image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&h=400&fit=crop",
        badge: "", badgeClass: "", icon: "🎬"
    },
    {
        id: 8, title: "MFÖ Konseri", category: "konser",
        categoryLabel: "Konser", date: "2025-04-18", day: "18", month: "Nis",
        time: "21:00", venue: "Jolly Joker, Ankara", price: 450,
        image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&h=400&fit=crop",
        badge: "", badgeClass: "", icon: "🎵"
    },
    {
        id: 9, title: "Fenerbahçe - Başakşehir", category: "futbol",
        categoryLabel: "Futbol", date: "2025-03-30", day: "30", month: "Mar",
        time: "20:30", venue: "Ülker Stadyumu, İstanbul", price: 300,
        image: "https://images.unsplash.com/photo-1431324155629-1a6deb1dec8d?w=600&h=400&fit=crop",
        badge: "", badgeClass: "", icon: "⚽"
    },
    {
        id: 10, title: "Müzik Festivali 2025", category: "festival",
        categoryLabel: "Festival", date: "2025-06-15", day: "15", month: "Haz",
        time: "14:00", venue: "Life Park, İstanbul", price: 550,
        image: "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=600&h=400&fit=crop",
        badge: "Çok Satan", badgeClass: "best-seller", icon: "🎪"
    },
    {
        id: 11, title: "Pişti - Komedi Oyunu", category: "tiyatro",
        categoryLabel: "Tiyatro", date: "2025-04-05", day: "05", month: "Nis",
        time: "20:00", venue: "Kenter Tiyatrosu, İstanbul", price: 200,
        image: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=600&h=400&fit=crop",
        badge: "", badgeClass: "", icon: "🎭"
    },
    {
        id: 12, title: "Hasan Can Kaya Stand-Up", category: "stand-up",
        categoryLabel: "Stand-Up", date: "2025-04-12", day: "12", month: "Nis",
        time: "21:00", venue: "IF Performance Hall, İstanbul", price: 400,
        image: "https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=600&h=400&fit=crop",
        badge: "Tükeniyor", badgeClass: "limited", icon: "🎤"
    }
];

// ==================== GLOBAL DEĞİŞKENLER ====================
let cart = [];
let currentEvent = null;
let ticketQty = 1;
let ticketMultiplier = 1;
let favoriteIds = JSON.parse(localStorage.getItem('ebilet_favs') || '[]');
let displayedCount = 8; // İlk gösterilecek kart sayısı
let currentFilter = 'all';
let currentSort = 'date';

// ==================== BAŞLANGIÇ ====================
document.addEventListener('DOMContentLoaded', () => {
    renderFeaturedScroller();
    renderRecommendScroller();
    renderEventList(getFilteredSorted());
    updateLoadMore();
});

// ==================== YARDIMCI FONKSİYONLAR ====================
function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('tr-TR', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
}

function formatPrice(price) {
    return '₺' + price.toLocaleString('tr-TR');
}

function getTimeAgo(dateStr) {
    const d = new Date(dateStr);
    const now = new Date();
    const diffH = Math.floor((now - d) / (1000 * 60 * 60));
    if (diffH < 1) return 'Az önce';
    if (diffH < 24) return `${diffH}s`;
    const diffD = Math.floor(diffH / 24);
    if (diffD < 7) return `${diffD}g`;
    return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
}

function getFilteredSorted() {
    let list = currentFilter === 'all'
        ? [...events]
        : events.filter(e => e.category === currentFilter);

    switch (currentSort) {
        case 'price-low':  list.sort((a, b) => a.price - b.price); break;
        case 'price-high': list.sort((a, b) => b.price - a.price); break;
        case 'name':       list.sort((a, b) => a.title.localeCompare(b.title, 'tr')); break;
        default:           list.sort((a, b) => new Date(a.date) - new Date(b.date));
    }
    return list;
}

// ==================== YATAY SCROLL KARTLARI ====================
function createScrollCard(event) {
    return `
        <div class="scroll-card" onclick="openModal(${event.id})">
            <div class="scroll-card-inner">
                <div class="scroll-card-img">
                    <img src="${event.image}" alt="${event.title}" loading="lazy"
                         onerror="this.src='https://placehold.co/400x250/f3f4f6/ccc?text=Resim+Yok'">
                    ${event.badge ? `<span class="badge-featured">${event.badge}</span>` : ''}
                    <div class="date-overlay">
                        <div class="day">${event.day}</div>
                        <div class="month">${event.month}</div>
                    </div>
                </div>
                <div class="scroll-card-body">
                    <h3>${event.title}</h3>
                    <div class="scroll-card-meta">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                        <span>${event.venue}</span>
                    </div>
                    <div class="scroll-card-price">
                        <span>${formatPrice(event.price)}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderFeaturedScroller() {
    const track = document.getElementById('featuredTrack');
    if (!track) return;
    const featured = events.filter(e => e.badge);
    track.innerHTML = featured.map(e => createScrollCard(e)).join('');
}

function renderRecommendScroller() {
    const track = document.getElementById('recommendTrack');
    if (!track) return;
    // Rastgele sıralı öneriler
    const shuffled = [...events].sort(() => Math.random() - 0.5);
    track.innerHTML = shuffled.map(e => createScrollCard(e)).join('');
}

function scrollCarousel(which, direction) {
    const trackId = which === 'featured' ? 'featuredTrack' : 'recommendTrack';
    const track = document.getElementById(trackId);
    if (!track) return;
    const amount = direction === 'left' ? -420 : 420;
    track.scrollBy({ left: amount, behavior: 'smooth' });
}

// ==================== DUAL LAYOUT EVENT LIST ====================
function createVerticalCard(event) {
    const isFav = favoriteIds.includes(event.id);
    return `
        <div class="event-card-v" data-category="${event.category}" data-id="${event.id}">
            <div class="ecv-img">
                <img src="${event.image}" alt="${event.title}" loading="lazy"
                     onerror="this.src='https://placehold.co/600x340/f3f4f6/ccc?text=Resim+Yok'">
                <div class="badge-top-left">
                    ${event.badge ? `<span class="badge ${event.badgeClass}">${event.badge}</span>` : ''}
                </div>
                <div class="date-badge">
                    <div class="day">${event.day}</div>
                    <div class="month">${event.month}</div>
                </div>
                <button class="fav-btn ${isFav ? 'liked' : ''}"
                        onclick="event.stopPropagation(); toggleFav(${event.id})">
                    ${isFav ? '❤️' : '🤍'}
                </button>
            </div>
            <div class="ecv-body">
                <div class="ecv-category">${event.icon} ${event.categoryLabel}</div>
                <h3>${event.title}</h3>
                <div class="ecv-meta">
                    <span>📅 ${formatDate(event.date)} • ${event.time}</span>
                    <span>📍 ${event.venue}</span>
                </div>
                <div class="ecv-footer">
                    <div class="ecv-price">
                        ${formatPrice(event.price)} <small>'den</small>
                    </div>
                    <button class="ecv-btn" onclick="event.stopPropagation(); openModal(${event.id})">
                        Bilet Al
                    </button>
                </div>
            </div>
        </div>
    `;
}

function createHorizontalCard(event, isFirst) {
    const isFav = favoriteIds.includes(event.id);
    let borderClass = '';
    if (event.badge && event.badgeClass === 'limited') borderClass = 'urgent-border';
    else if (event.badge && event.badgeClass === 'featured') borderClass = 'featured-border';

    return `
        <div class="event-card-h ${borderClass} ${isFirst ? 'no-border' : ''}"
             data-category="${event.category}" data-id="${event.id}"
             onclick="openModal(${event.id})">
            <div class="ech-img">
                <img src="${event.image}" alt="${event.title}" loading="lazy"
                     onerror="this.src='https://placehold.co/208x152/f3f4f6/ccc?text=Yok'">
                ${event.badge ? `<span class="badge-small">${event.badge}</span>` : ''}
            </div>
            <div class="ech-body">
                <h3>${event.title}</h3>
                <div class="ech-sub">
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    ${event.venue}
                    <span style="color:#ddd;margin:0 3px">•</span>
                    ${event.icon} ${event.categoryLabel}
                </div>
                <div class="ech-footer-row">
                    <span class="ech-price">${formatPrice(event.price)}</span>
                    <span class="ech-time">${getTimeAgo(event.date)}</span>
                </div>
            </div>
            <div class="ech-actions">
                <button class="fav-btn-h ${isFav ? 'liked' : ''}"
                        onclick="event.stopPropagation(); toggleFav(${event.id})">
                    ${isFav ? '❤️' : '🤍'}
                </button>
            </div>
        </div>
    `;
}

function renderEventList(eventsToRender) {
    const container = document.getElementById('eventList');
    if (!container) return;

    const visible = eventsToRender.slice(0, displayedCount);

    if (visible.length === 0) {
        container.innerHTML = `
            <div style="grid-column:1/-1; text-align:center; padding:60px 20px; color:var(--text-muted);">
                <div style="font-size:52px; margin-bottom:12px;">🔍</div>
                <h3 style="color:var(--text); margin-bottom:6px; font-size:16px;">Etkinlik Bulunamadı</h3>
                <p style="font-size:13px;">Farklı bir arama terimi veya kategori deneyin.</p>
            </div>
        `;
        return;
    }

    // Her kart hem vertical hem horizontal olarak oluşturulur
    // CSS hangi versiyonu gösterecek onu yönetir
    container.innerHTML = visible.map((event, i) =>
        createVerticalCard(event) + createHorizontalCard(event, i === 0)
    ).join('');

    updateLoadMore();
}

function updateLoadMore() {
    const area = document.getElementById('loadMoreArea');
    if (!area) return;
    const total = getFilteredSorted().length;
    area.style.display = displayedCount >= total ? 'none' : 'flex';
}

function 