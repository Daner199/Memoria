// Genera un tablero nuevo: elige las imágenes de los pares y mezcla las cartas.
// Es lógica pura: el azar se recibe como parámetro para poder probarla de forma repetible.
import type { Carta, Dificultad, ImagenTema } from '../../tipos/juego.js'

/** Mezcla una copia del arreglo con el algoritmo Fisher-Yates. */
function mezclar<T>(lista: readonly T[], azar: () => number): T[] {
  const copia = [...lista]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1))
    const actual = copia[i] as T
    copia[i] = copia[j] as T
    copia[j] = actual
  }
  return copia
}

/**
 * Crea las cartas boca abajo para una dificultad.
 * Cada imagen elegida aparece exactamente 2 veces, en posiciones mezcladas.
 */
export function generarTablero(
  imagenes: readonly ImagenTema[],
  dificultad: Dificultad,
  azar: () => number = Math.random,
): Carta[] {
  const totalCartas = dificultad.filas * dificultad.columnas
  if (totalCartas % 2 !== 0) {
    throw new Error('El tablero debe tener un número par de cartas.')
  }

  const totalPares = totalCartas / 2
  if (imagenes.length < totalPares) {
    throw new Error(`Se necesitan ${totalPares} imágenes y solo hay ${imagenes.length}.`)
  }

  // Elegimos las imágenes de los pares al azar y luego duplicamos cada una.
  const elegidas = mezclar(imagenes, azar).slice(0, totalPares)
  const piezas = elegidas.flatMap((imagen, idPar) => [
    { idPar, imagen },
    { idPar, imagen },
  ])

  return mezclar(piezas, azar).map((pieza, id) => ({
    id,
    idPar: pieza.idPar,
    imagen: pieza.imagen,
    estado: 'boca_abajo' as const,
  }))
}
