// Escena de celebración: se muestra encima del tablero al ganar. Confeti y estrellas animadas.
// Vue muestra después el resultado completo (puntaje y logros); aquí solo va la animación.
import Phaser from 'phaser'
import { ALTO_JUEGO, ANCHO_JUEGO } from '../configuracionPhaser'

interface DatosResultado {
  estrellas: number
}

const COLORES_CONFETI = [0xe63946, 0xd6247f, 0x2a9d8f, 0xf4b400, 0x6c3fc5]
const CANTIDAD_CONFETI = 90
const DURACION_TOTAL_MS = 3200

export class EscenaResultado extends Phaser.Scene {
  private estrellas = 3

  constructor() {
    super('EscenaResultado')
  }

  init(datos?: DatosResultado): void {
    this.estrellas = Math.min(3, Math.max(1, datos?.estrellas ?? 3))
  }

  create(): void {
    this.add.rectangle(ANCHO_JUEGO / 2, ALTO_JUEGO / 2, ANCHO_JUEGO, ALTO_JUEGO, 0x0f1226, 0.55)

    this.add
      .text(ANCHO_JUEGO / 2, ALTO_JUEGO / 2 - 110, '¡Qué tal memoria!', {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '56px',
        color: '#F4B400',
      })
      .setOrigin(0.5)

    this.animarEstrellas()
    this.lanzarConfeti()

    this.time.delayedCall(DURACION_TOTAL_MS, () => {
      this.scene.stop()
    })
  }

  /** Tres estrellas que aparecen una tras otra; las que no se ganaron quedan en gris. */
  private animarEstrellas(): void {
    const separacion = 110
    const inicioX = ANCHO_JUEGO / 2 - separacion

    for (let i = 0; i < 3; i++) {
      const ganada = i < this.estrellas
      const estrella = this.add
        .text(inicioX + i * separacion, ALTO_JUEGO / 2 - 10, '★', {
          fontFamily: 'Inter, sans-serif',
          fontSize: '96px',
          color: ganada ? '#F4B400' : '#4A4F6B',
        })
        .setOrigin(0.5)
        .setScale(0)

      this.tweens.add({
        targets: estrella,
        scale: 1,
        delay: 200 + i * 220,
        duration: 420,
        ease: 'Back.easeOut',
      })
    }
  }

  /** Piezas de colores que caen desde arriba con rotación. */
  private lanzarConfeti(): void {
    for (let i = 0; i < CANTIDAD_CONFETI; i++) {
      const pieza = this.add.rectangle(
        Phaser.Math.Between(0, ANCHO_JUEGO),
        Phaser.Math.Between(-ALTO_JUEGO / 2, 0),
        10,
        16,
        Phaser.Utils.Array.GetRandom(COLORES_CONFETI),
      )

      this.tweens.add({
        targets: pieza,
        y: ALTO_JUEGO + 30,
        x: pieza.x + Phaser.Math.Between(-80, 80),
        angle: Phaser.Math.Between(-540, 540),
        delay: Phaser.Math.Between(0, 600),
        duration: Phaser.Math.Between(1600, 2600),
        ease: 'Quad.easeIn',
        onComplete: () => pieza.destroy(),
      })
    }
  }
}
