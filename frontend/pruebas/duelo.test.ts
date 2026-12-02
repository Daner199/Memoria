// Pruebas del duelo local (Módulo 10C): turnos y ganador.
import { describe, expect, it } from 'vitest'
import { resultadoDuelo, siguienteTurno } from '@memoria-viva/juego'

describe('turnos del duelo', () => {
  it('el turno pasa de un jugador al otro', () => {
    expect(siguienteTurno(1)).toBe(2)
    expect(siguienteTurno(2)).toBe(1)
  })
})

describe('resultado del duelo', () => {
  it('gana quien tiene más pares', () => {
    expect(resultadoDuelo(4, 2)).toEqual({ ganador: 1, paresJugador1: 4, paresJugador2: 2 })
    expect(resultadoDuelo(1, 5).ganador).toBe(2)
  })

  it('con los mismos pares hay empate', () => {
    expect(resultadoDuelo(3, 3).ganador).toBeNull()
  })
})
