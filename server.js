const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
require('dotenv').config();

const supabase = require('./lib/supabase');
const {
    mapEvent,
    mapUser,
    mapPublicProfile,
    mapVenue,
    mapBookingRequest,
    eventToDb,
    venueToDb,
    userProfileToDb,
    normalizeVenueBlocks
} = require('./lib/mappers');

async function attachTicketTypes(events) {
    const eventIds = events.map(e => e.id);
    let ticketsByEvent = {};
    if (eventIds.length) {
        const { data: ticketTypes, error: ttError } = await supabase
            .from('ticket_types')
            .select('*')
            .in('event_id', eventIds);
        if (ttError) throw ttError;
        for (const tt of ticketTypes || []) {
            if (!ticketsByEvent[tt.event_id]) ticketsByEvent[tt.event_id] = [];
            ticketsByEvent[tt.event_id].push(tt);
        }
    }
    return ticketsByEvent;
}

async function mapEventsWithTickets(rows, extraByEventId = {}) {
    const ticketsByEvent = await attachTicketTypes(rows);
    return rows.map(row => mapEvent(row, ticketsByEvent[row.id] || [], extraByEventId[row.id] || {}));
}

const EVENT_BUCKET = 'etkinlik';
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Sadece JPEG, PNG, WebP veya GIF yüklenebilir.'));
        }
    }
});

const app = express();
app.use(cors());
app.use(express.json());

async function checkConnection() {
    const { error } = await supabase.from('events').select('id').limit(1);
    if (error) {
        console.error('❌ Supabase bağlantı hatası:', error.message);
        console.error('   .env dosyasında SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY kontrol edin.');
        console.error('   supabase/migrations/001_schema.sql dosyasını Supabase SQL Editor\'de çalıştırdınız mı?');
    } else {
        console.log('✅ Supabase bağlantısı başarılı');
    }
}

checkConnection();

