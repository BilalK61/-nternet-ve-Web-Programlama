
const CATEGORY_ICON_CLASS = {
    futbol: 'fi-rr-football',
    konser: 'fi-rr-music-alt',
    tiyatro: 'fi-rr-theater-masks',
    sinema: 'fi-rr-film',
    'stand-up': 'fi-rr-microphone',
    festival: 'fi-rr-star'
};

/** Veritabanı events.icon (varchar) için kısa emoji */
const CATEGORY_EVENT_EMOJI = {
    futbol: '⚽',
    konser: '🎵',
    tiyatro: '🎭',
    sinema: '🎬',
    'stand-up': '🎤',
    festival: '🎪'
};

const APP_ICONS = {
    calendar: 'fi-rr-calendar',
    marker: 'fi-rr-marker',
    search: 'fi-rr-search',
    clock: 'fi-rr-clock',
    ticket: 'fi-rr-ticket',
    cart: 'fi-rr-shopping-cart',
    user: 'fi-rr-user',
    users: 'fi-rr-users',
    building: 'fi-rr-building',
    logout: 'fi-rr-sign-out-alt',
    bolt: 'fi-rr-bolt',
    check: 'fi-rr-check',
    cross: 'fi-rr-cross',
    coins: 'fi-rr-coins',
    flame: 'fi-rr-flame',
    star: 'fi-rr-star',
    stadium: 'fi-rr-court-sport',
    creditCard: 'fi-rr-credit-card',
    smartphone: 'fi-rr-smartphone',
    lock: 'fi-rr-lock',
    party: 'fi-rr-glass-cheers'
};

function fiIcon(className, extraClass = '') {
    const cls = className.startsWith('fi ') ? className : `fi ${className}`;
    const extra = extraClass ? ` ${extraClass}` : '';
    return `<i class="${cls}${extra}" aria-hidden="true"></i>`;
}

function appIcon(name, extraClass = 'fi-icon') {
    const cls = APP_ICONS[name];
    return cls ? fiIcon(cls, extraClass) : '';
}

function catIcon(category, extraClass = 'fi-icon') {
    const iconClass = CATEGORY_ICON_CLASS[category] || 'fi-rr-ticket';
    return fiIcon(iconClass, extraClass);
}

function favIcon(liked, extraClass = 'fi-icon') {
    return liked
        ? fiIcon('fi-sr-heart', `${extraClass} fav-liked`)
        : fiIcon('fi-rr-heart', extraClass);
}

function getCategoryIconClass(category) {
    return CATEGORY_ICON_CLASS[category] || 'fi-rr-ticket';
}

function getCategoryIcon(category) {
    return getCategoryIconClass(category);
}

function getEventEmojiIcon(category) {
    return CATEGORY_EVENT_EMOJI[category] || '🎫';
}

function roleIcon(role, extraClass = 'fi-icon fi-inline') {
    if (role === 'superadmin') return appIcon('bolt', extraClass);
    if (role === 'organizer') return appIcon('building', extraClass);
    return appIcon('user', extraClass);
}

function orderStatusLabel(status) {
    const map = {
        upcoming: { icon: 'calendar', text: 'Yaklaşan' },
        completed: { icon: 'check', text: 'Tamamlandı' },
        cancelled: { icon: 'cross', text: 'İptal' }
    };
    const item = map[status] || map.upcoming;
    return `${appIcon(item.icon, 'fi-icon fi-inline')} ${item.text}`;
}

function eventMetaHtml(dateText, venueText) {
    return `
        <span>${appIcon('calendar', 'fi-icon fi-inline')} ${dateText}</span>
        <span>${appIcon('marker', 'fi-icon fi-inline')} ${venueText}</span>
    `;
}

function cartItemIcon(item) {
    if (item.category) return catIcon(item.category);
    return appIcon('ticket');
}
