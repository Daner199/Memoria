// Rutas del juego bajo /api: temas, dificultades, partidas, ranking y logros.
// Las rutas que dependen del usuario llevan verificarSesion antes del controlador.
import { Router } from 'express'
import {
  guardarNuevaPartida,
  obtenerDificultades,
  obtenerHistorial,
  obtenerLogros,
  obtenerRanking,
  obtenerTemas,
} from '../controladores/controladorJuego.js'
import { verificarSesion } from '../middlewares/verificarSesion.js'

const rutasJuego = Router()

rutasJuego.get('/temas', obtenerTemas)
rutasJuego.get('/dificultades', obtenerDificultades)
rutasJuego.post('/partidas', verificarSesion, guardarNuevaPartida)
rutasJuego.get('/partidas/mias', verificarSesion, obtenerHistorial)
rutasJuego.get('/ranking', obtenerRanking)
rutasJuego.get('/logros/mios', verificarSesion, obtenerLogros)

export default rutasJuego
