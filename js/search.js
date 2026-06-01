

function goToOrganizerProfile(id) {
    if (typeof hideSearchDropdown === 'function') hideSearchDropdown();
    window.location.href = typeof getOrganizerProfileUrl === 'function'
        ? getOrganizerProfileUrl(id)
        : `organizator-profil.html?id=${id}`;
}

function goToSearchPage({ q = '', city = '', organizer = '', organizerName = '', category = '' } = {}) {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (city) params.set('sehir', city);
    if (organizer) params.set('organizer', String(organizer));
    if (organizerName) params.set('ad', organizerName);
    if (category && category !== 'all') params.set('kategori', category);
    const qs = params.toString();
    window.location.href = qs ? `arama.html?${qs}` : 'arama.html';
}
const SEARCH_INPUT_IDS = ['searchInput', 'mobileSearchInput', 'heroSearchInput'];
let searchDebounceTimer = null;
let searchAnchorEl = null;
let searchInitialized = false;

function getActiveSearchQuery() {
    for (const id of SEARCH_INPUT_IDS) {
        const el = document.getElementById(id);
        if (el && document.activeElement === el) {
            return el.value || '';
        }
    }
    return document.getElementById('searchInput')?.value
        || document.getElementById('heroSearchInput')?.value
        || document.getElementById('mobileSearchInput')?.value
        || '';
}

function syncSearchInputs(value) {
    SEARCH_INPUT_IDS.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = value;
    });
}

function hideSearchDropdown() {
    const panel = document.getElementById('searchResults');
    if (panel) {
        panel.hidden = true;
        panel.innerHTML = '';
    }
    searchAnchorEl = null;
}

function positionSearchDropdown(anchor) {
    const panel = document.getElementById('searchResults');
    if (!panel || !anchor) return;

    const rect = anchor.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, 320), window.innerWidth - 32);
    let left = rect.left;
    if (left + width > window.innerWidth - 16) {
        left = window.innerWidth - width - 16;
    }
    left = Math.max(16, left);

    panel.style.top = `${rect.bottom + 8}px`;
    panel.style.left = `${left}px`;
    panel.style.width = `${width}px`;
}

function renderSearchDropdown(data, query) {
    const panel = document.getElementById('searchResults');
    if (!panel) return;

    const events = data.events || [];
    const organizers = data.organizers || [];
    const q = escapeHtml(query);

    const hasEvents = events.length > 0;
    const hasOrganizers = organizers.length > 0;

    if (!hasEvents && !hasOrganizers) {
        panel.innerHTML = `
            <div class="search-results-empty">
                <i class="fi fi-rr-search"></i>
                <p>"${q}" için sonuç bulunamadı</p>
            </div>`;
        panel.hidden = false;
        if (searchAnchorEl) positionSearchDropdown(searchAnchorEl);
        return;
    }

    let html = '';

    if (hasEvents) {
        html += `<div class="search-results-section">
            <div class="search-results-label">Etkinlikler</div>
            <ul class="search-results-list">`;
        html += events.map(ev => `
            <li>
                <button type="button" class="search-result-item" data-event-id="${ev.id}">
                    <span class="search-result-thumb">
                        <img src="${escapeHtml(ev.image)}" alt="" loading="lazy"
                             onerror="this.src='https://placehold.co/48x48/f3f4f6/ccc?text=+'">
                    </span>
                    <span class="search-result-body">
                        <span class="search-result-title">${escapeHtml(ev.title)}</span>
                        <span class="search-result-meta">${escapeHtml(formatEventVenue(ev))} · ${escapeHtml(ev.date || '')}</span>
                    </span>
                    <span class="search-result-price">${formatPrice(ev.price)}</span>
                </button>
            </li>`).join('');
        html += `</ul></div>`;
    }

    if (hasOrganizers) {
        if (hasEvents) {
            html += '<div class="search-results-divider" role="separator"></div>';
        }
        html += `<div class="search-results-section">
            <div class="search-results-label">Organizatörler</div>
            <ul class="search-results-list">`;
        html += organizers.map(org => `
            <li>
                <button type="button" class="search-result-item search-result-organizer"
                        data-organizer-id="${org.id}" data-organizer-name="${escapeHtml(org.fullName)}">
                    <span class="search-result-org-icon"><i class="fi fi-rr-building"></i></span>
                    <span class="search-result-body">
                        <span class="search-result-title">${escapeHtml(org.fullName)}</span>
                        <span class="search-result-meta">${org.eventCount} etkinlik</span>
                    </span>
                    <i class="fi fi-rr-angle-small-right search-result-chevron"></i>
                </button>
            </li>`).join('');
        html += `</ul></div>`;
    }

    panel.innerHTML = html;
    panel.hidden = false;
    if (searchAnchorEl) positionSearchDropdown(searchAnchorEl);

    panel.querySelectorAll('[data-event-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = Number(btn.dataset.eventId);
            hideSearchDropdown();
            if (typeof openModal === 'function') openModal(id);
        });
    });

    panel.querySelectorAll('[data-organizer-id]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = Number(btn.dataset.organizerId);
            goToOrganizerProfile(id);
        });
    });
}

