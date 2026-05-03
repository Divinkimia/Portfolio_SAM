const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

// Chemin vers le fichier SQL
const sqlFile = path.join(__dirname, 'radar.sql');
const dbPath = path.join(__dirname, 'radars.db');

// Supprission de l'ancienne base de données si elle existe
if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
    console.log('Ancienne base de données supprimée.');
}

// La création d'une base de donnée
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Erreur lors de la création de la base de données:', err.message);
        process.exit(1);
    }
    console.log('Base de données créée avec succès.');
});

// Lire le fichier SQL
const sqlContent = fs.readFileSync(sqlFile, 'utf8');

// Exécuter le script SQL
db.exec(sqlContent, (err) => {
    if (err) {
        console.error('Erreur lors de l\'importation des données:', err.message);
        db.close();
        process.exit(1);
    }
    
    console.log('Données importées avec succès.');
    
    // Vérifier le nombre de radars importés
    db.get('SELECT COUNT(*) as count FROM radar', [], (err, row) => {
        if (err) {
            console.error('Erreur lors de la vérification:', err.message);
        } else {
            console.log(`Nombre de radars importés: ${row.count}`);
        }
        db.close();
        console.log('Import terminé.');
    });
});
