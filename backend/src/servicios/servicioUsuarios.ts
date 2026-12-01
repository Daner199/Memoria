// Operaciones de usuarios con SQL: crear cuentas, buscarlas y comprobar contraseñas con bcrypt.
// Las consultas usan parámetros ($1, $2...) para evitar inyección SQL.
import bcrypt from 'bcrypt'
import { conexion } from '../bd/conexion.js'
import type { UsuarioSesion } from '../tipos/usuario.js'
import { ErrorApp } from './errorApp.js'

const COSTO_BCRYPT = 10
const CODIGO_VIOLACION_UNICA = '23505'

/** Hash falso para comparar contraseñas aunque el usuario no exista (evita adivinar usuarios por el tiempo de respuesta). */
let hashFalso: string | null = null
async function obtenerHashFalso(): Promise<string> {
  hashFalso ??= await bcrypt.hash('contrasena-falsa-de-relleno', COSTO_BCRYPT)
  return hashFalso
}

function esViolacionUnica(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === CODIGO_VIOLACION_UNICA
  )
}

/** Crea el usuario con la contraseña guardada como hash bcrypt. */
export async function crearUsuario(
  nombreUsuario: string,
  contrasena: string,
): Promise<UsuarioSesion> {
  const hash = await bcrypt.hash(contrasena, COSTO_BCRYPT)
  try {
    const { rows } = await conexion.query<{ id_usuario: number; nombre_usuario: string }>(
      'INSERT INTO usuario (nombre_usuario, contrasena_hash) VALUES ($1, $2) RETURNING id_usuario, nombre_usuario',
      [nombreUsuario, hash],
    )
    const fila = rows[0]
    if (!fila) throw new Error('El INSERT no devolvió el usuario creado.')
    return { id: fila.id_usuario, nombreUsuario: fila.nombre_usuario }
  } catch (error) {
    // Si ya existe el nombre (sin distinguir mayúsculas), la base de datos lo rechaza con el índice único.
    if (esViolacionUnica(error)) {
      throw new ErrorApp(409, 'Ese nombre de usuario ya existe.')
    }
    throw error
  }
}

/** Busca un usuario por id. Devuelve null si no existe. */
export async function buscarUsuarioPorId(id: number): Promise<UsuarioSesion | null> {
  const { rows } = await conexion.query<{ id_usuario: number; nombre_usuario: string }>(
    'SELECT id_usuario, nombre_usuario FROM usuario WHERE id_usuario = $1',
    [id],
  )
  const fila = rows[0]
  return fila ? { id: fila.id_usuario, nombreUsuario: fila.nombre_usuario } : null
}

/** Comprueba usuario y contraseña. Devuelve el usuario si coinciden, o null si no. */
export async function verificarCredenciales(
  nombreUsuario: string,
  contrasena: string,
): Promise<UsuarioSesion | null> {
  const { rows } = await conexion.query<{
    id_usuario: number
    nombre_usuario: string
    contrasena_hash: string
  }>(
    // LOWER en ambos lados: "Ana" y "ana" son el mismo usuario (usa el índice usuario_nombre_lower_key).
    'SELECT id_usuario, nombre_usuario, contrasena_hash FROM usuario WHERE LOWER(nombre_usuario) = LOWER($1)',
    [nombreUsuario],
  )

  const fila = rows[0]
  // Siempre hacemos una comparación bcrypt, exista o no el usuario, para que el tiempo no delate el caso.
  const hashAComparar = fila ? fila.contrasena_hash : await obtenerHashFalso()
  const coincide = await bcrypt.compare(contrasena, hashAComparar)

  if (!fila || !coincide) return null
  return { id: fila.id_usuario, nombreUsuario: fila.nombre_usuario }
}
