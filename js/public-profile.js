let publicProfile = null;
let profileOrganizerId = null;

function getOrganizerProfileUrl(id) {
    return `organizator-profil.html?id=${id}`;
}

function getProfileIdFromUrl() {
    const id = Number(new URLSearchParams(location.search).get('id'));
    return Number.isFinite(id) && id > 0 ? id : null;
}

function getInitials(name) {
    return (name || '')
        .split(' ')
        .filter(Boolean)
        .map(n => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2) || '?';
}

function formatMemberSince(iso) {
    if (!iso) return '';
    return new Date(iso).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
}

function updateFollowButton(isFollowing) {
    const btn = document.getElementById('followBtn');
    if (!btn) return;

    btn.classList.toggle('following', isFollowing);
    btn.innerHTML = isFollowing
        ? '<i class="fi fi-rr-check"></i> Takip Ediliyor'
        : '<i class="fi fi-rr-plus"></i> Takip Et';
    btn.setAttribute('aria-pressed', isFollowing ? 'true' : 'false');
}

async function fetchFollowerCount(organizerId) {
    try {
        const res = await fetch(`${API_BASE}/api/users/${organizerId}/profile`);
        if (!res.ok) return null;
        const data = await res.json();
        return data.followerCount;
    } catch {
        return null;
    }
}

async function toggleFollow() {
    if (!profileOrganizerId) return;

    const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;

    if (!user) {
        const nowFollowing = toggleGuestFollowing(profileOrganizerId);
        updateFollowButton(nowFollowing);
        const countEl = document.getElementById('ppFollowerCount');
        if (countEl && publicProfile) {
            let n = publicProfile.followerCount || 0;
            n += nowFollowing ? 1 : -1;
            if (n < 0) n = 0;
            countEl.textContent = n;
            publicProfile.followerCount = n;
        }
        showToast(nowFollowing ? 'Takip edildi' : 'Takip bırakıldı', nowFollowing ? 'success' : 'error');
        return;
    }

    if (user.id === profileOrganizerId) {
        showToast('Kendi profilinizi takip edemezsiniz', 'error');
        return;
    }

    const following = publicProfile?.isFollowing;
    const url = `${API_BASE}/api/users/${profileOrganizerId}/follow`;
    const res = await fetch(url, {
        method: following ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id })
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        showToast(data.message || 'İşlem başarısız', 'error');
        return;
    }

    publicProfile.isFollowing = !following;
    updateFollowButton(publicProfile.isFollowing);

    const count = await fetchFollowerCount(profileOrganizerId);
    if (count !== null) {
        publicProfile.followerCount = count;
        const countEl = document.getElementById('ppFollowerCount');
        if (countEl) countEl.textContent = count;
    }

    showToast(
        publicProfile.isFollowing ? 'Takip edildi' : 'Takip bırakıldı',
        publicProfile.isFollowing ? 'success' : 'error'
    );
}

function renderProfileEvents(eventList) {
    const grid = document.getElementById('ppEventsGrid');
    const empty = document.getElementById('ppEventsEmpty');
    if (!grid) return;

    if (!eventList.length) {
        grid.innerHTML = '';
        if (empty) empty.hidden = false;
        return;
    }

    if (empty) empty.hidden = true;
    grid.innerHTML = eventList.map(e => createVerticalCard(e)).join('');
}

async function loadPublicProfile() {
    profileOrganizerId = getProfileIdFromUrl();
    const root = document.getElementById('publicProfileRoot');

    if (!profileOrganizerId) {
        if (root) {
            root.innerHTML = `
                <div class="pp-error">
                    <i class="fi fi-rr-exclamation"></i>
                    <h2>Profil bulunamadı</h2>
                    <p>Geçersiz veya eksik profil bağlantısı.</p>
                    <a href="index.html" class="btn-back-home">Ana Sayfa</a>
                </div>`;
        }
        return;
    }

    const user = typeof getCurrentUser === 'function' ? getCurrentUser() : null;
    const viewerQuery = user ? `?viewerId=${user.id}` : '';

    try {
        const [profileRes, eventsRes, allEventsRes] = await Promise.all([
            fetch(`${API_BASE}/api/users/${profileOrganizerId}/profile${viewerQuery}`),
            fetch(`${API_BASE}/api/users/${profileOrganizerId}/events`),
            fetch(`${API_BASE}/api/events`)
        ]);

        if (!profileRes.ok) {
            throw new Error('Profil yüklenemedi');
        }

        publicProfile = await profileRes.json();
        const orgEvents = eventsRes.ok ? await eventsRes.json() : [];

        if (allEventsRes.ok) {
            events = await allEventsRes.json();
        }

        if (!user && isGuestFollowing(profileOrganizerId)) {
            publicProfile.isFollowing = true;
        }

        document.title = `${publicProfile.fullName} | eBilet`;

        const avatar = document.getElementById('ppAvatar');
        const name = document.getElementById('ppName');
        const since = document.getElementById('ppMemberSince');
        const eventCount = document.getElementById('ppEventCount');
        const followerCount = document.getElementById('ppFollowerCount');
        const breadcrumb = document.getElementById('ppBreadcrumbName');
        const eventsLink = document.getElementById('ppAllEventsLink');

        if (avatar) avatar.textContent = getInitials(publicProfile.fullName);
        if (name) name.textContent = publicProfile.fullName;
        if (breadcrumb) breadcrumb.textContent = publicProfile.fullName;
        if (since) since.textContent = `Üye: ${formatMemberSince(publicProfile.createdAt)}`;
        if (eventCount) eventCount.textContent = publicProfile.eventCount;
        if (followerCount) followerCount.textContent = publicProfile.followerCount;
        if (eventsLink) {
            eventsLink.href = `arama.html?organizer=${profileOrganizerId}&ad=${encodeURIComponent(publicProfile.fullName)}`;
        }

        const followBtn = document.getElementById('followBtn');
        if (user && user.id === profileOrganizerId) {
            followBtn.hidden = true;
        } else {
            followBtn.hidden = false;
            updateFollowButton(publicProfile.isFollowing);
        }

        renderProfileEvents(orgEvents);
    } catch (err) {
        console.error(err);
        if (root) {
            root.innerHTML = `
                <div class="pp-error">
                    <i class="fi fi-rr-exclamation"></i>
                    <h2>Profil yüklenemedi</h2>
                    <p>Bağlantınızı kontrol edip tekrar deneyin.</p>
                    <a href="index.html" class="btn-back-home">Ana Sayfa</a>
                </div>`;
        }
    }

    if (typeof updateCartUI === 'function') updateCartUI();
}

let publicProfileBooted = false;

function bootPublicProfile() {
    if (!document.body.classList.contains('public-profile-page')) return;
    if (publicProfileBooted) return;
    publicProfileBooted = true;

    const followBtn = document.getElementById('followBtn');
    followBtn?.addEventListener('click', toggleFollow);

    loadPublicProfile();
}

document.addEventListener('header:loaded', bootPublicProfile);
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootPublicProfile);
} else {
    bootPublicProfile();
}
