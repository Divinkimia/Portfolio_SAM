//Pour le server port 3000
//const express = require('express');
//const app = express();
//app.listen(3000, ()=> console.log('listening at 3000'));
//app.use(express.static('public')); // le repertoir est accessible a tous qui contient les page web 
//app.use(express.json({limit: '1mb'})); // utilisation de la methode expres.json() en limitant la taille a 1 MB

//Methode post

//app.post('/api', (request, response) => {
    //console.log('I got a request');
    //console.log(request.body);
    //const data = request.body;
    //response.end(); // pour le renvoi d'une réponse au message de manière obligatoire 
//});



const fs = require('fs');
const express = require('express');
const app = express();


app.use(express.json({ limit: '1mb' }));
app.use(express.static('public'));


const dataArray = []; // le tableau pour stocker les informations  

//Methode post

app.post('/api', (request, response) => {
        console.log('I got a request');
    console.log(request.body);
    const data = request.body;
    saveToDatabase(data); //sauvegarde dans le fichier database.txt
    const alldata = getDatabase(); //recupere toutes les données du fichier database.txt
    response.json(alldata); //renvoie toutes les données au client
    console.log(alldata); 

});

function saveToDatabase(data) {
    const dataString = JSON.stringify(data);
    fs.appendFileSync("database.txt", dataString + "\n");
}

function getDatabase() {
    const rawData = fs.readFileSync("database.txt").toString().trim();
    const lines = rawData.split("\n");
    const alldata = [];
    for (const line of lines) {
        const data = JSON.parse(line);
        alldata.push(data);
    }
    return alldata;
}

function clearDatabase() {
    fs.writeFileSync("database.txt", "");
}

app.listen(3000, () => console.log('listening at 3000')); // demarre le serveur




