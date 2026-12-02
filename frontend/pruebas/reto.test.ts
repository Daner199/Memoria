// Pruebas del reto diario (Módulo 10A): la misma fecha da el mismo reto y las mismas cartas.
import { describe, expect, it } from 'vitest'
import {
  crearAzarConSemilla,
  generarTablero,
  retoDelDia,
  semillaDelDia,
  type ImagenTema,
} from '@memoria-viva/juego'

const temas = [
  'animales',
  'frutas',
  'espacio',
  'fauna_bolivia',
  'lugares_bolivia',
  'comida_bolivia',
]
const dificultades = ['facil', 'medio', 'dificil']

describe('reto diario', () => {
  it('la misma fecha siempre da el mismo tema, dificultad y semilla', () => {
    const a = retoDelDia('2026-12-02', temas, dificultades)
    const b = retoDelDia('2026-12-02', temas, dificultades)
    expect(a).toEqual(b)
    expect(semillaDelDia('2026-12-02')).toBe(a.semilla)
  })

  it('días distintos suelen dar retos distintos', () => {
    const fechas = Array.from({ length: 30 }, (_, i) => `2026-11-${String(i + 1).padStart(2, '0')}`)
    const distintos = new Set(
      fechas.map((f) => {
        const r = retoDelDia(f, temas, dificultades)
        return `${r.codigoTema}/${r.codigoDificultad}`
      }),
    )
    expect(distintos.size).toBeGreaterThan(5)
  })

  it('el tema y la dificultad salen de las listas recibidas', () => {
    const reto = retoDelDia('2027-01-15', temas, dificultades)
    expect(temas).toContain(reto.codigoTema)
    expect(dificultades).toContain(reto.codigoDificultad)
  })

  it('el generador con semilla da siempre la misma secuencia', () => {
    const primera = crearAzarConSemilla(42)
    const segunda = crearAzarConSemilla(42)
    const secuencia = [primera(), primera(), primera()]
    expect([segunda(), segunda(), segunda()]).toEqual(secuencia)
    for (const numero of secuencia) {
      expect(numero).toBeGreaterThanOrEqual(0)
      expect(numero).toBeLessThan(1)
    }
  })

  it('con la misma semilla, el tablero sale con las mismas cartas en el mismo orden', () => {
    const imagenes: ImagenTema[] = Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      nombreArchivo: `img_${i}.webp`,
      nombreMostrar: `Imagen ${i}`,
      datoCurioso: null,
    }))
    const dificultad = { codigo: 'facil', filas: 3, columnas: 4 }
    const semilla = semillaDelDia('2026-12-02')
    const primero = generarTablero(imagenes, dificultad, crearAzarConSemilla(semilla))
    const segundo = generarTablero(imagenes, dificultad, crearAzarConSemilla(semilla))
    expect(segundo.map((c) => c.imagen.id)).toEqual(primero.map((c) => c.imagen.id))
    expect(segundo.map((c) => c.idPar)).toEqual(primero.map((c) => c.idPar))
  })
})
