// Pruebas del pasaporte de Bolivia (Módulo 10B): los departamentos se iluminan con sus lugares.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { DEPARTAMENTO_DE_LUGAR, departamentosDelPasaporte } from '@memoria-viva/juego'

const carpetaDeEsta = dirname(fileURLToPath(import.meta.url))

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
    const mapa = departamentosDelPasaporte(['lago_titicaca.webp', 'tiwanaku.webp', 'samaipata.webp'])
    const laPaz = mapa.find((depto) => depto.codigo === 'la_paz')
    expect(laPaz).toMatchObject({ lugaresDescubiertos: 2, lugaresTotal: 2 })
    expect(mapa.find((depto) => depto.codigo === 'santa_cruz')?.iluminado).toBe(true)
  })

  it('cada lugar de la tabla apunta a un departamento del mapa', () => {
    const codigos = new Set(departamentosDelPasaporte([]).map((depto) => depto.codigo))
    for (const codigo of Object.values(DEPARTAMENTO_DE_LUGAR)) {
      expect(codigos.has(codigo)).toBe(true)
    }
  })

  it('los 12 lugares de Bolivia cubren los 9 departamentos', () => {
    const cubiertos = new Set(Object.values(DEPARTAMENTO_DE_LUGAR))
    expect(cubiertos.size).toBe(9)
    expect(Object.keys(DEPARTAMENTO_DE_LUGAR)).toHaveLength(12)
  })

  it('la tabla de lugares coincide con los archivos de IMAGENES.md', () => {
    const texto = readFileSync(join(carpetaDeEsta, '..', '..', 'IMAGENES.md'), 'utf8')
    const seccion = texto.slice(
      texto.indexOf('temas/lugares_bolivia/'),
      texto.indexOf('temas/comida_bolivia/'),
    )
    const archivos = [...seccion.matchAll(/^\| ([a-z0-9_]+\.webp) \|/gm)].map((m) => m[1]).sort()
    expect(archivos).toEqual(Object.keys(DEPARTAMENTO_DE_LUGAR).sort())
  })
})
