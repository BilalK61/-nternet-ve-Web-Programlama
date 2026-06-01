
let profileUser = null;
let profileTickets = [];

async function refreshProfileUser(user) {
    if (!user?.id) return user;
    try {
        const res = await fetch(`${API_BASE}/api/users/${user.id}`);
        if (res.ok) {
            const fresh = await res.json();
            localStorage.setItem('ebilet_user', JSON.stringify(fresh));
            return fresh;
        }
    } catch (err) {
        console.warn('Profil yenileme:', err);
    }
    return user;
}

async function loadProfile() {
    const userJson = localStorage.getItem('ebilet_user');
    if (!userJson) {
        window.location.href = 'index.html';
        return;
    }

    profileUser = await refreshProfileUser(JSON.parse(userJson));
    if (profileUser.role === 'superadmin') {
        window.location.href = 'admin.html';
        return;
    }
    if (profileUser.role === 'organizer') {
        window.location.href = 'organizator.html';
        return;
    }

    if (!events.length && typeof fetchEvents === 'function') {
        await fetchEvents();
    }

    const orders = getOrdersForUser(profileUser.id);
    const stats = computeOrderStats(orders);
    profileTickets = stats.tickets;

    renderProfileHeader(profileUser, stats);
    renderMembership(profileUser, stats);
    await initProfileSettings(profileUser);
    renderRecentOrders();
    renderMyTickets('all');
    renderFavorites();
}

function splitFullName(fullName) {
    const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return { first: '', last: '' };
    if (parts.length === 1) return { first: parts[0], last: '' };
    const last = parts.pop();
    return { first: parts.join(' '), last };
}

function formatBirthDateForInput(birthDate) {
    if (!birthDate) return '';
    const d = new Date(birthDate);
    if (Number.isNaN(d.getTime())) return '';
    return d.toISOString().slice(0, 10);
}

async function initProfileSettings(user) {
    await loadIller('settingCity');
    populateProfileSettings(user);
}

function populateProfileSettings(user) {
    const first = user.firstName || splitFullName(user.fullName).first;
    const last = user.lastName || splitFullName(user.fullName).last;

    const setFirstName = document.getElementById('settingFirstName');
    const setLastName = document.getElementById('settingLastName');
    const setEmail = document.getElementById('settingEmail');
    const setPhone = document.getElementById('settingPhone');
    const setBirth = document.getElementById('settingBirthdate');
    const setCity = document.getElementById('settingCity');

    if (setFirstName) setFirstName.value = first;
    if (setLastName) setLastName.value = last;
    if (setEmail) setEmail.value = user.email || '';
    if (setPhone) setPhone.value = user.phone || '';
    if (setBirth) setBirth.value = formatBirthDateForInput(user.birthDate);
    if (setCity && user.ilId) setCity.value = String(user.ilId);
}

function renderProfileHeader(user, stats) {
    const pName = document.getElementById('profileName');
    const pEmail = document.getElementById('profileEmail');
    const pAvatar = document.getElementById('avatarCircle');
    const badge = document.getElementById('profileMemberBadge');
    const tier = getMembershipTier({
        totalSpent: stats.totalSpent,
        ticketCount: stats.ticketCount,
        role: user.role
    });

    if (pName) pName.textContent = user.fullName;
    if (pEmail) pEmail.textContent = user.email;
    if (badge) badge.innerHTML = `<i class="fi fi-rr-star fi-icon fi-inline"></i> ${tier.label}`;

    if (pAvatar) {
        const initials = user.fullName.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
        pAvatar.textContent = initials;
    }

    const totalTickets = document.getElementById('totalTickets');
    const upcomingEvents = document.getElementById('upcomingEvents');
    const totalFavs = document.getElementById('totalFavs');
    const totalSpent = document.getElementById('totalSpent');

    const favCount = (JSON.parse(localStorage.getItem('ebilet_favs') || '[]')).length;
    if (totalTickets) totalTickets.textContent = String(stats.ticketCount);
    if (upcomingEvents) upcomingEvents.textContent = String(stats.upcomingEvents);
    if (totalFavs) totalFavs.textContent = String(favCount);
    if (totalSpent) totalSpent.textContent = formatPrice(stats.totalSpent);

}

