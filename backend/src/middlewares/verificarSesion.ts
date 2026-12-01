// Middleware que protege rutas: lee la cookie de sesión, valida el JWT y deja el usuario en req.usuario.
// Si no hay sesión válida, responde 401 con un mensaje en español.
import type { NextFunction, Request, Response } from 'express'
import { ErrorApp } from '../servicios/errorApp.js'
import { NOMBRE_COOKIE_SESION, leerSesion } from '../servicios/sesion.js'

export function verificarSesion(
  peticion: Request,
  _respuesta: Response,
  siguiente: NextFunction,
): void {
  const token: unknown = peticion.cookies?.[NOMBRE_COOKIE_SESION]
  if (typeof token !== 'string') {
    siguiente(new ErrorApp(401, 'Debes iniciar sesión para continuar.'))
    return
  }

  const usuario = leerSesion(token)
  if (!usuario) {
    siguiente(new ErrorApp(401, 'Tu sesión no es válida. Inicia sesión otra vez.'))
    return
  }

  peticion.usuario = usuario
  siguiente()
}
