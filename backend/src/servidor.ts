// Servidor principal de Express: configura seguridad, cookies y las rutas de la API.
import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'

const app = express()

app.use(helmet())
app.use(cors({ origin: process.env.ORIGEN_FRONTEND ?? 'http://localhost:5173', credentials: true }))
app.use(express.json())
app.use(cookieParser())

// Ruta de salud: sirve para comprobar que el backend está encendido.
app.get('/api/salud', (_peticion, respuesta) => {
  respuesta.json({ estado: 'ok' })
})

const puerto = Number(process.env.PUERTO ?? 3000)
app.listen(puerto, () => {
  console.log(`Servidor de Memoria Viva escuchando en http://localhost:${puerto}`)
})
