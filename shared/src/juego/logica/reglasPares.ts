// Reglas para voltear cartas y comparar pares, según el Módulo 3 de la guía del proyecto.
// Cada función devuelve un estado nuevo (no modifica el anterior) y los eventos que produjo.
import type { Carta, EstadoJuego, EventoJuego, ResultadoAccion } from '../../tipos/juego.js'

/** Tiempo que las cartas que no coinciden permanecen volteadas (Phaser espera este tiempo). */
export const TIEMPO_OCULTAR_MS = 900

/** Crea el estado inicial de una partida con las cartas ya generadas. */
export function crearEstadoJuego(cartas: Carta[]): EstadoJuego {
  return {
    cartas,
    primeraCarta: null,
    segundaCarta: null,
    bloqueado: false,
    intentos: 0,
    pares: 0,
    racha: 0,
    rachaMaxima: 0,
  }
}

/** Cambia el estado de una carta sin tocar el arreglo original. */
function cambiarCarta(cartas: Carta[], id: number, estado: Carta['estado']): Carta[] {
  return cartas.map((carta) => (carta.id === id ? { ...carta, estado } : carta))
}

/**
 * Voltea una carta. Reglas:
 * 1. Si el tablero está bloqueado o la carta ya está volteada o emparejada, no pasa nada.
 * 2. Primera carta: se voltea y se guarda.
 * 3. Segunda carta: se voltea, se guarda, suma 1 intento y bloquea el tablero.
 * 4. Si coinciden: quedan emparejadas, +1 par y +1 racha. Si ya están todos, termina el juego.
 * 5. Si no coinciden: la racha vuelve a 0. Las cartas se ocultan después de TIEMPO_OCULTAR_MS
 *    (ver ocultarCartasFalladas).
 * 6. Al resolver el turno se limpian las cartas guardadas y el tablero se desbloquea.
 */
export function voltearCarta(estado: EstadoJuego, idCarta: number): ResultadoAccion {
  const carta = estado.cartas.find((c) => c.id === idCarta)
  if (!carta || estado.bloqueado || carta.estado !== 'boca_abajo') {
    return { estado, eventos: [] }
  }

  const cartasVolteadas = cambiarCarta(estado.cartas, idCarta, 'volteada')
  const eventos: EventoJuego[] = [{ tipo: 'card-flipped', idCarta }]

  // Regla 2: primera carta del turno.
  if (estado.primeraCarta === null) {
    return {
      estado: { ...estado, cartas: cartasVolteadas, primeraCarta: idCarta },
      eventos,
    }
  }

  // Regla 3: segunda carta del turno. Cuenta como intento y bloquea el tablero.
  const primera = cartasVolteadas.find((c) => c.id === estado.primeraCarta)
  if (!primera) {
    return { estado, eventos: [] }
  }

  const intentos = estado.intentos + 1
  const base: EstadoJuego = {
    ...estado,
    cartas: cartasVolteadas,
    segundaCarta: idCarta,
    bloqueado: true,
    intentos,
  }

  // Regla 4: coinciden.
  if (primera.idPar === carta.idPar) {
    const cartasEmparejadas = cambiarCarta(
      cambiarCarta(cartasVolteadas, primera.id, 'emparejada'),
      carta.id,
      'emparejada',
    )
    const pares = estado.pares + 1
    const racha = estado.racha + 1
    const nuevoEstado: EstadoJuego = {
      ...base,
      cartas: cartasEmparejadas,
      pares,
      racha,
      rachaMaxima: Math.max(estado.rachaMaxima, racha),
      // Regla 6 también aplica aquí: el turno termina y el tablero se desbloquea.
      primeraCarta: null,
      segundaCarta: null,
      bloqueado: false,
    }
    eventos.push({
      tipo: 'pair-found',
      idPar: carta.idPar,
      datoCurioso: carta.imagen.datoCurioso,
    })
    const totalPares = estado.cartas.length / 2
    if (pares === totalPares) {
      eventos.push({ tipo: 'game-won' })
    }
    return { estado: nuevoEstado, eventos }
  }

  // Regla 5: no coinciden. La racha se reinicia y el tablero queda bloqueado hasta ocultarlas.
  return {
    estado: { ...base, racha: 0 },
    eventos,
  }
}

/**
 * Oculta las dos cartas que no coincidieron (llamar 900 ms después de la segunda carta).
 * Si no hay cartas pendientes, devuelve el mismo estado.
 */
export function ocultarCartasFalladas(estado: EstadoJuego): EstadoJuego {
  if (estado.primeraCarta === null || estado.segundaCarta === null) {
    return estado
  }

  let cartas = estado.cartas
  for (const id of [estado.primeraCarta, estado.segundaCarta]) {
    cartas = cambiarCarta(cartas, id, 'boca_abajo')
  }

  return {
    ...estado,
    cartas,
    primeraCarta: null,
    segundaCarta: null,
    bloqueado: false,
  }
}

/**
 * Poder Pista (Módulo 10C): revela un par que todavía no se ha encontrado, sin contar como intento.
 * Solo se puede usar cuando el tablero no está bloqueado y ninguna carta está volteada en el turno.
 * Las dos cartas del par quedan emparejadas, suma un par y no cambia la racha ni los intentos.
 */
export function revelarPar(estado: EstadoJuego): ResultadoAccion {
  if (estado.bloqueado || estado.primeraCarta !== null) {
    return { estado, eventos: [] }
  }

  const ocultas = estado.cartas.filter((carta) => carta.estado === 'boca_abajo')
  const candidata = ocultas.find(
    (carta) => ocultas.filter((otra) => otra.idPar === carta.idPar).length === 2,
  )
  if (!candidata) {
    return { estado, eventos: [] }
  }

  const cartas = estado.cartas.map((carta) =>
    carta.idPar === candidata.idPar ? { ...carta, estado: 'emparejada' as const } : carta,
  )
  const pares = estado.pares + 1
  const eventos: EventoJuego[] = [
    { tipo: 'pair-found', idPar: candidata.idPar, datoCurioso: candidata.imagen.datoCurioso },
  ]
  if (pares === estado.cartas.length / 2) {
    eventos.push({ tipo: 'game-won' })
  }
  return { estado: { ...estado, cartas, pares }, eventos }
}
