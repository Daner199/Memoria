// Decide qué logros consigue una partida, según sus datos y el historial previo del jugador.
// Es lógica pura: no guarda nada. El backend (Módulo 5) guarda los logros en la base de datos.

export const TEMAS_GENERICOS = ['animales', 'frutas', 'espacio'] as const
export const TEMAS_BOLIVIA = ['fauna_bolivia', 'lugares_bolivia', 'comida_bolivia'] as const
export const TODOS_LOS_TEMAS = [...TEMAS_GENERICOS, ...TEMAS_BOLIVIA]

export type CodigoLogro =
  | 'primera_victoria'
  | 'memoria_perfecta'
  | 'relampago'
  | 'racha_5'
  | 'maestro'
  | 'explorador'
  | 'orgullo_boliviano'

export interface ResultadoPartida {
  codigoTema: string
  codigoDificultad: string
  ganada: boolean
  intentos: number
  pares: number
  tiempoSegundos: number
  rachaMaxima: number
  /** true si usó Vistazo o Pista: no cuenta para memoria perfecta ni relámpago. */
  usoPoderes?: boolean
}

export interface HistorialJugador {
  /** Cuántas partidas ganó el jugador antes de esta. */
  victoriasPrevias: number
  /** Temas en los que ya ganó alguna vez (sin repetir). */
  temasGanadosPrevios: readonly string[]
}

/**
 * Devuelve los códigos de los logros que esta partida cumple.
 * La base de datos evita repetirlos: aquí solo se decide qué cumple la partida.
 */
export function evaluarLogros(
  partida: ResultadoPartida,
  historial: HistorialJugador,
): CodigoLogro[] {
  const logros: CodigoLogro[] = []

  if (partida.ganada && historial.victoriasPrevias === 0) {
    logros.push('primera_victoria')
  }
  if (partida.ganada && !partida.usoPoderes && partida.intentos === partida.pares) {
    logros.push('memoria_perfecta')
  }
  if (
    partida.ganada &&
    !partida.usoPoderes &&
    partida.codigoDificultad === 'facil' &&
    partida.tiempoSegundos < 30
  ) {
    logros.push('relampago')
  }
  if (partida.rachaMaxima >= 5) {
    logros.push('racha_5')
  }
  if (partida.ganada && partida.codigoDificultad === 'dificil') {
    logros.push('maestro')
  }

  // Los temas ganados incluyen el tema de esta partida si la ganó.
  const temasGanados = new Set(historial.temasGanadosPrevios)
  if (partida.ganada) {
    temasGanados.add(partida.codigoTema)
  }
  if (partida.ganada && TODOS_LOS_TEMAS.every((tema) => temasGanados.has(tema))) {
    logros.push('explorador')
  }
  if (partida.ganada && TEMAS_BOLIVIA.every((tema) => temasGanados.has(tema))) {
    logros.push('orgullo_boliviano')
  }

  return logros
}
