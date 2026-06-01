let myVenues = [];
let allVenues = [];

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function addVenueBlockRow(data = {}) {
    const container = document.getElementById('venueBlockRows');
    if (!container) return;

    const row = document.createElement('div');
    row.className = 'panel-block-row';
    const name = escapeHtml(data.name || '');
    const seats = data.seats != null && data.seats !== '' ? Number(data.seats) : '';
    const isClosed = data.status === 'closed';

    row.innerHTML = `
        <input type="text" class="vb-name" placeholder="Blok adı (A, Kuzey…)" value="${name}" required>
        <input type="number" class="vb-seats" placeholder="Koltuk" min="0" value="${seats}">
        <select class="vb-status">
            <option value="open" ${!isClosed ? 'selected' : ''}>Açık</option>
            <option value="closed" ${isClosed ? 'selected' : ''}>Kapalı</option>
        </select>
        <button type="button" class="panel-ticket-remove" title="Sil" onclick="this.closest('.panel-block-row').remove(); updateVenueSeatTotal()">×</button>
    `;

    container.appendChild(row);
    row.querySelectorAll('input, select').forEach(el => {
        el.addEventListener('input', updateVenueSeatTotal);
        el.addEventListener('change', updateVenueSeatTotal);
    });
    updateVenueSeatTotal();
}

function collectVenueBlocks() {
    return [...document.querySelectorAll('#venueBlockRows .panel-block-row')].map(row => ({
        name: row.querySelector('.vb-name')?.value.trim() || '',
        seats: parseInt(row.querySelector('.vb-seats')?.value, 10) || 0,
        status: row.querySelector('.vb-status')?.value === 'closed' ? 'closed' : 'open'
    })).filter(b => b.name);
}

function updateVenueSeatTotal() {
    const blocks = collectVenueBlocks();
    const total = blocks.reduce((sum, b) => sum + b.seats, 0);
    const el = document.getElementById('venueSeatTotal');
    if (el) el.textContent = total.toLocaleString('tr-TR');
}

function resetVenueBlockRows() {
    const container = document.getElementById('venueBlockRows');
    if (!container) return;
    container.innerHTML = '';
    addVenueBlockRow();
}

function renderVenueBlocksDetail(blocks) {
    if (!blocks?.length) return '<span class="muted">—</span>';

    return `<div class="venue-blocks-detail">${blocks.map(b => `
        <div class="venue-block-line">
            <span class="venue-block-name">${escapeHtml(b.name)}</span>
            <span class="venue-block-seats">${(b.seats || 0).toLocaleString('tr-TR')} koltuk</span>
            <span class="panel-tag ${b.status === 'closed' ? 'danger' : 'success'}">${b.status === 'closed' ? 'Kapalı' : 'Açık'}</span>
        </div>
    `).join('')}</div>`;
}

function eventStatusLabel(status) {
    const map = {
        published: 'Yayında',
        pending_admin: 'Admin onayı',
        pending_venue_owner: 'Mekan onayı',
        rejected: 'Reddedildi'
    };
    return map[status] || status || '—';
}

function eventStatusClass(status) {
    const map = {
        published: 'success',
        pending_admin: 'warning',
        pending_venue_owner: 'info',
        rejected: 'danger'
    };
    return map[status] || 'muted';
}

async function loadAllVenues() {
    try {
        const res = await fetch(`${API_BASE}/api/venues`);
        allVenues = res.ok ? await res.json() : [];
        return allVenues;
    } catch (err) {
        console.error(err);
        allVenues = [];
        return [];
    }
}

function fillVenueSelect(selectId = 'eventVenueSelect') {
    const select = document.getElementById(selectId);
    if (!select) return;

    select.innerHTML = '<option value="">Mekan seçin</option>';
    for (const v of allVenues) {
        const opt = document.createElement('option');
        opt.value = v.id;
        opt.textContent = v.ownerName
            ? `${v.name} (${v.ownerName})`
            : v.name;
        opt.dataset.venueName = v.name;
        select.appendChild(opt);
    }

    if (!select.dataset.venueChangeBound) {
        select.dataset.venueChangeBound = '1';
        select.addEventListener('change', onEventVenueSelectChange);
    }
}

function onEventVenueSelectChange() {
    const select = document.getElementById('eventVenueSelect');
    const venueId = parseInt(select?.value, 10);
    const venue = allVenues.find(v => v.id === venueId);
    if (typeof renderEventBlockPricing === 'function') {
        renderEventBlockPricing(venue || null);
    }
}

function renderEventBlockPricing(venue) {
    const blockSection = document.getElementById('eventBlockPricingSection');
    const fallbackSection = document.getElementById('eventTicketFallback');
    const container = document.getElementById('eventBlockPriceRows');
    if (!blockSection || !container) return;

    if (!venue) {
        blockSection.hidden = true;
        if (fallbackSection) fallbackSection.hidden = true;
        container.innerHTML = '';
        return;
    }

    const openBlocks = (venue.blocks || []).filter(b => b.status === 'open');

    if (!openBlocks.length) {
        blockSection.hidden = true;
        if (fallbackSection) {
            fallbackSection.hidden = false;
            if (!document.querySelector('#ticketRows .panel-ticket-row')) {
                if (typeof addTicketRow === 'function') addTicketRow();
            }
        }
        container.innerHTML = '';
        return;
    }

    blockSection.hidden = false;
    if (fallbackSection) fallbackSection.hidden = true;

    container.innerHTML = openBlocks.map(b => `
        <div class="panel-block-price-row" data-block="${escapeHtml(b.name)}" data-seats="${b.seats || 0}">
            <span class="ebp-block-name">${escapeHtml(b.name)}</span>
            <span class="ebp-seats">${(b.seats || 0).toLocaleString('tr-TR')}</span>
            <input type="number" class="ebp-price" placeholder="0" min="0" step="1" required>
        </div>
    `).join('');
}

