// Guarda partidas, consulta el historial y el ranking. El servidor recalcula puntaje, estrellas y logros
// usando la misma lógica del paquete @memoria-viva/juego que usa el frontend, para evitar trampas.
import type { PoolClient } from 'pg'
import { calcularEstrellas, calcularPuntaje, evaluarLogros } from '@memoria-viva/juego'
import { conexion } from '../bd/conexion.js'
import type { UsuarioSesion } from '../tipos/usuario.js'
import { ErrorApp } from './errorApp.js'
import { type LogroDesbloqueado, registrarLogros } from './servicioLogros.js'

export interface DatosPartida {
  codigoTema: string
  codigoDificultad: string
  intentos: number
  paresEncontrados: number
  tiempoSegundos: number
  rachaMaxima: number
}

export interface PartidaGuardada {
  id: number
  codigoTema: string
  codigoDificultad: string
  intentos: number
  paresEncontrados: number
  tiempoSegundos: number
  rachaMaxima: number
  puntaje: number
  estrellas: number
  completada: boolean
  fecha: Date
}

export interface ResultadoGuardarPartida {
  partida: PartidaGuardada
  logrosNuevos: LogroDesbloqueado[]
}

export interface PartidaHistorial {
  id: number
  tema: string
  codigoTema: string
  dificultad: string
  intentos: number
  paresEncontrados: number
  tiempoSegundos: number
  puntaje: number
  estrellas: number
  completada: boolean
  fecha: Date
}

export interface FilaRanking {
  nombreUsuario: string
  puntaje: number
  estrellas: number
  tiempoSegundos: number
  fecha: Date
}

/** Guarda la partida, recalcula puntaje y estrellas, y registra los logros. Todo en una sola transacción. */
export async function guardarPartida(
  usuario: UsuarioSesion,
  datos: DatosPartida,
): Promise<ResultadoGuardarPartida> {
  const cliente = await conexion.connect()
  try {
    await cliente.query('BEGIN')
    const resultado = await guardarDentroDeTransaccion(cliente, usuario, datos)
    await cliente.query('COMMIT')
    return resultado
  } catch (error) {
    await cliente.query('ROLLBACK')
    throw error
  } finally {
    cliente.release()
  }
}

async function guardarDentroDeTransaccion(
  cliente: PoolClient,
  usuario: UsuarioSesion,
  datos: DatosPartida,
): Promise<ResultadoGuardarPartida> {
  const { rows: filasTema } = await cliente.query<{ id_tema: number }>(
    'SELECT id_tema FROM tema WHERE codigo = $1 AND activo = TRUE',
    [datos.codigoTema],
  )
  const tema = filasTema[0]
  if (!tema) throw new ErrorApp(404, 'Ese tema no existe o no está activo.')

  const { rows: filasDificultad } = await cliente.query<{
    id_dificultad: number
    filas: number
    columnas: number
  }>('SELECT id_dificultad, filas, columnas FROM dificultad WHERE codigo = $1', [
    datos.codigoDificultad,
  ])
  const dificultad = filasDificultad[0]
  if (!dificultad) throw new ErrorApp(404, 'Esa dificultad no existe.')

  // Las reglas que dependen del tablero se revisan aquí, porque el número de pares viene de la dificultad.
  const paresTotales = (dificultad.filas * dificultad.columnas) / 2
  if (datos.paresEncontrados > paresTotales) {
    throw new ErrorApp(400, 'La partida tiene más pares de los que caben en ese tablero.')
  }
  if (datos.intentos < datos.paresEncontrados) {
    throw new ErrorApp(400, 'Los intentos no pueden ser menos que los pares encontrados.')
  }
  if (datos.rachaMaxima > datos.paresEncontrados) {
    throw new ErrorApp(400, 'La racha no puede ser mayor que los pares encontrados.')
  }

  const ganada = datos.paresEncontrados === paresTotales
  const puntaje = calcularPuntaje({
    pares: datos.paresEncontrados,
    intentos: datos.intentos,
    rachaMaxima: datos.rachaMaxima,
    tiempoSegundos: datos.tiempoSegundos,
  })
  const estrellas = ganada ? calcularEstrellas(paresTotales, datos.intentos) : 0

  // Historial ANTES de guardar esta partida: evaluarLogros decide según lo que el jugador ya había logrado.
  const { rows: filasVictorias } = await cliente.query<{ victorias: number }>(
    'SELECT COUNT(*)::int AS victorias FROM partida WHERE id_usuario = $1 AND completada = TRUE',
    [usuario.id],
  )
  const { rows: filasTemas } = await cliente.query<{ codigo: string }>(
    `SELECT DISTINCT t.codigo
     FROM partida p JOIN tema t ON t.id_tema = p.id_tema
     WHERE p.id_usuario = $1 AND p.completada = TRUE`,
    [usuario.id],
  )

  const { rows: filasPartida } = await cliente.query<{ id_partida: number; fecha: Date }>(
    `INSERT INTO partida (id_usuario, id_tema, id_dificultad, intentos, pares_encontrados,
                          tiempo_segundos, racha_maxima, puntaje, estrellas, completada)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING id_partida, fecha`,
    [
      usuario.id,
      tema.id_tema,
      dificultad.id_dificultad,
      datos.intentos,
      datos.paresEncontrados,
      datos.tiempoSegundos,
      datos.rachaMaxima,
      puntaje,
      estrellas,
      ganada,
    ],
  )
  const insertada = filasPartida[0]
  if (!insertada) throw new Error('El INSERT no devolvió la partida guardada.')

  const codigosLogros = evaluarLogros(
    {
      codigoTema: datos.codigoTema,
      codigoDificultad: datos.codigoDificultad,
      ganada,
      intentos: datos.intentos,
      pares: paresTotales,
      tiempoSegundos: datos.tiempoSegundos,
      rachaMaxima: datos.rachaMaxima,
    },
    {
      victoriasPrevias: filasVictorias[0]?.victorias ?? 0,
      temasGanadosPrevios: filasTemas.map((fila) => fila.codigo),
    },
  )
  const logrosNuevos = await registrarLogros(cliente, usuario.id, codigosLogros)

  return {
    partida: {
      id: insertada.id_partida,
      codigoTema: datos.codigoTema,
      codigoDificultad: datos.codigoDificultad,
      intentos: datos.intentos,
      paresEncontrados: datos.paresEncontrados,
      tiempoSegundos: datos.tiempoSegundos,
      rachaMaxima: datos.rachaMaxima,
      puntaje,
      estrellas,
      completada: ganada,
      fecha: insertada.fecha,
    },
    logrosNuevos,
  }
}

