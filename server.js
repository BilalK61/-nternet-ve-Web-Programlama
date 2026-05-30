const express = require('express');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
require('dotenv').config();

const supabase = require('./lib/supabase');
const { mapEvent, mapUser, eventToDb } = require('./lib/mappers');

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
            email,
            phone,
            password
        });

        if (error) throw error;

        console.log('✅ Kayıt başarılı:', email);
        res.status(201).json({ message: 'Kayıt başarıyla oluşturuldu.' });
    } catch (err) {
        console.error('❌ Kayıt hatası:', err.message);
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
                .eq('organizer_id', organizerId);

            if (error) throw error;
            res.json(data.map(row => mapEvent(row)));
        } else if (role === 'superadmin') {
            const { data, error } = await supabase.from('events').select('*');
            if (error) throw error;
            res.json(data.map(row => mapEvent(row)));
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

app.get('/api/events', async (req, res) => {
    try {
        const { data: events, error: eventsError } = await supabase
            .from('events')
            .select('*')
            .order('id');

        if (eventsError) throw eventsError;

        const { data: ticketTypes, error: ttError } = await supabase
            .from('ticket_types')
            .select('*');

        if (ttError) throw ttError;

        const ticketsByEvent = {};
        for (const tt of ticketTypes) {
            if (!ticketsByEvent[tt.event_id]) ticketsByEvent[tt.event_id] = [];
            ticketsByEvent[tt.event_id].push(tt);
        }

        res.json(events.map(row => mapEvent(row, ticketsByEvent[row.id] || [])));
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
