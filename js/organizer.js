
let myEvents = [];

function showOrganizerPanel(panelId, btn) {
    switchPanel(panelId, btn);
}

function addTicketRow() {
    const container = document.getElementById('ticketRows');
    const row = document.createElement('div');
    row.className = 'panel-ticket-row';
    row.innerHTML = `
        <input type="text" placeholder="Kategori" class="tt-name">
        <input type="number" placeholder="Fiyat" class="tt-price" min="0">
        <input type="number" placeholder="Kapasite" class="tt-capacity" min="0">
        <button type="button" class="panel-ticket-remove" onclick="this.parentElement.remove()">×</button>
    `;
    container.appendChild(row);
}

async function uploadEventImage(file) {
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch('http://127.0.0.1:5000/api/upload/event-image', {
        method: 'POST',
        body: formData
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Görsel yüklenemedi');
    return data.url;
}

function previewEventImage(input) {
    const file = input.files?.[0];
    const preview = document.getElementById('imagePreviewImg');
    const placeholder = document.querySelector('.panel-upload-placeholder');
    const clearBtn = document.getElementById('clearImageBtn');

    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
        showToast('Dosya boyutu en fazla 5 MB olabilir.', 'error');
        input.value = '';
        return;
    }

    const reader = new FileReader();
    reader.onload = e => {
        preview.src = e.target.result;
        preview.hidden = false;
        if (placeholder) placeholder.hidden = true;
        if (clearBtn) clearBtn.hidden = false;
    };
    reader.readAsDataURL(file);
}

function clearEventImage() {
    const input = document.getElementById('eventImageFile');
    const preview = document.getElementById('imagePreviewImg');
    const placeholder = document.querySelector('.panel-upload-placeholder');
    const clearBtn = document.getElementById('clearImageBtn');

    if (input) input.value = '';
    if (preview) {
        preview.src = '';
        preview.hidden = true;
    }
    if (placeholder) placeholder.hidden = false;
    if (clearBtn) clearBtn.hidden = true;
}

async function saveEvent(e) {
    e.preventDefault();
    const user = JSON.parse(localStorage.getItem('ebilet_user'));

    const ticketTypes = [];
    document.querySelectorAll('.panel-ticket-row').forEach(row => {
        const name = row.querySelector('.tt-name')?.value;
        const price = parseInt(row.querySelector('.tt-price')?.value);
        const capacity = parseInt(row.querySelector('.tt-capacity')?.value);
        if (name && price) {
            ticketTypes.push({ name, price, capacity: capacity || 0 });
        }
    });

    const category = document.getElementById('eventCategory').value;
    const dateVal = document.getElementById('eventDate').value;
    const imageFile = document.getElementById('eventImageFile')?.files?.[0];
    const location = getSelectedLocation();

    if (!imageFile) {
        showToast('Lütfen bir etkinlik görseli yükleyin.', 'error');
        return;
    }

    if (!location.ilId || !location.ilceId || !location.mahalleId) {
        showToast('Lütfen il, ilçe ve mahalle seçin.', 'error');
        return;
    }

    const submitBtn = e.target.querySelector('[type="submit"]');
    const originalText = submitBtn?.textContent;
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Yükleniyor...';
    }

    try {
        const imageUrl = await uploadEventImage(imageFile);

        const eventData = {
            title: document.getElementById('eventTitle').value,
            category,
            categoryLabel: document.getElementById('eventCategory').selectedOptions[0].text,
            date: dateVal,
            day: dateVal ? dateVal.split('-')[2] : '',
            month: getMonthLabel(dateVal),
            time: document.getElementById('eventTime').value,
            venue: document.getElementById('eventVenue').value,
            ilId: location.ilId,
            ilceId: location.ilceId,
            mahalleId: location.mahalleId,
            ilName: location.ilName,
            ilceName: location.ilceName,
            mahalleName: location.mahalleName,
            price: ticketTypes.length > 0 ? Math.min(...ticketTypes.map(t => t.price)) : 0,
            image: imageUrl,
            badge: 'Yeni',
            badgeClass: 'new',
            icon: getCategoryIcon(category),
            organizerId: user.id,
            ticketTypes
        };

        const response = await fetch('http://127.0.0.1:5000/api/events', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(eventData)
        });

        if (response.ok) {
            showToast('Etkinlik yayınlandı', 'success');
            document.getElementById('addEventForm').reset();
            clearEventImage();
            resetLocationSelects();
            loadIller();
            showOrganizerPanel('myEvents', document.querySelector('[data-panel="myEvents"]'));
            loadOrganizerEvents();
        } else {
            const err = await response.text();
            showToast(err || 'Kayıt başarısız', 'error');
        }
    } catch (err) {
        showToast(err.message, 'error');
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    }
}

function renderEventsTable(events, tableId) {
    const table = document.getElementById(tableId);
    if (!table) return;

    const isMyEvents = tableId === 'myEventsTable';
    const colCount = isMyEvents ? 6 : 4;

    if (!events.length) {
        table.innerHTML = `<tr><td colspan="${colCount}" class="panel-empty">Henüz etkinlik yok</td></tr>`;
        return;
    }

    table.innerHTML = events.map(ev => `
        <tr>
            <td>${ev.title}${ev.ilName ? `<br><span class="muted">${[ev.mahalleName, ev.ilceName, ev.ilName].filter(Boolean).join(', ')}</span>` : ''}</td>
            <td class="muted">${ev.date ? formatDate(ev.date) : '—'}</td>
            <td>${ev.categoryLabel}</td>
            <td>${formatPrice(ev.price)}</td>
            ${isMyEvents ? `
                <td><span class="panel-tag active">Aktif</span></td>
                <td><button class="panel-btn danger" onclick="deleteEvent(${ev.id})">Sil</button></td>
            ` : ''}
        </tr>
    `).join('');
}

async function loadOrganizerEvents() {
    const user = JSON.parse(localStorage.getItem('ebilet_user'));
    try {
        const response = await fetch(`http://127.0.0.1:5000/api/admin/events?role=organizer&organizerId=${user.id}`);
        myEvents = await response.json();

        const totalCapacity = myEvents.reduce((sum, ev) => {
            const tt = ev.ticketTypes || [];
            return sum + tt.reduce((s, t) => s + (t.capacity || 0), 0);
        }, 0);
        const estimatedRevenue = myEvents.reduce((sum, e) => sum + (e.price || 0) * 50, 0);

        document.getElementById('statActive').textContent = myEvents.length;
        document.getElementById('statTickets').textContent = totalCapacity || '—';
        document.getElementById('statRevenue').textContent = formatPrice(estimatedRevenue);

        renderEventsTable(myEvents.slice(-5).reverse(), 'dashboardEventsTable');
        renderEventsTable(myEvents, 'myEventsTable');
    } catch (err) {
        console.error(err);
        showToast('Veriler yüklenemedi.', 'error');
    }
}

async function deleteEvent(id) {
    if (!confirm('Bu etkinliği silmek istediğinize emin misiniz?')) return;

    try {
        const response = await fetch(`http://127.0.0.1:5000/api/events/${id}`, { method: 'DELETE' });
        if (response.ok) {
            showToast('Etkinlik silindi', 'success');
            loadOrganizerEvents();
        }
    } catch (err) {
        showToast('Hata: ' + err.message, 'error');
    }
}
