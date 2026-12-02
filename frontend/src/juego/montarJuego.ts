// Punto de entrada para Vue: monta el juego de Phaser dentro de un contenedor y devuelve un controlador.
// Vue usa el controlador para pausar, reanudar, reiniciar o destruir, y escucha el canal de eventos.
import Phaser from 'phaser'
import type { Dificultad, ImagenTema } from '@memoria-viva/juego'
import { CLAVE_CONTEXTO, CLAVE_ESCENA_TABLERO, type ContextoJuego } from './contexto'
import { CanalJuego, EVENTO_TRANSICION_TERMINADA } from './eventos'
import { crearConfiguracionPhaser } from './configuracionPhaser'
import { EscenaTablero } from './escenas/EscenaTablero'

export interface OpcionesJuego {
  contenedor: HTMLElement
  codigoTema: string
  nombreTema: string
  colorAcento: string
  dificultad: Dificultad
  imagenes: readonly ImagenTema[]
  /** Semilla opcional del tablero (reto diario). */
  semilla?: number
  modoDuelo?: boolean
}

export interface ControladorJuego {
  /** Canal por donde llegan card-flipped, pair-found y game-won. */
  canal: CanalJuego
  pausar(): void
  reanudar(): void
  reiniciar(): void
  /** Poder Vistazo. Devuelve false si no se puede usar en este momento. */
  vistazo(): boolean
  /** Poder Pista. Devuelve false si no se puede usar en este momento. */
  pista(): boolean
  /** Activa o desactiva la cuenta 3-2-1: mientras está activa no se admiten clics. */
  cuentaRegresiva(activa: boolean): void
  destruir(): void
}

export function montarJuego(opciones: OpcionesJuego): ControladorJuego {
  const canal = new CanalJuego()
  const juego = new Phaser.Game(crearConfiguracionPhaser(opciones.contenedor))

  // Recalcula el tamaño y la posición del canvas: al cargar, al cambiar el contenedor,
  // y al terminar una transición de pantalla. Así Phaser no trabaja con medidas viejas.
  const recalcular = (): void => {
    juego.scale.refresh()
  }
  juego.events.once('ready', recalcular)
  const observador = new ResizeObserver(recalcular)
  observador.observe(opciones.contenedor)
  window.addEventListener(EVENTO_TRANSICION_TERMINADA, recalcular)

  const contexto: ContextoJuego = {
    codigoTema: opciones.codigoTema,
    nombreTema: opciones.nombreTema,
    colorAcento: opciones.colorAcento,
    dificultad: opciones.dificultad,
    imagenes: opciones.imagenes,
    canal,
    semilla: opciones.semilla,
    modoDuelo: opciones.modoDuelo,
  }
  juego.registry.set(CLAVE_CONTEXTO, contexto)

  // La escena del tablero se registra al crearse. Si todavía no existe, la acción no hace nada.
  const escenaTablero = (): EscenaTablero | null => {
    const valor: unknown = juego.registry.get(CLAVE_ESCENA_TABLERO)
    return valor instanceof EscenaTablero ? valor : null
  }

  // Solo en desarrollo: permite a las pruebas automáticas leer dónde está cada carta. No existe en producción.
  if (import.meta.env.DEV) {
    Object.assign(window, {
      memoriaDepuracion: () => escenaTablero()?.depuracion() ?? null,
      // Posición del canvas que Phaser tiene guardada para convertir clics (puede quedar desfasada).
      memoriaEscala: () => {
        const b = juego.scale.canvasBounds
        return { x: b.x, y: b.y, width: b.width, height: b.height }
      },
    })
  }

  return {
    canal,
    pausar: () => escenaTablero()?.pausar(),
    reanudar: () => escenaTablero()?.reanudar(),
    reiniciar: () => escenaTablero()?.reiniciarPartida(),
    vistazo: () => escenaTablero()?.usarVistazo() ?? false,
    pista: () => escenaTablero()?.usarPista() ?? false,
    cuentaRegresiva: (activa: boolean) => {
      contexto.cuentaActiva = activa
    },
    destruir: () => {
      observador.disconnect()
      window.removeEventListener(EVENTO_TRANSICION_TERMINADA, recalcular)
      juego.destroy(true)
    },
  }
}
