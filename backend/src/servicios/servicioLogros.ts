// Logros en la base de datos: registrar los que una partida desbloquea y listar los del usuario.
// Usa un índice de la tabla usuario_logro para no repetir logros (ON CONFLICT DO NOTHING).
import type { PoolClient } from 'pg'
import { conexion } from '../bd/conexion.js'
import type { CodigoLogro } from '@memoria-viva/juego'

export interface LogroDesbloqueado {
  codigo: string
  nombre: string
  descripcion: string
  icono: string
}

export interface LogroDelUsuario extends LogroDesbloqueado {
  obtenido: boolean
  fechaObtenido: Date | null
}

interface FilaLogro {
  codigo: string
  nombre: string
  descripcion: string
  icono: string
}

/**
 * Guarda los logros que la partida desbloqueó y devuelve solo los nuevos.
 * Si el usuario ya tenía un logro, la base de datos lo ignora y no aparece en la respuesta.
 * Se llama dentro de la transacción de la partida (por eso recibe el cliente).
 */
export async function registrarLogros(
  cliente: PoolClient,
  idUsuario: number,
  codigos: readonly CodigoLogro[],
): Promise<LogroDesbloqueado[]> {
  if (codigos.length === 0) return []

  const { rows } = await cliente.query<FilaLogro>(
    `
    WITH nuevos AS (
      INSERT INTO usuario_logro (id_usuario, id_logro)
      SELECT $1, l.id_logro FROM logro l WHERE l.codigo = ANY($2::text[])
      ON CONFLICT (id_usuario, id_logro) DO NOTHING
      RETURNING id_logro
    )
    SELECT l.codigo, l.nombre, l.descripcion, l.icono
    FROM nuevos n
    JOIN logro l ON l.id_logro = n.id_logro
    `,
    [idUsuario, codigos],
  )
  return rows
}

/** Lista todos los logros del juego e indica cuáles tiene el usuario. */
export async function listarLogrosDelUsuario(idUsuario: number): Promise<LogroDelUsuario[]> {
  const { rows } = await conexion.query<FilaLogro & { fecha_obtenido: Date | null }>(
    `
    SELECT l.codigo, l.nombre, l.descripcion, l.icono, ul.fecha_obtenido
    FROM logro l
    LEFT JOIN usuario_logro ul ON ul.id_logro = l.id_logro AND ul.id_usuario = $1
    ORDER BY l.id_logro
    `,
    [idUsuario],
  )

  return rows.map((fila) => ({
    codigo: fila.codigo,
    nombre: fila.nombre,
    descripcion: fila.descripcion,
    icono: fila.icono,
    obtenido: fila.fecha_obtenido !== null,
    fechaObtenido: fila.fecha_obtenido,
  }))
}
