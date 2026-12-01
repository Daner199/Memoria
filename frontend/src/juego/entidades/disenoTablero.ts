// Calcula el tamaño de cada carta y su posición para que el tablero quepa centrado en el área disponible.
// Es matemática pura, sin Phaser, para poder probarla con Vitest.

export interface DisenoTablero {
  /** Lado de cada carta (son cuadradas). */
  tamanoCarta: number
  /** Espacio entre cartas. */
  separacion: number
  /** Esquina superior izquierda del tablero dentro del área. */
  origenX: number
  origenY: number
}

/** Separación entre cartas como fracción del tamaño de la carta. */
const FACTOR_SEPARACION = 0.12

/**
 * Reparte `columnas` × `filas` cartas dentro de un área de `ancho` × `alto` píxeles.
 * La carta usa el mayor tamaño posible sin salirse del área, y el tablero queda centrado.
 */
export function calcularDisenoTablero(
  filas: number,
  columnas: number,
  ancho: number,
  alto: number,
): DisenoTablero {
  if (filas <= 0 || columnas <= 0 || ancho <= 0 || alto <= 0) {
    throw new Error('Las filas, columnas y el área deben ser mayores que cero.')
  }

  // Con separación = FACTOR × carta, el ancho total es carta × (columnas + (columnas−1) × FACTOR).
  const tamanoPorAncho = ancho / (columnas + (columnas - 1) * FACTOR_SEPARACION)
  const tamanoPorAlto = alto / (filas + (filas - 1) * FACTOR_SEPARACION)
  const tamanoCarta = Math.min(tamanoPorAncho, tamanoPorAlto)
  const separacion = tamanoCarta * FACTOR_SEPARACION

  const anchoTablero = columnas * tamanoCarta + (columnas - 1) * separacion
  const altoTablero = filas * tamanoCarta + (filas - 1) * separacion

  return {
    tamanoCarta,
    separacion,
    origenX: (ancho - anchoTablero) / 2,
    origenY: (alto - altoTablero) / 2,
  }
}
