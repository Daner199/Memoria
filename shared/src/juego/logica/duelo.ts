// Duelo local (Módulo 10C): dos jugadores en el mismo equipo, por turnos. Gana quien tenga más pares.
// No guarda nada en el ranking. Son funciones puras.

export type Jugador = 1 | 2

/** Cambia el turno: si el jugador actual falló, le toca al otro. */
export function siguienteTurno(turno: Jugador): Jugador {
  return turno === 1 ? 2 : 1
}

export interface ResultadoDuelo {
  /** Quién ganó, o null si hubo empate. */
  ganador: Jugador | null
  paresJugador1: number
  paresJugador2: number
}

/** Compara los pares de los dos jugadores al terminar el tablero. */
export function resultadoDuelo(paresJugador1: number, paresJugador2: number): ResultadoDuelo {
  let ganador: Jugador | null = null
  if (paresJugador1 > paresJugador2) ganador = 1
  else if (paresJugador2 > paresJugador1) ganador = 2
  return { ganador, paresJugador1, paresJugador2 }
}
