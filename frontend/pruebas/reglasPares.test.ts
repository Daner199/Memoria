// Pruebas de las reglas para voltear cartas y comparar pares (Vitest).
// Cubren los casos 1, 2, 4 y 5 del Módulo 3, más la ocultación de cartas que no coinciden.
import { describe, expect, it } from 'vitest'
import {
  crearEstadoJuego,
  ocultarCartasFalladas,
  voltearCarta,
} from '../src/juego/logica/reglasPares'
import type { Carta, EstadoJuego, ImagenTema } from '../src/tipos/juego'

const imagen = (id: number): ImagenTema => ({
  id,
  nombreArchivo: `img${id}.webp`,
  nombreMostrar: `Imagen ${id}`,
  datoCurioso: null,
})

// Cuatro cartas: 0 y 1 forman el par 0; 2 y 3 forman el par 1.
const cartasDePrueba = (): Carta[] => [
  { id: 0, idPar: 0, imagen: imagen(0), estado: 'boca_abajo' },
  { id: 1, idPar: 0, imagen: imagen(0), estado: 'boca_abajo' },
  { id: 2, idPar: 1, imagen: imagen(1), estado: 'boca_abajo' },
  { id: 3, idPar: 1, imagen: imagen(1), estado: 'boca_abajo' },
]

// Seis cartas: pares 0 (cartas 0 y 1), 1 (cartas 2 y 3) y 2 (cartas 4 y 5).
const seisCartasDePrueba = (): Carta[] => [
  ...cartasDePrueba(),
  { id: 4, idPar: 2, imagen: imagen(2), estado: 'boca_abajo' },
  { id: 5, idPar: 2, imagen: imagen(2), estado: 'boca_abajo' },
]

const estadoDe = (estado: EstadoJuego, id: number) => estado.cartas.find((c) => c.id === id)?.estado

describe('voltearCarta', () => {
  it('1. dos cartas con el mismo idPar forman un par', () => {
    const inicial = crearEstadoJuego(cartasDePrueba())
    const despues1 = voltearCarta(inicial, 0)
    const despues2 = voltearCarta(despues1.estado, 1)

    expect(estadoDe(despues2.estado, 0)).toBe('emparejada')
    expect(estadoDe(despues2.estado, 1)).toBe('emparejada')
    expect(despues2.estado.pares).toBe(1)
    expect(despues2.estado.racha).toBe(1)
    expect(despues2.estado.bloqueado).toBe(false)
    expect(despues2.eventos).toContainEqual({ tipo: 'pair-found', idPar: 0, datoCurioso: null })
  })

  it('2. dos cartas distintas no forman par: suman 1 intento y la racha vuelve a 0', () => {
    // Primero hacemos un par para tener racha 1; luego fallamos con las cartas 2 y 4 (pares distintos).
    let estado = crearEstadoJuego(seisCartasDePrueba())
    estado = voltearCarta(estado, 0).estado
    estado = voltearCarta(estado, 1).estado
    expect(estado.racha).toBe(1)

    estado = voltearCarta(estado, 2).estado
    const resultado = voltearCarta(estado, 4)
    estado = resultado.estado

    expect(estado.intentos).toBe(2)
    expect(estado.racha).toBe(0)
    expect(estado.bloqueado).toBe(true)
    expect(estadoDe(estado, 2)).toBe('volteada')
    expect(resultado.eventos.some((e) => e.tipo === 'pair-found')).toBe(false)

    // Pasados 900 ms, el juego oculta las cartas y desbloquea el tablero.
    const oculto = ocultarCartasFalladas(estado)
    expect(estadoDe(oculto, 2)).toBe('boca_abajo')
    expect(estadoDe(oculto, 4)).toBe('boca_abajo')
    expect(oculto.bloqueado).toBe(false)
    expect(oculto.primeraCarta).toBeNull()
    expect(oculto.segundaCarta).toBeNull()
  })

  it('4. con el tablero bloqueado no se puede voltear una tercera carta', () => {
    let estado = crearEstadoJuego(cartasDePrueba())
    estado = voltearCarta(estado, 0).estado
    estado = voltearCarta(estado, 2).estado
    expect(estado.bloqueado).toBe(true)

    const intento = voltearCarta(estado, 1)

    expect(intento.estado).toBe(estado)
    expect(intento.eventos).toEqual([])
    expect(estadoDe(intento.estado, 1)).toBe('boca_abajo')
  })

  it('5. al encontrar el último par se emite game-won', () => {
    let estado = crearEstadoJuego(cartasDePrueba())
    estado = voltearCarta(estado, 0).estado
    estado = voltearCarta(estado, 1).estado

    estado = voltearCarta(estado, 2).estado
    const ultimo = voltearCarta(estado, 3)

    expect(ultimo.estado.pares).toBe(2)
    expect(ultimo.eventos).toContainEqual({ tipo: 'game-won' })
  })

  it('no hace nada si se vuelve a tocar una carta ya emparejada', () => {
    let estado = crearEstadoJuego(cartasDePrueba())
    estado = voltearCarta(estado, 0).estado
    estado = voltearCarta(estado, 1).estado

    const intento = voltearCarta(estado, 0)
    expect(intento.estado).toBe(estado)
    expect(intento.eventos).toEqual([])
  })

  it('no cambia el estado anterior (es inmutable)', () => {
    const inicial = crearEstadoJuego(cartasDePrueba())
    voltearCarta(inicial, 0)
    expect(estadoDe(inicial, 0)).toBe('boca_abajo')
    expect(inicial.primeraCarta).toBeNull()
  })
})
