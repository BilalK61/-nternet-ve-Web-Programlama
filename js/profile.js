
const sampleOrders = [
    { id: 'EB-284731', title: 'Galatasaray - Fenerbahçe', type: 'VIP', quantity: 2, unitPrice: 525, totalPrice: 1050, date: '15 Mart 2025', time: '20:00', venue: 'Rams Park, İstanbul', category: 'futbol', status: 'upcoming' },
    { id: 'EB-193845', title: 'Tarkan - Harbiye Konseri', type: 'Standart', quantity: 1, unitPrice: 800, totalPrice: 800, date: '02 Nisan 2025', time: '21:00', venue: 'Harbiye Açıkhava, İstanbul', category: 'konser', status: 'upcoming' },
    { id: 'EB-057291', title: 'Cem Yılmaz - Diamond Elite', type: 'Premium Loca', quantity: 2, unitPrice: 1500, totalPrice: 3000, date: '10 Nisan 2025', time: '21:00', venue: 'Volkswagen Arena, İstanbul', category: 'stand-up', status: 'upcoming' },
    { id: 'EB-849302', title: 'Beşiktaş - Trabzonspor', type: 'Standart', quantity: 3, unitPrice: 280, totalPrice: 840, date: '05 Şubat 2025', time: '19:00', venue: 'Tüpraş Stadyumu, İstanbul', category: 'futbol', status: 'completed' },
    { id: 'EB-738194', title: 'Hamlet - Shakespeare', type: 'VIP', quantity: 2, unitPrice: 375, totalPrice: 750, date: '20 Ocak 2025', time: '20:30', venue: 'DasDas, İstanbul', category: 'tiyatro', status: 'completed' },
    { id: 'EB-192837', title: 'MFÖ Konseri', type: 'Standart', quantity: 1, unitPrice: 450, totalPrice: 450, date: '15 Aralık 2024', time: '21:00', venue: 'Jolly Joker, Ankara', category: 'konser', status: 'cancelled' }
];

function loadProfile() {
    const userJson = localStorage.getItem('ebilet_user');
    if (!userJson) {
        window.location.href = 'index.html'; 
        return;
    }
    const user = JSON.parse(userJson);

    const pName = document.getElementById('profileName');
    const pEmail = document.getElementById('profileEmail');
    const pAvatar = document.getElementById('avatarCircle');
    const mcName = document.getElementById('mcName');

    if (pName) pName.textContent = user.fullName;
    if (pEmail) pEmail.textContent = user.email;
    if (mcName) mcName.textContent = user.fullName;

    if (pAvatar) {
        const initials = user.fullName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        pAvatar.textContent = initials;
    }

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
    document.querySelectorAll('.profile-tab').forEach(t => t.style.display = 'none');
    document.querySelectorAll('.ph-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.profile-menu-item').forEach(m => m.classList.remove('active'));
    document.querySelectorAll('.mobile-profile-tab').forEach(m => m.classList.remove('active'));

    const targetTab = document.getElementById(`tab-${tabName}`);
    if (targetTab) targetTab.style.display = 'block';

    if (btn) {
        btn.classList.add('active');
    } else {
        const tabs = {
            'dashboard': 0, 'tickets': 1, 'favorites': 2, 'settings': 3, 'security': 4
        };
        const idx = tabs[tabName];
        const allPhTabs = document.querySelectorAll('.ph-tab');
        if (allPhTabs[idx]) allPhTabs[idx].classList.add('active');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderRecentOrders() {
    const el = document.getElementById('recentOrders');
    if (!el) return;
    el.innerHTML = sampleOrders.slice(0, 4).map(o => `
        <div class="order-history-item">
            <div class="oh-icon">${catIcon(o.category)}</div>
            <div class="oh-details"><h4>${o.title}</h4><p>${o.type} • ${o.quantity} Bilet • ${o.date}</p></div>
            <div class="oh-right">
                <div class="oh-price">${formatPrice(o.totalPrice)}</div>
                <span class="oh-status ${o.status}">${orderStatusLabel(o.status)}</span>
            </div>
        </div>
    `).join('');
}

function renderMyTickets(filter) {
    const el = document.getElementById('myTickets');
    if (!el) return;
    let filtered = filter === 'all' ? sampleOrders : sampleOrders.filter(o => o.status === filter);
    if (filtered.length === 0) {
        el.innerHTML = `<div style="text-align:center;padding:40px;color:var(--text-muted);"><div style="font-size:48px;margin-bottom:10px;">${appIcon('ticket', 'fi-icon fi-icon-lg')}</div><p>Bu kategoride bilet bulunamadı.</p></div>`;
        return;
    }
    el.innerHTML = filtered.map(o => `
        <div class="my-ticket-card">
            <div class="my-ticket-left"><div class="mtl-day">${o.date.split(' ')[0]}</div><div class="mtl-month">${o.date.split(' ')[1]}</div><div class="mtl-year">${o.date.split(' ')[2]}</div></div>
            <div class="my-ticket-center"><h3>${catIcon(o.category, 'fi-icon fi-inline')} ${o.title}</h3><p class="mtc-meta">${appIcon('marker', 'fi-icon fi-inline')} ${o.venue}</p><p class="mtc-meta">${appIcon('clock', 'fi-icon fi-inline')} ${o.time} • ${o.type} • ${o.quantity} Bilet</p><span class="oh-status ${o.status}" style="margin-top:8px;">${orderStatusLabel(o.status)}</span></div>
            <div class="my-ticket-right"><div class="mtr-price">${formatPrice(o.totalPrice)}</div><div class="mtr-type">${o.id}</div>${o.status === 'upcoming' ? '<button class="btn-small" onclick="showToast(\'Bilet detayları gösteriliyor...\',\'success\')">Bileti Göster</button>' : '<button class="btn-small outline" onclick="showToast(\'Bilet detayları gösteriliyor...\',\'success\')">Detay</button>'}</div>
        </div>
    `).join('');
}

function filterTickets(filter, btn) {
    document.querySelectorAll('.pr-tab-filters .filter-btn').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderMyTickets(filter);
}

function renderFavorites() {
    const el = document.getElementById('favoritesGrid');
    if (!el) return;
    const favEvents = events.slice(0, 4);
    if (favEvents.length === 0) {
        el.innerHTML = `<div style="text-align:center;padding:40px;color:var(--text-muted);grid-column:1/-1;"><div style="font-size:48px;margin-bottom:10px;">${favIcon(false, 'fi-icon fi-icon-lg')}</div><p>Henüz favori etkinliğiniz yok.</p></div>`;
        return;
    }
    el.innerHTML = favEvents.map(e => createVerticalCard(e)).join('');
}

function saveSettings() { showToast('Bilgileriniz başarıyla güncellendi!', 'success'); }
function changePassword() { showToast('Şifreniz başarıyla değiştirildi!', 'success'); }
function deleteAccount() {
    if (confirm('Hesabınızı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!')) {
        showToast('Hesabınız silindi. Ana sayfaya yönlendiriliyorsunuz...', 'error');
        setTimeout(() => { window.location.href = 'index.html'; }, 2000);
    }
}
