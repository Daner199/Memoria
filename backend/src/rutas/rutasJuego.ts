// Rutas del juego bajo /api: temas, dificultades, partidas, ranking y logros.
// Las rutas que dependen del usuario llevan verificarSesion antes del controlador.
import { Router } from 'express'
import {
  guardarNuevaPartida,
  obtenerDificultades,
  obtenerHistorial,
  obtenerLogros,
  obtenerProgreso,
  obtenerRanking,
  obtenerRankingDiario,
  obtenerRetoHoy,
  obtenerTemas,
} from '../controladores/controladorJuego.js'
import { verificarSesion } from '../middlewares/verificarSesion.js'

const rutasJuego = Router()

rutasJuego.get('/temas', obtenerTemas)
rutasJuego.get('/dificultades', obtenerDificultades)
rutasJuego.post('/partidas', verificarSesion, guardarNuevaPartida)
rutasJuego.get('/partidas/mias', verificarSesion, obtenerHistorial)
rutasJuego.get('/ranking', obtenerRanking)
rutasJuego.get('/ranking/diario', obtenerRankingDiario)
rutasJuego.get('/reto/hoy', obtenerRetoHoy)
rutasJuego.get('/progreso/mio', verificarSesion, obtenerProgreso)
rutasJuego.get('/logros/mios', verificarSesion, obtenerLogros)

export default rutasJuego
