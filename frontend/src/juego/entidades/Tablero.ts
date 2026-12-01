// Tablero visual: crea las cartas en su posición y las reparte con animación al empezar.
// Recibe las cartas ya generadas por la lógica; no decide reglas.
import type Phaser from 'phaser'
import type { Carta as CartaDatos } from '@memoria-viva/juego'
import { claveImagen } from '../contexto'
import { Carta } from './Carta'
import type { DisenoTablero as DisenoVisual } from './disenoTablero'

export interface OpcionesTablero {
  cartas: readonly CartaDatos[]
  diseno: DisenoVisual
  columnas: number
  codigoTema: string
  claveReverso: string
  anchoEscena: number
}

export class TableroVisual {
  private readonly cartasVisuales = new Map<number, Carta>()
  private readonly escena: Phaser.Scene
  private readonly opciones: OpcionesTablero

  constructor(escena: Phaser.Scene, opciones: OpcionesTablero) {
    this.escena = escena
    this.opciones = opciones
    const { diseno, columnas } = opciones

    opciones.cartas.forEach((carta, indice) => {
      const { x, y } = this.posicionDe(indice, columnas, diseno)
      const visual = new Carta(
        escena,
        x,
        y,
        diseno.tamanoCarta,
        carta.id,
        carta.idPar,
        claveImagen(opciones.codigoTema, carta.imagen.nombreArchivo),
        opciones.claveReverso,
      )
      this.cartasVisuales.set(carta.id, visual)
    })
  }

  /** Posición central de la carta número `indice` (de izquierda a derecha, de arriba abajo). */
  private posicionDe(
    indice: number,
    columnas: number,
    diseno: DisenoVisual,
  ): { x: number; y: number } {
    const columna = indice % columnas
    const fila = Math.floor(indice / columnas)
    return {
      x:
        diseno.origenX +
        columna * (diseno.tamanoCarta + diseno.separacion) +
        diseno.tamanoCarta / 2,
      y: diseno.origenY + fila * (diseno.tamanoCarta + diseno.separacion) + diseno.tamanoCarta / 2,
    }
  }

  /** Reparte las cartas desde arriba del tablero, una tras otra. Llama a `alTerminar` al final. */
  repartir(alTerminar: () => void): void {
    const { diseno, columnas, anchoEscena } = this.opciones
    const origenX = anchoEscena / 2
    const origenY = -diseno.tamanoCarta

    let pendientes = this.cartasVisuales.size
    this.cartasVisuales.forEach((visual, id) => {
      const indice = this.opciones.cartas.findIndex((carta) => carta.id === id)
      const destino = this.posicionDe(indice, columnas, diseno)
      visual.setPosition(origenX, origenY)
      visual.setScale(0.5)

      this.escena.tweens.add({
        targets: visual,
        x: destino.x,
        y: destino.y,
        scale: 1,
        delay: indice * 60,
        duration: 380,
        ease: 'Back.easeOut',
        onComplete: () => {
          pendientes -= 1
          if (pendientes === 0) alTerminar()
        },
      })
    })
  }

  obtener(idCarta: number): Carta | undefined {
    return this.cartasVisuales.get(idCarta)
  }

  /** Las dos cartas de un mismo par (para marcarlas juntas). */
  delPar(idPar: number): Carta[] {
    return [...this.cartasVisuales.values()].filter((carta) => carta.idPar === idPar)
  }
}
