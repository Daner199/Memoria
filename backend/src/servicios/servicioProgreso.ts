// Progreso del jugador: victorias y rango, el álbum de imágenes descubiertas, el pasaporte de Bolivia
// y si ya jugó el reto de hoy. Todo se calcula al consultar: no hay datos duplicados que puedan quedar desfasados.
import {
  TEMAS_BOLIVIA,
  calcularRango,
  departamentosDelPasaporte,
  siguienteRango,
  type DepartamentoPasaporte,
  type Rango,
} from '@memoria-viva/juego'
import { conexion } from '../bd/conexion.js'
import { fechaDeHoy } from './servicioReto.js'

export interface ImagenAlbum {
  id: number
  codigoTema: string
  nombreTema: string
  nombreArchivo: string
  nombreMostrar: string
  descubierta: boolean
}

export interface SelloPasaporte {
  codigoTema: string
  nombre: string
  ganado: boolean
}

export interface ProgresoUsuario {
  victorias: number
  rango: Rango
  siguienteRango: Rango | null
  /** Victorias que faltan para el siguiente rango, o null si ya es Amauta. */
  victoriasParaSiguiente: number | null
  album: {
    total: number
    descubiertas: number
    imagenes: ImagenAlbum[]
  }
  pasaporte: {
    sellos: SelloPasaporte[]
    completo: boolean
    departamentos: DepartamentoPasaporte[]
  }
  retoHoyJugado: boolean
}

/** Progreso completo del usuario conectado. */
export async function progresoDelUsuario(idUsuario: number): Promise<ProgresoUsuario> {
  const [victorias, imagenes, sellos, reto] = await Promise.all([
    conexion.query<{ victorias: number }>(
      'SELECT victorias::int AS victorias FROM vista_victorias WHERE id_usuario = $1',
      [idUsuario],
    ),
    conexion.query<{
      id_imagen: number
      codigo: string
      tema: string
      nombre_archivo: string
      nombre_mostrar: string
      descubierta: boolean
    }>(
      `SELECT i.id_imagen, t.codigo, t.nombre AS tema, i.nombre_archivo, i.nombre_mostrar,
              (ui.id_imagen IS NOT NULL) AS descubierta
       FROM imagen i
       JOIN tema t ON t.id_tema = i.id_tema
       LEFT JOIN usuario_imagen ui ON ui.id_imagen = i.id_imagen AND ui.id_usuario = $1
       WHERE t.activo = TRUE
       ORDER BY t.id_tema, i.id_imagen`,
      [idUsuario],
    ),
    conexion.query<{ codigo: string; nombre: string; ganado: boolean }>(
      `SELECT t.codigo, t.nombre,
              EXISTS (SELECT 1 FROM partida p
                      WHERE p.id_usuario = $1 AND p.id_tema = t.id_tema AND p.completada = TRUE) AS ganado
       FROM tema t
       WHERE t.codigo = ANY($2::text[])
       ORDER BY t.id_tema`,
      [idUsuario, [...TEMAS_BOLIVIA]],
    ),
    conexion.query<{ jugado: boolean }>(
      'SELECT EXISTS (SELECT 1 FROM partida WHERE id_usuario = $1 AND reto_fecha = $2) AS jugado',
      [idUsuario, fechaDeHoy()],
    ),
  ])

  const cuantas = victorias.rows[0]?.victorias ?? 0
  const siguiente = siguienteRango(cuantas)
  const lista: ImagenAlbum[] = imagenes.rows.map((fila) => ({
    id: fila.id_imagen,
    codigoTema: fila.codigo,
    nombreTema: fila.tema,
    nombreArchivo: fila.nombre_archivo,
    nombreMostrar: fila.nombre_mostrar,
    descubierta: fila.descubierta,
  }))

  const sellosPasaporte: SelloPasaporte[] = sellos.rows.map((fila) => ({
    codigoTema: fila.codigo,
    nombre: fila.nombre,
    ganado: fila.ganado,
  }))

  // Los lugares de Bolivia descubiertos iluminan sus departamentos.
  const lugaresDescubiertos = lista
    .filter((imagen) => imagen.codigoTema === 'lugares_bolivia' && imagen.descubierta)
    .map((imagen) => imagen.nombreArchivo)

  return {
    victorias: cuantas,
    rango: calcularRango(cuantas),
    siguienteRango: siguiente,
    victoriasParaSiguiente: siguiente ? siguiente.minimo - cuantas : null,
    album: {
      total: lista.length,
      descubiertas: lista.filter((imagen) => imagen.descubierta).length,
      imagenes: lista,
    },
    pasaporte: {
      sellos: sellosPasaporte,
      completo: sellosPasaporte.every((sello) => sello.ganado),
      departamentos: departamentosDelPasaporte(lugaresDescubiertos),
    },
    retoHoyJugado: reto.rows[0]?.jugado ?? false,
  }
}
