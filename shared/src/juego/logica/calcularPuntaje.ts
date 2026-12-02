// Calcula el puntaje y las estrellas de una partida ganada, según las reglas del Módulo 3.
// Son funciones puras. El backend (Módulo 5) vuelve a calcular lo mismo para evitar trampas.

export interface DatosPuntaje {
  pares: number
  intentos: number
  rachaMaxima: number
  tiempoSegundos: number
  /** Veces que se usó el poder Vistazo (0 o 1). Cada uso resta 30 puntos. */
  vistazos?: number
  /** Veces que se usó el poder Pista (0 o 1). Cada uso resta 50 puntos. */
  pistas?: number
}

/** Lo que cuesta cada poder, en puntos. */
export const COSTO_VISTAZO = 30
export const COSTO_PISTA = 50

/**
 * Puntaje = pares×100 − 10×fallos + bonus de racha + bonus de tiempo − poderes, sin bajar de 0.
 * fallos = intentos − pares (cada intento que no fue par).
 * bonus de tiempo = max(0, pares×8 − segundos) × 2: más pares, más tiempo de bonus.
 * poderes = 30 por cada Vistazo + 50 por cada Pista.
 */
export function calcularPuntaje(datos: DatosPuntaje): number {
  const fallos = Math.max(0, datos.intentos - datos.pares)
  const bonusRacha = 25 * Math.max(0, datos.rachaMaxima - 1)
  const bonusTiempo = Math.max(0, datos.pares * 8 - datos.tiempoSegundos) * 2
  const costoPoderes = COSTO_VISTAZO * (datos.vistazos ?? 0) + COSTO_PISTA * (datos.pistas ?? 0)

  const total = datos.pares * 100 - 10 * fallos + bonusRacha + bonusTiempo - costoPoderes
  return Math.max(0, total)
}

/**
 * Estrellas: 3 si intentos ≤ pares×1.5; 2 si intentos ≤ pares×2.2; si no, 1.
 * Se comparan multiplicando por 10 para evitar errores de decimales (1.5 → 15, 2.2 → 22).
 */
export function calcularEstrellas(pares: number, intentos: number): 1 | 2 | 3 {
  if (intentos * 10 <= pares * 15) return 3
  if (intentos * 10 <= pares * 22) return 2
  return 1
}
