
let allEvents = [];
let allUsers = [];

function showAdminPanel(panelId, btn) {
    switchPanel(panelId, btn);
}

async function loadAdminData() {
    try {
        const [evRes, userRes] = await Promise.all([
            fetch('http://127.0.0.1:5000/api/admin/events?role=superadmin'),
            fetch('http://127.0.0.1:5000/api/admin/users?role=superadmin')
        ]);

        allEvents = await evRes.json();
        allUsers = userRes.ok ? await userRes.json() : [];

        renderStats();
        renderRecentEvents();
        renderEventsTable(allEvents);
        renderUsers(allUsers);
    } catch (err) {
        console.error(err);
        showToast('Veriler yüklenemedi.', 'error');
    }
}

function renderStats() {
    const organizers = allUsers.filter(u => u.role === 'organizer').length;
    const regularUsers = allUsers.filter(u => u.role === 'user').length;
    const estimatedRevenue = allEvents.reduce((sum, e) => sum + (e.price || 0) * 120, 0);

    document.getElementById('totalUsers').textContent = allUsers.length;
    document.getElementById('totalOrgs').textContent = organizers;
    document.getElementById('totalEvents').textContent = allEvents.length;
    document.getElementById('totalRevenue').textContent = formatPrice(estimatedRevenue);

    document.getElementById('userCountAll').textContent = allUsers.length;
    document.getElementById('userCountOrg').textContent = organizers;
    document.getElementById('userCountRegular').textContent = regularUsers;
}

function renderRecentEvents() {
    const table = document.getElementById('recentEventsTable');
    const recent = [...allEvents].slice(-5).reverse();

    if (!recent.length) {
        table.innerHTML = `<tr><td colspan="4" class="panel-empty">Henüz etkinlik yok</td></tr>`;
        return;
    }

    table.innerHTML = recent.map(ev => `
        <tr>
            <td>${ev.title}</td>
            <td>${ev.categoryLabel}</td>
            <td class="muted">${ev.date ? formatDate(ev.date) : '—'}</td>
            <td>${formatPrice(ev.price)}</td>
        </tr>
    `).join('');
}

function renderEventsTable(events) {
    const table = document.getElementById('adminEventsTable');
    if (!table) return;

    if (!events.length) {
        table.innerHTML = `<tr><td colspan="7" class="panel-empty">Etkinlik bulunamadı</td></tr>`;
        return;
    }

    table.innerHTML = events.map(ev => `
        <tr>
            <td class="muted">#${ev.id}</td>
            <td>${ev.title}</td>
            <td>${ev.categoryLabel}</td>
            <td class="muted">${ev.date ? formatDate(ev.date) : '—'}</td>
            <td>${formatPrice(ev.price)}</td>
            <td class="muted">${ev.organizerId ? '#' + ev.organizerId : 'Sistem'}</td>
            <td>
                <button class="panel-btn danger" onclick="deleteEventAdmin(${ev.id})">Sil</button>
            </td>
        </tr>
    `).join('');
}

function renderUsers(users) {
    const container = document.getElementById('userList');
    if (!container) return;

    if (!users.length) {
        container.innerHTML = `<div class="panel-empty">Kullanıcı bulunamadı</div>`;
        return;
    }

    container.innerHTML = users.map(u => `
        <div class="panel-list-item">
            <div class="panel-list-main">
                <div class="panel-list-name">${u.fullName}</div>
                <div class="panel-list-sub">${u.email}</div>
            </div>
            <span class="panel-tag ${u.role}">${u.role}</span>
            <span class="muted">${formatShortDate(u.createdAt)}</span>
        </div>
    `).join('');
}

function filterEvents() {
    const query = document.getElementById('eventSearch')?.value.toLowerCase().trim() || '';
    const filtered = query
        ? allEvents.filter(e =>
            e.title.toLowerCase().includes(query) ||
            e.categoryLabel?.toLowerCase().includes(query)
        )
        : allEvents;
    renderEventsTable(filtered);
}

function filterUsers() {
    const query = document.getElementById('userSearch')?.value.toLowerCase().trim() || '';
    const filtered = query
        ? allUsers.filter(u =>
            u.fullName.toLowerCase().includes(query) ||
            u.email.toLowerCase().includes(query)
        )
        : allUsers;
    renderUsers(filtered);
}

async function deleteEventAdmin(id) {
    if (!confirm('Bu etkinliği silmek istediğinize emin misiniz?')) return;

    try {
        const response = await fetch(`http://127.0.0.1:5000/api/events/${id}`, { method: 'DELETE' });
        if (response.ok) {
            showToast('Etkinlik silindi', 'success');
            loadAdminData();
        } else {
            showToast('Silme başarısız', 'error');
        }
    } catch (err) {
        showToast('Hata: ' + err.message, 'error');
    }
}
