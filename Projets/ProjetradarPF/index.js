const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3000;

// Servir les fichiers statiques depuis le dossier public
app.use(express.static('public'));

// Connexion à la base de données SQLite
const dbPath = path.join(__dirname, 'radars.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Erreur de connexion à la base de données:', err.message);
    } else {
        console.log('Connexion à la base de données SQLite réussie.');
    }
});

// La route pour récupérer tous les radars ou filtrer par type
app.get('/api/radars', (req, res) => {
    const type = req.query.type;
    
    let query = 'SELECT * FROM radar';
    let params = [];
    
    if (type && type !== 'tous') {
        query += ' WHERE type = ?';
        params.push(type);
    }
    
    db.all(query, params, (err, rows) => {
        if (err) {
            console.error('Erreur lors de la récupération des radars:', err.message);
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// La route pour récupérer les types de radars disponibles
app.get('/api/types', (req, res) => {
    db.all('SELECT DISTINCT type FROM radar ORDER BY type', [], (err, rows) => {
        if (err) {
            console.error('Erreur lors de la récupération des types:', err.message);
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows.map(row => row.type));
    });
});

// Démarrage du serveur
app.listen(PORT, () => {
    console.log(`Serveur Express démarré sur http://localhost:${PORT}`);
});
