// Pruebas de las funciones de formato: tiempo, iniciales y fechas (Vitest).
import { describe, expect, it } from 'vitest'
import { formatearFecha, formatearTiempo, iniciales } from '../src/utilidades/formato'

describe('formatearTiempo', () => {
  it('muestra minutos y segundos con dos cifras', () => {
    expect(formatearTiempo(0)).toBe('00:00')
    expect(formatearTiempo(65)).toBe('01:05')
    expect(formatearTiempo(600)).toBe('10:00')
  })

  it('nunca muestra negativos y descarta decimales', () => {
    expect(formatearTiempo(-5)).toBe('00:00')
    expect(formatearTiempo(12.9)).toBe('00:12')
  })
})

describe('iniciales', () => {
  it('usa las dos primeras letras si hay una sola palabra', () => {
    expect(iniciales('ana23')).toBe('AN')
  })

  it('usa la primera letra de las dos primeras palabras', () => {
    expect(iniciales('Juan Pérez')).toBe('JP')
    expect(iniciales('María José Quiroga')).toBe('MJ')
  })

  it('devuelve "?" si no hay nombre', () => {
    expect(iniciales('   ')).toBe('?')
  })
})

describe('formatearFecha', () => {
  it('devuelve texto vacío si la fecha no es válida', () => {
    expect(formatearFecha('no es fecha')).toBe('')
  })
})
