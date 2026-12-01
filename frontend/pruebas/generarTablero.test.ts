// Pruebas de la generación del tablero (Vitest).
// Cubren el caso 3 del Módulo 3: el tablero fácil tiene 12 cartas y cada imagen aparece 2 veces.
import { describe, expect, it } from 'vitest'
import { generarTablero } from '../src/juego/logica/generarTablero'
import type { Dificultad, ImagenTema } from '../src/tipos/juego'

const facil: Dificultad = { codigo: 'facil', filas: 3, columnas: 4 }

const doceImagenes: ImagenTema[] = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  nombreArchivo: `img${i + 1}.webp`,
  nombreMostrar: `Imagen ${i + 1}`,
  datoCurioso: null,
}))

// Generador pseudoaleatorio sencillo con semilla fija, para que las pruebas sean repetibles.
function azarConSemilla(semilla: number): () => number {
  let estado = semilla
  return () => {
    estado = (estado * 1103515245 + 12345) % 2147483648
    return estado / 2147483648
  }
}

describe('generarTablero', () => {
  it('3. el tablero fácil tiene 12 cartas y cada imagen aparece exactamente 2 veces', () => {
    const cartas = generarTablero(doceImagenes, facil, azarConSemilla(42))

    expect(cartas).toHaveLength(12)

    const vecesPorImagen = new Map<string, number>()
    for (const carta of cartas) {
      const nombre = carta.imagen.nombreArchivo
      vecesPorImagen.set(nombre, (vecesPorImagen.get(nombre) ?? 0) + 1)
    }
    expect(vecesPorImagen.size).toBe(6)
    for (const veces of vecesPorImagen.values()) {
      expect(veces).toBe(2)
    }
  })

  it('cada par tiene un idPar propio y las dos cartas de un par comparten imagen', () => {
    const cartas = generarTablero(doceImagenes, facil, azarConSemilla(7))

    for (const carta of cartas) {
      const pareja = cartas.filter((c) => c.idPar === carta.idPar)
      expect(pareja).toHaveLength(2)
      expect(pareja[0]?.imagen.nombreArchivo).toBe(pareja[1]?.imagen.nombreArchivo)
      expect(carta.estado).toBe('boca_abajo')
    }
  })

  it('lanza error si hay menos imágenes que pares', () => {
    expect(() => generarTablero(doceImagenes.slice(0, 5), facil)).toThrow()
  })

  it('lanza error si el tablero tiene un número impar de cartas', () => {
    expect(() => generarTablero(doceImagenes, { codigo: 'raro', filas: 3, columnas: 3 })).toThrow()
  })
})
