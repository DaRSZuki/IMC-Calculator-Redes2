const express = require('express');
const router = express.Router();
const { pool } = require('../config/db');

// Función para calcular IMC y clasificación
function calcularIMC(peso, altura) {
  const alturaMetros = altura / 100;
  const imc = peso / (alturaMetros * alturaMetros);
  
  let clasificacion = '';
  if (imc < 18.5) {
    clasificacion = 'Bajo peso';
  } else if (imc >= 18.5 && imc < 25) {
    clasificacion = 'Normal';
  } else if (imc >= 25 && imc < 30) {
    clasificacion = 'Sobrepeso';
  } else {
    clasificacion = 'Obesidad';
  }
  
  return { imc: imc.toFixed(2), clasificacion };
}

// POST - Calcular y guardar IMC
router.post('/', async (req, res) => {
  try {
    const { nombre, peso, altura } = req.body;
    
    // Validación
    if (!nombre || !peso || !altura) {
      return res.status(400).json({ 
        error: 'Faltan datos requeridos: nombre, peso, altura' 
      });
    }
    
    if (peso <= 0 || altura <= 0) {
      return res.status(400).json({ 
        error: 'Peso y altura deben ser valores positivos' 
      });
    }
    
    // Calcular IMC
    const { imc, clasificacion } = calcularIMC(parseFloat(peso), parseFloat(altura));
    
    // Guardar en BD
    const query = `
      INSERT INTO imc_records (nombre, peso, altura, imc, clasificacion) 
      VALUES (?, ?, ?, ?, ?)
    `;
    
    const [result] = await pool.execute(query, [
      nombre, 
      parseFloat(peso), 
      parseFloat(altura), 
      parseFloat(imc), 
      clasificacion
    ]);
    
    res.status(201).json({
      id: result.insertId,
      nombre,
      peso: parseFloat(peso),
      altura: parseFloat(altura),
      imc: parseFloat(imc),
      clasificacion,
      message: 'IMC calculado y guardado exitosamente'
    });
    
  } catch (error) {
    console.error('Error al calcular IMC:', error);
    res.status(500).json({ error: 'Error al procesar la solicitud' });
  }
});

// GET - Obtener historial de IMC
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT * FROM imc_records ORDER BY fecha_registro DESC LIMIT 20'
    );
    
    res.json({
      total: rows.length,
      records: rows
    });
    
  } catch (error) {
    console.error('Error al obtener historial:', error);
    res.status(500).json({ error: 'Error al obtener historial' });
  }
});

// GET - Obtener registro específico por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute(
      'SELECT * FROM imc_records WHERE id = ?',
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Registro no encontrado' });
    }
    
    res.json(rows[0]);
    
  } catch (error) {
    console.error('Error al obtener registro:', error);
    res.status(500).json({ error: 'Error al obtener registro' });
  }
});

// GET - Estadísticas básicas
router.get('/stats/summary', async (req, res) => {
  try {
    const [stats] = await pool.execute(`
      SELECT 
        COUNT(*) as total_registros,
        AVG(imc) as imc_promedio,
        MIN(imc) as imc_minimo,
        MAX(imc) as imc_maximo
      FROM imc_records
    `);
    
    const [clasificaciones] = await pool.execute(`
      SELECT clasificacion, COUNT(*) as cantidad
      FROM imc_records
      GROUP BY clasificacion
    `);
    
    res.json({
      estadisticas_generales: stats[0],
      distribucion_clasificaciones: clasificaciones
    });
    
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({ error: 'Error al obtener estadísticas' });
  }
});

module.exports = router;