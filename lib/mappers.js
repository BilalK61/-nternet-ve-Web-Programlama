function mapTicketType(row) {
    return {
        id: row.id,
        eventId: row.event_id,
        name: row.name,
        price: row.price,
        capacity: row.capacity
    };
}

function mapEvent(row, ticketTypes = [], extra = {}) {
    return {
        id: row.id,
        title: row.title,
        category: row.category,
        categoryLabel: row.category_label,
        date: row.date,
        day: row.day,
        month: row.month,
        time: row.time,
        venue: row.venue,
        description: row.description || '',
        price: row.price,
        image: row.image,
        badge: row.badge || '',
        badgeClass: row.badge_class || '',
        icon: row.icon,
        organizerId: row.organizer_id,
        venueId: row.venue_id,
        status: row.status || 'published',
        statusNote: row.status_note || '',
        ilId: row.il_id,
        ilceId: row.ilce_id,
        mahalleId: row.mahalle_id,
        ilName: row.il_name || '',
        ilceName: row.ilce_name || '',
        mahalleName: row.mahalle_name || '',
        ticketTypes: ticketTypes.map(mapTicketType),
        venueOwnerName: extra.venueOwnerName || '',
        venueOwnerId: extra.venueOwnerId || null
    };
}

function normalizeVenueBlocks(row) {
    if (Array.isArray(row.blocks) && row.blocks.length) {
        return row.blocks.map(b => ({
            name: String(b.name || '').trim(),
            seats: Number(b.seats) || 0,
            status: b.status === 'closed' ? 'closed' : 'open'
        })).filter(b => b.name);
    }

    const blocks = [];
    const open = Array.isArray(row.open_blocks) ? row.open_blocks : [];
    const closed = Array.isArray(row.closed_blocks) ? row.closed_blocks : [];
    for (const item of open) {
        const name = typeof item === 'string' ? item : item?.name;
        if (name) blocks.push({ name, seats: Number(item?.seats) || 0, status: 'open' });
    }
    for (const item of closed) {
        const name = typeof item === 'string' ? item : item?.name;
        if (name) blocks.push({ name, seats: Number(item?.seats) || 0, status: 'closed' });
    }
    return blocks;
}

function mapVenue(row, ownerName = '') {
    const blocks = normalizeVenueBlocks(row);
    const seatTotal = blocks.reduce((sum, b) => sum + b.seats, 0);

    return {
        id: row.id,
        ownerId: row.owner_id,
        ownerName,
        name: row.name,
        ilId: row.il_id,
        ilceId: row.ilce_id,
        mahalleId: row.mahalle_id,
        ilName: row.il_name || '',
        ilceName: row.ilce_name || '',
        mahalleName: row.mahalle_name || '',
        seatCount: seatTotal || row.seat_count || 0,
        blockCount: blocks.length || row.block_count || 0,
        blocks,
        openBlocks: blocks.filter(b => b.status === 'open').map(b => b.name),
        closedBlocks: blocks.filter(b => b.status === 'closed').map(b => b.name),
        createdAt: row.created_at
    };
}

function mapBookingRequest(row, extra = {}) {
    return {
        id: row.id,
        eventId: row.event_id,
        venueId: row.venue_id,
        requesterId: row.requester_id,
        ownerId: row.owner_id,
        ownerStatus: row.owner_status,
        ownerNote: row.owner_note || '',
        respondedAt: row.responded_at,
        createdAt: row.created_at,
        eventTitle: extra.eventTitle || '',
        venueName: extra.venueName || '',
        requesterName: extra.requesterName || ''
    };
}

function venueToDb(body) {
    return {
        owner_id: body.ownerId,
        name: body.name,
        il_id: body.ilId || null,
        ilce_id: body.ilceId || null,
        mahalle_id: body.mahalleId || null,
        il_name: body.ilName || null,
        ilce_name: body.ilceName || null,
        mahalle_name: body.mahalleName || null,
        seat_count: (body.blocks || []).reduce((s, b) => s + (Number(b.seats) || 0), 0) || body.seatCount || 0,
        block_count: (body.blocks || []).length || body.blockCount || 0,
        blocks: body.blocks || [],
        open_blocks: (body.blocks || []).filter(b => b.status !== 'closed').map(b => b.name),
        closed_blocks: (body.blocks || []).filter(b => b.status === 'closed').map(b => b.name)
    };
}

function mapUser(row) {
    const firstName = row.first_name || '';
    const lastName = row.last_name || '';
    const fullName = row.full_name
        || [firstName, lastName].filter(Boolean).join(' ').trim();

    return {
        id: row.id,
        fullName,
        firstName,
        lastName,
        email: row.email,
        phone: row.phone,
        role: row.role,
        birthDate: row.birth_date || null,
        ilId: row.il_id ?? null,
        ilName: row.il_name || '',
        createdAt: row.created_at
    };
}

function userProfileToDb(body) {
    const firstName = String(body.firstName || '').trim();
    const lastName = String(body.lastName || '').trim();
    return {
        first_name: firstName || null,
        last_name: lastName || null,
        full_name: [firstName, lastName].filter(Boolean).join(' ').trim() || null,
        email: body.email ? String(body.email).trim().toLowerCase() : undefined,
        phone: body.phone != null ? String(body.phone).trim() : undefined,
        birth_date: body.birthDate || null,
        il_id: body.ilId ? parseInt(body.ilId, 10) : null,
        il_name: body.ilName != null ? String(body.ilName).trim() : undefined
    };
}

function mapPublicProfile(row, stats = {}) {
    return {
        id: row.id,
        fullName: row.full_name,
        role: row.role,
        createdAt: row.created_at,
        eventCount: stats.eventCount ?? 0,
        followerCount: stats.followerCount ?? 0,
        isFollowing: !!stats.isFollowing
    };
}

const CATEGORY_EVENT_EMOJI = {
    futbol: '⚽',
    konser: '🎵',
    tiyatro: '🎭',
    sinema: '🎬',
    'stand-up': '🎤',
    festival: '🎪'
};

function eventIconForDb(icon, category) {
    const value = icon || CATEGORY_EVENT_EMOJI[category] || '🎫';
    if ([...String(value)].length <= 10) return value;
    return CATEGORY_EVENT_EMOJI[category] || '🎫';
}

function eventToDb(body) {
    return {
        title: body.title,
        category: body.category,
        category_label: body.categoryLabel,
        date: body.date,
        day: body.day,
        month: body.month,
        time: body.time,
        venue: body.venue,
        description: (body.description || '').trim() || null,
        price: body.price,
        image: body.image,
        badge: body.badge || '',
        badge_class: body.badgeClass || '',
        icon: eventIconForDb(body.icon, body.category),
        organizer_id: body.organizerId || null,
        il_id: body.ilId || null,
        ilce_id: body.ilceId || null,
        mahalle_id: body.mahalleId || null,
        il_name: body.ilName || null,
        ilce_name: body.ilceName || null,
        mahalle_name: body.mahalleName || null,
        venue_id: body.venueId || null,
        status: body.status || 'published',
        status_note: body.statusNote || null
    };
}

module.exports = {
    mapEvent,
    mapTicketType,
    mapUser,
    mapPublicProfile,
    mapVenue,
    mapBookingRequest,
    eventToDb,
    venueToDb,
    userProfileToDb,
    normalizeVenueBlocks
};