function collectEventBlockPrices() {
    return [...document.querySelectorAll('#eventBlockPriceRows .panel-block-price-row')].map(row => ({
        name: row.dataset.block || '',
        price: parseInt(row.querySelector('.ebp-price')?.value, 10),
        capacity: parseInt(row.dataset.seats, 10) || 0
    })).filter(t => t.name && Number.isFinite(t.price) && t.price >= 0);
}

async function loadMyVenues(organizerId) {
    try {
        const res = await fetch(`${API_BASE}/api/organizer/${organizerId}/venues`);
        myVenues = res.ok ? await res.json() : [];
        renderMyVenuesTable();
        return myVenues;
    } catch (err) {
        console.error(err);
        showToast('Mekanlar yüklenemedi', 'error');
        return [];
    }
}

function renderMyVenuesTable() {
    const tbody = document.getElementById('myVenuesTable');
    if (!tbody) return;

    if (!myVenues.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="panel-empty">Henüz mekan eklenmedi</td></tr>';
        return;
    }

    tbody.innerHTML = myVenues.map(v => `
        <tr>
            <td><strong>${v.name}</strong></td>
            <td class="muted">${[v.mahalleName, v.ilceName, v.ilName].filter(Boolean).join(', ') || '—'}</td>
            <td>${(v.seatCount || 0).toLocaleString('tr-TR')}</td>
            <td>${renderVenueBlocksDetail(v.blocks)}</td>
            <td class="muted">${formatShortDate(v.createdAt)}</td>
        </tr>
    `).join('');
}

async function saveVenue(e) {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem('ebilet_user'));
    const location = getSelectedLocation('venueIl', 'venueIlce', 'venueMahalle');

    if (!location.ilId || !location.ilceId || !location.mahalleId) {
        showToast('İl, ilçe ve mahalle seçin', 'error');
        return;
    }

    const blocks = collectVenueBlocks();
    if (!blocks.length) {
        showToast('En az bir blok ekleyin', 'error');
        return;
    }

    const payload = {
        ownerId: user.id,
        name: document.getElementById('venueName').value.trim(),
        ilId: location.ilId,
        ilceId: location.ilceId,
        mahalleId: location.mahalleId,
        ilName: location.ilName,
        ilceName: location.ilceName,
        mahalleName: location.mahalleName,
        blocks
    };

    if (!payload.name) {
        showToast('Mekan adı zorunludur', 'error');
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/organizer/${user.id}/venues`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Kayıt başarısız');

        showToast('Mekan eklendi', 'success');
        document.getElementById('addVenueForm')?.reset();
        resetVenueBlockRows();
        resetLocationSelects('venueIl', 'venueIlce', 'venueMahalle');
        loadIller('venueIl');
        await loadMyVenues(user.id);
        await loadAllVenues();
        fillVenueSelect();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

async function loadIncomingVenueRequests(organizerId) {
    const tbody = document.getElementById('incomingRequestsTable');
    if (!tbody) return;

    try {
        const res = await fetch(`${API_BASE}/api/organizer/${organizerId}/venue-requests?type=incoming`);
        const requests = res.ok ? await res.json() : [];

        if (!requests.length) {
            tbody.innerHTML = '<tr><td colspan="5" class="panel-empty">Bekleyen mekan talebi yok</td></tr>';
            return;
        }

        tbody.innerHTML = requests.map(r => `
            <tr>
                <td>${r.eventTitle}</td>
                <td>${r.requesterName}</td>
                <td>${r.venueName}</td>
                <td><span class="panel-tag ${r.ownerStatus === 'pending' ? 'warning' : r.ownerStatus}">${r.ownerStatus === 'pending' ? 'Bekliyor' : r.ownerStatus}</span></td>
                <td>
                    ${r.ownerStatus === 'pending' ? `
                        <button type="button" class="panel-btn primary" onclick="respondVenueRequest(${organizerId}, ${r.id}, 'approve')">Onayla</button>
                        <button type="button" class="panel-btn danger" onclick="respondVenueRequest(${organizerId}, ${r.id}, 'reject')">Reddet</button>
                    ` : '—'}
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error(err);
        tbody.innerHTML = '<tr><td colspan="5" class="panel-empty">Yüklenemedi</td></tr>';
    }
}

function openVenueRequestsPanel(btn) {
    const user = JSON.parse(localStorage.getItem('ebilet_user'));
    showOrganizerPanel('venueRequests', btn);
    if (user) loadIncomingVenueRequests(user.id);
}

async function respondVenueRequest(organizerId, requestId, action) {
    let note = '';
    if (action === 'reject') {
        note = prompt('Red nedeni (isteğe bağlı):') || '';
    } else if (!confirm('Bu etkinliğin mekanınızda düzenlenmesine izin verilsin mi? Onay sonrası süper admin onayına gidecektir.')) {
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/organizer/${organizerId}/venue-requests/${requestId}/respond`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action, note })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message);

        showToast(data.message, action === 'approve' ? 'success' : 'error');
        loadIncomingVenueRequests(organizerId);
        if (typeof loadOrganizerEvents === 'function') loadOrganizerEvents();
    } catch (err) {
        showToast(err.message, 'error');
    }
}
