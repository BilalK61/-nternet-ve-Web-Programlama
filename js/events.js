
const CATEGORY_LABELS = {
    all: 'Tüm kategoriler',
    konser: 'Konser',
    futbol: 'Futbol',
    tiyatro: 'Tiyatro',
    sinema: 'Sinema',
    'stand-up': 'Stand-Up',
    festival: 'Festival'
};

function initCategoryChips() {
    document.querySelectorAll('.cat-chip[data-category]').forEach(chip => {
        chip.addEventListener('click', () => {
            filterByCategory(chip.dataset.category, chip);
        });
    });
}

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

function getFilteredSorted() {
    let list = currentFilters.length === 0
        ? [...events]
        : events.filter(e => currentFilters.includes(e.category));

    if (currentOrganizerFilter) {
        list = list.filter(e => e.organizerId === currentOrganizerFilter);
    }

    if (currentSearchQuery) {
        const q = currentSearchQuery.toLowerCase();
        list = list.filter(e =>
            (e.title && e.title.toLowerCase().includes(q)) ||
            (e.venue && e.venue.toLowerCase().includes(q)) ||
            (e.categoryLabel && e.categoryLabel.toLowerCase().includes(q)) ||
            (e.ilName && e.ilName.toLowerCase().includes(q))
        );
    }

    switch (currentSort) {
        case 'price-low':  list.sort((a, b) => a.price - b.price); break;
        case 'price-high': list.sort((a, b) => b.price - a.price); break;
        case 'name':       list.sort((a, b) => a.title.localeCompare(b.title, 'tr')); break;
        default:           list.sort((a, b) => new Date(a.date) - new Date(b.date));
    }
    return list;
}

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
                        <span>${formatEventVenueName(event)}</span>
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
                    ${favIcon(isFav)}
                </button>
            </div>
            <div class="ecv-body">
                <div class="ecv-category">${catIcon(event.category, 'fi-icon fi-inline')} ${event.categoryLabel}</div>
                <h3>${event.title}</h3>
                <div class="ecv-meta">
                    ${eventMetaHtml(`${formatDate(event.date)} • ${event.time}`, formatEventVenueName(event))}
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
                    ${formatEventVenueName(event)}
                    <span style="color:#ddd;margin:0 3px">•</span>
                    ${catIcon(event.category, 'fi-icon fi-inline')} ${event.categoryLabel}
                </div>
                <div class="ech-footer-row">
                    <span class="ech-price">${formatPrice(event.price)}</span>
                    <span class="ech-time">${getTimeAgo(event.date)}</span>
                </div>
            </div>
            <div class="ech-actions">
                <button class="fav-btn-h ${isFav ? 'liked' : ''}"
                        onclick="event.stopPropagation(); toggleFav(${event.id})">
                    ${favIcon(isFav)}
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
                <div style="font-size:52px; margin-bottom:12px;">${appIcon('search', 'fi-icon fi-icon-lg')}</div>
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

function clearSearchFilters() {
    currentSearchQuery = '';
    currentOrganizerFilter = null;
}

function filterByCategory(category, btn) {
    clearSearchFilters();
    if (category === 'all') {
        currentFilters = [];
    } else {
        currentFilters = [category];
    }

    displayedCount = 8;
    updateFilterUI();
    renderEventList(getFilteredSorted());

    const sec = document.getElementById('eventsSection');
    if (sec && category !== 'all') {
        sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function updateActiveFilterLabel() {
    const el = document.getElementById('activeFilterLabel');
    if (!el) return;
    if (currentFilters.length === 0) {
        el.textContent = CATEGORY_LABELS.all;
        return;
    }
    el.textContent = currentFilters
        .map(c => CATEGORY_LABELS[c] || c)
        .join(', ');
}

function updateFilterUI() {
    document.querySelectorAll('.cat-chip[data-category]').forEach(chip => {
        const cat = chip.dataset.category;
        if (currentFilters.length === 0) {
            chip.classList.toggle('active', cat === 'all');
        } else {
            chip.classList.toggle('active', currentFilters.includes(cat));
        }
    });
    updateActiveFilterLabel();
}

function filterEvents(category, btn) {
    filterByCategory(category, btn);
}

function sortEvents(value) {
    currentSort = value;
    displayedCount = 8;
    renderEventList(getFilteredSorted());
}

function searchEvents() {
    if (typeof hideSearchDropdown === 'function') hideSearchDropdown();

    const query = (typeof getActiveSearchQuery === 'function'
        ? getActiveSearchQuery()
        : (document.getElementById('searchInput')?.value
            || document.getElementById('mobileSearchInput')?.value
            || document.getElementById('heroSearchInput')?.value
            || '')
    ).trim();
    const city = (document.getElementById('heroSearchCity')?.value || '').trim();
    const category = currentFilters.length === 1 ? currentFilters[0] : '';

    if (typeof goToSearchPage === 'function') {
        goToSearchPage({ q: query, city, category });
    }
}

function applyOrganizerFilter(organizerId) {
    if (typeof goToOrganizerProfile === 'function') {
        goToOrganizerProfile(organizerId);
    } else if (typeof getOrganizerProfileUrl === 'function') {
        window.location.href = getOrganizerProfileUrl(organizerId);
    }
}

function toggleFav(id) {
    const idx = favoriteIds.indexOf(id);
    if (idx > -1) {
        favoriteIds.splice(idx, 1);
        showToast('Favorilerden çıkarıldı', 'error');
    } else {
        favoriteIds.push(id);
        showToast('Favorilere eklendi!', 'success');
    }
    localStorage.setItem('ebilet_favs', JSON.stringify(favoriteIds));
    renderEventList(getFilteredSorted());
}
