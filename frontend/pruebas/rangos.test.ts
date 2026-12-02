// Pruebas de los rangos según las victorias (Módulo 10A). Cubren los límites de cada rango.
import { describe, expect, it } from 'vitest'
import { calcularRango, siguienteRango } from '@memoria-viva/juego'

describe('calcularRango', () => {
  it('cada rango empieza en su número de victorias', () => {
    expect(calcularRango(0).nombre).toBe('Aprendiz')
    expect(calcularRango(4).nombre).toBe('Aprendiz')
    expect(calcularRango(5).nombre).toBe('Viajero')
    expect(calcularRango(14).nombre).toBe('Viajero')
    expect(calcularRango(15).nombre).toBe('Explorador')
    expect(calcularRango(29).nombre).toBe('Explorador')
    expect(calcularRango(30).nombre).toBe('Guardián')
    expect(calcularRango(59).nombre).toBe('Guardián')
    expect(calcularRango(60).nombre).toBe('Amauta')
    expect(calcularRango(500).nombre).toBe('Amauta')
  })

  it('un número negativo cuenta como Aprendiz', () => {
    expect(calcularRango(-3).codigo).toBe('aprendiz')
  })
})

describe('siguienteRango', () => {
  it('dice cuál es el siguiente rango, y null cuando ya es Amauta', () => {
    expect(siguienteRango(0)?.nombre).toBe('Viajero')
    expect(siguienteRango(15)?.nombre).toBe('Guardián')
    expect(siguienteRango(60)).toBeNull()
  })
})
