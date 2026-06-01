
function toggleMobileSearch() {
    document.getElementById('mobileSearchBar')?.classList.toggle('open');
}

function configureHeader(mode) {
    const show = (part, visible) => {
        document.querySelectorAll(`[data-header-part="${part}"]`).forEach(el => {
            el.hidden = !visible;
        });
    };

    show('nav', mode === 'default');
    show('auth-default', mode === 'default');
    show('auth-checkout', mode === 'checkout');
    show('auth-profile', mode === 'profile');

    const profileLink = document.getElementById('profileLink');
    if (profileLink && typeof getProfileUrlFromStorage === 'function') {
        profileLink.href = getProfileUrlFromStorage();
        profileLink.textContent = getProfileLinkLabel();
    }
}

function initHeaderEvents() {
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const cartBtn = document.getElementById('cartBtn');

    if (loginBtn && loginBtn.tagName === 'BUTTON') {
        loginBtn.addEventListener('click', () => {
            const userJson = localStorage.getItem('ebilet_user');
            if (userJson) {
                window.location.href = getProfileUrl(JSON.parse(userJson));
            } else {
                document.getElementById('authModal')?.classList.add('show');
                switchAuthTab('login', document.querySelectorAll('.auth-tab')[0]);
            }
        });
    }

    if (registerBtn) {
        registerBtn.addEventListener('click', () => {
            const mode = document.body.dataset.header;
            if (mode === 'profile' || localStorage.getItem('ebilet_user')) {
                handleLogout();
            } else {
                document.getElementById('authModal')?.classList.add('show');
                switchAuthTab('register', document.querySelectorAll('.auth-tab')[1]);
            }
        });
    }

    if (cartBtn) {
        cartBtn.addEventListener('click', () => {
            document.getElementById('cartSidebar')?.classList.add('open');
            document.getElementById('cartOverlay')?.classList.add('show');
        });
    }

    const onSearchEnter = e => {
        if (e.key === 'Enter' && typeof searchEvents === 'function') {
            e.preventDefault();
            searchEvents();
        }
    };
    document.getElementById('searchInput')?.addEventListener('keydown', onSearchEnter);
    document.getElementById('mobileSearchInput')?.addEventListener('keydown', onSearchEnter);
    document.getElementById('heroSearchInput')?.addEventListener('keydown', onSearchEnter);

    if (typeof initSearch === 'function') initSearch();
    initHeaderScrollHide();
}

function initHeaderScrollHide() {
    if (!document.body.classList.contains('page-home')) return;

    const header = document.querySelector('.site-header');
    if (!header) return;

    let lastY = window.scrollY;
    let ticking = false;
    const threshold = 6;
    const minScroll = 72;

    const update = () => {
        const y = window.scrollY;

        if (y <= minScroll) {
            header.classList.remove('header-hidden');
            document.body.classList.remove('header-nav-hidden');
            document.getElementById('mobileSearchBar')?.classList.remove('open');
        } else if (y > lastY + threshold) {
            header.classList.add('header-hidden');
            document.body.classList.add('header-nav-hidden');
            document.getElementById('mobileSearchBar')?.classList.remove('open');
        } else if (y < lastY - threshold) {
            header.classList.remove('header-hidden');
            document.body.classList.remove('header-nav-hidden');
        }

        lastY = y;
        ticking = false;
    };

    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(update);
            ticking = true;
        }
    }, { passive: true });
}

async function loadSiteHeader() {
    const root = document.getElementById('header-root');
    if (!root) return;

    try {
        const res = await fetch('partials/header.html');
        if (!res.ok) throw new Error('Header yüklenemedi');
        root.innerHTML = await res.text();

        configureHeader(document.body.dataset.header || 'default');
        initHeaderEvents();

        if (typeof updateAuthUI === 'function') updateAuthUI();
        if (typeof updateCartUI === 'function') updateCartUI();

        document.dispatchEvent(new Event('header:loaded'));
    } catch (err) {
        console.error(err);
    }
}

if (document.getElementById('header-root')) {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', loadSiteHeader);
    } else {
        loadSiteHeader();
    }
}
