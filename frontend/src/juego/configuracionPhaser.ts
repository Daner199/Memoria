// Configuración de Phaser: tamaño lógico del juego, escalado FIT para celular y lista de escenas.
import Phaser from 'phaser'
import { EscenaBoot } from './escenas/EscenaBoot'
import { EscenaResultado } from './escenas/EscenaResultado'
import { EscenaTablero } from './escenas/EscenaTablero'

/** Tamaño lógico del juego. FIT lo escala a la pantalla sin deformarlo. */
export const ANCHO_JUEGO = 900
export const ALTO_JUEGO = 640

export function crearConfiguracionPhaser(contenedor: HTMLElement): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent: contenedor,
    width: ANCHO_JUEGO,
    height: ALTO_JUEGO,
    backgroundColor: '#0F1226',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [EscenaBoot, EscenaTablero, EscenaResultado],
  }
}
