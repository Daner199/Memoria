// Pruebas de los poderes Vistazo y Pista, y de cómo afectan al puntaje y a los logros (Módulo 10C).
import { describe, expect, it } from 'vitest'
import {
  calcularPuntaje,
  COSTO_PISTA,
  COSTO_VISTAZO,
  crearEstadoJuego,
  evaluarLogros,
  revelarPar,
  voltearCarta,
  type Carta,
} from '@memoria-viva/juego'

function carta(id: number, idPar: number): Carta {
  return {
    id,
    idPar,
    imagen: {
      id: idPar,
      nombreArchivo: `imagen_${idPar}.webp`,
      nombreMostrar: `Imagen ${idPar}`,
      datoCurioso: null,
    },
    estado: 'boca_abajo',
  }
}

describe('costo de los poderes en el puntaje', () => {
  it('Vistazo resta 30 y Pista resta 50', () => {
    expect(COSTO_VISTAZO).toBe(30)
    expect(COSTO_PISTA).toBe(50)
    const base = { pares: 6, intentos: 6, rachaMaxima: 6, tiempoSegundos: 0 }
    expect(calcularPuntaje(base)).toBe(821)
    expect(calcularPuntaje({ ...base, vistazos: 1 })).toBe(791)
    expect(calcularPuntaje({ ...base, pistas: 1 })).toBe(771)
    expect(calcularPuntaje({ ...base, vistazos: 1, pistas: 1 })).toBe(741)
  })

  it('el puntaje no baja de 0 aunque se usen los dos poderes', () => {
    const puntaje = calcularPuntaje({
      pares: 1,
      intentos: 10,
      rachaMaxima: 1,
      tiempoSegundos: 999,
      vistazos: 1,
      pistas: 1,
    })
    expect(puntaje).toBe(0)
  })
})

describe('revelarPar (Pista)', () => {
  const cartas = [carta(0, 1), carta(1, 2), carta(2, 2), carta(3, 1)]

  it('revela un par sin contar intento y sin cambiar la racha', () => {
    const { estado, eventos } = revelarPar(crearEstadoJuego(cartas))
    expect(estado.pares).toBe(1)
    expect(estado.intentos).toBe(0)
    expect(estado.racha).toBe(0)
    expect(estado.cartas.filter((c) => c.estado === 'emparejada')).toHaveLength(2)
    expect(eventos).toEqual([{ tipo: 'pair-found', idPar: 1, datoCurioso: null }])
  })

  it('al revelar el último par termina la partida', () => {
    const primero = revelarPar(crearEstadoJuego(cartas)).estado
    const { estado, eventos } = revelarPar(primero)
    expect(estado.pares).toBe(2)
    expect(eventos.map((evento) => evento.tipo)).toEqual(['pair-found', 'game-won'])
  })

  it('no se usa cuando ya hay una carta volteada en el turno', () => {
    const conUna = voltearCarta(crearEstadoJuego(cartas), 0).estado
    expect(revelarPar(conUna).estado).toBe(conUna)
  })
})

describe('logros con poderes', () => {
  const partida = {
    codigoTema: 'animales',
    codigoDificultad: 'facil',
    ganada: true,
    intentos: 6,
    pares: 6,
    tiempoSegundos: 20,
    rachaMaxima: 2,
  }
  const historial = { victoriasPrevias: 3, temasGanadosPrevios: [] }

  it('memoria perfecta y relámpago se dan sin poderes', () => {
    const logros = evaluarLogros(partida, historial)
    expect(logros).toContain('memoria_perfecta')
    expect(logros).toContain('relampago')
  })

  it('usar un poder quita memoria perfecta y relámpago', () => {
    const logros = evaluarLogros({ ...partida, usoPoderes: true }, historial)
    expect(logros).not.toContain('memoria_perfecta')
    expect(logros).not.toContain('relampago')
  })
})
