function fillSelect(select, items, placeholder, valueKey = 'id', labelKey = 'name') {
    if (!select) return;
    select.innerHTML = `<option value="">${placeholder}</option>`;
    for (const item of items) {
        const opt = document.createElement('option');
        opt.value = item[valueKey];
        opt.textContent = item[labelKey];
        select.appendChild(opt);
    }
}

function resetSelect(select, placeholder, disabled = true) {
    if (!select) return;
    select.innerHTML = `<option value="">${placeholder}</option>`;
    select.disabled = disabled;
}

async function loadIller(selectId = 'eventIl') {
    const select = document.getElementById(selectId);
    if (!select) return;

    try {
        const res = await fetch(`${API_BASE}/api/locations/iller`);
        const data = await res.json();
        fillSelect(select, data, 'İl seçin');
    } catch (err) {
        console.error(err);
        if (typeof showToast === 'function') showToast('İller yüklenemedi.', 'error');
    }
}

async function loadIlceler(ilId, ilceSelectId = 'eventIlce', mahalleSelectId = 'eventMahalle') {
    const ilceSelect = document.getElementById(ilceSelectId);
    const mahalleSelect = document.getElementById(mahalleSelectId);

    resetSelect(mahalleSelect, 'Önce ilçe seçin');
    if (!ilId) {
        resetSelect(ilceSelect, 'Önce il seçin');
        return;
    }

    try {
        const res = await fetch(`${API_BASE}/api/locations/ilceler?ilId=${ilId}`);
        const data = await res.json();
        fillSelect(ilceSelect, data, 'İlçe seçin');
        ilceSelect.disabled = false;
    } catch (err) {
        console.error(err);
        if (typeof showToast === 'function') showToast('İlçeler yüklenemedi.', 'error');
    }
}

async function loadMahallelerByIlce(ilceId, mahalleSelectId = 'eventMahalle') {
    const mahalleSelect = document.getElementById(mahalleSelectId);

    if (!ilceId) {
        resetSelect(mahalleSelect, 'Önce ilçe seçin');
        return;
    }

    mahalleSelect.disabled = true;
    mahalleSelect.innerHTML = '<option value="">Yükleniyor...</option>';

    try {
        const res = await fetch(`${API_BASE}/api/locations/mahalleler-by-ilce?ilceId=${ilceId}`);
        const data = await res.json();
        fillSelect(mahalleSelect, data, 'Mahalle seçin');
        mahalleSelect.disabled = false;
    } catch (err) {
        console.error(err);
        resetSelect(mahalleSelect, 'Mahalle yüklenemedi');
        if (typeof showToast === 'function') showToast('Mahalleler yüklenemedi.', 'error');
    }
}

function getSelectedLocation(ilId = 'eventIl', ilceId = 'eventIlce', mahalleId = 'eventMahalle') {
    const ilSelect = document.getElementById(ilId);
    const ilceSelect = document.getElementById(ilceId);
    const mahalleSelect = document.getElementById(mahalleId);

    return {
        ilId: ilSelect?.value ? parseInt(ilSelect.value) : null,
        ilceId: ilceSelect?.value ? parseInt(ilceSelect.value) : null,
        mahalleId: mahalleSelect?.value ? parseInt(mahalleSelect.value) : null,
        ilName: ilSelect?.selectedOptions[0]?.textContent || '',
        ilceName: ilceSelect?.selectedOptions[0]?.textContent || '',
        mahalleName: mahalleSelect?.selectedOptions[0]?.textContent || ''
    };
}

function resetLocationSelects(ilId = 'eventIl', ilceId = 'eventIlce', mahalleId = 'eventMahalle') {
    resetSelect(document.getElementById(ilceId), 'Önce il seçin');
    resetSelect(document.getElementById(mahalleId), 'Önce ilçe seçin');
}

function formatEventVenueName(event) {
    return (event?.venue || '').trim();
}

function formatEventVenue(event) {
    const base = formatEventVenueName(event);
    const loc = [event.mahalleName, event.ilceName, event.ilName].filter(n => n && !n.includes('seçin') && !n.includes('Önce'));
    if (!loc.length) return base;
    const locationStr = loc.join(', ');
    return base ? `${base}, ${locationStr}` : locationStr;
}
