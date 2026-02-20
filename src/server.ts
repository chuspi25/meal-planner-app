import { createApp } from './app';
import pool from './database/connection';
import { config } from './config/environment';

/**
 * Iniciar el servidor
 */
async function startServer(): Promise<void> {
  try {
    // Crear aplicación Express
    const app = createApp();

    // Verificar conexión a PostgreSQL
    console.log('🔍 Verificando conexión a PostgreSQL...');
    const client = await pool.connect();
    await client.query('SELECT NOW()');
    client.release();
    console.log('✅ Conexión a PostgreSQL exitosa');

    // Iniciar servidor
    const PORT = config.server.port;
    const server = app.listen(PORT, () => {
      console.log('\n' + '='.repeat(60));
      console.log('🍽️  MEAL PLANNER API - Servidor iniciado');
      console.log('='.repeat(60));
      console.log(`🚀 Servidor corriendo en puerto: ${PORT}`);
      console.log(`📍 URL: http://localhost:${PORT}`);
      console.log(`🌍 Entorno: ${config.server.nodeEnv}`);
      console.log('='.repeat(60) + '\n');

      console.log('📚 Rutas disponibles:');
      console.log('  POST   /api/auth/register');
      console.log('  POST   /api/auth/login');
      console.log('  GET    /api/ingredients');
      console.log('  POST   /api/ingredients');
      console.log('  GET    /api/recipes');
      console.log('  POST   /api/recipes');
      console.log('  GET    /api/meal-plans');
      console.log('  POST   /api/meal-plans');
      console.log('  GET    /api/shopping-lists');
      console.log('  POST   /api/shopping-lists/generate/:mealPlanId ⭐');
      console.log('\n💡 ⭐ Funcionalidad principal: Generar lista de compra automática\n');
    });

    // Manejo de señales para cierre graceful
    process.on('SIGTERM', () => {
      console.log('\n⚠️  SIGTERM recibido. Cerrando servidor...');
      server.close(() => {
        console.log('✅ Servidor cerrado');
        pool.end();
        process.exit(0);
      });
    });

    process.on('SIGINT', () => {
      console.log('\n⚠️  SIGINT recibido. Cerrando servidor...');
      server.close(() => {
        console.log('✅ Servidor cerrado');
        pool.end();
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('❌ Error al iniciar servidor:', error);
    process.exit(1);
  }
}

// Iniciar servidor
startServer();