
const express = require('express');

const Database = require('better-sqlite3');
const router = require('./router');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(cors());

const PORT = 3000;

const db = new Database('c:\\sqlite\\prueba.db');

// Importar rutas

app.use(router(db));

app.listen(PORT, () => {
    console.log(`Servidor corriendo en el puerto ${PORT}`);
});



