// Controladores de autenticación: registro, inicio de sesión, cierre de sesión y datos del usuario conectado.
// Reciben la petición, validan, llaman a los servicios y responden. La cookie de sesión se envía aquí.
import type { CookieOptions, Request, Response } from 'express'
import { ErrorApp } from '../servicios/errorApp.js'
import {
  buscarUsuarioPorId,
  crearUsuario,
  verificarCredenciales,
} from '../servicios/servicioUsuarios.js'
import { NOMBRE_COOKIE_SESION, firmarSesion } from '../servicios/sesion.js'
import type { UsuarioSesion } from '../tipos/usuario.js'
import {
  esquemaInicioSesion,
  esquemaRegistro,
  validar,
} from '../validaciones/esquemasAutenticacion.js'

const SEMANA_EN_MILISEGUNDOS = 7 * 24 * 60 * 60 * 1000

function opcionesCookie(): CookieOptions {
  return {
    httpOnly: true, // JavaScript del navegador no puede leer la cookie
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production', // en producción solo viaja por HTTPS
    path: '/',
  }
}

function ponerCookieSesion(respuesta: Response, usuario: UsuarioSesion): void {
  respuesta.cookie(NOMBRE_COOKIE_SESION, firmarSesion(usuario), {
    ...opcionesCookie(),
    maxAge: SEMANA_EN_MILISEGUNDOS,
  })
}

/** POST /api/auth/registro: crea la cuenta y deja la sesión iniciada. */
export async function registrar(peticion: Request, respuesta: Response): Promise<void> {
  const datos = validar(esquemaRegistro, peticion.body)
  const usuario = await crearUsuario(datos.nombreUsuario, datos.contrasena)
  ponerCookieSesion(respuesta, usuario)
  respuesta.status(201).json({ usuario })
}

/** POST /api/auth/login: revisa usuario y contraseña y entrega la cookie de sesión. */
export async function iniciarSesion(peticion: Request, respuesta: Response): Promise<void> {
  const datos = validar(esquemaInicioSesion, peticion.body)
  const usuario = await verificarCredenciales(datos.nombreUsuario, datos.contrasena)
  if (!usuario) {
    // Mismo mensaje para usuario inexistente y contraseña incorrecta: no revela qué nombres existen.
    throw new ErrorApp(401, 'Usuario o contraseña incorrectos.')
  }
  ponerCookieSesion(respuesta, usuario)
  respuesta.json({ usuario })
}

/** POST /api/auth/salir: borra la cookie de sesión. */
export function salir(_peticion: Request, respuesta: Response): void {
  respuesta.clearCookie(NOMBRE_COOKIE_SESION, opcionesCookie())
  respuesta.json({ mensaje: 'Sesión cerrada.' })
}

/** GET /api/auth/yo: devuelve el usuario conectado (requiere verificarSesion). */
export async function obtenerUsuarioActual(peticion: Request, respuesta: Response): Promise<void> {
  const sesion = peticion.usuario
  if (!sesion) {
    throw new ErrorApp(401, 'Debes iniciar sesión para continuar.')
  }

  // Comprobamos en la base de datos: la cuenta pudo haber sido borrada después de firmar la sesión.
  const usuario = await buscarUsuarioPorId(sesion.id)
  if (!usuario) {
    respuesta.clearCookie(NOMBRE_COOKIE_SESION, opcionesCookie())
    throw new ErrorApp(401, 'Tu cuenta ya no existe. Regístrate otra vez.')
  }

  respuesta.json({ usuario })
}
