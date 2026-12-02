// Controladores del juego: temas, dificultades, partidas, historial, ranking y logros.
// Validan la petición, llaman a los servicios y responden JSON. Las rutas protegidas usan verificarSesion antes.
import type { Request, Response } from 'express'
import { ErrorApp } from '../servicios/errorApp.js'
import { listarDificultades, listarTemasActivos } from '../servicios/servicioContenido.js'
import { listarLogrosDelUsuario } from '../servicios/servicioLogros.js'
import {
  guardarPartida,
  historialDelUsuario,
  rankingDiario,
  rankingTop10,
} from '../servicios/servicioPartidas.js'
import { progresoDelUsuario } from '../servicios/servicioProgreso.js'
import { fechaDeHoy, retoDeFecha } from '../servicios/servicioReto.js'
import type { UsuarioSesion } from '../tipos/usuario.js'
import { esquemaFechaReto, esquemaPartida, esquemaRanking } from '../validaciones/esquemasJuego.js'
import { validar } from '../validaciones/esquemasAutenticacion.js'

/** Devuelve el usuario de la sesión. Si no hay, lanza 401 (las rutas protegidas ya lo garantizan). */
function usuarioDeLaSesion(peticion: Request): UsuarioSesion {
  if (!peticion.usuario) throw new ErrorApp(401, 'Debes iniciar sesión para continuar.')
  return peticion.usuario
}

/** GET /api/temas: temas activos agrupados por categoría, con sus imágenes. */
export async function obtenerTemas(_peticion: Request, respuesta: Response): Promise<void> {
  respuesta.json({ categorias: await listarTemasActivos() })
}

/** GET /api/dificultades */
export async function obtenerDificultades(_peticion: Request, respuesta: Response): Promise<void> {
  respuesta.json({ dificultades: await listarDificultades() })
}

/** POST /api/partidas: guarda la partida. El servidor recalcula puntaje y estrellas. */
export async function guardarNuevaPartida(peticion: Request, respuesta: Response): Promise<void> {
  const usuario = usuarioDeLaSesion(peticion)
  const datos = validar(esquemaPartida, peticion.body)
  const resultado = await guardarPartida(usuario, datos)
  respuesta.status(201).json(resultado)
}

/** GET /api/partidas/mias: historial del usuario conectado. */
export async function obtenerHistorial(peticion: Request, respuesta: Response): Promise<void> {
  const usuario = usuarioDeLaSesion(peticion)
  respuesta.json({ partidas: await historialDelUsuario(usuario.id) })
}

/** GET /api/ranking?tema=&dificultad=: top 10 de ese tema y dificultad. */
export async function obtenerRanking(peticion: Request, respuesta: Response): Promise<void> {
  const filtros = validar(esquemaRanking, peticion.query)
  const ranking = await rankingTop10(filtros.tema, filtros.dificultad)
  respuesta.json({ ranking })
}

/** GET /api/ranking/diario?fecha=AAAA-MM-DD: top 10 del reto de ese día (por defecto, hoy). */
export async function obtenerRankingDiario(peticion: Request, respuesta: Response): Promise<void> {
  const { fecha } = validar(esquemaFechaReto, peticion.query)
  const dia = fecha ?? fechaDeHoy()
  respuesta.json({ fecha: dia, ranking: await rankingDiario(dia) })
}

/** GET /api/reto/hoy: tema, dificultad y semilla del reto de hoy (igual para todos). */
export async function obtenerRetoHoy(_peticion: Request, respuesta: Response): Promise<void> {
  respuesta.json({ reto: await retoDeFecha(fechaDeHoy()) })
}

/** GET /api/progreso/mio: victorias, rango, álbum y si ya jugó el reto de hoy. */
export async function obtenerProgreso(peticion: Request, respuesta: Response): Promise<void> {
  const usuario = usuarioDeLaSesion(peticion)
  respuesta.json({ progreso: await progresoDelUsuario(usuario.id) })
}

/** GET /api/logros/mios: los 7 logros, marcando cuáles tiene el usuario. */
export async function obtenerLogros(peticion: Request, respuesta: Response): Promise<void> {
  const usuario = usuarioDeLaSesion(peticion)
  respuesta.json({ logros: await listarLogrosDelUsuario(usuario.id) })
}
