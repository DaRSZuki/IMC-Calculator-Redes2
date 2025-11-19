const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { testConnection } = require('./config/db');
const imcRoutes = require('./routes/imc');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Logger simple
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint para Kubernetes
app.get('/api/health', async (req, res) => {
  const dbStatus = await testConnection();
  
  if (dbStatus) {
    res.status(200).json({ 
      status: 'healthy',
      service: 'imc-backend',
      database: 'connected',
      timestamp: new Date().toISOString()
    });
  } else {
    res.status(503).json({ 
      status: 'unhealthy',
      service: 'imc-backend',
      database: 'disconnected',
      timestamp: new Date().toISOString()
    });
  }
});

// Ruta de bienvenida
app.get('/api', (req, res) => {
  res.json({ 
    message: 'API de Calculadora de IMC',
    version: '1.0.0',
    endpoints: {
      health: 'GET /api/health',
      calculate: 'POST /api/imc',
      history: 'GET /api/imc',
      record: 'GET /api/imc/:id',
      stats: 'GET /api/imc/stats/summary'
    }
  });
});

// Routes
app.use('/api/imc', imcRoutes);

// Manejo de rutas no encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo de errores
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// Iniciar servidor
async function startServer() {
  try {
    // Esperar un momento para que la BD esté lista
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Verificar conexión a BD
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      console.log('⚠️  Advertencia: No se pudo conectar a la base de datos');
      console.log('El servidor iniciará pero las operaciones de BD fallarán');
    }
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`\n Servidor corriendo en puerto ${PORT}`);
      console.log(` URL: http://localhost:${PORT}`);
      console.log(` Health check: http://localhost:${PORT}/api/health\n`);
    });
    
  } catch (error) {
    console.error('Error al iniciar el servidor:', error);
    process.exit(1);
  }
}

startServer();