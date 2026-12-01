// Servidor principal de Express: configura seguridad, cookies, las rutas de la API y los errores.
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import rutasAutenticacion from './rutas/rutasAutenticacion.js'
import rutasJuego from './rutas/rutasJuego.js'
import { manejarErrores } from './middlewares/manejarErrores.js'

const app = express()

app.use(helmet())
app.use(cors({ origin: process.env.ORIGEN_FRONTEND ?? 'http://localhost:5173', credentials: true }))
app.use(express.json())
app.use(cookieParser())

// Ruta de salud: sirve para comprobar que el backend está encendido.
app.get('/api/salud', (_peticion, respuesta) => {
  respuesta.json({ estado: 'ok' })
})

app.use('/api/auth', rutasAutenticacion)
app.use('/api', rutasJuego)

// Debe ir al final: atrapa los errores de todas las rutas anteriores.
app.use(manejarErrores)

const puerto = Number(process.env.PUERTO ?? 3000)
app.listen(puerto, () => {
  console.log(`Servidor de Memoria Viva escuchando en http://localhost:${puerto}`)
})
