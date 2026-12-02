// Pruebas de los textos y el nombre de archivo de la tarjeta para compartir (Módulo 10D).
// El dibujo en canvas se revisa a mano en el navegador (ver la guía de prueba).
import { describe, expect, it } from 'vitest'
import { nombreDeArchivo, textosDeTarjeta } from '../src/utilidades/tarjetaCompartir'

describe('textosDeTarjeta', () => {
  it('arma los textos con el tema, la dificultad, las estrellas y el puntaje', () => {
    const textos = textosDeTarjeta({
      nombreTema: 'Salar de Uyuni',
      codigoDificultad: 'dificil',
      estrellas: 2,
      puntaje: 640,
      jugador: 'Ana',
    })
    expect(textos).toEqual({
      titulo: 'Salar de Uyuni',
      subtitulo: 'Dificultad difícil · Ana',
      estrellas: '2 de 3 estrellas',
      puntaje: '640 puntos',
      pie: 'Memoria Viva · ¿Me ganas?',
    })
  })

  it('si la dificultad no se conoce, usa el código tal cual', () => {
    const textos = textosDeTarjeta({
      nombreTema: 'Frutas',
      codigoDificultad: 'extra',
      estrellas: 1,
      puntaje: 10,
      jugador: 'Luis',
    })
    expect(textos.subtitulo).toBe('Dificultad extra · Luis')
  })
})

describe('nombreDeArchivo', () => {
  it('quita tildes y espacios', () => {
    expect(nombreDeArchivo('Fuerte de Samaipata')).toBe('memoria-viva-fuerte-de-samaipata.png')
    expect(nombreDeArchivo('Cóndor andino')).toBe('memoria-viva-condor-andino.png')
  })

  it('si no queda nada útil, usa un nombre genérico', () => {
    expect(nombreDeArchivo('???')).toBe('memoria-viva-partida.png')
  })
})
