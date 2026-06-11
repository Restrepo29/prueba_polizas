const express = require('express');

module.exports = (db) => {
    const router = express.Router();

    router.get('/clientes', (req, res) => {
    const clientes = db.prepare('SELECT * FROM clientes').all();
    res.json(clientes);
});


// Consultar póliza por ID o por id_cliente (query param opcional)
router.get('/polizas', (req, res) => {
    const { id_poliza, id_cliente, estado } = req.query;
 
    if (id_poliza) {
        const poliza = db.prepare('SELECT * FROM poliza_con_estado WHERE id_poliza = ?').get(id_poliza);
        if (!poliza) return res.status(404).json({ error: 'Póliza no encontrada' });
        return res.json(poliza);
    }
    
    if (id_cliente) {
        const polizas = db.prepare('SELECT * FROM poliza_con_estado WHERE id_cliente = ?').all(id_cliente);
        return res.json(polizas);
    }
 
    if (estado) {
        const polizas = db.prepare('SELECT * FROM poliza_con_estado WHERE estado = ?').all(estado);
        return res.json(polizas);
    }
 
    const polizas = db.prepare('SELECT * FROM poliza_con_estado').all();
    res.json(polizas);
});
  
//aqui
router.put('/polizas/:id', (req, res) => {
    console.log('PUT request recibida');
    console.log('Params:', req.params);
    console.log('Body:', req.body);
    
    const { id} = req.params;
    const { fecha_inicio, fecha_vencimiento } = req.body;
   
    console.log('ID:', id);
    console.log('Fecha inicio:', fecha_inicio);
    console.log('Fecha vencimiento:', fecha_vencimiento);
    
    try {
        const stmt = db.prepare('UPDATE poliza SET fecha_inicio = ?, fecha_vencimiento = ? WHERE id_poliza = ?');
        stmt.run(fecha_inicio, fecha_vencimiento, id);
        res.json({ message: 'Póliza actualizada' });
    } catch (error) {
        console.error('Error al actualizar póliza:', error);
        res.status(500).json({ error: error.message });
    }
});

//     //   Si no hay parámetros, retorna todas
    
// //    res.json(polizas);
router.post('/gestiones', (req, res) => {
    console.log('POST request recibida');
    console.log('Body:', req.body);
    
    // Verificar tablas
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
    console.log('Tablas disponibles:', tables);
    
    const { id_poliza, tipo_contacto, resultado, fecha_gestion, comentario, proxima_accion } = req.body;
    
    try {
        const stmt = db.prepare('INSERT INTO gestiones (id_gestion, id_poliza, fecha_gestion, tipo_contacto, comentario, resultado, proxima_accion) VALUES (NULL, ?, ?, ?, ?, ?, ?)');
        stmt.run(id_poliza, fecha_gestion, tipo_contacto, comentario, resultado, proxima_accion);
        res.json({ message: 'Gestión agregada' });
    } catch (error) {
        console.error('Error al agregar gestión:', error.message);
        res.status(500).json({ error: error.message });
    }
});

    return router;
   
}

 