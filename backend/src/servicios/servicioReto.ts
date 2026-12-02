// Reto diario: la fecha de hoy (en hora de Bolivia) decide el tema, la dificultad y las cartas de todos.
// El servidor es quien decide, así el reto es el mismo para todos aunque cada compu tenga otra hora.
import { retoDelDia, type RetoDiario } from '@memoria-viva/juego'
import { conexion } from '../bd/conexion.js'

const ZONA_HORARIA = 'America/La_Paz'

/** Fecha de hoy en Bolivia, como "AAAA-MM-DD". */
export function fechaDeHoy(ahora: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: ZONA_HORARIA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(ahora)
}

/** El reto de una fecha. Usa el orden de temas y dificultades de la base, que es fijo. */
export async function retoDeFecha(fecha: string): Promise<RetoDiario> {
  const [temas, dificultades] = await Promise.all([
    conexion.query<{ codigo: string }>(
      'SELECT codigo FROM tema WHERE activo = TRUE ORDER BY id_tema',
    ),
    conexion.query<{ codigo: string }>('SELECT codigo FROM dificultad ORDER BY id_dificultad'),
  ])
  return retoDelDia(
    fecha,
    temas.rows.map((fila) => fila.codigo),
    dificultades.rows.map((fila) => fila.codigo),
  )
}
