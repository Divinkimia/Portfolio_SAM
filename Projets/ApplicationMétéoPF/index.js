import 'dotenv/config';
import express from 'express';
import fetch from 'node-fetch';

/** SQLite peut échouer (binaire natif incompatible avec la version de Node) : la météo reste disponible. */
let db = null;
try {
    const sqlite3Lib = (await import('sqlite3')).default;
    const sqlite3 = sqlite3Lib.verbose();
    db = new sqlite3.Database('./weatherAppapi.db', (err) => {
        if (err) {
            console.error('❌ Erreur SQLite :', err.message);
            db = null;
        } else {
            console.log('✅ Connecté à weatherAppapi.db');
        }
    });
    if (db) {
        db.run(`
            CREATE TABLE IF NOT EXISTS geoloc (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                latitude REAL NOT NULL,
                longitude REAL NOT NULL,
                mood TEXT,
                timestamp INTEGER NOT NULL
            )
        `);
    }
} catch (e) {
    console.warn('⚠️ SQLite non disponible — routes /api/* désactivées :', e.message);
    db = null;
}

const app = express();
const PORT = 3000;

app.use(express.json());
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    next();
});
app.use(express.static('public'));
app.use(express.static('.'));

function inserer(lat, long, mood, timestamp) {
    if (!db) return;
    db.run(
        'INSERT INTO geoloc (latitude, longitude, mood, timestamp) VALUES (?, ?, ?, ?)',
        [lat, long, mood, timestamp]
    );
}

app.post('/api/locations', (req, res) => {
    if (!db) {
        return res.status(503).json({ error: 'Base de données indisponible (SQLite).' });
    }
    const { lat, long, mood } = req.body;

    if (!lat || !long) {
        return res.status(400).json({ error: 'Latitude et longitude requises' });
    }

    inserer(lat, long, mood || null, Date.now());
    res.json({ status: 'success' });
});

app.get('/weather/:lat/:long', async (req, res) => {
    const { lat, long } = req.params;

    if (isNaN(lat) || isNaN(long)) {
        return res.status(400).json({ error: 'Latitude et longitude doivent être des nombres' });
    }

    try {
        const apiKey = process.env.WEATHER_API_KEY || 'f825e98894ea4d1589c121424261601';
        const query = `${parseFloat(lat)},${parseFloat(long)}`;
        const apiUrl = `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${encodeURIComponent(query)}&aqi=yes`;

        console.log('📍 Requête météo:', apiUrl);

        const fetchResponse = await fetch(apiUrl);
        const jsonData = await fetchResponse.json();

        if (!fetchResponse.ok) {
            const msg = jsonData?.error?.message || `HTTP ${fetchResponse.status}`;
            return res.status(400).json({ error: msg });
        }

        if (jsonData.error) {
            return res.status(400).json({ error: jsonData.error.message || 'Erreur API météo' });
        }

        res.json(jsonData);
    } catch (error) {
        console.error('❌ Erreur météo:', error);
        res.status(500).json({ error: 'Erreur serveur: ' + error.message });
    }
});

app.get('/weather/forecast/:lat/:long', async (req, res) => {
    const { lat, long } = req.params;

    if (isNaN(lat) || isNaN(long)) {
        return res.status(400).json({ error: 'Coordonnées invalides' });
    }

    try {
        const apiKey = process.env.WEATHER_API_KEY || 'f825e98894ea4d1589c121424261601';
        const query = `${parseFloat(lat)},${parseFloat(long)}`;
        const apiUrl = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${encodeURIComponent(query)}&days=1`;

        const fetchResponse = await fetch(apiUrl);
        const jsonData = await fetchResponse.json();

        if (!fetchResponse.ok) {
            const msg = jsonData?.error?.message || `HTTP ${fetchResponse.status}`;
            return res.status(400).json({ error: msg });
        }

        if (jsonData.error) {
            return res.status(400).json({ error: jsonData.error.message || 'Erreur API météo' });
        }

        res.json(jsonData);
    } catch (error) {
        console.error('❌ Erreur forecast:', error);
        res.status(500).json({ error: 'Erreur serveur: ' + error.message });
    }
});

app.get('/api/all', (req, res) => {
    if (!db) {
        return res.json({ status: 'success', data: [] });
    }
    db.all(
        'SELECT * FROM geoloc ORDER BY timestamp DESC',
        (err, rows) => {
            if (err) {
                return res.status(500).json({ status: 'error' });
            }
            res.json({ status: 'success', data: rows });
        }
    );
});

app.listen(PORT, () => {
    console.log(`✅ Serveur lancé sur http://localhost:${PORT}`);
});
