function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('tr-TR', {
        day: 'numeric', month: 'long', year: 'numeric'
    });
}

function formatPrice(price) {
    return '₺' + price.toLocaleString('tr-TR');
}

function getTimeAgo(dateStr) {
    const d = new Date(dateStr);
    const now = new Date();
    const diffH = Math.floor((now - d) / (1000 * 60 * 60));
    if (diffH < 1) return 'Az önce';
    if (diffH < 24) return `${diffH}s`;
    const diffD = Math.floor(diffH / 24);
    if (diffD < 7) return `${diffD}g`;
    return d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    setTimeout(() => { toast.classList.remove('show'); }, 3000);
}
