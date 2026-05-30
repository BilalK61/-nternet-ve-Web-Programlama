
let detailTicketQty = 1;
let selectedTicket = null;

async function loadEventDetail() {
    const root = document.getElementById('eventDetailRoot');
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (!id) {
        window.location.href = 'index.html';
        return;
    }

    try {
        const res = await fetch(`http://127.0.0.1:5000/api/events/${id}`);
        if (!res.ok) {
            root.innerHTML = `
                <div class="ed-not-found">
                    <h2>Etkinlik bulunamadı</h2>
                    <p>Aradığınız etkinlik mevcut değil veya kaldırılmış olabilir.</p>
                    <a href="index.html">← Ana sayfaya dön</a>
                </div>`;
            return;
        }

        currentEvent = await res.json();
        document.title = `${currentEvent.title} | eBilet`;
        renderEventDetail(currentEvent);
        loadSimilarEvents(currentEvent);
    } catch (err) {
        console.error(err);
        root.innerHTML = `
            <div class="ed-not-found">
                <h2>Bir hata oluştu</h2>
                <p>Etkinlik yüklenirken sorun yaşandı.</p>
                <a href="index.html">← Ana sayfaya dön</a>
            </div>`;
    }
}

function renderEventDetail(event) {
    const venue = formatEventVenue(event);
    const tickets = getTicketOptions(event);

    selectedTicket = tickets[0];
    detailTicketQty = 1;

    const root = document.getElementById('eventDetailRoot');
    root.innerHTML = `
        <nav class="ed-breadcrumb">
            <a href="index.html">Ana Sayfa</a> /
            <a href="index.html">${event.categoryLabel}</a> /
            <span>${event.title}</span>
        </nav>

        <div class="ed-hero">
            <img src="${event.image}" alt="${event.title}"
                 onerror="this.src='https://placehold.co/1200x500/f3f4f6/ccc?text=Etkinlik'">
            <div class="ed-hero-overlay"></div>
            <div class="ed-hero-content">
                <div class="ed-hero-badges">
                    <span class="ed-badge accent">${catIcon(event.category, 'fi-icon fi-inline')} ${event.categoryLabel}</span>
                    ${event.badge ? `<span class="ed-badge">${event.badge}</span>` : ''}
                </div>
                <h1 class="ed-hero-title">${event.title}</h1>
                <div class="ed-hero-meta">
                    <span>${appIcon('calendar', 'fi-icon fi-inline')} ${formatDate(event.date)} • ${event.time}</span>
                    <span>${appIcon('marker', 'fi-icon fi-inline')} ${venue}</span>
                </div>
            </div>
        </div>

        <div class="ed-layout">
            <div class="ed-main">
                <div class="ed-section">
                    <h2>Etkinlik Bilgileri</h2>
                    <div class="ed-info-grid">
                        <div class="ed-info-item">
                            <div class="ed-info-icon">${appIcon('calendar')}</div>
                            <div>
                                <div class="ed-info-label">Tarih & Saat</div>
                                <div class="ed-info-value">${formatDate(event.date)} — ${event.time}</div>
                            </div>
                        </div>
                        <div class="ed-info-item">
                            <div class="ed-info-icon">${appIcon('marker')}</div>
                            <div>
                                <div class="ed-info-label">Konum</div>
                                <div class="ed-info-value">${venue}</div>
                            </div>
                        </div>
                        <div class="ed-info-item">
                            <div class="ed-info-icon">${catIcon(event.category)}</div>
                            <div>
                                <div class="ed-info-label">Kategori</div>
                                <div class="ed-info-value">${event.categoryLabel}</div>
                            </div>
                        </div>
                        <div class="ed-info-item">
                            <div class="ed-info-icon">${appIcon('coins')}</div>
                            <div>
                                <div class="ed-info-label">Başlangıç Fiyatı</div>
                                <div class="ed-info-value">${formatPrice(event.price)}</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="ed-section">
                    <h2>Hakkında</h2>
                    <p class="ed-desc">
                        ${event.title}, ${formatDate(event.date)} tarihinde ${venue} konumunda gerçekleşecek.
                        ${event.categoryLabel} kategorisindeki bu etkinlik için biletlerinizi hemen alın.
                        Güvenli ödeme ve anında bilet teslimi eBilet güvencesiyle.
                    </p>
                </div>

                <div class="ed-section" id="similarSection" style="display:none;">
                    <h2>Benzer Etkinlikler</h2>
                    <div class="ed-similar-grid" id="similarGrid"></div>
                </div>
            </div>

            <aside class="ed-sidebar">
                <div class="ed-ticket-card">
                    <h3>Bilet Seç</h3>
                    <div id="ticketOptions">
                        ${tickets.map((t, i) => `
                            <div class="ed-ticket-option ${i === 0 ? 'selected' : ''}"
                                 onclick="selectDetailTicket(this, ${i})">
                                <div>
                                    <h4>${t.name}</h4>
                                    <p>${t.desc}</p>
                                </div>
                                <div class="ed-ticket-price">${formatPrice(t.price)}</div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="ed-qty-row">
                        <span>Adet</span>
                        <div class="ed-qty-control">
                            <button type="button" class="ed-qty-btn" onclick="changeDetailQty(-1)">−</button>
                            <span class="ed-qty-val" id="detailQtyDisplay">1</span>
                            <button type="button" class="ed-qty-btn" onclick="changeDetailQty(1)">+</button>
                        </div>
                    </div>
                    <div class="ed-total-row">
                        <div>
                            <div class="ed-total-label">Toplam (KDV dahil)</div>
                        </div>
                        <div class="ed-total-price" id="detailTotal">${formatPrice(tickets[0].price)}</div>
                    </div>
                    <button type="button" class="ed-add-cart" onclick="addDetailToCart()">
                        Sepete Ekle
                    </button>
                </div>
            </aside>
        </div>
    `;

    window._detailTickets = tickets;
}

function getTicketOptions(event) {
    if (event.ticketTypes?.length) {
        return event.ticketTypes.map(tt => ({
            name: tt.name,
            price: tt.price,
            desc: tt.capacity ? `Kapasite: ${tt.capacity}` : 'Numaralı koltuk'
        }));
    }

    return [
        { name: 'Standart', price: event.price, desc: 'Numaralı koltuk, genel giriş' },
        { name: 'VIP', price: Math.round(event.price * 1.5), desc: 'Ön sıra, özel giriş' },
        { name: 'Premium Loca', price: Math.round(event.price * 2.5), desc: 'Özel loca, tam ikram' }
    ];
}

function selectDetailTicket(el, index) {
    document.querySelectorAll('.ed-ticket-option').forEach(o => o.classList.remove('selected'));
    el.classList.add('selected');
    selectedTicket = window._detailTickets[index];
    updateDetailTotal();
}

function changeDetailQty(delta) {
    detailTicketQty = Math.max(1, Math.min(10, detailTicketQty + delta));
    document.getElementById('detailQtyDisplay').textContent = detailTicketQty;
    updateDetailTotal();
}

function updateDetailTotal() {
    if (!selectedTicket) return;
    document.getElementById('detailTotal').textContent =
        formatPrice(selectedTicket.price * detailTicketQty);
}

function addDetailToCart() {
    if (!currentEvent || !selectedTicket) return;

    cart.push({
        id: Date.now(),
        eventId: currentEvent.id,
        title: currentEvent.title,
        type: selectedTicket.name,
        quantity: detailTicketQty,
        unitPrice: selectedTicket.price,
        totalPrice: selectedTicket.price * detailTicketQty,
        date: formatDate(currentEvent.date),
        category: currentEvent.category,
    });

    updateCartUI();
    showToast(`${currentEvent.title} sepete eklendi!`, 'success');
}

async function loadSimilarEvents(event) {
    try {
        const res = await fetch('http://127.0.0.1:5000/api/events');
        const all = await res.json();
        const similar = all
            .filter(e => e.id !== event.id && e.category === event.category)
            .slice(0, 4);

        if (!similar.length) return;

        document.getElementById('similarSection').style.display = 'block';
        document.getElementById('similarGrid').innerHTML = similar.map(e => `
            <div class="ed-similar-card" onclick="openModal(${e.id})">
                <img src="${e.image}" alt="${e.title}"
                     onerror="this.src='https://placehold.co/400x200/f3f4f6/ccc?text=Yok'">
                <div class="ed-similar-body">
                    <h4>${e.title}</h4>
                    <p>${formatPrice(e.price)}'den</p>
                </div>
            </div>
        `).join('');
    } catch (err) {
        console.error(err);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.body.classList.contains('event-detail-page')) {
        loadEventDetail();
    }
});

document.addEventListener('header:loaded', () => {
    if (typeof updateCartUI === 'function') updateCartUI();
});
