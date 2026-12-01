// Tipos del juego: cartas, tablero, eventos y resultados. Son solo definiciones, sin lógica.
// Los usan la lógica pura (juego/logica), Phaser y Vue.

export type EstadoCarta = 'boca_abajo' | 'volteada' | 'emparejada'

/** Imagen de un tema, tal como viene de la tabla "imagen" de la base de datos. */
export interface ImagenTema {
  id: number
  nombreArchivo: string
  nombreMostrar: string
  datoCurioso: string | null
}

/** Una carta del tablero. Dos cartas con el mismo idPar forman un par. */
export interface Carta {
  id: number
  idPar: number
  imagen: ImagenTema
  estado: EstadoCarta
}

/** Tamaño del tablero, tal como viene de la tabla "dificultad". */
export interface Dificultad {
  codigo: string
  filas: number
  columnas: number
}

/** Estado completo de una partida en curso. */
export interface EstadoJuego {
  cartas: Carta[]
  /** id de la primera carta volteada en este turno, o null. */
  primeraCarta: number | null
  /** id de la segunda carta volteada en este turno, o null. */
  segundaCarta: number | null
  /** true mientras se espera a ocultar cartas que no coincidieron. */
  bloqueado: boolean
  intentos: number
  pares: number
  racha: number
  rachaMaxima: number
}

/** Eventos que la lógica emite para que Phaser y Vue reaccionen (sin acoplarse a ellos). */
export type EventoJuego =
  | { tipo: 'card-flipped'; idCarta: number }
  | { tipo: 'pair-found'; idPar: number; datoCurioso: string | null }
  | { tipo: 'game-won' }

/** Resultado de una acción: el nuevo estado y los eventos que produjo. */
export interface ResultadoAccion {
  estado: EstadoJuego
  eventos: EventoJuego[]
}
