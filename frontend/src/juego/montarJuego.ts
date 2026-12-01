// Punto de entrada para Vue: monta el juego de Phaser dentro de un contenedor y devuelve un controlador.
// Vue usa el controlador para pausar, reanudar, reiniciar o destruir, y escucha el canal de eventos.
import Phaser from 'phaser'
import type { Dificultad, ImagenTema } from '@memoria-viva/juego'
import { CLAVE_CONTEXTO, CLAVE_ESCENA_TABLERO, type ContextoJuego } from './contexto'
import { CanalJuego } from './eventos'
import { crearConfiguracionPhaser } from './configuracionPhaser'
import { EscenaTablero } from './escenas/EscenaTablero'

export interface OpcionesJuego {
  contenedor: HTMLElement
  codigoTema: string
  nombreTema: string
  colorAcento: string
  dificultad: Dificultad
  imagenes: readonly ImagenTema[]
}

export interface ControladorJuego {
  /** Canal por donde llegan card-flipped, pair-found y game-won. */
  canal: CanalJuego
  pausar(): void
  reanudar(): void
  reiniciar(): void
  destruir(): void
}

export function montarJuego(opciones: OpcionesJuego): ControladorJuego {
  const canal = new CanalJuego()
  const juego = new Phaser.Game(crearConfiguracionPhaser(opciones.contenedor))

  const contexto: ContextoJuego = {
    codigoTema: opciones.codigoTema,
    nombreTema: opciones.nombreTema,
    colorAcento: opciones.colorAcento,
    dificultad: opciones.dificultad,
    imagenes: opciones.imagenes,
    canal,
  }
  juego.registry.set(CLAVE_CONTEXTO, contexto)

  // La escena del tablero se registra al crearse. Si todavía no existe, la acción no hace nada.
  const escenaTablero = (): EscenaTablero | null => {
    const valor: unknown = juego.registry.get(CLAVE_ESCENA_TABLERO)
    return valor instanceof EscenaTablero ? valor : null
  }

  return {
    canal,
    pausar: () => escenaTablero()?.pausar(),
    reanudar: () => escenaTablero()?.reanudar(),
    reiniciar: () => escenaTablero()?.reiniciarPartida(),
    destruir: () => juego.destroy(true),
  }
}
