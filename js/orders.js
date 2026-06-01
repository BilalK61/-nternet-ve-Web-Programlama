const ORDERS_STORAGE_KEY = 'ebilet_orders';

function readAllOrders() {
    try {
        return JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
    } catch {
        return [];
    }
}

function writeAllOrders(orders) {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
}

function getOrdersForUser(userId) {
    return readAllOrders()
        .filter(o => String(o.userId) === String(userId))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

function saveUserOrder(userId, orderNum, items, total) {
    const orders = readAllOrders();
    orders.push({
        id: orderNum,
        userId,
        createdAt: new Date().toISOString(),
        total,
        items: items.map(item => ({ ...item }))
    });
    writeAllOrders(orders);
}

function ticketStatusFromEventDate(eventDate) {
    if (!eventDate) return 'completed';
    const d = new Date(eventDate);
    if (Number.isNaN(d.getTime())) return 'completed';
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    d.setHours(0, 0, 0, 0);
    return d >= today ? 'upcoming' : 'completed';
}

function flattenOrdersToTickets(orders) {
    const tickets = [];
    for (const order of orders) {
        for (const item of order.items || []) {
            tickets.push({
                orderId: order.id,
                title: item.title,
                type: item.type,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                totalPrice: item.totalPrice,
                date: item.date || item.dateDisplay || '',
                eventDate: item.eventDate || item.date,
                venue: item.venue || '',
                time: item.time || '',
                category: item.category || '',
                day: item.day || '',
                month: item.month || '',
                status: item.status || ticketStatusFromEventDate(item.eventDate || item.date),
                purchasedAt: order.createdAt
            });
        }
    }
    return tickets.sort((a, b) => {
        const da = new Date(a.eventDate || a.purchasedAt);
        const db = new Date(b.eventDate || b.purchasedAt);
        return db - da;
    });
}

function computeOrderStats(orders) {
    const tickets = flattenOrdersToTickets(orders);
    const ticketCount = tickets.reduce((s, t) => s + (t.quantity || 1), 0);
    const totalSpent = orders.reduce((s, o) => s + (o.total || 0), 0);
    const upcomingEvents = tickets.filter(t => t.status === 'upcoming').length;
    return { ticketCount, totalSpent, upcomingEvents, tickets };
}

function getMembershipTier({ totalSpent, ticketCount, role }) {
    if (role === 'organizer') {
        return {
            label: 'Organizatör',
            sinceNote: 'Etkinlik yönetim hesabı',
            nextLabel: null,
            pointsLeft: 0,
            progress: 100
        };
    }
    if (role === 'superadmin') {
        return {
            label: 'Sistem Yöneticisi',
            sinceNote: 'Yönetici hesabı',
            nextLabel: null,
            pointsLeft: 0,
            progress: 100
        };
    }

    const points = Math.floor(totalSpent / 10);
    if (points >= 1000) {
        return {
            label: 'Platinum Üye',
            sinceNote: null,
            nextLabel: null,
            pointsLeft: 0,
            progress: 100
        };
    }
    if (points >= 500) {
        return {
            label: 'Gold Üye',
            sinceNote: null,
            nextLabel: "Platinum'a",
            pointsLeft: 1000 - points,
            progress: Math.min(100, Math.round(((points - 500) / 500) * 100))
        };
    }
    if (points >= 100) {
        return {
            label: 'Silver Üye',
            sinceNote: null,
            nextLabel: "Gold'a",
            pointsLeft: 500 - points,
            progress: Math.min(100, Math.round(((points - 100) / 400) * 100))
        };
    }
    return {
        label: 'Standart Üye',
        sinceNote: null,
        nextLabel: "Silver'a",
        pointsLeft: Math.max(0, 100 - points),
        progress: Math.min(100, Math.round((points / 100) * 100))
    };
}

function formatMemberSince(createdAt) {
    if (!createdAt) return '—';
    return new Date(createdAt).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
}

function roleLabelTr(role) {
    const map = {
        user: 'Bilet Alan Kullanıcı',
        organizer: 'Organizatör',
        superadmin: 'Süper Admin'
    };
    return map[role] || 'Üye';
}
