// ==================== ETKİNLİK VERİLERİ ====================
let events = [
    {
        id: 1, title: "Trabzonspor - Fenerbahçe", category: "futbol",
        categoryLabel: "Futbol", date: "2025-03-15", day: "15", month: "Mar",
        time: "20:00", venue: "Şenol Güneş Spor Kompleksi, Trabzon", price: 250,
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
    fetchEvents(); // Veritabanından verileri çek
    updateAuthUI(); // Giriş durumunu kontrol et
    renderFeaturedScroller();
    renderRecommendScroller();
    renderEventList(getFilteredSorted());
    updateLoadMore();
});

// ==================== VERİ ÇEKME ====================
async function fetchEvents() {
    try {
        const response = await fetch('http://127.0.0.1:5000/api/events');
        const data = await response.json();
        if (response.ok) {
            events = data;
            renderFeaturedScroller();
            renderRecommendScroller();
            renderEventList(getFilteredSorted());
            updateLoadMore();
        }
    } catch (err) {
        console.error('Veri çekme hatası:', err);
    }
}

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

function loadMoreEvents() {
    displayedCount += 8;
    renderEventList(getFilteredSorted());
}

function filterEvents(category, btn) {
    currentFilter = category;
    displayedCount = 8;

    // Pills
    document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    if (btn) btn.classList.add('active');

    renderEventList(getFilteredSorted());
}