function renderMembership(user, stats) {
    const mcName = document.getElementById('mcName');
    const mcLevel = document.getElementById('mcLevel');
    const mcSince = document.getElementById('mcSince');
    const mcRole = document.getElementById('mcRole');
    const mcProgressTarget = document.getElementById('mcProgressTarget');
    const mcProgressPoints = document.getElementById('mcProgressPoints');
    const mcProgressFill = document.getElementById('mcProgressFill');

    const tier = getMembershipTier({
        totalSpent: stats.totalSpent,
        ticketCount: stats.ticketCount,
        role: user.role
    });

    if (mcName) mcName.textContent = user.fullName;
    if (mcLevel) mcLevel.innerHTML = `<i class="fi fi-rr-star fi-icon fi-inline"></i> ${tier.label}`;
    if (mcSince) {
        mcSince.textContent = tier.sinceNote
            || `Üye olma: ${formatMemberSince(user.createdAt)} • ${roleLabelTr(user.role)}`;
    }
    if (mcRole) mcRole.textContent = roleLabelTr(user.role);

    if (mcProgressTarget) {
        mcProgressTarget.textContent = tier.nextLabel || 'En üst seviye';
    }
    if (mcProgressPoints) {
        mcProgressPoints.textContent = tier.nextLabel
            ? `${tier.pointsLeft} puan kaldı`
            : 'Tamamlandı';
    }
    if (mcProgressFill) {
        mcProgressFill.style.width = `${tier.progress}%`;
    }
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
            dashboard: 0, tickets: 1, favorites: 2, settings: 3, security: 4
        };
        const idx = tabs[tabName];
        const allPhTabs = document.querySelectorAll('.ph-tab');
        if (allPhTabs[idx]) allPhTabs[idx].classList.add('active');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function ticketDayMonth(o) {
    if (o.day && o.month) {
        return { day: o.day, month: o.month, year: '' };
    }
    const parts = (o.date || '').split(' ');
    return {
        day: parts[0] || '—',
        month: parts[1] || '',
        year: parts[2] || ''
    };
}

