// Reto diario: un tablero igual para todos cada día. El tema y la dificultad salen de la fecha,
// y la fecha (convertida en semilla) da las mismas cartas en el mismo orden para todos los jugadores.
// Es lógica pura: no sabe de la base de datos ni del reloj (la fecha se recibe como parámetro).

/** Convierte una fecha "AAAA-MM-DD" en un número fijo (hash FNV-1a). Misma fecha, mismo número. */
export function semillaDelDia(fecha: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < fecha.length; i++) {
    hash ^= fecha.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash >>> 0
}

/** Generador pseudoaleatorio con semilla (mulberry32). Devuelve números entre 0 y 1, siempre iguales para la misma semilla. */
export function crearAzarConSemilla(semilla: number): () => number {
  let estado = semilla >>> 0
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0
    let t = estado
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface RetoDiario {
  fecha: string
  codigoTema: string
  codigoDificultad: string
  semilla: number
}

/** El reto de una fecha: elige tema y dificultad con la semilla del día. */
export function retoDelDia(
  fecha: string,
  temas: readonly string[],
  dificultades: readonly string[],
): RetoDiario {
  if (temas.length === 0 || dificultades.length === 0) {
    throw new Error('Para el reto hacen falta temas y dificultades.')
  }
  const semilla = semillaDelDia(fecha)
  const azar = crearAzarConSemilla(semilla)
  const codigoTema = temas[Math.floor(azar() * temas.length)] as string
  const codigoDificultad = dificultades[Math.floor(azar() * dificultades.length)] as string
  return { fecha, codigoTema, codigoDificultad, semilla }
}