/** Las últimas 50 partidas del usuario, de la más reciente a la más antigua. */
export async function historialDelUsuario(idUsuario: number): Promise<PartidaHistorial[]> {
  const { rows } = await conexion.query<{
    id_partida: number
    tema: string
    codigo_tema: string
    dificultad: string
    intentos: number
    pares_encontrados: number
    tiempo_segundos: number
    puntaje: number
    estrellas: number
    completada: boolean
    fecha: Date
  }>(
    `SELECT p.id_partida, t.nombre AS tema, t.codigo AS codigo_tema, d.nombre AS dificultad,
            p.intentos, p.pares_encontrados, p.tiempo_segundos, p.puntaje, p.estrellas,
            p.completada, p.fecha
     FROM partida p
     JOIN tema t ON t.id_tema = p.id_tema
     JOIN dificultad d ON d.id_dificultad = p.id_dificultad
     WHERE p.id_usuario = $1
     ORDER BY p.fecha DESC, p.id_partida DESC
     LIMIT 50`,
    [idUsuario],
  )

  return rows.map((fila) => ({
    id: fila.id_partida,
    tema: fila.tema,
    codigoTema: fila.codigo_tema,
    dificultad: fila.dificultad,
    intentos: fila.intentos,
    paresEncontrados: fila.pares_encontrados,
    tiempoSegundos: fila.tiempo_segundos,
    puntaje: fila.puntaje,
    estrellas: fila.estrellas,
    completada: fila.completada,
    fecha: fila.fecha,
  }))
}

/** Top 10 del ranking para un tema y una dificultad (se lee de la vista vista_ranking). */
export async function rankingTop10(
  codigoTema: string,
  codigoDificultad: string,
): Promise<FilaRanking[]> {
  const { rows } = await conexion.query<{
    nombre_usuario: string
    puntaje: number
    estrellas: number
    tiempo_segundos: number
    fecha: Date
  }>(
    `SELECT nombre_usuario, puntaje, estrellas, tiempo_segundos, fecha
     FROM vista_ranking
     WHERE codigo_tema = $1 AND codigo_dificultad = $2
     ORDER BY puntaje DESC, tiempo_segundos ASC
     LIMIT 10`,
    [codigoTema, codigoDificultad],
  )

  return rows.map((fila) => ({
    nombreUsuario: fila.nombre_usuario,
    puntaje: fila.puntaje,
    estrellas: fila.estrellas,
    tiempoSegundos: fila.tiempo_segundos,
    fecha: fila.fecha,
  }))
}
