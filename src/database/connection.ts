import { Pool } from 'pg';
import { config } from '../config/environment';

// Crear pool de conexiones a PostgreSQL
const pool = new Pool({
  connectionString: config.database.url,
});

// Verificar conexión
pool.on('connect', () => {
  console.log('✅ Conectado a PostgreSQL');
});

pool.on('error', (err) => {
  console.error('❌ Error en conexión a PostgreSQL:', err);
});

export default pool;