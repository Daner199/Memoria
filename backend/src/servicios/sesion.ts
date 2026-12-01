// Firma y lee los JWT de la sesión. El token va en una cookie httpOnly, nunca en el cuerpo de la respuesta.
import jwt from 'jsonwebtoken'
import type { UsuarioSesion } from '../tipos/usuario.js'

export const NOMBRE_COOKIE_SESION = 'sesion'
const DURACION_SESION = '7d'

function obtenerSecreto(): string {
  const secreto = process.env.SECRETO_JWT
  if (!secreto) {
    throw new Error('Falta SECRETO_JWT en el archivo backend/.env')
  }
  return secreto
}

/** Crea un JWT con el id y el nombre del usuario, válido por 7 días. */
export function firmarSesion(usuario: UsuarioSesion): string {
  return jwt.sign({ id: usuario.id, nombreUsuario: usuario.nombreUsuario }, obtenerSecreto(), {
    expiresIn: DURACION_SESION,
  })
}

/** Lee un JWT. Devuelve null si está alterado, vencido o no tiene la forma esperada. */
export function leerSesion(token: string): UsuarioSesion | null {
  try {
    const datos = jwt.verify(token, obtenerSecreto())
    if (typeof datos !== 'object') return null
    const id: unknown = datos.id
    const nombreUsuario: unknown = datos.nombreUsuario
    if (typeof id === 'number' && typeof nombreUsuario === 'string') {
      return { id, nombreUsuario }
    }
    return null
  } catch {
    return null
  }
}