app.post('/api/register', async (req, res) => {
    try {
        const { fullName, email, phone, password } = req.body;
        console.log('📝 Kayıt isteği:', email);

        const { data: existing } = await supabase
            .from('users')
            .select('id')
            .eq('email', email)
            .maybeSingle();

        if (existing) {
            console.log('⚠️ Email zaten var:', email);
            return res.status(400).json({ message: 'Bu e-posta adresi zaten kullanımda.' });
        }

        const { error } = await supabase.from('users').insert({
            full_name: fullName,
            first_name: fullName,
            last_name: '',
            email,
            phone,
            password,
            role: 'user'
        });

        if (error) throw error;

        console.log('✅ Kayıt başarılı:', email);
        res.status(201).json({ message: 'Kayıt başarıyla oluşturuldu.' });
    } catch (err) {
        console.error('❌ Kayıt hatası:', err.message);
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/users/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (!Number.isFinite(id)) {
            return res.status(400).json({ message: 'Geçersiz kullanıcı id.' });
        }
        const { data: user, error } = await supabase
            .from('users')
            .select('id, full_name, first_name, last_name, email, phone, role, birth_date, il_id, il_name, created_at')
            .eq('id', id)
            .maybeSingle();
        if (error) throw error;
        if (!user) return res.status(404).json({ message: 'Kullanıcı bulunamadı.' });
        res.json(mapUser(user));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.patch('/api/users/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id, 10);
        if (!Number.isFinite(id)) {
            return res.status(400).json({ message: 'Geçersiz kullanıcı id.' });
        }

        const { firstName, lastName, email, phone, birthDate, ilId } = req.body;
        if (!firstName?.trim() || !lastName?.trim()) {
            return res.status(400).json({ message: 'Ad ve soyad zorunludur.' });
        }
        if (!email?.trim()) {
            return res.status(400).json({ message: 'E-posta zorunludur.' });
        }

        const payload = userProfileToDb(req.body);

        if (payload.il_id) {
            const { data: ilRow } = await supabase
                .from('iller')
                .select('name')
                .eq('id', payload.il_id)
                .maybeSingle();
            payload.il_name = ilRow?.name || payload.il_name || null;
        } else {
            payload.il_name = null;
        }

        const { data: existing } = await supabase
            .from('users')
            .select('id, email')
            .eq('email', payload.email)
            .neq('id', id)
            .maybeSingle();

        if (existing) {
            return res.status(400).json({ message: 'Bu e-posta adresi başka bir hesapta kayıtlı.' });
        }

        const updateFields = {
            first_name: payload.first_name,
            last_name: payload.last_name,
            full_name: payload.full_name,
            email: payload.email,
            phone: payload.phone || null,
            birth_date: payload.birth_date,
            il_id: payload.il_id,
            il_name: payload.il_name
        };

        const { data, error } = await supabase
            .from('users')
            .update(updateFields)
            .eq('id', id)
            .select('id, full_name, first_name, last_name, email, phone, role, birth_date, il_id, il_name, created_at')
            .single();

        if (error) throw error;
        res.json({ message: 'Profil güncellendi.', user: mapUser(data) });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', email)
            .eq('password', password)
            .maybeSingle();

        if (error) throw error;

        if (user) {
            res.json({ message: 'Giriş başarılı', user: mapUser(user) });
        } else {
            res.status(401).json({ message: 'E-posta veya şifre hatalı.' });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/admin/events', async (req, res) => {
    try {
        const { organizerId, role } = req.query;

        if (role === 'organizer' && organizerId) {
            const { data, error } = await supabase
                .from('events')
                .select('*')
                .eq('organizer_id', organizerId)
                .order('id', { ascending: false });

            if (error) throw error;
            res.json(await mapEventsWithTickets(data || []));
        } else if (role === 'superadmin') {
            const { data, error } = await supabase.from('events').select('*').order('id', { ascending: false });
            if (error) throw error;
            res.json(await mapEventsWithTickets(data || []));
        } else {
            res.status(403).json({ message: 'Yetkisiz erişim' });
        }
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.get('/api/admin/users', async (req, res) => {
    try {
        const { role } = req.query;
        if (role !== 'superadmin') {
            return res.status(403).json({ message: 'Yetkisiz erişim' });
        }

        const { data, error } = await supabase
            .from('users')
            .select('id, full_name, email, phone, role, created_at')
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(data.map(mapUser));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/admin/organizers', async (req, res) => {
    try {
        const { role } = req.query;
        if (role !== 'superadmin') {
            return res.status(403).json({ message: 'Yetkisiz erişim' });
        }

        const { fullName, email, phone, password } = req.body;
        if (!fullName || !email || !password) {
            return res.status(400).json({ message: 'Ad, e-posta ve şifre zorunludur' });
        }

        const { data: existing } = await supabase
            .from('users')
            .select('id')
            .eq('email', email)
            .maybeSingle();

        if (existing) {
            return res.status(400).json({ message: 'Bu e-posta zaten kayıtlı' });
        }

        const { data, error } = await supabase
            .from('users')
            .insert({
                full_name: fullName,
                email,
                phone: phone || null,
                password,
                role: 'organizer'
            })
            .select('id, full_name, email, phone, role, created_at')
            .single();

        if (error) throw error;
        res.status(201).json({ message: 'Organizatör oluşturuldu', user: mapUser(data) });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/admin/pending-events', async (req, res) => {
    try {
        const { role } = req.query;
        if (role !== 'superadmin') {
            return res.status(403).json({ message: 'Yetkisiz erişim' });
        }

        const { data, error } = await supabase
            .from('events')
            .select('*')
            .eq('status', 'pending_admin')
            .order('created_at', { ascending: false });

        if (error) throw error;
        res.json(await mapEventsWithTickets(data || []));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/admin/events/:id/approve', async (req, res) => {
    try {
        const { role } = req.query;
        if (role !== 'superadmin') {
            return res.status(403).json({ message: 'Yetkisiz erişim' });
        }

        const { id } = req.params;
        const { error } = await supabase
            .from('events')
            .update({ status: 'published', status_note: null })
            .eq('id', id);

        if (error) throw error;
        res.json({ message: 'Etkinlik yayınlandı' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/admin/events/:id/reject', async (req, res) => {
    try {
        const { role } = req.query;
        if (role !== 'superadmin') {
            return res.status(403).json({ message: 'Yetkisiz erişim' });
        }

        const { note } = req.body;
        const { error } = await supabase
            .from('events')
            .update({ status: 'rejected', status_note: note || 'Admin tarafından reddedildi' })
            .eq('id', id);

        if (error) throw error;
        res.json({ message: 'Etkinlik reddedildi' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/venues', async (req, res) => {
    try {
        const { data: venues, error } = await supabase
            .from('venues')
            .select('*')
            .order('name');

        if (error) throw error;

        const ownerIds = [...new Set((venues || []).map(v => v.owner_id))];
        let ownersById = {};
        if (ownerIds.length) {
            const { data: owners } = await supabase
                .from('users')
                .select('id, full_name')
                .in('id', ownerIds);
            for (const o of owners || []) ownersById[o.id] = o.full_name;
        }

        res.json((venues || []).map(v => mapVenue(v, ownersById[v.owner_id] || '')));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/organizer/:organizerId/venues', async (req, res) => {
    try {
        const organizerId = Number(req.params.organizerId);
        const { data, error } = await supabase
            .from('venues')
            .select('*')
            .eq('owner_id', organizerId)
            .order('name');

        if (error) throw error;
        res.json((data || []).map(v => mapVenue(v)));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/organizer/:organizerId/venues', async (req, res) => {
    try {
        const organizerId = Number(req.params.organizerId);
        if (Number(req.body.ownerId) !== organizerId) {
            return res.status(403).json({ message: 'Yetkisiz' });
        }

        const { data, error } = await supabase
            .from('venues')
            .insert(venueToDb({ ...req.body, ownerId: organizerId }))
            .select('*')
            .single();

        if (error) throw error;
        res.status(201).json(mapVenue(data));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/organizer/:organizerId/venue-requests', async (req, res) => {
    try {
        const organizerId = Number(req.params.organizerId);
        const type = req.query.type || 'incoming';

        let query = supabase
            .from('venue_booking_requests')
            .select('*')
            .order('created_at', { ascending: false });

        if (type === 'incoming') {
            query = query.eq('owner_id', organizerId);
        } else {
            query = query.eq('requester_id', organizerId);
        }

        const { data: requests, error } = await query;
        if (error) throw error;

        const enriched = await Promise.all((requests || []).map(async (row) => {
            const [{ data: ev }, { data: venue }, { data: requester }] = await Promise.all([
                supabase.from('events').select('title, status').eq('id', row.event_id).maybeSingle(),
                supabase.from('venues').select('name').eq('id', row.venue_id).maybeSingle(),
                supabase.from('users').select('full_name').eq('id', row.requester_id).maybeSingle()
            ]);
            return mapBookingRequest(row, {
                eventTitle: ev?.title || '',
                venueName: venue?.name || '',
                requesterName: requester?.full_name || '',
                eventStatus: ev?.status || ''
            });
        }));

        res.json(enriched);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/organizer/:organizerId/venue-requests/:requestId/respond', async (req, res) => {
    try {
        const organizerId = Number(req.params.organizerId);
        const requestId = Number(req.params.requestId);
        const { action, note } = req.body;

        const { data: request, error: reqErr } = await supabase
            .from('venue_booking_requests')
            .select('*')
            .eq('id', requestId)
            .maybeSingle();

        if (reqErr) throw reqErr;
        if (!request || request.owner_id !== organizerId) {
            return res.status(404).json({ message: 'Talep bulunamadı' });
        }
        if (request.owner_status !== 'pending') {
            return res.status(400).json({ message: 'Bu talep zaten yanıtlanmış' });
        }

        const approved = action === 'approve';
        const ownerStatus = approved ? 'approved' : 'rejected';
        const eventStatus = approved ? 'pending_admin' : 'rejected';
        const statusNote = approved
            ? 'Mekan sahibi onayladı — süper admin onayı bekleniyor'
            : (note || 'Mekan sahibi tarafından reddedildi');

        const { error: updReq } = await supabase
            .from('venue_booking_requests')
            .update({
                owner_status: ownerStatus,
                owner_note: note || null,
                responded_at: new Date().toISOString()
            })
            .eq('id', requestId);

        if (updReq) throw updReq;

        const { error: updEv } = await supabase
            .from('events')
            .update({ status: eventStatus, status_note: statusNote })
            .eq('id', request.event_id);

        if (updEv) throw updEv;

        res.json({
            message: approved ? 'Talep onaylandı, süper admin onayına gönderildi' : 'Talep reddedildi',
            ownerStatus
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/organizer/events', async (req, res) => {
    try {
        const { ticketTypes, organizerId, venueId, ...eventBody } = req.body;

        if (!organizerId || !venueId) {
            return res.status(400).json({ message: 'Organizatör ve mekan seçimi zorunludur' });
        }

        const description = String(eventBody.description || '').trim();
        if (description.length < 20) {
            return res.status(400).json({ message: 'Etkinlik hakkında en az 20 karakter olmalıdır' });
        }
        eventBody.description = description;

        const { data: venue, error: venueErr } = await supabase
            .from('venues')
            .select('*')
            .eq('id', venueId)
            .maybeSingle();

        if (venueErr) throw venueErr;
        if (!venue) return res.status(404).json({ message: 'Mekan bulunamadı' });

        const openBlocks = normalizeVenueBlocks(venue).filter(b => b.status === 'open');
        if (openBlocks.length) {
            if (!ticketTypes?.length) {
                return res.status(400).json({ message: 'Açık bloklar için fiyat girilmelidir' });
            }
            for (const block of openBlocks) {
                const row = ticketTypes.find(t => t.name === block.name);
                if (!row || row.price == null || row.price < 0) {
                    return res.status(400).json({
                        message: `"${block.name}" bloğu için geçerli bir ücret girin`
                    });
                }
                row.capacity = row.capacity || block.seats;
            }
        }

        const isOwnVenue = venue.owner_id === Number(organizerId);
        const status = isOwnVenue ? 'pending_admin' : 'pending_venue_owner';
        const statusNote = isOwnVenue
            ? 'Süper admin onayı bekleniyor'
            : 'Mekan sahibinin onayı bekleniyor';

        const payload = {
            ...eventBody,
            organizerId,
            venueId,
            venue: venue.name,
            ilId: venue.il_id,
            ilceId: venue.ilce_id,
            mahalleId: venue.mahalle_id,
            ilName: venue.il_name,
            ilceName: venue.ilce_name,
            mahalleName: venue.mahalle_name,
            status,
            statusNote
        };

        const { data: event, error: eventError } = await supabase
            .from('events')
            .insert(eventToDb(payload))
            .select('id')
            .single();

        if (eventError) throw eventError;

        const eventId = event.id;

        if (ticketTypes?.length) {
            const rows = ticketTypes.map(tt => ({
                event_id: eventId,
                name: tt.name,
                price: tt.price,
                capacity: tt.capacity
            }));
            const { error: ttError } = await supabase.from('ticket_types').insert(rows);
            if (ttError) throw ttError;
        }

        if (!isOwnVenue) {
            const { error: brErr } = await supabase.from('venue_booking_requests').insert({
                event_id: eventId,
                venue_id: venueId,
                requester_id: organizerId,
                owner_id: venue.owner_id,
                owner_status: 'pending'
            });
            if (brErr) throw brErr;
        }

        res.status(201).json({
            message: isOwnVenue
                ? 'Etkinlik süper admin onayına gönderildi'
                : 'Etkinlik mekan sahibinin onayına gönderildi',
            eventId,
            status
        });
    } catch (err) {
        console.error('POST /api/organizer/events:', err.message);
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/users/:id/profile', async (req, res) => {
    try {
        const id = Number(req.params.id);
        const viewerId = req.query.viewerId ? Number(req.query.viewerId) : null;

        if (!id) {
            return res.status(400).json({ message: 'Geçersiz profil kimliği' });
        }

        const { data: user, error } = await supabase
            .from('users')
            .select('id, full_name, role, created_at')
            .eq('id', id)
            .maybeSingle();

        if (error) throw error;
        if (!user || user.role !== 'organizer') {
            return res.status(404).json({ message: 'Organizatör profili bulunamadı' });
        }

        const { count: eventCount, error: evErr } = await supabase
            .from('events')
            .select('*', { count: 'exact', head: true })
            .eq('organizer_id', id)
            .eq('status', 'published');
        if (evErr) throw evErr;

        let followerCount = 0;
        let isFollowing = false;

        const { count: fc, error: fErr } = await supabase
            .from('user_follows')
            .select('*', { count: 'exact', head: true })
            .eq('following_id', id);

        if (!fErr) followerCount = fc || 0;

        if (viewerId && !fErr) {
            const { data: row } = await supabase
                .from('user_follows')
                .select('follower_id')
                .eq('follower_id', viewerId)
                .eq('following_id', id)
                .maybeSingle();
            isFollowing = !!row;
        }

        res.json(mapPublicProfile(user, { eventCount: eventCount || 0, followerCount, isFollowing }));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/users/:id/events', async (req, res) => {
    try {
        const id = Number(req.params.id);

        const { data: user, error: userErr } = await supabase
            .from('users')
            .select('id, role')
            .eq('id', id)
            .maybeSingle();

        if (userErr) throw userErr;
        if (!user || user.role !== 'organizer') {
            return res.status(404).json({ message: 'Organizatör bulunamadı' });
        }

        const { data: events, error: eventsError } = await supabase
            .from('events')
            .select('*')
            .eq('organizer_id', id)
            .eq('status', 'published')
            .order('date');

        if (eventsError) throw eventsError;

        const eventIds = (events || []).map(e => e.id);
        let ticketsByEvent = {};
        if (eventIds.length) {
            const { data: ticketTypes, error: ttError } = await supabase
                .from('ticket_types')
                .select('*')
                .in('event_id', eventIds);
            if (ttError) throw ttError;
            for (const tt of ticketTypes || []) {
                if (!ticketsByEvent[tt.event_id]) ticketsByEvent[tt.event_id] = [];
                ticketsByEvent[tt.event_id].push(tt);
            }
        }

        res.json((events || []).map(row => mapEvent(row, ticketsByEvent[row.id] || [])));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/users/:id/follow', async (req, res) => {
    try {
        const followingId = Number(req.params.id);
        const { userId } = req.body;

        if (!followingId || !userId) {
            return res.status(400).json({ message: 'userId gerekli' });
        }

        const { data: target, error: targetErr } = await supabase
            .from('users')
            .select('id, role')
            .eq('id', followingId)
            .maybeSingle();

        if (targetErr) throw targetErr;
        if (!target || target.role !== 'organizer') {
            return res.status(404).json({ message: 'Organizatör bulunamadı' });
        }

        const { error } = await supabase.from('user_follows').insert({
            follower_id: userId,
            following_id: followingId
        });

        if (error) {
            if (error.code === '23505') {
                return res.json({ message: 'Zaten takip ediyorsunuz', isFollowing: true });
            }
            throw error;
        }

        res.status(201).json({ message: 'Takip edildi', isFollowing: true });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.delete('/api/users/:id/follow', async (req, res) => {
    try {
        const followingId = Number(req.params.id);
        const { userId } = req.body;

        if (!followingId || !userId) {
            return res.status(400).json({ message: 'userId gerekli' });
        }

        const { error } = await supabase
            .from('user_follows')
            .delete()
            .eq('follower_id', userId)
            .eq('following_id', followingId);

        if (error) throw error;

        res.json({ message: 'Takip bırakıldı', isFollowing: false });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/search', async (req, res) => {
    try {
        const q = String(req.query.q || '').trim();
        if (!q) {
            return res.json({ events: [], organizers: [] });
        }

        const pattern = `%${q.replace(/%/g, '\\%').replace(/_/g, '\\_')}%`;

        const { data: organizers, error: orgError } = await supabase
            .from('users')
            .select('id, full_name, email, role')
            .eq('role', 'organizer')
            .ilike('full_name', pattern)
            .order('full_name')
            .limit(6);

        if (orgError) throw orgError;

        const organizerIds = (organizers || []).map(o => o.id);
        const orParts = [
            `title.ilike.${pattern}`,
            `venue.ilike.${pattern}`,
            `category_label.ilike.${pattern}`
        ];
        if (organizerIds.length) {
            orParts.push(`organizer_id.in.(${organizerIds.join(',')})`);
        }

        const { data: events, error: eventsError } = await supabase
            .from('events')
            .select('*')
            .eq('status', 'published')
            .or(orParts.join(','))
            .order('date')
            .limit(10);

        if (eventsError) throw eventsError;

        const eventIds = (events || []).map(e => e.id);
        let ticketsByEvent = {};
        if (eventIds.length) {
            const { data: ticketTypes, error: ttError } = await supabase
                .from('ticket_types')
                .select('*')
                .in('event_id', eventIds);
            if (ttError) throw ttError;
            for (const tt of ticketTypes || []) {
                if (!ticketsByEvent[tt.event_id]) ticketsByEvent[tt.event_id] = [];
                ticketsByEvent[tt.event_id].push(tt);
            }
        }

        const publicOrganizers = await Promise.all(
            (organizers || []).map(async (row) => {
                const { count } = await supabase
                    .from('events')
                    .select('*', { count: 'exact', head: true })
                    .eq('organizer_id', row.id);
                return {
                    id: row.id,
                    fullName: row.full_name,
                    eventCount: count || 0
                };
            })
        );

        res.json({
            events: (events || []).map(row => mapEvent(row, ticketsByEvent[row.id] || [])),
            organizers: publicOrganizers
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/events', async (req, res) => {
    try {
        const { data: events, error: eventsError } = await supabase
            .from('events')
            .select('*')
            .eq('status', 'published')
            .order('id');

        if (eventsError) throw eventsError;
        res.json(await mapEventsWithTickets(events || []));
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.get('/api/events/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const { data: event, error } = await supabase
            .from('events')
            .select('*')
            .eq('id', id)
            .maybeSingle();

        if (error) throw error;
        if (!event) return res.status(404).json({ message: 'Etkinlik bulunamadı' });
        if (event.status && event.status !== 'published') {
            return res.status(404).json({ message: 'Etkinlik bulunamadı' });
        }

        const { data: ticketTypes, error: ttError } = await supabase
            .from('ticket_types')
            .select('*')
            .eq('event_id', id);

        if (ttError) throw ttError;

        res.json(mapEvent(event, ticketTypes || []));
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/events', async (req, res) => {
    try {
        const { ticketTypes, ...eventBody } = req.body;

        const { data: event, error: eventError } = await supabase
            .from('events')
            .insert(eventToDb(eventBody))
            .select('id')
            .single();

        if (eventError) throw eventError;

        const eventId = event.id;

        if (ticketTypes && Array.isArray(ticketTypes) && ticketTypes.length > 0) {
            const rows = ticketTypes.map(tt => ({
                event_id: eventId,
                name: tt.name,
                price: tt.price,
                capacity: tt.capacity
            }));

            const { error: ttError } = await supabase.from('ticket_types').insert(rows);
            if (ttError) throw ttError;
        }

        res.status(201).json({ message: 'Etkinlik eklendi', eventId });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.post('/api/upload/event-image', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'Dosya seçilmedi.' });
        }

        const ext = req.file.originalname.split('.').pop()?.toLowerCase() || 'jpg';
        const safeExt = ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(ext) ? ext : 'jpg';
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${safeExt}`;

        const { error: uploadError } = await supabase.storage
            .from(EVENT_BUCKET)
            .upload(fileName, req.file.buffer, {
                contentType: req.file.mimetype,
                upsert: false
            });

        if (uploadError) {
            if (uploadError.message?.includes('Bucket not found')) {
                return res.status(500).json({
                    message: 'Supabase\'de "etkinlik" bucket\'ı bulunamadı. supabase/migrations/003_storage_etkinlik.sql dosyasını çalıştırın.'
                });
            }
            throw uploadError;
        }

        const { data: urlData } = supabase.storage
            .from(EVENT_BUCKET)
            .getPublicUrl(fileName);

        res.json({ url: urlData.publicUrl, path: fileName });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.delete('/api/events/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const { error } = await supabase
            .from('events')
            .delete()
            .eq('id', id);

        if (error) throw error;
        res.json({ message: 'Etkinlik silindi' });
    } catch (err) {
        res.status(500).send(err.message);
    }
});

app.get('/api/locations/iller', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('iller')
            .select('id, name, alpha_2_code')
            .order('name');

        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/locations/ilceler', async (req, res) => {
    try {
        const { ilId } = req.query;
        if (!ilId) return res.status(400).json({ message: 'ilId gerekli' });

        const { data, error } = await supabase
            .from('ilceler')
            .select('id, name')
            .eq('il_id', ilId)
            .order('name');

        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/locations/semtler', async (req, res) => {
    try {
        const { ilceId } = req.query;
        if (!ilceId) return res.status(400).json({ message: 'ilceId gerekli' });

        const { data, error } = await supabase
            .from('semtler')
            .select('id, name')
            .eq('ilce_id', ilceId)
            .order('name');

        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/locations/mahalleler', async (req, res) => {
    try {
        const { semtId } = req.query;
        if (!semtId) return res.status(400).json({ message: 'semtId gerekli' });

        const { data, error } = await supabase
            .from('mahalleler')
            .select('id, name')
            .eq('semt_id', semtId)
            .order('name');

        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/locations/mahalleler-by-ilce', async (req, res) => {
    try {
        const { ilceId } = req.query;
        if (!ilceId) return res.status(400).json({ message: 'ilceId gerekli' });

        const { data: semtler, error: semtError } = await supabase
            .from('semtler')
            .select('id')
            .eq('ilce_id', ilceId);

        if (semtError) throw semtError;
        if (!semtler.length) return res.json([]);

        const semtIds = semtler.map(s => s.id);
        const { data, error } = await supabase
            .from('mahalleler')
            .select('id, name')
            .in('semt_id', semtIds)
            .order('name');

        if (error) throw error;
        res.json(data);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'view', 'index.html'));
});

app.get('/favicon.ico', (req, res) => {
    res.sendFile(path.join(__dirname, 'favicon.svg'));
});

app.use(express.static(path.join(__dirname, 'view')));
app.use(express.static(path.join(__dirname, '.')));

app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({ message: 'Dosya boyutu en fazla 5 MB olabilir.' });
        }
        return res.status(400).json({ message: err.message });
    }
    if (err) {
        return res.status(400).json({ message: err.message });
    }
    next();
});

app.use((req, res) => {
    res.status(404).sendFile(path.join(__dirname, 'view/404.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Sunucu http://localhost:${PORT} adresinde çalışıyor`);
});
