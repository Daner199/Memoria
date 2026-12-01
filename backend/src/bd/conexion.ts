// Conexión a PostgreSQL: crea un pool de conexiones usando DATABASE_URL del archivo .env.
// El resto del backend importa "conexion" para hacer consultas SQL con pg.
import 'dotenv/config'
import { Pool } from 'pg'

const urlBaseDatos = process.env.DATABASE_URL
if (!urlBaseDatos) {
  throw new Error('Falta DATABASE_URL en el archivo backend/.env')
}

export const conexion = new Pool({ connectionString: urlBaseDatos })