function filterByCategory(category, btn, e) {
    if (e) e.preventDefault();
    currentFilter = category;
    displayedCount = 8;

    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
    if (btn) btn.classList.add('active');
    document.querySelectorAll('.mobile-cat-btn').forEach(b => b.classList.remove('active'));

    document.querySelectorAll('.mobile-cat-btn').forEach(b => {
        const text = b.textContent.toLowerCase();
        if (category === 'all' && text.includes('tümü')) b.classList.add('active');
        else if (text.includes(category)) b.classList.add('active');
    });

    document.querySelectorAll('.pill').forEach(p => {
        p.classList.remove('active');
        const pText = p.textContent.toLowerCase();
        if (category === 'all' && pText.includes('tüm')) p.classList.add('active');
        else if (pText.includes(category)) p.classList.add('active');
    });

    renderEventList(getFilteredSorted());

    const sec = document.getElementById('eventsSection');
    if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function sortEvents(value) {
    currentSort = value;
    displayedCount = 8;
    renderEventList(getFilteredSorted());
}

// ==================== ARAMA ====================
function searchEvents() {
    const desktopInput = document.getElementById('searchInput');
    const mobileInput = document.getElementById('mobileSearchInput');
    const query = (desktopInput?.value || mobileInput?.value || '').toLowerCase().trim();
    const catSelect = document.getElementById('searchCategory');
    const category = catSelect ? catSelect.value : 'all';

    let filtered = [...events];
    if (category !== 'all') {
        filtered = filtered.filter(e => e.category === category);
    }
    if (query) {
        filtered = filtered.filter(e =>
            e.title.toLowerCase().includes(query) ||
            e.venue.toLowerCase().includes(query) ||
            e.categoryLabel.toLowerCase().includes(query)
        );
    }

    displayedCount = 20;
    renderEventList(filtered);

    const sec = document.getElementById('eventsSection');
    if (sec) sec.scrollIntoView({ behavior: 'smooth' });
}

// Enter ile arama
document.addEventListener('DOMContentLoaded', () => {
    const si = document.getElementById('searchInput');
    if (si) si.addEventListener('keypress', e => { if (e.key === 'Enter') searchEvents(); });
    const msi = document.getElementById('mobileSearchInput');
    if (msi) msi.addEventListener('keypress', e => { if (e.key === 'Enter') searchEvents(); });
});

// ==================== MOBİL ARAMA TOGGLE ====================
function toggleMobileSearch() {
    const bar = document.getElementById('mobileSearchBar');
    if (bar) bar.classList.toggle('open');
}

// ==================== FAVORİ ====================
function toggleFav(id) {
    const idx = favoriteIds.indexOf(id);
    if (idx > -1) {
        favoriteIds.splice(idx, 1);
        showToast('Favorilerden çıkarıldı', 'error');
    } else {
        favoriteIds.push(id);
        showToast('Favorilere eklendi! ❤️', 'success');
    }
    localStorage.setItem('ebilet_favs', JSON.stringify(favoriteIds));
    renderEventList(getFilteredSorted());
}

// ==================== BİLET MODALI ====================
function openModal(eventId) {
    currentEvent = events.find(e => e.id === eventId);
    if (!currentEvent) return;

    ticketQty = 1;
    ticketMultiplier = 1;

    document.getElementById('modalTitle').textContent = currentEvent.title;
    document.getElementById('modalSubtitle').textContent =
        `📅 ${formatDate(currentEvent.date)} ${currentEvent.time} • 📍 ${currentEvent.venue}`;

    document.getElementById('priceStandard').textContent = formatPrice(currentEvent.price);
    document.getElementById('priceVIP').textContent = formatPrice(Math.round(currentEvent.price * 1.5));
    document.getElementById('pricePremium').textContent = formatPrice(Math.round(currentEvent.price * 2.5));

    document.getElementById('qtyDisplay').textContent = '1';

    document.querySelectorAll('.ticket-type').forEach((t, i) => {
        t.classList.toggle('selected', i === 0);
    });

    updateModalTotal();
    document.getElementById('ticketModal').classList.add('show');
}

function closeModal() {
    document.getElementById('ticketModal').classList.remove('show');
}

function selectTicketType(el, multiplier) {
    document.querySelectorAll('.ticket-type').forEach(t => t.classList.remove('selected'));
    el.classList.add('selected');
    ticketMultiplier = multiplier;
    updateModalTotal();
}

function changeQty(delta) {
    ticketQty = Math.max(1, Math.min(10, ticketQty + delta));
    document.getElementById('qtyDisplay').textContent = ticketQty;
    updateModalTotal();
}

function updateModalTotal() {
    if (!currentEvent) return;
    const total = Math.round(currentEvent.price * ticketMultiplier * ticketQty);
    document.getElementById('modalTotal').textContent = formatPrice(total);
}

// ==================== SEPET İŞLEMLERİ ====================
function addToCart() {
    if (!currentEvent) return;

    const typeNames = { 1: 'Standart', 1.5: 'VIP', 2.5: 'Premium Loca' };
    const unitPrice = Math.round(currentEvent.price * ticketMultiplier);

    cart.push({
        id: Date.now(),
        eventId: currentEvent.id,
        title: currentEvent.title,
        type: typeNames[ticketMultiplier] || 'Standart',
        quantity: ticketQty,
        unitPrice: unitPrice,
        totalPrice: unitPrice * ticketQty,
        date: formatDate(currentEvent.date),
        icon: currentEvent.icon
    });

    updateCartUI();
    closeModal();
    showToast(`${currentEvent.title} sepete eklendi! 🎉`, 'success');
}

function removeFromCart(cartItemId) {
    cart = cart.filter(item => item.id !== cartItemId);
    updateCartUI();
    showToast('Ürün sepetten çıkarıldı', 'error');
}

function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;

    const cartItemsEl = document.getElementById('cartItems');
    const cartFooterEl = document.getElementById('cartFooter');

    if (cart.length === 0) {
        cartItemsEl.innerHTML = `
            <div class="cart-empty">
                <div class="empty-icon">🛒</div>
                <h3>Sepetiniz Boş</h3>
                <p style="margin-top:6px; font-size:13px;">Harika etkinlikleri keşfetmeye başlayın!</p>
            </div>
        `;
        cartFooterEl.style.display = 'none';
    } else {
        cartItemsEl.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="ci-icon">${item.icon}</div>
                <div class="ci-details">
                    <h4>${item.title}</h4>
                    <p>${item.type} • ${item.quantity} Adet • ${item.date}</p>
                </div>
                <div class="ci-price">${formatPrice(item.totalPrice)}</div>
                <button class="ci-remove" onclick="removeFromCart(${item.id})">✕</button>
            </div>
        `).join('');
        cartFooterEl.style.display = 'block';

        const totalPrice = cart.reduce((sum, item) => sum + item.totalPrice, 0);
        document.getElementById('cartTotalPrice').textContent = formatPrice(totalPrice);
    }
}

// ==================== SEPET SİDEBAR ====================
document.addEventListener('DOMContentLoaded', () => {
    const cartBtn = document.getElementById('cartBtn');
    if (cartBtn) {
        cartBtn.addEventListener('click', () => {
            document.getElementById('cartSidebar').classList.add('open');
            document.getElementById('cartOverlay').classList.add('show');
        });
    }
});

function closeCart() {
    document.getElementById('cartSidebar').classList.remove('open');
    document.getElementById('cartOverlay').classList.remove('show');
}

function checkout() {
    if (cart.length === 0) return;
    localStorage.setItem('ebilet_cart', JSON.stringify(cart));
    showToast('Ödeme sayfasına yönlendiriliyorsunuz...', 'success');
    setTimeout(() => {
        window.location.href = 'odeme.html';
    }, 1000);
}

// ==================== AUTH MODAL ====================
document.addEventListener('DOMContentLoaded', () => {
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');

    if (loginBtn) {
        loginBtn.addEventListener('click', () => {
            document.getElementById('authModal').classList.add('show');
            switchAuthTab('login', document.querySelectorAll('.form-tab')[0]);
        });
    }
    if (registerBtn) {
        registerBtn.addEventListener('click', () => {
            document.getElementById('authModal').classList.add('show');
            switchAuthTab('register', document.querySelectorAll('.form-tab')[1]);
        });
    }
});

function closeAuthModal() {
    document.getElementById('authModal').classList.remove('show');
}

function switchAuthTab(tab, btn) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');

    document.getElementById('loginForm').style.display = tab === 'login' ? 'block' : 'none';
    document.getElementById('registerForm').style.display = tab === 'register' ? 'block' : 'none';
}

async function handleLogin() {
    const email = document.getElementById('loginEmail')?.value;
    const password = document.getElementById('loginPassword')?.value;

    if (!email || !password) {
        showToast('Lütfen tüm alanları doldurun!', 'error');
        return;
    }

    try {
        const response = await fetch('http://127.0.0.1:5000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();

        if (response.ok) {
            showToast('Başarıyla giriş yapıldı! Hoş geldiniz 👋', 'success');
            localStorage.setItem('ebilet_user', JSON.stringify(data.user));
            closeAuthModal();
            updateAuthUI();
        } else {
            showToast(data.message || 'Giriş başarısız', 'error');
        }
    } catch (err) {
        showToast('Sunucuya bağlanılamadı.', 'error');
    }
}

async function handleRegister() {
    const fullName = document.getElementById('regFullName')?.value;
    const email = document.getElementById('regEmail')?.value;
    const phone = document.getElementById('regPhone')?.value;
    const password = document.getElementById('regPassword')?.value;

    if (!fullName || !email || !password) {
        showToast('Lütfen gerekli alanları doldurun!', 'error');
        return;
    }

    try {
        const response = await fetch('http://127.0.0.1:5000/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fullName, email, phone, password })
        });
        const data = await response.json();

        if (response.ok) {
            showToast('Hesabınız oluşturuldu! Şimdi giriş yapabilirsiniz.', 'success');
            switchAuthTab('login', document.querySelectorAll('.form-tab')[0]);
        } else {
            showToast(data.message || 'Kayıt başarısız', 'error');
        }
    } catch (err) {
        showToast('Sunucuya bağlanılamadı.', 'error');
    }
}

function updateAuthUI() {
    const userJson = localStorage.getItem('ebilet_user');
    if (!userJson) return;
    
    const user = JSON.parse(userJson);
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');

    if (user && loginBtn) {
        loginBtn.innerHTML = `👤 ${user.fullName}`;
        loginBtn.onclick = () => window.location.href = 'profil.html';
        
        if (registerBtn) {
            registerBtn.textContent = '🚪 Çıkış';
            registerBtn.onclick = handleLogout;
        }
    }
}

function handleLogout() {
    localStorage.removeItem('ebilet_user');
    window.location.href = 'index.html';
}

// ==================== TOAST ====================
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    setTimeout(() => { toast.classList.remove('show'); }, 3000);
}

// ==================== MODAL/PANEL KAPATMA ====================
document.addEventListener('DOMContentLoaded', () => {
    const ticketModal = document.getElementById('ticketModal');
    if (ticketModal) {
        ticketModal.addEventListener('click', e => {
            if (e.target === ticketModal) closeModal();
        });
    }
    const authModal = document.getElementById('authModal');
    if (authModal) {
        authModal.addEventListener('click', e => {
            if (e.target === authModal) closeAuthModal();
        });
    }
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        closeModal();
        closeAuthModal();
        closeCart();
    }
});


// ================================================================
//   ÖDEME + PROFİL SAYFASI FONKSİYONLARI
//   (Bunlar önceki script.js'den aynen korunmuş)
// ================================================================

const sampleOrders = [
    { id: 'EB-284731', title: 'Galatasaray - Fenerbahçe', type: 'VIP', quantity: 2, unitPrice: 525, totalPrice: 1050, date: '15 Mart 2025', time: '20:00', venue: 'Rams Park, İstanbul', icon: '⚽', status: 'upcoming' },
    { id: 'EB-193845', title: 'Tarkan - Harbiye Konseri', type: 'Standart', quantity: 1, unitPrice: 800, totalPrice: 800, date: '02 Nisan 2025', time: '21:00', venue: 'Harbiye Açıkhava, İstanbul', icon: '🎵', status: 'upcoming' },
    { id: 'EB-057291', title: 'Cem Yılmaz - Diamond Elite', type: 'Premium Loca', quantity: 2, unitPrice: 1500, totalPrice: 3000, date: '10 Nisan 2025', time: '21:00', venue: 'Volkswagen Arena, İstanbul', icon: '🎤', status: 'upcoming' },
    { id: 'EB-849302', title: 'Beşiktaş - Trabzonspor', type: 'Standart', quantity: 3, unitPrice: 280, totalPrice: 840, date: '05 Şubat 2025', time: '19:00', venue: 'Tüpraş Stadyumu, İstanbul', icon: '⚽', status: 'completed' },
    { id: 'EB-738194', title: 'Hamlet - Shakespeare', type: 'VIP', quantity: 2, unitPrice: 375, totalPrice: 750, date: '20 Ocak 2025', time: '20:30', venue: 'DasDas, İstanbul', icon: '🎭', status: 'completed' },
    { id: 'EB-192837', title: 'MFÖ Konseri', type: 'Standart', quantity: 1, unitPrice: 450, totalPrice: 450, date: '15 Aralık 2024', time: '21:00', venue: 'Jolly Joker, Ankara', icon: '🎵', status: 'cancelled' }
];

let currentStep = 1;
let selectedPayment = 'card';
let selectedInstallment = 1;
let couponApplied = false;
let checkoutTotal = 0;

function loadCheckout() {
    const savedCart = JSON.parse(localStorage.getItem('ebilet_cart') || '[]');
    if (savedCart.length === 0) {
        const demoCart = [
            { icon: '⚽', title: 'Galatasaray - Fenerbahçe', type: 'VIP', quantity: 2, unitPrice: 525, totalPrice: 1050, date: '15 Mart 2025' },
            { icon: '🎵', title: 'Tarkan - Harbiye Konseri', type: 'Standart', quantity: 1, unitPrice: 800, totalPrice: 800, date: '02 Nisan 2025' }
        ];
        renderOrderSummary(demoCart);
    } else {
        renderOrderSummary(savedCart);
    }
}

function renderOrderSummary(items) {
    const el = document.getElementById('orderItems');
    if (!el) return;
    el.innerHTML = items.map(item => `
        <div class="order-item">
            <div class="oi-icon">${item.icon}</div>
            <div class="oi-details"><h4>${item.title}</h4><p>${item.type} • ${item.quantity} Adet</p></div>
            <div class="oi-price">${formatPrice(item.totalPrice)}</div>
        </div>
    `).join('');

    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const serviceFee = Math.round(subtotal * 0.05);
    checkoutTotal = subtotal + serviceFee;

    const sub = document.getElementById('subtotal');
    const fee = document.getElementById('serviceFee');
    const tot = document.getElementById('orderTotal');
    if (sub) sub.textContent = formatPrice(subtotal);
    if (fee) fee.textContent = formatPrice(serviceFee);
    if (tot) tot.textContent = formatPrice(checkoutTotal);

    updateInstallments(checkoutTotal);
}

function updateInstallments(total) {
    const el1 = document.getElementById('inst1');
    const el3 = document.getElementById('inst3');
    const el6 = document.getElementById('inst6');
    const el9 = document.getElementById('inst9');
    if (el1) el1.textContent = formatPrice(total);
    if (el3) el3.textContent = `${formatPrice(Math.round(total / 3))} x 3`;
    if (el6) el6.textContent = `${formatPrice(Math.round(total / 6))} x 6`;
    if (el9) el9.textContent = `${formatPrice(Math.round(total / 9))} x 9`;
}

function goToStep(step) {
    if (step === 2 && currentStep === 1) {
        const fields = ['firstName', 'lastName', 'email', 'phone', 'tcNo'];
        for (const f of fields) {
            const el = document.getElementById(f);
            if (el && !el.value) { showToast('Lütfen tüm alanları doldurun!', 'error'); return; }
        }
    }
    if (step === 3 && currentStep === 2) {
        if (selectedPayment === 'card') {
            const cardFields = ['cardName', 'cardNumber', 'cardExpiry', 'cardCVV'];
            for (const f of cardFields) {
                const el = document.getElementById(f);
                if (el && !el.value) { showToast('Lütfen kart bilgilerini doldurun!', 'error'); return; }
            }
        }
        completePayment();
        return;
    }

    document.querySelectorAll('.step-panel').forEach(p => p.style.display = 'none');
    const panel = document.getElementById(`stepPanel${step}`);
    if (panel) panel.style.display = 'block';

    document.querySelectorAll('.checkout-step').forEach((s, i) => {
        s.classList.remove('active', 'completed');
        if (i < step) s.classList.add('completed');
        if (i === step - 1) s.classList.add('active');
    });
    document.querySelectorAll('.step-line').forEach((l, i) => {
        l.classList.toggle('active', i < step - 1);
    });

    currentStep = step;
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function selectPayment(el, method) {
    document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('selected'));
    el.classList.add('selected');
    selectedPayment = method;

    const cf = document.getElementById('cardForm');
    const cp = document.getElementById('cardPayment');
    const tf = document.getElementById('transferForm');
    const mf = document.getElementById('mobileForm');
    if (cf) cf.style.display = method === 'card' ? 'block' : 'none';
    if (cp) cp.style.display = method === 'card' ? 'block' : 'none';
    if (tf) tf.style.display = method === 'transfer' ? 'block' : 'none';
    if (mf) mf.style.display = method === 'mobile' ? 'block' : 'none';
}

function selectInstallment(el, count) {
    document.querySelectorAll('.installment-option').forEach(o => o.classList.remove('selected'));
    el.classList.add('selected');
    selectedInstallment = count;
}

function updateCardPreview() {
    const name = document.getElementById('cardName');
    const number = document.getElementById('cardNumber');
    const expiry = document.getElementById('cardExpiry');
    const nd = document.getElementById('cardNameDisplay');
    const nnd = document.getElementById('cardNumberDisplay');
    const ed = document.getElementById('cardExpiryDisplay');

    if (nd) nd.textContent = (name?.value || 'AD SOYAD').toUpperCase();
    if (nnd) nnd.textContent = number?.value || '•••• •••• •••• ••••';
    if (ed) ed.textContent = expiry?.value || 'MM/YY';
}

function formatCardNumber(input) {
    let v = input.value.replace(/\D/g, '');
    v = v.replace(/(.{4})/g, '$1 ').trim();
    input.value = v;
}

function formatExpiry(input) {
    let v = input.value.replace(/\D/g, '');
    if (v.length >= 2) v = v.substring(0, 2) + '/' + v.substring(2);
    input.value = v;
}

function applyCoupon() {
    const code = document.getElementById('couponCode')?.value.trim().toUpperCase();
    if (code === 'HOSGELDIN') {
        if (couponApplied) { showToast('Bu kupon zaten uygulanmış!', 'error'); return; }
        couponApplied = true;
        const discount = Math.round(checkoutTotal * 0.1);
        checkoutTotal -= discount;

        const dr = document.getElementById('discountRow');
        const da = document.getElementById('discountAmount');
        const ot = document.getElementById('orderTotal');
        if (dr) dr.style.display = 'flex';
        if (da) da.textContent = `-${formatPrice(discount)}`;
        if (ot) ot.textContent = formatPrice(checkoutTotal);

        updateInstallments(checkoutTotal);
        showToast('Kupon uygulandı! %10 indirim kazandınız 🎉', 'success');
    } else {
        showToast('Geçersiz kupon kodu!', 'error');
    }
}

function completePayment() {
    const orderNum = 'EB-' + Math.floor(100000 + Math.random() * 900000);
    const on = document.getElementById('orderNumber');
    if (on) on.textContent = orderNum;

    const email = document.getElementById('email');
    const ce = document.getElementById('confirmEmail');
    if (ce && email) ce.textContent = email.value;

    const tb = document.getElementById('ticketPreviewBody');
    const fn = document.getElementById('firstName');
    const ln = document.getElementById('lastName');
    if (tb) {
        tb.innerHTML = `
            <div class="tp-row"><span class="tp-label">Sipariş No</span><span class="tp-value">${orderNum}</span></div>
            <div class="tp-row"><span class="tp-label">Ad Soyad</span><span class="tp-value">${fn?.value || ''} ${ln?.value || ''}</span></div>
            <div class="tp-row"><span class="tp-label">Toplam</span><span class="tp-value">${formatPrice(checkoutTotal)}</span></div>
            <div class="tp-row"><span class="tp-label">Ödeme</span><span class="tp-value">${selectedPayment === 'card' ? 'Kredi Kartı' : selectedPayment === 'transfer' ? 'Havale/EFT' : 'Mobil Ödeme'}</span></div>
            <div class="tp-row"><span class="tp-label">Tarih</span><span class="tp-value">${new Date().toLocaleDateString('tr-TR')}</span></div>
        `;
    }

    const summary = document.getElementById('orderSummary');
    if (summary) summary.style.display = 'none';

    localStorage.removeItem('ebilet_cart');
    goToStep(3);
    showToast('Ödeme başarıyla tamamlandı! 🎉', 'success');
}

// ── PROFİL ──
function loadProfile() {
    const userJson = localStorage.getItem('ebilet_user');
    if (!userJson) {
        window.location.href = 'index.html'; // Giriş yapılmamışsa ana sayfaya at
        return;
    }
    const user = JSON.parse(userJson);

    // Profil Kartı Bilgileri
    const pName = document.getElementById('profileName');
    const pEmail = document.getElementById('profileEmail');
    const pAvatar = document.getElementById('avatarCircle');
    const mcName = document.getElementById('mcName');

    if (pName) pName.textContent = user.fullName;
    if (pEmail) pEmail.textContent = user.email;
    if (mcName) mcName.textContent = user.fullName;
    
    // Avatar baş harfleri (Örn: "Bilal Kahraman" -> "BK")
    if (pAvatar) {
        const initials = user.fullName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        pAvatar.textContent = initials;
    }

    // Ayarlar Formu Bilgileri (profil.html'deki ID'lerle tam uyumlu)
    const setFirstName = document.getElementById('settingFirstName');
    const setEmail = document.getElementById('settingEmail');
    const setPhone = document.getElementById('settingPhone');
    
    if (setFirstName) setFirstName.value = user.fullName;
    if (setEmail) setEmail.value = user.email;
    if (setPhone) setPhone.value = user.phone || '';

    renderRecentOrders();
    renderMyTickets('all');
    renderFavorites();
}

function showProfileTab(tabName, btn) {
    // 1. Tüm tab içeriklerini gizle
    document.querySelectorAll('.profile-tab').forEach(t => t.style.display = 'none');
    
    // 2. Tüm üst sekmelerin (ph-tab) aktifliğini kaldır
    document.querySelectorAll('.ph-tab').forEach(t => t.classList.remove('active'));
    
    // 3. Varsa yan menü öğelerinin aktifliğini kaldır
    
    document.querySelectorAll('.profile-menu-item').forEach(m => m.classList.remove('active'));
    
    // 4. Varsa mobil tab öğelerinin aktifliğini kaldır
    document.querySelectorAll('.mobile-profile-tab').forEach(m => m.classList.remove('active'));
    
    // 5. İlgili içeriği göster
    const targetTab = document.getElementById(`tab-${tabName}`);
    if (targetTab) targetTab.style.display = 'block';
    
    // 6. Tıklanan butonu aktif yap
    if (btn) {
        btn.classList.add('active');
    } else {
        // Eğer buton dışarıdan tetiklendiyse (Örn: "Tümünü Gör" butonu), ilgili ph-tab'ı bul ve aktif yap
        const tabs = {
            'dashboard': 0, 'tickets': 1, 'favorites': 2, 'settings': 3, 'security': 4
        };
        const idx = tabs[tabName];
        const allPhTabs = document.querySelectorAll('.ph-tab');
        if (allPhTabs[idx]) allPhTabs[idx].classList.add('active');
    }
    
    // Sayfayı yukarı kaydır (mobilde kullanışlı)
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderRecentOrders() {
    const el = document.getElementById('recentOrders');
    if (!el) return;
    el.innerHTML = sampleOrders.slice(0, 4).map(o => `
        <div class="order-history-item">
            <div class="oh-icon">${o.icon}</div>
            <div class="oh-details"><h4>${o.title}</h4><p>${o.type} • ${o.quantity} Bilet • ${o.date}</p></div>
            <div class="oh-right">
                <div class="oh-price">${formatPrice(o.totalPrice)}</div>
                <span class="oh-status ${o.status}">${o.status === 'upcoming' ? '📅 Yaklaşan' : o.status === 'completed' ? '✅ Tamamlandı' : '❌ İptal'}</span>
            </div>
        </div>
    `).join('');
}

function renderMyTickets(filter) {
    const el = document.getElementById('myTickets');
    if (!el) return;
    let filtered = filter === 'all' ? sampleOrders : sampleOrders.filter(o => o.status === filter);
    if (filtered.length === 0) {
        el.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-muted);"><div style="font-size:48px;margin-bottom:10px;">🎫</div><p>Bu kategoride bilet bulunamadı.</p></div>';
        return;
    }
    el.innerHTML = filtered.map(o => `
        <div class="my-ticket-card">
            <div class="my-ticket-left"><div class="mtl-day">${o.date.split(' ')[0]}</div><div class="mtl-month">${o.date.split(' ')[1]}</div><div class="mtl-year">${o.date.split(' ')[2]}</div></div>
            <div class="my-ticket-center"><h3>${o.icon} ${o.title}</h3><p class="mtc-meta">📍 ${o.venue}</p><p class="mtc-meta">🕐 ${o.time} • ${o.type} • ${o.quantity} Bilet</p><span class="oh-status ${o.status}" style="margin-top:8px;">${o.status === 'upcoming' ? '📅 Yaklaşan' : o.status === 'completed' ? '✅ Tamamlandı' : '❌ İptal Edildi'}</span></div>
            <div class="my-ticket-right"><div class="mtr-price">${formatPrice(o.totalPrice)}</div><div class="mtr-type">${o.id}</div>${o.status === 'upcoming' ? '<button class="btn-small" onclick="showToast(\'Bilet detayları gösteriliyor...\',\'success\')">Bileti Göster</button>' : '<button class="btn-small outline" onclick="showToast(\'Bilet detayları gösteriliyor...\',\'success\')">Detay</button>'}</div>
        </div>
    `).join('');
}

function filterTickets(filter, btn) {
    document.querySelectorAll('.ticket-filters .pill').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderMyTickets(filter);
}

function renderFavorites() {
    const el = document.getElementById('favoritesGrid');
    if (!el) return;
    const favEvents = events.slice(0, 4);
    if (favEvents.length === 0) {
        el.innerHTML = '<div style="text-align:center;padding:40px;color:var(--text-muted);grid-column:1/-1;"><div style="font-size:48px;margin-bottom:10px;">❤️</div><p>Henüz favori etkinliğiniz yok.</p></div>';
        return;
    }
    el.innerHTML = favEvents.map(e => createVerticalCard(e)).join('');
}

function saveSettings() { showToast('Bilgileriniz başarıyla güncellendi! ✅', 'success'); }
function changePassword() { showToast('Şifreniz başarıyla değiştirildi! 🔐', 'success'); }
function deleteAccount() {
    if (confirm('Hesabınızı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!')) {
        showToast('Hesabınız silindi. Ana sayfaya yönlendiriliyorsunuz...', 'error');
        setTimeout(() => { window.location.href = 'index.html'; }, 2000);
    }
}
function handleLogout() {
    showToast('Çıkış yapıldı. Güle güle! 👋', 'success');
    setTimeout(() => { window.location.href = 'index.html'; }, 1500);
}