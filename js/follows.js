
const GUEST_FOLLOWS_KEY = 'ebilet_following_guest';

function getGuestFollowing() {
    try {
        return JSON.parse(localStorage.getItem(GUEST_FOLLOWS_KEY) || '[]');
    } catch {
        return [];
    }
}

function setGuestFollowing(ids) {
    localStorage.setItem(GUEST_FOLLOWS_KEY, JSON.stringify(ids));
}

function isGuestFollowing(organizerId) {
    return getGuestFollowing().includes(Number(organizerId));
}

function toggleGuestFollowing(organizerId) {
    const id = Number(organizerId);
    let list = getGuestFollowing();
    const following = list.includes(id);
    if (following) {
        list = list.filter(x => x !== id);
    } else {
        list.push(id);
    }
    setGuestFollowing(list);
    return !following;
}
