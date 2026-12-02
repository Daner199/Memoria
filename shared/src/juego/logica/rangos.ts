// Rangos del jugador según sus victorias (partidas completadas). Son funciones puras:
// el backend y el frontend las usan igual para mostrar el mismo título.

export interface Rango {
  codigo: 'aprendiz' | 'viajero' | 'explorador' | 'guardian' | 'amauta'
  nombre: string
  /** Victorias necesarias para tener este rango. */
  minimo: number
}

export const RANGOS: readonly Rango[] = [
  { codigo: 'aprendiz', nombre: 'Aprendiz', minimo: 0 },
  { codigo: 'viajero', nombre: 'Viajero', minimo: 5 },
  { codigo: 'explorador', nombre: 'Explorador', minimo: 15 },
  { codigo: 'guardian', nombre: 'Guardián', minimo: 30 },
  { codigo: 'amauta', nombre: 'Amauta', minimo: 60 },
]

/** El rango más alto que ya alcanzó con esas victorias. Un número negativo cuenta como 0. */
export function calcularRango(victorias: number): Rango {
  const cuantas = Math.max(0, Math.floor(victorias))
  let actual = RANGOS[0] as Rango
  for (const rango of RANGOS) {
    if (cuantas >= rango.minimo) actual = rango
  }
  return actual
}

/** El siguiente rango, o null si ya es Amauta. */
export function siguienteRango(victorias: number): Rango | null {
  const actual = calcularRango(victorias)
  const indice = RANGOS.indexOf(actual)
  return RANGOS[indice + 1] ?? null
}