function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

async function fetchSearchPreview(query) {
    if (query.length < 2) {
        hideSearchDropdown();
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (res.ok) {
            renderSearchDropdown(data, query);
        }
    } catch (err) {
        console.error('Arama hatası:', err);
        renderSearchDropdown(filterSearchLocal(query), query);
    }
}

function filterSearchLocal(query) {
    const q = query.toLowerCase();
    const matchedEvents = events.filter(e =>
        (!e.status || e.status === 'published') &&
        ((e.title && e.title.toLowerCase().includes(q)) ||
        (e.venue && e.venue.toLowerCase().includes(q)) ||
        (e.categoryLabel && e.categoryLabel.toLowerCase().includes(q)))
    ).slice(0, 10);
    return { events: matchedEvents, organizers: [] };
}

function onSearchInput(el) {
    syncSearchInputs(el.value);
    searchAnchorEl = el.closest('.header-search, .mobile-search-inner, .hero-search-box') || el;
    clearTimeout(searchDebounceTimer);
    const q = el.value.trim();
    if (q.length < 2) {
        hideSearchDropdown();
        return;
    }
    searchDebounceTimer = setTimeout(() => fetchSearchPreview(q), 280);
}

function initSearch() {
    if (searchInitialized) return;
    const panel = document.getElementById('searchResults');
    if (!panel) return;
    searchInitialized = true;

    SEARCH_INPUT_IDS.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;

        el.addEventListener('input', () => onSearchInput(el));
        el.addEventListener('focus', () => {
            searchAnchorEl = el.closest('.header-search, .mobile-search-inner, .hero-search-box') || el;
            const q = el.value.trim();
            if (q.length >= 2) fetchSearchPreview(q);
        });
    });

    document.querySelector('.hsb-btn')?.addEventListener('click', e => {
        e.preventDefault();
        searchEvents();
    });

    document.getElementById('heroSearchCity')?.addEventListener('keydown', e => {
        if (e.key === 'Enter') searchEvents();
    });

    window.addEventListener('resize', () => {
        if (searchAnchorEl && !document.getElementById('searchResults')?.hidden) {
            positionSearchDropdown(searchAnchorEl);
        }
    });

    document.addEventListener('click', e => {
        const inside = e.target.closest(
            '#searchResults, .header-search, .hero-search-box, #mobileSearchBar, .hsb-btn'
        );
        if (!inside) hideSearchDropdown();
    });

    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') hideSearchDropdown();
    });
}

document.addEventListener('header:loaded', initSearch);

if (document.getElementById('heroSearchInput')) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSearch);
    } else {
        initSearch();
    }
}
