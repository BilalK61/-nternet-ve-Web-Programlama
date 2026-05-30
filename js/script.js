
document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('header-root')) initPage();
});

document.addEventListener('header:loaded', initPage);

let pageInitialized = false;

function initPage() {
    if (pageInitialized) return;
    pageInitialized = true;
    if (document.getElementById('eventList') && typeof fetchEvents === 'function') {
        fetchEvents();
    }

    if (document.body.classList.contains('profile-page') && typeof loadProfile === 'function') {
        loadProfile();
    }

    if (document.getElementById('orderItems') && typeof loadCheckout === 'function') {
        loadCheckout();
    }

    if (document.body.classList.contains('event-detail-page') && typeof updateCartUI === 'function') {
        updateCartUI();
    }

    const ticketModal = document.getElementById('ticketModal');
    if (ticketModal) {
        ticketModal.addEventListener('click', e => {
            if (e.target === ticketModal) closeModal();
        });
    }

    const authModal = document.getElementById('authModal');
    if (authModal) {
        authModal.addEventListener('click', e => {
            if (e.target === authModal) closeAuthModal();
        });
    }
}

document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        if (typeof closeModal === 'function') closeModal();
        if (typeof closeAuthModal === 'function') closeAuthModal();
        if (typeof closeCart === 'function') closeCart();
    }
});
