// Formas de los datos que devuelve la API (backend, Módulos 4 y 5). Son solo tipos.
// Las fechas llegan como texto ISO, por eso aquí son string.

export interface UsuarioSesion {
  id: number
  nombreUsuario: string
}

export interface ImagenApi {
  id: number
  nombreArchivo: string
  nombreMostrar: string
  datoCurioso: string | null
}

export interface TemaApi {
  id: number
  codigo: string
  nombre: string
  descripcion: string
  colorAcento: string
  imagenes: ImagenApi[]
}

export interface CategoriaApi {
  id: number
  nombre: string
  temas: TemaApi[]
}

export interface DificultadApi {
  codigo: string
  nombre: string
  filas: number
  columnas: number
  pares: number
}

export interface PartidaApi {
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
  fecha: string
}

export interface PartidaHistorialApi {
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
  fecha: string
}

export interface FilaRankingApi {
  nombreUsuario: string
  puntaje: number
  estrellas: number
  tiempoSegundos: number
  fecha: string
}

export interface LogroApi {
  codigo: string
  nombre: string
  descripcion: string
  icono: string
  obtenido: boolean
  fechaObtenido: string | null
}

export interface LogroNuevoApi {
  codigo: string
  nombre: string
  descripcion: string
  icono: string
}

export interface DatosPartidaEnvio {
  codigoTema: string
  codigoDificultad: string
  intentos: number
  paresEncontrados: number
  tiempoSegundos: number
  rachaMaxima: number
  /** true si esta partida es el reto del día. */
  esReto: boolean
  /** Ids de las imágenes encontradas (álbum). */
  imagenesEncontradas: number[]
  /** Veces que se usó Vistazo y Pista (0 o 1 cada uno). */
  usosVistazo: number
  usosPista: number
}

export interface RespuestaGuardarPartida {
  partida: PartidaApi
  logrosNuevos: LogroNuevoApi[]
}

export interface RangoApi {
  codigo: 'aprendiz' | 'viajero' | 'explorador' | 'guardian' | 'amauta'
  nombre: string
  minimo: number
}

export interface ImagenAlbumApi {
  id: number
  codigoTema: string
  nombreTema: string
  nombreArchivo: string
  nombreMostrar: string
  descubierta: boolean
}

export interface ProgresoApi {
  victorias: number
  rango: RangoApi
  siguienteRango: RangoApi | null
  victoriasParaSiguiente: number | null
  album: {
    total: number
    descubiertas: number
    imagenes: ImagenAlbumApi[]
  }
  retoHoyJugado: boolean
  pasaporte: {
    sellos: SelloApi[]
    completo: boolean
    departamentos: DepartamentoApi[]
  }
}

export interface SelloApi {
  codigoTema: string
  nombre: string
  ganado: boolean
}

export interface DepartamentoApi {
  codigo: string
  nombre: string
  iluminado: boolean
  lugaresDescubiertos: number
  lugaresTotal: number
}

export interface RetoApi {
  fecha: string
  codigoTema: string
  codigoDificultad: string
  semilla: number
}