function renderRecentOrders() {
    const el = document.getElementById('recentOrders');
    if (!el) return;

    const recent = profileTickets.slice(0, 4);
    if (!recent.length) {
        el.innerHTML = `<p class="muted" style="padding:12px 0;">Henüz siparişiniz yok. Etkinlik seçip ödeme yapın.</p>`;
        return;
    }

    el.innerHTML = recent.map(o => `
        <div class="order-history-item">
            <div class="oh-icon">${catIcon(o.category)}</div>
            <div class="oh-details"><h4>${escapeHtml(o.title)}</h4><p>${escapeHtml(o.type)} • ${o.quantity} Bilet • ${escapeHtml(o.date)}</p></div>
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

    let filtered = filter === 'all'
        ? profileTickets
        : profileTickets.filter(o => o.status === filter);

    if (!filtered.length) {
        el.innerHTML = `<div style="text-align:center;padding:40px;color:var(--text-muted);"><div style="font-size:48px;margin-bottom:10px;">${appIcon('ticket', 'fi-icon fi-icon-lg')}</div><p>Bu kategoride bilet bulunamadı.</p></div>`;
        return;
    }

    el.innerHTML = filtered.map(o => {
        const { day, month, year } = ticketDayMonth(o);
        return `
        <div class="my-ticket-card">
            <div class="my-ticket-left"><div class="mtl-day">${escapeHtml(day)}</div><div class="mtl-month">${escapeHtml(month)}</div><div class="mtl-year">${escapeHtml(year)}</div></div>
            <div class="my-ticket-center"><h3>${catIcon(o.category, 'fi-icon fi-inline')} ${escapeHtml(o.title)}</h3><p class="mtc-meta">${appIcon('marker', 'fi-icon fi-inline')} ${escapeHtml(o.venue || '—')}</p><p class="mtc-meta">${appIcon('clock', 'fi-icon fi-inline')} ${escapeHtml(o.time || '—')} • ${escapeHtml(o.type)} • ${o.quantity} Bilet</p><span class="oh-status ${o.status}" style="margin-top:8px;">${orderStatusLabel(o.status)}</span></div>
            <div class="my-ticket-right"><div class="mtr-price">${formatPrice(o.totalPrice)}</div><div class="mtr-type">${escapeHtml(o.orderId)}</div>${o.status === 'upcoming' ? '<button class="btn-small" onclick="showToast(\'Bilet detayları gösteriliyor...\',\'success\')">Bileti Göster</button>' : '<button class="btn-small outline" onclick="showToast(\'Bilet detayları gösteriliyor...\',\'success\')">Detay</button>'}</div>
        </div>`;
    }).join('');
}

function filterTickets(filter, btn) {
    document.querySelectorAll('.pr-tab-filters .filter-btn').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderMyTickets(filter);
}

function renderFavorites() {
    const el = document.getElementById('favoritesGrid');
    if (!el) return;

    const favIds = JSON.parse(localStorage.getItem('ebilet_favs') || '[]');
    const favEvents = events.filter(e => favIds.includes(e.id));

    if (!favEvents.length) {
        el.innerHTML = `<div style="text-align:center;padding:40px;color:var(--text-muted);grid-column:1/-1;"><div style="font-size:48px;margin-bottom:10px;">${favIcon(false, 'fi-icon fi-icon-lg')}</div><p>Henüz favori etkinliğiniz yok.</p></div>`;
        return;
    }
    el.innerHTML = favEvents.map(e => createVerticalCard(e)).join('');
}

async function saveSettings() {
    if (!profileUser?.id) {
        showToast('Oturum bulunamadı.', 'error');
        return;
    }

    const firstName = document.getElementById('settingFirstName')?.value.trim();
    const lastName = document.getElementById('settingLastName')?.value.trim();
    const email = document.getElementById('settingEmail')?.value.trim();
    const phone = document.getElementById('settingPhone')?.value.trim();
    const birthDate = document.getElementById('settingBirthdate')?.value || null;
    const citySelect = document.getElementById('settingCity');
    const ilId = citySelect?.value ? parseInt(citySelect.value, 10) : null;

    if (!firstName || !lastName) {
        showToast('Ad ve soyad zorunludur.', 'error');
        return;
    }
    if (!email) {
        showToast('E-posta zorunludur.', 'error');
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/users/${profileUser.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ firstName, lastName, email, phone, birthDate, ilId })
        });
        const data = await res.json();

        if (!res.ok) {
            showToast(data.message || 'Kayıt başarısız.', 'error');
            return;
        }

        profileUser = data.user;
        localStorage.setItem('ebilet_user', JSON.stringify(profileUser));

        const orders = getOrdersForUser(profileUser.id);
        const stats = computeOrderStats(orders);
        renderProfileHeader(profileUser, stats);
        renderMembership(profileUser, stats);
        populateProfileSettings(profileUser);

        if (typeof updateAuthUI === 'function') updateAuthUI();
        showToast('Bilgileriniz başarıyla güncellendi!', 'success');
    } catch (err) {
        console.error(err);
        showToast('Sunucuya bağlanılamadı.', 'error');
    }
}
function changePassword() { showToast('Şifreniz başarıyla değiştirildi!', 'success'); }
function deleteAccount() {
    if (confirm('Hesabınızı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz!')) {
        showToast('Hesabınız silindi. Ana sayfaya yönlendiriliyorsunuz...', 'error');
        setTimeout(() => { window.location.href = 'index.html'; }, 2000);
    }
}
