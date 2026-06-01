function getSearchParams() {
    const p = new URLSearchParams(location.search);
    return {
        q: (p.get('q') || '').trim(),
        city: (p.get('sehir') || '').trim(),
        organizerId: p.get('organizer') ? Number(p.get('organizer')) : null,
        organizerName: (p.get('ad') || '').trim(),
        category: (p.get('kategori') || '').trim()
    };
}

function filterEventsByCity(list, city) {
    const c = city.toLowerCase();
    return list.filter(e =>
        (e.venue && e.venue.toLowerCase().includes(c)) ||
        (e.ilName && e.ilName.toLowerCase().includes(c)) ||
        (e.ilceName && e.ilceName.toLowerCase().includes(c))
    );
}

function buildSummaryText({ q, city, organizerName, category }) {
    const parts = [];
    if (q) parts.push(`"${q}"`);
    if (organizerName) parts.push(organizerName);
    if (city) parts.push(city);
    if (category && typeof CATEGORY_LABELS !== 'undefined') {
        parts.push(CATEGORY_LABELS[category] || category);
    }
    if (!parts.length) return 'Tüm etkinlikler';
    return parts.join(' · ');
}

function renderActiveFilters({ q, city, organizerId, organizerName, category }) {
    const wrap = document.getElementById('searchActiveFilters');
    if (!wrap) return;

    const chips = [];
    if (q) chips.push({ key: 'q', label: `"${q}"` });
    if (organizerId && organizerName) {
        chips.push({ key: 'organizer', label: organizerName, alsoRemove: 'ad' });
    }
    if (city) chips.push({ key: 'sehir', label: city });
    if (category) {
        const label = (typeof CATEGORY_LABELS !== 'undefined' && CATEGORY_LABELS[category])
            ? CATEGORY_LABELS[category]
            : category;
        chips.push({ key: 'kategori', label });
    }

    if (!chips.length) {
        wrap.innerHTML = '';
        wrap.hidden = true;
        return;
    }

    wrap.hidden = false;
    wrap.innerHTML = chips.map(chip => `
        <button type="button" class="search-filter-chip" data-remove="${chip.key}"
                ${chip.alsoRemove ? `data-also-remove="${chip.alsoRemove}"` : ''}>
            ${chip.label}
            <i class="fi fi-rr-cross-small"></i>
        </button>
    `).join('');

    wrap.querySelectorAll('.search-filter-chip').forEach(btn => {
        btn.addEventListener('click', () => {
            const params = new URLSearchParams(location.search);
            params.delete(btn.dataset.remove);
            if (btn.dataset.alsoRemove) params.delete(btn.dataset.alsoRemove);
            const qs = params.toString();
            location.href = qs ? `arama.html?${qs}` : 'arama.html';
        });
    });
}

function renderOrganizerSection(organizers, { q, organizerId }) {
    const section = document.getElementById('searchOrganizersSection');
    const list = document.getElementById('searchOrganizersList');
    const divider = document.getElementById('searchDivider');
    if (!section || !list) return;

    let items = organizers || [];
    if (organizerId && q) {
        items = items.filter(o => o.id === organizerId);
    }

    if (!items.length) {
        section.hidden = true;
        if (divider) divider.hidden = true;
        return;
    }

    section.hidden = false;
    if (divider) divider.hidden = false;

    list.innerHTML = items.map(org => `
        <a href="organizator-profil.html?id=${org.id}"
           class="search-org-card">
            <span class="search-org-card-icon"><i class="fi fi-rr-building"></i></span>
            <span class="search-org-card-body">
                <span class="search-org-card-name">${org.fullName}</span>
                <span class="search-org-card-meta">${org.eventCount || 0} etkinlik</span>
            </span>
            <i class="fi fi-rr-angle-small-right"></i>
        </a>
    `).join('');
}

function renderEventsSection(eventList) {
    const grid = document.getElementById('searchEventsGrid');
    const empty = document.getElementById('searchEmpty');
    const countEl = document.getElementById('searchEventsCount');
    if (!grid) return;

    if (!eventList.length) {
        grid.innerHTML = '';
        if (empty) empty.hidden = false;
        if (countEl) countEl.textContent = '0 etkinlik';
        return;
    }

    if (empty) empty.hidden = true;
    if (countEl) countEl.textContent = `${eventList.length} etkinlik`;
    grid.innerHTML = eventList.map(e => createVerticalCard(e)).join('');
}

async function initSearchResultsPage() {
    const params = getSearchParams();
    const { q, city, organizerId, organizerName, category } = params;

    if (typeof syncSearchInputs === 'function' && q) syncSearchInputs(q);
    const cityEl = document.getElementById('heroSearchCity');
    if (cityEl && city) cityEl.value = city;

    document.title = q
        ? `“${q}” Arama Sonuçları | eBilet`
        : 'Arama Sonuçları | eBilet';

    const summary = document.getElementById('searchSummary');
    if (summary) summary.textContent = buildSummaryText(params);

    renderActiveFilters(params);

    try {
        const allRes = await fetch(`${API_BASE}/api/events`);
        if (allRes.ok) {
            events = await allRes.json();
        }

        let resultEvents = [];
        let resultOrganizers = [];

        if (q) {
            const searchRes = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(q)}`);
            if (searchRes.ok) {
                const data = await searchRes.json();
                resultEvents = data.events || [];
                resultOrganizers = data.organizers || [];
            } else {
                resultEvents = events.filter(e =>
                    (e.title && e.title.toLowerCase().includes(q.toLowerCase())) ||
                    (e.venue && e.venue.toLowerCase().includes(q.toLowerCase())) ||
                    (e.categoryLabel && e.categoryLabel.toLowerCase().includes(q.toLowerCase()))
                );
            }
        } else if (organizerId) {
            resultEvents = events.filter(e => e.organizerId === organizerId);
            if (organizerName) {
                resultOrganizers = [{
                    id: organizerId,
                    fullName: organizerName,
                    eventCount: resultEvents.length
                }];
            }
        } else {
            resultEvents = [...events];
        }

        if (organizerId) {
            resultEvents = resultEvents.filter(e => e.organizerId === organizerId);
        }
        if (city) resultEvents = filterEventsByCity(resultEvents, city);
        if (category) resultEvents = resultEvents.filter(e => e.category === category);

        renderOrganizerSection(resultOrganizers, params);
        renderEventsSection(resultEvents);
    } catch (err) {
        console.error('Arama sonuçları yüklenemedi:', err);
        const empty = document.getElementById('searchEmpty');
        if (empty) {
            empty.hidden = false;
            empty.querySelector('p').textContent = 'Sonuçlar yüklenirken bir hata oluştu.';
        }
    }

    if (typeof updateCartUI === 'function') updateCartUI();
}

let searchResultsBooted = false;

function bootSearchResults() {
    if (!document.body.classList.contains('search-results-page')) return;
    if (searchResultsBooted) return;
    searchResultsBooted = true;
    initSearchResultsPage();
}

document.addEventListener('header:loaded', bootSearchResults);
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootSearchResults);
} else {
    bootSearchResults();
}
