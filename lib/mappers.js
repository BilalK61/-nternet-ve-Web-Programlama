function mapTicketType(row) {
    return {
        id: row.id,
        eventId: row.event_id,
        name: row.name,
        price: row.price,
        capacity: row.capacity
    };
}

function mapEvent(row, ticketTypes = []) {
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
        price: row.price,
        image: row.image,
        badge: row.badge || '',
        badgeClass: row.badge_class || '',
        icon: row.icon,
        organizerId: row.organizer_id,
        ilId: row.il_id,
        ilceId: row.ilce_id,
        mahalleId: row.mahalle_id,
        ilName: row.il_name || '',
        ilceName: row.ilce_name || '',
        mahalleName: row.mahalle_name || '',
        ticketTypes: ticketTypes.map(mapTicketType)
    };
}

function mapUser(row) {
    return {
        id: row.id,
        fullName: row.full_name,
        email: row.email,
        phone: row.phone,
        role: row.role,
        createdAt: row.created_at
    };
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
        price: body.price,
        image: body.image,
        badge: body.badge || '',
        badge_class: body.badgeClass || '',
        icon: body.icon,
        organizer_id: body.organizerId || null,
        il_id: body.ilId || null,
        ilce_id: body.ilceId || null,
        mahalle_id: body.mahalleId || null,
        il_name: body.ilName || null,
        ilce_name: body.ilceName || null,
        mahalle_name: body.mahalleName || null
    };
}

module.exports = { mapEvent, mapTicketType, mapUser, eventToDb };
