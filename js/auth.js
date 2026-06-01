function getCurrentUser() {
    try {
        const raw = localStorage.getItem('ebilet_user');
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

function closeAuthModal() {
    document.getElementById('authModal').classList.remove('show');
}

function switchAuthTab(tab, btn) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    if (btn) btn.classList.add('active');

    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    if (loginForm) loginForm.style.display = tab === 'login' ? 'block' : 'none';
    if (registerForm) registerForm.style.display = tab === 'register' ? 'block' : 'none';
}

async function handleLogin(e) {
    e?.preventDefault();
    const email = document.getElementById('loginEmail')?.value;
    const password = document.getElementById('loginPassword')?.value;

    if (!email || !password) {
        showToast('Lütfen tüm alanları doldurun!', 'error');
        return;
    }

    try {
        const response = await fetch('http://127.0.0.1:5000/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();

        if (response.ok) {
            showToast('Başarıyla giriş yapıldı! Hoş geldiniz', 'success');
            localStorage.setItem('ebilet_user', JSON.stringify(data.user));
            closeAuthModal();
            updateAuthUI();

            // Redirect based on role
            setTimeout(() => {
                if (data.user.role === 'superadmin') window.location.href = 'admin.html';
                else if (data.user.role === 'organizer') window.location.href = 'organizator.html';
            }, 1000);
        } else {
            showToast(data.message || 'Giriş başarısız', 'error');
        }
    } catch (err) {
        showToast('Sunucuya bağlanılamadı.', 'error');
    }
}

async function handleRegister(e) {
    e?.preventDefault();
    const fullName = document.getElementById('regFullName')?.value;
    const email = document.getElementById('regEmail')?.value;
    const phone = document.getElementById('regPhone')?.value;
    const password = document.getElementById('regPassword')?.value;

    if (!fullName || !email || !password) {
        showToast('Lütfen gerekli alanları doldurun!', 'error');
        return;
    }

    try {
        const response = await fetch('http://127.0.0.1:5000/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fullName, email, phone, password })
        });
        const data = await response.json();

        if (response.ok) {
            showToast('Hesabınız oluşturuldu! Şimdi giriş yapabilirsiniz.', 'success');
            switchAuthTab('login', document.querySelectorAll('.auth-tab')[0]);
        } else {
            showToast(data.message || 'Kayıt başarısız', 'error');
        }
    } catch (err) {
        showToast('Sunucuya bağlanılamadı.', 'error');
    }
}

function getProfileUrl(user) {
    if (!user) return 'profil.html';
    if (user.role === 'superadmin') return 'admin.html';
    if (user.role === 'organizer') return 'organizator.html';
    return 'profil.html';
}

function getProfileUrlFromStorage() {
    const userJson = localStorage.getItem('ebilet_user');
    if (!userJson) return 'profil.html';
    return getProfileUrl(JSON.parse(userJson));
}

function getProfileLinkLabel() {
    const userJson = localStorage.getItem('ebilet_user');
    if (!userJson) return 'Profilim';
    const user = JSON.parse(userJson);
    if (user.role === 'superadmin') return 'Admin Paneli';
    if (user.role === 'organizer') return 'Organizatör Paneli';
    return 'Profilim';
}

function updateAuthUI() {
    const userJson = localStorage.getItem('ebilet_user');
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');

    if (!userJson) {
        if (loginBtn) loginBtn.innerHTML = 'Giriş Yap';
        if (registerBtn) registerBtn.textContent = 'Kayıt Ol';
        return;
    }
    
    const user = JSON.parse(userJson);

    if (user && loginBtn) {
        loginBtn.innerHTML = `${roleIcon(user.role)} ${user.fullName}`;

        if (registerBtn) {
            registerBtn.innerHTML = `${appIcon('logout', 'fi-icon fi-inline')} Çıkış`;
        }

        const profileLink = document.getElementById('profileLink');
        if (profileLink) {
            profileLink.href = getProfileUrl(user);
            profileLink.textContent = getProfileLinkLabel();
        }
    }
}

function handleLogout() {
    localStorage.removeItem('ebilet_user');
    showToast('Çıkış yapıldı. Güle güle!', 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}
