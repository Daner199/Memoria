// Pruebas del pasaporte de Bolivia (Módulo 10B): los departamentos se iluminan con sus lugares.
import { describe, expect, it } from 'vitest'
import { DEPARTAMENTO_DE_LUGAR, departamentosDelPasaporte } from '@memoria-viva/juego'

describe('departamentosDelPasaporte', () => {
  it('no hay departamentos iluminados sin lugares descubiertos', () => {
    const mapa = departamentosDelPasaporte([])
    expect(mapa).toHaveLength(9)
    expect(mapa.every((depto) => !depto.iluminado)).toBe(true)
  })

  it('un lugar ilumina solo su departamento', () => {
    const mapa = departamentosDelPasaporte(['salar_uyuni.webp'])
    const iluminados = mapa.filter((depto) => depto.iluminado).map((depto) => depto.codigo)
    expect(iluminados).toEqual(['potosi'])
    expect(mapa.find((depto) => depto.codigo === 'potosi')?.lugaresDescubiertos).toBe(1)
  })

  it('cuenta los lugares por departamento', () => {
    const mapa = departamentosDelPasaporte([
      'lago_titicaca.webp',
      'tiwanaku.webp',
      'samaipata.webp',
    ])
    const laPaz = mapa.find((depto) => depto.codigo === 'la_paz')
    expect(laPaz).toMatchObject({ lugaresDescubiertos: 2, lugaresTotal: 6 })
    expect(mapa.find((depto) => depto.codigo === 'santa_cruz')?.iluminado).toBe(true)
  })

  it('cada lugar de la tabla apunta a un departamento del mapa', () => {
    const codigos = new Set(departamentosDelPasaporte([]).map((depto) => depto.codigo))
    for (const codigo of Object.values(DEPARTAMENTO_DE_LUGAR)) {
      expect(codigos.has(codigo)).toBe(true)
    }
  })
})
