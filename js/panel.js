
function openPanelSidebar() {
    document.getElementById('panelSidebar')?.classList.add('open');
    document.getElementById('panelOverlay')?.classList.add('open');
}

function closePanelSidebar() {
    document.getElementById('panelSidebar')?.classList.remove('open');
    document.getElementById('panelOverlay')?.classList.remove('open');
}

function switchPanel(panelId, btn, prefix = 'panel') {
    document.querySelectorAll('.panel-section').forEach(s => s.classList.remove('active'));
    document.getElementById(`${prefix}-${panelId}`)?.classList.add('active');

    document.querySelectorAll('.panel-nav-item[data-panel]').forEach(m => m.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const titleEl = document.getElementById('pageTitle');
    if (titleEl && btn?.dataset?.title) {
        titleEl.textContent = btn.dataset.title;
    }

    closePanelSidebar();
}

function initPanelUser(user, roleLabel) {
    const nameEl = document.getElementById('panelUserName');
    const roleEl = document.getElementById('panelUserRole');
    if (nameEl) nameEl.textContent = user.fullName;
    if (roleEl) roleEl.textContent = roleLabel;
}

function formatShortDate(dateStr) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' });
}

const MONTHS_TR = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

function getMonthLabel(dateStr) {
    if (!dateStr) return '';
    return MONTHS_TR[new Date(dateStr).getMonth()];
}

