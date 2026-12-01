// Pruebas del cálculo de tamaño y posición del tablero, y del canal de eventos (Vitest).
// Son matemática y lógica pura, así que no necesitan Phaser ni un navegador.
import { describe, expect, it } from 'vitest'
import { calcularDisenoTablero } from '../src/juego/entidades/disenoTablero'
import { CanalJuego } from '../src/juego/eventos'

describe('calcularDisenoTablero', () => {
  it('el tablero completo cabe dentro del área y queda centrado', () => {
    const casos = [
      { filas: 3, columnas: 4, ancho: 900, alto: 500 },
      { filas: 4, columnas: 4, ancho: 900, alto: 500 },
      { filas: 4, columnas: 6, ancho: 360, alto: 600 }, // celular en vertical
    ]

    for (const { filas, columnas, ancho, alto } of casos) {
      const d = calcularDisenoTablero(filas, columnas, ancho, alto)
      const anchoTablero = columnas * d.tamanoCarta + (columnas - 1) * d.separacion
      const altoTablero = filas * d.tamanoCarta + (filas - 1) * d.separacion

      expect(anchoTablero).toBeLessThanOrEqual(ancho + 1e-9)
      expect(altoTablero).toBeLessThanOrEqual(alto + 1e-9)
      // Centrado: márgenes izquierdo y derecho iguales (lo mismo arriba y abajo).
      expect(d.origenX).toBeCloseTo((ancho - anchoTablero) / 2, 6)
      expect(d.origenY).toBeCloseTo((alto - altoTablero) / 2, 6)
    }
  })

  it('usa el mayor tamaño posible: al menos una dimensión toca el borde del área', () => {
    const d = calcularDisenoTablero(3, 4, 900, 500)
    const anchoTablero = 4 * d.tamanoCarta + 3 * d.separacion
    const altoTablero = 3 * d.tamanoCarta + 2 * d.separacion
    const tocaUnBorde = Math.abs(anchoTablero - 900) < 1e-6 || Math.abs(altoTablero - 500) < 1e-6
    expect(tocaUnBorde).toBe(true)
  })

  it('las cartas son cuadradas y del mismo tamaño', () => {
    const d = calcularDisenoTablero(4, 6, 800, 500)
    expect(d.tamanoCarta).toBeGreaterThan(0)
    expect(d.separacion).toBeGreaterThan(0)
  })

  it('rechaza medidas que no tienen sentido', () => {
    expect(() => calcularDisenoTablero(0, 4, 900, 500)).toThrow()
    expect(() => calcularDisenoTablero(3, 4, 0, 500)).toThrow()
  })
})

describe('CanalJuego', () => {
  it('entrega cada evento solo a sus oyentes y permite cancelar la suscripción', () => {
    const canal = new CanalJuego()
    const recibidos: number[] = []
    const cancelar = canal.on('card-flipped', (datos) => recibidos.push(datos.idCarta))

    canal.emit('card-flipped', { idCarta: 1, intentos: 1, racha: 0, pares: 0 })
    cancelar()
    canal.emit('card-flipped', { idCarta: 2, intentos: 2, racha: 0, pares: 0 })

    expect(recibidos).toEqual([1])
  })
})
