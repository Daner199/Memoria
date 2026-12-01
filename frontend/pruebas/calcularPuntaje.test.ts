// Pruebas del puntaje, las estrellas y los logros (Vitest).
// Cubren los casos 6 y 7 del Módulo 3, más la fórmula completa y las reglas de logros.
import { describe, expect, it } from 'vitest'
import { calcularEstrellas, calcularPuntaje } from '../src/juego/logica/calcularPuntaje'
import { evaluarLogros } from '../src/juego/logica/evaluarLogros'
import type { ResultadoPartida } from '../src/juego/logica/evaluarLogros'

describe('calcularPuntaje', () => {
  it('6. el puntaje nunca es negativo', () => {
    const puntaje = calcularPuntaje({
      pares: 1,
      intentos: 100,
      rachaMaxima: 1,
      tiempoSegundos: 999,
    })
    expect(puntaje).toBe(0)
  })

  it('aplica la fórmula: pares×100 − 10×fallos + bonus de racha + bonus de tiempo', () => {
    // 6 pares × 100 = 600; fallos = 0; racha 6 → 25×5 = 125; tiempo 0 → (6×8 − 0)×2 = 96. Total 821.
    expect(calcularPuntaje({ pares: 6, intentos: 6, rachaMaxima: 6, tiempoSegundos: 0 })).toBe(821)
    // 6 pares, 10 intentos → 4 fallos → −40; racha 1 → 0; tiempo 100 → (48 − 100) < 0 → 0. Total 560.
    expect(calcularPuntaje({ pares: 6, intentos: 10, rachaMaxima: 1, tiempoSegundos: 100 })).toBe(
      560,
    )
  })

  it('el bonus de tiempo nunca baja de 0', () => {
    const sinTiempo = calcularPuntaje({
      pares: 6,
      intentos: 6,
      rachaMaxima: 1,
      tiempoSegundos: 5000,
    })
    expect(sinTiempo).toBe(600)
  })

  it('el bonus de tiempo depende de los pares: 8 por par, menos los segundos, por 2', () => {
    // 8 pares: (64 − 20) × 2 = 88. Sin fallos ni racha: 800 + 88 = 888.
    expect(calcularPuntaje({ pares: 8, intentos: 8, rachaMaxima: 1, tiempoSegundos: 20 })).toBe(888)
    // En el límite (segundos = pares×8) el bonus es 0.
    expect(calcularPuntaje({ pares: 8, intentos: 8, rachaMaxima: 1, tiempoSegundos: 64 })).toBe(800)
  })
})

describe('calcularEstrellas', () => {
  it('7. las estrellas se calculan bien en sus límites (6 pares)', () => {
    // 3 estrellas: intentos ≤ 6 × 1.5 = 9
    expect(calcularEstrellas(6, 9)).toBe(3)
    expect(calcularEstrellas(6, 10)).toBe(2)
    // 2 estrellas: intentos ≤ 6 × 2.2 = 13.2, es decir hasta 13
    expect(calcularEstrellas(6, 13)).toBe(2)
    expect(calcularEstrellas(6, 14)).toBe(1)
  })

  it('7. las estrellas se calculan bien en sus límites (8 pares)', () => {
    // 8 × 1.5 = 12 y 8 × 2.2 = 17.6
    expect(calcularEstrellas(8, 12)).toBe(3)
    expect(calcularEstrellas(8, 13)).toBe(2)
    expect(calcularEstrellas(8, 17)).toBe(2)
    expect(calcularEstrellas(8, 18)).toBe(1)
  })
})

describe('evaluarLogros', () => {
  const partidaBase: ResultadoPartida = {
    codigoTema: 'animales',
    codigoDificultad: 'facil',
    ganada: true,
    intentos: 9,
    pares: 6,
    tiempoSegundos: 50,
    rachaMaxima: 2,
  }
  const sinHistorial = { victoriasPrevias: 0, temasGanadosPrevios: [] }

  it('primera_victoria solo si es la primera partida ganada', () => {
    expect(evaluarLogros(partidaBase, sinHistorial)).toContain('primera_victoria')
    expect(
      evaluarLogros(partidaBase, { victoriasPrevias: 3, temasGanadosPrevios: [] }),
    ).not.toContain('primera_victoria')
  })

  it('memoria_perfecta si los intentos son iguales a los pares', () => {
    const perfecta = { ...partidaBase, intentos: 6 }
    expect(evaluarLogros(perfecta, sinHistorial)).toContain('memoria_perfecta')
  })

  it('relampago en fácil con menos de 30 segundos', () => {
    expect(evaluarLogros({ ...partidaBase, tiempoSegundos: 29 }, sinHistorial)).toContain(
      'relampago',
    )
    expect(evaluarLogros({ ...partidaBase, tiempoSegundos: 30 }, sinHistorial)).not.toContain(
      'relampago',
    )
  })

  it('racha_5 con racha de 5 o más', () => {
    expect(evaluarLogros({ ...partidaBase, rachaMaxima: 5 }, sinHistorial)).toContain('racha_5')
  })

  it('explorador cuando ya tenía 5 temas ganados y gana el sexto', () => {
    const historial = {
      victoriasPrevias: 5,
      temasGanadosPrevios: ['animales', 'frutas', 'espacio', 'fauna_bolivia', 'lugares_bolivia'],
    }
    const partida = { ...partidaBase, codigoTema: 'comida_bolivia', codigoDificultad: 'medio' }
    expect(evaluarLogros(partida, historial)).toContain('explorador')
    expect(evaluarLogros(partida, historial)).toContain('orgullo_boliviano')
  })

  it('orgullo_boliviano solo cuando gana en los 3 temas bolivianos', () => {
    const historial = {
      victoriasPrevias: 2,
      temasGanadosPrevios: ['fauna_bolivia', 'lugares_bolivia'],
    }
    const partida = { ...partidaBase, codigoTema: 'comida_bolivia', codigoDificultad: 'medio' }
    expect(evaluarLogros(partida, historial)).toContain('orgullo_boliviano')
    expect(evaluarLogros(partida, sinHistorial)).not.toContain('orgullo_boliviano')
  })

  it('no da logros de victoria si la partida no se ganó', () => {
    const perdida = { ...partidaBase, ganada: false, codigoDificultad: 'dificil' }
    const logros = evaluarLogros(perdida, sinHistorial)
    expect(logros).not.toContain('primera_victoria')
    expect(logros).not.toContain('maestro')
  })
})
