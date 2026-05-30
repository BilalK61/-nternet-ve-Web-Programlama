/**
 * il-ilce-semt-mahalleler/data/data.json dosyasını Supabase'e aktarır.
 *
 * Kullanım:
 *   1. supabase/migrations/002_locations.sql dosyasını Supabase SQL Editor'de çalıştırın
 *   2. npm run import:locations
 */

const path = require('path');
const supabase = require('../lib/supabase');

const DATA_PATH = path.join(__dirname, '../il-ilce-semt-mahalleler/data/data.json');
const BATCH_SIZE = 500;

async function insertBatch(table, rows, label) {
    if (rows.length === 0) return [];

    const inserted = [];
    for (let i = 0; i < rows.length; i += BATCH_SIZE) {
        const chunk = rows.slice(i, i + BATCH_SIZE);
        const { data, error } = await supabase
            .from(table)
            .insert(chunk)
            .select();

        if (error) throw new Error(`${label} eklenemedi (${i}-${i + chunk.length}): ${error.message}`);
        inserted.push(...data);
        process.stdout.write(`\r  ${label}: ${Math.min(i + chunk.length, rows.length)} / ${rows.length}`);
    }
    process.stdout.write('\n');
    return inserted;
}

async function tableEmpty(table) {
    const { count, error } = await supabase
        .from(table)
        .select('*', { count: 'exact', head: true });

    if (error) throw error;
    return count === 0;
}

async function importLocations() {
    console.log('📂 Veri dosyası okunuyor...');
    const data = require(DATA_PATH);

    if (!(await tableEmpty('iller'))) {
        console.log('ℹ️  Konum tablolarında zaten veri var. Import atlandı.');
        console.log('   Sıfırdan aktarmak için önce tabloları temizleyin (CASCADE ile).');
        process.exit(0);
    }

    console.log(`📊 ${data.length} il işlenecek`);

    const ilRows = data.map(city => ({
        name: city.name,
        alpha_2_code: city.alpha_2_code
    }));

    console.log('🏙️  İller ekleniyor...');
    const iller = await insertBatch('iller', ilRows, 'İl');
    const ilByCode = new Map(iller.map(il => [il.alpha_2_code, il.id]));

    const ilceRows = [];
    for (const city of data) {
        const ilId = ilByCode.get(city.alpha_2_code);
        for (const town of city.towns || []) {
            ilceRows.push({ il_id: ilId, name: town.name });
        }
    }

    console.log('🏘️  İlçeler ekleniyor...');
    const ilceler = await insertBatch('ilceler', ilceRows, 'İlçe');
    const ilceByKey = new Map(ilceler.map(i => [`${i.il_id}:${i.name}`, i.id]));

    const semtRows = [];
    for (const city of data) {
        const ilId = ilByCode.get(city.alpha_2_code);
        for (const town of city.towns || []) {
            const ilceId = ilceByKey.get(`${ilId}:${town.name}`);
            for (const district of town.districts || []) {
                semtRows.push({ ilce_id: ilceId, name: district.name });
            }
        }
    }

    console.log('📍 Semtler ekleniyor...');
    const semtler = await insertBatch('semtler', semtRows, 'Semt');
    const semtByKey = new Map(semtler.map(s => [`${s.ilce_id}:${s.name}`, s.id]));

    const mahalleRows = [];
    for (const city of data) {
        const ilId = ilByCode.get(city.alpha_2_code);
        for (const town of city.towns || []) {
            const ilceId = ilceByKey.get(`${ilId}:${town.name}`);
            for (const district of town.districts || []) {
                const semtId = semtByKey.get(`${ilceId}:${district.name}`);
                for (const quarter of district.quarters || []) {
                    mahalleRows.push({ semt_id: semtId, name: quarter.name });
                }
            }
        }
    }

    console.log('🏠 Mahalleler ekleniyor...');
    await insertBatch('mahalleler', mahalleRows, 'Mahalle');

    console.log('\n✅ Import tamamlandı!');
    console.log({
        iller: ilRows.length,
        ilceler: ilceRows.length,
        semtler: semtRows.length,
        mahalleler: mahalleRows.length
    });
}

importLocations().catch(err => {
    console.error('❌ Import hatası:', err.message);
    process.exit(1);
});
