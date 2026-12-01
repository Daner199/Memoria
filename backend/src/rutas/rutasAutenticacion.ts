// Rutas de autenticación bajo /api/auth: registro, login, salir y usuario actual.
// Solo conecta cada ruta con su controlador y su middleware de protección.
import { Router } from 'express'
import {
  iniciarSesion,
  obtenerUsuarioActual,
  registrar,
  salir,
} from '../controladores/controladorAutenticacion.js'
import { verificarSesion } from '../middlewares/verificarSesion.js'

const rutasAutenticacion = Router()

rutasAutenticacion.post('/registro', registrar)
rutasAutenticacion.post('/login', iniciarSesion)
rutasAutenticacion.post('/salir', salir)
rutasAutenticacion.get('/yo', verificarSesion, obtenerUsuarioActual)

export default rutasAutenticacion
