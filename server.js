const express = require('express');
const sql = require('mssql');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const dbConfig = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: 'BILAL', // Bilgisayar ismini tekrar deneyelim
    port: parseInt(process.env.DB_PORT) || 1433,
    database: process.env.DB_DATABASE,
    options: {
        encrypt: false,
        trustServerCertificate: true
    }
};

// MSSQL Bağlantısı
async function connectDB() {
    try {
        await sql.connect(dbConfig);
        console.log('✅ MSSQL Bağlantısı Başarılı');
        
        // Örnek Tablo Oluşturma (Eğer yoksa)
        const tableCheck = await sql.query`
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Events' AND xtype='U')
            CREATE TABLE Events (
                id INT PRIMARY KEY IDENTITY(1,1),
                title NVARCHAR(255),
                category NVARCHAR(50),
                categoryLabel NVARCHAR(50),
                date NVARCHAR(50),
                day NVARCHAR(10),
                month NVARCHAR(20),
                time NVARCHAR(10),
                venue NVARCHAR(255),
                price INT,
                image NVARCHAR(MAX),
                badge NVARCHAR(50),
                badgeClass NVARCHAR(50),
                icon NVARCHAR(10)
            )
        `;

        // Users Tablosu Oluşturma
        await sql.query`
            IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Users' AND xtype='U')
            CREATE TABLE Users (
                id INT PRIMARY KEY IDENTITY(1,1),
                fullName NVARCHAR(255),
                email NVARCHAR(255) UNIQUE,
                phone NVARCHAR(20),
                password NVARCHAR(255),
                createdAt DATETIME DEFAULT GETDATE()
            )
        `;
        console.log('✅ Tablolar Hazır');
    } catch (err) {
        console.error('❌ Veritabanı Bağlantı Hatası:', err.message);
    }
}

connectDB();

// --- AUTH ENDPOINTS ---

// Kayıt Ol
app.post('/api/register', async (req, res) => {
    try {
        const { fullName, email, phone, password } = req.body;
        console.log('📝 Kayıt isteği:', email);
        
        // Email kontrolü
        const checkUser = await sql.query`SELECT * FROM Users WHERE email = ${email}`;
        if (checkUser.recordset.length > 0) {
            console.log('⚠️ Email zaten var:', email);
            return res.status(400).json({ message: 'Bu e-posta adresi zaten kullanımda.' });
        }

        await sql.query`INSERT INTO Users (fullName, email, phone, password) 
                        VALUES (${fullName}, ${email}, ${phone}, ${password})`;
        
        console.log('✅ Kayıt başarılı:', email);
        res.status(201).json({ message: 'Kayıt başarıyla oluşturuldu.' });
    } catch (err) {
        console.error('❌ Kayıt hatası:', err.message);
        res.status(500).json({ message: err.message });
    }
});

// Giriş Yap
app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const result = await sql.query`SELECT * FROM Users WHERE email = ${email} AND password = ${password}`;
        
        if (result.recordset.length > 0) {
            const user = result.recordset[0];
            // Şifreyi göndermeyelim
            delete user.password;
            res.json({ message: 'Giriş başarılı', user });
        } else {
            res.status(401).json({ message: 'E-posta veya şifre hatalı.' });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Tüm etkinlikleri getir
app.get('/api/events', async (req, res) => {
    try {
        const result = await sql.query('SELECT * FROM Events');
        res.json(result.recordset);
    } catch (err) {
        res.status(500).send(err.message);
    }
});

// Yeni etkinlik ekle
app.post('/api/events', async (req, res) => {
    try {
        const { title, category, categoryLabel, date, day, month, time, venue, price, image, badge, badgeClass, icon } = req.body;
        await sql.query`INSERT INTO Events (title, category, categoryLabel, date, day, month, time, venue, price, image, badge, badgeClass, icon) 
                        VALUES (${title}, ${category}, ${categoryLabel}, ${date}, ${day}, ${month}, ${time}, ${venue}, ${price}, ${image}, ${badge}, ${badgeClass}, ${icon})`;
        res.status(201).send('Etkinlik eklendi');
    } catch (err) {
        res.status(500).send(err.message);
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Sunucu http://localhost:${PORT} adresinde çalışıyor`);
});
